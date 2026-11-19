import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useCourse } from '../../context/CourseContext';
import {
  AssessmentQuestionFormatMode,
  DifficultyLevel,
  SupervisedLab,
} from '../../types';
import { SYLLABUS_UNITS, COURSE_OUTCOMES } from '../../data/syllabusData';
import { generatePracticalChallenge } from '../../lib/aiService';
import { formatSemesterLabel } from '../../lib/semesterUtils';
import {
  Shield,
  Plus,
  Lock,
  Unlock,
  Clock,
  Calendar,
  KeyRound,
  Copy,
  CheckCircle2,
  AlertTriangle,
  Trash2,
  Users,
  Eye,
  X,
  Loader2,
  ShieldAlert,
  Maximize2,
  Ban,
  BookOpen,
} from 'lucide-react';

function generatePin(): string {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `LAB-${num}`;
}

function getTodayStr(): string {
  return new Date().toISOString().split('T')[0];
}

function getDefaultDueDateStr(): string {
  const d = new Date();
  d.setDate(d.getDate() + 3);
  return d.toISOString().split('T')[0];
}

export const SupervisedLabsManagerPage: React.FC = () => {
  const { user } = useAuth();
  const {
    activeCourse,
    units: courseUnits,
    outcomes: courseOutcomes,
    supervisedLabs,
    supervisedSubmissions,
    saveSupervisedLab,
    deleteSupervisedLab,
    toggleSupervisedLabStatus,
  } = useCourse();

  const availableUnits = courseUnits && courseUnits.length > 0 ? courseUnits : SYLLABUS_UNITS;
  const availableOutcomes = courseOutcomes && courseOutcomes.length > 0 ? courseOutcomes : COURSE_OUTCOMES;

  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [selectedLabForReport, setSelectedLabForReport] = useState<SupervisedLab | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState<boolean>(false);
  const [notification, setNotification] = useState<string | null>(null);

  // Form state
  const [title, setTitle] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [selectedUnitId, setSelectedUnitId] = useState<string>(availableUnits[0]?.id || 'unit-1');
  const currentUnit = availableUnits.find((u) => u.id === selectedUnitId) || availableUnits[0];
  const [selectedTopicId, setSelectedTopicId] = useState<string>(currentUnit?.topics?.[0]?.id || '');
  const [difficulty, setDifficulty] = useState<DifficultyLevel>('Intermediate');
  const [questionFormat, setQuestionFormat] = useState<AssessmentQuestionFormatMode>('mixed');
  const [questionCount, setQuestionCount] = useState<number>(10);
  const [durationMinutes, setDurationMinutes] = useState<number>(30);
  const [accessCode, setAccessCode] = useState<string>(generatePin);
  const [scheduledDate, setScheduledDate] = useState<string>(getTodayStr);
  const [dueDate, setDueDate] = useState<string>(getDefaultDueDateStr);
  const [maxTabSwitches, setMaxTabSwitches] = useState<number>(3);
  const [requireFullscreen, setRequireFullscreen] = useState<boolean>(true);
  const [blockCopyPaste, setBlockCopyPaste] = useState<boolean>(true);

  useEffect(() => {
    if (!availableUnits.some((u) => u.id === selectedUnitId) && availableUnits[0]) {
      setSelectedUnitId(availableUnits[0].id);
      setSelectedTopicId(availableUnits[0].topics?.[0]?.id || '');
    }
  }, [activeCourse.id, availableUnits, selectedUnitId]);

  const handleOpenCreateModal = () => {
    const firstUnit = availableUnits[0];
    setTitle(`${activeCourse.course_code} Supervised Lab Assessment`);
    setDescription(
      `Controlled-environment textbook & syllabus test for ${activeCourse.course_name}. Fullscreen lockdown, copy/paste block, and tab-switch proctoring are enforced.`
    );
    if (firstUnit) {
      setSelectedUnitId(firstUnit.id);
      setSelectedTopicId(firstUnit.topics?.[0]?.id || '');
    }
    setDifficulty('Intermediate');
    setQuestionFormat('mixed');
    setQuestionCount(10);
    setDurationMinutes(30);
    setAccessCode(generatePin());
    setScheduledDate(getTodayStr());
    setDueDate(getDefaultDueDateStr());
    setMaxTabSwitches(3);
    setRequireFullscreen(true);
    setBlockCopyPaste(true);
    setIsModalOpen(true);
  };

  const handleUnitChange = (unitId: string) => {
    setSelectedUnitId(unitId);
    const u = availableUnits.find((item) => item.id === unitId);
    if (u && u.topics?.length > 0) {
      setSelectedTopicId(u.topics[0].id);
    }
  };

  const handleCopyPin = (labId: string, pin: string) => {
    navigator.clipboard?.writeText(pin).catch(() => {});
    setCopiedId(labId);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleCreateSupervisedLab = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !accessCode.trim()) return;

    try {
      setIsCreating(true);
      const selectedTopic =
        currentUnit?.topics?.find((t) => t.id === selectedTopicId) || currentUnit?.topics?.[0];
      const selectedCO = availableOutcomes[0];

      const res = await generatePracticalChallenge({
        courseId: activeCourse.id,
        courseCode: activeCourse.course_code,
        courseName: activeCourse.course_name,
        syllabusCopy: activeCourse.syllabus_content,
        syllabusUrl: activeCourse.syllabus_url,
        syllabusFilename: activeCourse.syllabus_filename,
        textbookCopy: activeCourse.textbook_content,
        textbookUrl: activeCourse.textbook_url,
        textbookFilename: activeCourse.textbook_filename,
        textbooks: activeCourse.textbooks,
        referenceBooks: activeCourse.reference_books,
        unitId: selectedUnitId,
        unitTitle: currentUnit?.title,
        topicId: selectedTopicId,
        topicName: selectedTopic?.topic_name,
        coId: selectedCO?.id || 'CO1',
        coCode: selectedCO?.co_code || 'CO1',
        bloomLevel: selectedCO?.bloom_level || 'Apply',
        difficulty,
        questionFormat,
        questionCount: Math.max(5, Math.min(50, Number(questionCount) || 10)),
        dueDate,
        targetDepartment: activeCourse.department,
        targetDepartmentId: activeCourse.department_id,
        targetSemester: activeCourse.semester,
      });

      const newLab: SupervisedLab = {
        id: `suplab-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        course_id: activeCourse.id,
        course_code: activeCourse.course_code,
        course_name: activeCourse.course_name,
        department: activeCourse.department,
        department_id: activeCourse.department_id,
        semester: activeCourse.semester,
        title: title.trim(),
        description: description.trim(),
        unit_id: selectedUnitId,
        topic_name: selectedTopic?.topic_name || currentUnit?.title,
        difficulty,
        question_format: questionFormat,
        questions: res.challenge.questions || [],
        access_code: accessCode.trim().toUpperCase(),
        duration_minutes: Number(durationMinutes) || 30,
        scheduled_date: scheduledDate,
        due_date: dueDate,
        max_tab_switches: Number(maxTabSwitches) || 3,
        require_fullscreen: requireFullscreen,
        block_copy_paste: blockCopyPaste,
        status: 'active',
        assigned_by: user?.full_name || 'Faculty',
        created_at: new Date().toISOString(),
      };

      saveSupervisedLab(newLab);
      setIsModalOpen(false);
      setNotification(
        `Supervised Lab "${newLab.title}" assigned to ${activeCourse.department} (${formatSemesterLabel(
          activeCourse.semester
        )}) • Proctor PIN: ${newLab.access_code}`
      );
      setTimeout(() => setNotification(null), 7000);
    } catch (err) {
      console.error('Failed to create supervised lab:', err);
      alert('Failed to create supervised lab. Please try again.');
    } finally {
      setIsCreating(false);
    }
  };

  const activeCount = supervisedLabs.filter((l) => l.status === 'active').length;
  const flaggedCount = supervisedSubmissions.filter(
    (s) => s.integrity_status !== 'Verified Clean'
  ).length;

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12 font-mono">
      {/* Header Banner */}
      <div className="relative rounded-3xl p-6 sm:p-8 overflow-hidden bg-gradient-to-r from-slate-950 via-rose-950/35 to-indigo-950/60 border border-rose-500/30 shadow-[0_0_40px_rgba(244,63,94,0.12)]">
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-rose-400 to-transparent"></div>
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center space-x-2 text-xs font-bold uppercase tracking-widest text-rose-400 mb-2">
              <Shield className="w-4 h-4 text-rose-400 animate-pulse" />
              <span>PROCTORED EXAM CONTROL // SUPERVISED LABS</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              Faculty Supervised Labs Console
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 mt-2 max-w-2xl leading-relaxed font-sans">
              Assign controlled-environment tests for{' '}
              <strong className="text-cyan-300 font-mono">
                {activeCourse.course_code} — {activeCourse.course_name}
              </strong>{' '}
              with proctor Access PINs, strict countdown timers, fullscreen lockdown, copy/paste blocking, and live tab-switch violation tracking.
            </p>
          </div>

          <button
            type="button"
            onClick={handleOpenCreateModal}
            className="inline-flex items-center justify-center space-x-2 px-5 py-3 rounded-2xl bg-gradient-to-r from-rose-500 via-orange-500 to-amber-500 hover:from-rose-400 hover:to-amber-400 text-slate-950 text-xs font-bold transition-all shadow-[0_0_25px_rgba(244,63,94,0.35)] hover:-translate-y-0.5"
          >
            <Plus className="w-4 h-4 font-bold" />
            <span>ASSIGN SUPERVISED LAB</span>
          </button>
        </div>
      </div>

      {/* Notification */}
      {notification && (
        <div className="p-4 rounded-2xl bg-emerald-950/80 border border-emerald-500/40 text-emerald-200 text-xs flex items-center space-x-2.5 shadow-[0_0_20px_rgba(16,185,129,0.2)]">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
          <span>{notification}</span>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-slate-900/80 p-5 rounded-2xl border border-slate-800">
          <div className="text-[11px] font-bold text-slate-400 uppercase mb-1">Total Supervised Labs</div>
          <div className="text-2xl font-black text-white">{supervisedLabs.length}</div>
          <div className="text-[10px] text-slate-500 mt-0.5">Configured for {activeCourse.department.split(' ')[0]}</div>
        </div>
        <div className="bg-slate-900/80 p-5 rounded-2xl border border-emerald-500/20">
          <div className="text-[11px] font-bold text-emerald-400 uppercase mb-1">Active Live Sessions</div>
          <div className="text-2xl font-black text-emerald-400">{activeCount}</div>
          <div className="text-[10px] text-slate-500 mt-0.5">Open for student entry</div>
        </div>
        <div className="bg-slate-900/80 p-5 rounded-2xl border border-cyan-500/20">
          <div className="text-[11px] font-bold text-cyan-400 uppercase mb-1">Controlled Submissions</div>
          <div className="text-2xl font-black text-cyan-400">{supervisedSubmissions.length}</div>
          <div className="text-[10px] text-slate-500 mt-0.5">Proctored completions</div>
        </div>
        <div className="bg-slate-900/80 p-5 rounded-2xl border border-rose-500/20">
          <div className="text-[11px] font-bold text-rose-400 uppercase mb-1">Integrity Flags</div>
          <div className="text-2xl font-black text-rose-400">{flaggedCount}</div>
          <div className="text-[10px] text-slate-500 mt-0.5">Tab-switch / lockdown alerts</div>
        </div>
      </div>

      {/* Assigned Supervised Labs List */}
      <div className="space-y-4">
        <h2 className="text-sm font-bold text-slate-200 uppercase tracking-wider flex items-center space-x-2">
          <Lock className="w-4 h-4 text-rose-400" />
          <span>Assigned Supervised Labs ({supervisedLabs.length})</span>
        </h2>

        {supervisedLabs.length === 0 ? (
          <div className="bg-slate-900/80 rounded-2xl border border-slate-800 p-12 text-center space-y-3">
            <Shield className="w-10 h-10 text-slate-600 mx-auto" />
            <h3 className="text-base font-bold text-white">No Supervised Labs Assigned Yet</h3>
            <p className="text-xs text-slate-400 max-w-md mx-auto font-sans">
              Click <strong>ASSIGN SUPERVISED LAB</strong> above to schedule a controlled-environment test with a proctor Access PIN, countdown timer, and browser lockdown for your students.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {supervisedLabs.map((lab) => {
              const labSubs = supervisedSubmissions.filter((s) => s.lab_id === lab.id);
              const avgScore =
                labSubs.length > 0
                  ? Math.round(labSubs.reduce((sum, s) => sum + s.score, 0) / labSubs.length)
                  : 0;

              return (
                <div
                  key={lab.id}
                  className="bg-slate-900/85 rounded-2xl border border-slate-800 hover:border-rose-500/40 p-6 space-y-4 shadow-lg transition-all"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5 mb-2">
                        <span className="px-2 py-0.5 rounded bg-cyan-950/80 border border-cyan-500/40 text-cyan-300 text-[10px] font-bold">
                          {lab.course_code}
                        </span>
                        <span className="px-2 py-0.5 rounded bg-indigo-950/80 border border-indigo-500/40 text-indigo-300 text-[10px] font-bold">
                          Sem {lab.semester}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                            lab.status === 'active'
                              ? 'bg-emerald-950/80 border-emerald-500/40 text-emerald-300'
                              : 'bg-slate-800 border-slate-700 text-slate-400'
                          }`}
                        >
                          {lab.status === 'active' ? '● LIVE PROCTORING' : 'CLOSED'}
                        </span>
                      </div>
                      <h3 className="text-base font-black text-white">{lab.title}</h3>
                      <p className="text-xs text-slate-400 font-sans mt-1 line-clamp-2">
                        {lab.description}
                      </p>
                    </div>

                    {/* Proctor PIN Box */}
                    <div className="flex-shrink-0 p-2.5 rounded-xl bg-slate-950 border border-amber-500/40 text-center">
                      <span className="text-[9px] text-amber-400 uppercase font-bold block">
                        ACCESS PIN
                      </span>
                      <div className="text-sm font-black text-amber-300 tracking-wider mt-0.5">
                        {lab.access_code}
                      </div>
                      <button
                        type="button"
                        onClick={() => handleCopyPin(lab.id, lab.access_code)}
                        className="mt-1 inline-flex items-center space-x-1 text-[10px] text-slate-400 hover:text-amber-300"
                      >
                        <Copy className="w-3 h-3" />
                        <span>{copiedId === lab.id ? 'Copied!' : 'Copy'}</span>
                      </button>
                    </div>
                  </div>

                  {/* Controlled Rules Pills */}
                  <div className="flex flex-wrap gap-2 text-[10px]">
                    <span className="px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-800 text-slate-300 inline-flex items-center space-x-1">
                      <BookOpen className="w-3 h-3 text-cyan-400" />
                      <span>{lab.questions.length} Qs • {lab.questions.length} Marks</span>
                    </span>
                    <span className="px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-800 text-slate-300 inline-flex items-center space-x-1">
                      <Clock className="w-3 h-3 text-amber-400" />
                      <span>{lab.duration_minutes} mins</span>
                    </span>
                    <span className="px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-800 text-rose-300 inline-flex items-center space-x-1">
                      <ShieldAlert className="w-3 h-3 text-rose-400" />
                      <span>Max {lab.max_tab_switches} Tab Switches</span>
                    </span>
                    {lab.require_fullscreen && (
                      <span className="px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-800 text-purple-300 inline-flex items-center space-x-1">
                        <Maximize2 className="w-3 h-3" />
                        <span>Fullscreen</span>
                      </span>
                    )}
                    {lab.block_copy_paste && (
                      <span className="px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-800 text-orange-300 inline-flex items-center space-x-1">
                        <Ban className="w-3 h-3" />
                        <span>No Copy/Paste</span>
                      </span>
                    )}
                  </div>

                  {/* Footer Actions */}
                  <div className="pt-3 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="text-[11px] text-slate-400">
                      <Users className="w-3.5 h-3.5 inline mr-1 text-cyan-400" />
                      <strong>{labSubs.length}</strong> Submitted
                      {labSubs.length > 0 && ` • Avg: ${avgScore}%`}
                    </div>

                    <div className="flex items-center space-x-2">
                      <button
                        type="button"
                        onClick={() => setSelectedLabForReport(lab)}
                        className="px-3 py-1.5 rounded-lg bg-cyan-950/70 hover:bg-cyan-900 border border-cyan-500/40 text-cyan-300 font-bold text-[11px] inline-flex items-center space-x-1"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>PROCTOR LOGS ({labSubs.length})</span>
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          toggleSupervisedLabStatus(
                            lab.id,
                            lab.status === 'active' ? 'closed' : 'active'
                          )
                        }
                        className={`px-3 py-1.5 rounded-lg border font-bold text-[11px] inline-flex items-center space-x-1 ${
                          lab.status === 'active'
                            ? 'bg-amber-950/60 hover:bg-amber-900 border-amber-500/40 text-amber-300'
                            : 'bg-emerald-950/60 hover:bg-emerald-900 border-emerald-500/40 text-emerald-300'
                        }`}
                      >
                        {lab.status === 'active' ? (
                          <>
                            <Lock className="w-3 h-3" />
                            <span>CLOSE</span>
                          </>
                        ) : (
                          <>
                            <Unlock className="w-3 h-3" />
                            <span>REOPEN</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          if (confirm(`Delete supervised lab "${lab.title}"?`)) {
                            deleteSupervisedLab(lab.id);
                          }
                        }}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-950/40 transition-colors"
                        title="Delete Lab"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Proctor Report Drawer / Modal */}
      {selectedLabForReport && (
        <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-cyan-500/40 rounded-3xl max-w-4xl w-full max-h-[88vh] flex flex-col overflow-hidden shadow-[0_0_50px_rgba(6,182,212,0.2)]">
            <div className="p-5 border-b border-slate-800 flex items-center justify-between">
              <div>
                <h3 className="text-base font-black text-white">
                  Proctoring & Integrity Telemetry — {selectedLabForReport.title}
                </h3>
                <p className="text-xs text-cyan-400 mt-0.5">
                  PIN: {selectedLabForReport.access_code} • {selectedLabForReport.questions.length} Marks • Max {selectedLabForReport.max_tab_switches} Tab Switches
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedLabForReport(null)}
                className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto flex-1">
              {supervisedSubmissions.filter((s) => s.lab_id === selectedLabForReport.id).length === 0 ? (
                <div className="text-center py-12 text-slate-400 text-xs">
                  No student submissions recorded for this supervised lab yet.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs text-slate-300">
                    <thead className="bg-slate-950 text-[10px] uppercase text-slate-400 border-b border-slate-800">
                      <tr>
                        <th className="px-4 py-3">Student</th>
                        <th className="px-4 py-3">Marks</th>
                        <th className="px-4 py-3">Tab Switches</th>
                        <th className="px-4 py-3">Copy/Paste Blocks</th>
                        <th className="px-4 py-3">Integrity Status</th>
                        <th className="px-4 py-3">Submitted</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800">
                      {supervisedSubmissions
                        .filter((s) => s.lab_id === selectedLabForReport.id)
                        .map((sub) => (
                          <tr key={sub.id} className="hover:bg-slate-800/40">
                            <td className="px-4 py-3">
                              <div className="font-bold text-white">{sub.student_name}</div>
                              <div className="text-[10px] text-slate-500">{sub.student_email}</div>
                            </td>
                            <td className="px-4 py-3 font-bold text-cyan-300">
                              {sub.earned_marks} / {sub.total_marks} ({sub.score}%)
                            </td>
                            <td className="px-4 py-3 font-bold">
                              <span
                                className={
                                  sub.tab_switch_violations > 0 ? 'text-rose-400' : 'text-emerald-400'
                                }
                              >
                                {sub.tab_switch_violations}
                              </span>
                            </td>
                            <td className="px-4 py-3 font-bold">
                              <span
                                className={
                                  sub.copy_paste_attempts > 0 ? 'text-amber-400' : 'text-emerald-400'
                                }
                              >
                                {sub.copy_paste_attempts}
                              </span>
                            </td>
                            <td className="px-4 py-3">
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                                  sub.integrity_status === 'Verified Clean'
                                    ? 'bg-emerald-950/80 text-emerald-300 border-emerald-500/40'
                                    : sub.integrity_status === 'Flagged Warnings'
                                    ? 'bg-amber-950/80 text-amber-300 border-amber-500/40'
                                    : 'bg-rose-950/80 text-rose-300 border-rose-500/40'
                                }`}
                              >
                                {sub.integrity_status}
                              </span>
                            </td>
                            <td className="px-4 py-3 text-[11px] text-slate-400">
                              {new Date(sub.submitted_at).toLocaleString()}
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Create Supervised Lab Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="relative bg-slate-900 border border-rose-500/40 rounded-3xl max-w-2xl w-full max-h-[92vh] overflow-y-auto p-6 text-slate-100 shadow-[0_0_50px_rgba(244,63,94,0.2)]">
            <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-rose-500 via-amber-400 to-cyan-500"></div>

            <div className="flex items-center justify-between pb-4 border-b border-slate-800 mb-5">
              <div className="flex items-center space-x-3">
                <div className="p-2.5 rounded-2xl bg-rose-500/20 border border-rose-500/40 text-rose-400">
                  <Shield className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-lg font-black text-white">ASSIGN SUPERVISED LAB</h2>
                  <p className="text-xs text-slate-400">
                    Target: <strong className="text-cyan-300">{activeCourse.department}</strong> •{' '}
                    <strong className="text-cyan-300">{formatSemesterLabel(activeCourse.semester)}</strong> ({activeCourse.course_code})
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                disabled={isCreating}
                className="p-1.5 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateSupervisedLab} className="space-y-4 text-xs">
              <div>
                <label className="font-bold text-slate-300 uppercase block mb-1">
                  Lab Test Title *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-white font-bold focus:ring-1 focus:ring-rose-400"
                />
              </div>

              <div>
                <label className="font-bold text-slate-300 uppercase block mb-1">
                  Instructions for Candidates
                </label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-slate-200 font-sans"
                />
              </div>

              {/* Syllabus Unit & Topic */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-cyan-400 uppercase block mb-1">Syllabus Unit</label>
                  <select
                    value={selectedUnitId}
                    onChange={(e) => handleUnitChange(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-cyan-200"
                  >
                    {availableUnits.map((u) => (
                      <option key={u.id} value={u.id} className="bg-slate-950">
                        Unit {u.unit_number}: {u.title}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="font-bold text-cyan-400 uppercase block mb-1">Topic Focus</label>
                  <select
                    value={selectedTopicId}
                    onChange={(e) => setSelectedTopicId(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-cyan-200"
                  >
                    {currentUnit?.topics?.map((t) => (
                      <option key={t.id} value={t.id} className="bg-slate-950">
                        {t.topic_name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Question Pattern + Difficulty */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-300 uppercase block mb-1">Question Pattern</label>
                  <select
                    value={questionFormat}
                    onChange={(e) => setQuestionFormat(e.target.value as AssessmentQuestionFormatMode)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-cyan-200"
                  >
                    <option value="mixed" className="bg-slate-950">Mixed Paper (MCQ + Calc + T/F + Case)</option>
                    <option value="mcq_only" className="bg-slate-950">MCQ Quiz & Concept Checks</option>
                    <option value="calculations_focus" className="bg-slate-950">Numerical Calculations</option>
                    <option value="analytical_focus" className="bg-slate-950">Case Studies & Analytical</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-slate-300 uppercase block mb-1">Difficulty</label>
                  <select
                    value={difficulty}
                    onChange={(e) => setDifficulty(e.target.value as DifficultyLevel)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-cyan-200"
                  >
                    <option value="Beginner" className="bg-slate-950">Beginner</option>
                    <option value="Intermediate" className="bg-slate-950">Intermediate</option>
                    <option value="Advanced" className="bg-slate-950">Advanced</option>
                  </select>
                </div>
              </div>

              {/* Number of Questions (5 to 50 • 1 Mark Each) */}
              <div className="p-3 rounded-2xl bg-slate-950/80 border border-cyan-500/30 space-y-2">
                <div className="flex items-center justify-between">
                  <label className="font-bold text-cyan-300 uppercase">
                    Number of Questions (5 to 50)
                  </label>
                  <span className="text-emerald-300 font-bold text-[11px]">
                    {questionCount} Questions • {questionCount} Marks (1 Mark / Q)
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  {[5, 10, 15, 20, 30, 50].map((num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => setQuestionCount(num)}
                      className={`px-2.5 py-1 rounded-lg font-bold border ${
                        questionCount === num
                          ? 'bg-cyan-500 text-slate-950 border-cyan-400'
                          : 'bg-slate-900 text-slate-300 border-slate-700'
                      }`}
                    >
                      {num} Qs
                    </button>
                  ))}
                  <input
                    type="number"
                    min={5}
                    max={50}
                    value={questionCount}
                    onChange={(e) => {
                      const v = parseInt(e.target.value, 10);
                      if (!isNaN(v)) setQuestionCount(Math.max(5, Math.min(50, v)));
                    }}
                    className="ml-auto w-16 px-2 py-1 bg-slate-900 border border-cyan-500/40 rounded-lg text-center font-bold text-cyan-200"
                  />
                </div>
              </div>

              {/* Proctor PIN, Duration, Scheduled & Due Date */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3.5 rounded-2xl bg-slate-950/80 border border-rose-500/30">
                <div>
                  <label className="font-bold text-amber-300 uppercase text-[10px] block mb-1">
                    Proctor PIN *
                  </label>
                  <input
                    type="text"
                    required
                    value={accessCode}
                    onChange={(e) => setAccessCode(e.target.value.toUpperCase())}
                    className="w-full px-2.5 py-1.5 bg-slate-900 border border-amber-500/40 rounded-lg text-amber-200 font-black text-center"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-300 uppercase text-[10px] block mb-1">
                    Duration (Min)
                  </label>
                  <select
                    value={durationMinutes}
                    onChange={(e) => setDurationMinutes(Number(e.target.value))}
                    className="w-full px-2 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-white font-bold"
                  >
                    {[15, 30, 45, 60, 90].map((m) => (
                      <option key={m} value={m} className="bg-slate-950">
                        {m} mins
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="font-bold text-slate-300 uppercase text-[10px] block mb-1">
                    Max Tab Switches
                  </label>
                  <select
                    value={maxTabSwitches}
                    onChange={(e) => setMaxTabSwitches(Number(e.target.value))}
                    className="w-full px-2 py-1.5 bg-slate-900 border border-rose-500/40 rounded-lg text-rose-300 font-bold"
                  >
                    {[1, 2, 3, 5].map((n) => (
                      <option key={n} value={n} className="bg-slate-950">
                        {n} {n === 1 ? 'Strike' : 'Strikes'}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="font-bold text-slate-300 uppercase text-[10px] block mb-1">
                    Due Date
                  </label>
                  <input
                    type="date"
                    min={getTodayStr()}
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="w-full px-2 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-cyan-200 font-bold"
                  />
                </div>
              </div>

              {/* Lockdown Security Toggles */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between cursor-pointer">
                  <span className="text-slate-200 font-bold flex items-center space-x-2">
                    <Maximize2 className="w-4 h-4 text-purple-400" />
                    <span>Enforce Fullscreen Mode</span>
                  </span>
                  <input
                    type="checkbox"
                    checked={requireFullscreen}
                    onChange={(e) => setRequireFullscreen(e.target.checked)}
                    className="w-4 h-4 accent-purple-500"
                  />
                </label>

                <label className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between cursor-pointer">
                  <span className="text-slate-200 font-bold flex items-center space-x-2">
                    <Ban className="w-4 h-4 text-rose-400" />
                    <span>Block Copy / Paste / Right-Click</span>
                  </span>
                  <input
                    type="checkbox"
                    checked={blockCopyPaste}
                    onChange={(e) => setBlockCopyPaste(e.target.checked)}
                    className="w-4 h-4 accent-rose-500"
                  />
                </label>
              </div>

              <div className="flex items-center justify-end space-x-3 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  disabled={isCreating}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 font-bold"
                >
                  CANCEL
                </button>
                <button
                  type="submit"
                  disabled={isCreating}
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-rose-500 via-orange-500 to-amber-500 hover:from-rose-400 hover:to-amber-400 text-slate-950 font-black inline-flex items-center space-x-2 shadow-[0_0_20px_rgba(244,63,94,0.35)] disabled:opacity-50"
                >
                  {isCreating ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>GENERATING LAB...</span>
                    </>
                  ) : (
                    <>
                      <Shield className="w-4 h-4" />
                      <span>LAUNCH & ASSIGN SUPERVISED LAB</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
