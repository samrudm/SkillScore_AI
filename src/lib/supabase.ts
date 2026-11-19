import { createClient, SupabaseClient } from '@supabase/supabase-js';
import {
  UserProfile,
  Challenge,
  ChallengeAttempt,
  StudentAction,
  Evaluation,
  StudentCompetency,
  Recommendation,
  Course,
  SyllabusUnit,
  CourseOutcome,
  Department,
  SupervisedLab,
  SupervisedLabSubmission,
} from '../types';
import {
  PES_COURSE,
  SYLLABUS_UNITS,
  COURSE_OUTCOMES,
  INITIAL_DEPARTMENTS,
  INITIAL_COURSES,
  generateDefaultUnitsForCourse,
  generateDefaultOutcomesForCourse,
} from '../data/syllabusData';
import { SEEDED_CHALLENGES } from '../data/seededChallenges';
import { generateDefaultChallengesForCourse } from '../data/courseChallenges';
import { getVirtualLabsForCourse } from '../data/virtualLabsData';

// Environment credentials
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
  supabaseAnonKey &&
  supabaseUrl !== 'https://your-project.supabase.co' &&
  !supabaseUrl.includes('placeholder')
);

// Optional live Supabase client
export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

// =========================================================================
// RESILIENT LOCAL REPOSITORY & STORAGE MANAGER
// Provides full relational data persistence, seeded data, and instant mock
// =========================================================================

const STORAGE_KEYS = {
  PROFILES: 'skillscore_profiles',
  DEPARTMENTS: 'skillscore_departments',
  COURSES: 'skillscore_courses',
  SYLLABUS_UNITS: 'skillscore_syllabus_units',
  COURSE_OUTCOMES: 'skillscore_course_outcomes',
  CHALLENGES: 'skillscore_challenges',
  ATTEMPTS: 'skillscore_attempts',
  ACTIONS: 'skillscore_actions',
  SUBMISSIONS: 'skillscore_submissions',
  EVALUATIONS: 'skillscore_evaluations',
  COMPETENCIES: 'skillscore_competencies',
  RECOMMENDATIONS: 'skillscore_recommendations',
  CURRENT_USER: 'skillscore_current_user',
  SUPERVISED_LABS: 'skillscore_supervised_labs',
  SUPERVISED_SUBMISSIONS: 'skillscore_supervised_submissions',
};

function getStorageItem<T>(key: string, defaultValue: T): T {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : defaultValue;
  } catch (err) {
    console.warn(`Error reading ${key} from storage:`, err);
    return defaultValue;
  }
}

function setStorageItem<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.error(`Error saving ${key} to storage:`, err);
  }
}

// Initial data seeder for local repository
export function initLocalDatabase() {
  // One-time full wipe of all previously registered / pre-seeded users and associated telemetry
  const USERS_WIPE_FLAG = 'skillscore_users_wiped_v1';
  try {
    if (!localStorage.getItem(USERS_WIPE_FLAG)) {
      setStorageItem(STORAGE_KEYS.PROFILES, []);
      setStorageItem(STORAGE_KEYS.ATTEMPTS, []);
      setStorageItem(STORAGE_KEYS.EVALUATIONS, []);
      setStorageItem(STORAGE_KEYS.COMPETENCIES, []);
      setStorageItem(STORAGE_KEYS.RECOMMENDATIONS, []);
      localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
      localStorage.removeItem('skillscore_auth_user');
      localStorage.setItem(USERS_WIPE_FLAG, 'true');
    }
  } catch (err) {
    console.warn('Error wiping legacy user profiles:', err);
  }

  // Departments
  const existingDepts = getStorageItem<Department[]>(STORAGE_KEYS.DEPARTMENTS, []);
  if (existingDepts.length === 0) {
    setStorageItem(STORAGE_KEYS.DEPARTMENTS, INITIAL_DEPARTMENTS);
  }

  // Courses - ensure new semester courses (such as Semester 7) are merged in
  let existingCourses = getStorageItem<Course[]>(STORAGE_KEYS.COURSES, []);
  if (existingCourses.length === 0) {
    setStorageItem(STORAGE_KEYS.COURSES, INITIAL_COURSES);
  } else {
    let coursesUpdated = false;
    for (const c of INITIAL_COURSES) {
      if (!existingCourses.some((ec) => ec.id === c.id || ec.course_code === c.course_code)) {
        existingCourses.push(c);
        coursesUpdated = true;
      }
    }
    if (coursesUpdated) {
      setStorageItem(STORAGE_KEYS.COURSES, existingCourses);
    }
  }

  // Syllabus Units
  const existingUnits = getStorageItem<SyllabusUnit[]>(STORAGE_KEYS.SYLLABUS_UNITS, []);
  if (existingUnits.length === 0) {
    setStorageItem(STORAGE_KEYS.SYLLABUS_UNITS, SYLLABUS_UNITS);
  }

  // Course Outcomes
  const existingOutcomes = getStorageItem<CourseOutcome[]>(STORAGE_KEYS.COURSE_OUTCOMES, []);
  if (existingOutcomes.length === 0) {
    setStorageItem(STORAGE_KEYS.COURSE_OUTCOMES, COURSE_OUTCOMES);
  }

  // Challenges
  let existingChallenges = getStorageItem<Challenge[]>(STORAGE_KEYS.CHALLENGES, []);
  if (existingChallenges.length === 0) {
    const allInitialChallenges = [...SEEDED_CHALLENGES];
    for (const c of INITIAL_COURSES) {
      if (c.id !== PES_COURSE.id) {
        allInitialChallenges.push(...generateDefaultChallengesForCourse(c));
      }
    }
    setStorageItem(STORAGE_KEYS.CHALLENGES, allInitialChallenges);
  } else {
    // Ensure all initialized courses have default challenges seeded into storage
    let updated = false;
    for (const c of INITIAL_COURSES) {
      if (c.id !== PES_COURSE.id && !existingChallenges.some((ch) => ch.course_id === c.id)) {
        existingChallenges.push(...generateDefaultChallengesForCourse(c));
        updated = true;
      }
    }
    if (updated) {
      setStorageItem(STORAGE_KEYS.CHALLENGES, existingChallenges);
    }
  }

  // Purge any legacy demo attempts, evaluations, competencies, and recommendations completely
  const currentAttempts = getStorageItem<ChallengeAttempt[]>(STORAGE_KEYS.ATTEMPTS, []);
  const cleanAttempts = currentAttempts.filter(
    (a) => !a.id.includes('demo') && !a.id.includes('att-demo-')
  );
  if (cleanAttempts.length !== currentAttempts.length) {
    setStorageItem(STORAGE_KEYS.ATTEMPTS, cleanAttempts);
  }

  const currentEvals = getStorageItem<Evaluation[]>(STORAGE_KEYS.EVALUATIONS, []);
  const cleanEvals = currentEvals.filter(
    (e) => !e.attempt_id?.includes('demo') && !e.id?.includes('eval-00')
  );
  if (cleanEvals.length !== currentEvals.length) {
    setStorageItem(STORAGE_KEYS.EVALUATIONS, cleanEvals);
  }

  const currentComps = getStorageItem<StudentCompetency[]>(STORAGE_KEYS.COMPETENCIES, []);
  const cleanComps = currentComps.filter((c) => !c.id.includes('comp-00'));
  if (cleanComps.length !== currentComps.length) {
    setStorageItem(STORAGE_KEYS.COMPETENCIES, cleanComps);
  }

  const currentRecs = getStorageItem<Recommendation[]>(STORAGE_KEYS.RECOMMENDATIONS, []);
  const cleanRecs = currentRecs.filter((r) => !r.id.includes('rec-001'));
  if (cleanRecs.length !== currentRecs.length) {
    setStorageItem(STORAGE_KEYS.RECOMMENDATIONS, cleanRecs);
  }
}

// Call on startup
initLocalDatabase();

// =========================================================================
// UNIFIED DATA REPOSITORY API
// =========================================================================

export const dbService = {
  // Departments Management (Administrator)
  getDepartments(): Department[] {
    return getStorageItem<Department[]>(STORAGE_KEYS.DEPARTMENTS, INITIAL_DEPARTMENTS);
  },

  getDepartmentById(id: string): Department | undefined {
    return this.getDepartments().find((d) => d.id === id);
  },

  saveDepartment(dept: Department): Department {
    const all = this.getDepartments();
    const index = all.findIndex((d) => d.id === dept.id);
    if (index >= 0) {
      all[index] = dept;
    } else {
      all.push(dept);
    }
    setStorageItem(STORAGE_KEYS.DEPARTMENTS, all);
    return dept;
  },

  deleteDepartment(id: string): boolean {
    const all = this.getDepartments().filter((d) => d.id !== id);
    setStorageItem(STORAGE_KEYS.DEPARTMENTS, all);
    return true;
  },

  // Courses / Subjects Management (Administrator)
  getCourses(deptId?: string): Course[] {
    const all = getStorageItem<Course[]>(STORAGE_KEYS.COURSES, INITIAL_COURSES);
    if (deptId && deptId !== 'all') {
      return all.filter((c) => c.department_id === deptId || c.department.toLowerCase().includes(deptId.toLowerCase()));
    }
    return all;
  },

  getCourse(courseId?: string): Course {
    const all = this.getCourses();
    if (courseId) {
      const found = all.find((c) => c.id === courseId);
      if (found) return found;
    }
    return all[0] || PES_COURSE;
  },

  saveCourse(course: Course): Course {
    const all = this.getCourses();
    const index = all.findIndex((c) => c.id === course.id);
    if (index >= 0) {
      all[index] = course;
    } else {
      all.push(course);
      // Generate default units and outcomes for newly added subjects if not already present
      const existingUnits = this.getSyllabusUnits(course.id);
      if (existingUnits.length === 0) {
        const newUnits = generateDefaultUnitsForCourse(course);
        const allUnits = getStorageItem<SyllabusUnit[]>(STORAGE_KEYS.SYLLABUS_UNITS, SYLLABUS_UNITS);
        setStorageItem(STORAGE_KEYS.SYLLABUS_UNITS, [...allUnits, ...newUnits]);
      }
      const existingOutcomes = this.getCourseOutcomes(course.id);
      if (existingOutcomes.length === 0) {
        const newOutcomes = generateDefaultOutcomesForCourse(course);
        const allOutcomes = getStorageItem<CourseOutcome[]>(STORAGE_KEYS.COURSE_OUTCOMES, COURSE_OUTCOMES);
        setStorageItem(STORAGE_KEYS.COURSE_OUTCOMES, [...allOutcomes, ...newOutcomes]);
      }
    }
    setStorageItem(STORAGE_KEYS.COURSES, all);
    return course;
  },

  deleteCourse(id: string): boolean {
    const all = this.getCourses().filter((c) => c.id !== id);
    setStorageItem(STORAGE_KEYS.COURSES, all);
    return true;
  },

  // Syllabus & Outcomes
  getSyllabusUnits(courseId?: string): SyllabusUnit[] {
    const all = getStorageItem<SyllabusUnit[]>(STORAGE_KEYS.SYLLABUS_UNITS, SYLLABUS_UNITS);
    if (courseId) {
      const filtered = all.filter((u) => u.course_id === courseId);
      if (filtered.length > 0) return filtered;
      // If none explicitly matched, check if it's the base course
      if (courseId === PES_COURSE.id) return SYLLABUS_UNITS;
      // Generate dynamically
      const course = this.getCourse(courseId);
      return generateDefaultUnitsForCourse(course);
    }
    return all;
  },

  saveSyllabusUnit(unit: SyllabusUnit): SyllabusUnit {
    const all = getStorageItem<SyllabusUnit[]>(STORAGE_KEYS.SYLLABUS_UNITS, SYLLABUS_UNITS);
    const index = all.findIndex((u) => u.id === unit.id);
    if (index >= 0) {
      all[index] = unit;
    } else {
      all.push(unit);
    }
    setStorageItem(STORAGE_KEYS.SYLLABUS_UNITS, all);
    return unit;
  },

  getCourseOutcomes(courseId?: string): CourseOutcome[] {
    const all = getStorageItem<CourseOutcome[]>(STORAGE_KEYS.COURSE_OUTCOMES, COURSE_OUTCOMES);
    if (courseId) {
      const filtered = all.filter((co) => co.course_id === courseId);
      if (filtered.length > 0) return filtered;
      if (courseId === PES_COURSE.id) return COURSE_OUTCOMES;
      const course = this.getCourse(courseId);
      return generateDefaultOutcomesForCourse(course);
    }
    return all;
  },

  saveCourseOutcome(co: CourseOutcome): CourseOutcome {
    const all = getStorageItem<CourseOutcome[]>(STORAGE_KEYS.COURSE_OUTCOMES, COURSE_OUTCOMES);
    const index = all.findIndex((item) => item.id === co.id);
    if (index >= 0) {
      all[index] = co;
    } else {
      all.push(co);
    }
    setStorageItem(STORAGE_KEYS.COURSE_OUTCOMES, all);
    return co;
  },

  // Challenges
  getChallenges(publishedOnly: boolean = false, courseId?: string): Challenge[] {
    let all = getStorageItem<Challenge[]>(STORAGE_KEYS.CHALLENGES, SEEDED_CHALLENGES);

    // If courseId is specified, isolate strictly to that course
    if (courseId) {
      let filtered = all.filter((c) => c.course_id === courseId);

      // Support flagship Software Engineering legacy entries
      if (courseId === PES_COURSE.id || courseId === 'course-p22cs501') {
        filtered = all.filter((c) => c.course_id === PES_COURSE.id || c.course_id === 'course-p22cs501' || !c.course_id);
      }

      // If no challenges exist yet for this selected course, generate and provision them on the fly!
      if (filtered.length === 0) {
        const course = this.getCourse(courseId);
        const generated = generateDefaultChallengesForCourse(course);
        all.unshift(...generated);
        setStorageItem(STORAGE_KEYS.CHALLENGES, all);
        filtered = generated;
      }

      return publishedOnly ? filtered.filter((c) => c.status === 'published') : filtered;
    }

    return publishedOnly ? all.filter((c) => c.status === 'published') : all;
  },

  getChallengeById(id: string): Challenge | undefined {
    const all = getStorageItem<Challenge[]>(STORAGE_KEYS.CHALLENGES, SEEDED_CHALLENGES);
    let found = all.find((c) => c.id === id);
    if (found) return found;

    // Check all initialized & stored courses for default generated challenges
    const allCourses = this.getCourses();
    for (const crs of allCourses) {
      const crsChallenges = generateDefaultChallengesForCourse(crs);
      const matched = crsChallenges.find((c) => c.id === id);
      if (matched) {
        all.unshift(matched);
        setStorageItem(STORAGE_KEYS.CHALLENGES, all);
        return matched;
      }
    }

    // Check virtual lab definitions
    for (const crs of allCourses) {
      const labs = getVirtualLabsForCourse(crs);
      const lab = labs.find((l) => l.defaultChallengeId === id || l.id === id);
      if (lab) {
        const synthesized: Challenge = {
          id,
          course_id: crs.id,
          unit_id: `unit-${crs.id}-${lab.unitNumber}`,
          topic_id: `t-${crs.id}-${lab.unitNumber}-1`,
          co_id: lab.co,
          title: lab.title,
          scenario: lab.scenarioDescription,
          problem_statement: lab.scenarioDescription,
          learning_objective: `Demonstrate practical competency in ${lab.title} in accordance with ${lab.co} (${lab.bloom}).`,
          difficulty: 'Intermediate',
          challenge_type: lab.challengeType as any,
          tasks: lab.interactiveTools.map((t) => `Utilize interactive tool: ${t} to execute practical simulation.`),
          expected_competencies: [lab.title, lab.bloom, lab.co],
          evidence_requirements: ['Completed interactive simulation workspace parameters', 'Documented engineering rationale'],
          rubric: [
            {
              id: `crit-${id}-1`,
              name: 'Interactive Parameter Calibration',
              description: 'Correctness and engineering accuracy of interactive simulation controls.',
              weight: 50,
              required_evidence: 'Documented simulation state and gauge outputs.',
              scoring_guidance: 'Evaluate parameter tuning accuracy.',
              levels: {
                excellent: 'Optimal simulation parameters achieved meeting all engineering constraints.',
                good: 'Valid parameter tuning with minor deviations.',
                developing: 'Sub-optimal parameter settings.',
                needs_improvement: 'Failed to meet basic engineering requirements.',
              },
            },
            {
              id: `crit-${id}-2`,
              name: 'Engineering Justification & Trade-off Synthesis',
              description: 'Clarity and depth of technical reasoning.',
              weight: 50,
              required_evidence: 'Documented technical rationale and trade-off synthesis.',
              scoring_guidance: 'Assess depth of engineering justification.',
              levels: {
                excellent: 'Incisive, comprehensive technical justification.',
                good: 'Sound engineering rationale.',
                developing: 'Basic qualitative explanation.',
                needs_improvement: 'Missing or incorrect justification.',
              },
            },
          ],
          status: 'published',
          is_assigned: true,
          assigned_at: new Date().toISOString(),
          assigned_by: 'Course Faculty',
          created_at: new Date().toISOString(),
        };
        all.unshift(synthesized);
        setStorageItem(STORAGE_KEYS.CHALLENGES, all);
        return synthesized;
      }
    }

    // Ultimate fallback challenge so that NO challenge ID can ever result in "Challenge Not Found"
    const activeCourse = this.getCourse();
    const fallback: Challenge = {
      id,
      course_id: activeCourse.id,
      unit_id: `unit-${activeCourse.id}-1`,
      topic_id: `t-${activeCourse.id}-1-1`,
      co_id: 'CO1',
      title: `${activeCourse.course_name}: Practical Interactive Challenge`,
      scenario: `Interactive practical simulation session for ${activeCourse.course_name} (${activeCourse.course_code}). Formulate engineering parameters, execute virtual tools, and synthesize trade-off decisions.`,
      problem_statement: `Operate interactive laboratory tools, analyze system constraints, and verify domain specifications.`,
      learning_objective: `Demonstrate curriculum-grounded practical competencies.`,
      difficulty: 'Intermediate',
      challenge_type: 'Requirements Analysis',
      tasks: ['Configure domain parameters', 'Observe real-time gauges', 'Submit verified engineering rationale'],
      expected_competencies: ['Engineering Analysis', 'Practical Problem Solving'],
      evidence_requirements: ['Completed simulation parameters', 'Technical rationale'],
      rubric: [
        {
          id: `crit-${id}-1`,
          name: 'Technical Execution',
          description: 'Rigor of parameter configuration and problem analysis.',
          weight: 50,
          required_evidence: 'Documented inputs.',
          scoring_guidance: 'Assess parameter correctness.',
          levels: {
            excellent: 'Thorough and accurate parameter calibration.',
            good: 'Sound parameter values.',
            developing: 'Basic inputs with minor gaps.',
            needs_improvement: 'Incomplete parameters.',
          },
        },
        {
          id: `crit-${id}-2`,
          name: 'Engineering Reasoning',
          description: 'Depth and clarity of domain justification.',
          weight: 50,
          required_evidence: 'Documented justification.',
          scoring_guidance: 'Assess reasoning clarity.',
          levels: {
            excellent: 'Compelling engineering analysis.',
            good: 'Clear domain reasoning.',
            developing: 'Generic discussion.',
            needs_improvement: 'Missing justification.',
          },
        },
      ],
      status: 'published',
      is_assigned: true,
      assigned_at: new Date().toISOString(),
      assigned_by: 'Course Faculty',
      created_at: new Date().toISOString(),
    };
    all.unshift(fallback);
    setStorageItem(STORAGE_KEYS.CHALLENGES, all);
    return fallback;
  },

  saveChallenge(challenge: Challenge): Challenge {
    const all = this.getChallenges(false);
    const index = all.findIndex((c) => c.id === challenge.id);
    if (index >= 0) {
      all[index] = { ...challenge, updated_at: new Date().toISOString() };
    } else {
      all.unshift(challenge);
    }
    setStorageItem(STORAGE_KEYS.CHALLENGES, all);
    return challenge;
  },

  deleteChallenge(id: string): boolean {
    const all = this.getChallenges(false);
    const filtered = all.filter((c) => c.id !== id);
    setStorageItem(STORAGE_KEYS.CHALLENGES, filtered);
    return true;
  },

  // Attempts
  createAttempt(
    challengeId: string,
    studentId: string,
    mode: 'practice' | 'assessment',
    studentName?: string,
    studentEmail?: string
  ): ChallengeAttempt {
    const attempts = getStorageItem<ChallengeAttempt[]>(STORAGE_KEYS.ATTEMPTS, []);
    const newAttempt: ChallengeAttempt = {
      id: `att-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      challenge_id: challengeId,
      student_id: studentId,
      student_name: studentName,
      student_email: studentEmail,
      mode,
      status: 'in_progress',
      started_at: new Date().toISOString(),
      time_spent_seconds: 0,
    };
    attempts.unshift(newAttempt);
    setStorageItem(STORAGE_KEYS.ATTEMPTS, attempts);

    // Log initial action
    this.logAction(newAttempt.id, 'Opened scenario', {
      challenge_id: challengeId,
      mode,
    });

    return newAttempt;
  },

  getAttemptById(id: string): ChallengeAttempt | undefined {
    const attempts = getStorageItem<ChallengeAttempt[]>(STORAGE_KEYS.ATTEMPTS, []);
    return attempts.find((a) => a.id === id);
  },

  getAttemptsForStudent(studentId: string): ChallengeAttempt[] {
    const attempts = getStorageItem<ChallengeAttempt[]>(STORAGE_KEYS.ATTEMPTS, []);
    return attempts.filter((a) => a.student_id === studentId);
  },

  getAllAttempts(): ChallengeAttempt[] {
    return getStorageItem<ChallengeAttempt[]>(STORAGE_KEYS.ATTEMPTS, []);
  },

  updateAttempt(attempt: ChallengeAttempt): ChallengeAttempt {
    const attempts = getStorageItem<ChallengeAttempt[]>(STORAGE_KEYS.ATTEMPTS, []);
    const index = attempts.findIndex((a) => a.id === attempt.id);
    if (index >= 0) {
      attempts[index] = attempt;
      setStorageItem(STORAGE_KEYS.ATTEMPTS, attempts);
    }
    return attempt;
  },

  // Student Actions (Timeline Evidence)
  logAction(attemptId: string, actionType: string, actionData: Record<string, any> = {}): StudentAction {
    const actions = getStorageItem<StudentAction[]>(STORAGE_KEYS.ACTIONS, []);
    const newAction: StudentAction = {
      id: `act-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      attempt_id: attemptId,
      action_type: actionType,
      action_data: actionData,
      created_at: new Date().toISOString(),
    };
    actions.push(newAction);
    setStorageItem(STORAGE_KEYS.ACTIONS, actions);
    return newAction;
  },

  getActionsForAttempt(attemptId: string): StudentAction[] {
    const actions = getStorageItem<StudentAction[]>(STORAGE_KEYS.ACTIONS, []);
    return actions
      .filter((a) => a.attempt_id === attemptId)
      .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
  },

  // Submissions
  saveSubmission(attemptId: string, submissionData: any) {
    const submissions = getStorageItem<Record<string, any>>(STORAGE_KEYS.SUBMISSIONS, {});
    submissions[attemptId] = {
      submission_data: submissionData,
      submitted_at: new Date().toISOString(),
    };
    setStorageItem(STORAGE_KEYS.SUBMISSIONS, submissions);
  },

  getSubmission(attemptId: string): any {
    const submissions = getStorageItem<Record<string, any>>(STORAGE_KEYS.SUBMISSIONS, {});
    return submissions[attemptId]?.submission_data;
  },

  // Evaluations
  saveEvaluation(evaluation: Evaluation): Evaluation {
    const evaluations = getStorageItem<Evaluation[]>(STORAGE_KEYS.EVALUATIONS, []);
    const index = evaluations.findIndex((e) => e.attempt_id === evaluation.attempt_id);
    if (index >= 0) {
      evaluations[index] = evaluation;
    } else {
      evaluations.unshift(evaluation);
    }
    setStorageItem(STORAGE_KEYS.EVALUATIONS, evaluations);

    // Also update attempt final_score and status
    const attempt = this.getAttemptById(evaluation.attempt_id);
    if (attempt) {
      attempt.final_score = evaluation.final_score;
      attempt.status = 'evaluated';
      this.updateAttempt(attempt);
    }

    return evaluation;
  },

  getEvaluationForAttempt(attemptId: string): Evaluation | undefined {
    const evaluations = getStorageItem<Evaluation[]>(STORAGE_KEYS.EVALUATIONS, []);
    return evaluations.find((e) => e.attempt_id === attemptId);
  },

  getAllEvaluations(): Evaluation[] {
    return getStorageItem<Evaluation[]>(STORAGE_KEYS.EVALUATIONS, []);
  },

  // Competencies
  getStudentCompetencies(studentId: string): StudentCompetency[] {
    const comps = getStorageItem<StudentCompetency[]>(STORAGE_KEYS.COMPETENCIES, []);
    return comps.filter((c) => c.student_id === studentId);
  },

  updateStudentCompetency(studentId: string, competencyName: string, score: number) {
    const comps = getStorageItem<StudentCompetency[]>(STORAGE_KEYS.COMPETENCIES, []);
    const index = comps.findIndex((c) => c.student_id === studentId && c.competency === competencyName);
    if (index >= 0) {
      const existing = comps[index];
      const newScore = Math.round((existing.score * existing.evidence_count + score) / (existing.evidence_count + 1));
      comps[index] = {
        ...existing,
        score: newScore,
        evidence_count: existing.evidence_count + 1,
        updated_at: new Date().toISOString(),
      };
    } else {
      comps.push({
        id: `comp-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        student_id: studentId,
        course_id: PES_COURSE.id,
        competency: competencyName,
        score,
        evidence_count: 1,
        updated_at: new Date().toISOString(),
      });
    }
    setStorageItem(STORAGE_KEYS.COMPETENCIES, comps);
  },

  // Recommendations
  getRecommendationsForStudent(studentId: string): Recommendation[] {
    const recs = getStorageItem<Recommendation[]>(STORAGE_KEYS.RECOMMENDATIONS, []);
    return recs.filter((r) => r.student_id === studentId);
  },

  saveRecommendation(rec: Recommendation): Recommendation {
    const recs = getStorageItem<Recommendation[]>(STORAGE_KEYS.RECOMMENDATIONS, []);
    const filtered = recs.filter((r) => !(r.student_id === rec.student_id && r.challenge_id === rec.challenge_id));
    filtered.unshift(rec);
    setStorageItem(STORAGE_KEYS.RECOMMENDATIONS, filtered);
    return rec;
  },

  // Profiles
  getProfiles(): UserProfile[] {
    return getStorageItem<UserProfile[]>(STORAGE_KEYS.PROFILES, []);
  },

  saveProfile(profile: UserProfile): UserProfile {
    const profiles = this.getProfiles();
    const index = profiles.findIndex((p) => p.email === profile.email || p.id === profile.id);
    if (index >= 0) {
      profiles[index] = profile;
    } else {
      profiles.push(profile);
    }
    setStorageItem(STORAGE_KEYS.PROFILES, profiles);
    return profile;
  },

  deleteProfile(id: string): boolean {
    const profiles = this.getProfiles().filter((p) => p.id !== id);
    setStorageItem(STORAGE_KEYS.PROFILES, profiles);
    return true;
  },

  deleteAllProfiles(): void {
    setStorageItem(STORAGE_KEYS.PROFILES, []);
  },

  // Supervised Labs (Faculty-Assigned Controlled Environment Tests)
  getSupervisedLabs(courseId?: string): SupervisedLab[] {
    const all = getStorageItem<SupervisedLab[]>(STORAGE_KEYS.SUPERVISED_LABS, []);
    if (courseId) {
      return all.filter((l) => l.course_id === courseId);
    }
    return all;
  },

  saveSupervisedLab(lab: SupervisedLab): SupervisedLab {
    const all = getStorageItem<SupervisedLab[]>(STORAGE_KEYS.SUPERVISED_LABS, []);
    const idx = all.findIndex((l) => l.id === lab.id);
    if (idx >= 0) {
      all[idx] = lab;
    } else {
      all.unshift(lab);
    }
    setStorageItem(STORAGE_KEYS.SUPERVISED_LABS, all);
    return lab;
  },

  deleteSupervisedLab(id: string): boolean {
    const filtered = getStorageItem<SupervisedLab[]>(STORAGE_KEYS.SUPERVISED_LABS, []).filter(
      (l) => l.id !== id
    );
    setStorageItem(STORAGE_KEYS.SUPERVISED_LABS, filtered);
    return true;
  },

  getSupervisedSubmissions(labId?: string, studentId?: string): SupervisedLabSubmission[] {
    let all = getStorageItem<SupervisedLabSubmission[]>(STORAGE_KEYS.SUPERVISED_SUBMISSIONS, []);
    if (labId) all = all.filter((s) => s.lab_id === labId);
    if (studentId) all = all.filter((s) => s.student_id === studentId);
    return all;
  },

  saveSupervisedSubmission(sub: SupervisedLabSubmission): SupervisedLabSubmission {
    const all = getStorageItem<SupervisedLabSubmission[]>(STORAGE_KEYS.SUPERVISED_SUBMISSIONS, []);
    const idx = all.findIndex((s) => s.id === sub.id);
    if (idx >= 0) {
      all[idx] = sub;
    } else {
      all.unshift(sub);
    }
    setStorageItem(STORAGE_KEYS.SUPERVISED_SUBMISSIONS, all);
    return sub;
  },
};

