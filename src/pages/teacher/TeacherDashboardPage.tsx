import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useCourse } from '../../context/CourseContext';
import {
  BookOpen,
  Sparkles,
  Users,
  Award,
  BarChart3,
  CheckCircle2,
  Clock,
  ArrowRight,
  Plus,
  AlertTriangle,
  Shield,
} from 'lucide-react';
import { ChallengeGeneratorModal } from '../../components/challenges/ChallengeGeneratorModal';
import { ChallengeReviewModal } from '../../components/challenges/ChallengeReviewModal';
import { Challenge } from '../../types';

interface TeacherDashboardPageProps {
  onNavigateTab: (tab: string) => void;
  onSelectAttemptForReview?: (attemptId: string) => void;
}

export const TeacherDashboardPage: React.FC<TeacherDashboardPageProps> = ({
  onNavigateTab,
  onSelectAttemptForReview,
}) => {
  const { user } = useAuth();
  const { course, challenges, attempts, supervisedLabs, saveChallenge, assignChallenge, unassignChallenge } = useCourse();

  const [isGeneratorOpen, setIsGeneratorOpen] = useState<boolean>(false);
  const [reviewChallenge, setReviewChallenge] = useState<Challenge | null>(null);
  const [notification, setNotification] = useState<string | null>(null);

  const publishedChallenges = challenges.filter((c) => c.status === 'published');
  const evaluatedAttempts = attempts.filter((a) => a.status === 'evaluated' && a.final_score !== undefined);
  const avgSkillScore =
    evaluatedAttempts.length > 0
      ? Math.round(
          evaluatedAttempts.reduce((sum, a) => sum + (a.final_score || 0), 0) /
            evaluatedAttempts.length
        )
      : 0;

  const handleGenerated = (newChallenge: Challenge) => {
    setIsGeneratorOpen(false);
    setReviewChallenge(newChallenge);
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Welcome Banner - Faculty Command Deck */}
      <div className="relative rounded-3xl p-6 sm:p-8 overflow-hidden bg-gradient-to-r from-slate-950 via-slate-900 to-indigo-950 border border-indigo-500/30 shadow-[0_0_40px_rgba(99,102,241,0.15)]">
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-indigo-400 to-transparent"></div>
        <div className="absolute -top-24 -right-24 w-80 h-80 rounded-full bg-indigo-500/10 blur-3xl pointer-events-none"></div>

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center space-x-2 text-xs font-mono font-bold uppercase tracking-widest text-indigo-400 mb-2">
              <BookOpen className="w-4 h-4 text-indigo-400 animate-pulse" />
              <span>
                {course.institution} • DEPT OF {course.department.toUpperCase()}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              Faculty Command Matrix, <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-300 via-cyan-200 to-teal-300">{user?.full_name || 'Faculty'}</span>
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 mt-2 max-w-2xl leading-relaxed">
              Course: <strong className="text-indigo-300 font-mono">{course.course_code} — {course.course_name}</strong> (Semester {course.semester}). Generate textbook-grounded assessments with due dates, review student submissions, and verify competency profiles.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => setIsGeneratorOpen(true)}
              className="inline-flex items-center justify-center space-x-2 px-5 py-3 rounded-2xl bg-gradient-to-r from-indigo-500 via-purple-600 to-cyan-500 hover:from-indigo-400 hover:to-cyan-400 text-white text-xs font-mono font-bold transition-all shadow-[0_0_20px_rgba(99,102,241,0.35)] hover:-translate-y-0.5 border border-indigo-300/40"
            >
              <Sparkles className="w-4 h-4" />
              <span>GENERATE ASSESSMENTS</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab('supervised-labs')}
              className="inline-flex items-center justify-center space-x-2 px-4 py-3 rounded-2xl bg-rose-950/70 hover:bg-rose-900/80 text-rose-200 text-xs font-mono font-bold transition-all border border-rose-500/40 shadow-[0_0_15px_rgba(244,63,94,0.2)] hover:-translate-y-0.5"
            >
              <Shield className="w-4 h-4 text-rose-400" />
              <span>SUPERVISED LABS ({supervisedLabs.length})</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab('attendance')}
              className="inline-flex items-center justify-center space-x-2 px-4 py-3 rounded-2xl bg-emerald-950/70 hover:bg-emerald-900/80 text-emerald-200 text-xs font-mono font-bold transition-all border border-emerald-500/40 shadow-[0_0_15px_rgba(16,185,129,0.2)] hover:-translate-y-0.5"
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>MARK ATTENDANCE</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab('syllabus-explorer')}
              className="inline-flex items-center justify-center space-x-2 px-4 py-3 rounded-2xl bg-slate-900/80 hover:bg-slate-800 text-slate-300 text-xs font-mono font-bold transition-colors border border-slate-700"
            >
              <span>SYLLABUS MATRIX (5 UNITS)</span>
            </button>
          </div>
        </div>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-900/80 p-5 rounded-2xl border border-slate-800 hover:border-indigo-500/40 shadow-lg backdrop-blur-xl transition-all relative overflow-hidden group">
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-indigo-500/40 group-hover:via-indigo-400 to-transparent"></div>
          <span className="text-[11px] font-mono font-bold text-slate-400 uppercase tracking-wider block mb-1">
            Course Code & Semester
          </span>
          <div className="text-xl font-black text-cyan-400 font-mono">
            {course.course_code}
          </div>
          <span className="text-[11px] text-indigo-400 font-mono font-semibold">Semester {course.semester} • 3 Credits</span>
        </div>

        <div className="bg-slate-900/80 p-5 rounded-2xl border border-slate-800 hover:border-cyan-500/40 shadow-lg backdrop-blur-xl transition-all relative overflow-hidden group">
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-cyan-500/40 group-hover:via-cyan-400 to-transparent"></div>
          <span className="text-[11px] font-mono font-bold text-slate-400 uppercase tracking-wider block mb-1">
            Published Challenges
          </span>
          <div className="text-xl font-black text-white font-mono">
            {publishedChallenges.length} / {challenges.length}
          </div>
          <span className="text-[11px] text-slate-400 font-mono">Live in Student Portals</span>
        </div>

        <div className="bg-slate-900/80 p-5 rounded-2xl border border-slate-800 hover:border-purple-500/40 shadow-lg backdrop-blur-xl transition-all relative overflow-hidden group">
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-purple-500/40 group-hover:via-purple-400 to-transparent"></div>
          <span className="text-[11px] font-mono font-bold text-slate-400 uppercase tracking-wider block mb-1">
            Student Attempts
          </span>
          <div className="text-xl font-black text-white font-mono">
            {attempts.length}
          </div>
          <span className="text-[11px] text-slate-400 font-mono">Process Evidence Logged</span>
        </div>

        <div className="bg-slate-900/80 p-5 rounded-2xl border border-slate-800 hover:border-emerald-500/40 shadow-lg backdrop-blur-xl transition-all relative overflow-hidden group">
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-emerald-500/40 group-hover:via-emerald-400 to-transparent"></div>
          <span className="text-[11px] font-mono font-bold text-slate-400 uppercase tracking-wider block mb-1">
            Class SkillScore Mean
          </span>
          <div className="text-xl font-black text-emerald-400 font-mono glow-text-emerald">
            {avgSkillScore}/100
          </div>
          <span className="text-[11px] text-emerald-500/80 font-mono">Multi-layer rubrics</span>
        </div>
      </div>

      {/* Common Competency Gaps Alert Card */}
      <div className="bg-amber-950/30 border border-amber-500/30 rounded-2xl p-5 shadow-lg backdrop-blur-xl relative overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-amber-400/50 to-transparent"></div>
        <div className="flex items-start space-x-3.5">
          <div className="p-2.5 bg-amber-500/20 text-amber-300 rounded-xl border border-amber-500/40">
            <AlertTriangle className="w-5 h-5 text-amber-400" />
          </div>
          <div className="flex-1">
            <h3 className="text-sm font-bold text-amber-300 font-mono">
              COMPETENCY TELEMETRY ALERT: BVA Boundary Value Off-By-One Discrepancies
            </h3>
            <p className="text-xs text-slate-300 mt-1 leading-relaxed">
              Recent telemetry indicates 38% of candidates in Semester V exhibit threshold verification slips in boundary test suites. Recommend publishing a targeted practice challenge on Software Testing.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigateTab('class-analytics')}
            className="text-xs font-mono font-bold text-amber-400 hover:text-amber-300 underline flex-shrink-0"
          >
            CLASS ANALYTICS →
          </button>
        </div>
      </div>

      {/* Notification Toast */}
      {notification && (
        <div className="p-4 bg-emerald-950/80 border border-emerald-500/40 rounded-2xl flex items-center justify-between text-xs text-emerald-200 font-mono shadow-[0_0_20px_rgba(16,185,129,0.3)] animate-fade-in backdrop-blur-md">
          <div className="flex items-center space-x-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
            <span>{notification}</span>
          </div>
          <button
            type="button"
            onClick={() => setNotification(null)}
            className="text-emerald-400 hover:text-emerald-200 font-bold ml-4"
          >
            ✕
          </button>
        </div>
      )}

      {/* Active Challenges Assigned to Class Section */}
      <div className="bg-slate-900/80 rounded-2xl border border-slate-800 shadow-lg p-6 space-y-4 backdrop-blur-xl relative overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-indigo-500/30 to-transparent"></div>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
          <div>
            <div className="flex items-center space-x-2">
              <h3 className="text-base font-bold text-white">Active Challenges Assigned to Students</h3>
              <span className="px-2.5 py-0.5 rounded font-mono text-[10px] font-bold bg-emerald-950/80 text-emerald-300 border border-emerald-500/40">
                {publishedChallenges.length} LIVE
              </span>
            </div>
            <p className="text-xs text-slate-400 font-mono mt-0.5">
              Available in student portals for practice simulations and formal examinations.
            </p>
          </div>

          <div className="flex items-center space-x-2">
            <button
              type="button"
              onClick={() => setIsGeneratorOpen(true)}
              className="inline-flex items-center space-x-1.5 px-3.5 py-2 text-xs font-mono font-bold rounded-xl bg-gradient-to-r from-indigo-500 to-cyan-500 hover:from-indigo-400 hover:to-cyan-400 text-white shadow-[0_0_15px_rgba(99,102,241,0.3)] transition-all border border-indigo-300/30"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>ASSIGN CHALLENGE</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab('challenge-library')}
              className="px-3 py-2 text-xs font-mono font-semibold text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-colors"
            >
              MANAGE ALL →
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {publishedChallenges.slice(0, 6).map((ch) => {
            const attemptCount = attempts.filter((a) => a.challenge_id === ch.id).length;
            return (
              <div
                key={ch.id}
                className="p-4 rounded-xl bg-slate-950/60 border border-slate-800/90 flex flex-col justify-between hover:border-indigo-500/40 transition-all space-y-3 group"
              >
                <div>
                  <div className="flex items-center justify-between text-[10px] font-mono font-bold mb-1.5">
                    <span className="px-2 py-0.5 rounded bg-indigo-950/80 text-indigo-300 border border-indigo-500/40">{ch.co_id}</span>
                    <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300">{ch.difficulty}</span>
                    <span className="text-emerald-400 flex items-center space-x-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                      <span>Assigned</span>
                    </span>
                  </div>
                  <h4 className="text-xs font-bold text-white group-hover:text-indigo-300 transition-colors line-clamp-1">{ch.title}</h4>
                  <p className="text-[11px] text-slate-300 line-clamp-2 mt-1 leading-relaxed">{ch.scenario}</p>
                </div>

                <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-[11px]">
                  <span className="text-slate-400 font-medium font-mono">
                    {attemptCount} Submission{attemptCount === 1 ? '' : 's'}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      unassignChallenge(ch.id);
                      setNotification(`"${ch.title}" was unassigned and hidden from students.`);
                      setTimeout(() => setNotification(null), 5000);
                    }}
                    className="text-[11px] text-slate-400 hover:text-rose-400 font-mono font-semibold"
                  >
                    Unassign
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Recent Student Submissions Table */}
      <div className="bg-slate-900/80 rounded-2xl border border-slate-800 shadow-lg overflow-hidden backdrop-blur-xl relative">
        <div className="p-5 border-b border-slate-800 flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-white">Recent Student Submissions</h3>
            <p className="text-xs text-slate-400 font-mono">
              Inspect student workspaces, action timelines, and finalize evaluations.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigateTab('student-attempts')}
            className="text-xs font-mono font-bold text-cyan-400 hover:text-cyan-300 flex items-center space-x-1"
          >
            <span>VIEW ALL ATTEMPTS</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-950/70 text-[10px] uppercase font-mono tracking-wider text-slate-400 font-bold border-b border-slate-800">
              <tr>
                <th className="px-5 py-3">Student Name</th>
                <th className="px-5 py-3">Challenge Scenario</th>
                <th className="px-5 py-3">Mode</th>
                <th className="px-5 py-3">Score</th>
                <th className="px-5 py-3">Review Status</th>
                <th className="px-5 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {attempts.slice(0, 5).map((att) => {
                const matchedChallenge = challenges.find((c) => c.id === att.challenge_id);
                return (
                  <tr key={att.id} className="hover:bg-slate-850/60 transition-colors">
                    <td className="px-5 py-3 font-semibold text-slate-100">
                      {att.student_name || 'Student'}
                      <div className="text-[10px] text-slate-400 font-mono">{att.student_email}</div>
                    </td>
                    <td className="px-5 py-3 font-medium text-slate-300 max-w-xs truncate">
                      {matchedChallenge?.title || 'Practical Challenge'}
                    </td>
                    <td className="px-5 py-3">
                      <span
                        className={`px-2 py-0.5 rounded font-mono font-bold text-[10px] ${
                          att.mode === 'practice'
                            ? 'bg-emerald-950/80 text-emerald-300 border border-emerald-500/40'
                            : 'bg-rose-950/80 text-rose-300 border border-rose-500/40'
                        }`}
                      >
                        {att.mode === 'practice' ? 'PRACTICE' : 'ASSESSMENT'}
                      </span>
                    </td>
                    <td className="px-5 py-3 font-bold font-mono text-sm text-cyan-400">
                      {att.final_score !== undefined ? `${att.final_score}/100` : '—'}
                    </td>
                    <td className="px-5 py-3">
                      <span className="px-2 py-0.5 rounded font-mono text-[10px] font-semibold bg-slate-800 text-slate-300 uppercase">
                        {att.status}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => {
                          if (onSelectAttemptForReview) {
                            onSelectAttemptForReview(att.id);
                          } else {
                            onNavigateTab('evaluation');
                          }
                        }}
                        className="text-xs font-mono font-bold px-3 py-1 bg-cyan-950/80 text-cyan-300 hover:bg-cyan-900 border border-cyan-500/40 rounded-lg transition-all shadow-[0_0_10px_rgba(6,182,212,0.2)]"
                      >
                        INSPECT
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Generator Modal */}
      <ChallengeGeneratorModal
        isOpen={isGeneratorOpen}
        onClose={() => setIsGeneratorOpen(false)}
        onGenerated={handleGenerated}
        onGeneratedMultiple={(generatedList) => {
          setIsGeneratorOpen(false);
          const dueLabel = generatedList[0]?.due_date
            ? ` (Due: ${new Date(generatedList[0].due_date).toLocaleDateString()})`
            : '';
          setNotification(
            `${generatedList.length} unique assessments generated & published for ${course.department} (Sem ${course.semester})${dueLabel}!`
          );
          setTimeout(() => setNotification(null), 6000);
        }}
      />

      {/* Review Modal */}
      {reviewChallenge && (
        <ChallengeReviewModal
          challenge={reviewChallenge}
          isOpen={Boolean(reviewChallenge)}
          onClose={() => setReviewChallenge(null)}
          onSave={(updated) => {
            saveChallenge(updated);
            setReviewChallenge(null);
            setNotification(`"${updated.title}" saved as draft.`);
            setTimeout(() => setNotification(null), 5000);
          }}
          onPublish={(published) => {
            saveChallenge(published);
            setReviewChallenge(null);
            setNotification(`"${published.title}" has been assigned! Students can now see and attempt this challenge immediately.`);
            setTimeout(() => setNotification(null), 6000);
          }}
        />
      )}
    </div>
  );
};

