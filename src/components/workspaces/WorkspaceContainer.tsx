import React, { useState, useEffect } from 'react';
import { Challenge, ChallengeAttempt, AttemptMode } from '../../types';
import { RequirementsWorkspace } from './RequirementsWorkspace';
import { AgileWorkspace } from './AgileWorkspace';
import { ProcessModelSimulatorWorkspace } from './ProcessModelSimulatorWorkspace';
import { TestingWorkspace } from './TestingWorkspace';
import { RiskWorkspace } from './RiskWorkspace';
import { ConflictWorkspace } from './ConflictWorkspace';
import { ConfigManagementWorkspace } from './ConfigManagementWorkspace';
import { SoftwareDesignWorkspace } from './SoftwareDesignWorkspace';
import { EVMWorkspace } from './EVMWorkspace';
import { DSPFilterWorkspace } from './DSPFilterWorkspace';
import { MLClassImbalanceWorkspace } from './MLClassImbalanceWorkspace';
import { DBMSConcurrencyWorkspace } from './DBMSConcurrencyWorkspace';
import { NetworkTopologyWorkspace } from './NetworkTopologyWorkspace';
import { ThermodynamicsWorkspace } from './ThermodynamicsWorkspace';
import { StructuredAssessmentWorkspace } from './StructuredAssessmentWorkspace';
import { useCourse } from '../../context/CourseContext';
import { StudentPracticeGeneratorModal } from '../challenges/StudentPracticeGeneratorModal';
import {
  Clock,
  Sparkles,
  Zap,
  BookOpen,
  Send,
  Eye,
  CheckCircle,
  HelpCircle,
  AlertCircle,
  ChevronDown,
  ChevronUp,
  FileCheck2,
} from 'lucide-react';

interface WorkspaceContainerProps {
  challenge: Challenge;
  attempt: ChallengeAttempt;
  onSubmitted: () => void;
  onSwitchChallenge?: (challengeId: string, mode: 'practice' | 'assessment') => void;
}

export const WorkspaceContainer: React.FC<WorkspaceContainerProps> = ({
  challenge,
  attempt,
  onSubmitted,
  onSwitchChallenge,
}) => {
  const { logAction, submitChallenge, activeCourse } = useCourse();

  // Workspace submission payload
  const [submissionData, setSubmissionData] = useState<any>({});
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [showConfirmModal, setShowConfirmModal] = useState<boolean>(false);
  const [showHintsModal, setShowHintsModal] = useState<boolean>(false);
  const [showRubricModal, setShowRubricModal] = useState<boolean>(false);
  const [showPracticeGenModal, setShowPracticeGenModal] = useState<boolean>(false);
  const [isScenarioCollapsed, setIsScenarioCollapsed] = useState<boolean>(false);
  const isReadOnly = attempt.status === 'submitted' || attempt.status === 'evaluated';

  // Assessment timer
  const [secondsElapsed, setSecondsElapsed] = useState<number>(attempt.time_spent_seconds || 0);

  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsElapsed((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTimer = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleAction = (actionType: string, actionData: any = {}) => {
    logAction(attempt.id, actionType, actionData);
  };

  const handleSubmit = async () => {
    try {
      setIsSubmitting(true);
      setShowConfirmModal(false);
      await submitChallenge(attempt.id, submissionData);
      onSubmitted();
    } catch (err) {
      console.error('Failed to submit challenge:', err);
      alert('Error submitting your work. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Render the matching workspace component
  const renderWorkspaceComponent = () => {
    // 0. Textbook-Grounded Multi-Format Question Paper (MCQs, Calculations, T/F, Analytical)
    if (challenge.questions && challenge.questions.length > 0) {
      return (
        <StructuredAssessmentWorkspace
          questions={challenge.questions}
          mode={attempt.mode}
          initialData={submissionData}
          onChange={setSubmissionData}
          onAction={handleAction}
          isReadOnly={isReadOnly}
        />
      );
    }

    const type = challenge.challenge_type;
    const cid = (challenge.course_id || '').toLowerCase();
    const title = (challenge.title || '').toLowerCase();

    // 1. Digital Signal Processing (ECE)
    if (
      type === 'DSP Filter' ||
      cid.includes('ec501') ||
      title.includes('dsp') ||
      title.includes('notch filter') ||
      title.includes('spectral leakage') ||
      title.includes('fft windowing')
    ) {
      return (
        <DSPFilterWorkspace
          initialData={submissionData}
          onChange={setSubmissionData}
          onAction={handleAction}
          isReadOnly={isReadOnly}
        />
      );
    }

    // 2. Machine Learning & Deep Learning (AIML)
    if (
      type === 'Machine Learning Imbalance' ||
      cid.includes('ai501') ||
      title.includes('class imbalance') ||
      title.includes('credit risk') ||
      title.includes('smote') ||
      title.includes('oncology')
    ) {
      return (
        <MLClassImbalanceWorkspace
          initialData={submissionData}
          onChange={setSubmissionData}
          onAction={handleAction}
          isReadOnly={isReadOnly}
        />
      );
    }

    // 3. Database Systems & Concurrency (CSE DBMS)
    if (
      type === 'DBMS Concurrency' ||
      cid.includes('cs502') ||
      title.includes('concurrency') ||
      title.includes('deadlock') ||
      title.includes('acid') ||
      title.includes('btree') ||
      title.includes('flash sale')
    ) {
      return (
        <DBMSConcurrencyWorkspace
          initialData={submissionData}
          onChange={setSubmissionData}
          onAction={handleAction}
          isReadOnly={isReadOnly}
        />
      );
    }

    // 4. Computer Networks & Protocols (CSE Networks)
    if (
      type === 'Network Topology' ||
      cid.includes('cs503') ||
      title.includes('multi-vlan') ||
      title.includes('subnetting') ||
      title.includes('cidr') ||
      title.includes('campus network') ||
      title.includes('firewall acl')
    ) {
      return (
        <NetworkTopologyWorkspace
          initialData={submissionData}
          onChange={setSubmissionData}
          onAction={handleAction}
          isReadOnly={isReadOnly}
        />
      );
    }

    // 5. Applied Thermodynamics & Thermal Engineering (Mechanical)
    if (
      type === 'Thermodynamics Cycle' ||
      cid.includes('me501') ||
      title.includes('rankine') ||
      title.includes('thermodynamic') ||
      title.includes('thermal power') ||
      title.includes('reheat')
    ) {
      return (
        <ThermodynamicsWorkspace
          initialData={submissionData}
          onChange={setSubmissionData}
          onAction={handleAction}
          isReadOnly={isReadOnly}
        />
      );
    }

    // 6. Software Engineering Workspaces
    if (type === 'Requirements Analysis' || challenge.id === 'ch-req-001') {
      return (
        <RequirementsWorkspace
          initialData={submissionData}
          onChange={setSubmissionData}
          onAction={handleAction}
          isReadOnly={isReadOnly}
        />
      );
    }

    if (type === 'Process Model Selection' || challenge.id === 'ch-process-002') {
      return (
        <ProcessModelSimulatorWorkspace
          initialData={submissionData}
          onChange={setSubmissionData}
          onAction={handleAction}
          isReadOnly={isReadOnly}
        />
      );
    }

    if (
      type === 'Agile Decision Making' ||
      type === 'Lean Software Development' ||
      challenge.id === 'ch-agile-002'
    ) {
      return (
        <AgileWorkspace
          initialData={submissionData}
          onChange={setSubmissionData}
          onAction={handleAction}
          isReadOnly={isReadOnly}
        />
      );
    }

    if (type === 'Software Testing' || challenge.id === 'ch-test-003') {
      return (
        <TestingWorkspace
          initialData={submissionData}
          onChange={setSubmissionData}
          onAction={handleAction}
          isReadOnly={isReadOnly}
        />
      );
    }

    if (type === 'Risk Management' || challenge.id === 'ch-risk-004') {
      return (
        <RiskWorkspace
          initialData={submissionData}
          onChange={setSubmissionData}
          onAction={handleAction}
          isReadOnly={isReadOnly}
        />
      );
    }

    if (type === 'Conflict Management') {
      return (
        <ConflictWorkspace
          initialData={submissionData}
          onChange={setSubmissionData}
          onAction={handleAction}
          isReadOnly={isReadOnly}
        />
      );
    }

    if (type === 'Configuration Management') {
      return (
        <ConfigManagementWorkspace
          initialData={submissionData}
          onChange={setSubmissionData}
          onAction={handleAction}
          isReadOnly={isReadOnly}
        />
      );
    }

    if (type === 'Software Design' || type === 'UML and Design Patterns' || challenge.id === 'ch-uml-004') {
      return (
        <SoftwareDesignWorkspace
          initialData={submissionData}
          onChange={setSubmissionData}
          onAction={handleAction}
          isReadOnly={isReadOnly}
        />
      );
    }

    if (type === 'Earned Value Management' || challenge.id === 'ch-evm-005') {
      return (
        <EVMWorkspace
          initialData={submissionData}
          onChange={setSubmissionData}
          onAction={handleAction}
          isReadOnly={isReadOnly}
        />
      );
    }

    // Default fallback
    return (
      <RequirementsWorkspace
        initialData={submissionData}
        onChange={setSubmissionData}
        onAction={handleAction}
        isReadOnly={isReadOnly}
      />
    );
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-16">
      {/* Top Status & Controls Header - Futuristic Cyber Deck */}
      <div className="bg-slate-900/90 rounded-2xl border border-slate-800 p-5 shadow-lg backdrop-blur-xl relative overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-cyan-500/50 to-transparent"></div>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className="text-xs font-mono font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-cyan-950/80 text-cyan-300 border border-cyan-500/40 shadow-[0_0_10px_rgba(6,182,212,0.2)]">
                {activeCourse?.course_code || challenge.course_id || 'P22CS501'} • {challenge.co_id}
              </span>
              <span className="text-xs font-mono font-semibold px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
                {challenge.difficulty}
              </span>
              <span className="text-xs font-mono font-semibold px-2.5 py-0.5 rounded-full bg-purple-950/80 text-purple-300 border border-purple-500/40">
                {challenge.challenge_type}
              </span>

              {/* Mode Badge */}
              {attempt.mode === 'practice' ? (
                <span className="inline-flex items-center space-x-1.5 text-xs font-mono font-bold px-3 py-0.5 rounded-full bg-emerald-950/80 text-emerald-300 border border-emerald-500/40 shadow-[0_0_10px_rgba(16,185,129,0.2)]">
                  <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                  <span>PRACTICE MODE // HINTS ACTIVE</span>
                </span>
              ) : (
                <span className="inline-flex items-center space-x-1.5 text-xs font-mono font-bold px-3 py-0.5 rounded-full bg-rose-950/80 text-rose-300 border border-rose-500/40 shadow-[0_0_10px_rgba(244,63,94,0.2)]">
                  <Clock className="w-3.5 h-3.5 text-rose-400 animate-pulse" />
                  <span>FORMAL ASSESSMENT MODE</span>
                </span>
              )}
            </div>

            <h1 className="text-xl md:text-2xl font-black text-white tracking-tight">
              {challenge.title}
            </h1>
          </div>

          {/* Right Header Buttons */}
          <div className="flex items-center space-x-3">
            {/* Timer */}
            <div className="flex items-center space-x-2 px-3.5 py-2 bg-slate-950/80 border border-cyan-500/30 rounded-xl text-cyan-300 font-mono text-sm font-bold shadow-[inset_0_0_10px_rgba(6,182,212,0.1)]">
              <Clock className="w-4 h-4 text-cyan-400 animate-pulse" />
              <span>{formatTimer(secondsElapsed)}</span>
            </div>

            {/* Rubric View Button */}
            <button
              type="button"
              onClick={() => setShowRubricModal(true)}
              className="inline-flex items-center space-x-1.5 px-3 py-2 text-xs font-mono font-semibold rounded-xl bg-slate-800/80 hover:bg-slate-750 text-slate-300 hover:text-white transition-colors border border-slate-700"
            >
              <FileCheck2 className="w-4 h-4 text-indigo-400" />
              <span>RUBRIC ({challenge.rubric.length})</span>
            </button>

            {/* Practice Hints Button (Only in Practice Mode) */}
            {attempt.mode === 'practice' && (
              <>
                <button
                  type="button"
                  onClick={() => setShowPracticeGenModal(true)}
                  className="inline-flex items-center space-x-1.5 px-3.5 py-2 text-xs font-mono font-bold rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white transition-all shadow-[0_0_15px_rgba(16,185,129,0.3)] hover:shadow-[0_0_20px_rgba(16,185,129,0.4)]"
                  title="Generate a brand new challenge to practice"
                >
                  <Sparkles className="w-3.5 h-3.5 text-emerald-200" />
                  <span>SYNTHESIZE NEW</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setShowHintsModal(true);
                    handleAction('Opened Practice Hints Drawer');
                  }}
                  className="inline-flex items-center space-x-1.5 px-3 py-2 text-xs font-mono font-semibold rounded-xl bg-amber-950/60 hover:bg-amber-900/80 text-amber-300 transition-colors border border-amber-500/40 shadow-[0_0_10px_rgba(245,158,11,0.2)]"
                >
                  <HelpCircle className="w-4 h-4 text-amber-400" />
                  <span>HINTS ({challenge.hints?.length || 2})</span>
                </button>
              </>
            )}

            {/* Submit Button */}
            <button
              type="button"
              onClick={() => setShowConfirmModal(true)}
              disabled={isSubmitting}
              className="inline-flex items-center space-x-2 px-4.5 py-2 text-xs font-mono font-bold rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white transition-all shadow-[0_0_20px_rgba(6,182,212,0.4)] hover:shadow-[0_0_25px_rgba(6,182,212,0.6)] disabled:opacity-50 border border-cyan-300/30"
            >
              <Send className="w-4 h-4" />
              <span>{isSubmitting ? 'EVALUATING...' : 'SUBMIT ASSESSMENT'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Scenario Brief Card (Collapsible) */}
      <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-indigo-950 text-white rounded-2xl p-6 shadow-lg border border-cyan-500/30 relative overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-cyan-400/50 to-transparent"></div>
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center space-x-2">
            <BookOpen className="w-5 h-5 text-cyan-400" />
            <h2 className="text-base font-bold text-white tracking-wide uppercase text-xs">
              Curriculum-Grounded Practical Scenario Brief
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setIsScenarioCollapsed(!isScenarioCollapsed)}
            className="text-xs text-slate-400 hover:text-white flex items-center space-x-1 transition-colors"
          >
            <span>{isScenarioCollapsed ? 'Expand Brief' : 'Collapse Brief'}</span>
            {isScenarioCollapsed ? (
              <ChevronDown className="w-4 h-4" />
            ) : (
              <ChevronUp className="w-4 h-4" />
            )}
          </button>
        </div>

        {!isScenarioCollapsed && (
          <div className="space-y-4 pt-1 text-slate-200 text-sm leading-relaxed">
            <p className="font-medium text-slate-100">{challenge.scenario}</p>

            <div className="p-3.5 bg-white/10 backdrop-blur-sm rounded-xl border border-white/10">
              <h4 className="text-xs font-bold text-cyan-300 uppercase tracking-wider mb-1">
                Your Engineering Mission
              </h4>
              <p className="text-xs text-slate-200">{challenge.problem_statement}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              <div>
                <h5 className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">
                  Mandatory Student Tasks:
                </h5>
                <ul className="space-y-1.5 text-xs text-slate-300">
                  {challenge.tasks.map((task, i) => (
                    <li key={i} className="flex items-start space-x-2">
                      <span className="font-bold text-cyan-400 mt-0.5">•</span>
                      <span>{task}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h5 className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">
                  Expected Competencies Tested:
                </h5>
                <div className="flex flex-wrap gap-1.5">
                  {challenge.expected_competencies.map((comp, i) => (
                    <span
                      key={i}
                      className="text-[11px] px-2.5 py-1 rounded-lg bg-slate-800/80 text-cyan-200 border border-slate-700 font-medium"
                    >
                      {comp}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Main Interactive Practical Workspace */}
      <div className="transition-all">{renderWorkspaceComponent()}</div>

      {/* Bottom Floating Submit Bar */}
      <div className="sticky bottom-4 z-20 bg-white/95 backdrop-blur-md border border-slate-300/80 rounded-2xl p-4 shadow-xl flex items-center justify-between">
        <div className="flex items-center space-x-3 text-xs text-slate-600">
          <div className="flex items-center space-x-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
            <span className="font-semibold text-slate-800">Process Evidence Active:</span>
          </div>
          <span>Student actions & decisions are being timestamped for multi-layer evaluation.</span>
        </div>

        <button
          type="button"
          onClick={() => setShowConfirmModal(true)}
          disabled={isSubmitting}
          className="inline-flex items-center space-x-2 px-6 py-2.5 text-sm font-bold rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white transition-all shadow-md hover:shadow-lg disabled:opacity-50"
        >
          <CheckCircle className="w-4 h-4" />
          <span>{isSubmitting ? 'Evaluating...' : 'Complete & Submit Challenge'}</span>
        </button>
      </div>

      {/* Confirmation Modal */}
      {showConfirmModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-md w-full p-6 text-center">
            <div className="w-12 h-12 rounded-full bg-blue-100 text-blue-600 mx-auto flex items-center justify-center mb-4">
              <Send className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-2">
              Ready to submit your assessment?
            </h3>
            <p className="text-xs text-slate-600 mb-6 leading-relaxed">
              Your solution and complete process evidence timeline will be submitted to the SkillScore
              Multi-Layer Evaluation Engine (Deterministic checks + Rubric scoring + AI evaluation).
            </p>

            <div className="flex items-center space-x-3">
              <button
                type="button"
                onClick={() => setShowConfirmModal(false)}
                className="flex-1 px-4 py-2.5 text-xs font-semibold rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
              >
                Keep Editing
              </button>
              <button
                type="button"
                onClick={handleSubmit}
                disabled={isSubmitting}
                className="flex-1 px-4 py-2.5 text-xs font-bold rounded-xl bg-blue-600 hover:bg-blue-700 text-white transition-colors shadow-md"
              >
                {isSubmitting ? 'Evaluating...' : 'Confirm Submission'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Rubric Inspection Modal */}
      {showRubricModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-2xl w-full p-6 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 mb-4">
              <div className="flex items-center space-x-2">
                <FileCheck2 className="w-5 h-5 text-indigo-600" />
                <h3 className="text-base font-bold text-slate-900">
                  Evaluation Rubric & Weight Breakdown
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowRubricModal(false)}
                className="text-xs px-2.5 py-1 text-slate-500 hover:text-slate-800 rounded bg-slate-100"
              >
                Close
              </button>
            </div>

            <div className="space-y-4">
              {challenge.rubric.map((crit) => (
                <div key={crit.id} className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="flex items-center justify-between mb-1">
                    <h4 className="text-sm font-bold text-slate-900">{crit.name}</h4>
                    <span className="text-xs font-bold px-2 py-0.5 rounded bg-blue-100 text-blue-800">
                      Weight: {crit.weight}%
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 mb-2">{crit.description}</p>
                  <div className="p-2.5 bg-white rounded-lg border border-slate-200 text-[11px] text-slate-700 mb-2">
                    <span className="font-semibold text-slate-900">Required Evidence: </span>
                    {crit.required_evidence}
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-[10px]">
                    <div className="p-2 bg-emerald-50 rounded border border-emerald-200">
                      <span className="font-bold text-emerald-800 block">Excellent:</span>
                      <span className="text-emerald-700">{crit.levels.excellent}</span>
                    </div>
                    <div className="p-2 bg-blue-50 rounded border border-blue-200">
                      <span className="font-bold text-blue-800 block">Good:</span>
                      <span className="text-blue-700">{crit.levels.good}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Practice Hints Modal */}
      {showHintsModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-lg w-full p-6">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 mb-4">
              <div className="flex items-center space-x-2 text-amber-600">
                <HelpCircle className="w-5 h-5" />
                <h3 className="text-base font-bold text-slate-900">
                  Formative Practice Hints & Resources
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowHintsModal(false)}
                className="text-xs px-2.5 py-1 text-slate-500 hover:text-slate-800 rounded bg-slate-100"
              >
                Close
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  Conceptual Guidance:
                </h4>
                <ul className="space-y-2 text-xs text-slate-700">
                  {(challenge.hints || [
                    'Review Sommerville textbook principles on this topic.',
                    'Quantify non-functional criteria using measurable metrics.',
                  ]).map((hint, i) => (
                    <li key={i} className="flex items-start space-x-2 p-2.5 bg-amber-50 rounded-lg border border-amber-200">
                      <span className="font-bold text-amber-700">💡</span>
                      <span>{hint}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {challenge.learning_resources && challenge.learning_resources.length > 0 && (
                <div>
                  <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                    Curriculum References:
                  </h4>
                  <div className="space-y-1.5">
                    {challenge.learning_resources.map((res, i) => (
                      <div key={i} className="p-2 bg-slate-50 rounded border border-slate-200 text-xs flex justify-between">
                        <span className="font-semibold text-slate-800">{res.title}</span>
                        <span className="text-slate-500 font-mono text-[11px]">{res.url_or_ref}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
      {/* Student Practice Challenge Generator Modal */}
      <StudentPracticeGeneratorModal
        isOpen={showPracticeGenModal}
        onClose={() => setShowPracticeGenModal(false)}
        onChallengeGenerated={(newChallenge) => {
          setShowPracticeGenModal(false);
          if (onSwitchChallenge) {
            onSwitchChallenge(newChallenge.id, 'practice');
          }
        }}
        initialUnitId={challenge.unit_id}
        initialTopicId={challenge.topic_id}
      />
    </div>
  );
};

