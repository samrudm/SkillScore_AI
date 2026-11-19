import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { useCourse } from '../../context/CourseContext';
import { Sparkles, ArrowRight, Zap, Trophy, Target, Award, CheckCircle } from 'lucide-react';

interface RecommendationsPageProps {
  onStartChallenge: (challengeId: string, mode: 'practice' | 'assessment') => void;
}

export const RecommendationsPage: React.FC<RecommendationsPageProps> = ({ onStartChallenge }) => {
  const { user } = useAuth();
  const { studentRecommendations, challenges, course, attempts } = useCourse();

  const studentAttempts = attempts.filter((a) => a.student_id === user?.id);
  const completedAttempts = studentAttempts.filter((a) => a.status === 'evaluated');
  const hasEvaluatedAttempts = completedAttempts.length > 0;

  const published = challenges.filter((c) => c.status === 'published');
  const fallbackChallenge = published[0] || challenges[0];

  const defaultRecommendations = fallbackChallenge
    ? [
        {
          id: `rec-${course.id}-primary`,
          competency: fallbackChallenge.rubric[0]?.name || `${course.course_name} Foundations`,
          challenge_id: fallbackChallenge.id,
          challenge_title: fallbackChallenge.title,
          recommendation_reason: hasEvaluatedAttempts
            ? `Based on your diagnostic profile in ${course.course_code} (${course.course_name}), mastering "${fallbackChallenge.title}" will solidify your ability to handle practical scenarios before the upcoming semester examination.`
            : `Welcome to SkillScore AI! As a newly enrolled student in ${course.course_name} (${course.course_code}), complete your first practice challenge ("${fallbackChallenge.title}") to generate your telemetric baseline and establish your initial skill score.`,
        },
      ]
    : [
        {
          id: `rec-${course.id}-default`,
          competency: 'Practical Problem Solving',
          challenge_id: `ch-${course.id}-001`,
          challenge_title: `${course.course_name} Practical Assessment`,
          recommendation_reason: `Grounded in ${course.course_code} curriculum learning outcomes.`,
        },
      ];

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Header - Futuristic AI Recommendation Engine */}
      <div className="bg-slate-900/80 rounded-2xl border border-slate-800 p-6 shadow-lg backdrop-blur-xl relative overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-indigo-500/50 to-transparent"></div>
        <div className="flex items-center space-x-2 text-xs font-mono font-bold uppercase tracking-wider text-indigo-400 mb-1">
          <Sparkles className="w-4 h-4 text-indigo-400 animate-pulse" />
          <span>
            {hasEvaluatedAttempts
              ? 'NEURAL COMPETENCY GAP ENGINE // CONTINUOUS SKILL SYNTHESIS'
              : 'AI ONBOARDING ENGINE // BASELINE CALIBRATION'}
          </span>
        </div>
        <h1 className="text-2xl font-black text-white tracking-tight">
          {hasEvaluatedAttempts
            ? 'Personalized Challenge Recommendations'
            : 'Curriculum Onboarding Recommendations'}
        </h1>
        <p className="text-xs text-slate-300 mt-1 max-w-3xl leading-relaxed">
          {hasEvaluatedAttempts
            ? 'The SkillScore Recommendation Engine identifies your lowest-scoring rubric competencies from recent telemetry assessments and recommends targeted practical challenges to close skill gaps before formal university examinations.'
            : 'You currently have 0 completed evaluations. Start by completing the recommended introductory practical challenge below to calibrate your SkillScore profile and establish your initial competency baseline.'}
        </p>
      </div>

      {/* Loop Diagram Banner */}
      <div className="p-4 rounded-2xl bg-slate-950/80 border border-indigo-500/30 flex flex-wrap items-center justify-between gap-3 text-xs text-indigo-200 font-mono backdrop-blur-md shadow-[0_0_20px_rgba(99,102,241,0.1)]">
        <span className="font-bold text-indigo-300">TELEMETRY GAP LOOP:</span>
        <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono">
          <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-slate-300">1. Challenge</span>
          <span className="text-cyan-400">→</span>
          <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-slate-300">2. Evidence</span>
          <span className="text-cyan-400">→</span>
          <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-slate-300">3. Multi-Layer Eval</span>
          <span className="text-cyan-400">→</span>
          <span className="px-2 py-0.5 rounded bg-rose-950/80 border border-rose-500/40 font-bold text-rose-300 shadow-[0_0_8px_rgba(244,63,94,0.3)]">
            4. Competency Gap
          </span>
          <span className="text-cyan-400">→</span>
          <span className="px-2.5 py-0.5 rounded bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-bold shadow-[0_0_12px_rgba(99,102,241,0.4)]">
            5. Personalized Recommendation
          </span>
        </div>
      </div>

      {/* Recommendations List */}
      <div className="space-y-4">
        {(studentRecommendations.length > 0 ? studentRecommendations : defaultRecommendations).map((rec) => {
          const matchedChallenge = challenges.find((c) => c.id === rec.challenge_id);
          return (
            <div
              key={rec.id}
              className="bg-slate-900/80 rounded-2xl border border-slate-800 hover:border-indigo-500/40 p-6 shadow-lg hover:shadow-[0_0_25px_rgba(99,102,241,0.15)] transition-all space-y-4 backdrop-blur-xl relative overflow-hidden group"
            >
              <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-indigo-500/40 to-transparent"></div>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <span className="inline-flex items-center space-x-1.5 text-xs font-mono font-bold px-3 py-1 rounded-full bg-indigo-950/80 text-indigo-300 border border-indigo-500/40 shadow-[0_0_10px_rgba(99,102,241,0.2)]">
                  <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                  <span>
                    {hasEvaluatedAttempts
                      ? `TARGETED COMPETENCY: ${rec.competency}`
                      : `RECOMMENDED STARTING POINT: ${rec.competency}`}
                  </span>
                </span>

                <span className="text-xs font-mono text-cyan-400">
                  Curriculum Grounded ({course.course_code})
                </span>
              </div>

              <div>
                <h3 className="text-lg font-bold text-white mb-1.5 group-hover:text-indigo-300 transition-colors">
                  {matchedChallenge?.title || rec.challenge_title || 'Recommended Practical Challenge'}
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed bg-slate-950/70 p-3.5 rounded-xl border border-slate-800">
                  <strong className="text-indigo-300 font-mono">RECOMMENDATION RATIONALE: </strong>
                  {rec.recommendation_reason}
                </p>
              </div>

              {matchedChallenge && (
                <div className="text-xs text-slate-400 line-clamp-2">
                  <span className="font-semibold text-slate-300 font-mono">SCENARIO TELEMETRY: </span>
                  {matchedChallenge.scenario}
                </div>
              )}

              <div className="pt-2 flex flex-col sm:flex-row items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => onStartChallenge(rec.challenge_id, 'practice')}
                  className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 px-5 py-2.5 rounded-xl bg-emerald-950/60 hover:bg-emerald-900/80 text-emerald-300 border border-emerald-500/40 text-xs font-mono font-bold transition-all shadow-[0_0_12px_rgba(16,185,129,0.2)]"
                >
                  <Zap className="w-4 h-4 text-emerald-400" />
                  <span>{hasEvaluatedAttempts ? 'PRACTICE WORKSPACE' : 'START ONBOARDING LAB'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => onStartChallenge(rec.challenge_id, 'assessment')}
                  className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-indigo-500 via-purple-600 to-cyan-500 hover:from-indigo-400 hover:to-cyan-400 text-white text-xs font-mono font-bold transition-all shadow-[0_0_20px_rgba(99,102,241,0.4)] border border-indigo-300/30"
                >
                  <Trophy className="w-4 h-4" />
                  <span>START FORMAL EXAM</span>
                  <ArrowRight className="w-3.5 h-3.5 ml-1" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

