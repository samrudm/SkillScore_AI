import React, { useState } from 'react';
import { useCourse } from '../../context/CourseContext';
import { SYLLABUS_UNITS, COURSE_OUTCOMES } from '../../data/syllabusData';
import { ChallengeType, DifficultyLevel, Challenge } from '../../types';
import {
  BookOpen,
  Sparkles,
  Compass,
  CheckCircle2,
  Clock,
  Award,
  Layers,
  ChevronRight,
  HelpCircle,
  FileCheck,
  ExternalLink,
} from 'lucide-react';
import { ChallengeGeneratorModal } from '../../components/challenges/ChallengeGeneratorModal';
import { ChallengeReviewModal } from '../../components/challenges/ChallengeReviewModal';

interface SyllabusExplorerPageProps {
  autoOpenGenerator?: boolean;
}

export const SyllabusExplorerPage: React.FC<SyllabusExplorerPageProps> = ({ autoOpenGenerator = false }) => {
  const { course, units, outcomes, saveChallenge } = useCourse();

  const currentUnits = units && units.length > 0 ? units : SYLLABUS_UNITS;
  const currentOutcomes = outcomes && outcomes.length > 0 ? outcomes : COURSE_OUTCOMES;

  const [selectedUnitId, setSelectedUnitId] = useState<string>(currentUnits[0]?.id || 'unit-1');
  const selectedUnit = currentUnits.find((u) => u.id === selectedUnitId) || currentUnits[0];

  const [selectedTopicId, setSelectedTopicId] = useState<string>(
    selectedUnit?.topics[0]?.id || ''
  );
  const selectedTopic =
    selectedUnit?.topics.find((t) => t.id === selectedTopicId) || selectedUnit?.topics[0];

  const [selectedCOId, setSelectedCOId] = useState<string>(
    selectedUnit?.course_outcomes[0] || currentOutcomes[0]?.id || 'CO1'
  );
  const selectedCO = currentOutcomes.find((c) => c.id === selectedCOId || c.co_code === selectedCOId);

  // Sync selection when course changes
  React.useEffect(() => {
    if (currentUnits.length > 0 && !currentUnits.some((u) => u.id === selectedUnitId)) {
      const first = currentUnits[0];
      setSelectedUnitId(first.id);
      if (first.topics && first.topics.length > 0) {
        setSelectedTopicId(first.topics[0].id);
        setSelectedCOId(first.course_outcomes[0] || 'CO1');
      }
    }
  }, [course.id, currentUnits, selectedUnitId]);

  const [difficulty, setDifficulty] = useState<DifficultyLevel>('Intermediate');
  const [challengeType, setChallengeType] = useState<ChallengeType>('Requirements Analysis');

  const [isGeneratorOpen, setIsGeneratorOpen] = useState<boolean>(autoOpenGenerator);
  const [reviewChallenge, setReviewChallenge] = useState<Challenge | null>(null);
  const [notification, setNotification] = useState<string | null>(null);

  React.useEffect(() => {
    if (autoOpenGenerator) {
      setIsGeneratorOpen(true);
    }
  }, [autoOpenGenerator]);

  const handleUnitSelect = (unitId: string) => {
    setSelectedUnitId(unitId);
    const u = currentUnits.find((item) => item.id === unitId);
    if (u && u.topics.length > 0) {
      setSelectedTopicId(u.topics[0].id);
      setSelectedCOId(u.course_outcomes[0] || 'CO1');
    }
  };

  const handleGenerated = (challenge: Challenge) => {
    setIsGeneratorOpen(false);
    setReviewChallenge(challenge);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto font-mono">
      {/* Header */}
      <div className="cyber-glass rounded-2xl border border-cyan-500/20 p-6 shadow-[0_0_30px_rgba(6,182,212,0.1)] relative overflow-hidden">
        <div className="absolute top-0 inset-x-0 h-0.5 bg-gradient-to-r from-cyan-500 via-indigo-500 to-purple-500"></div>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2 text-xs font-bold uppercase tracking-wider text-cyan-400 mb-1">
              <Compass className="w-4 h-4" />
              <span>CURRICULUM ARCHITECTURE MATRIX • {course.course_code}</span>
            </div>
            <h1 className="text-2xl font-black text-slate-100 tracking-tight">
              INTERACTIVE CURRICULUM & LEARNING OUTCOME EXPLORER
            </h1>
            <p className="text-xs text-slate-400 mt-1 max-w-2xl">
              Navigate all 5 Units of {course.course_name}, inspect Bloom-level learning outcomes, and synthesize practical assessment challenges mapped directly to syllabus topics.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setIsGeneratorOpen(true)}
            className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 via-cyan-500 to-indigo-600 hover:from-blue-500 hover:to-cyan-400 text-slate-950 text-xs font-bold transition-all shadow-[0_0_20px_rgba(6,182,212,0.35)]"
          >
            <Sparkles className="w-4 h-4 font-bold" />
            <span>SYNTHESIZE CHALLENGE DECK</span>
          </button>
        </div>
      </div>

      {/* Course Document References Pill Bar */}
      {(course.syllabus_filename || course.syllabus_url || course.textbook_filename || course.textbook_url) && (
        <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-2xl cyber-glass border border-cyan-500/20 text-xs">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="text-cyan-400 font-bold uppercase tracking-wider text-[10px] flex items-center space-x-1.5">
              <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse"></span>
              <span>Grounding Documents:</span>
            </span>
            {(course.syllabus_filename || course.syllabus_url) && (
              <a
                href={course.syllabus_url || '#'}
                target={course.syllabus_url ? '_blank' : undefined}
                rel="noopener noreferrer"
                className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-xl bg-cyan-950/70 text-cyan-300 border border-cyan-500/30 hover:border-cyan-400 transition-colors"
              >
                <FileCheck className="w-3.5 h-3.5 text-cyan-400" />
                <span>Syllabus: {course.syllabus_filename || 'Official Curriculum PDF'}</span>
                {course.syllabus_url && <ExternalLink className="w-3 h-3 ml-0.5 opacity-70" />}
              </a>
            )}
            {(course.textbook_filename || course.textbook_url) && (
              <a
                href={course.textbook_url || '#'}
                target={course.textbook_url ? '_blank' : undefined}
                rel="noopener noreferrer"
                className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-xl bg-indigo-950/70 text-indigo-300 border border-indigo-500/30 hover:border-indigo-400 transition-colors"
              >
                <BookOpen className="w-3.5 h-3.5 text-indigo-400" />
                <span>Textbook: {course.textbook_filename || 'Prescribed Literature'}</span>
                {course.textbook_url && <ExternalLink className="w-3 h-3 ml-0.5 opacity-70" />}
              </a>
            )}
          </div>
          <span className="text-[10px] text-slate-400 font-mono">
            Challenges generated for this course draw directly from these sources.
          </span>
        </div>
      )}

      {/* Assignment Feedback Banner */}
      {notification && (
        <div className="p-4 bg-emerald-950/60 border border-emerald-500/40 rounded-2xl flex items-center justify-between text-xs text-emerald-300 font-medium shadow-[0_0_20px_rgba(16,185,129,0.2)] animate-fade-in">
          <div className="flex items-center space-x-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
            <span>{notification}</span>
          </div>
          <button
            type="button"
            onClick={() => setNotification(null)}
            className="text-emerald-400 hover:text-emerald-200 font-bold ml-4"
          >
            ✕
          </button>
        </div>
      )}

      {/* 5 Units Selector Pill Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
        {currentUnits.map((unit) => {
          const isSelected = unit.id === selectedUnitId;
          return (
            <button
              key={unit.id}
              type="button"
              onClick={() => handleUnitSelect(unit.id)}
              className={`p-4 rounded-2xl border text-left transition-all ${
                isSelected
                  ? 'bg-cyan-500 text-slate-950 border-cyan-400 shadow-[0_0_20px_rgba(6,182,212,0.4)] font-bold'
                  : 'cyber-glass text-slate-300 border-slate-800 hover:border-cyan-500/40 hover:text-slate-100'
              }`}
            >
              <div className="flex items-center justify-between text-xs font-mono font-bold mb-1 opacity-90">
                <span>Unit {unit.unit_number}</span>
                <span>{unit.hours} Hrs</span>
              </div>
              <div className={`text-xs font-bold line-clamp-2 ${isSelected ? 'text-slate-950 font-black' : 'text-slate-200'}`}>
                {unit.title}
              </div>
              <div
                className={`text-[10px] mt-2 font-mono ${
                  isSelected ? 'text-slate-900 font-bold' : 'text-slate-400'
                }`}
              >
                Mapped: {unit.course_outcomes.join(', ')}
              </div>
            </button>
          );
        })}
      </div>

      {/* Main Split View: Topics List (Left) vs Topic Details & Generator Launcher (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Topics in Current Unit */}
        <div className="lg:col-span-5 cyber-glass rounded-2xl border border-cyan-500/20 p-6 shadow-[0_0_20px_rgba(6,182,212,0.08)] space-y-4">
          <div className="flex items-center justify-between border-b border-cyan-500/20 pb-3">
            <div>
              <h3 className="text-sm font-bold text-slate-100">
                Unit {selectedUnit.unit_number} Topics ({selectedUnit.topics.length})
              </h3>
              <span className="text-xs text-slate-400">{selectedUnit.title}</span>
            </div>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-cyan-950 border border-cyan-500/40 text-cyan-300 font-bold">
              {selectedUnit.hours} Teaching Hours
            </span>
          </div>

          <div className="space-y-2">
            {selectedUnit.topics.map((topic, idx) => {
              const isSelected = topic.id === selectedTopicId;
              return (
                <button
                  key={topic.id}
                  type="button"
                  onClick={() => setSelectedTopicId(topic.id)}
                  className={`w-full p-3.5 rounded-xl border text-left transition-all flex items-start justify-between ${
                    isSelected
                      ? 'bg-cyan-950/70 border-cyan-400 text-cyan-200 shadow-[0_0_15px_rgba(6,182,212,0.2)]'
                      : 'bg-slate-950/60 border-slate-800/80 hover:bg-slate-900 text-slate-300'
                  }`}
                >
                  <div>
                    <span className="text-[10px] font-bold text-slate-500 block mb-0.5">
                      TOPIC // 0{idx + 1}
                    </span>
                    <span className="text-xs font-bold block">{topic.topic_name}</span>
                    {topic.subtopics && (
                      <span className="text-[11px] text-slate-400 line-clamp-1 mt-0.5">
                        {topic.subtopics.join(' • ')}
                      </span>
                    )}
                  </div>
                  <ChevronRight
                    className={`w-4 h-4 mt-1 ${
                      isSelected ? 'text-cyan-400' : 'text-slate-600'
                    }`}
                  />
                </button>
              );
            })}
          </div>

          {/* Self-Study Section */}
          {selectedUnit.self_study_topics && selectedUnit.self_study_topics.length > 0 && (
            <div className="mt-4 pt-4 border-t border-slate-800 p-3 bg-indigo-950/40 rounded-xl border border-indigo-500/30">
              <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-300 block mb-1">
                Mandatory Self-Study Component:
              </span>
              <ul className="text-xs text-indigo-200 font-semibold space-y-1">
                {selectedUnit.self_study_topics.map((ss, i) => (
                  <li key={i} className="flex items-center space-x-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-400"></span>
                    <span>{ss}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Right Column: Selected Topic Deep-Dive & Direct Practical Challenge Configuration */}
        <div className="lg:col-span-7 cyber-glass rounded-2xl border border-cyan-500/20 p-6 shadow-[0_0_20px_rgba(6,182,212,0.08)] space-y-6">
          <div>
            <span className="text-xs font-bold text-cyan-400 uppercase tracking-wider block mb-1">
              ACTIVE TOPIC TELEMETRY
            </span>
            <h2 className="text-xl font-bold text-slate-100">{selectedTopic?.topic_name}</h2>
            <p className="text-xs text-slate-400 mt-1 leading-relaxed">
              {selectedTopic?.description || 'Core syllabus topic in Software Engineering and Management.'}
            </p>
          </div>

          {/* Subtopics Checklist */}
          {selectedTopic?.subtopics && selectedTopic.subtopics.length > 0 && (
            <div>
              <h4 className="text-xs font-bold text-cyan-400 uppercase tracking-wider mb-2">
                Curriculum Subtopics Covered
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                {selectedTopic.subtopics.map((sub, i) => (
                  <div
                    key={i}
                    className="p-2.5 bg-slate-950/70 rounded-xl border border-slate-800 flex items-center space-x-2 text-slate-300"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400 flex-shrink-0" />
                    <span>{sub}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Course Outcome & Bloom Level Box */}
          <div className="p-4 rounded-2xl bg-cyan-950/40 border border-cyan-500/30 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-cyan-300 uppercase tracking-wider">
                Aligned Course Learning Outcome (CO)
              </span>
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-cyan-900/60 text-cyan-200 border border-cyan-500/40 font-mono">
                Bloom: {selectedCO?.bloom_level} ({selectedCO?.level_indicator})
              </span>
            </div>
            <p className="text-xs text-slate-300 font-medium">
              <strong className="font-bold text-cyan-400">{selectedCO?.co_code}:</strong> {selectedCO?.description}
            </p>
          </div>

          {/* Quick Challenge Generator Configuration Box */}
          <div className="p-5 rounded-2xl bg-slate-950/70 border border-slate-800 space-y-4">
            <h4 className="text-xs font-bold text-cyan-400 uppercase tracking-wider">
              Launch Practical Challenge Synthesis for this Topic
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="font-semibold text-slate-400 block mb-1">
                  Workspace Challenge Type
                </label>
                <select
                  value={challengeType}
                  onChange={(e) => setChallengeType(e.target.value as any)}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-cyan-200 font-medium text-xs focus:ring-1 focus:ring-cyan-400"
                >
                  <option value="Requirements Analysis" className="bg-slate-950 text-slate-100">Requirements Analysis (MoSCoW)</option>
                  <option value="Process Model Selection" className="bg-slate-950 text-slate-100">Process Model Selection</option>
                  <option value="Agile Decision Making" className="bg-slate-950 text-slate-100">Agile Decision Making</option>
                  <option value="Lean Software Development" className="bg-slate-950 text-slate-100">Lean Software Development</option>
                  <option value="Software Testing" className="bg-slate-950 text-slate-100">Software Testing (BVA & TDD)</option>
                  <option value="Risk Management" className="bg-slate-950 text-slate-100">Risk Management (P×I Matrix)</option>
                  <option value="Conflict Management" className="bg-slate-950 text-slate-100">Conflict Management</option>
                  <option value="Configuration Management" className="bg-slate-950 text-slate-100">Configuration Management</option>
                  <option value="Software Design" className="bg-slate-950 text-slate-100">Software Design (OO UML)</option>
                  <option value="Earned Value Management" className="bg-slate-950 text-slate-100">Earned Value Management</option>
                </select>
              </div>

              <div>
                <label className="font-semibold text-slate-400 block mb-1">
                  Difficulty Level
                </label>
                <select
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value as any)}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-cyan-200 font-medium text-xs focus:ring-1 focus:ring-cyan-400"
                >
                  <option value="Beginner" className="bg-slate-950 text-slate-100">Beginner (Foundational)</option>
                  <option value="Intermediate" className="bg-slate-950 text-slate-100">Intermediate (Trade-offs)</option>
                  <option value="Advanced" className="bg-slate-950 text-slate-100">Advanced (High-Stakes)</option>
                </select>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsGeneratorOpen(true)}
              className="w-full py-2.5 px-4 bg-gradient-to-r from-blue-600 via-cyan-500 to-indigo-600 hover:from-blue-500 hover:to-cyan-400 text-slate-950 font-bold text-xs rounded-xl transition-all shadow-[0_0_20px_rgba(6,182,212,0.35)] flex items-center justify-center space-x-2"
            >
              <Sparkles className="w-4 h-4 font-bold" />
              <span>GENERATE ASSESSMENTS FOR {selectedTopic?.topic_name?.toUpperCase()}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Generator Modal */}
      <ChallengeGeneratorModal
        isOpen={isGeneratorOpen}
        onClose={() => setIsGeneratorOpen(false)}
        onGenerated={handleGenerated}
        onGeneratedMultiple={(generatedList) => {
          setIsGeneratorOpen(false);
          const dueLabel = generatedList[0]?.due_date
            ? ` (Due: ${new Date(generatedList[0].due_date).toLocaleDateString()})`
            : '';
          setNotification(
            `${generatedList.length} unique assessments generated & assigned to ${course.department} (Sem ${course.semester})${dueLabel}!`
          );
          setTimeout(() => setNotification(null), 6000);
        }}
        initialUnitId={selectedUnitId}
        initialTopicId={selectedTopicId}
      />

      {/* Review Modal */}
      {reviewChallenge && (
        <ChallengeReviewModal
          challenge={reviewChallenge}
          isOpen={Boolean(reviewChallenge)}
          onClose={() => setReviewChallenge(null)}
          onSave={(saved) => {
            saveChallenge(saved);
            setReviewChallenge(null);
            setNotification(`"${saved.title}" saved as draft.`);
            setTimeout(() => setNotification(null), 5000);
          }}
          onPublish={(pub) => {
            saveChallenge(pub);
            setReviewChallenge(null);
            setNotification(`"${pub.title}" successfully assigned! Students can now see and attempt this challenge immediately.`);
            setTimeout(() => setNotification(null), 6000);
          }}
        />
      )}
    </div>
  );
};

