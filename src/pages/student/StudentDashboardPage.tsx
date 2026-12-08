import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { useCourse } from '../../context/CourseContext';
import { getVirtualLabsForCourse } from '../../data/virtualLabsData';
import { getGeneratedScenariosForCourse } from '../../lib/webScenarioFetcher';
import { isSemesterMatch } from '../../lib/semesterUtils';
import {
  GraduationCap,
  Sparkles,
  Trophy,
  Target,
  ArrowRight,
  TrendingUp,
  CheckCircle,
  AlertTriangle,
  Zap,
  BookOpen,
  Compass,
  Shield,
  Users,
  Calendar,
} from 'lucide-react';

interface StudentDashboardPageProps {
  onNavigateTab: (tab: string) => void;
  onLaunchChallenge: (challengeId: string, mode: 'practice' | 'assessment') => void;
}

export const StudentDashboardPage: React.FC<StudentDashboardPageProps> = ({
  onNavigateTab,
  onLaunchChallenge,
}) => {
  const { user } = useAuth();
  const {
    course,
    challenges,
    attempts,
    evaluations,
    outcomes,
    studentCompetencies,
    studentRecommendations,
    supervisedLabs,
    facultyAllocations,
    attendanceSessions,
  } = useCourse();

  const publishedChallenges = challenges.filter(
    (c) =>
      c.status === 'published' &&
      c.assigned_by !== 'AI Practice Generator' &&
      c.assigned_by !== 'Scenario-Based Learning Generator'
  );
  const sortedPublished = [...publishedChallenges].sort((a, b) => {
    const tA = new Date(a.assigned_at || a.created_at).getTime();
    const tB = new Date(b.assigned_at || b.created_at).getTime();
    return tB - tA;
  });

  const newestAssigned = sortedPublished.length > 0 ? sortedPublished[0] : null;

  const studentAttempts = attempts.filter((a) => a.student_id === user?.id);
  const completedAttempts = studentAttempts.filter((a) => a.status === 'evaluated');
  const hasEvaluatedAttempts = completedAttempts.length > 0;
  const courseLabsCount =
    getVirtualLabsForCourse(course).length + getGeneratedScenariosForCourse(course.id).length;

  // Live student attendance calculation for this student's semester & section
  const studentSection = (user?.section || 'A').toUpperCase();
  const studentSem = user?.semester || '7';
  const myAttendanceEntries = attendanceSessions.flatMap((sess) => {
    if (
      sess.department.toLowerCase() !== (user?.department || '').toLowerCase() ||
      !isSemesterMatch(sess.semester, studentSem) ||
      sess.section.toUpperCase() !== studentSection
    ) {
      return [];
    }
    const entry = sess.records.find(
      (r) =>
        r.student_id === user?.id ||
        (user?.email && r.student_email?.toLowerCase() === user.email.toLowerCase()) ||
        (user?.usn && r.usn && r.usn.toUpperCase() === user.usn.toUpperCase())
    );
    return entry ? [{ sess, status: entry.status }] : [];
  });
  const totalAttendanceHeld = myAttendanceEntries.length;
  const totalAttendancePresent = myAttendanceEntries.filter(
    (e) => e.status === 'present' || e.status === 'late'
  ).length;
  const attendancePct =
    totalAttendanceHeld > 0
      ? Math.round((totalAttendancePresent / totalAttendanceHeld) * 100)
      : 100;

  const overallSkillScore =
    hasEvaluatedAttempts
      ? Math.round(
          completedAttempts.reduce((sum, a) => sum + (a.final_score || 0), 0) /
            completedAttempts.length
        )
      : 0;

  // Active recommendation
  const primaryRecommendation =
    studentRecommendations.length > 0
      ? studentRecommendations[0]
      : sortedPublished.length > 0
      ? {
          id: `rec-auto-${course.id}`,
          competency: sortedPublished[0].rubric[0]?.name || 'Applied Engineering Analysis',
          challenge_id: sortedPublished[0].id,
          challenge_title: sortedPublished[0].title,
          recommendation_reason: hasEvaluatedAttempts
            ? `Recommended to strengthen your practical application of ${course.course_code} (${course.course_name}) concepts before upcoming CIE/SEE assessments.`
            : `Welcome to SkillScore AI! Start your initial assessment challenge in ${course.course_name} (${course.course_code}) to establish your baseline competency score.`,
        }
      : null;

  // Course-specific demonstrated strengths and improvement gaps
  const strengthsByCourse: Record<string, string[]> = {
    'course-p22cs501': [
      'Mathematical accuracy in EVM formulas (CV, SV, CPI, SPI)',
      'MoSCoW requirement prioritization with clear stakeholder justifications',
    ],
    'course-p22ec501': [
      'Digital filter attenuation calculations and 3dB cutoff frequency accuracy',
      'Application of Hamming and Kaiser windowing to minimize spectral leakage',
    ],
    'course-p22ai501': [
      'Implementation of SMOTE and Focal Loss for high-imbalance class distributions',
      'Rigorous confusion matrix and precision-recall AUC trade-off analysis',
    ],
    'course-p22cs502': [
      'Isolation level selection (REPEATABLE READ vs SERIALIZABLE) preventing anomalies',
      'Indexing strategies and B-Tree query execution plan optimization',
    ],
    'course-p22cs503': [
      'CIDR IP subnetting and VLAN segment design with zero IP address waste',
      'ACL and firewall rule formulation defending DMZ perimeters',
    ],
    'course-p22me501': [
      'Enthalpy and entropy lookups across superheated steam table cycles',
      'Regenerative feedwater heater mass balance calculations',
    ],
  };

  const gapsByCourse: Record<string, string[]> = {
    'course-p22cs501': [
      'Boundary Value Analysis off-by-one test cases in ICU threshold telemetry',
      'Simulating corrupted payload frames in negative integration tests',
    ],
    'course-p22ec501': [
      'Finite word-length quantization noise analysis in fixed-point coefficients',
      'Phase linearity trade-offs between Type I and Type II FIR structures',
    ],
    'course-p22ai501': [
      'Data leakage prevention during k-fold cross-validation preprocessing',
      'Calibrating probability thresholds for extreme false-negative penalties',
    ],
    'course-p22cs502': [
      'Detecting phantom read anomalies under READ COMMITTED isolation levels',
      'Lock escalation analysis during bulk concurrent transactional updates',
    ],
    'course-p22cs503': [
      'STP root bridge selection and convergence delay handling during topology shifts',
      'MTU fragmentation analysis across encrypted VPN GRE tunnels',
    ],
    'course-p22me501': [
      'Isentropic efficiency corrections for high-pressure turbine expansion stages',
      'Condenser subcooling heat loss adjustments under variable ambient temperatures',
    ],
  };

  const studentEvaluations = evaluations.filter((e) =>
    completedAttempts.some((a) => a.id === e.attempt_id)
  );

  const evaluatedStrengths = studentEvaluations.flatMap((e) => e.strengths || []).filter(Boolean);
  const evaluatedGaps = studentEvaluations.flatMap((e) => e.weaknesses || []).filter(Boolean);

  const activeStrengths =
    evaluatedStrengths.length > 0
      ? evaluatedStrengths.slice(0, 3)
      : strengthsByCourse[course.id] || [
          `Strong conceptual understanding of ${course.course_code} principles`,
          'Systematic requirement breakdown and structured problem framing',
        ];

  const activeGaps =
    evaluatedGaps.length > 0
      ? evaluatedGaps.slice(0, 3)
      : gapsByCourse[course.id] || [
          `Practical verification of boundary conditions in ${course.course_name}`,
          'Handling unexpected edge cases and stress conditions in design',
        ];

  const displayCompetencies =
    hasEvaluatedAttempts && studentCompetencies.length > 0
      ? studentCompetencies
      : outcomes.length > 0
      ? outcomes.map((co) => ({
          competency: `${co.co_code}: ${co.description.split('.')[0].slice(0, 36)}`,
          score: 0,
        }))
      : [
          { competency: `${course.course_name} Foundations (CO1)`, score: 0 },
          { competency: `Engineering Analysis & Design (CO2)`, score: 0 },
          { competency: `Testing & Diagnostics (CO3)`, score: 0 },
          { competency: `System Optimization & Risk (CO4)`, score: 0 },
        ];

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-12">
      {/* Welcome Banner - Futuristic Student Command Deck */}
      <div className="relative rounded-3xl p-6 sm:p-8 overflow-hidden bg-gradient-to-r from-slate-950 via-slate-900 to-indigo-950 border border-cyan-500/30 shadow-[0_0_40px_rgba(6,182,212,0.15)]">
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-cyan-400 to-transparent"></div>
        <div className="absolute -top-24 -right-24 w-80 h-80 rounded-full bg-cyan-500/10 blur-3xl pointer-events-none"></div>

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center space-x-2 text-xs font-mono font-bold uppercase tracking-widest text-cyan-400 mb-2">
              <GraduationCap className="w-4 h-4 text-cyan-400 animate-pulse" />
              <span>
                {course.institution} • SEMESTER {user?.semester || course.semester} • {course.department.toUpperCase()}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              Welcome back, <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-teal-200 to-indigo-300">{user?.full_name || 'Student'}</span>
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 mt-2 max-w-2xl leading-relaxed">
              Course: <strong className="text-cyan-300 font-mono">{course.course_code} — {course.course_name}</strong>. Telemetry-driven workspaces ready for practical engineering verification and automated competency mapping.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => onNavigateTab('scenario-learning')}
              className="inline-flex items-center justify-center space-x-2 px-4 py-3 rounded-2xl bg-gradient-to-r from-cyan-500 via-blue-600 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-white text-xs font-mono font-bold transition-all shadow-[0_0_20px_rgba(6,182,212,0.35)] hover:shadow-[0_0_25px_rgba(6,182,212,0.5)] border border-cyan-300/40 hover:-translate-y-0.5"
            >
              <Compass className="w-4 h-4 text-cyan-200" />
              <span>SCENARIO-BASED LEARNING ({courseLabsCount})</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab('supervised-labs')}
              className="inline-flex items-center justify-center space-x-2 px-4 py-3 rounded-2xl bg-rose-950/70 hover:bg-rose-900/80 text-rose-200 text-xs font-mono font-bold transition-all border border-rose-500/40 shadow-[0_0_15px_rgba(244,63,94,0.22)] hover:-translate-y-0.5"
            >
              <Shield className="w-4 h-4 text-rose-400" />
              <span>SUPERVISED LABS ({supervisedLabs.length})</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab('faculty-attendance')}
              className="inline-flex items-center justify-center space-x-2 px-4 py-3 rounded-2xl bg-indigo-950/70 hover:bg-indigo-900/80 text-indigo-200 text-xs font-mono font-bold transition-all border border-indigo-500/40 shadow-[0_0_15px_rgba(99,102,241,0.22)] hover:-translate-y-0.5"
            >
              <Users className="w-4 h-4 text-indigo-400" />
              <span>FACULTY &amp; ATTENDANCE ({facultyAllocations.length})</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab('practice')}
              className="inline-flex items-center justify-center space-x-2 px-4 py-3 rounded-2xl bg-emerald-950/60 hover:bg-emerald-900/80 text-emerald-300 text-xs font-mono font-bold transition-all border border-emerald-500/40 shadow-[0_0_15px_rgba(16,185,129,0.2)] hover:-translate-y-0.5"
            >
              <Zap className="w-4 h-4 text-emerald-400" />
              <span>PRACTICE MODE</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab('assessments')}
              className="inline-flex items-center justify-center space-x-2 px-4 py-3 rounded-2xl bg-slate-900/80 hover:bg-slate-800 text-slate-300 hover:text-white text-xs font-mono font-bold transition-all border border-slate-700/60 hover:-translate-y-0.5"
            >
              <Trophy className="w-4 h-4 text-amber-400" />
              <span>ASSESSMENTS ({publishedChallenges.length})</span>
            </button>
          </div>
        </div>
      </div>

      {/* New Faculty Assignment Alert Banner */}
      {newestAssigned && (
        <div className="relative rounded-2xl p-5 bg-gradient-to-r from-blue-950/90 via-indigo-950/90 to-slate-950 border border-cyan-500/40 shadow-[0_0_25px_rgba(6,182,212,0.2)] flex flex-col md:flex-row md:items-center justify-between gap-4 overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-cyan-400 to-transparent"></div>
          <div className="flex items-start space-x-3.5">
            <div className="p-2.5 bg-cyan-500/20 text-cyan-300 rounded-xl flex-shrink-0 mt-0.5 border border-cyan-500/30 shadow-[0_0_10px_rgba(6,182,212,0.3)]">
              <Sparkles className="w-5 h-5 text-cyan-300" />
            </div>
            <div>
              <div className="flex items-center space-x-2 mb-1">
                <span className="px-2 py-0.5 rounded text-[10px] font-mono font-black uppercase tracking-wider bg-amber-400 text-slate-950 shadow-sm">
                  FACULTY DIRECTIVE
                </span>
                <span className="text-xs text-cyan-300 font-mono">
                  {course.course_code} // {newestAssigned.difficulty.toUpperCase()}
                </span>
              </div>
              <h3 className="text-base font-extrabold text-white">{newestAssigned.title}</h3>
              <p className="text-xs text-slate-300 line-clamp-1 mt-0.5 max-w-2xl">{newestAssigned.scenario}</p>
            </div>
          </div>
          <div className="flex items-center space-x-2.5 flex-shrink-0">
            <button
              type="button"
              onClick={() => onLaunchChallenge(newestAssigned.id, 'practice')}
              className="px-3.5 py-2 rounded-xl bg-slate-900/80 hover:bg-slate-800 text-slate-200 font-mono font-bold text-xs transition-colors border border-slate-700"
            >
              Practice
            </button>
            <button
              type="button"
              onClick={() => onLaunchChallenge(newestAssigned.id, 'assessment')}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-mono font-bold text-xs shadow-[0_0_15px_rgba(6,182,212,0.4)] transition-all flex items-center space-x-1.5"
            >
              <span>Launch Assessment</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Assigned Faculty & Live Attendance Strip */}
      <div className="bg-slate-900/80 rounded-2xl border border-indigo-500/30 p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-lg backdrop-blur-xl">
        <div className="flex items-start space-x-3.5">
          <div className="p-2.5 bg-indigo-500/20 text-indigo-300 rounded-xl border border-indigo-500/40 flex-shrink-0">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono font-bold uppercase text-indigo-300">
              <span>SEMESTER {studentSem} • SECTION {studentSection}</span>
              {user?.usn && <span>• USN: {user.usn}</span>}
              <span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-500/40">
                {totalAttendanceHeld > 0
                  ? `LIVE ATTENDANCE: ${attendancePct}% (${totalAttendancePresent}/${totalAttendanceHeld})`
                  : 'REAL-TIME ATTENDANCE ACTIVE'}
              </span>
            </div>
            <h3 className="text-sm font-bold text-white mt-1">
              {facultyAllocations.length > 0
                ? `${facultyAllocations.length} Assigned Subject Teacher${facultyAllocations.length === 1 ? '' : 's'}: ${facultyAllocations
                    .slice(0, 3)
                    .map((a) => `${a.teacher_name} (${a.course_code})`)
                    .join(', ')}`
                : `Meet Your ${course.department} Faculty & View Live Subject Attendance`}
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Inspect faculty introductions, resumes, research papers, class schedules, and session-by-session attendance updates.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onNavigateTab('faculty-attendance')}
          className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-500 to-cyan-500 hover:from-indigo-400 hover:to-cyan-400 text-slate-950 font-mono font-black text-xs flex-shrink-0 shadow-[0_0_15px_rgba(99,102,241,0.3)]"
        >
          <Calendar className="w-4 h-4" />
          <span>OPEN FACULTY &amp; ATTENDANCE</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Metric Cards Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-slate-900/80 p-5 rounded-2xl border border-slate-800 hover:border-cyan-500/40 shadow-lg backdrop-blur-xl transition-all relative overflow-hidden group">
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-cyan-500/40 group-hover:via-cyan-400 to-transparent"></div>
          <span className="text-[11px] font-mono font-bold text-slate-400 uppercase tracking-wider block mb-1">
            Overall SkillScore
          </span>
          <div className="text-3xl font-black text-cyan-400 font-mono glow-text-cyan">
            {hasEvaluatedAttempts ? overallSkillScore : 0}<span className="text-sm font-semibold text-slate-500">/100</span>
          </div>
          <span className="text-[11px] text-cyan-500/80 font-mono">
            {hasEvaluatedAttempts ? 'Telemetry Aggregate' : 'Pending First Assessment'}
          </span>
        </div>

        <div className="bg-slate-900/80 p-5 rounded-2xl border border-slate-800 hover:border-indigo-500/40 shadow-lg backdrop-blur-xl transition-all relative overflow-hidden group">
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-indigo-500/40 group-hover:via-indigo-400 to-transparent"></div>
          <span className="text-[11px] font-mono font-bold text-slate-400 uppercase tracking-wider block mb-1">
            Completed Assessments
          </span>
          <div className="text-3xl font-black text-white font-mono">
            {completedAttempts.length}
          </div>
          <span className="text-[11px] text-slate-400 font-mono">
            {hasEvaluatedAttempts ? 'Evaluated & Verified' : 'Awaiting Initial Attempt'}
          </span>
        </div>

        <div className="bg-slate-900/80 p-5 rounded-2xl border border-slate-800 hover:border-purple-500/40 shadow-lg backdrop-blur-xl transition-all relative overflow-hidden group">
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-purple-500/40 group-hover:via-purple-400 to-transparent"></div>
          <span className="text-[11px] font-mono font-bold text-slate-400 uppercase tracking-wider block mb-1">
            Active Challenges
          </span>
          <div className="text-3xl font-black text-white font-mono">
            {publishedChallenges.length}
          </div>
          <span className="text-[11px] text-slate-400 font-mono">Practice & Assessment</span>
        </div>

        <div className="bg-slate-900/80 p-5 rounded-2xl border border-slate-800 hover:border-emerald-500/40 shadow-lg backdrop-blur-xl transition-all relative overflow-hidden group">
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-emerald-500/40 group-hover:via-emerald-400 to-transparent"></div>
          <span className="text-[11px] font-mono font-bold text-slate-400 uppercase tracking-wider block mb-1">
            Mastered Competencies
          </span>
          <div className="text-3xl font-black text-emerald-400 font-mono glow-text-emerald">
            {hasEvaluatedAttempts ? studentCompetencies.filter((c) => c.score >= 80).length : 0}{' '}
            <span className="text-sm font-semibold text-slate-500">
              / {outcomes.length || 5}
            </span>
          </div>
          <span className="text-[11px] text-emerald-500/80 font-mono">
            {hasEvaluatedAttempts ? '≥ 80% Performance Level' : 'Pending Initial Evaluation'}
          </span>
        </div>
      </div>

      {/* Personalized Recommendation Engine Callout */}
      {primaryRecommendation && (
        <div className="relative rounded-2xl p-6 bg-slate-900/80 border border-indigo-500/40 shadow-[0_0_30px_rgba(99,102,241,0.15)] backdrop-blur-xl overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-indigo-400 to-transparent"></div>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start space-x-3.5">
              <div className="p-3 bg-indigo-500/20 text-indigo-300 rounded-xl border border-indigo-500/40 shadow-[0_0_15px_rgba(99,102,241,0.3)]">
                <Sparkles className="w-5 h-5 text-indigo-300" />
              </div>
              <div>
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-indigo-400 block mb-1">
                  {hasEvaluatedAttempts
                    ? 'AI RECOMMENDATION ENGINE // GAP CLOSURE'
                    : 'AI ONBOARDING ENGINE // BASELINE CALIBRATION'}
                </span>
                <h3 className="text-base font-bold text-white">
                  {hasEvaluatedAttempts
                    ? `Targeted Competency: ${primaryRecommendation.competency}`
                    : `Initial Baseline: ${course.course_code} - ${course.course_name}`}
                </h3>
                <p className="text-xs text-slate-300 mt-1 max-w-2xl leading-relaxed">
                  {primaryRecommendation.recommendation_reason}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onLaunchChallenge(primaryRecommendation.challenge_id, 'practice')}
              className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-400 hover:to-purple-500 text-white text-xs font-mono font-bold transition-all shadow-[0_0_15px_rgba(99,102,241,0.4)] flex-shrink-0"
            >
              <Zap className="w-4 h-4" />
              <span>{hasEvaluatedAttempts ? 'PRACTICE WORKSPACE' : 'START CALIBRATION'}</span>
            </button>
          </div>
        </div>
      )}

      {/* Assigned Practical Challenges Section */}
      <div className="bg-slate-900/80 rounded-3xl border border-slate-800 p-6 sm:p-7 shadow-lg space-y-5 backdrop-blur-xl relative overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-cyan-500/30 to-transparent"></div>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-4">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 bg-cyan-950/60 text-cyan-400 rounded-xl border border-cyan-500/30">
              <Target className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="text-base sm:text-lg font-black text-white">
                  Assigned Practical Challenges
                </h3>
                <span className="px-2.5 py-0.5 rounded font-mono text-[10px] font-black uppercase bg-cyan-950/80 text-cyan-300 border border-cyan-500/40">
                  {publishedChallenges.length} ACTIVE
                </span>
              </div>
              <p className="text-xs text-slate-400 font-mono">
                Faculty-published curriculum challenges for {course.course_code}. Solve scenarios to record telemetry evidence.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigateTab('assessments')}
            className="text-xs font-mono font-bold text-cyan-400 hover:text-cyan-300 flex items-center space-x-1"
          >
            <span>VIEW ALL ASSESSMENTS</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="space-y-4">
          {sortedPublished.slice(0, 4).map((ch) => {
            const userAttempt = studentAttempts.find((a) => a.challenge_id === ch.id);
            const isCompleted = userAttempt?.status === 'evaluated';
            const isInProgress = userAttempt?.status === 'in_progress';

            return (
              <div
                key={ch.id}
                className="p-5 rounded-2xl bg-slate-950/60 border border-slate-800/90 hover:border-cyan-500/40 transition-all space-y-3 relative overflow-hidden group"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2 font-mono">
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-cyan-950/80 text-cyan-300 border border-cyan-500/40">
                      {ch.co_id}
                    </span>
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                      {ch.difficulty}
                    </span>
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-purple-950/80 text-purple-300 border border-purple-500/40">
                      {ch.challenge_type}
                    </span>
                    {ch.assigned_at && (
                      <span className="text-[10px] text-slate-400 font-mono">
                        Assigned: {new Date(ch.assigned_at).toLocaleDateString()}
                      </span>
                    )}
                  </div>

                  <div>
                    {isCompleted ? (
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold bg-emerald-950/80 text-emerald-300 border border-emerald-500/40 flex items-center space-x-1 shadow-[0_0_10px_rgba(16,185,129,0.2)]">
                        <CheckCircle className="w-3 h-3 text-emerald-400" />
                        <span>COMPLETED • {userAttempt.final_score}/100</span>
                      </span>
                    ) : isInProgress ? (
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold bg-amber-950/80 text-amber-300 border border-amber-500/40">
                        ⏳ IN PROGRESS
                      </span>
                    ) : (
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold bg-cyan-950/80 text-cyan-300 border border-cyan-500/40">
                        READY FOR ATTEMPT
                      </span>
                    )}
                  </div>
                </div>

                <div>
                  <h4 className="text-sm font-bold text-white group-hover:text-cyan-300 transition-colors leading-snug">{ch.title}</h4>
                  <p className="text-xs text-slate-300 line-clamp-2 mt-1 leading-relaxed">
                    {ch.scenario}
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between pt-2 border-t border-slate-800 gap-3">
                  <span className="text-[11px] text-slate-400 font-mono">
                    Tasks: {ch.tasks.length} Deliverables • Rubric: {ch.rubric.length} Criteria
                  </span>

                  <div className="flex items-center space-x-2">
                    {isCompleted ? (
                      <button
                        type="button"
                        onClick={() => onNavigateTab('my-results')}
                        className="px-3.5 py-1.5 text-xs font-mono font-bold rounded-xl bg-slate-900 text-cyan-300 hover:bg-slate-800 border border-cyan-500/30 transition-colors"
                      >
                        REVIEW METRICS
                      </button>
                    ) : isInProgress ? (
                      <button
                        type="button"
                        onClick={() => onLaunchChallenge(ch.id, userAttempt.mode)}
                        className="px-4 py-1.5 text-xs font-mono font-bold rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-[0_0_12px_rgba(245,158,11,0.4)] transition-all flex items-center space-x-1"
                      >
                        <span>RESUME</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => onLaunchChallenge(ch.id, 'practice')}
                          className="px-3 py-1.5 text-xs font-mono font-bold rounded-xl bg-emerald-950/60 hover:bg-emerald-900/80 text-emerald-300 border border-emerald-500/40 transition-colors flex items-center space-x-1 shadow-[0_0_10px_rgba(16,185,129,0.2)]"
                        >
                          <Zap className="w-3 h-3 text-emerald-400" />
                          <span>PRACTICE</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onLaunchChallenge(ch.id, 'assessment')}
                          className="px-4 py-1.5 text-xs font-mono font-bold rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white shadow-[0_0_15px_rgba(6,182,212,0.4)] transition-all flex items-center space-x-1 border border-cyan-300/30"
                        >
                          <Trophy className="w-3 h-3" />
                          <span>START EXAM</span>
                          <ArrowRight className="w-3.5 h-3.5 ml-0.5" />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Competencies Progress & Strengths/Weaknesses Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Competency Bars */}
        <div className="lg:col-span-7 bg-slate-900/80 rounded-2xl border border-slate-800 p-6 shadow-lg space-y-4 backdrop-blur-xl">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div>
              <h3 className="text-base font-bold text-white">Practical Competency Mastery</h3>
              <p className="text-xs text-slate-400 font-mono">
                {hasEvaluatedAttempts
                  ? `Grounded in ${course.course_code} Course Outcomes`
                  : `0% Baseline • Awaiting initial assessment telemetry`}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab('skill-profile')}
              className="text-xs font-mono font-bold text-cyan-400 hover:text-cyan-300"
            >
              FULL PROFILE →
            </button>
          </div>

          <div className="space-y-4 pt-1">
            {displayCompetencies.map((comp, idx) => (
              <div key={idx} className="space-y-1.5">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-slate-200">{comp.competency}</span>
                  <span className="font-mono text-cyan-400 font-bold">{comp.score}%</span>
                </div>
                <div className="w-full bg-slate-950 rounded-full h-2.5 overflow-hidden border border-slate-800">
                  <div
                    className={`h-2.5 rounded-full transition-all duration-500 shadow-sm ${
                      comp.score >= 85
                        ? 'bg-gradient-to-r from-emerald-500 to-teal-400 shadow-[0_0_10px_rgba(16,185,129,0.5)]'
                        : comp.score >= 70
                        ? 'bg-gradient-to-r from-cyan-500 to-blue-500 shadow-[0_0_10px_rgba(6,182,212,0.5)]'
                        : comp.score > 0
                        ? 'bg-gradient-to-r from-amber-500 to-orange-400 shadow-[0_0_10px_rgba(245,158,11,0.5)]'
                        : 'bg-slate-800 w-0'
                    }`}
                    style={{ width: `${comp.score}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Strengths and Diagnostic Gaps */}
        <div className="lg:col-span-5 bg-slate-900/80 rounded-2xl border border-slate-800 p-6 shadow-lg space-y-4 backdrop-blur-xl">
          <div>
            <h3 className="text-base font-bold text-white">Diagnostic Summary</h3>
            <p className="text-xs text-slate-400 font-mono">
              {hasEvaluatedAttempts
                ? 'Derived from recent assessment evidence'
                : 'Telemetric profile awaiting first evaluation'}
            </p>
          </div>

          {hasEvaluatedAttempts ? (
            <>
              <div>
                <span className="text-xs font-mono font-bold text-emerald-400 uppercase tracking-wider block mb-2 flex items-center space-x-1.5">
                  <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
                  <span>DEMONSTRATED STRENGTHS ({course.course_code}):</span>
                </span>
                <ul className="space-y-1.5 text-xs text-slate-300">
                  {activeStrengths.map((str, idx) => (
                    <li key={idx} className="p-2.5 bg-emerald-950/30 rounded-xl border border-emerald-500/20 flex items-start space-x-2">
                      <span className="text-emerald-400 font-bold">•</span>
                      <span className="text-slate-200">{str}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-2 border-t border-slate-800">
                <span className="text-xs font-mono font-bold text-amber-400 uppercase tracking-wider block mb-2 flex items-center space-x-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
                  <span>TARGETED AREAS FOR IMPROVEMENT:</span>
                </span>
                <ul className="space-y-1.5 text-xs text-slate-300">
                  {activeGaps.map((gap, idx) => (
                    <li key={idx} className="p-2.5 bg-amber-950/30 rounded-xl border border-amber-500/20 flex items-start space-x-2">
                      <span className="text-amber-400 font-bold">•</span>
                      <span className="text-slate-200">{gap}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </>
          ) : (
            <div className="space-y-3 pt-1">
              <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 space-y-2">
                <div className="flex items-center space-x-2 text-xs font-mono font-bold text-slate-400">
                  <CheckCircle className="w-4 h-4 text-slate-500" />
                  <span>DEMONSTRATED STRENGTHS</span>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  No assessment evidence recorded yet. Complete interactive laboratory challenges to establish your verified engineering strengths.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 space-y-2">
                <div className="flex items-center space-x-2 text-xs font-mono font-bold text-slate-400">
                  <AlertTriangle className="w-4 h-4 text-slate-500" />
                  <span>DIAGNOSTIC GAPS</span>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Diagnostic baseline pending. Your competency gaps will be mapped automatically after your first evaluated assessment.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

