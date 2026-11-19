import React, { useState } from 'react';
import { useCourse } from '../../context/CourseContext';
import { dbService } from '../../lib/supabase';
import { RubricBreakdownView } from '../../components/assessment/RubricBreakdownView';
import { ActionTimeline } from '../../components/assessment/ActionTimeline';
import {
  FileCheck2,
  Clock,
  ArrowLeft,
  UserCheck,
  CheckCircle,
  AlertCircle,
  Save,
  HelpCircle,
} from 'lucide-react';

interface EvaluationPageProps {
  attemptId: string | null;
  onBack: () => void;
}

export const EvaluationPage: React.FC<EvaluationPageProps> = ({ attemptId, onBack }) => {
  const {
    getAttemptById,
    getEvaluationForAttempt,
    getActionsForAttempt,
    challenges,
    finalizeTeacherReview,
  } = useCourse();

  // Find the selected attempt or default to first evaluated attempt
  const attempt = attemptId
    ? getAttemptById(attemptId)
    : dbService.getAllAttempts().find((a) => a.status === 'evaluated');

  const evaluation = attempt ? getEvaluationForAttempt(attempt.id) : undefined;
  const challenge = attempt
    ? challenges.find((c) => c.id === attempt.challenge_id) || dbService.getChallengeById(attempt.challenge_id)
    : undefined;
  const actions = attempt ? getActionsForAttempt(attempt.id) : [];
  const submissionData = attempt ? dbService.getSubmission(attempt.id) : null;

  const [isAdjusting, setIsAdjusting] = useState<boolean>(false);
  const [adjustedScore, setAdjustedScore] = useState<number>(
    evaluation?.teacher_adjusted_score ?? evaluation?.final_score ?? 0
  );
  const [teacherFeedback, setTeacherFeedback] = useState<string>(
    evaluation?.teacher_feedback ||
      'Verified submission against practical rubrics. Good conceptual application of course principles with sound justification.'
  );

  const [activeTab, setActiveTab] = useState<'rubric' | 'timeline' | 'submission'>('rubric');

  if (!attempt || !evaluation || !challenge) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center max-w-xl mx-auto space-y-4">
        <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-500 mx-auto flex items-center justify-center">
          <FileCheck2 className="w-6 h-6" />
        </div>
        <h3 className="text-base font-bold text-slate-900">No Attempt Selected for Evaluation</h3>
        <p className="text-xs text-slate-500">
          Please select a student submission from the Student Attempts registry to inspect rubrics and finalize marks.
        </p>
        <button
          type="button"
          onClick={onBack}
          className="text-xs px-4 py-2 bg-blue-600 text-white font-bold rounded-xl"
        >
          Return to Student Attempts
        </button>
      </div>
    );
  }

  const handleSaveTeacherAdjustment = () => {
    finalizeTeacherReview(attempt.id, Number(adjustedScore), teacherFeedback);
    setIsAdjusting(false);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Top Bar Navigation - Futuristic Evaluation Matrix */}
      <div className="bg-slate-900/80 rounded-2xl border border-slate-800 p-6 shadow-lg backdrop-blur-xl relative overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-cyan-500/50 to-transparent"></div>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center space-x-3">
            <button
              type="button"
              onClick={onBack}
              className="p-2 rounded-xl text-slate-400 hover:text-cyan-300 hover:bg-slate-800 transition-colors border border-slate-800"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <div className="flex items-center space-x-2 mb-1">
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-cyan-950/80 text-cyan-300 border border-cyan-500/40">
                  {challenge.co_id} • {challenge.challenge_type}
                </span>
                <span
                  className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full ${
                    attempt.mode === 'practice'
                      ? 'bg-emerald-950/80 text-emerald-300 border border-emerald-500/40'
                      : 'bg-rose-950/80 text-rose-300 border border-rose-500/40'
                  }`}
                >
                  {attempt.mode === 'practice' ? 'PRACTICE' : 'SUMMATIVE ASSESSMENT'}
                </span>
              </div>
              <h1 className="text-xl font-bold text-white">{challenge.title}</h1>
              <p className="text-xs text-slate-400 font-mono mt-0.5">
                Submitted by: <strong className="text-cyan-300">{attempt.student_name}</strong> (
                {attempt.student_email})
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <button
              type="button"
              onClick={() => setIsAdjusting(!isAdjusting)}
              className="px-4 py-2 text-xs font-mono font-bold rounded-xl bg-indigo-950/80 text-indigo-300 hover:bg-indigo-900 border border-indigo-500/40 transition-all shadow-[0_0_12px_rgba(99,102,241,0.25)]"
            >
              {isAdjusting ? 'HIDE ADJUSTMENT PANEL' : 'ADJUST FACULTY SCORE'}
            </button>
          </div>
        </div>

        {/* Tab Switcher */}
        <div className="flex border-b border-slate-800 mt-6 -mb-6 px-2 text-xs font-mono font-semibold">
          <button
            type="button"
            onClick={() => setActiveTab('rubric')}
            className={`py-3 px-4 border-b-2 font-bold transition-all ${
              activeTab === 'rubric'
                ? 'border-cyan-400 text-cyan-400 shadow-[0_1px_10px_rgba(6,182,212,0.3)]'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            Multi-Layer Evaluation & Rubric
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('timeline')}
            className={`py-3 px-4 border-b-2 font-bold transition-all ${
              activeTab === 'timeline'
                ? 'border-cyan-400 text-cyan-400 shadow-[0_1px_10px_rgba(6,182,212,0.3)]'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            Action Timeline Telemetry ({actions.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('submission')}
            className={`py-3 px-4 border-b-2 font-bold transition-all ${
              activeTab === 'submission'
                ? 'border-cyan-400 text-cyan-400 shadow-[0_1px_10px_rgba(6,182,212,0.3)]'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            Raw Workspace Artifact Payload
          </button>
        </div>
      </div>

      {/* Faculty Score Adjustment Panel (Collapsible) */}
      {isAdjusting && (
        <div className="bg-slate-900/90 rounded-2xl border border-indigo-500/40 p-6 shadow-[0_0_30px_rgba(99,102,241,0.2)] space-y-4 backdrop-blur-xl relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-indigo-400 to-transparent"></div>
          <div className="flex items-center space-x-2 text-indigo-300 font-mono font-bold text-sm">
            <UserCheck className="w-5 h-5 text-indigo-400" />
            <span>FACULTY SCORE OVERRIDE & FINALIZATION PROTOCOL</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs font-mono">
            <div>
              <label className="font-bold text-slate-400 uppercase block mb-1">
                Finalized Score (0-100)
              </label>
              <input
                type="number"
                min={0}
                max={100}
                value={adjustedScore}
                onChange={(e) => setAdjustedScore(Number(e.target.value))}
                className="w-full text-lg font-black font-mono px-3 py-2 bg-slate-950 border border-indigo-500/50 rounded-xl text-cyan-300 focus:outline-none focus:border-cyan-400 shadow-[inset_0_0_10px_rgba(0,0,0,0.5)]"
              />
            </div>

            <div className="md:col-span-3">
              <label className="font-bold text-slate-400 uppercase block mb-1">
                Faculty Rationale & Feedback
              </label>
              <textarea
                rows={2}
                value={teacherFeedback}
                onChange={(e) => setTeacherFeedback(e.target.value)}
                placeholder="Record academic reason for score modification..."
                className="w-full px-3 py-2 bg-slate-950 border border-indigo-500/50 rounded-xl text-xs font-mono text-slate-200 focus:outline-none focus:border-cyan-400"
              />
            </div>
          </div>

          <div className="flex justify-end space-x-3 pt-2 font-mono">
            <button
              type="button"
              onClick={() => setIsAdjusting(false)}
              className="px-4 py-2 text-xs font-semibold text-slate-400 hover:bg-slate-800 rounded-xl transition-colors"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSaveTeacherAdjustment}
              className="inline-flex items-center space-x-2 px-5 py-2 text-xs font-bold rounded-xl bg-gradient-to-r from-indigo-500 to-cyan-500 hover:from-indigo-400 hover:to-cyan-400 text-white shadow-[0_0_15px_rgba(99,102,241,0.4)] transition-all"
            >
              <Save className="w-4 h-4" />
              <span>FINALIZE & RECORD EVALUATION</span>
            </button>
          </div>
        </div>
      )}

      {/* Tab Panels */}
      {activeTab === 'rubric' && (
        <RubricBreakdownView
          evaluation={evaluation}
          canEditScore={true}
          onAdjustScore={() => setIsAdjusting(true)}
        />
      )}

      {activeTab === 'timeline' && <ActionTimeline actions={actions} />}

      {activeTab === 'submission' && (
        <div className="bg-slate-900/80 rounded-2xl border border-slate-800 p-6 shadow-lg backdrop-blur-xl relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-cyan-500/40 to-transparent"></div>
          <h3 className="text-base font-bold text-white mb-2 font-mono flex items-center space-x-2">
            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse"></span>
            <span>STUDENT SUBMITTED WORKSPACE ARTIFACTS</span>
          </h3>
          <p className="text-xs text-slate-400 mb-4 font-mono">
            Structured JSON telemetry payload of student inputs and state decisions captured in the interactive workspace.
          </p>
          <pre className="p-4 bg-slate-950 border border-slate-800 text-cyan-300 rounded-xl text-xs font-mono overflow-x-auto max-h-[500px] shadow-[inset_0_0_15px_rgba(0,0,0,0.6)]">
            {JSON.stringify(submissionData || { status: 'No payload captured' }, null, 2)}
          </pre>
        </div>
      )}
    </div>
  );
};

