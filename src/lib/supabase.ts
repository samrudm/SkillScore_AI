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
  FacultyAllocation,
  ClassRosterStudent,
  AttendanceSession,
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

// Environment credentials (sanitize quotes/whitespace and support publishable alias)
const cleanEnvVal = (val?: string) => (val || '').trim().replace(/^['"]+|['"]+$/g, '').trim();

const rawSupabaseUrl = cleanEnvVal(import.meta.env.VITE_SUPABASE_URL);
const supabaseUrl =
  rawSupabaseUrl && !rawSupabaseUrl.startsWith('http') && rawSupabaseUrl.includes('.supabase.')
    ? `https://${rawSupabaseUrl}`
    : rawSupabaseUrl;

const supabaseAnonKey = cleanEnvVal(
  import.meta.env.VITE_SUPABASE_ANON_KEY || import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY
);

const isValidSupabaseUrl = Boolean(
  supabaseUrl &&
    supabaseUrl.startsWith('http') &&
    !supabaseUrl.includes('your-project') &&
    !supabaseUrl.includes('placeholder')
);

const isValidSupabaseKey = Boolean(
  supabaseAnonKey &&
    !supabaseAnonKey.includes('your-supabase-anon-key') &&
    !supabaseAnonKey.includes('placeholder')
);

export const isSupabaseConfigured = Boolean(isValidSupabaseUrl && isValidSupabaseKey);

export function getSupabaseConfigDiagnostics(): string {
  const parts: string[] = [];
  if (!supabaseUrl) parts.push('VITE_SUPABASE_URL is empty in build');
  else if (!isValidSupabaseUrl) parts.push('VITE_SUPABASE_URL looks like a placeholder or invalid URL');
  if (!supabaseAnonKey) parts.push('VITE_SUPABASE_ANON_KEY is empty in build');
  else if (!isValidSupabaseKey) parts.push('VITE_SUPABASE_ANON_KEY looks like a placeholder');
  return parts.join('; ');
}

// Live Supabase client (null when env credentials are blank/placeholders)
export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null;

export function sanitizeProfile(row: any): UserProfile {
  if (!row || typeof row !== 'object') return row;
  const { access_password: _removed, ...clean } = row;
  return clean as UserProfile;
}

export function clearSessionProfileCache(): void {
  try {
    localStorage.removeItem(STORAGE_KEYS.PROFILES);
    localStorage.removeItem('skillscore_current_user');
    localStorage.removeItem('skillscore_auth_user');
  } catch {
    // Ignore storage cleanup errors
  }
}

export async function invokeAdminProvisionEdgeFunction<T = any>(
  body: Record<string, any>
): Promise<{ data?: T; error?: string }> {
  if (!supabase) {
    return { error: 'Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env.' };
  }
  const { data: sessionData } = await supabase.auth.getSession();
  const accessToken = sessionData?.session?.access_token;
  if (!accessToken) {
    return { error: 'Your Supabase Auth session has expired. Please sign in again.' };
  }

  const { data, error } = await supabase.functions.invoke('admin-provision-users', {
    body,
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (error) {
    return {
      error:
        error.message ||
        'Edge Function "admin-provision-users" failed. Ensure it is deployed in Supabase with SUPABASE_SERVICE_ROLE_KEY.',
    };
  }
  if (data && typeof data === 'object' && 'error' in data && data.error) {
    return { error: String((data as any).error) };
  }
  return { data: data as T };
}

export async function checkEdgeFunctionStatus(): Promise<{ deployed: boolean; error?: string }> {
  const { data, error } = await invokeAdminProvisionEdgeFunction<{ ok: boolean }>({ action: 'ping' });
  if (error || !data?.ok) {
    return {
      deployed: false,
      error: error || 'Edge Function "admin-provision-users" is not deployed yet.',
    };
  }
  return { deployed: true };
}

export interface SupabaseSyncStatus {
  configured: boolean;
  connected: boolean;
  lastSyncedAt?: string;
  error?: string;
}

let currentSyncStatus: SupabaseSyncStatus = {
  configured: isSupabaseConfigured,
  connected: false,
};

export function getSupabaseSyncStatus(): SupabaseSyncStatus {
  return currentSyncStatus;
}

export function getSupabaseProjectHost(): string {
  if (!supabaseUrl) return '';
  try {
    return new URL(supabaseUrl).host;
  } catch {
    return supabaseUrl;
  }
}

export interface TableSyncStat {
  table: string;
  label: string;
  localCount: number;
  remoteCount: number;
  pushedCount: number;
  ok: boolean;
  error?: string;
}

export interface DatabaseDiagnosticResult {
  configured: boolean;
  connected: boolean;
  projectHost: string;
  tables: TableSyncStat[];
  missingTables: string[];
  error?: string;
}

const TABLE_LABELS: Record<string, string> = {
  departments: 'Departments',
  profiles: 'Users (Admin / HOD / Faculty / Students)',
  courses: 'Courses / Subjects',
  syllabus_units: 'Syllabus Units',
  course_outcomes: 'Course Outcomes',
  challenges: 'Scenario Challenges',
  challenge_attempts: 'Student Attempts',
  student_actions: 'Process Evidence Timeline',
  submissions: 'Submissions',
  evaluations: 'Evaluations & Reviews',
  student_competencies: 'Student Competencies',
  recommendations: 'Recommendations',
  supervised_labs: 'Supervised Labs',
  supervised_lab_submissions: 'Supervised Lab Submissions',
  faculty_allocations: 'HOD Faculty Allocations & Timetables',
  class_roster_students: 'Section Class Rosters',
  attendance_sessions: 'Real-Time Attendance Sessions',
};

function getAllLocalTableRows(): Record<string, Record<string, any>[]> {
  const submissionsObj = getStorageItem<
    Record<string, { submission_data: any; submitted_at: string }>
  >(STORAGE_KEYS.SUBMISSIONS, {});

  const submissionRows = Object.entries(submissionsObj).map(([attemptId, val]) => ({
    id: attemptId,
    attempt_id: attemptId,
    submission_data: val?.submission_data ?? {},
    submitted_at: val?.submitted_at || new Date().toISOString(),
  }));

  return {
    departments: getStorageItem<Department[]>(STORAGE_KEYS.DEPARTMENTS, INITIAL_DEPARTMENTS),
    profiles: getStorageItem<UserProfile[]>(STORAGE_KEYS.PROFILES, []),
    courses: getStorageItem<Course[]>(STORAGE_KEYS.COURSES, INITIAL_COURSES),
    syllabus_units: getStorageItem<SyllabusUnit[]>(STORAGE_KEYS.SYLLABUS_UNITS, SYLLABUS_UNITS),
    course_outcomes: getStorageItem<CourseOutcome[]>(STORAGE_KEYS.COURSE_OUTCOMES, COURSE_OUTCOMES),
    challenges: getStorageItem<Challenge[]>(STORAGE_KEYS.CHALLENGES, SEEDED_CHALLENGES),
    challenge_attempts: getStorageItem<ChallengeAttempt[]>(STORAGE_KEYS.ATTEMPTS, []),
    student_actions: getStorageItem<StudentAction[]>(STORAGE_KEYS.ACTIONS, []),
    submissions: submissionRows,
    evaluations: getStorageItem<Evaluation[]>(STORAGE_KEYS.EVALUATIONS, []),
    student_competencies: getStorageItem<StudentCompetency[]>(STORAGE_KEYS.COMPETENCIES, []),
    recommendations: getStorageItem<Recommendation[]>(STORAGE_KEYS.RECOMMENDATIONS, []),
    supervised_labs: getStorageItem<SupervisedLab[]>(STORAGE_KEYS.SUPERVISED_LABS, []),
    supervised_lab_submissions: getStorageItem<SupervisedLabSubmission[]>(
      STORAGE_KEYS.SUPERVISED_SUBMISSIONS,
      []
    ),
    faculty_allocations: getStorageItem<FacultyAllocation[]>(STORAGE_KEYS.FACULTY_ALLOCATIONS, []),
    class_roster_students: getStorageItem<ClassRosterStudent[]>(STORAGE_KEYS.CLASS_ROSTER, []),
    attendance_sessions: getStorageItem<AttendanceSession[]>(STORAGE_KEYS.ATTENDANCE_SESSIONS, []),
  };
}

/**
 * Checks connectivity and exact local vs Supabase PostgreSQL row counts for all 17 tables.
 */
export async function checkSupabaseDatabaseStatus(): Promise<DatabaseDiagnosticResult> {
  const localMap = getAllLocalTableRows();
  const tableNames = Object.keys(TABLE_LABELS);
  const projectHost = getSupabaseProjectHost();

  if (!supabase) {
    return {
      configured: false,
      connected: false,
      projectHost,
      missingTables: [],
      error: 'VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY is missing or using placeholder values.',
      tables: tableNames.map((t) => ({
        table: t,
        label: TABLE_LABELS[t],
        localCount: localMap[t]?.length || 0,
        remoteCount: 0,
        pushedCount: 0,
        ok: false,
        error: 'Supabase not configured',
      })),
    };
  }

  const results = await Promise.all(
    tableNames.map(async (t): Promise<TableSyncStat> => {
      const localCount = localMap[t]?.length || 0;
      const { count, error } = await supabase
        .from(t)
        .select('id', { count: 'exact', head: true });

      if (error) {
        return {
          table: t,
          label: TABLE_LABELS[t],
          localCount,
          remoteCount: 0,
          pushedCount: 0,
          ok: false,
          error: error.message,
        };
      }
      return {
        table: t,
        label: TABLE_LABELS[t],
        localCount,
        remoteCount: count ?? 0,
        pushedCount: 0,
        ok: true,
      };
    })
  );

  const missingTables = results.filter((r) => !r.ok).map((r) => r.table);
  const connected = results.some((r) => r.ok);

  currentSyncStatus = {
    configured: true,
    connected,
    lastSyncedAt: connected ? new Date().toISOString() : undefined,
    error: missingTables.length > 0 ? `Missing or blocked tables: ${missingTables.join(', ')}` : undefined,
  };

  return {
    configured: true,
    connected,
    projectHost,
    tables: results,
    missingTables,
    error: currentSyncStatus.error,
  };
}

/**
 * Uploads ALL local repository records across all 17 tables to Supabase PostgreSQL
 * in safe batches and refreshes remote counts.
 */
export async function syncAllLocalToSupabase(): Promise<DatabaseDiagnosticResult> {
  const localMap = getAllLocalTableRows();
  const tableNames = Object.keys(TABLE_LABELS);
  const projectHost = getSupabaseProjectHost();

  if (!supabase) {
    return checkSupabaseDatabaseStatus();
  }

  const tableStats: TableSyncStat[] = [];

  for (const t of tableNames) {
    const rows = localMap[t] || [];
    let pushedCount = 0;
    let tableError: string | undefined;

    // public.profiles is protected by server-side RLS + anti-escalation trigger;
    // never push profiles or passwords from frontend client.
    if (rows.length > 0 && t !== 'profiles') {
      const BATCH_SIZE = 50;
      for (let i = 0; i < rows.length; i += BATCH_SIZE) {
        const batch = rows.slice(i, i + BATCH_SIZE);
        const { error } = await supabase.from(t).upsert(batch, { onConflict: 'id' });
        if (error) {
          tableError = error.message;
          break;
        }
        pushedCount += batch.length;
      }
    }

    const { count, error: countError } = await supabase
      .from(t)
      .select('id', { count: 'exact', head: true });

    const finalError = tableError || countError?.message;
    tableStats.push({
      table: t,
      label: TABLE_LABELS[t],
      localCount: rows.length,
      remoteCount: count ?? 0,
      pushedCount,
      ok: !finalError,
      error: finalError,
    });
  }

  const missingTables = tableStats.filter((r) => !r.ok).map((r) => r.table);
  const connected = tableStats.some((r) => r.ok);

  if (connected) {
    await hydrateFromSupabase();
  }

  currentSyncStatus = {
    configured: true,
    connected,
    lastSyncedAt: connected ? new Date().toISOString() : undefined,
    error: missingTables.length > 0 ? tableStats.find((r) => !r.ok)?.error : undefined,
  };

  return {
    configured: true,
    connected,
    projectHost,
    tables: tableStats,
    missingTables,
    error: currentSyncStatus.error,
  };
}

// Fire-and-forget background upsert so synchronous UI actions stay instant
function pushToSupabase(table: string, rowOrRows: Record<string, any> | Record<string, any>[]): void {
  if (!supabase) return;
  const rows = Array.isArray(rowOrRows) ? rowOrRows : [rowOrRows];
  if (rows.length === 0) return;

  supabase
    .from(table)
    .upsert(rows, { onConflict: 'id' })
    .then(({ error }) => {
      if (error) {
        console.warn(`[Supabase] Upsert to "${table}" failed:`, error.message);
      }
    });
}

function removeFromSupabase(table: string, id: string): void {
  if (!supabase) return;
  supabase
    .from(table)
    .delete()
    .eq('id', id)
    .then(({ error }) => {
      if (error) {
        console.warn(`[Supabase] Delete from "${table}" failed:`, error.message);
      }
    });
}

function removeAllFromSupabase(table: string): void {
  if (!supabase) return;
  supabase
    .from(table)
    .delete()
    .neq('id', '')
    .then(({ error }) => {
      if (error) {
        console.warn(`[Supabase] Clear "${table}" failed:`, error.message);
      }
    });
}

function mergeById<T extends { id: string }>(localItems: T[], remoteItems: T[]): T[] {
  const map = new Map<string, T>();
  localItems.forEach((item) => map.set(item.id, item));
  remoteItems.forEach((item) => map.set(item.id, item));
  return Array.from(map.values());
}

/**
 * Pulls live PostgreSQL state from Supabase into the local repository cache
 * and seeds empty curriculum tables on initial project connection.
 */
export async function hydrateFromSupabase(): Promise<boolean> {
  if (!supabase) return false;

  try {
    const [
      deptsRes,
      coursesRes,
      unitsRes,
      outcomesRes,
      challengesRes,
      profilesRes,
      attemptsRes,
      actionsRes,
      submissionsRes,
      evaluationsRes,
      competenciesRes,
      recommendationsRes,
      supLabsRes,
      supSubsRes,
      allocationsRes,
      rosterRes,
      attendanceRes,
    ] = await Promise.all([
      supabase.from('departments').select('*'),
      supabase.from('courses').select('*'),
      supabase.from('syllabus_units').select('*'),
      supabase.from('course_outcomes').select('*'),
      supabase.from('challenges').select('*'),
      supabase.from('profiles').select('*'),
      supabase.from('challenge_attempts').select('*'),
      supabase.from('student_actions').select('*'),
      supabase.from('submissions').select('*'),
      supabase.from('evaluations').select('*'),
      supabase.from('student_competencies').select('*'),
      supabase.from('recommendations').select('*'),
      supabase.from('supervised_labs').select('*'),
      supabase.from('supervised_lab_submissions').select('*'),
      supabase.from('faculty_allocations').select('*'),
      supabase.from('class_roster_students').select('*'),
      supabase.from('attendance_sessions').select('*'),
    ]);

    const firstError = [
      deptsRes.error,
      coursesRes.error,
      profilesRes.error,
      challengesRes.error,
    ].find(Boolean);

    if (firstError) {
      currentSyncStatus = {
        configured: true,
        connected: false,
        error: firstError.message,
      };
      console.warn('[Supabase] Hydration error:', firstError.message);
      return false;
    }

    // Seed initial curriculum into Supabase if remote database is freshly created
    if ((deptsRes.data?.length || 0) === 0) {
      pushToSupabase('departments', getStorageItem<Department[]>(STORAGE_KEYS.DEPARTMENTS, INITIAL_DEPARTMENTS));
    } else {
      setStorageItem(
        STORAGE_KEYS.DEPARTMENTS,
        mergeById(getStorageItem<Department[]>(STORAGE_KEYS.DEPARTMENTS, []), deptsRes.data as Department[])
      );
    }

    if ((coursesRes.data?.length || 0) === 0) {
      pushToSupabase('courses', getStorageItem<Course[]>(STORAGE_KEYS.COURSES, INITIAL_COURSES));
    } else {
      setStorageItem(
        STORAGE_KEYS.COURSES,
        mergeById(getStorageItem<Course[]>(STORAGE_KEYS.COURSES, []), coursesRes.data as Course[])
      );
    }

    if ((unitsRes.data?.length || 0) === 0) {
      pushToSupabase('syllabus_units', getStorageItem<SyllabusUnit[]>(STORAGE_KEYS.SYLLABUS_UNITS, SYLLABUS_UNITS));
    } else if (unitsRes.data) {
      setStorageItem(
        STORAGE_KEYS.SYLLABUS_UNITS,
        mergeById(getStorageItem<SyllabusUnit[]>(STORAGE_KEYS.SYLLABUS_UNITS, []), unitsRes.data as SyllabusUnit[])
      );
    }

    if ((outcomesRes.data?.length || 0) === 0) {
      pushToSupabase('course_outcomes', getStorageItem<CourseOutcome[]>(STORAGE_KEYS.COURSE_OUTCOMES, COURSE_OUTCOMES));
    } else if (outcomesRes.data) {
      setStorageItem(
        STORAGE_KEYS.COURSE_OUTCOMES,
        mergeById(getStorageItem<CourseOutcome[]>(STORAGE_KEYS.COURSE_OUTCOMES, []), outcomesRes.data as CourseOutcome[])
      );
    }

    if ((challengesRes.data?.length || 0) === 0) {
      const localChallenges = getStorageItem<Challenge[]>(STORAGE_KEYS.CHALLENGES, SEEDED_CHALLENGES);
      pushToSupabase('challenges', localChallenges.slice(0, 60));
    } else if (challengesRes.data) {
      setStorageItem(
        STORAGE_KEYS.CHALLENGES,
        mergeById(getStorageItem<Challenge[]>(STORAGE_KEYS.CHALLENGES, []), challengesRes.data as Challenge[])
      );
    }

    if (profilesRes.data) {
      setStorageItem(
        STORAGE_KEYS.PROFILES,
        (profilesRes.data as any[]).map(sanitizeProfile)
      );
    }

    if (attemptsRes.data && attemptsRes.data.length > 0) {
      setStorageItem(
        STORAGE_KEYS.ATTEMPTS,
        mergeById(getStorageItem<ChallengeAttempt[]>(STORAGE_KEYS.ATTEMPTS, []), attemptsRes.data as ChallengeAttempt[])
      );
    }

    if (actionsRes.data && actionsRes.data.length > 0) {
      setStorageItem(
        STORAGE_KEYS.ACTIONS,
        mergeById(getStorageItem<StudentAction[]>(STORAGE_KEYS.ACTIONS, []), actionsRes.data as StudentAction[])
      );
    }

    if (submissionsRes.data && submissionsRes.data.length > 0) {
      const localSubs = getStorageItem<Record<string, any>>(STORAGE_KEYS.SUBMISSIONS, {});
      for (const row of submissionsRes.data as Array<{
        attempt_id: string;
        submission_data: any;
        submitted_at: string;
      }>) {
        localSubs[row.attempt_id] = {
          submission_data: row.submission_data,
          submitted_at: row.submitted_at,
        };
      }
      setStorageItem(STORAGE_KEYS.SUBMISSIONS, localSubs);
    }

    if (evaluationsRes.data && evaluationsRes.data.length > 0) {
      setStorageItem(
        STORAGE_KEYS.EVALUATIONS,
        mergeById(getStorageItem<Evaluation[]>(STORAGE_KEYS.EVALUATIONS, []), evaluationsRes.data as Evaluation[])
      );
    }

    if (competenciesRes.data && competenciesRes.data.length > 0) {
      setStorageItem(
        STORAGE_KEYS.COMPETENCIES,
        mergeById(
          getStorageItem<StudentCompetency[]>(STORAGE_KEYS.COMPETENCIES, []),
          competenciesRes.data as StudentCompetency[]
        )
      );
    }

    if (recommendationsRes.data && recommendationsRes.data.length > 0) {
      setStorageItem(
        STORAGE_KEYS.RECOMMENDATIONS,
        mergeById(
          getStorageItem<Recommendation[]>(STORAGE_KEYS.RECOMMENDATIONS, []),
          recommendationsRes.data as Recommendation[]
        )
      );
    }

    if (supLabsRes.data && supLabsRes.data.length > 0) {
      setStorageItem(
        STORAGE_KEYS.SUPERVISED_LABS,
        mergeById(getStorageItem<SupervisedLab[]>(STORAGE_KEYS.SUPERVISED_LABS, []), supLabsRes.data as SupervisedLab[])
      );
    }

    if (supSubsRes.data && supSubsRes.data.length > 0) {
      setStorageItem(
        STORAGE_KEYS.SUPERVISED_SUBMISSIONS,
        mergeById(
          getStorageItem<SupervisedLabSubmission[]>(STORAGE_KEYS.SUPERVISED_SUBMISSIONS, []),
          supSubsRes.data as SupervisedLabSubmission[]
        )
      );
    }

    if (allocationsRes.data && allocationsRes.data.length > 0) {
      setStorageItem(
        STORAGE_KEYS.FACULTY_ALLOCATIONS,
        mergeById(
          getStorageItem<FacultyAllocation[]>(STORAGE_KEYS.FACULTY_ALLOCATIONS, []),
          allocationsRes.data as FacultyAllocation[]
        )
      );
    }

    if (rosterRes.data && rosterRes.data.length > 0) {
      setStorageItem(
        STORAGE_KEYS.CLASS_ROSTER,
        mergeById(
          getStorageItem<ClassRosterStudent[]>(STORAGE_KEYS.CLASS_ROSTER, []),
          rosterRes.data as ClassRosterStudent[]
        )
      );
    }

    if (attendanceRes.data && attendanceRes.data.length > 0) {
      setStorageItem(
        STORAGE_KEYS.ATTENDANCE_SESSIONS,
        mergeById(
          getStorageItem<AttendanceSession[]>(STORAGE_KEYS.ATTENDANCE_SESSIONS, []),
          attendanceRes.data as AttendanceSession[]
        )
      );
    }

    currentSyncStatus = {
      configured: true,
      connected: true,
      lastSyncedAt: new Date().toISOString(),
    };
    return true;
  } catch (err: any) {
    currentSyncStatus = {
      configured: true,
      connected: false,
      error: err?.message || 'Failed to sync with Supabase',
    };
    console.warn('[Supabase] Sync exception:', err);
    return false;
  }
}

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
  SUPERVISED_LABS: 'skillscore_supervised_labs',
  SUPERVISED_SUBMISSIONS: 'skillscore_supervised_submissions',
  FACULTY_ALLOCATIONS: 'skillscore_faculty_allocations',
  CLASS_ROSTER: 'skillscore_class_roster',
  ATTENDANCE_SESSIONS: 'skillscore_attendance_sessions',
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

// Initial data seeder for local curriculum & legacy browser auth key cleanup
export function initLocalDatabase() {
  try {
    // Ensure legacy plaintext/custom session storage keys are always cleared
    localStorage.removeItem('skillscore_current_user');
    localStorage.removeItem('skillscore_auth_user');
    const cachedProfiles = getStorageItem<any[]>(STORAGE_KEYS.PROFILES, []);
    if (cachedProfiles.some((p) => p && 'access_password' in p)) {
      setStorageItem(STORAGE_KEYS.PROFILES, cachedProfiles.map(sanitizeProfile));
    }
  } catch (err) {
    console.warn('Error cleaning legacy auth storage:', err);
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
    pushToSupabase('departments', dept);
    return dept;
  },

  deleteDepartment(id: string): boolean {
    const all = this.getDepartments().filter((d) => d.id !== id);
    setStorageItem(STORAGE_KEYS.DEPARTMENTS, all);
    removeFromSupabase('departments', id);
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
        pushToSupabase('syllabus_units', newUnits);
      }
      const existingOutcomes = this.getCourseOutcomes(course.id);
      if (existingOutcomes.length === 0) {
        const newOutcomes = generateDefaultOutcomesForCourse(course);
        const allOutcomes = getStorageItem<CourseOutcome[]>(STORAGE_KEYS.COURSE_OUTCOMES, COURSE_OUTCOMES);
        setStorageItem(STORAGE_KEYS.COURSE_OUTCOMES, [...allOutcomes, ...newOutcomes]);
        pushToSupabase('course_outcomes', newOutcomes);
      }
    }
    setStorageItem(STORAGE_KEYS.COURSES, all);
    pushToSupabase('courses', course);
    return course;
  },

  deleteCourse(id: string): boolean {
    const all = this.getCourses().filter((c) => c.id !== id);
    setStorageItem(STORAGE_KEYS.COURSES, all);
    removeFromSupabase('courses', id);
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
    pushToSupabase('syllabus_units', unit);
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
    pushToSupabase('course_outcomes', co);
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
    const toSave =
      index >= 0
        ? { ...challenge, updated_at: new Date().toISOString() }
        : challenge;
    if (index >= 0) {
      all[index] = toSave;
    } else {
      all.unshift(toSave);
    }
    setStorageItem(STORAGE_KEYS.CHALLENGES, all);
    pushToSupabase('challenges', toSave);
    return toSave;
  },

  deleteChallenge(id: string): boolean {
    const all = this.getChallenges(false);
    const filtered = all.filter((c) => c.id !== id);
    setStorageItem(STORAGE_KEYS.CHALLENGES, filtered);
    removeFromSupabase('challenges', id);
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
    pushToSupabase('challenge_attempts', newAttempt);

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
      pushToSupabase('challenge_attempts', attempt);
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
    pushToSupabase('student_actions', newAction);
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
    const submittedAt = new Date().toISOString();
    submissions[attemptId] = {
      submission_data: submissionData,
      submitted_at: submittedAt,
    };
    setStorageItem(STORAGE_KEYS.SUBMISSIONS, submissions);
    pushToSupabase('submissions', {
      id: attemptId,
      attempt_id: attemptId,
      submission_data: submissionData,
      submitted_at: submittedAt,
    });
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
    pushToSupabase('evaluations', evaluation);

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
    let savedComp: StudentCompetency;
    if (index >= 0) {
      const existing = comps[index];
      const newScore = Math.round((existing.score * existing.evidence_count + score) / (existing.evidence_count + 1));
      savedComp = {
        ...existing,
        score: newScore,
        evidence_count: existing.evidence_count + 1,
        updated_at: new Date().toISOString(),
      };
      comps[index] = savedComp;
    } else {
      savedComp = {
        id: `comp-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        student_id: studentId,
        course_id: PES_COURSE.id,
        competency: competencyName,
        score,
        evidence_count: 1,
        updated_at: new Date().toISOString(),
      };
      comps.push(savedComp);
    }
    setStorageItem(STORAGE_KEYS.COMPETENCIES, comps);
    pushToSupabase('student_competencies', savedComp);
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
    pushToSupabase('recommendations', rec);
    return rec;
  },

  // Profiles (cached from RLS-authorized Supabase queries; writes go through Edge Function or Auth)
  getProfiles(): UserProfile[] {
    return getStorageItem<UserProfile[]>(STORAGE_KEYS.PROFILES, []).map(sanitizeProfile);
  },

  saveProfile(profile: UserProfile): UserProfile {
    const clean = sanitizeProfile(profile);
    const profiles = this.getProfiles();
    const index = profiles.findIndex((p) => p.email === clean.email || p.id === clean.id);
    if (index >= 0) {
      profiles[index] = clean;
    } else {
      profiles.push(clean);
    }
    setStorageItem(STORAGE_KEYS.PROFILES, profiles);
    return clean;
  },

  deleteProfile(id: string): boolean {
    const profiles = this.getProfiles().filter((p) => p.id !== id);
    setStorageItem(STORAGE_KEYS.PROFILES, profiles);
    return true;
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
    pushToSupabase('supervised_labs', lab);
    return lab;
  },

  deleteSupervisedLab(id: string): boolean {
    const filtered = getStorageItem<SupervisedLab[]>(STORAGE_KEYS.SUPERVISED_LABS, []).filter(
      (l) => l.id !== id
    );
    setStorageItem(STORAGE_KEYS.SUPERVISED_LABS, filtered);
    removeFromSupabase('supervised_labs', id);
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
    pushToSupabase('supervised_lab_submissions', sub);
    return sub;
  },

  // Faculty Subject & Section Allocations (Assigned by HOD)
  getFacultyAllocations(): FacultyAllocation[] {
    return getStorageItem<FacultyAllocation[]>(STORAGE_KEYS.FACULTY_ALLOCATIONS, []);
  },

  saveFacultyAllocation(allocation: FacultyAllocation): FacultyAllocation {
    const all = this.getFacultyAllocations();
    const idx = all.findIndex((a) => a.id === allocation.id);
    if (idx >= 0) {
      all[idx] = allocation;
    } else {
      all.unshift(allocation);
    }
    setStorageItem(STORAGE_KEYS.FACULTY_ALLOCATIONS, all);
    pushToSupabase('faculty_allocations', allocation);
    return allocation;
  },

  deleteFacultyAllocation(id: string): boolean {
    const filtered = this.getFacultyAllocations().filter((a) => a.id !== id);
    setStorageItem(STORAGE_KEYS.FACULTY_ALLOCATIONS, filtered);
    removeFromSupabase('faculty_allocations', id);
    return true;
  },

  // Class Roster Students (Supports 70+ students per section A, B, C)
  getClassRoster(): ClassRosterStudent[] {
    return getStorageItem<ClassRosterStudent[]>(STORAGE_KEYS.CLASS_ROSTER, []);
  },

  saveClassRosterBatch(students: ClassRosterStudent[]): ClassRosterStudent[] {
    const all = this.getClassRoster();
    const map = new Map<string, ClassRosterStudent>();
    all.forEach((s) => map.set(s.id, s));
    students.forEach((s) => map.set(s.id, s));
    const merged = Array.from(map.values());
    setStorageItem(STORAGE_KEYS.CLASS_ROSTER, merged);
    pushToSupabase('class_roster_students', students);
    return merged;
  },

  deleteClassRosterStudent(id: string): boolean {
    const filtered = this.getClassRoster().filter((s) => s.id !== id);
    setStorageItem(STORAGE_KEYS.CLASS_ROSTER, filtered);
    removeFromSupabase('class_roster_students', id);
    return true;
  },

  // Real-Time Attendance Sessions
  getAttendanceSessions(): AttendanceSession[] {
    return getStorageItem<AttendanceSession[]>(STORAGE_KEYS.ATTENDANCE_SESSIONS, []);
  },

  saveAttendanceSession(session: AttendanceSession): AttendanceSession {
    const all = this.getAttendanceSessions();
    const toSave: AttendanceSession = {
      ...session,
      updated_at: new Date().toISOString(),
    };
    const idx = all.findIndex((s) => s.id === session.id);
    if (idx >= 0) {
      all[idx] = toSave;
    } else {
      all.unshift(toSave);
    }
    setStorageItem(STORAGE_KEYS.ATTENDANCE_SESSIONS, all);
    pushToSupabase('attendance_sessions', toSave);
    return toSave;
  },

  deleteAttendanceSession(id: string): boolean {
    const filtered = this.getAttendanceSessions().filter((s) => s.id !== id);
    setStorageItem(STORAGE_KEYS.ATTENDANCE_SESSIONS, filtered);
    removeFromSupabase('attendance_sessions', id);
    return true;
  },
};

