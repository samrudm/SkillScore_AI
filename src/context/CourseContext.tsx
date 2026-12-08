import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  Course,
  SyllabusUnit,
  CourseOutcome,
  Challenge,
  ChallengeAttempt,
  Evaluation,
  StudentCompetency,
  Recommendation,
  StudentAction,
  Department,
  SupervisedLab,
  SupervisedLabSubmission,
  UserProfile,
  FacultyAllocation,
  ClassRosterStudent,
  AttendanceSession,
} from '../types';
import { dbService, hydrateFromSupabase, isSupabaseConfigured } from '../lib/supabase';
import { runMultiLayerEvaluation } from '../lib/evaluationEngine';
import { generatePersonalizedRecommendation } from '../lib/recommendationEngine';
import { useAuth } from './AuthContext';
import { isSemesterMatch } from '../lib/semesterUtils';

interface CourseContextType {
  departments: Department[];
  courses: Course[];
  activeCourse: Course;
  course: Course;
  setActiveCourse: (course: Course) => void;
  units: SyllabusUnit[];
  outcomes: CourseOutcome[];
  challenges: Challenge[];
  attempts: ChallengeAttempt[];
  evaluations: Evaluation[];
  studentCompetencies: StudentCompetency[];
  studentRecommendations: Recommendation[];
  supervisedLabs: SupervisedLab[];
  supervisedSubmissions: SupervisedLabSubmission[];
  allProfiles: UserProfile[];
  facultyAllocations: FacultyAllocation[];
  classRoster: ClassRosterStudent[];
  attendanceSessions: AttendanceSession[];
  reloadAllData: () => void;
  // Faculty Allocation, Class Roster & Attendance Methods
  saveFacultyAllocation: (allocation: FacultyAllocation) => FacultyAllocation;
  deleteFacultyAllocation: (id: string) => boolean;
  saveClassRosterBatch: (students: ClassRosterStudent[]) => ClassRosterStudent[];
  deleteClassRosterStudent: (id: string) => boolean;
  saveAttendanceSession: (session: AttendanceSession) => AttendanceSession;
  deleteAttendanceSession: (id: string) => boolean;
  // Supervised Labs Methods
  saveSupervisedLab: (lab: SupervisedLab) => SupervisedLab;
  deleteSupervisedLab: (id: string) => boolean;
  toggleSupervisedLabStatus: (id: string, status: 'active' | 'closed') => void;
  submitSupervisedLab: (submission: SupervisedLabSubmission) => SupervisedLabSubmission;
  // Admin Methods
  addDepartment: (dept: Department) => Department;
  deleteDepartment: (id: string) => boolean;
  addCourse: (course: Course) => Course;
  deleteCourse: (id: string) => boolean;
  // Challenge & Evaluation Methods
  saveChallenge: (challenge: Challenge) => Challenge;
  publishChallenge: (challengeId: string) => void;
  assignChallenge: (challengeId: string) => void;
  unassignChallenge: (challengeId: string) => void;
  deleteChallenge: (challengeId: string) => void;
  createAttempt: (challengeId: string, mode: 'practice' | 'assessment') => ChallengeAttempt;
  logAction: (attemptId: string, actionType: string, actionData?: any) => StudentAction;
  submitChallenge: (attemptId: string, submissionData: any) => Promise<Evaluation>;
  finalizeTeacherReview: (attemptId: string, adjustedScore: number, teacherFeedback: string) => void;
  getAttemptById: (attemptId: string) => ChallengeAttempt | undefined;
  getEvaluationForAttempt: (attemptId: string) => Evaluation | undefined;
  getActionsForAttempt: (attemptId: string) => StudentAction[];
}

const CourseContext = createContext<CourseContextType | undefined>(undefined);

export const CourseProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();

  const matchesDepartment = useCallback(
    (
      itemDeptName: string | undefined,
      itemDeptId: string | undefined,
      userDeptName: string | undefined,
      userDeptId: string | undefined,
      currentDepts: Department[]
    ): boolean => {
      if (!userDeptName && !userDeptId) return true;
      const resolvedUserDept = currentDepts.find(
        (d) =>
          (userDeptId && d.id === userDeptId) ||
          (userDeptName &&
            (d.name.toLowerCase() === userDeptName.toLowerCase() ||
              d.code.toLowerCase() === userDeptName.toLowerCase()))
      );
      if (resolvedUserDept && itemDeptId && itemDeptId === resolvedUserDept.id) return true;
      if (userDeptId && itemDeptId && itemDeptId === userDeptId) return true;
      if (itemDeptName && userDeptName && itemDeptName.toLowerCase() === userDeptName.toLowerCase()) return true;
      if (resolvedUserDept && itemDeptName && itemDeptName.toLowerCase() === resolvedUserDept.name.toLowerCase()) {
        return true;
      }
      if (resolvedUserDept?.code && itemDeptName && itemDeptName.toLowerCase().includes(resolvedUserDept.code.toLowerCase())) {
        return true;
      }
      return false;
    },
    []
  );

  const filterCoursesForUser = useCallback(
    (all: Course[], currentDepts: Department[]) => {
      if (user?.role === 'student') {
        let filtered = all;
        if (user.semester) {
          filtered = filtered.filter((c) => isSemesterMatch(c.semester, user.semester));
        }
        if (user.department || user.department_id) {
          const deptAndSem = filtered.filter((c) =>
            matchesDepartment(c.department, c.department_id, user.department, user.department_id, currentDepts)
          );
          // Enforce strict department + semester match whenever courses exist for that department & semester
          if (deptAndSem.length > 0) return deptAndSem;
        }
        return filtered;
      }
      if ((user?.role === 'hod' || user?.role === 'teacher') && (user?.department_id || user?.department)) {
        const deptCourses = all.filter((c) =>
          matchesDepartment(c.department, c.department_id, user.department, user.department_id, currentDepts)
        );
        return deptCourses.length > 0 ? deptCourses : all;
      }
      return all;
    },
    [user, matchesDepartment]
  );

  const filterChallengesForUser = useCallback(
    (list: Challenge[], currentDepts: Department[]): Challenge[] => {
      if (user?.role !== 'student') return list;
      return list.filter((ch) => {
        if (ch.target_semester && user.semester && !isSemesterMatch(ch.target_semester, user.semester)) {
          return false;
        }
        if ((ch.target_department || ch.target_department_id) && (user.department || user.department_id)) {
          if (
            !matchesDepartment(
              ch.target_department,
              ch.target_department_id,
              user.department,
              user.department_id,
              currentDepts
            )
          ) {
            return false;
          }
        }
        return true;
      });
    },
    [user, matchesDepartment]
  );

  const [departments, setDepartments] = useState<Department[]>(dbService.getDepartments());
  const [courses, setCourses] = useState<Course[]>(() => {
    const all = dbService.getCourses();
    const depts = dbService.getDepartments();
    return filterCoursesForUser(all, depts);
  });

  const [activeCourse, setActiveCourse] = useState<Course>(() => {
    const all = dbService.getCourses();
    const depts = dbService.getDepartments();
    const visible = filterCoursesForUser(all, depts);
    if (visible.length > 0) return visible[0];
    return all[0] || dbService.getCourse();
  });

  const [units, setUnits] = useState<SyllabusUnit[]>(dbService.getSyllabusUnits(activeCourse?.id));
  const [outcomes, setOutcomes] = useState<CourseOutcome[]>(dbService.getCourseOutcomes(activeCourse?.id));
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [attempts, setAttempts] = useState<ChallengeAttempt[]>([]);
  const [evaluations, setEvaluations] = useState<Evaluation[]>([]);
  const [studentCompetencies, setStudentCompetencies] = useState<StudentCompetency[]>([]);
  const [studentRecommendations, setStudentRecommendations] = useState<Recommendation[]>([]);
  const [supervisedLabs, setSupervisedLabs] = useState<SupervisedLab[]>([]);
  const [supervisedSubmissions, setSupervisedSubmissions] = useState<SupervisedLabSubmission[]>([]);
  const [allProfiles, setAllProfiles] = useState<UserProfile[]>(dbService.getProfiles());
  const [facultyAllocations, setFacultyAllocations] = useState<FacultyAllocation[]>(
    dbService.getFacultyAllocations()
  );
  const [classRoster, setClassRoster] = useState<ClassRosterStudent[]>(dbService.getClassRoster());
  const [attendanceSessions, setAttendanceSessions] = useState<AttendanceSession[]>(
    dbService.getAttendanceSessions()
  );

  // Update units, outcomes & challenges whenever activeCourse changes
  useEffect(() => {
    if (activeCourse) {
      setUnits(dbService.getSyllabusUnits(activeCourse.id));
      setOutcomes(dbService.getCourseOutcomes(activeCourse.id));

      const isStaff = user?.role === 'teacher' || user?.role === 'admin' || user?.role === 'hod';
      const depts = dbService.getDepartments();
      const courseChallenges = filterChallengesForUser(
        dbService.getChallenges(!isStaff, activeCourse.id),
        depts
      );
      setChallenges([...courseChallenges]);
    }
  }, [activeCourse, user, filterChallengesForUser]);

  const reloadAllData = useCallback(() => {
    const depts = dbService.getDepartments();
    setDepartments([...depts]);

    const crs = dbService.getCourses();
    const visibleCourses = filterCoursesForUser(crs, depts);
    setCourses([...visibleCourses]);

    // Automatically align activeCourse with student's enrolled semester/department or staff's department
    if (
      (user?.role === 'student' && (user?.semester || user?.department)) ||
      ((user?.role === 'hod' || user?.role === 'teacher') && (user?.department_id || user?.department))
    ) {
      if (!visibleCourses.some((c) => c.id === activeCourse?.id)) {
        if (visibleCourses.length > 0) {
          setActiveCourse(visibleCourses[0]);
        }
      }
    }

    const isStaff = user?.role === 'teacher' || user?.role === 'admin' || user?.role === 'hod';

    const courseId = activeCourse?.id;
    const allChallenges = filterChallengesForUser(dbService.getChallenges(!isStaff, courseId), depts);
    setChallenges([...allChallenges]);

    const allAttempts = isStaff
      ? dbService.getAllAttempts()
      : user
      ? dbService.getAttemptsForStudent(user.id)
      : [];
    setAttempts([...allAttempts]);

    const allEvals = dbService.getAllEvaluations();
    setEvaluations([...allEvals]);

    if (user && user.role === 'student') {
      setStudentCompetencies(dbService.getStudentCompetencies(user.id));
      setStudentRecommendations(dbService.getRecommendationsForStudent(user.id));
    } else {
      setStudentCompetencies([]);
      setStudentRecommendations([]);
    }

    // Load Supervised Labs strictly scoped by role/department/semester
    const allSupLabs = dbService.getSupervisedLabs();
    const visibleSupLabs =
      user?.role === 'student'
        ? allSupLabs.filter((lab) => {
            if (lab.status !== 'active') return false;
            if (user.semester && !isSemesterMatch(lab.semester, user.semester)) return false;
            if (
              (user.department || user.department_id) &&
              !matchesDepartment(lab.department, lab.department_id, user.department, user.department_id, depts)
            ) {
              return false;
            }
            return true;
          })
        : (user?.role === 'teacher' || user?.role === 'hod') && (user.department || user.department_id)
        ? allSupLabs.filter((lab) =>
            matchesDepartment(lab.department, lab.department_id, user.department, user.department_id, depts)
          )
        : allSupLabs;
    setSupervisedLabs([...visibleSupLabs]);

    const visibleSupSubs = isStaff
      ? dbService.getSupervisedSubmissions()
      : user
      ? dbService.getSupervisedSubmissions(undefined, user.id)
      : [];
    setSupervisedSubmissions([...visibleSupSubs]);

    // Sync Faculty Allocations, Class Rosters, Profiles, and Attendance Sessions
    setAllProfiles([...dbService.getProfiles()]);

    const allAllocations = dbService.getFacultyAllocations();
    const scopedAllocations =
      user?.role === 'student'
        ? allAllocations.filter((alloc) => {
            if (user.semester && !isSemesterMatch(alloc.semester, user.semester)) return false;
            if (
              (user.department || user.department_id) &&
              !matchesDepartment(alloc.department, alloc.department_id, user.department, user.department_id, depts)
            ) {
              return false;
            }
            if (user.section && alloc.section && alloc.section.toUpperCase() !== user.section.toUpperCase()) {
              return false;
            }
            return true;
          })
        : user?.role === 'teacher'
        ? allAllocations.filter(
            (alloc) =>
              alloc.teacher_id === user.id ||
              alloc.teacher_email.toLowerCase() === user.email.toLowerCase() ||
              matchesDepartment(alloc.department, alloc.department_id, user.department, user.department_id, depts)
          )
        : user?.role === 'hod' && (user.department || user.department_id)
        ? allAllocations.filter((alloc) =>
            matchesDepartment(alloc.department, alloc.department_id, user.department, user.department_id, depts)
          )
        : allAllocations;
    setFacultyAllocations([...scopedAllocations]);

    setClassRoster([...dbService.getClassRoster()]);
    setAttendanceSessions([...dbService.getAttendanceSessions()]);
  }, [user, activeCourse, filterCoursesForUser, filterChallengesForUser, matchesDepartment]);

  useEffect(() => {
    reloadAllData();
  }, [reloadAllData]);

  // Hydrate live PostgreSQL state from Supabase when configured + real-time poll sync
  useEffect(() => {
    if (!isSupabaseConfigured) return;
    let isMounted = true;
    const syncNow = () => {
      hydrateFromSupabase().then((synced) => {
        if (isMounted && synced) {
          reloadAllData();
        }
      });
    };
    syncNow();
    const interval = setInterval(syncNow, 8000);
    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, [user?.id, reloadAllData]);

  // Sync across tabs/windows or local storage updates
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (!e.key || e.key.startsWith('skillscore_')) {
        reloadAllData();
      }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, [reloadAllData]);

  // Admin Department Management
  const addDepartment = (dept: Department): Department => {
    const saved = dbService.saveDepartment(dept);
    reloadAllData();
    return saved;
  };

  const deleteDepartment = (id: string): boolean => {
    const success = dbService.deleteDepartment(id);
    reloadAllData();
    return success;
  };

  // Admin Course / Subject Management
  const addCourse = (course: Course): Course => {
    const saved = dbService.saveCourse(course);
    reloadAllData();
    return saved;
  };

  const deleteCourse = (id: string): boolean => {
    const success = dbService.deleteCourse(id);
    if (activeCourse.id === id) {
      const remaining = dbService.getCourses();
      if (remaining.length > 0) setActiveCourse(remaining[0]);
    }
    reloadAllData();
    return success;
  };

  const saveChallenge = (challenge: Challenge): Challenge => {
    const chWithCourse: Challenge = {
      ...challenge,
      course_id: challenge.course_id || activeCourse.id,
    };
    const saved = dbService.saveChallenge(chWithCourse);
    reloadAllData();
    return saved;
  };

  const publishChallenge = (challengeId: string) => {
    const challenge = dbService.getChallengeById(challengeId);
    if (challenge) {
      challenge.status = 'published';
      challenge.is_assigned = true;
      challenge.assigned_at = new Date().toISOString();
      challenge.assigned_by = user?.full_name || 'Teaching Faculty';
      dbService.saveChallenge(challenge);
      reloadAllData();
    }
  };

  const assignChallenge = (challengeId: string) => {
    const challenge = dbService.getChallengeById(challengeId);
    if (challenge) {
      challenge.status = 'published';
      challenge.is_assigned = true;
      challenge.assigned_at = new Date().toISOString();
      challenge.assigned_by = user?.full_name || 'Teaching Faculty';
      dbService.saveChallenge(challenge);
      reloadAllData();
    }
  };

  const unassignChallenge = (challengeId: string) => {
    const challenge = dbService.getChallengeById(challengeId);
    if (challenge) {
      challenge.status = 'draft';
      challenge.is_assigned = false;
      dbService.saveChallenge(challenge);
      reloadAllData();
    }
  };

  const deleteChallenge = (challengeId: string) => {
    dbService.deleteChallenge(challengeId);
    reloadAllData();
  };

  const createAttempt = (challengeId: string, mode: 'practice' | 'assessment'): ChallengeAttempt => {
    if (!user) throw new Error('User must be logged in to create an attempt');
    const attempt = dbService.createAttempt(
      challengeId,
      user.id,
      mode,
      user.full_name,
      user.email
    );
    reloadAllData();
    return attempt;
  };

  const logAction = (attemptId: string, actionType: string, actionData: any = {}): StudentAction => {
    return dbService.logAction(attemptId, actionType, actionData);
  };

  const submitChallenge = async (attemptId: string, submissionData: any): Promise<Evaluation> => {
    if (!user) throw new Error('User must be authenticated to submit work');

    const attempt = dbService.getAttemptById(attemptId);
    if (!attempt) throw new Error('Attempt not found');

    const challenge = dbService.getChallengeById(attempt.challenge_id);
    if (!challenge) throw new Error('Challenge not found');

    // 1. Log submission action
    dbService.logAction(attemptId, 'Submitted solution', {
      timestamp: new Date().toISOString(),
      mode: attempt.mode,
    });

    // 2. Save submission payload
    dbService.saveSubmission(attemptId, submissionData);

    // 3. Mark attempt submitted
    attempt.status = 'submitted';
    attempt.submitted_at = new Date().toISOString();
    dbService.updateAttempt(attempt);

    // 4. Retrieve action count for process evidence
    const actions = dbService.getActionsForAttempt(attemptId);

    // 5. Run multi-layer evaluation
    const evaluation = runMultiLayerEvaluation({
      attempt,
      challenge,
      submissionData,
      actionCount: actions.length,
    });

    // 6. Save evaluation
    dbService.saveEvaluation(evaluation);

    // 7. Update student competencies
    Object.entries(evaluation.competency_scores).forEach(([comp, score]) => {
      dbService.updateStudentCompetency(user.id, comp, score);
    });

    // 8. Generate personalized recommendation if in assessment mode or low score
    generatePersonalizedRecommendation(user.id, evaluation, challenge.id);

    // 9. Reload state
    reloadAllData();

    return evaluation;
  };

  const finalizeTeacherReview = (attemptId: string, adjustedScore: number, teacherFeedback: string) => {
    const existing = dbService.getEvaluationForAttempt(attemptId);
    if (!existing) return;

    const updated: Evaluation = {
      ...existing,
      teacher_adjusted_score: adjustedScore,
      final_score: adjustedScore,
      teacher_feedback: teacherFeedback,
      review_status: 'finalized',
      reviewed_by: user?.id,
      reviewed_at: new Date().toISOString(),
    };

    dbService.saveEvaluation(updated);
    reloadAllData();
  };

  const getAttemptById = (attemptId: string): ChallengeAttempt | undefined => {
    return dbService.getAttemptById(attemptId);
  };

  const getEvaluationForAttempt = (attemptId: string): Evaluation | undefined => {
    return dbService.getEvaluationForAttempt(attemptId);
  };

  const getActionsForAttempt = (attemptId: string): StudentAction[] => {
    return dbService.getActionsForAttempt(attemptId);
  };

  // Supervised Labs Methods
  const saveSupervisedLab = (lab: SupervisedLab): SupervisedLab => {
    const saved = dbService.saveSupervisedLab(lab);
    reloadAllData();
    return saved;
  };

  const deleteSupervisedLab = (id: string): boolean => {
    const ok = dbService.deleteSupervisedLab(id);
    reloadAllData();
    return ok;
  };

  const toggleSupervisedLabStatus = (id: string, status: 'active' | 'closed') => {
    const all = dbService.getSupervisedLabs();
    const found = all.find((l) => l.id === id);
    if (found) {
      dbService.saveSupervisedLab({ ...found, status });
      reloadAllData();
    }
  };

  const submitSupervisedLab = (submission: SupervisedLabSubmission): SupervisedLabSubmission => {
    const saved = dbService.saveSupervisedSubmission(submission);
    reloadAllData();
    return saved;
  };

  // Faculty Allocation, Class Roster & Attendance Methods
  const saveFacultyAllocation = (allocation: FacultyAllocation): FacultyAllocation => {
    const saved = dbService.saveFacultyAllocation(allocation);
    reloadAllData();
    return saved;
  };

  const deleteFacultyAllocation = (id: string): boolean => {
    const ok = dbService.deleteFacultyAllocation(id);
    reloadAllData();
    return ok;
  };

  const saveClassRosterBatch = (students: ClassRosterStudent[]): ClassRosterStudent[] => {
    const saved = dbService.saveClassRosterBatch(students);
    reloadAllData();
    return saved;
  };

  const deleteClassRosterStudent = (id: string): boolean => {
    const ok = dbService.deleteClassRosterStudent(id);
    reloadAllData();
    return ok;
  };

  const saveAttendanceSession = (session: AttendanceSession): AttendanceSession => {
    const saved = dbService.saveAttendanceSession(session);
    reloadAllData();
    return saved;
  };

  const deleteAttendanceSession = (id: string): boolean => {
    const ok = dbService.deleteAttendanceSession(id);
    reloadAllData();
    return ok;
  };

  return (
    <CourseContext.Provider
      value={{
        departments,
        courses,
        activeCourse,
        course: activeCourse,
        setActiveCourse,
        units,
        outcomes,
        challenges,
        attempts,
        evaluations,
        studentCompetencies,
        studentRecommendations,
        supervisedLabs,
        supervisedSubmissions,
        allProfiles,
        facultyAllocations,
        classRoster,
        attendanceSessions,
        reloadAllData,
        saveFacultyAllocation,
        deleteFacultyAllocation,
        saveClassRosterBatch,
        deleteClassRosterStudent,
        saveAttendanceSession,
        deleteAttendanceSession,
        saveSupervisedLab,
        deleteSupervisedLab,
        toggleSupervisedLabStatus,
        submitSupervisedLab,
        addDepartment,
        deleteDepartment,
        addCourse,
        deleteCourse,
        saveChallenge,
        publishChallenge,
        assignChallenge,
        unassignChallenge,
        deleteChallenge,
        createAttempt,
        logAction,
        submitChallenge,
        finalizeTeacherReview,
        getAttemptById,
        getEvaluationForAttempt,
        getActionsForAttempt,
      }}
    >
      {children}
    </CourseContext.Provider>
  );
};

export const useCourse = () => {
  const context = useContext(CourseContext);
  if (!context) {
    throw new Error('useCourse must be used within a CourseProvider');
  }
  return context;
};
