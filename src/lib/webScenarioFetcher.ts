import {
  AssessmentQuestionFormatMode,
  Challenge,
  Course,
  CourseOutcome,
  DifficultyLevel,
  SyllabusUnit,
} from '../types';
import { LabDefinition } from '../data/virtualLabsData';
import { generatePracticalChallenge } from './aiService';

export interface WebScenarioReference {
  isLiveWeb: boolean;
  sourceName: string;
  articleTitle: string;
  articleUrl?: string;
  summary: string;
  publishedYear?: number;
  searchQuery: string;
  syllabusAnchorType: 'uploaded' | 'drafted';
  syllabusAnchorLabel: string;
  syllabusExcerpt: string;
}

export interface GeneratedScenarioLab extends LabDefinition {
  isGenerated: true;
  generatedAt: string;
  difficulty: DifficultyLevel;
  globalRegion: string;
  workspaceStyle: 'interactive_simulation' | 'case_study_paper';
  questionCount?: number;
  webReference: WebScenarioReference;
}

const USED_WEB_SOURCES_KEY = 'skillscore_sbl_used_web_sources_v1';
const GENERATED_SCENARIOS_KEY = 'skillscore_sbl_generated_scenarios_v1';
const SEARCH_ANGLE_INDEX_KEY = 'skillscore_sbl_search_angle_idx_v1';

const WEB_SEARCH_ANGLES = [
  'real world engineering case study',
  'industrial system architecture',
  'production failure analysis',
  'performance optimization',
  'distributed deployment',
  'safety critical system',
  'modern industry application',
  'benchmark design',
  'mission critical infrastructure',
  'practical implementation',
];

function getUsedWebSources(): string[] {
  try {
    const raw = localStorage.getItem(USED_WEB_SOURCES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function recordUsedWebSource(key: string): void {
  try {
    const existing = getUsedWebSources();
    const next = [...existing.slice(-149), key];
    localStorage.setItem(USED_WEB_SOURCES_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage errors
  }
}

function getNextSearchAngle(): string {
  try {
    const current = Number(localStorage.getItem(SEARCH_ANGLE_INDEX_KEY) || '0');
    const next = (current + 1) % WEB_SEARCH_ANGLES.length;
    localStorage.setItem(SEARCH_ANGLE_INDEX_KEY, String(next));
    return WEB_SEARCH_ANGLES[current % WEB_SEARCH_ANGLES.length];
  } catch {
    return WEB_SEARCH_ANGLES[Math.floor(Math.random() * WEB_SEARCH_ANGLES.length)];
  }
}

export function getGeneratedScenariosForCourse(courseId: string): GeneratedScenarioLab[] {
  try {
    const raw = localStorage.getItem(GENERATED_SCENARIOS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Record<string, GeneratedScenarioLab[]>;
    return Array.isArray(parsed[courseId]) ? parsed[courseId] : [];
  } catch {
    return [];
  }
}

export function saveGeneratedScenarioForCourse(
  courseId: string,
  lab: GeneratedScenarioLab
): GeneratedScenarioLab[] {
  try {
    const raw = localStorage.getItem(GENERATED_SCENARIOS_KEY);
    const parsed: Record<string, GeneratedScenarioLab[]> = raw ? JSON.parse(raw) : {};
    const current = Array.isArray(parsed[courseId]) ? parsed[courseId] : [];
    const updated = [lab, ...current.filter((item) => item.id !== lab.id)].slice(0, 30);
    parsed[courseId] = updated;
    localStorage.setItem(GENERATED_SCENARIOS_KEY, JSON.stringify(parsed));
    return updated;
  } catch {
    return [lab];
  }
}

export function deleteGeneratedScenarioForCourse(
  courseId: string,
  labId: string
): GeneratedScenarioLab[] {
  try {
    const raw = localStorage.getItem(GENERATED_SCENARIOS_KEY);
    const parsed: Record<string, GeneratedScenarioLab[]> = raw ? JSON.parse(raw) : {};
    const current = Array.isArray(parsed[courseId]) ? parsed[courseId] : [];
    const updated = current.filter((item) => item.id !== labId);
    parsed[courseId] = updated;
    localStorage.setItem(GENERATED_SCENARIOS_KEY, JSON.stringify(parsed));
    return updated;
  } catch {
    return [];
  }
}

/**
 * Extracts a clean, relevant syllabus snippet from either the uploaded syllabus copy
 * or the structured drafted syllabus units & topics.
 */
function buildSyllabusAnchor(
  course: Course,
  unit: SyllabusUnit | undefined,
  topicName: string,
  subtopics: string[] | undefined,
  customSyllabusText?: string
): {
  anchorType: 'uploaded' | 'drafted';
  anchorLabel: string;
  excerpt: string;
  combinedSyllabusCopy: string;
} {
  const uploadedText = (customSyllabusText || course.syllabus_content || '').trim();
  const draftedSummary = [
    `${course.course_code} — ${course.course_name} (${course.department}, Semester ${course.semester})`,
    unit ? `Unit ${unit.unit_number}: ${unit.title}` : '',
    `Topic: ${topicName}`,
    subtopics && subtopics.length > 0 ? `Subtopics: ${subtopics.join(', ')}` : '',
    unit?.self_study_topics && unit.self_study_topics.length > 0
      ? `Self-Study Scope: ${unit.self_study_topics.join(', ')}`
      : '',
  ]
    .filter(Boolean)
    .join(' | ');

  if (uploadedText.length >= 25) {
    // Pick the most relevant lines from the uploaded syllabus copy
    const keywords = `${topicName} ${unit?.title || ''}`
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter((w) => w.length > 3);

    const chunks = uploadedText
      .split(/\n+|(?<=[.!?])\s+/)
      .map((s) => s.trim())
      .filter((s) => s.length >= 20);

    const scored = chunks
      .map((chunk) => {
        const lower = chunk.toLowerCase();
        const hits = keywords.reduce((acc, kw) => acc + (lower.includes(kw) ? 1 : 0), 0);
        return { chunk, hits };
      })
      .sort((a, b) => b.hits - a.hits);

    const bestExcerpt =
      scored.length > 0 && scored[0].hits > 0
        ? scored
            .slice(0, 2)
            .map((s) => s.chunk)
            .join(' ')
            .slice(0, 260)
        : uploadedText.slice(0, 260);

    return {
      anchorType: 'uploaded',
      anchorLabel: customSyllabusText
        ? 'Uploaded / Pasted Syllabus Copy'
        : course.syllabus_filename
        ? `Uploaded Syllabus: ${course.syllabus_filename}`
        : 'Uploaded Official Syllabus Copy',
      excerpt: bestExcerpt,
      combinedSyllabusCopy: `${uploadedText.slice(0, 2500)}\n\nDrafted Unit Alignment: ${draftedSummary}`,
    };
  }

  return {
    anchorType: 'drafted',
    anchorLabel: `Drafted Syllabus Matrix (${course.course_code} • Unit ${unit?.unit_number || 1})`,
    excerpt: draftedSummary.slice(0, 260),
    combinedSyllabusCopy: draftedSummary,
  };
}

function stripHtmlTags(input: string): string {
  return input.replace(/<[^>]*>/g, '').replace(/&quot;/g, '"').replace(/&amp;/g, '&').trim();
}

function reconstructOpenAlexAbstract(
  invertedIndex: Record<string, number[]> | null | undefined
): string {
  if (!invertedIndex || typeof invertedIndex !== 'object') return '';
  const words: string[] = [];
  for (const [word, positions] of Object.entries(invertedIndex)) {
    if (!Array.isArray(positions)) continue;
    for (const pos of positions) {
      if (pos < 80) {
        words[pos] = word;
      }
    }
  }
  return words.filter(Boolean).join(' ').trim();
}

async function fetchWithTimeout(url: string, timeoutMs = 4500): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function queryWikipediaWeb(
  searchQuery: string,
  usedKeys: Set<string>
): Promise<{
  sourceName: string;
  articleTitle: string;
  articleUrl: string;
  summary: string;
} | null> {
  try {
    const encoded = encodeURIComponent(searchQuery);
    const searchUrl = `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encoded}&srlimit=12&utf8=1&format=json&origin=*`;
    const res = await fetchWithTimeout(searchUrl, 4500);
    if (!res.ok) return null;
    const data = await res.json();
    const hits: Array<{ title: string; snippet?: string }> = data?.query?.search || [];
    if (hits.length === 0) return null;

    // Prefer an unused article so every click yields a brand-new scenario
    const unusedHits = hits.filter(
      (h) => !usedKeys.has(`wiki:${h.title.toLowerCase()}`)
    );
    const pool = unusedHits.length > 0 ? unusedHits : hits;
    const chosen = pool[Math.floor(Math.random() * Math.min(pool.length, 6))];

    const titleSlug = encodeURIComponent(chosen.title.replace(/ /g, '_'));
    const summaryUrl = `https://en.wikipedia.org/api/rest_v1/page/summary/${titleSlug}`;
    let summaryText = stripHtmlTags(chosen.snippet || '');
    let pageUrl = `https://en.wikipedia.org/wiki/${titleSlug}`;

    try {
      const sumRes = await fetchWithTimeout(summaryUrl, 3500);
      if (sumRes.ok) {
        const sumData = await sumRes.json();
        if (sumData?.extract && sumData.extract.length > 40) {
          summaryText = sumData.extract.slice(0, 420);
        }
        if (sumData?.content_urls?.desktop?.page) {
          pageUrl = sumData.content_urls.desktop.page;
        }
      }
    } catch {
      // Fallback to search snippet
    }

    if (!summaryText) return null;
    recordUsedWebSource(`wiki:${chosen.title.toLowerCase()}`);

    return {
      sourceName: 'World Wide Web • Wikipedia Knowledge Graph',
      articleTitle: chosen.title,
      articleUrl: pageUrl,
      summary: summaryText,
    };
  } catch {
    return null;
  }
}

async function queryOpenAlexWeb(
  searchQuery: string,
  usedKeys: Set<string>
): Promise<{
  sourceName: string;
  articleTitle: string;
  articleUrl: string;
  summary: string;
  publishedYear?: number;
} | null> {
  try {
    const encoded = encodeURIComponent(searchQuery);
    const url = `https://api.openalex.org/works?search=${encoded}&per-page=12&filter=has_abstract:true&sort=relevance_score:desc`;
    const res = await fetchWithTimeout(url, 4500);
    if (!res.ok) return null;
    const data = await res.json();
    const works: Array<any> = data?.results || [];
    if (works.length === 0) return null;

    const validWorks = works.filter((w) => w?.title && w?.abstract_inverted_index);
    if (validWorks.length === 0) return null;

    const unusedWorks = validWorks.filter(
      (w) => !usedKeys.has(`oa:${String(w.id || w.title).toLowerCase()}`)
    );
    const pool = unusedWorks.length > 0 ? unusedWorks : validWorks;
    const chosen = pool[Math.floor(Math.random() * Math.min(pool.length, 6))];

    const abstractText = reconstructOpenAlexAbstract(chosen.abstract_inverted_index).slice(0, 420);
    if (abstractText.length < 35) return null;

    const venue = chosen?.primary_location?.source?.display_name || 'Global Engineering Literature';
    const landingUrl =
      chosen?.doi ||
      chosen?.primary_location?.landing_page_url ||
      chosen?.id ||
      'https://openalex.org';

    recordUsedWebSource(`oa:${String(chosen.id || chosen.title).toLowerCase()}`);

    return {
      sourceName: `World Wide Web • ${venue}`,
      articleTitle: String(chosen.title),
      articleUrl: String(landingUrl),
      summary: abstractText,
      publishedYear: typeof chosen.publication_year === 'number' ? chosen.publication_year : undefined,
    };
  } catch {
    return null;
  }
}

/**
 * Fetches fresh real-world context from the World Wide Web (Wikipedia & OpenAlex)
 * strictly constrained to the uploaded or drafted syllabus topic.
 */
export async function fetchWebGroundedScenarioContext(params: {
  course: Course;
  unit?: SyllabusUnit;
  topicName: string;
  subtopics?: string[];
  customSyllabusText?: string;
}): Promise<WebScenarioReference> {
  const { course, unit, topicName, subtopics, customSyllabusText } = params;
  const anchor = buildSyllabusAnchor(course, unit, topicName, subtopics, customSyllabusText);
  const usedSet = new Set(getUsedWebSources());
  const angle = getNextSearchAngle();

  // Pick a rotating subtopic if available to diversify live web search queries across clicks
  const activeSubtopic =
    subtopics && subtopics.length > 0
      ? subtopics[Math.floor(Math.random() * subtopics.length)]
      : '';

  const cleanTopic = topicName.replace(/[()]/g, ' ').trim();
  const wikiQuery = `${cleanTopic} ${activeSubtopic || course.course_name} ${angle}`.trim();
  const openAlexQuery = `${cleanTopic} ${course.course_name} ${angle.split(' ').slice(0, 2).join(' ')}`.trim();

  // Query both public WWW knowledge sources concurrently
  const [wikiResult, openAlexResult] = await Promise.all([
    queryWikipediaWeb(wikiQuery, usedSet),
    queryOpenAlexWeb(openAlexQuery, usedSet),
  ]);

  // Alternate between live web providers when both succeed so students see rich variety
  const candidates = [wikiResult, openAlexResult].filter(Boolean) as Array<{
    sourceName: string;
    articleTitle: string;
    articleUrl: string;
    summary: string;
    publishedYear?: number;
  }>;

  if (candidates.length > 0) {
    const picked = candidates[Math.floor(Math.random() * candidates.length)];
    return {
      isLiveWeb: true,
      sourceName: picked.sourceName,
      articleTitle: picked.articleTitle,
      articleUrl: picked.articleUrl,
      summary: picked.summary,
      publishedYear: picked.publishedYear,
      searchQuery: wikiQuery,
      syllabusAnchorType: anchor.anchorType,
      syllabusAnchorLabel: anchor.anchorLabel,
      syllabusExcerpt: anchor.excerpt,
    };
  }

  // Graceful offline/network-blocked fallback strictly anchored to the syllabus
  return {
    isLiveWeb: false,
    sourceName: 'Global Curriculum Case Synthesizer (Offline Mode)',
    articleTitle: `${cleanTopic} — Applied ${course.course_name} Engineering Case`,
    summary: `Applied industry investigation of ${cleanTopic} (${unit?.title || course.course_name}) adhering strictly to ${anchor.anchorLabel}: ${anchor.excerpt}`,
    searchQuery: wikiQuery,
    syllabusAnchorType: anchor.anchorType,
    syllabusAnchorLabel: anchor.anchorLabel,
    syllabusExcerpt: anchor.excerpt,
  };
}

const LAB_ICONS: LabDefinition['iconName'][] = [
  'Sparkles',
  'Cpu',
  'Network',
  'Radio',
  'Activity',
  'Sliders',
  'Layers',
  'GitBranch',
  'Database',
  'ShieldCheck',
  'BrainCircuit',
  'Target',
];

function pickIconForCourse(course: Course, index: number): LabDefinition['iconName'] {
  const name = `${course.course_code} ${course.course_name}`.toLowerCase();
  if (name.includes('signal') || name.includes('ec')) return index % 2 === 0 ? 'Radio' : 'Activity';
  if (name.includes('database') || name.includes('dbms')) return 'Database';
  if (name.includes('network') || name.includes('cn')) return 'Network';
  if (name.includes('machine') || name.includes('ai')) return 'BrainCircuit';
  if (name.includes('thermo') || name.includes('mech')) return 'Gauge';
  return LAB_ICONS[index % LAB_ICONS.length];
}

export interface GenerateWebScenarioParams {
  course: Course;
  units: SyllabusUnit[];
  outcomes: CourseOutcome[];
  selectedUnitId: string | 'auto';
  selectedTopicId: string | 'auto';
  difficulty: DifficultyLevel;
  workspaceStyle: 'interactive_simulation' | 'case_study_paper';
  questionFormat?: AssessmentQuestionFormatMode;
  questionCount?: number;
  customSyllabusText?: string;
  existingScenarioCount: number;
  onProgress?: (status: string) => void;
}

/**
 * Generates a brand-new Scenario-Based Learning challenge every time,
 * fetching live World Wide Web context while staying strictly grounded
 * in the course's uploaded or drafted syllabus copy.
 */
export async function generateWebScenarioLabChallenge(
  params: GenerateWebScenarioParams
): Promise<{ challenge: Challenge; labCard: GeneratedScenarioLab }> {
  const {
    course,
    units,
    outcomes,
    selectedUnitId,
    selectedTopicId,
    difficulty,
    workspaceStyle,
    questionFormat = 'analytical_focus',
    questionCount = 10,
    customSyllabusText,
    existingScenarioCount,
    onProgress,
  } = params;

  onProgress?.('Reading uploaded / drafted syllabus copy...');

  // 1. Resolve target Unit & Topic from the syllabus (auto-rotating if "auto")
  const unit =
    selectedUnitId !== 'auto'
      ? units.find((u) => u.id === selectedUnitId) || units[0]
      : units[Math.floor(Math.random() * Math.max(1, units.length))];

  const topics = unit?.topics || [];
  const topic =
    selectedTopicId !== 'auto' && selectedUnitId !== 'auto'
      ? topics.find((t) => t.id === selectedTopicId) || topics[0]
      : topics[Math.floor(Math.random() * Math.max(1, topics.length))];

  const topicName = topic?.topic_name || unit?.title || course.course_name;
  const coId = unit?.course_outcomes?.[0] || outcomes[0]?.id || 'CO2';
  const matchedCo = outcomes.find((c) => c.id === coId || c.co_code === coId) || outcomes[0];

  // 2. Fetch live World Wide Web context strictly tied to this syllabus topic
  onProgress?.(`Searching World Wide Web for real-world "${topicName}" scenarios...`);
  const webRef = await fetchWebGroundedScenarioContext({
    course,
    unit,
    topicName,
    subtopics: topic?.subtopics,
    customSyllabusText,
  });

  // 3. Synthesize unique global + syllabus-grounded challenge
  onProgress?.(
    webRef.isLiveWeb
      ? `Synthesizing scenario from "${webRef.articleTitle.slice(0, 44)}..." aligned to ${course.course_code} syllabus...`
      : `Synthesizing unique global scenario aligned to ${course.course_code} syllabus...`
  );

  const enrichedSyllabusCopy = [
    customSyllabusText || course.syllabus_content || '',
    `[SYLLABUS ANCHOR — ${webRef.syllabusAnchorLabel}]`,
    webRef.syllabusExcerpt,
    `[WEB REAL-WORLD CONTEXT — ${webRef.articleTitle}]: ${webRef.summary}`,
  ]
    .filter(Boolean)
    .join('\n\n');

  const safeQuestionCount = Math.max(5, Math.min(50, Number(questionCount) || 10));

  const aiRes = await generatePracticalChallenge({
    courseId: course.id,
    courseCode: course.course_code,
    courseName: course.course_name,
    syllabusCopy: enrichedSyllabusCopy,
    syllabusUrl: course.syllabus_url,
    syllabusFilename: course.syllabus_filename,
    textbookCopy: course.textbook_content,
    textbookUrl: course.textbook_url,
    textbookFilename: course.textbook_filename,
    textbooks: course.textbooks,
    referenceBooks: course.reference_books,
    unitId: unit?.id || 'unit-1',
    unitTitle: unit?.title || 'Unit I',
    topicId: topic?.id || 'topic-1',
    topicName,
    coId: matchedCo?.id || coId,
    coCode: matchedCo?.co_code || 'CO2',
    bloomLevel: matchedCo?.bloom_level || 'Apply',
    difficulty,
    questionFormat,
    questionCount: safeQuestionCount,
    targetDepartment: course.department,
    targetDepartmentId: course.department_id,
    targetSemester: course.semester,
  });

  const baseChallenge = aiRes.challenge;
  const globalRegion = baseChallenge.global_region || 'Global Engineering Hub';
  const shortWebTitle = webRef.articleTitle.length > 52
    ? `${webRef.articleTitle.slice(0, 49)}...`
    : webRef.articleTitle;

  const uniqueTitle = webRef.isLiveWeb
    ? `${shortWebTitle}: ${topicName} Scenario (${globalRegion.split(',')[0]})`
    : baseChallenge.title;

  const webContextParagraph = webRef.isLiveWeb
    ? `Real-World Web Briefing (Source: ${webRef.sourceName}${
        webRef.publishedYear ? `, ${webRef.publishedYear}` : ''
      } — "${webRef.articleTitle}"): ${webRef.summary}`
    : webRef.summary;

  const syllabusConstraintLine = `Strictly bound to ${webRef.syllabusAnchorLabel} (${
    unit ? `Unit ${unit.unit_number}: ${unit.title}` : course.course_code
  } → ${topicName}).`;

  const combinedScenario = `${webContextParagraph}\n\n${baseChallenge.scenario}\n\n${syllabusConstraintLine}`;

  const learningResources = [
    ...(webRef.isLiveWeb && webRef.articleUrl
      ? [
          {
            title: `Live Web Reference: ${webRef.articleTitle} (${webRef.sourceName})`,
            type: 'World Wide Web Case Source',
            url_or_ref: webRef.articleUrl,
          },
        ]
      : []),
    {
      title: `${webRef.syllabusAnchorLabel} — ${unit ? `Unit ${unit.unit_number}: ${unit.title}` : course.course_code}`,
      type: webRef.syllabusAnchorType === 'uploaded' ? 'Uploaded Syllabus Copy' : 'Drafted Syllabus Copy',
      url_or_ref: course.syllabus_url || `${course.course_code} Official Syllabus`,
    },
    ...(baseChallenge.learning_resources || []),
  ];

  const finalChallengeId = `ch-sbl-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;

  const finalChallenge: Challenge = {
    ...baseChallenge,
    id: finalChallengeId,
    course_id: course.id,
    title: uniqueTitle,
    scenario: combinedScenario,
    problem_statement: `${baseChallenge.problem_statement} Incorporate technical evidence from "${webRef.articleTitle}" while remaining strictly within the ${course.course_code} syllabus scope (${topicName}).`,
    learning_resources: learningResources,
    // For interactive simulation style, omit structured question paper so WorkspaceContainer renders the interactive live simulator!
    questions: workspaceStyle === 'case_study_paper' ? baseChallenge.questions : undefined,
    status: 'published',
    is_assigned: false,
    assigned_by: 'Scenario-Based Learning Generator',
    created_at: new Date().toISOString(),
  };

  const interactiveTools =
    workspaceStyle === 'case_study_paper'
      ? [
          `${safeQuestionCount} Scenario Questions (1 Mark Each = ${safeQuestionCount} Marks)`,
          `Format: ${questionFormat.replace('_', ' ').toUpperCase()}`,
          `Live Web Anchor: ${shortWebTitle}`,
          `Syllabus Scope: Unit ${unit?.unit_number || 1} — ${topicName}`,
        ]
      : [
          `Interactive ${baseChallenge.challenge_type} Simulation Workspace`,
          `Live Web Case: ${shortWebTitle}`,
          `Syllabus Scope: Unit ${unit?.unit_number || 1} — ${topicName}`,
          `Region & SLA: ${globalRegion}`,
        ];

  const labCard: GeneratedScenarioLab = {
    id: `sbl-card-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`,
    labNumber: existingScenarioCount + 1,
    title: uniqueTitle,
    unit: unit ? `Unit ${unit.unit_number} — ${unit.title}` : `Unit I — ${course.course_name}`,
    unitNumber: unit?.unit_number || 1,
    co: matchedCo?.co_code || 'CO2',
    bloom: `${matchedCo?.bloom_level || 'Apply'} (${matchedCo?.level_indicator || 'L3'})`,
    scenarioTitle: `${globalRegion} • ${webRef.isLiveWeb ? 'Live Web Case Study' : 'Global Engineering Scenario'}`,
    scenarioDescription: `${webRef.summary.slice(0, 260)}${webRef.summary.length > 260 ? '...' : ''}`,
    interactiveTools,
    challengeType: baseChallenge.challenge_type,
    defaultChallengeId: finalChallengeId,
    iconName: pickIconForCourse(course, existingScenarioCount),
    color: 'cyan',
    isGenerated: true,
    generatedAt: new Date().toISOString(),
    difficulty,
    globalRegion,
    workspaceStyle,
    questionCount: workspaceStyle === 'case_study_paper' ? safeQuestionCount : undefined,
    webReference: webRef,
  };

  return { challenge: finalChallenge, labCard };
}
