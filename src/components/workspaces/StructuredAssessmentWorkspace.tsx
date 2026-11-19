import React, { useState, useEffect } from 'react';
import { AssessmentQuestion, AttemptMode } from '../../types';
import {
  CheckCircle2,
  Calculator,
  ListChecks,
  HelpCircle,
  FileText,
  BookOpen,
  Lightbulb,
  XCircle,
  Check,
  Sparkles,
} from 'lucide-react';

export interface StructuredAnswerEntry {
  selectedOptionIndex?: number;
  selectedBoolean?: boolean;
  numericAnswer?: string;
  calculationSteps?: string;
  shortAnswerText?: string;
}

export interface StructuredAssessmentSubmission {
  answers: Record<string, StructuredAnswerEntry>;
}

interface StructuredAssessmentWorkspaceProps {
  questions: AssessmentQuestion[];
  mode: AttemptMode;
  initialData?: any;
  onChange: (data: StructuredAssessmentSubmission) => void;
  onAction: (actionType: string, data?: any) => void;
  isReadOnly?: boolean;
}

export const StructuredAssessmentWorkspace: React.FC<StructuredAssessmentWorkspaceProps> = ({
  questions,
  mode,
  initialData,
  onChange,
  onAction,
  isReadOnly = false,
}) => {
  const [answers, setAnswers] = useState<Record<string, StructuredAnswerEntry>>(
    initialData?.answers || {}
  );
  const [revealedHints, setRevealedHints] = useState<Record<string, boolean>>({});
  const [activeQuestionIdx, setActiveQuestionIdx] = useState<number>(0);

  useEffect(() => {
    onChange({ answers });
  }, [answers]);

  const updateAnswer = (questionId: string, patch: Partial<StructuredAnswerEntry>, actionLabel: string) => {
    if (isReadOnly) return;
    setAnswers((prev) => ({
      ...prev,
      [questionId]: {
        ...(prev[questionId] || {}),
        ...patch,
      },
    }));
    onAction(actionLabel, { questionId });
  };

  const isQuestionAnswered = (q: AssessmentQuestion): boolean => {
    const entry = answers[q.id];
    if (!entry) return false;
    if (q.type === 'mcq') return entry.selectedOptionIndex !== undefined;
    if (q.type === 'true_false') return entry.selectedBoolean !== undefined;
    if (q.type === 'calculation') return Boolean(entry.numericAnswer && entry.numericAnswer.trim().length > 0);
    if (q.type === 'short_answer') return Boolean(entry.shortAnswerText && entry.shortAnswerText.trim().length >= 15);
    return false;
  };

  const answeredCount = questions.filter(isQuestionAnswered).length;
  const totalMarks = questions.reduce((sum, q) => sum + q.marks, 0);

  const getTypeBadge = (type: AssessmentQuestion['type']) => {
    switch (type) {
      case 'mcq':
        return {
          label: 'MULTIPLE CHOICE (MCQ)',
          short: 'MCQ',
          icon: ListChecks,
          classes: 'bg-cyan-950/80 text-cyan-300 border-cyan-500/40',
        };
      case 'calculation':
        return {
          label: 'NUMERICAL CALCULATION',
          short: 'CALC',
          icon: Calculator,
          classes: 'bg-amber-950/80 text-amber-300 border-amber-500/40',
        };
      case 'true_false':
        return {
          label: 'CONCEPT VERIFICATION (T/F)',
          short: 'T/F',
          icon: HelpCircle,
          classes: 'bg-purple-950/80 text-purple-300 border-purple-500/40',
        };
      case 'short_answer':
      default:
        return {
          label: 'ANALYTICAL / CASE PROBLEM',
          short: 'CASE',
          icon: FileText,
          classes: 'bg-emerald-950/80 text-emerald-300 border-emerald-500/40',
        };
    }
  };

  const optionLetters = ['A', 'B', 'C', 'D', 'E'];

  return (
    <div className="space-y-6 font-sans">
      {/* Progress & Quick Question Navigator */}
      <div className="bg-slate-900/90 border border-cyan-500/30 rounded-2xl p-4 shadow-[0_0_25px_rgba(6,182,212,0.12)]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
          <div className="flex items-center space-x-2.5">
            <div className="p-2 rounded-xl bg-cyan-500/15 border border-cyan-500/30 text-cyan-300">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-black text-white font-mono tracking-tight uppercase">
                Textbook-Grounded Interactive Question Paper
              </h3>
              <p className="text-[11px] text-slate-400 font-mono">
                {questions.length} Questions • Total {totalMarks} Marks (1 Mark / Question) •{' '}
                {mode === 'practice' ? 'Practice Mode (Formula Hints Available)' : 'Formal Assessment Mode'}
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-3 font-mono text-xs">
            <span className="px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-700 text-cyan-300 font-bold">
              Answered: {answeredCount} / {questions.length}
            </span>
          </div>
        </div>

        {/* Question Jump Pills */}
        <div className="flex flex-wrap gap-1.5 pt-3 border-t border-slate-800 max-h-28 overflow-y-auto pr-1">
          {questions.map((q, idx) => {
            const answered = isQuestionAnswered(q);
            const badge = getTypeBadge(q.type);
            return (
              <button
                key={q.id}
                type="button"
                onClick={() => {
                  setActiveQuestionIdx(idx);
                  const el = document.getElementById(`question-card-${q.id}`);
                  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }}
                className={`px-3 py-1.5 rounded-xl text-[11px] font-mono font-bold transition-all border flex items-center space-x-1.5 ${
                  answered
                    ? 'bg-emerald-950/70 text-emerald-300 border-emerald-500/50'
                    : activeQuestionIdx === idx
                    ? 'bg-cyan-950/80 text-cyan-200 border-cyan-400'
                    : 'bg-slate-950 text-slate-400 border-slate-800 hover:border-slate-600'
                }`}
              >
                {answered && <CheckCircle2 className="w-3 h-3 text-emerald-400" />}
                <span>Q{q.question_number}</span>
                <span className="text-[9px] opacity-75">[{badge.short}]</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Question Cards */}
      <div className="space-y-5">
        {questions.map((q, idx) => {
          const badge = getTypeBadge(q.type);
          const BadgeIcon = badge.icon;
          const entry = answers[q.id] || {};
          const answered = isQuestionAnswered(q);

          // Check correctness when read-only
          let numericIsCorrect = false;
          if (isReadOnly && q.type === 'calculation' && entry.numericAnswer !== undefined) {
            const parsedNum = parseFloat(entry.numericAnswer.replace(/[^0-9.\-]/g, ''));
            if (!isNaN(parsedNum) && q.expected_numeric_answer !== undefined) {
              const tol = Math.max(q.tolerance || 0, Math.abs(q.expected_numeric_answer) * 0.02);
              numericIsCorrect = Math.abs(parsedNum - q.expected_numeric_answer) <= tol;
            }
          }

          return (
            <div
              key={q.id}
              id={`question-card-${q.id}`}
              onClick={() => setActiveQuestionIdx(idx)}
              className={`bg-slate-900/85 rounded-2xl border p-5 sm:p-6 shadow-lg transition-all space-y-4 ${
                answered
                  ? 'border-emerald-500/35 shadow-[0_0_20px_rgba(16,185,129,0.08)]'
                  : 'border-slate-800 hover:border-cyan-500/30'
              }`}
            >
              {/* Question Header */}
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-800">
                <div className="flex flex-wrap items-center gap-2 font-mono">
                  <span className="px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-700 text-white font-black text-xs">
                    Q{q.question_number}
                  </span>
                  <span
                    className={`inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-lg border text-[10px] font-bold uppercase tracking-wider ${badge.classes}`}
                  >
                    <BadgeIcon className="w-3.5 h-3.5" />
                    <span>{badge.label}</span>
                  </span>
                </div>

                <div className="flex items-center space-x-2 font-mono">
                  <span className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-indigo-950/70 text-indigo-300 border border-indigo-500/30">
                    {q.marks} {q.marks === 1 ? 'Mark' : 'Marks'}
                  </span>
                </div>
              </div>

              {/* Textbook Reference Pill */}
              {q.textbook_reference && (
                <div className="flex items-center space-x-1.5 text-[11px] font-mono text-cyan-400/90">
                  <BookOpen className="w-3.5 h-3.5 flex-shrink-0" />
                  <span>Reference: {q.textbook_reference}</span>
                </div>
              )}

              {/* Question Prompt */}
              <p className="text-sm sm:text-base font-semibold text-slate-100 leading-relaxed">
                {q.prompt}
              </p>

              {/* ================= MCQ BODY ================= */}
              {q.type === 'mcq' && q.options && (
                <div className="grid grid-cols-1 gap-2.5 pt-1">
                  {q.options.map((opt, optIdx) => {
                    const isSelected = entry.selectedOptionIndex === optIdx;
                    const isCorrectOpt = q.correct_option_index === optIdx;

                    let optionStyle =
                      'bg-slate-950/80 border-slate-800 hover:border-cyan-500/50 text-slate-200';
                    if (isReadOnly) {
                      if (isCorrectOpt) {
                        optionStyle = 'bg-emerald-950/60 border-emerald-500 text-emerald-200';
                      } else if (isSelected && !isCorrectOpt) {
                        optionStyle = 'bg-rose-950/60 border-rose-500 text-rose-200';
                      }
                    } else if (isSelected) {
                      optionStyle =
                        'bg-cyan-950/70 border-cyan-400 text-cyan-100 shadow-[0_0_15px_rgba(6,182,212,0.2)]';
                    }

                    return (
                      <button
                        key={optIdx}
                        type="button"
                        disabled={isReadOnly}
                        onClick={() =>
                          updateAnswer(q.id, { selectedOptionIndex: optIdx }, 'mcq_option_selected')
                        }
                        className={`w-full text-left p-3.5 rounded-xl border transition-all flex items-start space-x-3 ${optionStyle}`}
                      >
                        <span
                          className={`w-6 h-6 rounded-lg font-mono font-black text-xs flex items-center justify-center flex-shrink-0 mt-0.5 border ${
                            isSelected
                              ? 'bg-cyan-400 text-slate-950 border-cyan-300'
                              : 'bg-slate-900 text-slate-400 border-slate-700'
                          }`}
                        >
                          {optionLetters[optIdx] || optIdx + 1}
                        </span>
                        <span className="text-xs sm:text-sm leading-relaxed flex-1">{opt}</span>
                        {isReadOnly && isCorrectOpt && (
                          <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                        )}
                        {isReadOnly && isSelected && !isCorrectOpt && (
                          <XCircle className="w-4 h-4 text-rose-400 flex-shrink-0 mt-0.5" />
                        )}
                      </button>
                    );
                  })}
                </div>
              )}

              {/* ================= TRUE / FALSE BODY ================= */}
              {q.type === 'true_false' && (
                <div className="grid grid-cols-2 gap-3 pt-1">
                  {[true, false].map((val) => {
                    const isSelected = entry.selectedBoolean === val;
                    const isCorrectVal = q.correct_boolean === val;

                    let btnStyle =
                      'bg-slate-950/80 border-slate-800 hover:border-purple-500/50 text-slate-300';
                    if (isReadOnly) {
                      if (isCorrectVal) {
                        btnStyle = 'bg-emerald-950/60 border-emerald-500 text-emerald-200';
                      } else if (isSelected && !isCorrectVal) {
                        btnStyle = 'bg-rose-950/60 border-rose-500 text-rose-200';
                      }
                    } else if (isSelected) {
                      btnStyle =
                        'bg-purple-950/80 border-purple-400 text-purple-200 shadow-[0_0_15px_rgba(168,85,247,0.25)]';
                    }

                    return (
                      <button
                        key={String(val)}
                        type="button"
                        disabled={isReadOnly}
                        onClick={() =>
                          updateAnswer(q.id, { selectedBoolean: val }, 'true_false_selected')
                        }
                        className={`p-3.5 rounded-xl border font-mono font-bold text-xs sm:text-sm transition-all flex items-center justify-center space-x-2 ${btnStyle}`}
                      >
                        {isSelected && <Check className="w-4 h-4" />}
                        <span>{val ? 'TRUE' : 'FALSE'}</span>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* ================= NUMERICAL CALCULATION BODY ================= */}
              {q.type === 'calculation' && (
                <div className="space-y-3 pt-1">
                  {/* Given Parameters Box */}
                  {q.given_data && q.given_data.length > 0 && (
                    <div className="p-3.5 rounded-xl bg-slate-950 border border-amber-500/30 space-y-1.5">
                      <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-amber-400 block">
                        Given Engineering Data:
                      </span>
                      <ul className="space-y-1 text-xs font-mono text-slate-200">
                        {q.given_data.map((item, i) => (
                          <li key={i} className="flex items-start space-x-2">
                            <span className="text-amber-400">▸</span>
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Practice Mode Formula Hint Toggle */}
                  {mode === 'practice' && q.formula_hint && !isReadOnly && (
                    <div>
                      <button
                        type="button"
                        onClick={() =>
                          setRevealedHints((prev) => ({ ...prev, [q.id]: !prev[q.id] }))
                        }
                        className="inline-flex items-center space-x-1.5 text-[11px] font-mono font-bold text-amber-300 hover:text-amber-200"
                      >
                        <Lightbulb className="w-3.5 h-3.5" />
                        <span>
                          {revealedHints[q.id] ? 'Hide Textbook Formula Hint' : 'Show Textbook Formula Hint'}
                        </span>
                      </button>
                      {revealedHints[q.id] && (
                        <div className="mt-2 p-2.5 rounded-xl bg-amber-950/40 border border-amber-500/30 font-mono text-xs text-amber-200">
                          Formula: <strong>{q.formula_hint}</strong>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Numeric Answer + Unit */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-[11px] font-mono font-bold text-slate-300 uppercase tracking-wider block mb-1">
                        Final Calculated Value *
                      </label>
                      <div className="flex items-center">
                        <input
                          type="text"
                          inputMode="decimal"
                          disabled={isReadOnly}
                          value={entry.numericAnswer || ''}
                          onChange={(e) =>
                            updateAnswer(
                              q.id,
                              { numericAnswer: e.target.value },
                              'calculation_value_entered'
                            )
                          }
                          placeholder="Enter numeric result..."
                          className="w-full px-3.5 py-2.5 bg-slate-950 border border-amber-500/40 rounded-l-xl font-mono text-sm font-bold text-amber-200 placeholder:text-slate-600 focus:outline-none focus:ring-1 focus:ring-amber-400"
                        />
                        <span className="px-3 py-2.5 bg-slate-800 border border-l-0 border-amber-500/40 rounded-r-xl font-mono text-xs font-bold text-amber-300 whitespace-nowrap">
                          {q.unit_label || 'units'}
                        </span>
                      </div>
                    </div>

                    {isReadOnly && q.expected_numeric_answer !== undefined && (
                      <div className="flex items-end">
                        <div
                          className={`w-full px-3.5 py-2.5 rounded-xl border font-mono text-xs font-bold ${
                            numericIsCorrect
                              ? 'bg-emerald-950/60 border-emerald-500/50 text-emerald-300'
                              : 'bg-rose-950/60 border-rose-500/50 text-rose-300'
                          }`}
                        >
                          Expected Answer: {q.expected_numeric_answer} {q.unit_label || ''}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Step-by-step Calculation Steps */}
                  <div>
                    <label className="text-[11px] font-mono font-bold text-slate-400 uppercase tracking-wider block mb-1">
                      Step-by-Step Calculation Working (Formula & Substitution)
                    </label>
                    <textarea
                      rows={3}
                      disabled={isReadOnly}
                      value={entry.calculationSteps || ''}
                      onChange={(e) =>
                        updateAnswer(
                          q.id,
                          { calculationSteps: e.target.value },
                          'calculation_steps_updated'
                        )
                      }
                      placeholder="Show the textbook formula, substituted values, and intermediate steps..."
                      className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl font-mono text-xs text-slate-200 placeholder:text-slate-600 focus:outline-none focus:border-amber-400/60"
                    />
                  </div>
                </div>
              )}

              {/* ================= SHORT ANALYTICAL / CASE PROBLEM BODY ================= */}
              {q.type === 'short_answer' && (
                <div className="space-y-2 pt-1">
                  <textarea
                    rows={5}
                    disabled={isReadOnly}
                    value={entry.shortAnswerText || ''}
                    onChange={(e) =>
                      updateAnswer(
                        q.id,
                        { shortAnswerText: e.target.value },
                        'analytical_answer_updated'
                      )
                    }
                    placeholder="Write your technical analysis, engineering trade-off justification, and verification criteria citing concepts from the prescribed textbook..."
                    className="w-full px-4 py-3 bg-slate-950 border border-emerald-500/30 rounded-xl text-xs sm:text-sm text-slate-100 placeholder:text-slate-600 focus:outline-none focus:border-emerald-400 leading-relaxed"
                  />
                  <div className="flex items-center justify-between text-[11px] font-mono text-slate-500">
                    <span>
                      Words:{' '}
                      <strong className="text-emerald-400">
                        {(entry.shortAnswerText || '')
                          .trim()
                          .split(/\s+/)
                          .filter(Boolean).length}
                      </strong>
                    </span>
                    <span>Include concrete metrics, trade-offs & textbook reasoning</span>
                  </div>
                </div>
              )}

              {/* Post-Submission Textbook Explanation */}
              {isReadOnly && q.explanation && (
                <div className="mt-3 p-3.5 rounded-xl bg-slate-950/90 border border-cyan-500/30 text-xs text-slate-300 leading-relaxed">
                  <span className="font-mono font-bold text-cyan-400 uppercase tracking-wider block mb-1">
                    Textbook Solution & Explanation:
                  </span>
                  <p>{q.explanation}</p>
                  {q.formula_hint && (
                    <p className="mt-1 font-mono text-amber-300 text-[11px]">
                      Formula: {q.formula_hint}
                    </p>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
