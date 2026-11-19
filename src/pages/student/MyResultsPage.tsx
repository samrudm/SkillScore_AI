import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useCourse } from '../../context/CourseContext';
import { dbService } from '../../lib/supabase';
import { RubricBreakdownView } from '../../components/assessment/RubricBreakdownView';
import { ActionTimeline } from '../../components/assessment/ActionTimeline';
import {
  Award,
  Sparkles,
  ArrowRight,
  FileCheck2,
  Calendar,
  Zap,
  CheckCircle,
  HelpCircle,
} from 'lucide-react';

interface MyResultsPageProps {
  onPracticeRecommended?: (challengeId: string) => void;
}

export const MyResultsPage: React.FC<MyResultsPageProps> = ({ onPracticeRecommended }) => {
  const { user } = useAuth();
  const {
    attempts,
    challenges,
    getEvaluationForAttempt,
    getActionsForAttempt,
    studentRecommendations,
  } = useCourse();

  // Filter evaluated attempts for current student
  const studentAttempts = attempts.filter(
    (a) => a.student_id === user?.id && a.status === 'evaluated'
  );

  const [selectedAttemptId, setSelectedAttemptId] = useState<string>(
    studentAttempts[0]?.id || ''
  );

  const currentAttempt =
    studentAttempts.find((a) => a.id === selectedAttemptId) || studentAttempts[0];

  const currentEvaluation = currentAttempt
    ? getEvaluationForAttempt(currentAttempt.id)
    : undefined;

  const currentChallenge = currentAttempt
    ? challenges.find((c) => c.id === currentAttempt.challenge_id) ||
      dbService.getChallengeById(currentAttempt.challenge_id)
    : undefined;

  const currentActions = currentAttempt
    ? getActionsForAttempt(currentAttempt.id)
    : [];

  const [activeTab, setActiveTab] = useState<'rubric' | 'timeline'>('rubric');

  if (studentAttempts.length === 0 || !currentAttempt || !currentEvaluation) {
    return (
      <div className="cyber-glass rounded-2xl border border-cyan-500/20 p-12 text-center max-w-xl mx-auto space-y-4 shadow-[0_0_30px_rgba(6,182,212,0.1)] font-mono">
        <div className="w-12 h-12 rounded-2xl bg-cyan-950/80 border border-cyan-500/40 text-cyan-400 mx-auto flex items-center justify-center shadow-[0_0_20px_rgba(6,182,212,0.3)]">
          <Award className="w-6 h-6" />
        </div>
        <h3 className="text-base font-bold text-slate-100 tracking-tight">NO EVALUATION TELEMETRY FOUND</h3>
        <p className="text-xs text-slate-400">
          Complete a simulation in Assessment Mode or Practice Mode to generate your verified multi-layer SkillScore evaluation report.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12 font-mono">
      {/* Header & Attempt Selector */}
      <div className="cyber-glass rounded-2xl border border-cyan-500/20 p-6 shadow-[0_0_30px_rgba(6,182,212,0.1)] relative overflow-hidden">
        <div className="absolute top-0 inset-x-0 h-0.5 bg-gradient-to-r from-cyan-500 via-emerald-400 to-purple-500"></div>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2 text-xs font-bold uppercase tracking-wider text-cyan-400 mb-1">
              <Award className="w-4 h-4" />
              <span>SKILLSCORE VERIFIED AUDIT // REPORT DECK</span>
            </div>
            <h1 className="text-2xl font-black text-slate-100 tracking-tight">
              PRACTICAL COMPETENCY EVALUATION RESULTS
            </h1>
            <p className="text-xs text-slate-400 mt-1">
              {currentChallenge?.title} • Mode:{' '}
              <span className="font-bold uppercase text-cyan-300">{currentAttempt.mode}</span>
            </p>
          </div>

          {/* Attempt Selector Dropdown */}
          {studentAttempts.length > 1 && (
            <div className="flex items-center space-x-2 text-xs">
              <span className="text-slate-400 font-semibold">Switch Session:</span>
              <select
                value={selectedAttemptId}
                onChange={(e) => setSelectedAttemptId(e.target.value)}
                className="px-3 py-2 bg-slate-950 border border-slate-700/80 rounded-xl font-bold text-cyan-300 text-xs focus:ring-1 focus:ring-cyan-400 focus:border-cyan-400"
              >
                {studentAttempts.map((att, idx) => {
                  const ch = challenges.find((c) => c.id === att.challenge_id);
                  return (
                    <option key={att.id} value={att.id} className="bg-slate-950 text-slate-100">
                      #{idx + 1}: {ch?.title.slice(0, 35)}... ({att.final_score}%)
                    </option>
                  );
                })}
              </select>
            </div>
          )}
        </div>

        {/* Tab Controls */}
        <div className="flex border-b border-cyan-500/20 mt-6 -mb-6 px-2 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setActiveTab('rubric')}
            className={`py-3 px-4 border-b-2 font-bold transition-colors ${
              activeTab === 'rubric'
                ? 'border-cyan-400 text-cyan-300'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            Multi-Layer Score & Rubric Analysis
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('timeline')}
            className={`py-3 px-4 border-b-2 font-bold transition-colors ${
              activeTab === 'timeline'
                ? 'border-cyan-400 text-cyan-300'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            Recorded Action Timeline ({currentActions.length} Actions)
          </button>
        </div>
      </div>

      {/* Main Breakdown */}
      {activeTab === 'rubric' && (
        <RubricBreakdownView evaluation={currentEvaluation} canEditScore={false} />
      )}

      {activeTab === 'timeline' && <ActionTimeline actions={currentActions} />}

      {/* Targeted Recommendation Callout */}
      {studentRecommendations.length > 0 && (
        <div className="cyber-glass rounded-2xl border border-cyan-500/30 p-6 shadow-[0_0_25px_rgba(6,182,212,0.15)] relative overflow-hidden">
          <div className="absolute top-0 inset-x-0 h-0.5 bg-gradient-to-r from-emerald-400 to-cyan-500"></div>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start space-x-3">
              <div className="p-2.5 bg-cyan-950/80 border border-cyan-500/40 text-cyan-400 rounded-xl shadow-[0_0_15px_rgba(6,182,212,0.3)]">
                <Sparkles className="w-5 h-5 font-bold" />
              </div>
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-cyan-400 block mb-0.5 font-mono">
                  TARGETED SIMULATION RECOMMENDATION
                </span>
                <h4 className="text-sm font-bold text-slate-100">
                  Targeted Competency: <span className="text-cyan-300">{studentRecommendations[0].competency}</span>
                </h4>
                <p className="text-xs text-slate-400 mt-1 max-w-2xl leading-relaxed">
                  {studentRecommendations[0].recommendation_reason}
                </p>
              </div>
            </div>

            {onPracticeRecommended && (
              <button
                type="button"
                onClick={() => onPracticeRecommended(studentRecommendations[0].challenge_id)}
                className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 text-xs font-bold font-mono transition-all shadow-[0_0_20px_rgba(16,185,129,0.35)] flex-shrink-0"
              >
                <Zap className="w-4 h-4 font-bold" />
                <span>LAUNCH PRACTICE MODE</span>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

