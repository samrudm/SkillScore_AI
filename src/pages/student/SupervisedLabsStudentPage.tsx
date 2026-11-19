import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useCourse } from '../../context/CourseContext';
import { Challenge, ChallengeAttempt, SupervisedLab, SupervisedLabSubmission } from '../../types';
import { runMultiLayerEvaluation } from '../../lib/evaluationEngine';
import { StructuredAssessmentWorkspace } from '../../components/workspaces/StructuredAssessmentWorkspace';
import { formatSemesterLabel } from '../../lib/semesterUtils';
import {
  Shield,
  Lock,
  Clock,
  KeyRound,
  AlertTriangle,
  CheckCircle2,
  Maximize2,
  Ban,
  ShieldAlert,
  Send,
  X,
  BookOpen,
  Award,
  ArrowLeft,
} from 'lucide-react';

export const SupervisedLabsStudentPage: React.FC = () => {
  const { user } = useAuth();
  const { supervisedLabs, supervisedSubmissions, submitSupervisedLab } = useCourse();

  // Lobby / PIN Gate state
  const [pinModalLab, setPinModalLab] = useState<SupervisedLab | null>(null);
  const [enteredPin, setEnteredPin] = useState<string>('');
  const [pinError, setPinError] = useState<string | null>(null);

  // Active Controlled Exam Environment state
  const [activeLab, setActiveLab] = useState<SupervisedLab | null>(null);
  const [submissionData, setSubmissionData] = useState<any>({ answers: {} });
  const [remainingSeconds, setRemainingSeconds] = useState<number>(0);
  const [tabSwitchViolations, setTabSwitchViolations] = useState<number>(0);
  const [copyPasteAttempts, setCopyPasteAttempts] = useState<number>(0);
  const [fullscreenExits, setFullscreenExits] = useState<number>(0);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [proctorAlert, setProctorAlert] = useState<string | null>(null);
  const [completedSubmission, setCompletedSubmission] = useState<SupervisedLabSubmission | null>(null);

  // Refs for stable event listener reads & preventing duplicate auto-submit
  const submissionDataRef = useRef<any>({ answers: {} });
  const tabViolationsRef = useRef<number>(0);
  const copyPasteRef = useRef<number>(0);
  const fullscreenExitsRef = useRef<number>(0);
  const startedAtRef = useRef<number>(Date.now());
  const isSubmittingRef = useRef<boolean>(false);

  useEffect(() => {
    submissionDataRef.current = submissionData;
  }, [submissionData]);

  const showTempAlert = useCallback((msg: string) => {
    setProctorAlert(msg);
    setTimeout(() => {
      setProctorAlert((curr) => (curr === msg ? null : curr));
    }, 5000);
  }, []);

  const finalizeAndSubmit = useCallback(
    (autoReason?: string) => {
      if (!activeLab || !user || isSubmittingRef.current) return;
      isSubmittingRef.current = true;

      // Exit browser fullscreen cleanly
      if (document.fullscreenElement && document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      }

      const elapsedSeconds = Math.max(1, Math.round((Date.now() - startedAtRef.current) / 1000));

      // Build virtual Challenge + Attempt to reuse the exact multi-format deterministic evaluator
      const virtualChallenge: Challenge = {
        id: activeLab.id,
        course_id: activeLab.course_id,
        unit_id: activeLab.unit_id || 'unit-1',
        topic_id: 'topic-1',
        co_id: 'CO1',
        title: activeLab.title,
        scenario: activeLab.description,
        problem_statement: activeLab.description,
        learning_objective: `Complete supervised lab test for ${activeLab.course_code}`,
        difficulty: activeLab.difficulty,
        challenge_type: 'Software Design',
        question_format: activeLab.question_format,
        questions: activeLab.questions,
        tasks: [],
        expected_competencies: [`${activeLab.course_code} Supervised Lab Competency`],
        evidence_requirements: [],
        rubric: [],
        status: 'published',
        created_at: activeLab.created_at,
      };

      const virtualAttempt: ChallengeAttempt = {
        id: `sup-att-${Date.now()}`,
        challenge_id: activeLab.id,
        student_id: user.id,
        student_name: user.full_name,
        student_email: user.email,
        mode: 'assessment',
        status: 'submitted',
        started_at: new Date(startedAtRef.current).toISOString(),
        submitted_at: new Date().toISOString(),
        time_spent_seconds: elapsedSeconds,
      };

      const evaluation = runMultiLayerEvaluation({
        attempt: virtualAttempt,
        challenge: virtualChallenge,
        submissionData: submissionDataRef.current,
        actionCount: Object.keys(submissionDataRef.current?.answers || {}).length,
      });

      const totalMarks = activeLab.questions.reduce((sum, q) => sum + q.marks, 0) || activeLab.questions.length;
      const earnedMarks =
        Math.round(
          evaluation.criterion_scores.reduce((sum, c) => sum + (c.weighted_score || 0), 0) * 10
        ) / 10;

      const tabCount = tabViolationsRef.current;
      const copyCount = copyPasteRef.current;
      const fsExits = fullscreenExitsRef.current;

      const integrityStatus: SupervisedLabSubmission['integrity_status'] =
        autoReason && autoReason.toLowerCase().includes('violation')
          ? 'Auto-Terminated (Violation)'
          : tabCount > 0 || copyCount > 0 || fsExits > 0
          ? 'Flagged Warnings'
          : 'Verified Clean';

      const submission: SupervisedLabSubmission = {
        id: `supsub-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        lab_id: activeLab.id,
        lab_title: activeLab.title,
        course_id: activeLab.course_id,
        student_id: user.id,
        student_name: user.full_name,
        student_email: user.email,
        answers: submissionDataRef.current?.answers || {},
        score: evaluation.final_score,
        earned_marks: earnedMarks,
        total_marks: totalMarks,
        tab_switch_violations: tabCount,
        copy_paste_attempts: copyCount,
        fullscreen_exits: fsExits,
        auto_submitted_reason: autoReason,
        integrity_status: integrityStatus,
        time_spent_seconds: elapsedSeconds,
        evaluation,
        submitted_at: new Date().toISOString(),
      };

      submitSupervisedLab(submission);
      setActiveLab(null);
      setCompletedSubmission(submission);
    },
    [activeLab, user, submitSupervisedLab]
  );

  // Countdown timer while controlled exam is active
  useEffect(() => {
    if (!activeLab) return;
    const timer = setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          finalizeAndSubmit('Time limit expired (Auto-Submitted)');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [activeLab, finalizeAndSubmit]);

  // Controlled Environment Proctoring Listeners (Tab Switch, Fullscreen, Copy/Paste/Right-Click)
  useEffect(() => {
    if (!activeLab) return;

    const handleVisibilityChange = () => {
      if (document.hidden) {
        const nextCount = tabViolationsRef.current + 1;
        tabViolationsRef.current = nextCount;
        setTabSwitchViolations(nextCount);
        if (nextCount >= activeLab.max_tab_switches) {
          finalizeAndSubmit(
            `Exceeded maximum allowed tab switches (${nextCount}/${activeLab.max_tab_switches} Violation)`
          );
        } else {
          showTempAlert(
            `PROCTOR WARNING: Tab switch detected! Strike ${nextCount} of ${activeLab.max_tab_switches}. Reaching ${activeLab.max_tab_switches} strikes auto-submits your lab.`
          );
        }
      }
    };

    const handleFullscreenChange = () => {
      const nowFull = Boolean(document.fullscreenElement);
      setIsFullscreen(nowFull);
      if (!nowFull && activeLab.require_fullscreen && !isSubmittingRef.current) {
        const nextExits = fullscreenExitsRef.current + 1;
        fullscreenExitsRef.current = nextExits;
        setFullscreenExits(nextExits);
        showTempAlert(
          'PROCTOR WARNING: Fullscreen mode exited! Please re-enter fullscreen immediately to maintain exam integrity.'
        );
      }
    };

    const blockClipboardEvent = (e: Event) => {
      if (!activeLab.block_copy_paste) return;
      e.preventDefault();
      const nextCount = copyPasteRef.current + 1;
      copyPasteRef.current = nextCount;
      setCopyPasteAttempts(nextCount);
      showTempAlert('CONTROLLED ENVIRONMENT: Copy, Paste, and Right-Click are disabled during Supervised Labs.');
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    if (activeLab.block_copy_paste) {
      document.addEventListener('copy', blockClipboardEvent);
      document.addEventListener('cut', blockClipboardEvent);
      document.addEventListener('paste', blockClipboardEvent);
      document.addEventListener('contextmenu', blockClipboardEvent);
    }

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      document.removeEventListener('copy', blockClipboardEvent);
      document.removeEventListener('cut', blockClipboardEvent);
      document.removeEventListener('paste', blockClipboardEvent);
      document.removeEventListener('contextmenu', blockClipboardEvent);
    };
  }, [activeLab, finalizeAndSubmit, showTempAlert]);

  const handleStartControlledLab = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pinModalLab) return;

    if (enteredPin.trim().toUpperCase() !== pinModalLab.access_code.trim().toUpperCase()) {
      setPinError('Invalid Proctor Access PIN. Please verify the PIN shared by your faculty.');
      return;
    }

    // Reset all proctoring telemetry & enter lockdown mode
    isSubmittingRef.current = false;
    tabViolationsRef.current = 0;
    copyPasteRef.current = 0;
    fullscreenExitsRef.current = 0;
    startedAtRef.current = Date.now();
    submissionDataRef.current = { answers: {} };

    setTabSwitchViolations(0);
    setCopyPasteAttempts(0);
    setFullscreenExits(0);
    setSubmissionData({ answers: {} });
    setRemainingSeconds((pinModalLab.duration_minutes || 30) * 60);
    setProctorAlert(null);
    setCompletedSubmission(null);
    setPinError(null);

    const labToLaunch = pinModalLab;
    setPinModalLab(null);
    setEnteredPin('');
    setActiveLab(labToLaunch);

    if (labToLaunch.require_fullscreen && document.documentElement.requestFullscreen) {
      document.documentElement
        .requestFullscreen()
        .then(() => setIsFullscreen(true))
        .catch(() => setIsFullscreen(false));
    }
  };

  const requestFullscreenNow = () => {
    if (document.documentElement.requestFullscreen) {
      document.documentElement
        .requestFullscreen()
        .then(() => setIsFullscreen(true))
        .catch(() => {});
    }
  };

  const formatCountdown = (totalSec: number) => {
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // =========================================================================
  // VIEW 1: ACTIVE CONTROLLED LOCKDOWN EXAM ENVIRONMENT
  // =========================================================================
  if (activeLab) {
    const isTimeCritical = remainingSeconds <= 300;
    return (
      <div
        className={`fixed inset-0 z-50 bg-[#020617] text-slate-100 flex flex-col overflow-hidden ${
          activeLab.block_copy_paste ? 'select-none' : ''
        }`}
      >
        {/* Top Lockdown Proctoring Bar */}
        <header className="bg-slate-950 border-b border-rose-500/40 px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3 shadow-[0_4px_25px_rgba(244,63,94,0.2)]">
          <div className="flex items-center space-x-3">
            <div className="p-2 rounded-xl bg-rose-500/20 border border-rose-500/40 text-rose-400">
              <Shield className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center space-x-2 font-mono text-[10px] font-bold uppercase tracking-wider text-rose-400">
                <span>● CONTROLLED SUPERVISED LAB ACTIVE</span>
                <span>•</span>
                <span className="text-cyan-300">{activeLab.course_code}</span>
              </div>
              <h2 className="text-sm sm:text-base font-black text-white">{activeLab.title}</h2>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 font-mono text-xs">
            {/* Tab-Switch Strike Counter */}
            <div
              className={`px-3 py-1.5 rounded-xl border font-bold flex items-center space-x-1.5 ${
                tabSwitchViolations > 0
                  ? 'bg-rose-950/80 border-rose-500 text-rose-300'
                  : 'bg-slate-900 border-slate-700 text-emerald-300'
              }`}
            >
              <ShieldAlert className="w-3.5 h-3.5" />
              <span>
                Strikes: {tabSwitchViolations}/{activeLab.max_tab_switches}
              </span>
            </div>

            {/* Countdown Timer */}
            <div
              className={`px-3.5 py-1.5 rounded-xl border font-black flex items-center space-x-1.5 ${
                isTimeCritical
                  ? 'bg-rose-950 border-rose-500 text-rose-300 animate-pulse'
                  : 'bg-slate-900 border-amber-500/40 text-amber-300'
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              <span>{formatCountdown(remainingSeconds)}</span>
            </div>

            {/* Re-enter Fullscreen if exited */}
            {activeLab.require_fullscreen && !isFullscreen && (
              <button
                type="button"
                onClick={requestFullscreenNow}
                className="px-3 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold inline-flex items-center space-x-1"
              >
                <Maximize2 className="w-3.5 h-3.5" />
                <span>FULLSCREEN</span>
              </button>
            )}

            {/* Final Submit Button */}
            <button
              type="button"
              onClick={() => {
                if (confirm('Submit your Supervised Lab test now? You cannot re-enter after submission.')) {
                  finalizeAndSubmit();
                }
              }}
              className="px-4 py-1.5 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-slate-950 font-black inline-flex items-center space-x-1.5 shadow-[0_0_15px_rgba(16,185,129,0.4)]"
            >
              <Send className="w-3.5 h-3.5" />
              <span>SUBMIT LAB</span>
            </button>
          </div>
        </header>

        {/* Live Proctor Warning Toast */}
        {proctorAlert && (
          <div className="bg-rose-950 border-b border-rose-500 px-6 py-2.5 text-xs font-mono font-bold text-rose-200 flex items-center justify-center space-x-2">
            <AlertTriangle className="w-4 h-4 text-rose-400 flex-shrink-0" />
            <span>{proctorAlert}</span>
          </div>
        )}

        {/* Main Exam Paper Scroll Area */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-8">
          <div className="max-w-4xl mx-auto space-y-6 pb-16">
            <StructuredAssessmentWorkspace
              questions={activeLab.questions}
              mode="assessment"
              initialData={submissionData}
              onChange={setSubmissionData}
              onAction={() => {}}
              isReadOnly={false}
            />
          </div>
        </main>
      </div>
    );
  }

  // =========================================================================
  // VIEW 2: INSTANT SUPERVISED LAB COMPLETION & INTEGRITY CERTIFICATE
  // =========================================================================
  if (completedSubmission) {
    return (
      <div className="max-w-3xl mx-auto py-8 space-y-6 font-mono">
        <div className="bg-slate-900/90 border border-cyan-500/40 rounded-3xl p-6 sm:p-8 space-y-6 shadow-[0_0_40px_rgba(6,182,212,0.18)]">
          <div className="flex items-center justify-between border-b border-slate-800 pb-4">
            <div className="flex items-center space-x-3">
              <div className="p-3 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-400">
                <Award className="w-6 h-6" />
              </div>
              <div>
                <div className="text-[10px] font-bold uppercase tracking-widest text-emerald-400">
                  SUPERVISED LAB EVALUATION COMPLETE
                </div>
                <h2 className="text-xl font-black text-white">{completedSubmission.lab_title}</h2>
              </div>
            </div>
            <span
              className={`px-3 py-1 rounded-full text-xs font-bold border ${
                completedSubmission.integrity_status === 'Verified Clean'
                  ? 'bg-emerald-950 text-emerald-300 border-emerald-500/40'
                  : completedSubmission.integrity_status === 'Flagged Warnings'
                  ? 'bg-amber-950 text-amber-300 border-amber-500/40'
                  : 'bg-rose-950 text-rose-300 border-rose-500/40'
              }`}
            >
              {completedSubmission.integrity_status}
            </span>
          </div>

          {completedSubmission.auto_submitted_reason && (
            <div className="p-3.5 rounded-xl bg-rose-950/50 border border-rose-500/40 text-xs text-rose-200 flex items-center space-x-2">
              <AlertTriangle className="w-4 h-4 text-rose-400 flex-shrink-0" />
              <span>
                <strong>Auto-Submit Notice:</strong> {completedSubmission.auto_submitted_reason}
              </span>
            </div>
          )}

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 text-center">
              <div className="text-[10px] text-slate-400 uppercase">Marks Scored</div>
              <div className="text-2xl font-black text-cyan-400 mt-1">
                {completedSubmission.earned_marks}/{completedSubmission.total_marks}
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 text-center">
              <div className="text-[10px] text-slate-400 uppercase">Percentage</div>
              <div className="text-2xl font-black text-emerald-400 mt-1">
                {completedSubmission.score}%
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 text-center">
              <div className="text-[10px] text-slate-400 uppercase">Tab Switches</div>
              <div className="text-2xl font-black text-white mt-1">
                {completedSubmission.tab_switch_violations}
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 text-center">
              <div className="text-[10px] text-slate-400 uppercase">Copy/Paste Blocks</div>
              <div className="text-2xl font-black text-white mt-1">
                {completedSubmission.copy_paste_attempts}
              </div>
            </div>
          </div>

          {completedSubmission.evaluation && (
            <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 text-xs text-slate-300 font-sans leading-relaxed">
              <strong className="font-mono text-cyan-400 block mb-1 uppercase">Summary Feedback:</strong>
              {completedSubmission.evaluation.ai_feedback}
            </div>
          )}

          <button
            type="button"
            onClick={() => setCompletedSubmission(null)}
            className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black text-xs"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>BACK TO SUPERVISED LABS</span>
          </button>
        </div>
      </div>
    );
  }

  // =========================================================================
  // VIEW 3: STUDENT SUPERVISED LABS LOBBY
  // =========================================================================
  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12 font-mono">
      {/* Header */}
      <div className="relative rounded-3xl p-6 sm:p-8 overflow-hidden bg-gradient-to-r from-slate-950 via-rose-950/35 to-slate-900 border border-rose-500/30 shadow-[0_0_40px_rgba(244,63,94,0.12)]">
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-rose-400 to-transparent"></div>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2 text-xs font-bold uppercase tracking-widest text-rose-400 mb-2">
              <Shield className="w-4 h-4 text-rose-400 animate-pulse" />
              <span>PROCTORED EXAM ENVIRONMENT // SUPERVISED LABS</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              Faculty-Assigned Supervised Labs
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 mt-2 max-w-2xl leading-relaxed font-sans">
              Controlled examination environment assigned by your{' '}
              <strong className="text-cyan-300 font-mono">{user?.department}</strong> faculty for{' '}
              <strong className="text-cyan-300 font-mono">{formatSemesterLabel(user?.semester)}</strong>. Enter the Proctor Access PIN provided by your instructor to begin under lockdown monitoring.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-950/80 border border-rose-500/30 text-[11px] space-y-1.5 text-slate-300">
            <div className="font-bold text-rose-400 uppercase tracking-wider">CONTROLLED RULES:</div>
            <div className="flex items-center space-x-2">
              <Maximize2 className="w-3.5 h-3.5 text-purple-400" />
              <span>Fullscreen Lockdown Monitored</span>
            </div>
            <div className="flex items-center space-x-2">
              <ShieldAlert className="w-3.5 h-3.5 text-rose-400" />
              <span>Tab Switches Counted & Auto-Terminated</span>
            </div>
            <div className="flex items-center space-x-2">
              <Ban className="w-3.5 h-3.5 text-amber-400" />
              <span>Copy / Paste / Right-Click Disabled</span>
            </div>
          </div>
        </div>
      </div>

      {/* Labs List */}
      {supervisedLabs.length === 0 ? (
        <div className="bg-slate-900/80 rounded-2xl border border-slate-800 p-12 text-center space-y-3">
          <Lock className="w-10 h-10 text-slate-600 mx-auto" />
          <h3 className="text-base font-bold text-white">No Active Supervised Labs Assigned</h3>
          <p className="text-xs text-slate-400 max-w-md mx-auto font-sans">
            When your faculty schedules and launches a Supervised Lab for {user?.department} ({formatSemesterLabel(user?.semester)}), it will appear here immediately.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {supervisedLabs.map((lab) => {
            const existingSub = supervisedSubmissions.find((s) => s.lab_id === lab.id);
            return (
              <div
                key={lab.id}
                className="bg-slate-900/85 rounded-2xl border border-slate-800 hover:border-rose-500/40 p-6 flex flex-col justify-between space-y-4 shadow-lg transition-all"
              >
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center space-x-2">
                      <span className="px-2 py-0.5 rounded bg-cyan-950/80 border border-cyan-500/40 text-cyan-300 text-[10px] font-bold">
                        {lab.course_code}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 text-[10px] font-bold">
                        {lab.difficulty}
                      </span>
                    </div>

                    {existingSub ? (
                      <span className="px-2.5 py-0.5 rounded-full bg-emerald-950/80 border border-emerald-500/40 text-emerald-300 text-[10px] font-bold inline-flex items-center space-x-1">
                        <CheckCircle2 className="w-3 h-3" />
                        <span>
                          COMPLETED • {existingSub.earned_marks}/{existingSub.total_marks} ({existingSub.score}%)
                        </span>
                      </span>
                    ) : (
                      <span className="px-2.5 py-0.5 rounded-full bg-rose-950/80 border border-rose-500/40 text-rose-300 text-[10px] font-bold">
                        ● PIN REQUIRED
                      </span>
                    )}
                  </div>

                  <div>
                    <h3 className="text-base font-black text-white">{lab.title}</h3>
                    <p className="text-xs text-slate-400 font-sans mt-1 leading-relaxed">
                      {lab.description}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2 text-[10px]">
                    <span className="px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-800 text-cyan-300 inline-flex items-center space-x-1">
                      <BookOpen className="w-3 h-3" />
                      <span>{lab.questions.length} Qs • {lab.questions.length} Marks (1 Mark/Q)</span>
                    </span>
                    <span className="px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-800 text-amber-300 inline-flex items-center space-x-1">
                      <Clock className="w-3 h-3" />
                      <span>{lab.duration_minutes} mins</span>
                    </span>
                    <span className="px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-800 text-rose-300 inline-flex items-center space-x-1">
                      <ShieldAlert className="w-3 h-3" />
                      <span>Max {lab.max_tab_switches} Tab Switches</span>
                    </span>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-800 flex items-center justify-between">
                  <div className="text-[10px] text-slate-400">
                    Assigned by <strong className="text-slate-200">{lab.assigned_by}</strong>
                    {lab.due_date && ` • Due ${new Date(lab.due_date).toLocaleDateString()}`}
                  </div>

                  {existingSub ? (
                    <button
                      type="button"
                      onClick={() => setCompletedSubmission(existingSub)}
                      className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-cyan-300 text-xs font-bold"
                    >
                      VIEW RESULT
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setPinModalLab(lab);
                        setEnteredPin('');
                        setPinError(null);
                      }}
                      className="px-4 py-2 rounded-xl bg-gradient-to-r from-rose-500 via-orange-500 to-amber-500 hover:from-rose-400 hover:to-amber-400 text-slate-950 font-black text-xs inline-flex items-center space-x-1.5 shadow-[0_0_15px_rgba(244,63,94,0.3)]"
                    >
                      <KeyRound className="w-3.5 h-3.5" />
                      <span>ENTER CONTROLLED LAB</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Proctor Access PIN Verification Modal */}
      {pinModalLab && (
        <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-rose-500/40 rounded-3xl max-w-md w-full p-6 space-y-5 shadow-[0_0_50px_rgba(244,63,94,0.25)]">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center space-x-2.5">
                <KeyRound className="w-5 h-5 text-amber-400" />
                <h3 className="text-base font-black text-white">PROCTOR ACCESS VERIFICATION</h3>
              </div>
              <button
                type="button"
                onClick={() => setPinModalLab(null)}
                className="p-1 text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2 text-xs text-slate-300 font-sans">
              <p className="font-bold text-white font-mono">{pinModalLab.title}</p>
              <ul className="space-y-1 text-[11px] font-mono text-slate-400 bg-slate-950 p-3 rounded-xl border border-slate-800">
                <li>▸ Strict Duration: <strong className="text-amber-300">{pinModalLab.duration_minutes} minutes</strong></li>
                <li>▸ Questions: <strong className="text-cyan-300">{pinModalLab.questions.length} ({pinModalLab.questions.length} Marks)</strong></li>
                <li>▸ Tab-Switch Limit: <strong className="text-rose-300">{pinModalLab.max_tab_switches} strikes → Auto-Submit</strong></li>
                <li>▸ Fullscreen & Copy/Paste Lockdown Enabled</li>
              </ul>
            </div>

            <form onSubmit={handleStartControlledLab} className="space-y-4">
              <div>
                <label className="block text-[11px] font-bold uppercase text-amber-300 mb-1.5">
                  Enter Faculty Proctor Access PIN *
                </label>
                <input
                  type="text"
                  required
                  autoFocus
                  value={enteredPin}
                  onChange={(e) => setEnteredPin(e.target.value.toUpperCase())}
                  placeholder="e.g. LAB-4821"
                  className="w-full px-4 py-3 bg-slate-950 border border-amber-500/40 rounded-xl text-center text-base font-black tracking-widest text-amber-200 focus:outline-none focus:ring-1 focus:ring-amber-400"
                />
                {pinError && (
                  <p className="text-[11px] text-rose-400 mt-1.5 flex items-center space-x-1">
                    <AlertTriangle className="w-3.5 h-3.5 flex-shrink-0" />
                    <span>{pinError}</span>
                  </p>
                )}
              </div>

              <div className="flex items-center justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setPinModalLab(null)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-bold"
                >
                  CANCEL
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-rose-500 to-amber-500 hover:from-rose-400 hover:to-amber-400 text-slate-950 font-black text-xs"
                >
                  VERIFY PIN & START LOCKDOWN TEST
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
