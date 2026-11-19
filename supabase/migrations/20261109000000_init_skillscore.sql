-- SkillScore AI Database Schema
-- Compatible with PostgreSQL and Supabase

-- Enable UUID extension if not enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. User Profiles
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  auth_user_id UUID UNIQUE,
  full_name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('teacher', 'student')),
  institution TEXT NOT NULL DEFAULT 'P.E.S. College of Engineering, Mandya',
  department TEXT NOT NULL DEFAULT 'Computer Science and Engineering',
  semester TEXT DEFAULT 'V',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Courses
CREATE TABLE IF NOT EXISTS courses (
  id TEXT PRIMARY KEY,
  course_code TEXT NOT NULL,
  course_name TEXT NOT NULL,
  institution TEXT NOT NULL,
  department TEXT NOT NULL,
  semester TEXT NOT NULL,
  credits INTEGER DEFAULT 3,
  teaching_hours INTEGER DEFAULT 40,
  cie_marks INTEGER DEFAULT 50,
  see_marks INTEGER DEFAULT 50,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Syllabus Units
CREATE TABLE IF NOT EXISTS syllabus_units (
  id TEXT PRIMARY KEY,
  course_id TEXT REFERENCES courses(id) ON DELETE CASCADE,
  unit_number INTEGER NOT NULL,
  title TEXT NOT NULL,
  hours INTEGER DEFAULT 8,
  description TEXT,
  self_study_topics TEXT[] DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Syllabus Topics
CREATE TABLE IF NOT EXISTS syllabus_topics (
  id TEXT PRIMARY KEY,
  unit_id TEXT REFERENCES syllabus_units(id) ON DELETE CASCADE,
  topic_name TEXT NOT NULL,
  subtopics TEXT[] DEFAULT '{}',
  self_study BOOLEAN DEFAULT FALSE,
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Course Outcomes
CREATE TABLE IF NOT EXISTS course_outcomes (
  id TEXT PRIMARY KEY,
  course_id TEXT REFERENCES courses(id) ON DELETE CASCADE,
  co_code TEXT NOT NULL,
  description TEXT NOT NULL,
  bloom_level TEXT NOT NULL,
  level_indicator TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. Challenges
CREATE TABLE IF NOT EXISTS challenges (
  id TEXT PRIMARY KEY DEFAULT uuid_generate_v4()::TEXT,
  course_id TEXT REFERENCES courses(id) ON DELETE CASCADE,
  unit_id TEXT REFERENCES syllabus_units(id),
  topic_id TEXT REFERENCES syllabus_topics(id),
  co_id TEXT REFERENCES course_outcomes(id),
  title TEXT NOT NULL,
  scenario TEXT NOT NULL,
  problem_statement TEXT NOT NULL,
  learning_objective TEXT NOT NULL,
  difficulty TEXT NOT NULL CHECK (difficulty IN ('Beginner', 'Intermediate', 'Advanced')),
  challenge_type TEXT NOT NULL,
  tasks JSONB NOT NULL DEFAULT '[]',
  expected_competencies JSONB NOT NULL DEFAULT '[]',
  evidence_requirements JSONB NOT NULL DEFAULT '[]',
  rubric JSONB NOT NULL DEFAULT '[]',
  common_mistakes JSONB DEFAULT '[]',
  expected_solution_characteristics JSONB DEFAULT '[]',
  suggested_follow_up_competency TEXT,
  hints JSONB DEFAULT '[]',
  learning_resources JSONB DEFAULT '[]',
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  created_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. Challenge Attempts
CREATE TABLE IF NOT EXISTS challenge_attempts (
  id TEXT PRIMARY KEY DEFAULT uuid_generate_v4()::TEXT,
  challenge_id TEXT REFERENCES challenges(id) ON DELETE CASCADE,
  student_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  mode TEXT NOT NULL CHECK (mode IN ('practice', 'assessment')),
  status TEXT NOT NULL DEFAULT 'in_progress' CHECK (status IN ('in_progress', 'submitted', 'evaluated')),
  started_at TIMESTAMPTZ DEFAULT NOW(),
  submitted_at TIMESTAMPTZ,
  time_spent_seconds INTEGER DEFAULT 0,
  final_score NUMERIC(5,2),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 8. Student Actions (Process Evidence Timeline)
CREATE TABLE IF NOT EXISTS student_actions (
  id TEXT PRIMARY KEY DEFAULT uuid_generate_v4()::TEXT,
  attempt_id TEXT REFERENCES challenge_attempts(id) ON DELETE CASCADE,
  action_type TEXT NOT NULL,
  action_data JSONB NOT NULL DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 9. Submissions
CREATE TABLE IF NOT EXISTS submissions (
  id TEXT PRIMARY KEY DEFAULT uuid_generate_v4()::TEXT,
  attempt_id TEXT UNIQUE REFERENCES challenge_attempts(id) ON DELETE CASCADE,
  submission_data JSONB NOT NULL,
  submitted_at TIMESTAMPTZ DEFAULT NOW()
);

-- 10. Evaluations
CREATE TABLE IF NOT EXISTS evaluations (
  id TEXT PRIMARY KEY DEFAULT uuid_generate_v4()::TEXT,
  attempt_id TEXT UNIQUE REFERENCES challenge_attempts(id) ON DELETE CASCADE,
  deterministic_score NUMERIC(5,2) NOT NULL DEFAULT 0,
  rubric_score NUMERIC(5,2) NOT NULL DEFAULT 0,
  ai_assisted_score NUMERIC(5,2),
  teacher_adjusted_score NUMERIC(5,2),
  final_score NUMERIC(5,2) NOT NULL,
  criterion_scores JSONB NOT NULL DEFAULT '[]',
  competency_scores JSONB NOT NULL DEFAULT '{}',
  ai_feedback TEXT NOT NULL,
  teacher_feedback TEXT,
  strengths JSONB NOT NULL DEFAULT '[]',
  weaknesses JSONB NOT NULL DEFAULT '[]',
  review_status TEXT NOT NULL DEFAULT 'deterministic_only' CHECK (review_status IN ('deterministic_only', 'ai_provisional', 'teacher_reviewed', 'finalized')),
  reviewed_by UUID REFERENCES profiles(id),
  reviewed_at TIMESTAMPTZ,
  evaluated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 11. Student Competencies
CREATE TABLE IF NOT EXISTS student_competencies (
  id TEXT PRIMARY KEY DEFAULT uuid_generate_v4()::TEXT,
  student_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  course_id TEXT REFERENCES courses(id) ON DELETE CASCADE,
  competency TEXT NOT NULL,
  score NUMERIC(5,2) NOT NULL DEFAULT 0,
  evidence_count INTEGER DEFAULT 1,
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(student_id, course_id, competency)
);

-- 12. Recommendations
CREATE TABLE IF NOT EXISTS recommendations (
  id TEXT PRIMARY KEY DEFAULT uuid_generate_v4()::TEXT,
  student_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  competency TEXT NOT NULL,
  challenge_id TEXT REFERENCES challenges(id) ON DELETE CASCADE,
  recommendation_reason TEXT NOT NULL,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'completed')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for high-performance querying
CREATE INDEX IF NOT EXISTS idx_challenges_course ON challenges(course_id);
CREATE INDEX IF NOT EXISTS idx_challenges_status ON challenges(status);
CREATE INDEX IF NOT EXISTS idx_attempts_student ON challenge_attempts(student_id);
CREATE INDEX IF NOT EXISTS idx_attempts_challenge ON challenge_attempts(challenge_id);
CREATE INDEX IF NOT EXISTS idx_actions_attempt ON student_actions(attempt_id);
CREATE INDEX IF NOT EXISTS idx_competencies_student ON student_competencies(student_id);

-- ROW LEVEL SECURITY POLICIES

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE syllabus_units ENABLE ROW LEVEL SECURITY;
ALTER TABLE syllabus_topics ENABLE ROW LEVEL SECURITY;
ALTER TABLE course_outcomes ENABLE ROW LEVEL SECURITY;
ALTER TABLE challenges ENABLE ROW LEVEL SECURITY;
ALTER TABLE challenge_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE student_actions ENABLE ROW LEVEL SECURITY;
ALTER TABLE submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE evaluations ENABLE ROW LEVEL SECURITY;
ALTER TABLE student_competencies ENABLE ROW LEVEL SECURITY;
ALTER TABLE recommendations ENABLE ROW LEVEL SECURITY;

-- Helper functions for role detection
CREATE OR REPLACE FUNCTION auth.get_user_role() 
RETURNS TEXT AS $$
  SELECT role FROM public.profiles WHERE auth_user_id = auth.uid();
$$ LANGUAGE sql SECURITY DEFINER;

-- Profiles: Users can view all profiles for collaborator identification, but can only edit their own profile
CREATE POLICY "Users can view profiles" ON profiles FOR SELECT USING (true);
CREATE POLICY "Users can update own profile" ON profiles FOR UPDATE USING (auth.uid() = auth_user_id);
CREATE POLICY "Users can insert own profile" ON profiles FOR INSERT WITH CHECK (auth.uid() = auth_user_id);

-- Courses & Syllabus: Publicly readable by all authenticated users
CREATE POLICY "Courses readable by all" ON courses FOR SELECT USING (true);
CREATE POLICY "Syllabus readable by all" ON syllabus_units FOR SELECT USING (true);
CREATE POLICY "Topics readable by all" ON syllabus_topics FOR SELECT USING (true);
CREATE POLICY "Course outcomes readable by all" ON course_outcomes FOR SELECT USING (true);

-- Challenges: Students can only view published challenges. Teachers can view all challenges and manage them.
CREATE POLICY "Students can view published challenges" ON challenges 
  FOR SELECT USING (status = 'published' OR auth.get_user_role() = 'teacher');

CREATE POLICY "Teachers can create challenges" ON challenges 
  FOR INSERT WITH CHECK (auth.get_user_role() = 'teacher');

CREATE POLICY "Teachers can update challenges" ON challenges 
  FOR UPDATE USING (auth.get_user_role() = 'teacher');

CREATE POLICY "Teachers can delete challenges" ON challenges 
  FOR DELETE USING (auth.get_user_role() = 'teacher');

-- Challenge Attempts: Students can view/insert their own attempts. Teachers can view all attempts.
CREATE POLICY "Attempts select policy" ON challenge_attempts 
  FOR SELECT USING (student_id IN (SELECT id FROM profiles WHERE auth_user_id = auth.uid()) OR auth.get_user_role() = 'teacher');

CREATE POLICY "Students can create attempts" ON challenge_attempts 
  FOR INSERT WITH CHECK (student_id IN (SELECT id FROM profiles WHERE auth_user_id = auth.uid()));

CREATE POLICY "Students can update own attempts" ON challenge_attempts 
  FOR UPDATE USING (student_id IN (SELECT id FROM profiles WHERE auth_user_id = auth.uid()) OR auth.get_user_role() = 'teacher');

-- Student Actions: Students can log their own actions; Teachers can view them
CREATE POLICY "Actions select policy" ON student_actions 
  FOR SELECT USING (attempt_id IN (SELECT id FROM challenge_attempts WHERE student_id IN (SELECT id FROM profiles WHERE auth_user_id = auth.uid())) OR auth.get_user_role() = 'teacher');

CREATE POLICY "Students can insert actions" ON student_actions 
  FOR INSERT WITH CHECK (attempt_id IN (SELECT id FROM challenge_attempts WHERE student_id IN (SELECT id FROM profiles WHERE auth_user_id = auth.uid())));

-- Submissions: Students submit own work; Teachers view submissions
CREATE POLICY "Submissions select policy" ON submissions 
  FOR SELECT USING (attempt_id IN (SELECT id FROM challenge_attempts WHERE student_id IN (SELECT id FROM profiles WHERE auth_user_id = auth.uid())) OR auth.get_user_role() = 'teacher');

CREATE POLICY "Students can insert submissions" ON submissions 
  FOR INSERT WITH CHECK (attempt_id IN (SELECT id FROM challenge_attempts WHERE student_id IN (SELECT id FROM profiles WHERE auth_user_id = auth.uid())));

-- Evaluations: Students view their own evaluations; Teachers manage and finalize evaluations
CREATE POLICY "Evaluations select policy" ON evaluations 
  FOR SELECT USING (attempt_id IN (SELECT id FROM challenge_attempts WHERE student_id IN (SELECT id FROM profiles WHERE auth_user_id = auth.uid())) OR auth.get_user_role() = 'teacher');

CREATE POLICY "Teachers and system can manage evaluations" ON evaluations 
  FOR ALL USING (auth.get_user_role() = 'teacher');

-- Recommendations: Students view their own recommendations
CREATE POLICY "Recommendations select policy" ON recommendations 
  FOR SELECT USING (student_id IN (SELECT id FROM profiles WHERE auth_user_id = auth.uid()) OR auth.get_user_role() = 'teacher');

