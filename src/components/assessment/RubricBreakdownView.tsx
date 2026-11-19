import React from 'react';
import { Evaluation } from '../../types';
import {
  Award,
  CheckCircle,
  AlertTriangle,
  Layers,
  Sparkles,
  UserCheck,
  TrendingUp,
  Brain,
  FileCheck2,
} from 'lucide-react';

interface RubricBreakdownViewProps {
  evaluation: Evaluation;
  onAdjustScore?: () => void;
  canEditScore?: boolean;
}

export const RubricBreakdownView: React.FC<RubricBreakdownViewProps> = ({
  evaluation,
  onAdjustScore,
  canEditScore = false,
}) => {
  const getScoreColor = (score: number) => {
    if (score >= 85) return 'text-emerald-600 bg-emerald-50 border-emerald-200';
    if (score >= 70) return 'text-blue-600 bg-blue-50 border-blue-200';
    if (score >= 55) return 'text-amber-600 bg-amber-50 border-amber-200';
    return 'text-rose-600 bg-rose-50 border-rose-200';
  };

  const getPerformanceBadge = (level: string) => {
    switch (level) {
      case 'Excellent':
        return 'bg-emerald-100 text-emerald-800 border-emerald-300';
      case 'Good':
        return 'bg-blue-100 text-blue-800 border-blue-300';
      case 'Developing':
        return 'bg-amber-100 text-amber-800 border-amber-300';
      default:
        return 'bg-rose-100 text-rose-800 border-rose-300';
    }
  };

  return (
    <div className="space-y-6">
      {/* 1. SkillScore Hero Summary Card - Futuristic Telemetry Deck */}
      <div className="relative rounded-2xl p-6 overflow-hidden bg-gradient-to-r from-slate-950 via-slate-900 to-indigo-950 border border-cyan-500/40 shadow-[0_0_35px_rgba(6,182,212,0.15)]">
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-cyan-400 to-transparent"></div>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-cyan-400 block mb-1">
              MULTI-LAYER COMPETENCY TELEMETRY // AI VERIFIED
            </span>
            <h2 className="text-2xl font-black text-white tracking-tight">
              SkillScore Evaluation Telemetry
            </h2>
            <p className="text-xs text-slate-300 mt-1 max-w-xl leading-relaxed">
              Evaluated against curriculum rubrics, deterministic verification checks, and qualitative engineering justifications.
            </p>
          </div>

          <div className="flex items-center space-x-4">
            <div className="text-right">
              <span className="text-xs font-mono text-slate-400 block">OVERALL SKILLSCORE</span>
              <div className="flex items-baseline space-x-1">
                <span className="text-4xl md:text-5xl font-black text-cyan-400 font-mono tracking-tight glow-text-cyan">
                  {evaluation.final_score}
                </span>
                <span className="text-lg text-slate-400 font-mono font-semibold">/100</span>
              </div>
            </div>

            <div className="w-14 h-14 rounded-2xl bg-cyan-950/80 border border-cyan-500/50 flex items-center justify-center text-cyan-300 shadow-[0_0_15px_rgba(6,182,212,0.3)]">
              <Award className="w-8 h-8 text-cyan-400" />
            </div>
          </div>
        </div>

        {/* Multi-Layer Score Distinction Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-6 pt-5 border-t border-slate-800 text-xs font-mono">
          {/* Layer 1 */}
          <div className="p-3 bg-slate-950/70 rounded-xl border border-slate-800">
            <span className="text-[11px] text-slate-400 block mb-1 flex items-center space-x-1">
              <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
              <span>Layer 1: Deterministic</span>
            </span>
            <span className="text-lg font-bold font-mono text-emerald-400">
              {evaluation.deterministic_score}%
            </span>
            <span className="text-[10px] text-slate-400 block mt-0.5">Formula & structure check</span>
          </div>

          {/* Layer 2 */}
          <div className="p-3 bg-slate-950/70 rounded-xl border border-slate-800">
            <span className="text-[11px] text-slate-400 block mb-1 flex items-center space-x-1">
              <Layers className="w-3.5 h-3.5 text-blue-400" />
              <span>Layer 2: Rubric Criteria</span>
            </span>
            <span className="text-lg font-bold font-mono text-cyan-400">
              {evaluation.rubric_score}%
            </span>
            <span className="text-[10px] text-slate-400 block mt-0.5">Weighted criteria alignment</span>
          </div>

          {/* Layer 3 */}
          <div className="p-3 bg-slate-950/70 rounded-xl border border-slate-800">
            <span className="text-[11px] text-slate-400 block mb-1 flex items-center space-x-1">
              <Sparkles className="w-3.5 h-3.5 text-purple-400" />
              <span>Layer 3: AI-Assisted</span>
            </span>
            <span className="text-lg font-bold font-mono text-purple-400">
              {evaluation.ai_assisted_score || evaluation.rubric_score}%
            </span>
            <span className="text-[10px] text-slate-400 block mt-0.5">Reasoning & process evidence</span>
          </div>

          {/* Layer 4 */}
          <div className="p-3 bg-slate-950/70 rounded-xl border border-slate-800">
            <span className="text-[11px] text-slate-400 block mb-1 flex items-center space-x-1">
              <UserCheck className="w-3.5 h-3.5 text-amber-400" />
              <span>Layer 4: Faculty Review</span>
            </span>
            <span className="text-lg font-bold font-mono text-amber-400">
              {evaluation.teacher_adjusted_score !== undefined
                ? `${evaluation.teacher_adjusted_score}% (Adjusted)`
                : 'Pending / Provisional'}
            </span>
            <span className="text-[10px] text-slate-400 block mt-0.5">
              Status: {evaluation.review_status.replace('_', ' ')}
            </span>
          </div>
        </div>
      </div>

      {/* 2. Competency Breakdown */}
      <div className="bg-slate-900/80 rounded-2xl border border-slate-800 p-6 shadow-lg backdrop-blur-xl">
        <h3 className="text-base font-bold text-white mb-4 flex items-center space-x-2 font-mono">
          <TrendingUp className="w-5 h-5 text-indigo-400" />
          <span>DEMONSTRATED COMPETENCY TELEMETRY</span>
        </h3>

        <div className="space-y-4">
          {Object.entries(evaluation.competency_scores).map(([comp, score]) => (
            <div key={comp} className="space-y-1.5">
              <div className="flex justify-between text-xs font-semibold">
                <span className="text-slate-200">{comp}</span>
                <span className="font-mono text-cyan-400 font-bold">{score}%</span>
              </div>
              <div className="w-full bg-slate-950 rounded-full h-2.5 overflow-hidden border border-slate-800">
                <div
                  className={`h-2.5 rounded-full transition-all duration-500 ${
                    score >= 80 ? 'bg-gradient-to-r from-emerald-500 to-teal-400 shadow-[0_0_10px_rgba(16,185,129,0.5)]' : score >= 65 ? 'bg-gradient-to-r from-cyan-500 to-blue-500 shadow-[0_0_10px_rgba(6,182,212,0.5)]' : 'bg-gradient-to-r from-amber-500 to-orange-400'
                  }`}
                  style={{ width: `${score}%` }}
                ></div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 3. Strengths and Areas for Improvement */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-slate-900/80 rounded-2xl border border-slate-800 p-6 shadow-lg backdrop-blur-xl">
          <div className="flex items-center space-x-2 text-emerald-400 mb-3 font-mono">
            <CheckCircle className="w-5 h-5" />
            <h4 className="text-sm font-bold text-white">Key Demonstrated Strengths</h4>
          </div>
          <ul className="space-y-2 text-xs text-slate-300">
            {evaluation.strengths.map((s, idx) => (
              <li key={idx} className="flex items-start space-x-2 p-2.5 bg-emerald-950/30 rounded-xl border border-emerald-500/20">
                <span className="text-emerald-400 font-bold">✓</span>
                <span className="text-slate-200">{s}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-slate-900/80 rounded-2xl border border-slate-800 p-6 shadow-lg backdrop-blur-xl">
          <div className="flex items-center space-x-2 text-amber-400 mb-3 font-mono">
            <AlertTriangle className="w-5 h-5" />
            <h4 className="text-sm font-bold text-white">Competency Gaps & Areas for Improvement</h4>
          </div>
          <ul className="space-y-2 text-xs text-slate-300">
            {evaluation.weaknesses.map((w, idx) => (
              <li key={idx} className="flex items-start space-x-2 p-2.5 bg-amber-950/30 rounded-xl border border-amber-500/20">
                <span className="text-amber-400 font-bold">⚠</span>
                <span className="text-slate-200">{w}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* 4. Detailed Criterion-Wise Rubric Performance */}
      <div className="bg-slate-900/80 rounded-2xl border border-slate-800 p-6 shadow-lg backdrop-blur-xl">
        <h3 className="text-base font-bold text-white mb-4 flex items-center space-x-2 font-mono">
          <FileCheck2 className="w-5 h-5 text-indigo-400" />
          <span>CRITERION-WISE EVALUATION RUBRIC BREAKDOWN</span>
        </h3>

        <div className="space-y-4">
          {evaluation.criterion_scores.map((cs) => (
            <div
              key={cs.criterion_id}
              className="p-4 rounded-xl bg-slate-950/60 border border-slate-800/90 space-y-2"
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 font-mono">
                <div>
                  <h4 className="text-sm font-bold text-white">{cs.criterion_name}</h4>
                  <span className="text-xs text-slate-400">Weight: {cs.weight}% of total</span>
                </div>

                <div className="flex items-center space-x-2">
                  <span
                    className={`text-xs font-bold px-2.5 py-1 rounded-full border ${
                      cs.performance_level === 'Excellent'
                        ? 'bg-emerald-950/80 text-emerald-300 border-emerald-500/40'
                        : cs.performance_level === 'Good'
                        ? 'bg-blue-950/80 text-cyan-300 border-cyan-500/40'
                        : 'bg-amber-950/80 text-amber-300 border-amber-500/40'
                    }`}
                  >
                    {cs.performance_level}
                  </span>
                  <span className="text-sm font-bold font-mono px-3 py-1 bg-slate-900 rounded-lg border border-slate-700 text-cyan-300">
                    {cs.score_percentage}% ({cs.weighted_score} pts)
                  </span>
                </div>
              </div>

              <p className="text-xs text-slate-300 bg-slate-900/80 p-3 rounded-lg border border-slate-800">
                <span className="font-semibold text-cyan-400 font-mono">Feedback: </span>
                {cs.feedback}
              </p>

              {cs.evidence_found && (
                <div className="text-[11px] text-slate-400 italic font-mono">
                  <span className="font-semibold text-slate-300 not-italic">Submission Evidence: </span>
                  {cs.evidence_found}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* 5. Qualitative Feedback & Faculty Review Notes */}
      <div className="bg-slate-900/80 rounded-2xl border border-slate-800 p-6 shadow-lg backdrop-blur-xl space-y-4">
        <div>
          <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-purple-400 flex items-center space-x-1.5 mb-2">
            <Brain className="w-4 h-4" />
            <span>AI-Assisted Assessment Feedback</span>
          </h4>
          <p className="text-xs text-slate-300 leading-relaxed bg-purple-950/30 p-3.5 rounded-xl border border-purple-500/20 font-mono">
            {evaluation.ai_feedback}
          </p>
        </div>

        {evaluation.teacher_feedback && (
          <div>
            <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-cyan-400 flex items-center space-x-1.5 mb-2">
              <UserCheck className="w-4 h-4" />
              <span>Faculty Review Notes (Ragavendra Babu T M)</span>
            </h4>
            <p className="text-xs text-slate-300 leading-relaxed bg-cyan-950/30 p-3.5 rounded-xl border border-cyan-500/20 font-mono">
              {evaluation.teacher_feedback}
            </p>
          </div>
        )}

        {canEditScore && onAdjustScore && (
          <div className="pt-2 flex justify-end font-mono">
            <button
              type="button"
              onClick={onAdjustScore}
              className="text-xs font-bold px-4 py-2 bg-gradient-to-r from-indigo-500 to-cyan-500 hover:from-indigo-400 hover:to-cyan-400 text-white rounded-xl transition-all shadow-[0_0_15px_rgba(99,102,241,0.4)]"
            >
              ADJUST EVALUATION SCORE & FACULTY NOTES
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

