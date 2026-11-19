import React, { useState } from 'react';
import { Challenge, RubricCriterion } from '../../types';
import { useAuth } from '../../context/AuthContext';
import {
  FileText,
  Save,
  CheckCircle2,
  Trash2,
  Plus,
  RefreshCw,
  X,
  AlertCircle,
  HelpCircle,
} from 'lucide-react';

interface ChallengeReviewModalProps {
  challenge: Challenge;
  isOpen: boolean;
  onClose: () => void;
  onSave: (challenge: Challenge) => void;
  onPublish: (challenge: Challenge) => void;
  onDelete?: (id: string) => void;
}

export const ChallengeReviewModal: React.FC<ChallengeReviewModalProps> = ({
  challenge,
  isOpen,
  onClose,
  onSave,
  onPublish,
  onDelete,
}) => {
  const { user } = useAuth();
  const hasQuestions = Boolean(challenge.questions && challenge.questions.length > 0);
  const [editedChallenge, setEditedChallenge] = useState<Challenge>({ ...challenge });
  const [activeTab, setActiveTab] = useState<'questions' | 'details' | 'tasks' | 'rubric'>(
    hasQuestions ? 'questions' : 'details'
  );

  if (!isOpen) return null;

  const totalRubricWeight = editedChallenge.rubric.reduce(
    (sum, c) => sum + (Number(c.weight) || 0),
    0
  );

  const handleUpdateField = (field: keyof Challenge, value: any) => {
    setEditedChallenge({ ...editedChallenge, [field]: value });
  };

  const handleUpdateTask = (idx: number, text: string) => {
    const updated = [...editedChallenge.tasks];
    updated[idx] = text;
    setEditedChallenge({ ...editedChallenge, tasks: updated });
  };

  const handleAddTask = () => {
    setEditedChallenge({
      ...editedChallenge,
      tasks: [...editedChallenge.tasks, 'New task description...'],
    });
  };

  const handleRemoveTask = (idx: number) => {
    setEditedChallenge({
      ...editedChallenge,
      tasks: editedChallenge.tasks.filter((_, i) => i !== idx),
    });
  };

  const handleUpdateCriterion = (idx: number, field: keyof RubricCriterion, value: any) => {
    const updated = [...editedChallenge.rubric];
    updated[idx] = { ...updated[idx], [field]: value };
    setEditedChallenge({ ...editedChallenge, rubric: updated });
  };

  const handleUpdateLevelGuidance = (
    cIdx: number,
    levelKey: 'excellent' | 'good' | 'developing' | 'needs_improvement',
    text: string
  ) => {
    const updated = [...editedChallenge.rubric];
    updated[cIdx].levels = { ...updated[cIdx].levels, [levelKey]: text };
    setEditedChallenge({ ...editedChallenge, rubric: updated });
  };

  const handleAddCriterion = () => {
    const newCrit: RubricCriterion = {
      id: `crit-custom-${Date.now()}`,
      name: 'New Assessment Criterion',
      description: 'Criterion description...',
      weight: 15,
      required_evidence: 'Specific submission evidence required...',
      scoring_guidance: 'Guidance for scoring...',
      levels: {
        excellent: 'Exemplary work meeting all standards.',
        good: 'Good work meeting standard requirements.',
        developing: 'Basic attempt needing further rigor.',
        needs_improvement: 'Insufficient or missing components.',
      },
    };
    setEditedChallenge({
      ...editedChallenge,
      rubric: [...editedChallenge.rubric, newCrit],
    });
  };

  const handleRemoveCriterion = (idx: number) => {
    setEditedChallenge({
      ...editedChallenge,
      rubric: editedChallenge.rubric.filter((_, i) => i !== idx),
    });
  };

  const handleSaveDraft = () => {
    onSave({ ...editedChallenge, status: 'draft', is_assigned: false });
    onClose();
  };

  const handlePublishNow = () => {
    if (totalRubricWeight !== 100) {
      alert(`Rubric weights currently sum to ${totalRubricWeight}%. They must equal exactly 100% before publishing.`);
      return;
    }
    onPublish({
      ...editedChallenge,
      status: 'published',
      is_assigned: true,
      assigned_at: new Date().toISOString(),
      assigned_by: `${user?.full_name || 'Faculty'} (Faculty)`,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="relative bg-slate-900/95 border border-cyan-500/40 shadow-[0_0_50px_rgba(6,182,212,0.25)] rounded-3xl max-w-4xl w-full max-h-[90vh] flex flex-col overflow-hidden text-slate-100">
        {/* Top laser accent strip */}
        <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-blue-500 via-cyan-400 to-indigo-500"></div>

        {/* Header */}
        <div className="p-5 border-b border-cyan-500/20 flex items-center justify-between bg-slate-950/70">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 bg-gradient-to-tr from-cyan-500 to-blue-600 text-slate-950 rounded-2xl shadow-[0_0_20px_rgba(6,182,212,0.4)]">
              <FileText className="w-5 h-5 font-bold" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h2 className="text-base font-black text-cyan-300 font-mono tracking-tight">
                  TEACHER REVIEW & RUBRIC CALIBRATION
                </h2>
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-cyan-950 text-cyan-300 border border-cyan-500/40">
                  GOVERNANCE
                </span>
              </div>
              <p className="text-xs text-slate-400 font-mono">
                Inspect AI-generated scenario, tune tasks, and calibrate evaluation rubrics before publication.
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-cyan-300 rounded-xl hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap border-b border-cyan-500/20 px-6 bg-slate-950/40 text-xs font-mono font-semibold">
          {hasQuestions && (
            <button
              type="button"
              onClick={() => setActiveTab('questions')}
              className={`py-3 px-4 border-b-2 font-bold transition-colors ${
                activeTab === 'questions'
                  ? 'border-emerald-400 text-emerald-300'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              Questions & Answer Key ({editedChallenge.questions?.length})
            </button>
          )}
          <button
            type="button"
            onClick={() => setActiveTab('details')}
            className={`py-3 px-4 border-b-2 font-bold transition-colors ${
              activeTab === 'details'
                ? 'border-cyan-400 text-cyan-300'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            Scenario & Objectives
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('tasks')}
            className={`py-3 px-4 border-b-2 font-bold transition-colors ${
              activeTab === 'tasks'
                ? 'border-cyan-400 text-cyan-300'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            Student Tasks ({editedChallenge.tasks.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('rubric')}
            className={`py-3 px-4 border-b-2 font-bold transition-colors flex items-center space-x-1.5 ${
              activeTab === 'rubric'
                ? 'border-cyan-400 text-cyan-300'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <span>Rubric & Weights</span>
            <span
              className={`px-2 py-0.5 rounded-full text-[10px] ${
                totalRubricWeight === 100
                  ? 'bg-emerald-100 text-emerald-800'
                  : 'bg-rose-100 text-rose-800'
              }`}
            >
              {totalRubricWeight}%
            </span>
          </button>
        </div>

        {/* Tab Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {activeTab === 'questions' && editedChallenge.questions && (
            <div className="space-y-4 text-xs">
              <div className="p-3 rounded-xl bg-emerald-950/40 border border-emerald-500/30 flex flex-wrap items-center justify-between gap-2 font-mono text-emerald-300">
                <span>
                  <strong>Faculty Preview:</strong> {editedChallenge.questions.length} textbook-grounded questions (Total{' '}
                  {editedChallenge.questions.reduce((s, q) => s + q.marks, 0)} Marks • 1 Mark / Question)
                </span>
                {editedChallenge.due_date && (
                  <span className="px-2 py-0.5 rounded bg-amber-950/80 border border-amber-500/40 text-amber-300 font-bold">
                    Due: {new Date(editedChallenge.due_date).toLocaleDateString()}
                  </span>
                )}
              </div>

              {editedChallenge.questions.map((q) => (
                <div
                  key={q.id}
                  className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-2.5"
                >
                  <div className="flex items-center justify-between font-mono">
                    <div className="flex items-center space-x-2">
                      <span className="px-2 py-0.5 rounded bg-slate-800 text-white font-bold">
                        Q{q.question_number}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-500/30 uppercase text-[10px] font-bold">
                        {q.type === 'mcq'
                          ? 'MCQ'
                          : q.type === 'calculation'
                          ? 'Numerical Calculation'
                          : q.type === 'true_false'
                          ? 'True / False'
                          : 'Analytical Case'}
                      </span>
                    </div>
                    <span className="text-indigo-300 font-bold">
                      {q.marks} {q.marks === 1 ? 'Mark' : 'Marks'}
                    </span>
                  </div>

                  <p className="text-sm font-semibold text-slate-100 leading-relaxed">{q.prompt}</p>

                  {q.type === 'mcq' && q.options && (
                    <div className="grid grid-cols-1 gap-1.5 pt-1">
                      {q.options.map((opt, idx) => (
                        <div
                          key={idx}
                          className={`px-3 py-2 rounded-lg border text-xs flex items-center justify-between ${
                            idx === q.correct_option_index
                              ? 'bg-emerald-950/60 border-emerald-500/50 text-emerald-200 font-bold'
                              : 'bg-slate-900 border-slate-800 text-slate-400'
                          }`}
                        >
                          <span>
                            {['A', 'B', 'C', 'D'][idx]}. {opt}
                          </span>
                          {idx === q.correct_option_index && (
                            <span className="text-[10px] font-mono text-emerald-400">✓ ANSWER KEY</span>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  {q.type === 'true_false' && (
                    <div className="px-3 py-2 rounded-lg bg-emerald-950/50 border border-emerald-500/40 text-emerald-300 font-mono font-bold">
                      Correct Answer: {q.correct_boolean ? 'TRUE' : 'FALSE'}
                    </div>
                  )}

                  {q.type === 'calculation' && (
                    <div className="space-y-1.5 font-mono text-[11px]">
                      {q.given_data && (
                        <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-300">
                          {q.given_data.map((d, i) => (
                            <div key={i}>▸ {d}</div>
                          ))}
                        </div>
                      )}
                      <div className="p-2.5 rounded-lg bg-amber-950/40 border border-amber-500/30 text-amber-200">
                        <div>Formula: <strong>{q.formula_hint}</strong></div>
                        <div>Expected Answer: <strong>{q.expected_numeric_answer} {q.unit_label || ''}</strong></div>
                      </div>
                    </div>
                  )}

                  {q.type === 'short_answer' && q.model_answer && (
                    <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 text-[11px]">
                      <strong className="text-emerald-300">Expected Model Answer:</strong> {q.model_answer}
                    </div>
                  )}

                  <div className="text-[11px] text-slate-400 pt-1 border-t border-slate-800/80">
                    <strong className="text-cyan-400">Textbook Explanation:</strong> {q.explanation}
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'details' && (
            <div className="space-y-4 text-xs">
              <div>
                <label className="font-bold text-slate-700 uppercase tracking-wider block mb-1">
                  Challenge Title
                </label>
                <input
                  type="text"
                  value={editedChallenge.title}
                  onChange={(e) => handleUpdateField('title', e.target.value)}
                  className="w-full px-3 py-2 text-sm font-bold bg-slate-50 border border-slate-300 rounded-lg text-slate-900"
                />
              </div>

              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                <div>
                  <label className="font-bold text-slate-700 uppercase tracking-wider block mb-1">
                    Difficulty Level
                  </label>
                  <select
                    value={editedChallenge.difficulty}
                    onChange={(e) => handleUpdateField('difficulty', e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg font-semibold"
                  >
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold text-slate-700 uppercase tracking-wider block mb-1">
                    Challenge Type
                  </label>
                  <input
                    type="text"
                    disabled
                    value={editedChallenge.challenge_type}
                    className="w-full px-3 py-2 bg-slate-100 border border-slate-300 rounded-lg text-slate-600 font-semibold"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 uppercase tracking-wider block mb-1">
                    Course Outcome
                  </label>
                  <input
                    type="text"
                    disabled
                    value={editedChallenge.co_id}
                    className="w-full px-3 py-2 bg-slate-100 border border-slate-300 rounded-lg text-slate-600 font-semibold"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 uppercase tracking-wider block mb-1">
                  Real-World Industry Scenario Narrative
                </label>
                <textarea
                  rows={4}
                  value={editedChallenge.scenario}
                  onChange={(e) => handleUpdateField('scenario', e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg leading-relaxed text-slate-900"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 uppercase tracking-wider block mb-1">
                  Problem Statement & Engineering Mission
                </label>
                <textarea
                  rows={3}
                  value={editedChallenge.problem_statement}
                  onChange={(e) => handleUpdateField('problem_statement', e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg text-slate-900"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 uppercase tracking-wider block mb-1">
                  Curriculum Learning Objective
                </label>
                <input
                  type="text"
                  value={editedChallenge.learning_objective}
                  onChange={(e) => handleUpdateField('learning_objective', e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg text-slate-900"
                />
              </div>
            </div>
          )}

          {activeTab === 'tasks' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Mandatory Student Tasks
                </h3>
                <button
                  type="button"
                  onClick={handleAddTask}
                  className="inline-flex items-center space-x-1 text-xs px-2.5 py-1 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 font-semibold"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Task</span>
                </button>
              </div>

              <div className="space-y-2">
                {editedChallenge.tasks.map((task, idx) => (
                  <div key={idx} className="flex items-center space-x-2">
                    <span className="text-xs font-bold text-slate-400 w-6">#{idx + 1}</span>
                    <input
                      type="text"
                      value={task}
                      onChange={(e) => handleUpdateTask(idx, e.target.value)}
                      className="flex-1 px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg text-slate-900"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveTask(idx)}
                      disabled={editedChallenge.tasks.length <= 1}
                      className="p-1.5 text-slate-400 hover:text-rose-600 disabled:opacity-30"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>

              <div className="pt-4 border-t border-slate-200">
                <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  Targeted Competencies
                </h4>
                <div className="flex flex-wrap gap-2">
                  {editedChallenge.expected_competencies.map((comp, i) => (
                    <span
                      key={i}
                      className="text-xs px-3 py-1 rounded-full bg-slate-100 text-slate-800 border border-slate-200 font-semibold"
                    >
                      {comp}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'rubric' && (
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                    Rubric Criteria & Weight Allocations
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Ensure the sum of all weights equals 100%. Descriptors must be explicit and measurable.
                  </p>
                </div>

                <div className="flex items-center space-x-3">
                  <div
                    className={`text-xs font-bold px-3 py-1.5 rounded-lg border ${
                      totalRubricWeight === 100
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                        : 'bg-rose-50 text-rose-800 border-rose-300'
                    }`}
                  >
                    Weight Sum: {totalRubricWeight}% / 100%
                  </div>
                  <button
                    type="button"
                    onClick={handleAddCriterion}
                    className="inline-flex items-center space-x-1 text-xs px-3 py-1.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-semibold"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Criterion</span>
                  </button>
                </div>
              </div>

              <div className="space-y-4">
                {editedChallenge.rubric.map((crit, idx) => (
                  <div
                    key={crit.id}
                    className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2 flex-1 mr-3">
                        <span className="text-xs font-bold text-slate-400">#{idx + 1}</span>
                        <input
                          type="text"
                          value={crit.name}
                          onChange={(e) => handleUpdateCriterion(idx, 'name', e.target.value)}
                          className="text-xs font-bold px-2.5 py-1.5 bg-white border border-slate-300 rounded flex-1"
                        />
                      </div>

                      <div className="flex items-center space-x-2">
                        <div className="flex items-center space-x-1">
                          <span className="text-xs font-semibold text-slate-600">Weight:</span>
                          <input
                            type="number"
                            min={5}
                            max={60}
                            value={crit.weight}
                            onChange={(e) =>
                              handleUpdateCriterion(idx, 'weight', Number(e.target.value))
                            }
                            className="w-16 text-xs font-bold px-2 py-1 bg-white border border-slate-300 rounded text-center"
                          />
                          <span className="text-xs font-bold text-slate-500">%</span>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleRemoveCriterion(idx)}
                          disabled={editedChallenge.rubric.length <= 1}
                          className="p-1 text-slate-400 hover:text-rose-600 disabled:opacity-30"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <div>
                      <label className="text-[10px] font-bold text-slate-500 uppercase block mb-0.5">
                        Required Evidence
                      </label>
                      <input
                        type="text"
                        value={crit.required_evidence}
                        onChange={(e) =>
                          handleUpdateCriterion(idx, 'required_evidence', e.target.value)
                        }
                        className="w-full text-xs px-2.5 py-1 bg-white border border-slate-300 rounded"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-[11px]">
                      <div>
                        <label className="text-[10px] font-bold text-emerald-800 uppercase block mb-0.5">
                          Excellent Descriptor (≥ 85%)
                        </label>
                        <textarea
                          rows={2}
                          value={crit.levels.excellent}
                          onChange={(e) => handleUpdateLevelGuidance(idx, 'excellent', e.target.value)}
                          className="w-full text-xs p-2 bg-white border border-emerald-300 rounded text-slate-800"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-bold text-blue-800 uppercase block mb-0.5">
                          Good Descriptor (70-84%)
                        </label>
                        <textarea
                          rows={2}
                          value={crit.levels.good}
                          onChange={(e) => handleUpdateLevelGuidance(idx, 'good', e.target.value)}
                          className="w-full text-xs p-2 bg-white border border-blue-300 rounded text-slate-800"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-cyan-500/20 bg-slate-950/70 flex items-center justify-between font-mono">
          <div>
            {onDelete && (
              <button
                type="button"
                onClick={() => {
                  if (confirm('Are you sure you want to delete this challenge?')) {
                    onDelete(editedChallenge.id);
                    onClose();
                  }
                }}
                className="text-xs font-semibold text-rose-400 hover:text-rose-300 flex items-center space-x-1"
              >
                <Trash2 className="w-4 h-4" />
                <span>Delete Challenge</span>
              </button>
            )}
          </div>

          <div className="flex items-center space-x-3">
            <button
              type="button"
              onClick={handleSaveDraft}
              className="inline-flex items-center space-x-1.5 px-4 py-2 text-xs font-bold rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors"
            >
              <Save className="w-4 h-4" />
              <span>Save as Draft</span>
            </button>

            <button
              type="button"
              onClick={handlePublishNow}
              className="inline-flex items-center space-x-2 px-5 py-2.5 text-xs font-bold rounded-xl bg-gradient-to-r from-blue-600 via-cyan-500 to-indigo-600 hover:from-blue-500 hover:to-cyan-400 text-slate-950 transition-all shadow-[0_0_20px_rgba(6,182,212,0.35)]"
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-950 font-bold" />
              <span>Assign & Publish to Students</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

