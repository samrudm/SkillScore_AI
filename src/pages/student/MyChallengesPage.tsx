import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useCourse } from '../../context/CourseContext';
import { Challenge } from '../../types';
import { StudentPracticeGeneratorModal } from '../../components/challenges/StudentPracticeGeneratorModal';
import {
  Target,
  Sparkles,
  Zap,
  Trophy,
  Clock,
  CheckCircle2,
  CheckCircle,
  HelpCircle,
  Shield,
  ArrowRight,
  BookOpen,
} from 'lucide-react';

interface MyChallengesPageProps {
  onStartChallenge: (challengeId: string, mode: 'practice' | 'assessment') => void;
  activeTab?: string;
}

export const MyChallengesPage: React.FC<MyChallengesPageProps> = ({
  onStartChallenge,
  activeTab = 'assessments',
}) => {
  const { user } = useAuth();
  const { challenges, attempts, units, activeCourse } = useCourse();

  const isPracticeMode = activeTab === 'practice';

  const publishedChallenges = challenges.filter((c) => {
    if (c.status !== 'published') return false;
    // Keep Scenario-Based Learning items inside the Scenario-Based Learning studio
    if (c.assigned_by === 'Scenario-Based Learning Generator') return false;
    // In Assessments tab, show only faculty-published assessments (not student self-synthesized practice items)
    if (!isPracticeMode && c.assigned_by === 'AI Practice Generator') return false;
    return true;
  });
  const studentAttempts = attempts.filter((a) => a.student_id === user?.id);

  const [selectedDifficulty, setSelectedDifficulty] = useState<string>('all');
  const [selectedUnit, setSelectedUnit] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'assigned' | 'not_attempted' | 'completed'>('all');
  const [isPracticeGenOpen, setIsPracticeGenOpen] = useState<boolean>(false);

  // Sort challenges so newly assigned challenges come first
  const sorted = [...publishedChallenges].sort((a, b) => {
    const tA = new Date(a.assigned_at || a.created_at).getTime();
    const tB = new Date(b.assigned_at || b.created_at).getTime();
    return tB - tA;
  });

  const filtered = sorted.filter((c) => {
    const diffMatch = selectedDifficulty === 'all' || c.difficulty === selectedDifficulty;
    const unitMatch = selectedUnit === 'all' || c.unit_id === selectedUnit;

    const userAttempt = studentAttempts.find((a) => a.challenge_id === c.id);
    const isCompleted = userAttempt?.status === 'evaluated';

    let statusMatch = true;
    if (statusFilter === 'assigned') statusMatch = Boolean(c.is_assigned);
    else if (statusFilter === 'not_attempted') statusMatch = !userAttempt;
    else if (statusFilter === 'completed') statusMatch = Boolean(isCompleted);

    return diffMatch && unitMatch && statusMatch;
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Header - Futuristic Challenge Matrix */}
      <div className="bg-slate-900/80 rounded-2xl border border-slate-800 p-6 shadow-lg backdrop-blur-xl relative overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-cyan-500/50 to-transparent"></div>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2 text-xs font-mono font-bold uppercase tracking-wider text-cyan-400 mb-1">
              {activeTab === 'practice' ? (
                <>
                  <Zap className="w-4 h-4 text-emerald-400 animate-pulse" />
                  <span className="text-emerald-300">PRACTICE TELEMETRY // {activeCourse.course_code}</span>
                </>
              ) : (
                <>
                  <Trophy className="w-4 h-4 text-amber-400" />
                  <span>COURSE ASSESSMENTS // {activeCourse.course_code}</span>
                </>
              )}
            </div>
            <h1 className="text-2xl font-black text-white tracking-tight">
              {activeTab === 'practice' ? 'Interactive Practice Mode' : 'Assigned Course Assessments'}
            </h1>
            <p className="text-xs text-slate-300 mt-1 max-w-2xl leading-relaxed">
              {activeTab === 'practice'
                ? `Formative learning environment for ${activeCourse.course_name}. Click "Synthesize New" to generate a brand-new global scenario grounded in your course syllabus & textbook.`
                : `Assessments published by your ${activeCourse.department} faculty for Semester ${activeCourse.semester}. Complete them before the listed due date for formal evaluation.`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 text-xs font-mono">
            {isPracticeMode && (
              <button
                type="button"
                onClick={() => setIsPracticeGenOpen(true)}
                className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold transition-all shadow-[0_0_15px_rgba(16,185,129,0.3)] hover:shadow-[0_0_20px_rgba(16,185,129,0.5)] border border-emerald-300/30"
                title="Generate a new AI practical challenge to practice"
              >
                <Sparkles className="w-4 h-4 text-emerald-200" />
                <span>SYNTHESIZE NEW</span>
              </button>
            )}

            <select
              value={selectedDifficulty}
              onChange={(e) => setSelectedDifficulty(e.target.value)}
              className="px-3 py-2 bg-slate-950/80 border border-slate-700/80 rounded-xl font-semibold text-cyan-200 text-xs focus:ring-1 focus:ring-cyan-500"
            >
              <option value="all">All Difficulties</option>
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>

            <select
              value={selectedUnit}
              onChange={(e) => setSelectedUnit(e.target.value)}
              className="px-3 py-2 bg-slate-950/80 border border-slate-700/80 rounded-xl font-semibold text-cyan-200 text-xs focus:ring-1 focus:ring-cyan-500"
            >
              <option value="all">All Units</option>
              {units.map((u) => (
                <option key={u.id} value={u.id}>
                  Unit {u.unit_number}: {u.title}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Status Filter Tabs */}
        <div className="mt-5 pt-4 border-t border-slate-800 flex items-center space-x-2 text-xs font-mono">
          <span className="text-slate-400 font-semibold mr-1">FILTER:</span>
          <button
            type="button"
            onClick={() => setStatusFilter('all')}
            className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
              statusFilter === 'all'
                ? 'bg-cyan-500 text-slate-950 font-black shadow-[0_0_12px_rgba(6,182,212,0.4)]'
                : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800 border border-slate-700/60'
            }`}
          >
            ALL ({publishedChallenges.length})
          </button>
          <button
            type="button"
            onClick={() => setStatusFilter('assigned')}
            className={`px-3 py-1.5 rounded-lg font-bold transition-all flex items-center space-x-1 ${
              statusFilter === 'assigned'
                ? 'bg-blue-600 text-white shadow-[0_0_12px_rgba(37,99,235,0.4)]'
                : 'bg-slate-800/80 text-blue-300 hover:bg-slate-800 border border-slate-700/60'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-blue-300" />
            <span>ASSIGNED</span>
          </button>
          <button
            type="button"
            onClick={() => setStatusFilter('not_attempted')}
            className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
              statusFilter === 'not_attempted'
                ? 'bg-amber-600 text-white shadow-[0_0_12px_rgba(217,119,6,0.4)]'
                : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800 border border-slate-700/60'
            }`}
          >
            NOT ATTEMPTED
          </button>
          <button
            type="button"
            onClick={() => setStatusFilter('completed')}
            className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
              statusFilter === 'completed'
                ? 'bg-emerald-600 text-white shadow-[0_0_12px_rgba(16,185,129,0.4)]'
                : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800 border border-slate-700/60'
            }`}
          >
            COMPLETED
          </button>
        </div>
      </div>

      {/* Mode Banner Notice */}
      {isPracticeMode ? (
        <div className="p-4 rounded-2xl bg-slate-900/80 border border-emerald-500/30 flex items-start justify-between gap-3 backdrop-blur-md relative overflow-hidden shadow-[0_0_20px_rgba(16,185,129,0.1)]">
          <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-emerald-400/50 to-transparent"></div>
          <div className="flex items-start space-x-3">
            <div className="p-2 bg-emerald-500/20 text-emerald-400 rounded-xl flex-shrink-0 border border-emerald-500/40">
              <Zap className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-xs font-mono font-bold text-emerald-300 uppercase tracking-wider">
                Practice Mode (Formative Learning)
              </h4>
              <p className="text-xs text-slate-300 mt-0.5">
                Hints enabled • Unlimited retries • Learning resources active • Synthesize brand-new global textbook-grounded scenarios anytime without grade penalties.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsPracticeGenOpen(true)}
            className="flex-shrink-0 inline-flex items-center space-x-1 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-mono font-bold transition-all shadow-[0_0_10px_rgba(16,185,129,0.3)]"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Generate</span>
          </button>
        </div>
      ) : (
        <div className="p-4 rounded-2xl bg-slate-900/80 border border-rose-500/30 flex items-start space-x-3 backdrop-blur-md relative overflow-hidden shadow-[0_0_20px_rgba(244,63,94,0.1)]">
          <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-rose-400/50 to-transparent"></div>
          <div className="p-2 bg-rose-500/20 text-rose-400 rounded-xl flex-shrink-0 border border-rose-500/40">
            <Trophy className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs font-mono font-bold text-rose-300 uppercase tracking-wider">
              Assessment Mode (Faculty-Published Summative Assessments)
            </h4>
            <p className="text-xs text-slate-300 mt-0.5">
              Generated & published by your department faculty • Timer active • Hints disabled • Recorded process evidence & multi-layer SkillScore evaluation upon submit.
            </p>
          </div>
        </div>
      )}

      {/* Challenges List */}
      <div className="space-y-4">
        {filtered.length === 0 ? (
          <div className="bg-slate-900/80 rounded-2xl border border-slate-800 p-12 text-center text-slate-400 backdrop-blur-xl">
            {isPracticeMode ? (
              <Zap className="w-10 h-10 mx-auto text-emerald-500/60 mb-3" />
            ) : (
              <Trophy className="w-10 h-10 mx-auto text-slate-600 mb-3" />
            )}
            <h4 className="text-base font-bold text-white">
              {isPracticeMode ? 'No practice scenarios found' : 'No faculty assessments assigned yet'}
            </h4>
            <p className="text-xs text-slate-400 mt-1">
              {isPracticeMode
                ? 'Try adjusting your filters or click "Synthesize New" above to generate a fresh global scenario.'
                : 'Assessments published by your faculty for this course will automatically appear here.'}
            </p>
          </div>
        ) : (
          filtered.map((ch) => {
            const userAttempt = studentAttempts.find((a) => a.challenge_id === ch.id);
            const isCompleted = userAttempt?.status === 'evaluated';
            const isInProgress = userAttempt?.status === 'in_progress';

            return (
              <div
                key={ch.id}
                className="bg-slate-900/80 rounded-2xl border border-slate-800 hover:border-cyan-500/40 p-6 shadow-lg backdrop-blur-xl transition-all space-y-4 group relative overflow-hidden"
              >
                <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-cyan-500/30 group-hover:via-cyan-400 to-transparent transition-all"></div>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2 font-mono">
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-cyan-950/80 text-cyan-300 border border-cyan-500/40">
                      {ch.co_id}
                    </span>
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                      {ch.difficulty}
                    </span>
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-purple-950/80 text-purple-300 border border-purple-500/40">
                      {ch.challenge_type}
                    </span>
                    {ch.global_region && (
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-indigo-950/80 text-indigo-300 border border-indigo-500/40">
                        🌍 {ch.global_region}
                      </span>
                    )}
                    {ch.due_date && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-950/80 text-amber-300 border border-amber-500/40">
                        Due: {new Date(ch.due_date).toLocaleDateString()}
                      </span>
                    )}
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
                  <h4 className="text-base font-bold text-white group-hover:text-cyan-300 transition-colors leading-snug">
                    {ch.title}
                  </h4>
                  <p className="text-xs text-slate-300 line-clamp-2 mt-1 leading-relaxed">
                    {ch.scenario}
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between pt-3 border-t border-slate-800 gap-3">
                  <span className="text-[11px] text-slate-400 font-mono">
                    {ch.questions && ch.questions.length > 0
                      ? `${ch.questions.length} Questions (${Array.from(
                          new Set(
                            ch.questions.map((q) =>
                              q.type === 'mcq'
                                ? 'MCQ'
                                : q.type === 'calculation'
                                ? 'Calculations'
                                : q.type === 'true_false'
                                ? 'T/F'
                                : 'Case Problem'
                            )
                          )
                        ).join(', ')}) • ${ch.questions.reduce((s, q) => s + q.marks, 0)} Marks (1 Mark/Q)`
                      : `Tasks: ${ch.tasks.length} Deliverables • Rubric: ${ch.rubric.length} Criteria`}
                  </span>

                  <div className="flex items-center space-x-2">
                    {isPracticeMode ? (
                      <button
                        type="button"
                        onClick={() => onStartChallenge(ch.id, 'practice')}
                        className="px-4 py-1.5 text-xs font-mono font-bold rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 shadow-[0_0_15px_rgba(16,185,129,0.35)] transition-all flex items-center space-x-1.5"
                      >
                        <Zap className="w-3.5 h-3.5" />
                        <span>START PRACTICE</span>
                        <ArrowRight className="w-3.5 h-3.5 ml-0.5" />
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onStartChallenge(ch.id, 'assessment')}
                        className="px-4.5 py-1.5 text-xs font-mono font-bold rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white shadow-[0_0_15px_rgba(6,182,212,0.4)] transition-all flex items-center space-x-1.5 border border-cyan-300/30"
                      >
                        <Trophy className="w-3 h-3 text-cyan-100" />
                        <span>START ASSESSMENT</span>
                        <ArrowRight className="w-3.5 h-3.5 ml-0.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Student Practice Generator Modal (Practice Mode only) */}
      {isPracticeMode && (
        <StudentPracticeGeneratorModal
          isOpen={isPracticeGenOpen}
          onClose={() => setIsPracticeGenOpen(false)}
          onChallengeGenerated={(newChallenge) => {
            setIsPracticeGenOpen(false);
            onStartChallenge(newChallenge.id, 'practice');
          }}
        />
      )}
    </div>
  );
};

