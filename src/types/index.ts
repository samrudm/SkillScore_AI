export type UserRole = 'admin' | 'hod' | 'teacher' | 'student';

export interface Department {
  id: string;
  code: string; // e.g., 'CSE', 'ECE', 'AIML', 'ME', 'ISE', 'CV', 'EEE'
  name: string; // e.g., 'Computer Science and Engineering'
  hod_name?: string;
  description?: string;
  icon?: string;
  created_at: string;
}

export interface ResearchPaper {
  id: string;
  title: string;
  journal_or_conference: string;
  year: string;
  doi_or_url?: string;
  co_authors?: string;
  abstract_summary?: string;
  file_name?: string;
  file_url?: string;
}

export interface FacultyAcademicLinks {
  google_scholar?: string;
  orcid?: string;
  linkedin?: string;
  github?: string;
  personal_website?: string;
}

export interface UserProfile {
  id: string;
  user_id?: string; // Genuine Supabase Auth UUID (auth.users.id)
  auth_user_id: string;
  full_name: string;
  email: string;
  role: UserRole;
  institution: string;
  department: string;
  department_id?: string;
  semester?: string;
  section?: string;
  usn?: string;
  phone?: string;
  personal_email?: string;
  provisioned_by_hod?: boolean;
  provisioned_by_admin?: boolean;
  credentials_released?: boolean;
  is_active?: boolean;
  designation?: string;
  qualification?: string;
  experience_years?: number;
  office_location?: string;
  bio?: string;
  specialization?: string[];
  resume_filename?: string;
  resume_url?: string;
  resume_summary?: string;
  research_papers?: ResearchPaper[];
  academic_links?: FacultyAcademicLinks;
  created_at: string;
  updated_at?: string;
}

// One-time ephemeral credential structure kept strictly in React state after provisioning
// Never stored in localStorage, sessionStorage, or PostgreSQL tables.
export interface OneTimeCredentialRecord {
  id: string;
  full_name: string;
  email: string;
  temporary_password: string;
  role: UserRole;
  department: string;
  designation?: string;
  semester?: string;
  section?: string;
  usn?: string;
  phone?: string;
  personal_email?: string;
  credentials_released?: boolean;
}

export interface Course {
  id: string;
  course_code: string;
  course_name: string;
  institution: string;
  department: string;
  department_id?: string;
  semester: string;
  credits: number;
  teaching_hours: number;
  cie_marks: number;
  see_marks: number;
  textbooks: string[];
  reference_books: string[];
  syllabus_url?: string;
  syllabus_filename?: string;
  syllabus_content?: string;
  textbook_url?: string;
  textbook_filename?: string;
  textbook_content?: string;
}

export interface CourseOutcome {
  id: string;
  course_id?: string;
  co_code: string; // e.g., 'CO1', 'CO2'
  description: string;
  bloom_level: string; // 'Understand', 'Apply', 'Analyze'
  level_indicator: string; // 'L2', 'L3', 'L4'
}

export interface SyllabusTopic {
  id: string;
  unit_id: string;
  topic_name: string;
  subtopics?: string[];
  self_study?: boolean;
  description?: string;
}

export interface SyllabusUnit {
  id: string;
  course_id?: string;
  unit_number: number;
  title: string;
  hours: number;
  topics: SyllabusTopic[];
  self_study_topics: string[];
  course_outcomes: string[]; // CO IDs
}

export type ChallengeType =
  | 'Requirements Analysis'
  | 'Process Model Selection'
  | 'Agile Decision Making'
  | 'Lean Software Development'
  | 'Software Design'
  | 'UML and Design Patterns'
  | 'Software Testing'
  | 'Risk Management'
  | 'Conflict Management'
  | 'Configuration Management'
  | 'Earned Value Management'
  | 'DSP Filter'
  | 'Machine Learning Imbalance'
  | 'DBMS Concurrency'
  | 'Network Topology'
  | 'Thermodynamics Cycle';

export type DifficultyLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export interface RubricLevelGuidance {
  excellent: string;
  good: string;
  developing: string;
  needs_improvement: string;
}

export interface RubricCriterion {
  id: string;
  name: string;
  description: string;
  weight: number; // percentage out of 100
  required_evidence: string;
  scoring_guidance: string;
  levels: RubricLevelGuidance;
}

export type QuestionFormatType = 'mcq' | 'calculation' | 'true_false' | 'short_answer';
export type AssessmentQuestionFormatMode =
  | 'mixed'
  | 'mcq_only'
  | 'calculations_focus'
  | 'analytical_focus';

export interface AssessmentQuestion {
  id: string;
  question_number: number;
  type: QuestionFormatType;
  marks: number;
  prompt: string;
  textbook_reference?: string;
  // For MCQ
  options?: string[];
  correct_option_index?: number;
  // For True/False
  correct_boolean?: boolean;
  // For Numerical / Calculation
  given_data?: string[];
  formula_hint?: string;
  expected_numeric_answer?: number;
  tolerance?: number;
  unit_label?: string;
  // For Short Answer / Analytical
  expected_keywords?: string[];
  model_answer?: string;
  explanation: string;
}

export interface Challenge {
  id: string;
  course_id: string;
  unit_id: string;
  topic_id: string;
  co_id: string;
  title: string;
  scenario: string;
  problem_statement: string;
  learning_objective: string;
  difficulty: DifficultyLevel;
  challenge_type: ChallengeType;
  question_format?: AssessmentQuestionFormatMode;
  questions?: AssessmentQuestion[];
  tasks: string[];
  expected_competencies: string[];
  evidence_requirements: string[];
  rubric: RubricCriterion[];
  common_mistakes?: string[];
  expected_solution_characteristics?: string[];
  suggested_follow_up_competency?: string;
  hints?: string[];
  learning_resources?: Array<{ title: string; type: string; url_or_ref: string }>;
  status: 'draft' | 'published' | 'archived';
  is_assigned?: boolean;
  assigned_at?: string;
  assigned_by?: string;
  due_date?: string;
  target_department?: string;
  target_department_id?: string;
  target_semester?: string;
  global_region?: string;
  created_by?: string;
  created_at: string;
  updated_at?: string;
}

export type AttemptMode = 'practice' | 'assessment';
export type AttemptStatus = 'in_progress' | 'submitted' | 'evaluated';

export interface ChallengeAttempt {
  id: string;
  challenge_id: string;
  student_id: string;
  student_name?: string;
  student_email?: string;
  mode: AttemptMode;
  status: AttemptStatus;
  started_at: string;
  submitted_at?: string;
  time_spent_seconds: number;
  final_score?: number;
}

export interface StudentAction {
  id: string;
  attempt_id: string;
  action_type: string;
  action_data: Record<string, any>;
  created_at: string;
}

export interface CriterionScoreResult {
  criterion_id: string;
  criterion_name: string;
  weight: number;
  score_percentage: number; // 0-100
  weighted_score: number;
  performance_level: 'Excellent' | 'Good' | 'Developing' | 'Needs Improvement';
  feedback: string;
  evidence_found: string;
}

export interface Evaluation {
  id: string;
  attempt_id: string;
  deterministic_score: number;
  rubric_score: number;
  ai_assisted_score?: number;
  teacher_adjusted_score?: number;
  final_score: number;
  criterion_scores: CriterionScoreResult[];
  competency_scores: Record<string, number>;
  ai_feedback: string;
  teacher_feedback?: string;
  strengths: string[];
  weaknesses: string[];
  review_status: 'deterministic_only' | 'ai_provisional' | 'teacher_reviewed' | 'finalized';
  reviewed_by?: string;
  reviewed_at?: string;
  evaluated_at: string;
}

export interface StudentCompetency {
  id: string;
  student_id: string;
  course_id: string;
  competency: string;
  score: number;
  evidence_count: number;
  updated_at: string;
}

export interface Recommendation {
  id: string;
  student_id: string;
  competency: string;
  challenge_id: string;
  challenge_title?: string;
  recommendation_reason: string;
  created_at: string;
  status?: 'pending' | 'completed';
}

export interface SupervisedLab {
  id: string;
  course_id: string;
  course_code: string;
  course_name: string;
  department: string;
  department_id?: string;
  semester: string;
  title: string;
  description: string;
  unit_id?: string;
  topic_name?: string;
  difficulty: DifficultyLevel;
  question_format: AssessmentQuestionFormatMode;
  questions: AssessmentQuestion[];
  access_code: string;
  duration_minutes: number;
  scheduled_date: string;
  due_date?: string;
  max_tab_switches: number;
  require_fullscreen: boolean;
  block_copy_paste: boolean;
  status: 'active' | 'closed';
  assigned_by: string;
  created_at: string;
}

export interface SupervisedLabSubmission {
  id: string;
  lab_id: string;
  lab_title: string;
  course_id: string;
  student_id: string;
  student_name: string;
  student_email: string;
  answers: Record<string, any>;
  score: number;
  earned_marks: number;
  total_marks: number;
  tab_switch_violations: number;
  copy_paste_attempts: number;
  fullscreen_exits: number;
  auto_submitted_reason?: string;
  integrity_status: 'Verified Clean' | 'Flagged Warnings' | 'Auto-Terminated (Violation)';
  time_spent_seconds: number;
  evaluation?: Evaluation;
  submitted_at: string;
}

export type DayOfWeek = 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday';

export interface TimetableSlot {
  day: DayOfWeek;
  start_time: string;
  end_time: string;
  room?: string;
}

export interface FacultyAllocation {
  id: string;
  course_id: string;
  course_code: string;
  course_name: string;
  department: string;
  department_id?: string;
  semester: string;
  section: string;
  teacher_id: string;
  teacher_name: string;
  teacher_email: string;
  timetable: TimetableSlot[];
  academic_year?: string;
  assigned_by: string;
  created_at: string;
}

export interface ClassRosterStudent {
  id: string;
  department: string;
  department_id?: string;
  semester: string;
  section: string;
  usn: string;
  full_name: string;
  email?: string;
  profile_id?: string;
  created_at: string;
}

export type AttendanceStatus = 'present' | 'absent' | 'late';

export interface AttendanceEntry {
  student_id: string;
  usn?: string;
  student_name: string;
  student_email?: string;
  status: AttendanceStatus;
}

export interface AttendanceSession {
  id: string;
  allocation_id: string;
  course_id: string;
  course_code: string;
  course_name: string;
  department: string;
  semester: string;
  section: string;
  teacher_id: string;
  teacher_name: string;
  session_date: string;
  day_of_week: DayOfWeek | string;
  time_slot: string;
  topic_covered?: string;
  records: AttendanceEntry[];
  created_at: string;
  updated_at?: string;
}

