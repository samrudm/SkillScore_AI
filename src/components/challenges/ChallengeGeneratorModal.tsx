import React, { useState, useEffect } from 'react';
import { AssessmentQuestionFormatMode, Challenge, DifficultyLevel } from '../../types';
import { SYLLABUS_UNITS, COURSE_OUTCOMES } from '../../data/syllabusData';
import { useAuth } from '../../context/AuthContext';
import { useCourse } from '../../context/CourseContext';
import { generateMultiplePracticalChallenges } from '../../lib/aiService';
import { formatSemesterLabel } from '../../lib/semesterUtils';
import { Sparkles, BookOpen, Loader2, X, CheckCircle2, Calendar, Layers, Globe2 } from 'lucide-react';

interface ChallengeGeneratorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onGenerated: (challenge: Challenge) => void;
  onGeneratedMultiple?: (challenges: Challenge[]) => void;
  initialUnitId?: string;
  initialTopicId?: string;
}

function getDefaultDueDate(): string {
  const date = new Date();
  date.setDate(date.getDate() + 7);
  return date.toISOString().split('T')[0];
}

function getTodayDateString(): string {
  return new Date().toISOString().split('T')[0];
}

export const ChallengeGeneratorModal: React.FC<ChallengeGeneratorModalProps> = ({
  isOpen,
  onClose,
  onGenerated,
  onGeneratedMultiple,
  initialUnitId,
  initialTopicId,
}) => {
  const { user } = useAuth();
  const { activeCourse, units: courseUnits, outcomes: courseOutcomes, saveChallenge } = useCourse();

  const availableUnits = courseUnits && courseUnits.length > 0 ? courseUnits : SYLLABUS_UNITS;
  const availableOutcomes = courseOutcomes && courseOutcomes.length > 0 ? courseOutcomes : COURSE_OUTCOMES;

  const [selectedUnitId, setSelectedUnitId] = useState<string>(
    initialUnitId || availableUnits[0]?.id || 'unit-1'
  );

  const currentUnit = availableUnits.find((u) => u.id === selectedUnitId) || availableUnits[0];

  const [selectedTopicId, setSelectedTopicId] = useState<string>(
    initialTopicId || currentUnit?.topics[0]?.id || ''
  );

  const [selectedCOId, setSelectedCOId] = useState<string>(
    currentUnit?.course_outcomes[0] || availableOutcomes[0]?.id || 'CO1'
  );

  const [difficulty, setDifficulty] = useState<DifficultyLevel>('Intermediate');
  const [questionFormat, setQuestionFormat] = useState<AssessmentQuestionFormatMode>('mixed');
  const [questionCount, setQuestionCount] = useState<number>(10);
  const [assessmentCount, setAssessmentCount] = useState<number>(1);
  const [dueDate, setDueDate] = useState<string>(getDefaultDueDate);
  const [assignImmediately, setAssignImmediately] = useState<boolean>(true);

  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [generationStatus, setGenerationStatus] = useState<string | null>(null);

  // Keep selected unit/topic/CO aligned when active course changes
  useEffect(() => {
    if (!availableUnits.some((u) => u.id === selectedUnitId)) {
      const firstUnit = availableUnits[0];
      if (firstUnit) {
        setSelectedUnitId(firstUnit.id);
        setSelectedTopicId(firstUnit.topics[0]?.id || '');
        setSelectedCOId(firstUnit.course_outcomes[0] || availableOutcomes[0]?.id || 'CO1');
      }
    }
  }, [activeCourse.id, availableUnits, availableOutcomes, selectedUnitId]);

  if (!isOpen) return null;

  const handleUnitChange = (unitId: string) => {
    setSelectedUnitId(unitId);
    const unit = availableUnits.find((u) => u.id === unitId);
    if (unit && unit.topics.length > 0) {
      setSelectedTopicId(unit.topics[0].id);
      setSelectedCOId(unit.course_outcomes[0] || 'CO1');
    }
  };

  const selectedTopic = currentUnit?.topics?.find((t) => t.id === selectedTopicId) || currentUnit?.topics?.[0];
  const selectedCO = availableOutcomes.find((c) => c.id === selectedCOId || c.co_code === selectedCOId);

  const primaryTextbookLabel =
    activeCourse.textbooks?.[0] ||
    activeCourse.textbook_filename ||
    `Prescribed Textbook (${activeCourse.course_code})`;

  const handleGenerate = async () => {
    if (!dueDate) {
      alert('Please select a due date for the assessment(s).');
      return;
    }

    const safeCount = Math.max(1, Math.min(5, Number(assessmentCount) || 1));

    try {
      setIsGenerating(true);
      setGenerationStatus(
        `Synthesizing ${safeCount} unique global ${safeCount === 1 ? 'assessment' : 'assessments'} from "${primaryTextbookLabel.slice(0, 42)}..." & ${activeCourse.course_code} syllabus...`
      );

      const responses = await generateMultiplePracticalChallenges(
        {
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
          coId: selectedCOId,
          coCode: selectedCO?.co_code,
          bloomLevel: selectedCO?.bloom_level,
          difficulty,
          questionFormat,
          questionCount: Math.max(5, Math.min(50, Number(questionCount) || 10)),
          dueDate,
          targetDepartment: activeCourse.department,
          targetDepartmentId: activeCourse.department_id,
          targetSemester: activeCourse.semester,
        },
        safeCount
      );

      const generatedList: Challenge[] = responses.map((response) => ({
        ...response.challenge,
        course_id: activeCourse.id,
        status: assignImmediately ? 'published' : 'draft',
        is_assigned: assignImmediately,
        assigned_at: assignImmediately ? new Date().toISOString() : undefined,
        assigned_by: `${user?.full_name || 'Faculty'} (Faculty)`,
        due_date: dueDate,
        target_department: activeCourse.department,
        target_department_id: activeCourse.department_id,
        target_semester: activeCourse.semester,
      }));

      setGenerationStatus(
        assignImmediately
          ? `${generatedList.length} unique ${generatedList.length === 1 ? 'assessment' : 'assessments'} generated & assigned to ${activeCourse.department} (${formatSemesterLabel(activeCourse.semester)})!`
          : `${generatedList.length} unique assessment ${generatedList.length === 1 ? 'draft' : 'drafts'} generated!`
      );

      setTimeout(() => {
        setIsGenerating(false);
        setGenerationStatus(null);
        if (generatedList.length === 1) {
          onGenerated(generatedList[0]);
        } else {
          // Persist every generated assessment directly so none are lost
          generatedList.forEach((ch) => saveChallenge(ch));
          if (onGeneratedMultiple) {
            onGeneratedMultiple(generatedList);
          } else {
            onClose();
          }
        }
      }, 600);
    } catch (err) {
      console.error('Failed to generate assessments:', err);
      alert('Error generating assessments. Please try again.');
      setIsGenerating(false);
      setGenerationStatus(null);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="relative bg-slate-900/95 border border-cyan-500/40 shadow-[0_0_50px_rgba(6,182,212,0.25)] rounded-3xl max-w-2xl w-full p-6 sm:p-7 max-h-[92vh] overflow-y-auto text-slate-100 overflow-hidden">
        {/* Top laser accent strip */}
        <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-blue-500 via-cyan-400 to-indigo-500"></div>

        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-cyan-500/20 mb-5">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 bg-gradient-to-tr from-cyan-500 to-blue-600 text-slate-950 rounded-2xl shadow-[0_0_20px_rgba(6,182,212,0.4)]">
              <Sparkles className="w-5 h-5 font-bold" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h2 className="text-lg font-black text-cyan-300 font-mono tracking-tight">
                  GENERATE ASSESSMENTS
                </h2>
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-cyan-950/80 text-cyan-300 border border-cyan-500/40 shadow-[0_0_10px_rgba(6,182,212,0.3)]">
                  FACULTY MATRIX
                </span>
              </div>
              <p className="text-xs text-slate-400 font-mono mt-0.5">
                Auto-framed unique global assessments using textbook & syllabus for <strong className="text-cyan-400">{activeCourse.course_code}</strong>.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isGenerating}
            className="p-1.5 text-slate-400 hover:text-cyan-300 rounded-xl hover:bg-slate-800/60 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Controls */}
        <div className="space-y-4 text-xs font-mono">
          {/* Textbook & Target Audience Grounding Banner */}
          <div className="p-3 rounded-xl bg-cyan-950/40 border border-cyan-500/30 space-y-1.5 text-[11px] text-cyan-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2 font-bold text-cyan-300 uppercase tracking-wider">
                <BookOpen className="w-3.5 h-3.5 text-cyan-400" />
                <span>Textbook & Syllabus Grounding</span>
              </div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-300 bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-500/40 inline-flex items-center space-x-1">
                <Globe2 className="w-3 h-3" />
                <span>NEW GLOBAL CASE EVERY TIME</span>
              </span>
            </div>
            <p className="text-slate-300 leading-relaxed">
              <strong className="text-cyan-300">Primary Textbook:</strong> {primaryTextbookLabel}
            </p>
            <p className="text-slate-400 text-[10px]">
              <strong>Target Students:</strong> {activeCourse.department} • {formatSemesterLabel(activeCourse.semester)} (strictly isolated on publish)
            </p>
          </div>

          {/* Unit selection */}
          <div>
            <label className="font-bold text-cyan-400 uppercase tracking-wider block mb-1">
              1. Syllabus Unit Target
            </label>
            <select
              value={selectedUnitId}
              onChange={(e) => handleUnitChange(e.target.value)}
              className="w-full px-3 py-2.5 bg-slate-950 border border-slate-700/80 rounded-xl font-mono text-cyan-200 text-xs focus:ring-1 focus:ring-cyan-400 focus:border-cyan-400"
            >
              {availableUnits.map((unit) => (
                <option key={unit.id} value={unit.id} className="bg-slate-950 text-slate-100">
                  Unit {unit.unit_number}: {unit.title} ({unit.hours} Hours)
                </option>
              ))}
            </select>
          </div>

          {/* Topic selection */}
          <div>
            <label className="font-bold text-cyan-400 uppercase tracking-wider block mb-1">
              2. Core Curriculum Topic
            </label>
            <select
              value={selectedTopicId}
              onChange={(e) => setSelectedTopicId(e.target.value)}
              className="w-full px-3 py-2.5 bg-slate-950 border border-slate-700/80 rounded-xl font-mono text-cyan-200 text-xs focus:ring-1 focus:ring-cyan-400 focus:border-cyan-400"
            >
              {currentUnit?.topics?.map((topic) => (
                <option key={topic.id} value={topic.id} className="bg-slate-950 text-slate-100">
                  {topic.topic_name}
                </option>
              ))}
            </select>
          </div>

          {/* CO and Difficulty */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="font-bold text-slate-300 uppercase tracking-wider block mb-1">
                3. Course Learning Outcome (CO)
              </label>
              <select
                value={selectedCOId}
                onChange={(e) => setSelectedCOId(e.target.value)}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-700/80 rounded-xl font-mono text-cyan-200 text-xs focus:ring-1 focus:ring-cyan-400 focus:border-cyan-400"
              >
                {availableOutcomes.map((co) => (
                  <option key={co.id} value={co.id} className="bg-slate-950 text-slate-100">
                    {co.co_code}: {co.description.slice(0, 45)}...
                  </option>
                ))}
              </select>
              {selectedCO && (
                <span className="text-[11px] text-cyan-400 font-mono font-semibold mt-1 block">
                  Bloom: {selectedCO.bloom_level} ({selectedCO.level_indicator})
                </span>
              )}
            </div>

            <div>
              <label className="font-bold text-slate-300 uppercase tracking-wider block mb-1">
                4. Assessment Difficulty
              </label>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value as DifficultyLevel)}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-700/80 rounded-xl font-mono text-cyan-200 text-xs focus:ring-1 focus:ring-cyan-400 focus:border-cyan-400"
              >
                <option value="Beginner" className="bg-slate-950 text-slate-100">Beginner (Foundational Application)</option>
                <option value="Intermediate" className="bg-slate-950 text-slate-100">Intermediate (Real-World Trade-offs)</option>
                <option value="Advanced" className="bg-slate-950 text-slate-100">Advanced (Multi-Constraint & Edge Cases)</option>
              </select>
            </div>
          </div>

          {/* Question Format / Paper Mix */}
          <div>
            <label className="font-bold text-cyan-400 uppercase tracking-wider block mb-1.5">
              5. Question Format (Textbook-Framed)
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {(
                [
                  { id: 'mixed', label: 'Mixed Paper', desc: 'MCQ + Calc + T/F + Case' },
                  { id: 'mcq_only', label: 'MCQ Quiz', desc: 'MCQs & Concept Checks' },
                  { id: 'calculations_focus', label: 'Calculations', desc: 'Formulas & Numericals' },
                  { id: 'analytical_focus', label: 'Case Studies', desc: 'Design & Trade-offs' },
                ] as Array<{ id: AssessmentQuestionFormatMode; label: string; desc: string }>
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setQuestionFormat(opt.id)}
                  className={`p-2.5 rounded-xl border text-left transition-all ${
                    questionFormat === opt.id
                      ? 'bg-cyan-950/80 border-cyan-400 text-cyan-200 shadow-[0_0_12px_rgba(6,182,212,0.25)]'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-600'
                  }`}
                >
                  <div className="font-bold text-[11px]">{opt.label}</div>
                  <div className="text-[9px] text-slate-400 mt-0.5">{opt.desc}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Questions per Assessment (5 to 50 • 1 Mark Each) */}
          <div className="p-3.5 rounded-2xl bg-slate-950/75 border border-cyan-500/30 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="font-bold text-cyan-300 uppercase tracking-wider">
                6. Questions per Assessment (5 to 50)
              </label>
              <span className="px-2.5 py-0.5 rounded-lg bg-cyan-950/80 border border-cyan-500/40 text-cyan-300 font-bold text-[11px]">
                {questionCount} Questions • {questionCount} Marks (1 Mark / Q)
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {[5, 10, 15, 20, 30, 50].map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => setQuestionCount(num)}
                  className={`px-3 py-1.5 rounded-xl font-bold text-xs transition-all border ${
                    questionCount === num
                      ? 'bg-cyan-500 text-slate-950 border-cyan-400 shadow-[0_0_12px_rgba(6,182,212,0.4)]'
                      : 'bg-slate-900 text-slate-300 border-slate-700 hover:border-cyan-400/50'
                  }`}
                >
                  {num} Qs
                </button>
              ))}
              <div className="ml-auto flex items-center space-x-1.5">
                <span className="text-[10px] text-slate-400">Custom:</span>
                <input
                  type="number"
                  min={5}
                  max={50}
                  value={questionCount}
                  onChange={(e) => {
                    const val = parseInt(e.target.value, 10);
                    if (!isNaN(val)) setQuestionCount(Math.max(5, Math.min(50, val)));
                  }}
                  className="w-16 px-2 py-1 bg-slate-900 border border-cyan-500/40 rounded-lg text-center font-bold text-cyan-200 text-xs focus:ring-1 focus:ring-cyan-400"
                />
              </div>
            </div>

            <input
              type="range"
              min={5}
              max={50}
              step={1}
              value={questionCount}
              onChange={(e) => setQuestionCount(Number(e.target.value))}
              className="w-full accent-cyan-400 cursor-pointer"
            />
          </div>

          {/* Number of Assessments to Generate + Submission Due Date */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 p-3.5 rounded-2xl bg-slate-950/70 border border-indigo-500/30">
            <div>
              <label className="font-bold text-indigo-300 uppercase tracking-wider block mb-1.5 flex items-center space-x-1.5">
                <Layers className="w-3.5 h-3.5 text-indigo-400" />
                <span>7. How Many Assessments?</span>
              </label>
              <div className="flex items-center space-x-1.5">
                {[1, 2, 3, 4, 5].map((num) => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => setAssessmentCount(num)}
                    className={`flex-1 py-2 rounded-xl font-bold text-xs transition-all border ${
                      assessmentCount === num
                        ? 'bg-indigo-500 text-slate-950 border-indigo-400 shadow-[0_0_12px_rgba(99,102,241,0.4)]'
                        : 'bg-slate-900 text-slate-300 border-slate-700 hover:border-indigo-400/50'
                    }`}
                  >
                    {num}
                  </button>
                ))}
              </div>
              <span className="text-[10px] text-slate-400 mt-1 block">
                Each assessment receives a distinct global scenario.
              </span>
            </div>

            <div>
              <label className="font-bold text-amber-300 uppercase tracking-wider block mb-1.5 flex items-center space-x-1.5">
                <Calendar className="w-3.5 h-3.5 text-amber-400" />
                <span>8. Submission Due Date *</span>
              </label>
              <input
                type="date"
                required
                min={getTodayDateString()}
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full px-3 py-2 bg-slate-900 border border-amber-500/40 rounded-xl font-mono text-amber-200 text-xs focus:ring-1 focus:ring-amber-400 focus:border-amber-400"
              />
              <span className="text-[10px] text-slate-400 mt-1 block">
                Visible to {activeCourse.department.split(' ')[0]} • Sem {activeCourse.semester} students.
              </span>
            </div>
          </div>

          {/* Immediate Student Assignment Option */}
          <div className="p-3 bg-cyan-950/40 border border-cyan-500/30 rounded-2xl flex items-center justify-between">
            <div className="flex items-center space-x-2.5">
              <CheckCircle2 className={`w-4 h-4 ${assignImmediately ? 'text-cyan-400' : 'text-slate-600'}`} />
              <div>
                <span className="text-xs font-bold text-cyan-200 block">
                  Publish to {activeCourse.department.split(' ')[0]} Semester {activeCourse.semester} Students Immediately
                </span>
                <span className="text-[11px] text-slate-400">
                  Only students enrolled in {activeCourse.department} ({formatSemesterLabel(activeCourse.semester)}) will receive {assessmentCount === 1 ? 'this assessment' : `all ${assessmentCount} assessments`}.
                </span>
              </div>
            </div>
            <input
              type="checkbox"
              checked={assignImmediately}
              onChange={(e) => setAssignImmediately(e.target.checked)}
              className="w-4 h-4 text-cyan-500 bg-slate-950 border-slate-700 rounded focus:ring-cyan-400 cursor-pointer"
            />
          </div>
        </div>

        {/* Generation Status */}
        {generationStatus && (
          <div className="mt-4 p-3 bg-cyan-950/50 border border-cyan-500/40 rounded-xl text-xs font-mono text-cyan-300 flex items-center space-x-2 shadow-[0_0_15px_rgba(6,182,212,0.2)]">
            <Loader2 className="w-4 h-4 animate-spin text-cyan-400 flex-shrink-0" />
            <span>{generationStatus}</span>
          </div>
        )}

        {/* Footer */}
        <div className="mt-6 pt-4 border-t border-cyan-500/20 flex items-center justify-end space-x-3">
          <button
            type="button"
            onClick={onClose}
            disabled={isGenerating}
            className="px-4 py-2 text-xs font-mono font-semibold rounded-xl text-slate-400 hover:text-slate-200 hover:bg-slate-800/50 transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleGenerate}
            disabled={isGenerating}
            className="inline-flex items-center space-x-2 px-5 py-2.5 text-xs font-mono font-bold rounded-xl bg-gradient-to-r from-blue-600 via-cyan-500 to-indigo-600 hover:from-blue-500 hover:to-cyan-400 text-slate-950 transition-all shadow-[0_0_20px_rgba(6,182,212,0.35)] hover:shadow-[0_0_30px_rgba(6,182,212,0.5)] disabled:opacity-50"
          >
            {isGenerating ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>SYNTHESIZING {assessmentCount > 1 ? `${assessmentCount} ASSESSMENTS` : 'ASSESSMENT'}...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>
                  {assignImmediately
                    ? `GENERATE & PUBLISH ${assessmentCount} ${assessmentCount === 1 ? 'ASSESSMENT' : 'ASSESSMENTS'}`
                    : `GENERATE ${assessmentCount} ${assessmentCount === 1 ? 'DRAFT' : 'DRAFTS'}`}
                </span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
