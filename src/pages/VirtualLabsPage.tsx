import React, { useState, useEffect } from 'react';
import { useCourse } from '../context/CourseContext';
import { getVirtualLabsForCourse, LabDefinition } from '../data/virtualLabsData';
import { SYLLABUS_UNITS, COURSE_OUTCOMES } from '../data/syllabusData';
import { AssessmentQuestionFormatMode, DifficultyLevel } from '../types';
import {
  GeneratedScenarioLab,
  deleteGeneratedScenarioForCourse,
  generateWebScenarioLabChallenge,
  getGeneratedScenariosForCourse,
  saveGeneratedScenarioForCourse,
} from '../lib/webScenarioFetcher';
import {
  FlaskConical,
  Zap,
  Trophy,
  ArrowRight,
  BookOpen,
  Sparkles,
  CheckCircle2,
  Layers,
  Activity,
  Calculator,
  Bug,
  GitBranch,
  ShieldAlert,
  Compass,
  Radio,
  Sliders,
  Cpu,
  Scale,
  Target,
  Database,
  Lock,
  Search,
  Network,
  Wifi,
  Share2,
  ShieldCheck,
  Flame,
  Gauge,
  Wind,
  BrainCircuit,
  Globe2,
  ExternalLink,
  Loader2,
  X,
  Trash2,
  FileText,
  Upload,
  RefreshCw,
} from 'lucide-react';

interface VirtualLabsPageProps {
  onLaunchLab: (challengeId: string, mode: 'practice' | 'assessment') => void;
}

const ICON_MAP: Record<string, any> = {
  Layers,
  GitBranch,
  Zap,
  BookOpen,
  Bug,
  ShieldAlert,
  Calculator,
  Radio,
  Activity,
  Sliders,
  Cpu,
  Sparkles,
  Scale,
  Target,
  Database,
  Lock,
  Search,
  Network,
  Wifi,
  Share2,
  ShieldCheck,
  Flame,
  Gauge,
  Wind,
  BrainCircuit,
  Compass,
};

export const VirtualLabsPage: React.FC<VirtualLabsPageProps> = ({ onLaunchLab }) => {
  const { course, challenges, activeCourse, units: courseUnits, outcomes: courseOutcomes, saveChallenge } =
    useCourse();

  const currentCourse = activeCourse || course;
  const availableUnits = courseUnits && courseUnits.length > 0 ? courseUnits : SYLLABUS_UNITS;
  const availableOutcomes = courseOutcomes && courseOutcomes.length > 0 ? courseOutcomes : COURSE_OUTCOMES;

  const [selectedUnit, setSelectedUnit] = useState<number | 'all' | 'generated'>('all');
  const [generatedScenarios, setGeneratedScenarios] = useState<GeneratedScenarioLab[]>(() =>
    getGeneratedScenariosForCourse(currentCourse.id)
  );

  // Generator Modal & Live Web Synthesis State
  const [isGenModalOpen, setIsGenModalOpen] = useState<boolean>(false);
  const [genUnitId, setGenUnitId] = useState<string>('auto');
  const [genTopicId, setGenTopicId] = useState<string>('auto');
  const [genDifficulty, setGenDifficulty] = useState<DifficultyLevel>('Intermediate');
  const [genWorkspaceStyle, setGenWorkspaceStyle] = useState<'interactive_simulation' | 'case_study_paper'>(
    'interactive_simulation'
  );
  const [genQuestionFormat, setGenQuestionFormat] =
    useState<AssessmentQuestionFormatMode>('analytical_focus');
  const [genQuestionCount, setGenQuestionCount] = useState<number>(10);
  const [showCustomSyllabusInput, setShowCustomSyllabusInput] = useState<boolean>(false);
  const [customSyllabusText, setCustomSyllabusText] = useState<string>('');
  const [customSyllabusFileName, setCustomSyllabusFileName] = useState<string | null>(null);

  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [genStatus, setGenStatus] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<{
    text: string;
    webTitle?: string;
    webUrl?: string;
    isLiveWeb?: boolean;
  } | null>(null);

  // Reload saved generated scenarios when active course changes
  useEffect(() => {
    setGeneratedScenarios(getGeneratedScenariosForCourse(currentCourse.id));
    setGenUnitId('auto');
    setGenTopicId('auto');
  }, [currentCourse.id]);

  // Built-in curriculum scenario labs for the active course
  const builtInLabs = getVirtualLabsForCourse(currentCourse);
  const allScenarios: Array<LabDefinition | GeneratedScenarioLab> = [
    ...generatedScenarios,
    ...builtInLabs,
  ];

  const filteredLabs = allScenarios.filter((lab) => {
    if (selectedUnit === 'generated') {
      return 'isGenerated' in lab && lab.isGenerated;
    }
    if (selectedUnit === 'all') return true;
    return lab.unitNumber === selectedUnit;
  });

  const selectedGenUnitObj =
    genUnitId !== 'auto' ? availableUnits.find((u) => u.id === genUnitId) : undefined;

  const hasUploadedCourseSyllabus = Boolean(
    (currentCourse.syllabus_content && currentCourse.syllabus_content.trim().length > 20) ||
      currentCourse.syllabus_filename
  );

  const resolveChallengeIdForLab = (lab: LabDefinition) => {
    const direct = challenges.find((c) => c.id === lab.defaultChallengeId);
    if (direct) return direct.id;

    if ('isGenerated' in lab && lab.isGenerated) {
      return lab.defaultChallengeId;
    }

    const matched = challenges.find(
      (c) =>
        c.course_id === currentCourse.id &&
        (c.challenge_type === lab.challengeType ||
          c.title.toLowerCase().includes(lab.title.toLowerCase().slice(0, 10)) ||
          lab.title.toLowerCase().includes(c.title.toLowerCase().slice(0, 10)))
    );
    if (matched) return matched.id;

    return lab.defaultChallengeId;
  };

  const handleSyllabusFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCustomSyllabusFileName(file.name);
    const reader = new FileReader();
    reader.onload = (ev) => {
      const text = typeof ev.target?.result === 'string' ? ev.target.result : '';
      if (text.trim()) {
        setCustomSyllabusText(text.slice(0, 6000));
      }
    };
    reader.readAsText(file);
  };

  const runScenarioGeneration = async (quickAuto = false) => {
    if (isGenerating) return;
    try {
      setIsGenerating(true);
      setGenStatus('Reading course syllabus copy & preparing World Wide Web search...');

      const { challenge, labCard } = await generateWebScenarioLabChallenge({
        course: currentCourse,
        units: availableUnits,
        outcomes: availableOutcomes,
        selectedUnitId: quickAuto ? 'auto' : genUnitId,
        selectedTopicId: quickAuto ? 'auto' : genTopicId,
        difficulty: quickAuto ? 'Intermediate' : genDifficulty,
        workspaceStyle: quickAuto ? 'interactive_simulation' : genWorkspaceStyle,
        questionFormat: genQuestionFormat,
        questionCount: genQuestionCount,
        customSyllabusText: customSyllabusText.trim() || undefined,
        existingScenarioCount: allScenarios.length,
        onProgress: (msg) => setGenStatus(msg),
      });

      // Persist challenge in dbService so launch works immediately & across reloads
      saveChallenge(challenge);
      const updated = saveGeneratedScenarioForCourse(currentCourse.id, labCard);
      setGeneratedScenarios(updated);
      setIsGenModalOpen(false);
      setSelectedUnit('all');

      setToastMessage({
        text: `Generated a brand-new scenario: "${labCard.title}"`,
        webTitle: labCard.webReference.articleTitle,
        webUrl: labCard.webReference.articleUrl,
        isLiveWeb: labCard.webReference.isLiveWeb,
      });
    } catch (err) {
      console.error('Scenario generation failed:', err);
      setToastMessage({
        text: 'Could not synthesize a new scenario right now. Please try again.',
      });
    } finally {
      setIsGenerating(false);
      setGenStatus(null);
    }
  };

  const handleDeleteGenerated = (labId: string) => {
    const updated = deleteGeneratedScenarioForCourse(currentCourse.id, labId);
    setGeneratedScenarios(updated);
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-16">
      {/* Hero Banner - Scenario-Based Learning Studio */}
      <div className="relative rounded-3xl p-6 sm:p-8 overflow-hidden bg-gradient-to-r from-slate-950 via-slate-900 to-indigo-950 border border-cyan-500/30 shadow-[0_0_40px_rgba(6,182,212,0.15)]">
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-cyan-400 to-transparent"></div>
        <div className="absolute -top-24 -right-24 w-80 h-80 rounded-full bg-cyan-500/10 blur-3xl pointer-events-none"></div>

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono font-bold uppercase tracking-widest text-cyan-400">
              <Compass className="w-4 h-4 text-cyan-400 animate-pulse" />
              <span>SCENARIO-BASED LEARNING ENGINE // WEB + SYLLABUS GROUNDED</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              Scenario-Based Learning
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
              Course:{' '}
              <strong className="text-cyan-300 font-mono">
                {currentCourse.course_code} — {currentCourse.course_name}
              </strong>{' '}
              ({currentCourse.department}). Generate fresh real-world engineering scenarios sourced from the{' '}
              <span className="text-emerald-300 font-semibold">World Wide Web</span> while staying strictly bound to your{' '}
              <span className="text-cyan-300 font-semibold">
                {hasUploadedCourseSyllabus ? 'uploaded official syllabus copy' : 'drafted course syllabus'}
              </span>
              .
            </p>
          </div>

          <div className="flex flex-col sm:flex-row lg:flex-col gap-2.5 flex-shrink-0">
            <button
              type="button"
              onClick={() => setIsGenModalOpen(true)}
              disabled={isGenerating}
              className="inline-flex items-center justify-center space-x-2 px-5 py-3 rounded-2xl bg-gradient-to-r from-cyan-500 via-teal-500 to-emerald-500 hover:from-cyan-400 hover:to-emerald-400 text-slate-950 font-black text-xs font-mono tracking-wide transition-all shadow-[0_0_24px_rgba(6,182,212,0.4)] hover:shadow-[0_0_32px_rgba(16,185,129,0.55)] border border-cyan-200/50 disabled:opacity-60"
            >
              {isGenerating ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Sparkles className="w-4 h-4" />
              )}
              <span>GENERATE NEW SCENARIO</span>
            </button>

            <button
              type="button"
              onClick={() => runScenarioGeneration(true)}
              disabled={isGenerating}
              className="inline-flex items-center justify-center space-x-2 px-4 py-2.5 rounded-2xl bg-slate-950/80 hover:bg-slate-900 text-cyan-300 text-xs font-mono font-bold transition-all border border-cyan-500/40 disabled:opacity-60"
              title="Instantly fetch a brand-new real-world scenario from the World Wide Web for a syllabus topic"
            >
              {isGenerating ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin text-emerald-400" />
              ) : (
                <Globe2 className="w-3.5 h-3.5 text-emerald-400" />
              )}
              <span>{isGenerating ? 'FETCHING FROM WEB...' : 'QUICK WEB SCENARIO (1-CLICK)'}</span>
            </button>
          </div>
        </div>

        {/* Live Web Synthesis Status Bar */}
        {isGenerating && genStatus && (
          <div className="relative z-10 mt-5 p-3.5 rounded-2xl bg-cyan-950/70 border border-cyan-400/40 flex items-center space-x-3 text-xs font-mono text-cyan-200">
            <Loader2 className="w-4 h-4 text-cyan-400 animate-spin flex-shrink-0" />
            <span>{genStatus}</span>
          </div>
        )}
      </div>

      {/* Generation Toast Banner */}
      {toastMessage && (
        <div className="p-4 rounded-2xl bg-emerald-950/80 border border-emerald-500/40 shadow-[0_0_24px_rgba(16,185,129,0.2)] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs backdrop-blur-md">
          <div className="flex items-start space-x-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="font-bold text-emerald-100">{toastMessage.text}</p>
              {toastMessage.webTitle && (
                <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono text-emerald-300/90">
                  <Globe2 className="w-3.5 h-3.5" />
                  <span>
                    {toastMessage.isLiveWeb ? 'Live Web Inspiration:' : 'Global Context:'} {toastMessage.webTitle}
                  </span>
                  {toastMessage.webUrl && (
                    <a
                      href={toastMessage.webUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center space-x-1 text-cyan-300 hover:text-cyan-200 underline"
                    >
                      <span>View Source</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            className="text-emerald-300 hover:text-white self-end sm:self-center p-1"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Two Learning Modes Notice Banner */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-5 rounded-2xl bg-slate-900/80 border border-emerald-500/30 shadow-[0_0_20px_rgba(16,185,129,0.12)] flex items-start space-x-3.5 backdrop-blur-md relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-emerald-400/50 to-transparent"></div>
          <div className="p-2.5 bg-emerald-500/20 text-emerald-400 rounded-xl flex-shrink-0 border border-emerald-500/40 shadow-[0_0_12px_rgba(16,185,129,0.3)]">
            <Zap className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-emerald-300 block mb-1">
              Mode A: Guided Scenario Practice
            </span>
            <p className="text-xs text-slate-300 leading-relaxed">
              Self-directed scenario exploration with contextual hints enabled, unlimited retries, instant telemetry feedback, and undo/reset capabilities before formal examinations.
            </p>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-slate-900/80 border border-indigo-500/30 shadow-[0_0_20px_rgba(99,102,241,0.12)] flex items-start space-x-3.5 backdrop-blur-md relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-indigo-400/50 to-transparent"></div>
          <div className="p-2.5 bg-indigo-500/20 text-indigo-400 rounded-xl flex-shrink-0 border border-indigo-500/40 shadow-[0_0_12px_rgba(99,102,241,0.3)]">
            <Globe2 className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-indigo-300 block mb-1">
              Live Web + Syllabus Grounding
            </span>
            <p className="text-xs text-slate-300 leading-relaxed">
              Every newly generated scenario queries live World Wide Web engineering references (Wikipedia &amp; OpenAlex literature) and binds them strictly to your{' '}
              <span className="text-cyan-300 font-semibold">
                {hasUploadedCourseSyllabus ? 'uploaded syllabus copy' : 'drafted course syllabus'}
              </span>{' '}
              — guaranteeing a fresh challenge every click.
            </p>
          </div>
        </div>
      </div>

      {/* Filter Tabs by Unit */}
      <div className="bg-slate-900/80 border border-slate-800 p-4 rounded-2xl shadow-md flex flex-wrap items-center justify-between gap-3 text-xs backdrop-blur-md">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono font-bold text-slate-400 mr-1 uppercase text-[11px]">Syllabus Filter:</span>
          <button
            type="button"
            onClick={() => setSelectedUnit('all')}
            className={`px-3 py-1.5 rounded-xl font-mono text-xs font-bold transition-all ${
              selectedUnit === 'all'
                ? 'bg-cyan-500 text-slate-950 font-black shadow-[0_0_15px_rgba(6,182,212,0.5)]'
                : 'bg-slate-800/80 text-slate-300 hover:text-cyan-200 hover:bg-slate-800 border border-slate-700/60'
            }`}
          >
            ALL SCENARIOS ({allScenarios.length})
          </button>
          {generatedScenarios.length > 0 && (
            <button
              type="button"
              onClick={() => setSelectedUnit('generated')}
              className={`px-3 py-1.5 rounded-xl font-mono text-xs font-bold transition-all inline-flex items-center space-x-1.5 ${
                selectedUnit === 'generated'
                  ? 'bg-emerald-500 text-slate-950 font-black shadow-[0_0_15px_rgba(16,185,129,0.5)]'
                  : 'bg-emerald-950/60 text-emerald-300 hover:bg-emerald-900/70 border border-emerald-500/40'
              }`}
            >
              <Globe2 className="w-3.5 h-3.5" />
              <span>WEB GENERATED ({generatedScenarios.length})</span>
            </button>
          )}
          {[1, 2, 3, 4, 5].map((u) => (
            <button
              key={u}
              type="button"
              onClick={() => setSelectedUnit(u)}
              className={`px-3 py-1.5 rounded-xl font-mono text-xs font-bold transition-all ${
                selectedUnit === u
                  ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-black shadow-[0_0_15px_rgba(6,182,212,0.4)]'
                  : 'bg-slate-800/80 text-slate-400 hover:text-cyan-200 hover:bg-slate-800 border border-slate-700/60'
              }`}
            >
              UNIT {u}
            </button>
          ))}
        </div>

        <span className="text-cyan-400 font-mono text-[11px] px-2.5 py-1 rounded-lg bg-cyan-950/50 border border-cyan-500/30">
          {allScenarios.length} SCENARIOS ONLINE // {currentCourse.course_code}
        </span>
      </div>

      {/* Scenarios Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {filteredLabs.map((lab) => {
          const IconComponent = ICON_MAP[lab.iconName] || Compass;
          const targetChallengeId = resolveChallengeIdForLab(lab);
          const isGenerated = 'isGenerated' in lab && lab.isGenerated;
          const genLab = isGenerated ? (lab as GeneratedScenarioLab) : null;

          return (
            <div
              key={lab.id}
              className={`group bg-slate-900/80 rounded-3xl border shadow-lg transition-all p-6 sm:p-7 flex flex-col justify-between space-y-5 backdrop-blur-xl relative overflow-hidden ${
                isGenerated
                  ? 'border-emerald-500/40 hover:border-emerald-400/70 hover:shadow-[0_0_32px_rgba(16,185,129,0.2)]'
                  : 'border-slate-800/90 hover:border-cyan-500/40 hover:shadow-[0_0_30px_rgba(6,182,212,0.18)]'
              }`}
            >
              {/* Neon Top Strip */}
              <div
                className={`absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent to-transparent transition-all ${
                  isGenerated
                    ? 'via-emerald-400 group-hover:via-cyan-300'
                    : 'via-cyan-500/30 group-hover:via-cyan-400'
                }`}
              ></div>

              {/* Card Header */}
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-cyan-950/80 text-cyan-300 border border-cyan-500/40 font-mono shadow-[0_0_10px_rgba(6,182,212,0.2)]">
                      SCENARIO {lab.labNumber.toString().padStart(2, '0')}
                    </span>
                    <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-indigo-950/80 text-indigo-300 border border-indigo-500/40 font-mono shadow-[0_0_10px_rgba(99,102,241,0.2)]">
                      {lab.co} • {lab.bloom}
                    </span>
                    {genLab && (
                      <span className="inline-flex items-center space-x-1 text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-emerald-950/90 text-emerald-300 border border-emerald-400/50 font-mono">
                        <Globe2 className="w-3 h-3" />
                        <span>{genLab.webReference.isLiveWeb ? 'WEB-GROUNDED' : 'NEW SCENARIO'}</span>
                      </span>
                    )}
                  </div>

                  <div className="flex items-center space-x-2">
                    <span className="text-[11px] font-mono text-slate-400">
                      {lab.unit.split('—')[0]}
                    </span>
                    {genLab && (
                      <button
                        type="button"
                        onClick={() => handleDeleteGenerated(genLab.id)}
                        className="p-1 text-slate-500 hover:text-rose-400 rounded-lg hover:bg-rose-950/40 transition-colors"
                        title="Remove generated scenario"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                <div className="flex items-start space-x-3.5 mb-2">
                  <div
                    className={`p-3 rounded-2xl flex-shrink-0 mt-0.5 border group-hover:scale-105 transition-transform ${
                      isGenerated
                        ? 'bg-emerald-950/60 text-emerald-400 border-emerald-500/40 shadow-[0_0_15px_rgba(16,185,129,0.2)]'
                        : 'bg-cyan-950/60 text-cyan-400 border-cyan-500/30 shadow-[0_0_15px_rgba(6,182,212,0.2)]'
                    }`}
                  >
                    <IconComponent className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-lg font-black text-white tracking-tight group-hover:text-cyan-300 transition-colors">
                      {lab.title}
                    </h3>
                    <span className="text-xs font-semibold text-cyan-400/90 font-mono block mt-0.5">
                      {lab.scenarioTitle}
                    </span>
                  </div>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed mt-2.5">
                  {lab.scenarioDescription}
                </p>

                {/* Provenance Strip for Web + Syllabus Grounded Scenarios */}
                {genLab && (
                  <div className="mt-3 p-3 rounded-xl bg-slate-950/80 border border-emerald-500/25 space-y-1.5 text-[11px] font-mono">
                    <div className="flex items-center justify-between gap-2 text-emerald-300">
                      <span className="truncate font-semibold flex items-center space-x-1.5">
                        <Globe2 className="w-3.5 h-3.5 flex-shrink-0" />
                        <span className="truncate">
                          {genLab.webReference.sourceName}: {genLab.webReference.articleTitle}
                        </span>
                      </span>
                      {genLab.webReference.articleUrl && (
                        <a
                          href={genLab.webReference.articleUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center space-x-1 text-cyan-300 hover:text-cyan-200 flex-shrink-0 underline"
                        >
                          <span>Source</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                    <div className="flex items-center space-x-1.5 text-slate-400 truncate">
                      <FileText className="w-3.5 h-3.5 text-cyan-400 flex-shrink-0" />
                      <span className="truncate">
                        Syllabus Anchor: <span className="text-cyan-200">{genLab.webReference.syllabusAnchorLabel}</span>
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {/* Interactive Workspace Features */}
              <div className="p-4 bg-slate-950/70 rounded-2xl border border-slate-800/80 space-y-2">
                <span className="text-[10px] font-mono font-bold text-cyan-400 uppercase tracking-wider flex items-center space-x-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse"></span>
                  <span>SIMULATED TELEMETRY &amp; CONTROLS:</span>
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-300">
                  {lab.interactiveTools.map((tool, tIdx) => (
                    <div key={tIdx} className="flex items-center space-x-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400 flex-shrink-0" />
                      <span className="truncate text-slate-300 font-mono text-[11px]">{tool}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Launch Actions */}
              <div className="pt-2 border-t border-slate-800/80 flex flex-col sm:flex-row items-center gap-3">
                <button
                  type="button"
                  onClick={() => onLaunchLab(targetChallengeId, 'practice')}
                  className="w-full sm:w-1/2 inline-flex items-center justify-center space-x-2 px-4 py-2.5 rounded-xl bg-emerald-950/40 hover:bg-emerald-900/60 text-emerald-300 border border-emerald-500/40 text-xs font-mono font-bold transition-all shadow-[0_0_15px_rgba(16,185,129,0.2)] hover:shadow-[0_0_20px_rgba(16,185,129,0.35)]"
                >
                  <Zap className="w-4 h-4 text-emerald-400" />
                  <span>GUIDED SCENARIO</span>
                </button>

                <button
                  type="button"
                  onClick={() => onLaunchLab(targetChallengeId, 'assessment')}
                  className="w-full sm:w-1/2 inline-flex items-center justify-center space-x-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 via-blue-600 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-white text-xs font-mono font-bold transition-all shadow-[0_0_20px_rgba(6,182,212,0.35)] hover:shadow-[0_0_25px_rgba(6,182,212,0.5)] border border-cyan-300/40"
                >
                  <Trophy className="w-4 h-4 text-cyan-200" />
                  <span>SCENARIO CHALLENGE</span>
                  <ArrowRight className="w-3.5 h-3.5 ml-0.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Generate New Scenario-Based Challenge Modal */}
      {isGenModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-cyan-500/40 rounded-3xl max-w-2xl w-full shadow-[0_0_50px_rgba(6,182,212,0.25)] overflow-hidden my-8">
            {/* Modal Header */}
            <div className="p-6 bg-gradient-to-r from-slate-950 via-slate-900 to-indigo-950 border-b border-slate-800 flex items-start justify-between gap-4">
              <div>
                <div className="flex items-center space-x-2 text-[11px] font-mono font-bold uppercase tracking-widest text-emerald-400 mb-1">
                  <Globe2 className="w-4 h-4 animate-pulse" />
                  <span>WORLD WIDE WEB + SYLLABUS SCENARIO SYNTHESIZER</span>
                </div>
                <h2 className="text-xl font-black text-white">
                  Generate New Scenario-Based Challenge
                </h2>
                <p className="text-xs text-slate-300 mt-1">
                  Pulls a brand-new real-world engineering scenario from the World Wide Web every time while staying strictly aligned to your{' '}
                  <strong className="text-cyan-300">{currentCourse.course_code}</strong> syllabus copy.
                </p>
              </div>
              <button
                type="button"
                onClick={() => !isGenerating && setIsGenModalOpen(false)}
                className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-5 max-h-[72vh] overflow-y-auto">
              {/* Active Syllabus Copy Anchor Card */}
              <div className="p-4 rounded-2xl bg-cyan-950/40 border border-cyan-500/30 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center space-x-2 text-xs font-mono font-bold text-cyan-300">
                    <BookOpen className="w-4 h-4 text-cyan-400" />
                    <span>
                      ACTIVE SYLLABUS ANCHOR:{' '}
                      {customSyllabusText.trim()
                        ? customSyllabusFileName || 'CUSTOM UPLOADED SYLLABUS'
                        : hasUploadedCourseSyllabus
                        ? currentCourse.syllabus_filename || 'UPLOADED OFFICIAL SYLLABUS COPY'
                        : `DRAFTED SYLLABUS (${currentCourse.course_code})`}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowCustomSyllabusInput((v) => !v)}
                    className="text-[11px] font-mono font-bold text-emerald-300 hover:text-emerald-200 underline flex items-center space-x-1"
                  >
                    <Upload className="w-3 h-3" />
                    <span>{showCustomSyllabusInput ? 'Hide Upload' : 'Attach / Paste Syllabus Copy'}</span>
                  </button>
                </div>
                <p className="text-[11px] text-slate-300 leading-relaxed">
                  {customSyllabusText.trim()
                    ? `Using your attached syllabus excerpt (${customSyllabusText.trim().length} chars) to constrain web scenario generation.`
                    : hasUploadedCourseSyllabus
                    ? `Grounded in the uploaded syllabus copy for ${currentCourse.course_code} — ${currentCourse.course_name} (${availableUnits.length} units).`
                    : `Grounded in the drafted curriculum syllabus matrix for ${currentCourse.course_code} — ${currentCourse.course_name} (${availableUnits.length} syllabus units & course outcomes).`}
                </p>

                {showCustomSyllabusInput && (
                  <div className="pt-2 space-y-2 border-t border-cyan-500/20">
                    <div className="flex items-center justify-between gap-2">
                      <label className="inline-flex items-center space-x-2 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-cyan-500/30 text-[11px] font-mono text-cyan-200 cursor-pointer">
                        <Upload className="w-3.5 h-3.5 text-cyan-400" />
                        <span>Upload .txt / .md Syllabus File</span>
                        <input
                          type="file"
                          accept=".txt,.md,.csv"
                          onChange={handleSyllabusFileUpload}
                          className="hidden"
                        />
                      </label>
                      {customSyllabusText && (
                        <button
                          type="button"
                          onClick={() => {
                            setCustomSyllabusText('');
                            setCustomSyllabusFileName(null);
                          }}
                          className="text-[11px] font-mono text-rose-400 hover:text-rose-300"
                        >
                          Clear
                        </button>
                      )}
                    </div>
                    <textarea
                      rows={3}
                      value={customSyllabusText}
                      onChange={(e) => setCustomSyllabusText(e.target.value)}
                      placeholder="Optional: paste specific syllabus topics or unit outcomes here to focus the World Wide Web scenario..."
                      className="w-full rounded-xl bg-slate-950 border border-slate-700 p-3 text-xs text-slate-200 focus:outline-none focus:border-cyan-400"
                    />
                  </div>
                )}
              </div>

              {/* Unit & Topic Selection */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                    Syllabus Unit
                  </label>
                  <select
                    value={genUnitId}
                    onChange={(e) => {
                      setGenUnitId(e.target.value);
                      setGenTopicId('auto');
                    }}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-slate-100 focus:outline-none focus:border-cyan-400"
                  >
                    <option value="auto">Auto-Rotate Across Syllabus Units (Fresh Every Time)</option>
                    {availableUnits.map((u) => (
                      <option key={u.id} value={u.id}>
                        Unit {u.unit_number}: {u.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                    Syllabus Topic
                  </label>
                  <select
                    value={genTopicId}
                    onChange={(e) => setGenTopicId(e.target.value)}
                    disabled={genUnitId === 'auto'}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-slate-100 focus:outline-none focus:border-cyan-400 disabled:opacity-50"
                  >
                    <option value="auto">
                      {genUnitId === 'auto'
                        ? 'Auto-Selected From Syllabus Unit'
                        : 'Auto-Pick Fresh Topic in Unit'}
                    </option>
                    {selectedGenUnitObj?.topics.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.topic_name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Difficulty */}
              <div>
                <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-slate-400 mb-2">
                  Scenario Complexity
                </label>
                <div className="grid grid-cols-3 gap-2.5">
                  {(['Beginner', 'Intermediate', 'Advanced'] as DifficultyLevel[]).map((level) => (
                    <button
                      key={level}
                      type="button"
                      onClick={() => setGenDifficulty(level)}
                      className={`py-2.5 px-3 rounded-xl text-xs font-mono font-bold border transition-all ${
                        genDifficulty === level
                          ? 'bg-cyan-500/20 text-cyan-200 border-cyan-400 shadow-[0_0_12px_rgba(6,182,212,0.25)]'
                          : 'bg-slate-950 text-slate-400 border-slate-800 hover:border-slate-700'
                      }`}
                    >
                      {level}
                    </button>
                  ))}
                </div>
              </div>

              {/* Workspace Style */}
              <div>
                <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-slate-400 mb-2">
                  Scenario Format
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setGenWorkspaceStyle('interactive_simulation')}
                    className={`p-3.5 rounded-2xl border text-left transition-all ${
                      genWorkspaceStyle === 'interactive_simulation'
                        ? 'bg-cyan-950/60 border-cyan-400 text-white shadow-[0_0_15px_rgba(6,182,212,0.2)]'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center space-x-2 text-xs font-mono font-bold text-cyan-300 mb-1">
                      <Sliders className="w-4 h-4" />
                      <span>Interactive Scenario Lab</span>
                    </div>
                    <p className="text-[11px] text-slate-300 leading-relaxed">
                      Hands-on state-changing simulator workspace framed around a real-world web case study.
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setGenWorkspaceStyle('case_study_paper')}
                    className={`p-3.5 rounded-2xl border text-left transition-all ${
                      genWorkspaceStyle === 'case_study_paper'
                        ? 'bg-emerald-950/60 border-emerald-400 text-white shadow-[0_0_15px_rgba(16,185,129,0.2)]'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center space-x-2 text-xs font-mono font-bold text-emerald-300 mb-1">
                      <BookOpen className="w-4 h-4" />
                      <span>Scenario Case-Study Paper</span>
                    </div>
                    <p className="text-[11px] text-slate-300 leading-relaxed">
                      Structured scenario questions (5–50 Qs, 1 mark each) blending web case facts &amp; syllabus theory.
                    </p>
                  </button>
                </div>
              </div>

              {/* Optional Question Pattern & Count for Case-Study Paper */}
              {genWorkspaceStyle === 'case_study_paper' && (
                <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-4">
                  <div>
                    <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-slate-400 mb-2">
                      Question Pattern
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {(
                        [
                          { id: 'analytical_focus', label: 'Case Studies' },
                          { id: 'mixed', label: 'Mixed Paper' },
                          { id: 'mcq_only', label: 'MCQ Quiz' },
                          { id: 'calculations_focus', label: 'Calculations' },
                        ] as Array<{ id: AssessmentQuestionFormatMode; label: string }>
                      ).map((fmt) => (
                        <button
                          key={fmt.id}
                          type="button"
                          onClick={() => setGenQuestionFormat(fmt.id)}
                          className={`py-2 px-2.5 rounded-xl text-[11px] font-mono font-bold border transition-all ${
                            genQuestionFormat === fmt.id
                              ? 'bg-emerald-500/20 text-emerald-200 border-emerald-400'
                              : 'bg-slate-900 text-slate-400 border-slate-800'
                          }`}
                        >
                          {fmt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between text-[11px] font-mono mb-1.5">
                      <span className="font-bold uppercase text-slate-400">
                        Number of Questions (5–50)
                      </span>
                      <span className="text-emerald-300 font-bold">
                        {genQuestionCount} Questions = {genQuestionCount} Marks (1 Mark / Q)
                      </span>
                    </div>
                    <input
                      type="range"
                      min={5}
                      max={50}
                      step={1}
                      value={genQuestionCount}
                      onChange={(e) => setGenQuestionCount(Number(e.target.value))}
                      className="w-full accent-emerald-400 cursor-pointer"
                    />
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {[5, 10, 15, 20, 30, 50].map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => setGenQuestionCount(preset)}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-mono font-bold border ${
                            genQuestionCount === preset
                              ? 'bg-emerald-500 text-slate-950 border-emerald-400'
                              : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-white'
                          }`}
                        >
                          {preset} Qs
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {isGenerating && genStatus && (
                <div className="p-3.5 rounded-xl bg-cyan-950/60 border border-cyan-500/40 flex items-center space-x-3 text-xs font-mono text-cyan-200">
                  <Loader2 className="w-4 h-4 text-cyan-400 animate-spin flex-shrink-0" />
                  <span>{genStatus}</span>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-5 bg-slate-950/80 border-t border-slate-800 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => !isGenerating && setIsGenModalOpen(false)}
                disabled={isGenerating}
                className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 text-xs font-mono font-bold border border-slate-700 disabled:opacity-50"
              >
                CANCEL
              </button>
              <button
                type="button"
                onClick={() => runScenarioGeneration(false)}
                disabled={isGenerating}
                className="inline-flex items-center space-x-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 via-teal-500 to-emerald-500 hover:from-cyan-400 hover:to-emerald-400 text-slate-950 font-black text-xs font-mono shadow-[0_0_20px_rgba(6,182,212,0.35)] disabled:opacity-60"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>SYNTHESIZING FROM WEB...</span>
                  </>
                ) : (
                  <>
                    <RefreshCw className="w-4 h-4" />
                    <span>GENERATE FRESH WEB SCENARIO</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
