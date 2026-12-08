-- ============================================================================
-- SkillScore AI — Complete Production Schema for Supabase (PostgreSQL)
-- Run this entire script once in your Supabase Project -> SQL Editor -> Run
-- ============================================================================

-- 1. Academic Departments
CREATE TABLE IF NOT EXISTS public.departments (
  id TEXT PRIMARY KEY,
  code TEXT NOT NULL,
  name TEXT NOT NULL,
  hod_name TEXT,
  description TEXT,
  icon TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. User Profiles (Admin, HOD, Faculty, Student)
CREATE TABLE IF NOT EXISTS public.profiles (
  id TEXT PRIMARY KEY,
  auth_user_id TEXT,
  full_name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('admin', 'hod', 'teacher', 'student')),
  institution TEXT NOT NULL DEFAULT 'P.E.S. College of Engineering, Mandya',
  department TEXT NOT NULL DEFAULT 'Computer Science and Engineering',
  department_id TEXT,
  semester TEXT,
  section TEXT,
  usn TEXT,
  phone TEXT,
  personal_email TEXT,
  access_password TEXT,
  provisioned_by_hod BOOLEAN DEFAULT FALSE,
  provisioned_by_admin BOOLEAN DEFAULT FALSE,
  credentials_released BOOLEAN DEFAULT TRUE,
  designation TEXT,
  qualification TEXT,
  experience_years INTEGER,
  office_location TEXT,
  bio TEXT,
  specialization JSONB DEFAULT '[]'::jsonb,
  resume_filename TEXT,
  resume_url TEXT,
  resume_summary TEXT,
  research_papers JSONB DEFAULT '[]'::jsonb,
  academic_links JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Ensure new faculty portfolio & student section columns exist if table was already created
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS section TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS usn TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS phone TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS personal_email TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS access_password TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS provisioned_by_hod BOOLEAN DEFAULT FALSE;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS provisioned_by_admin BOOLEAN DEFAULT FALSE;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS credentials_released BOOLEAN DEFAULT TRUE;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS designation TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS qualification TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS experience_years INTEGER;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS office_location TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS bio TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS specialization JSONB DEFAULT '[]'::jsonb;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS resume_filename TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS resume_url TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS resume_summary TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS research_papers JSONB DEFAULT '[]'::jsonb;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS academic_links JSONB DEFAULT '{}'::jsonb;

-- 3. Courses / Subjects
CREATE TABLE IF NOT EXISTS public.courses (
  id TEXT PRIMARY KEY,
  course_code TEXT NOT NULL,
  course_name TEXT NOT NULL,
  institution TEXT NOT NULL,
  department TEXT NOT NULL,
  department_id TEXT,
  semester TEXT NOT NULL,
  credits INTEGER DEFAULT 3,
  teaching_hours INTEGER DEFAULT 40,
  cie_marks INTEGER DEFAULT 50,
  see_marks INTEGER DEFAULT 50,
  textbooks JSONB NOT NULL DEFAULT '[]'::jsonb,
  reference_books JSONB NOT NULL DEFAULT '[]'::jsonb,
  syllabus_url TEXT,
  syllabus_filename TEXT,
  syllabus_content TEXT,
  textbook_url TEXT,
  textbook_filename TEXT,
  textbook_content TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Syllabus Units (stores unit topics & outcomes natively)
CREATE TABLE IF NOT EXISTS public.syllabus_units (
  id TEXT PRIMARY KEY,
  course_id TEXT,
  unit_number INTEGER NOT NULL,
  title TEXT NOT NULL,
  hours INTEGER DEFAULT 8,
  topics JSONB NOT NULL DEFAULT '[]'::jsonb,
  self_study_topics JSONB NOT NULL DEFAULT '[]'::jsonb,
  course_outcomes JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Course Outcomes
CREATE TABLE IF NOT EXISTS public.course_outcomes (
  id TEXT PRIMARY KEY,
  course_id TEXT,
  co_code TEXT NOT NULL,
  description TEXT NOT NULL,
  bloom_level TEXT NOT NULL,
  level_indicator TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. Assessments & Practical Challenges
CREATE TABLE IF NOT EXISTS public.challenges (
  id TEXT PRIMARY KEY,
  course_id TEXT,
  unit_id TEXT,
  topic_id TEXT,
  co_id TEXT,
  title TEXT NOT NULL,
  scenario TEXT NOT NULL,
  problem_statement TEXT NOT NULL,
  learning_objective TEXT NOT NULL,
  difficulty TEXT NOT NULL CHECK (difficulty IN ('Beginner', 'Intermediate', 'Advanced')),
  challenge_type TEXT NOT NULL,
  question_format TEXT,
  questions JSONB,
  tasks JSONB NOT NULL DEFAULT '[]'::jsonb,
  expected_competencies JSONB NOT NULL DEFAULT '[]'::jsonb,
  evidence_requirements JSONB NOT NULL DEFAULT '[]'::jsonb,
  rubric JSONB NOT NULL DEFAULT '[]'::jsonb,
  common_mistakes JSONB DEFAULT '[]'::jsonb,
  expected_solution_characteristics JSONB DEFAULT '[]'::jsonb,
  suggested_follow_up_competency TEXT,
  hints JSONB DEFAULT '[]'::jsonb,
  learning_resources JSONB DEFAULT '[]'::jsonb,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  is_assigned BOOLEAN DEFAULT FALSE,
  assigned_at TIMESTAMPTZ,
  assigned_by TEXT,
  due_date TEXT,
  target_department TEXT,
  target_department_id TEXT,
  target_semester TEXT,
  global_region TEXT,
  created_by TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ
);

-- 7. Challenge Attempts
CREATE TABLE IF NOT EXISTS public.challenge_attempts (
  id TEXT PRIMARY KEY,
  challenge_id TEXT NOT NULL,
  student_id TEXT NOT NULL,
  student_name TEXT,
  student_email TEXT,
  mode TEXT NOT NULL CHECK (mode IN ('practice', 'assessment')),
  status TEXT NOT NULL DEFAULT 'in_progress' CHECK (status IN ('in_progress', 'submitted', 'evaluated')),
  started_at TIMESTAMPTZ DEFAULT NOW(),
  submitted_at TIMESTAMPTZ,
  time_spent_seconds INTEGER DEFAULT 0,
  final_score NUMERIC(5,2)
);

-- 8. Student Process Evidence Timeline
CREATE TABLE IF NOT EXISTS public.student_actions (
  id TEXT PRIMARY KEY,
  attempt_id TEXT NOT NULL,
  action_type TEXT NOT NULL,
  action_data JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 9. Workspace & Question Paper Submissions
CREATE TABLE IF NOT EXISTS public.submissions (
  id TEXT PRIMARY KEY,
  attempt_id TEXT UNIQUE NOT NULL,
  submission_data JSONB NOT NULL,
  submitted_at TIMESTAMPTZ DEFAULT NOW()
);

-- 10. Multi-Layer Evaluations & Faculty Reviews
CREATE TABLE IF NOT EXISTS public.evaluations (
  id TEXT PRIMARY KEY,
  attempt_id TEXT UNIQUE NOT NULL,
  deterministic_score NUMERIC(5,2) NOT NULL DEFAULT 0,
  rubric_score NUMERIC(5,2) NOT NULL DEFAULT 0,
  ai_assisted_score NUMERIC(5,2),
  teacher_adjusted_score NUMERIC(5,2),
  final_score NUMERIC(5,2) NOT NULL,
  criterion_scores JSONB NOT NULL DEFAULT '[]'::jsonb,
  competency_scores JSONB NOT NULL DEFAULT '{}'::jsonb,
  ai_feedback TEXT NOT NULL,
  teacher_feedback TEXT,
  strengths JSONB NOT NULL DEFAULT '[]'::jsonb,
  weaknesses JSONB NOT NULL DEFAULT '[]'::jsonb,
  review_status TEXT NOT NULL DEFAULT 'ai_provisional'
    CHECK (review_status IN ('deterministic_only', 'ai_provisional', 'teacher_reviewed', 'finalized')),
  reviewed_by TEXT,
  reviewed_at TIMESTAMPTZ,
  evaluated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 11. Student Mastery Competencies
CREATE TABLE IF NOT EXISTS public.student_competencies (
  id TEXT PRIMARY KEY,
  student_id TEXT NOT NULL,
  course_id TEXT NOT NULL,
  competency TEXT NOT NULL,
  score NUMERIC(5,2) NOT NULL DEFAULT 0,
  evidence_count INTEGER DEFAULT 1,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 12. Personalized Recommendations
CREATE TABLE IF NOT EXISTS public.recommendations (
  id TEXT PRIMARY KEY,
  student_id TEXT NOT NULL,
  competency TEXT NOT NULL,
  challenge_id TEXT NOT NULL,
  challenge_title TEXT,
  recommendation_reason TEXT NOT NULL,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'completed')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 13. Supervised Labs (Proctored Controlled-Environment Assessments)
CREATE TABLE IF NOT EXISTS public.supervised_labs (
  id TEXT PRIMARY KEY,
  course_id TEXT NOT NULL,
  course_code TEXT NOT NULL,
  course_name TEXT NOT NULL,
  department TEXT NOT NULL,
  department_id TEXT,
  semester TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  unit_id TEXT,
  topic_name TEXT,
  difficulty TEXT NOT NULL CHECK (difficulty IN ('Beginner', 'Intermediate', 'Advanced')),
  question_format TEXT NOT NULL,
  questions JSONB NOT NULL DEFAULT '[]'::jsonb,
  access_code TEXT NOT NULL,
  duration_minutes INTEGER NOT NULL DEFAULT 30,
  scheduled_date TEXT NOT NULL,
  due_date TEXT,
  max_tab_switches INTEGER NOT NULL DEFAULT 3,
  require_fullscreen BOOLEAN NOT NULL DEFAULT TRUE,
  block_copy_paste BOOLEAN NOT NULL DEFAULT TRUE,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'closed')),
  assigned_by TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 14. Supervised Lab Submissions & Integrity Logs
CREATE TABLE IF NOT EXISTS public.supervised_lab_submissions (
  id TEXT PRIMARY KEY,
  lab_id TEXT NOT NULL,
  lab_title TEXT NOT NULL,
  course_id TEXT NOT NULL,
  student_id TEXT NOT NULL,
  student_name TEXT NOT NULL,
  student_email TEXT NOT NULL,
  answers JSONB NOT NULL DEFAULT '{}'::jsonb,
  score NUMERIC(5,2) NOT NULL,
  earned_marks INTEGER NOT NULL,
  total_marks INTEGER NOT NULL,
  tab_switch_violations INTEGER NOT NULL DEFAULT 0,
  copy_paste_attempts INTEGER NOT NULL DEFAULT 0,
  fullscreen_exits INTEGER NOT NULL DEFAULT 0,
  auto_submitted_reason TEXT,
  integrity_status TEXT NOT NULL,
  time_spent_seconds INTEGER NOT NULL DEFAULT 0,
  evaluation JSONB,
  submitted_at TIMESTAMPTZ DEFAULT NOW()
);

-- 15. Faculty Subject & Section Allocations (Assigned by HOD)
CREATE TABLE IF NOT EXISTS public.faculty_allocations (
  id TEXT PRIMARY KEY,
  course_id TEXT NOT NULL,
  course_code TEXT NOT NULL,
  course_name TEXT NOT NULL,
  department TEXT NOT NULL,
  department_id TEXT,
  semester TEXT NOT NULL,
  section TEXT NOT NULL,
  teacher_id TEXT NOT NULL,
  teacher_name TEXT NOT NULL,
  teacher_email TEXT NOT NULL,
  timetable JSONB NOT NULL DEFAULT '[]'::jsonb,
  academic_year TEXT,
  assigned_by TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 16. Section Class Rosters (Supports 70+ students per section A/B/C)
CREATE TABLE IF NOT EXISTS public.class_roster_students (
  id TEXT PRIMARY KEY,
  department TEXT NOT NULL,
  department_id TEXT,
  semester TEXT NOT NULL,
  section TEXT NOT NULL,
  usn TEXT NOT NULL,
  full_name TEXT NOT NULL,
  email TEXT,
  profile_id TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 17. Real-Time Class Attendance Sessions
CREATE TABLE IF NOT EXISTS public.attendance_sessions (
  id TEXT PRIMARY KEY,
  allocation_id TEXT NOT NULL,
  course_id TEXT NOT NULL,
  course_code TEXT NOT NULL,
  course_name TEXT NOT NULL,
  department TEXT NOT NULL,
  semester TEXT NOT NULL,
  section TEXT NOT NULL,
  teacher_id TEXT NOT NULL,
  teacher_name TEXT NOT NULL,
  session_date TEXT NOT NULL,
  day_of_week TEXT NOT NULL,
  time_slot TEXT NOT NULL,
  topic_covered TEXT,
  records JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ
);

-- Useful Indexes
CREATE INDEX IF NOT EXISTS idx_profiles_email ON public.profiles(email);
CREATE INDEX IF NOT EXISTS idx_challenges_course ON public.challenges(course_id);
CREATE INDEX IF NOT EXISTS idx_attempts_student ON public.challenge_attempts(student_id);
CREATE INDEX IF NOT EXISTS idx_actions_attempt ON public.student_actions(attempt_id);
CREATE INDEX IF NOT EXISTS idx_sup_labs_dept_sem ON public.supervised_labs(department, semester);
CREATE INDEX IF NOT EXISTS idx_sup_subs_lab ON public.supervised_lab_submissions(lab_id);
CREATE INDEX IF NOT EXISTS idx_alloc_dept_sem_sec ON public.faculty_allocations(department, semester, section);
CREATE INDEX IF NOT EXISTS idx_roster_dept_sem_sec ON public.class_roster_students(department, semester, section);
CREATE INDEX IF NOT EXISTS idx_att_sessions_alloc ON public.attendance_sessions(allocation_id, session_date);

-- ============================================================================
-- Row Level Security (RLS)
-- Note: Policies below enable immediate app operation with the anon key.
-- For strict multi-tenant production hardening, restrict writes to auth.uid().
-- ============================================================================
DO $$
DECLARE
  tbl TEXT;
BEGIN
  FOR tbl IN
    SELECT unnest(ARRAY[
      'departments',
      'profiles',
      'courses',
      'syllabus_units',
      'course_outcomes',
      'challenges',
      'challenge_attempts',
      'student_actions',
      'submissions',
      'evaluations',
      'student_competencies',
      'recommendations',
      'supervised_labs',
      'supervised_lab_submissions',
      'faculty_allocations',
      'class_roster_students',
      'attendance_sessions'
    ])
  LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY;', tbl);
    EXECUTE format('DROP POLICY IF EXISTS "skillscore_open_access" ON public.%I;', tbl);
    EXECUTE format(
      'CREATE POLICY "skillscore_open_access" ON public.%I FOR ALL USING (true) WITH CHECK (true);',
      tbl
    );
  END LOOP;
END $$;
