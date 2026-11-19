import {
  AssessmentQuestionFormatMode,
  Challenge,
  ChallengeType,
  DifficultyLevel,
  RubricCriterion,
} from '../types';
import { SYLLABUS_UNITS, COURSE_OUTCOMES } from '../data/syllabusData';
import { generateStructuredQuestionPaper } from './questionBankGenerator';

export interface GenerateChallengeParams {
  courseId?: string;
  courseName?: string;
  courseCode?: string;
  syllabusCopy?: string;
  syllabusUrl?: string;
  syllabusFilename?: string;
  textbookCopy?: string;
  textbookUrl?: string;
  textbookFilename?: string;
  textbooks?: string[];
  referenceBooks?: string[];
  unitId: string;
  topicId: string;
  coId: string;
  difficulty: DifficultyLevel;
  challengeType?: ChallengeType;
  questionFormat?: AssessmentQuestionFormatMode;
  questionCount?: number;
  unitTitle?: string;
  topicName?: string;
  coCode?: string;
  bloomLevel?: string;
  dueDate?: string;
  targetDepartment?: string;
  targetDepartmentId?: string;
  targetSemester?: string;
  excludeScenarioKeys?: string[];
  batchIndex?: number;
}

export interface AIGenerationResponse {
  challenge: Challenge;
  provider: 'gemini' | 'openai' | 'curriculum_grounded_fallback';
  isLiveLLM: boolean;
  message?: string;
  scenarioKey?: string;
}

interface GlobalHub {
  id: string;
  region: string;
  organization: string;
  domain: string;
  compliance: string;
  scale: string;
}

interface ProblemArchetype {
  id: string;
  label: string;
  titlePrefix: string;
  trigger: string;
  directive: string;
  deliverableFocus: string;
}

const GLOBAL_ENGINEERING_HUBS: GlobalHub[] = [
  {
    id: 'tokyo-rail',
    region: 'Tokyo, Japan',
    organization: 'East Japan High-Speed Rail Telemetry Consortium',
    domain: 'autonomous rail signaling & high-frequency sensor diagnostics',
    compliance: 'JIS safety-critical real-time determinism standards',
    scale: '420,000 sensor packets/sec across 1,800 trackside nodes',
  },
  {
    id: 'zurich-bank',
    region: 'Zurich, Switzerland',
    organization: 'Alpine Cross-Border Clearing & Settlement Exchange',
    domain: 'low-latency interbank transaction ledger & cryptographic auditing',
    compliance: 'FINMA operational resilience & ISO 27001 controls',
    scale: '85,000 concurrent cross-border settlements/sec with 99.995% SLA',
  },
  {
    id: 'singapore-port',
    region: 'Singapore',
    organization: 'Tuas Automated Maritime Mega-Port Authority',
    domain: 'autonomous crane orchestration & maritime container routing',
    compliance: 'MPA maritime cyber-physical resilience framework',
    scale: '65 million TEU annual throughput with 1,200 autonomous vehicles',
  },
  {
    id: 'munich-ev',
    region: 'Munich, Germany',
    organization: 'Bavarian Mobility & EV Battery Digital-Twin Lab',
    domain: 'connected electric vehicle fleet telemetry & OTA firmware pipelines',
    compliance: 'UNECE R155 automotive cybersecurity & GDPR data residency',
    scale: '1.4 million connected vehicles streaming telemetry every 250ms',
  },
  {
    id: 'bengaluru-upi',
    region: 'Bengaluru, India',
    organization: 'National Real-Time Digital Payments & Smart Grid Hub',
    domain: 'federated instant-payment routing & peak festival load management',
    compliance: 'RBI strict data localization & PCI-DSS Level 1 verification',
    scale: '180,000 transactions/sec with sub-120ms end-to-end latency',
  },
  {
    id: 'london-nhs',
    region: 'London, United Kingdom',
    organization: 'Thames Distributed Clinical Diagnostics Network',
    domain: 'hospital ICU patient telemetry & real-time medical imaging pipelines',
    compliance: 'UK NHS DSPT clinical safety & HIPAA-equivalent audit trails',
    scale: '92 regional hospitals ingesting 14 TB of clinical streams daily',
  },
  {
    id: 'stockholm-grid',
    region: 'Stockholm, Sweden',
    organization: 'Nordic Clean-Energy Microgrid Balancing Authority',
    domain: 'wind/hydro renewable load forecasting & grid frequency control',
    compliance: 'EU NIS2 critical infrastructure directives',
    scale: '340 distributed substations balancing 18 GW dynamic power loads',
  },
  {
    id: 'silicon-cloud',
    region: 'Silicon Valley, USA',
    organization: 'Pacific Hyperscale Multi-Region Cloud Platform',
    domain: 'global container orchestration, multi-tenant isolation & edge routing',
    compliance: 'SOC 2 Type II & FedRAMP High multi-region isolation',
    scale: '62,000 compute nodes across 9 global availability zones',
  },
  {
    id: 'seoul-metro',
    region: 'Seoul, South Korea',
    organization: 'Han River 5G Edge Compute & Smart Metro Operations',
    domain: 'ultra-low-latency urban mobility analytics & edge video processing',
    compliance: 'K-ISMS national telecom & smart-city security guidelines',
    scale: '9.5 million daily commuters monitored across 3,400 edge gateways',
  },
  {
    id: 'toronto-bio',
    region: 'Toronto, Canada',
    organization: 'Ontario Precision Genomics & Oncology Compute Cluster',
    domain: 'distributed bioinformatics sequencing & federated clinical research',
    compliance: 'PHIPA patient confidentiality & reproducible scientific provenance',
    scale: '480 petabytes of genomic cohorts across 14 research institutes',
  },
  {
    id: 'dubai-aviation',
    region: 'Dubai, UAE',
    organization: 'Emirates Smart Airspace & Terminal Flow Command',
    domain: 'real-time flight corridor scheduling & biometric baggage routing',
    compliance: 'ICAO aviation continuity & zero-downtime airspace protocols',
    scale: '1,400 daily international flights with 250,000 passenger touchpoints/day',
  },
  {
    id: 'saopaulo-agro',
    region: 'São Paulo, Brazil',
    organization: 'Mercosur Continental Agro-Satellite & Cold-Chain Mesh',
    domain: 'satellite imagery ingestion & intermittent-connectivity field IoT',
    compliance: 'LGPD privacy regulations & export traceability certification',
    scale: '2.2 million agricultural sensor probes across remote broadband links',
  },
  {
    id: 'sydney-subsea',
    region: 'Sydney, Australia',
    organization: 'Tasman Subsea Cable & Marine Acoustic Observatory',
    domain: 'high-reliability submarine telemetry & real-time anomaly detection',
    compliance: 'Australian SOCI Act critical telecommunications standards',
    scale: '12,000 km fiber backbone with 400 Gbps continuous acoustic streams',
  },
  {
    id: 'amsterdam-water',
    region: 'Amsterdam, Netherlands',
    organization: 'North Sea Automated Flood-Barrier SCADA Network',
    domain: 'cyber-physical storm surge prediction & fail-safe actuator control',
    compliance: 'IEC 62443 industrial control system security standards',
    scale: '680 coastal telemetry stations requiring sub-second fault failover',
  },
  {
    id: 'helsinki-space',
    region: 'Helsinki, Finland',
    organization: 'Nordic Polar-Orbit Satellite Ground-Station Network',
    domain: 'delay-tolerant downlink scheduling & orbital telemetry processing',
    compliance: 'ESA space-link reliability & cryptographic payload verification',
    scale: '38 low-Earth-orbit satellites passing 160 contact windows daily',
  },
  {
    id: 'paris-aero',
    region: 'Paris, France',
    organization: 'European Avionics Verification & Flight-Test Center',
    domain: 'deterministic avionics software verification & digital simulation',
    compliance: 'DO-178C Level A aerospace verification traceability',
    scale: '110,000 automated hardware-in-the-loop verification runs/week',
  },
  {
    id: 'nairobi-fintech',
    region: 'Nairobi, Kenya',
    organization: 'East Africa Mobile Micro-Finance & Offline Sync Network',
    domain: 'partition-tolerant mobile wallets & SMS/edge transaction reconciliation',
    compliance: 'Central Bank digital currency settlement & anti-fraud controls',
    scale: '28 million active mobile wallets operating over variable 3G/4G links',
  },
  {
    id: 'austin-freight',
    region: 'Austin, USA',
    organization: 'Interstate Autonomous Freight & Warehouse Robotics Hub',
    domain: 'real-time fleet dispatch, edge inference & route re-optimization',
    compliance: 'DOT autonomous fleet telemetry & ISO 26262 functional safety',
    scale: '4,800 autonomous trucks coordinated across 120 fulfillment hubs',
  },
];

const PROBLEM_ARCHETYPES: ProblemArchetype[] = [
  {
    id: 'incident-postmortem',
    label: 'Production Incident & Root-Cause Redesign',
    titlePrefix: 'Incident Recovery & Redesign',
    trigger: 'an unexpected cascading outage during peak seasonal demand exposed structural flaws in how the system handles core workload transitions',
    directive: 'diagnose the exact failure root causes, quantify operational impact, and architect a permanent textbook-grounded fix',
    deliverableFocus: 'root-cause analysis, concrete remediation architecture, and regression prevention gates',
  },
  {
    id: 'greenfield-blueprint',
    label: 'Greenfield System Blueprint',
    titlePrefix: 'Architecture Blueprint',
    trigger: 'the engineering division has been commissioned to design a next-generation platform from scratch under aggressive delivery milestones',
    directive: 'establish a complete, verifiable engineering blueprint comparing competing textbook methodologies before implementation begins',
    deliverableFocus: 'formal system decomposition, quantitative trade-off matrices, and acceptance verification specs',
  },
  {
    id: 'peak-scale-overhaul',
    label: '10× Peak-Load Scalability Overhaul',
    titlePrefix: 'Scalability Engineering',
    trigger: 'projected international expansion will multiply peak traffic by 10× within two quarters, pushing current bottlenecks past saturation',
    directive: 're-engineer throughput, resource partitioning, and concurrency limits using formal capacity models from the course textbook',
    deliverableFocus: 'bottleneck isolation, quantitative scaling calculations, and load-verified architectural controls',
  },
  {
    id: 'security-compliance-audit',
    label: 'Security & Compliance Hardening Audit',
    titlePrefix: 'Security & Compliance Audit',
    trigger: 'an independent regulatory audit flagged critical vulnerabilities, boundary-check gaps, and unverifiable system guarantees',
    directive: 'conduct a rigorous technical audit, remediate every compliance gap, and establish mathematically/empirically testable safeguards',
    deliverableFocus: 'threat/gap inventory, hardened technical controls, and auditable verification evidence',
  },
  {
    id: 'zero-downtime-migration',
    label: 'Zero-Downtime Legacy Modernization',
    titlePrefix: 'Zero-Downtime Modernization',
    trigger: 'the organization must migrate mission-critical operations off a brittle legacy stack without interrupting live global users',
    directive: 'design a phased cutover strategy with dual-run verification, strict rollback triggers, and measurable invariants',
    deliverableFocus: 'phased cutover plan, consistency invariants, and automated rollback verification steps',
  },
  {
    id: 'fault-tolerance-drill',
    label: 'Fault-Tolerance & Edge-Case Verification',
    titlePrefix: 'Fault-Tolerance Verification',
    trigger: 'chaos engineering drills revealed silent data corruption and ungraceful degradation under network partitions and off-by-one boundary inputs',
    directive: 'engineer deterministic fault-containment boundaries, negative test coverage, and fail-safe recovery invariants',
    deliverableFocus: 'boundary-value fault matrix, resilience protocols, and deterministic recovery verification',
  },
  {
    id: 'latency-cost-optimization',
    label: 'Latency & Efficiency Optimization',
    titlePrefix: 'Performance Optimization',
    trigger: 'p99 tail latency has breached contractual SLAs while cloud/operational expenditure surged 42% above quarterly budget baselines',
    directive: 'profile systemic inefficiencies, quantify cost-vs-performance trade-offs, and optimize core algorithms and structures',
    deliverableFocus: 'quantitative efficiency calculations, optimized design parameters, and SLA verification benchmarks',
  },
  {
    id: 'disaster-recovery',
    label: 'Multi-Region Disaster Recovery Drill',
    titlePrefix: 'Resilience & Failover Drill',
    trigger: 'regional infrastructure disruption requires guaranteed continuity with strict Recovery Point Objective (RPO < 30s) and Recovery Time Objective (RTO < 2 min)',
    directive: 'design an active-active / failover engineering strategy backed by formal consistency and reliability analysis',
    deliverableFocus: 'failover topology, consistency trade-off justification, and end-to-end recovery runbook',
  },
];

const USED_SCENARIOS_KEY = 'skillscore_used_scenarios_v1';

function getUsedScenarioKeys(): string[] {
  try {
    const raw = localStorage.getItem(USED_SCENARIOS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function recordUsedScenarioKey(key: string): void {
  try {
    const existing = getUsedScenarioKeys();
    const updated = [key, ...existing.filter((k) => k !== key)].slice(0, 120);
    localStorage.setItem(USED_SCENARIOS_KEY, JSON.stringify(updated));
  } catch {
    // ignore storage quota errors
  }
}

function selectFreshGlobalScenario(excludeKeys: string[] = []): {
  hub: GlobalHub;
  archetype: ProblemArchetype;
  key: string;
} {
  const usedSet = new Set<string>([...getUsedScenarioKeys(), ...excludeKeys]);

  // Build all candidate (hub, archetype) pairs and filter out recently used ones
  const allPairs: Array<{ hub: GlobalHub; archetype: ProblemArchetype; key: string }> = [];
  for (const hub of GLOBAL_ENGINEERING_HUBS) {
    for (const archetype of PROBLEM_ARCHETYPES) {
      const key = `${hub.id}::${archetype.id}`;
      if (!usedSet.has(key)) {
        allPairs.push({ hub, archetype, key });
      }
    }
  }

  // Prefer hubs not used in the last 6 generations so consecutive clicks visit totally different countries
  const recentHubIds = new Set(
    [...excludeKeys, ...getUsedScenarioKeys().slice(0, 6)].map((k) => k.split('::')[0])
  );
  const freshHubPairs = allPairs.filter((p) => !recentHubIds.has(p.hub.id));
  const pool = freshHubPairs.length > 0 ? freshHubPairs : allPairs;

  let chosen: { hub: GlobalHub; archetype: ProblemArchetype; key: string };
  if (pool.length > 0) {
    chosen = pool[Math.floor(Math.random() * pool.length)];
  } else {
    const hub = GLOBAL_ENGINEERING_HUBS[Math.floor(Math.random() * GLOBAL_ENGINEERING_HUBS.length)];
    const archetype = PROBLEM_ARCHETYPES[Math.floor(Math.random() * PROBLEM_ARCHETYPES.length)];
    chosen = { hub, archetype, key: `${hub.id}::${archetype.id}` };
  }

  recordUsedScenarioKey(chosen.key);
  return chosen;
}

/**
 * Automatically selects the most suitable interactive workspace engine
 * based on the course domain, syllabus unit, and selected topic.
 */
export function resolveAutoChallengeType(params: {
  courseCode?: string;
  courseName?: string;
  unitTitle?: string;
  topicName?: string;
}): ChallengeType {
  const combined = `${params.courseCode || ''} ${params.courseName || ''} ${params.unitTitle || ''} ${params.topicName || ''}`.toLowerCase();

  if (/(dsp|signal|filter|fourier|fft|fir|iir|z-transform|spectrum|wavelet|sampling)/.test(combined)) {
    return 'DSP Filter';
  }
  if (/(machine learning|deep learning|neural|imbalance|smote|classification|regression|cnn|rnn|transformer|p22ai|artificial intelligence)/.test(combined)) {
    return 'Machine Learning Imbalance';
  }
  if (/(database|dbms|sql|acid|concurrency|b-tree|indexing|transaction|big data|hadoop|spark|nosql|mapreduce|p22cs502|p22cs702)/.test(combined)) {
    return 'DBMS Concurrency';
  }
  if (/(network|subnet|vlsm|vlan|firewall|acl|routing|tcp|ip|cryptography|cipher|rsa|aes|tls|ssl|cloud|kubernetes|docker|vpc|virtualization|p22cs503|p22cs701|p22cs703)/.test(combined)) {
    return 'Network Topology';
  }
  if (/(thermo|rankine|steam|turbine|entropy|enthalpy|boiler|carnot|heat|p22me)/.test(combined)) {
    return 'Thermodynamics Cycle';
  }
  if (/(requirement|stakeholder|srs|moscow|elicitation|feasibility)/.test(combined)) {
    return 'Requirements Analysis';
  }
  if (/(test|bva|boundary|equivalence|tdd|verification|validation|regression|quality assurance)/.test(combined)) {
    return 'Software Testing';
  }
  if (/(earned value|evm|cpi|spi|budget|cost variance|schedule variance|estimation|cocomo)/.test(combined)) {
    return 'Earned Value Management';
  }
  if (/(risk|hazard|mitigation|contingency|exposure|rmmm)/.test(combined)) {
    return 'Risk Management';
  }
  if (/(conflict|mediation|team|leadership|negotiation|people management)/.test(combined)) {
    return 'Conflict Management';
  }
  if (/(configuration|scm|version|git|ccb|change control|release|devops|ci\/cd)/.test(combined)) {
    return 'Configuration Management';
  }
  if (/(lean|waste|kanban|value stream)/.test(combined)) {
    return 'Lean Software Development';
  }
  if (/(process model|waterfall|spiral|incremental|sdlc|life cycle|lifecycle)/.test(combined)) {
    return 'Process Model Selection';
  }
  if (/(agile|scrum|sprint|xp|extreme programming|user stor)/.test(combined)) {
    return 'Agile Decision Making';
  }
  if (/(design|uml|architecture|pattern|object-oriented|solid|class diagram|component|data structure|algorithm)/.test(combined)) {
    return 'Software Design';
  }

  return 'Software Design';
}

/**
 * Extracts a relevant excerpt from uploaded textbook or syllabus text,
 * rotating across lines on batchIndex so consecutive generations cover different syllabus/textbook details.
 */
function extractRelevantExcerpt(
  sourceText?: string,
  topicName?: string,
  unitTitle?: string,
  batchIndex: number = 0
): string | null {
  if (!sourceText || !sourceText.trim()) return null;

  const lines = sourceText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 15 && !l.startsWith('[Parsed from'));

  if (lines.length === 0) return null;

  const keywords = `${topicName || ''} ${unitTitle || ''}`
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length > 3);

  const scored = lines.map((line, idx) => {
    const lower = line.toLowerCase();
    const score = keywords.reduce((acc, kw) => acc + (lower.includes(kw) ? 1 : 0), 0);
    return { line, score, idx };
  });

  scored.sort((a, b) => b.score - a.score);
  const matching = scored.filter((s) => s.score > 0);
  const pool = matching.length > 0 ? matching : scored;

  const picked = pool[batchIndex % pool.length];
  return picked.line.slice(0, 280);
}

export async function generatePracticalChallenge(
  params: GenerateChallengeParams
): Promise<AIGenerationResponse> {
  const { unitId, topicId, coId } = params;

  const unit = SYLLABUS_UNITS.find((u) => u.id === unitId);
  const topic = unit?.topics.find((t) => t.id === topicId);
  const co = COURSE_OUTCOMES.find((c) => c.id === coId);

  // Automatically resolve the workspace engine
  const resolvedChallengeType =
    params.challengeType ||
    resolveAutoChallengeType({
      courseCode: params.courseCode,
      courseName: params.courseName,
      unitTitle: params.unitTitle || unit?.title,
      topicName: params.topicName || topic?.topic_name,
    });

  // Always pick a fresh, non-repeating global scenario
  const globalScenario = selectFreshGlobalScenario(params.excludeScenarioKeys || []);

  const resolvedParams: GenerateChallengeParams & { challengeType: ChallengeType } = {
    ...params,
    challengeType: resolvedChallengeType,
  };

  // Check if an external LLM key is configured
  const geminiKey = import.meta.env.VITE_GEMINI_API_KEY;
  const openaiKey = import.meta.env.VITE_OPENAI_API_KEY;

  if (geminiKey) {
    try {
      const liveChallenge = await callGeminiAPI(resolvedParams, unit, topic, co, globalScenario, geminiKey);
      if (liveChallenge) {
        return {
          challenge: liveChallenge,
          provider: 'gemini',
          isLiveLLM: true,
          scenarioKey: globalScenario.key,
          message: `Generated unique ${globalScenario.hub.region} challenge via Gemini grounded in textbook & syllabus.`,
        };
      }
    } catch (err) {
      console.warn('Gemini API call failed, falling back to textbook-grounded engine:', err);
    }
  } else if (openaiKey) {
    try {
      const liveChallenge = await callOpenAIAPI(resolvedParams, unit, topic, co, globalScenario, openaiKey);
      if (liveChallenge) {
        return {
          challenge: liveChallenge,
          provider: 'openai',
          isLiveLLM: true,
          scenarioKey: globalScenario.key,
          message: `Generated unique ${globalScenario.hub.region} challenge via OpenAI grounded in textbook & syllabus.`,
        };
      }
    } catch (err) {
      console.warn('OpenAI API call failed, falling back to textbook-grounded engine:', err);
    }
  }

  const challenge = buildGlobalTextbookChallenge(resolvedParams, unit, topic, co, globalScenario);

  return {
    challenge,
    provider: 'curriculum_grounded_fallback',
    isLiveLLM: false,
    scenarioKey: globalScenario.key,
    message: `Generated fresh global challenge (${globalScenario.hub.region}) grounded in textbook & syllabus.`,
  };
}

/**
 * Generates multiple completely distinct global textbook- & syllabus-grounded assessments in one batch.
 */
export async function generateMultiplePracticalChallenges(
  params: GenerateChallengeParams,
  count: number
): Promise<AIGenerationResponse[]> {
  const safeCount = Math.max(1, Math.min(10, Math.floor(count)));
  const results: AIGenerationResponse[] = [];
  const usedInBatch: string[] = [...(params.excludeScenarioKeys || [])];

  for (let i = 0; i < safeCount; i++) {
    const res = await generatePracticalChallenge({
      ...params,
      excludeScenarioKeys: usedInBatch,
      batchIndex: i,
    });
    if (res.scenarioKey) {
      usedInBatch.push(res.scenarioKey);
    }
    results.push(res);
  }

  return results;
}

// ----------------------------------------------------
// GLOBAL TEXTBOOK- & SYLLABUS-GROUNDED GENERATOR
// ----------------------------------------------------
function buildGlobalTextbookChallenge(
  params: GenerateChallengeParams & { challengeType: ChallengeType },
  unit: any,
  topic: any,
  co: any,
  globalScenario: { hub: GlobalHub; archetype: ProblemArchetype; key: string }
): Challenge {
  const { hub, archetype } = globalScenario;
  const topicName = params.topicName || topic?.topic_name || 'Core Curriculum Concept';
  const unitTitle = params.unitTitle || unit?.title || 'Curriculum Unit';
  const coCode = params.coCode || co?.co_code || 'CO2';
  const bloomLevel = params.bloomLevel || co?.bloom_level || 'Apply';
  const courseId = params.courseId || 'course-p22cs501';
  const courseCode = params.courseCode || 'P22CS501';
  const courseName = params.courseName || 'Engineering Core Course';
  const batchIdx = params.batchIndex || 0;

  // Primary & reference textbook resolution
  const cleanedTextbookFilename = params.textbookFilename
    ? params.textbookFilename.replace(/\.(pdf|docx|txt|epub|md)$/i, '').replace(/[_-]+/g, ' ')
    : null;
  const primaryTextbook =
    (params.textbooks && params.textbooks.length > 0
      ? params.textbooks[batchIdx % params.textbooks.length]
      : null) ||
    cleanedTextbookFilename ||
    `Prescribed Textbook for ${courseName} (${courseCode})`;
  const secondaryReference =
    params.referenceBooks && params.referenceBooks.length > 0
      ? params.referenceBooks[batchIdx % params.referenceBooks.length]
      : null;

  const textbookExcerpt = extractRelevantExcerpt(params.textbookCopy, topicName, unitTitle, batchIdx);
  const syllabusExcerpt = extractRelevantExcerpt(params.syllabusCopy, topicName, unitTitle, batchIdx);

  // Fresh quantitative telemetry parameters per generation so no two problems share identical numbers
  const latencyMs = [45, 75, 95, 120, 150, 180, 220][Math.floor(Math.random() * 7)];
  const availabilitySla = ['99.9%', '99.95%', '99.99%', '99.995%'][Math.floor(Math.random() * 4)];
  const windowWeeks = [4, 6, 8, 10, 12][Math.floor(Math.random() * 5)];

  const difficultyFraming: Record<DifficultyLevel, { focus: string; constraint: string }> = {
    Beginner: {
      focus: 'foundational textbook principles, clear structured formulation, and baseline verification',
      constraint: `a ${windowWeeks}-week milestone window with ${availabilitySla} availability targets`,
    },
    Intermediate: {
      focus: 'practical engineering trade-offs, quantitative modeling, and textbook methodology selection',
      constraint: `sub-${latencyMs}ms latency limits, ${availabilitySla} SLA obligations, and ${hub.compliance}`,
    },
    Advanced: {
      focus: 'multi-constraint system optimization, failure-mode edge cases, and rigorous architectural defense',
      constraint: `strict sub-${latencyMs}ms p99 latency under peak traffic, ${availabilitySla} zero-downtime resilience, and ${hub.compliance}`,
    },
  };

  const diff = difficultyFraming[params.difficulty] || difficultyFraming.Intermediate;

  // Unique, globally contextualized title
  const title = `${hub.region.split(',')[0]} ${archetype.titlePrefix}: ${topicName} (${courseCode})`;

  const textbookExcerptClause = textbookExcerpt
    ? ` Grounded directly in the prescribed textbook excerpt ("${textbookExcerpt}"),`
    : '';
  const syllabusExcerptClause = syllabusExcerpt
    ? ` aligned with the official syllabus scope ("${syllabusExcerpt}"),`
    : '';

  const scenario = `In ${hub.region}, the ${hub.organization} operates a mission-critical platform for ${hub.domain} at a scale of ${hub.scale}. Recently, ${archetype.trigger}.${textbookExcerptClause}${syllabusExcerptClause} Framed using "${primaryTextbook}" under ${courseCode} (${courseName} — ${unitTitle}), your engineering team must resolve this ${topicName} challenge while satisfying ${diff.constraint}.`;

  const problemStatement = `Act as Lead Systems Engineer for ${hub.organization} (${hub.region}). Using "${primaryTextbook}" as your authoritative technical reference for ${topicName} (${unitTitle}), ${archetype.directive}. Focus on ${diff.focus}, delivering ${archetype.deliverableFocus} aligned with ${coCode} (Bloom Level: ${bloomLevel}).`;

  const tasks = buildGlobalTextbookTasks(
    params.challengeType,
    topicName,
    unitTitle,
    primaryTextbook,
    hub,
    archetype,
    params.difficulty
  );

  const shortBook = primaryTextbook.split('—')[0].split('-')[0].trim().slice(0, 42);
  const expectedCompetencies: string[] = [
    `${topicName} Mastery (${courseCode})`,
    `Textbook Framework Application (${shortBook})`,
    `${archetype.label} (${hub.region.split(',')[0]})`,
    `${bloomLevel}-Level Quantitative Trade-off Reasoning (${coCode})`,
  ];

  const evidenceRequirements: string[] = [
    `Explicit application of principles and terminology from "${primaryTextbook}" to ${topicName} in the ${hub.region} scenario`,
    `Concrete ${archetype.deliverableFocus} satisfying ${hub.compliance}`,
    `Clear alignment with Course Learning Outcome ${coCode} at Bloom's ${bloomLevel} level`,
  ];

  const defaultRubric: RubricCriterion[] = [
    {
      id: `crit-gen-1`,
      name: 'Textbook Concept Fidelity & Syllabus Grounding',
      description: `Accurate application of ${topicName} principles from "${primaryTextbook}" to the ${hub.region} problem.`,
      weight: 30,
      required_evidence: `Direct mapping of textbook concepts from "${primaryTextbook}" to ${hub.organization}'s operational constraints.`,
      scoring_guidance: 'Evaluate whether textbook principles are applied rigorously to the global scenario rather than recited generically.',
      levels: {
        excellent: 'Flawlessly applies prescribed textbook methodology and syllabus unit concepts to the scenario constraints.',
        good: 'Accurately applies prescribed textbook concepts with clear practical understanding.',
        developing: 'Mentions textbook concepts superficially without adapting them to scenario constraints.',
        needs_improvement: 'Misapplies or omits core concepts from the textbook and syllabus unit.',
      },
    },
    {
      id: `crit-gen-2`,
      name: `${archetype.titlePrefix} & Trade-off Justification`,
      description: `Rigor of engineering decisions, compliance awareness (${hub.compliance}), and alternative analysis.`,
      weight: 30,
      required_evidence: 'Documented quantitative rationale comparing chosen approach against textbook alternatives.',
      scoring_guidance: 'Reward quantitative justification, explicit trade-offs, and realistic operational constraints.',
      levels: {
        excellent: 'Incisive trade-off analysis directly addressing scale, compliance, and textbook criteria.',
        good: 'Clear justification with sound engineering logic.',
        developing: 'Presents decisions without exploring trade-offs or alternative options.',
        needs_improvement: 'Arbitrary decisions lacking technical justification.',
      },
    },
    {
      id: `crit-gen-3`,
      name: 'Completeness & Verifiable Workspace Artifacts',
      description: `Thoroughness of required ${archetype.deliverableFocus} inside the practical workspace.`,
      weight: 25,
      required_evidence: 'Completed workspace fields with concrete, verifiable metrics and parameters.',
      scoring_guidance: 'Verify every required task has a corresponding measurable artifact.',
      levels: {
        excellent: 'All workspace sections thoroughly populated with precise, verifiable engineering artifacts.',
        good: 'All mandatory sections completed with clear, testable outputs.',
        developing: 'Minor omissions in specifications or justifications.',
        needs_improvement: 'Significant gaps or missing mandatory components.',
      },
    },
    {
      id: `crit-gen-4`,
      name: 'Technical Precision & Outcome Alignment',
      description: `Clarity, precision, and alignment with ${coCode} (${bloomLevel}).`,
      weight: 15,
      required_evidence: 'Accurate technical terminology, coherent formatting, and explicit verification criteria.',
      scoring_guidance: 'Assess clarity, structure, and adherence to engineering documentation standards.',
      levels: {
        excellent: 'Publication-grade technical communication using exact textbook terminology.',
        good: 'Clear, well-structured professional communication.',
        developing: 'Informal or slightly ambiguous phrasing.',
        needs_improvement: 'Poor communication or disorganized structure.',
      },
    },
  ];

  const learningResources: Array<{ title: string; type: string; url_or_ref: string }> = [
    {
      title: `Primary Textbook: ${primaryTextbook}`,
      type: 'Prescribed Textbook',
      url_or_ref: params.textbookUrl || params.textbookFilename || `${courseCode} Prescribed Textbook`,
    },
  ];

  if (secondaryReference) {
    learningResources.push({
      title: `Reference Book: ${secondaryReference}`,
      type: 'Reference Literature',
      url_or_ref: `${courseCode} Reference Reading`,
    });
  }

  if (params.syllabusFilename || params.syllabusUrl || params.syllabusCopy) {
    learningResources.push({
      title: params.syllabusFilename
        ? `Official Syllabus: ${params.syllabusFilename}`
        : `Official Syllabus (${courseCode} — ${unitTitle})`,
      type: 'Curriculum Syllabus Copy',
      url_or_ref: params.syllabusUrl || `PESCE ${courseCode} Syllabus`,
    });
  }

  const formatMode: AssessmentQuestionFormatMode = params.questionFormat || 'mixed';
  const generatedQuestions = generateStructuredQuestionPaper({
    courseCode,
    courseName,
    unitTitle,
    topicName,
    primaryTextbook,
    syllabusCopy: params.syllabusCopy,
    textbookCopy: params.textbookCopy,
    difficulty: params.difficulty,
    formatMode,
    questionCount: params.questionCount,
    globalRegion: hub.region,
    organization: hub.organization,
    domainContext: hub.domain,
    compliance: hub.compliance,
    scale: hub.scale,
    batchIndex: batchIdx,
  });

  return {
    id: `ch-gen-${Date.now()}-${batchIdx}-${Math.random().toString(36).substring(2, 6)}`,
    course_id: courseId,
    unit_id: params.unitId,
    topic_id: params.topicId,
    co_id: params.coId,
    title,
    scenario,
    problem_statement: problemStatement,
    learning_objective: `Apply ${topicName} concepts from "${primaryTextbook}" (Bloom: ${bloomLevel}) to resolve ${archetype.label.toLowerCase()} in ${hub.region}, aligned with ${coCode}.`,
    difficulty: params.difficulty,
    challenge_type: params.challengeType,
    question_format: formatMode,
    questions: generatedQuestions,
    tasks,
    expected_competencies: expectedCompetencies,
    evidence_requirements: evidenceRequirements,
    rubric: defaultRubric,
    common_mistakes: [
      `Reciting definitions from "${primaryTextbook}" without adapting them to ${hub.organization}'s scale (${hub.scale}).`,
      `Overlooking ${hub.compliance} or omitting measurable verification thresholds.`,
    ],
    expected_solution_characteristics: [
      `Directly grounded in "${primaryTextbook}" and ${unitTitle} syllabus principles.`,
      `Produces verifiable ${archetype.deliverableFocus} tailored to ${hub.region}.`,
    ],
    suggested_follow_up_competency: `${unitTitle} — Global Case Application`,
    hints: [
      `Consult "${primaryTextbook}" on ${topicName} for core formulas, architecture patterns, and boundary conditions.`,
      `Account for ${hub.organization}'s scale (${hub.scale}) and ${hub.compliance}.`,
      `Focus your deliverable on ${archetype.deliverableFocus}.`,
      ...(secondaryReference ? [`Cross-check edge cases with reference text: ${secondaryReference}.`] : []),
    ],
    learning_resources: learningResources,
    status: 'published',
    is_assigned: true,
    assigned_at: new Date().toISOString(),
    assigned_by: 'Faculty Instructor',
    due_date: params.dueDate,
    target_department: params.targetDepartment,
    target_department_id: params.targetDepartmentId,
    target_semester: params.targetSemester,
    global_region: hub.region,
    created_at: new Date().toISOString(),
  };
}

function buildGlobalTextbookTasks(
  challengeType: ChallengeType,
  topicName: string,
  unitTitle: string,
  primaryTextbook: string,
  hub: GlobalHub,
  archetype: ProblemArchetype,
  difficulty: DifficultyLevel
): string[] {
  const shortBook = primaryTextbook.split('—')[0].split('-')[0].trim();
  const city = hub.region.split(',')[0];

  switch (challengeType) {
    case 'DSP Filter':
      return [
        `Apply the digital filter formulation from "${shortBook}" to specify cutoff frequencies and attenuation targets for ${city}'s ${topicName} pipeline.`,
        `Evaluate windowing functions (Hamming, Hanning, Blackman) to suppress spectral leakage under ${hub.scale}.`,
        'Verify linear-phase response and inspect Z-plane pole-zero placement for BIBO stability.',
        `Document ${archetype.deliverableFocus} demonstrating compliance with ${hub.compliance}.`,
      ];
    case 'Machine Learning Imbalance':
      return [
        `Using the evaluation methodology in "${shortBook}", perform ${archetype.label.toLowerCase()} on ${city}'s ${topicName} model.`,
        'Calibrate classification decision thresholds and resampling strategies (e.g., SMOTE) to optimize minority-class recall.',
        'Select and justify a cost-sensitive loss formulation (Weighted Cross-Entropy vs Focal Loss).',
        `Analyze confusion matrix trade-offs and document ${archetype.deliverableFocus} for ${hub.organization}.`,
      ];
    case 'DBMS Concurrency':
      return [
        `Apply transaction & indexing theory from "${shortBook}" to solve ${archetype.label.toLowerCase()} for ${topicName} at ${hub.organization}.`,
        `Select the appropriate ANSI SQL isolation level and trace concurrent schedules under ${hub.scale}.`,
        'Formulate locking rules and verify wait-for graphs to eliminate circular deadlocks and anomalies.',
        `Compare B-Tree index I/O costs against sequential scans and deliver ${archetype.deliverableFocus}.`,
      ];
    case 'Network Topology':
      return [
        `Apply architectural & security models from "${shortBook}" to resolve ${archetype.label.toLowerCase()} for ${topicName} in ${hub.region}.`,
        `Design non-overlapping addressing/partitioning boundaries engineered for ${hub.scale}.`,
        `Formulate strict access control / firewall policy rules satisfying ${hub.compliance}.`,
        `Verify end-to-end packet flow, failover resilience, and ${archetype.deliverableFocus} aligned with ${unitTitle}.`,
      ];
    case 'Thermodynamics Cycle':
      return [
        `Use the thermodynamic cycle equations from "${shortBook}" to execute ${archetype.label.toLowerCase()} for ${topicName} (${city}).`,
        'Tune operating pressure, superheat temperature, and reheat ratios while maintaining safe exhaust steam quality.',
        'Plot and verify state transitions on the Temperature-Entropy (T-s) diagram.',
        `Compute net work output and thermal efficiency, documenting ${archetype.deliverableFocus}.`,
      ];
    case 'Requirements Analysis':
      return [
        `Apply the requirements framework from "${shortBook}" to analyze ${hub.organization}'s stakeholders for ${topicName}.`,
        `Classify Functional and Non-Functional requirements addressing ${hub.compliance}.`,
        'Disambiguate vague statements into quantitative, testable SLA thresholds.',
        `Assign MoSCoW priorities with explicit trade-offs and deliver ${archetype.deliverableFocus}.`,
      ];
    case 'Software Testing':
      return [
        `Design a ${archetype.titlePrefix.toLowerCase()} test strategy for ${city}'s ${topicName} platform grounded in "${shortBook}".`,
        'Construct structured test cases with preconditions, inputs, execution steps, and expected outcomes.',
        'Apply Boundary Value Analysis (BVA) and Equivalence Partitioning to expose off-by-one defects.',
        `Include negative fault-injection test cases verifying ${hub.compliance} and ${archetype.deliverableFocus}.`,
      ];
    case 'Earned Value Management':
      return [
        `Apply the Earned Value Management formulas from "${shortBook}" to audit ${hub.organization}'s ${topicName} initiative.`,
        'Extract and verify baseline Planned Value (PV), Earned Value (EV), and Actual Cost (AC).',
        'Compute Cost Variance (CV), Schedule Variance (SV), CPI, and SPI accurately.',
        `Interpret cost/schedule health and deliver ${archetype.deliverableFocus}.`,
      ];
    case 'Risk Management':
      return [
        `Identify key technical, operational, and compliance risks (${hub.compliance}) for ${topicName} using "${shortBook}".`,
        'Rate Probability and Impact scores and compute Risk Exposure (P × I) priority rankings.',
        `Formulate proactive mitigation controls scaled for ${hub.scale}.`,
        `Define reactive contingency fallback protocols and ${archetype.deliverableFocus}.`,
      ];
    case 'Conflict Management':
      return [
        `Diagnose engineering & stakeholder conflict root causes in ${hub.organization}'s ${topicName} rollout using "${shortBook}".`,
        'Select and justify a collaborative conflict resolution model.',
        'Outline a structured mediation plan balancing velocity, reliability, and compliance.',
        `Establish objective engineering quality gates delivering ${archetype.deliverableFocus}.`,
      ];
    case 'Configuration Management':
      return [
        `Establish a configuration management baseline for ${hub.organization}'s ${topicName} release pipeline following "${shortBook}".`,
        'Define branch protection, Semantic Versioning (SemVer), and merge governance rules.',
        `Design a Change Control Board (CCB) audit workflow aligned with ${hub.compliance}.`,
        `Specify automated CI/CD regression and rollback gates delivering ${archetype.deliverableFocus}.`,
      ];
    case 'Process Model Selection':
    case 'Agile Decision Making':
    case 'Lean Software Development':
      return [
        `Evaluate process model trade-offs for ${hub.organization} (${city}) on ${topicName} using criteria from "${shortBook}".`,
        `Select and justify the optimal lifecycle/iterative model balancing ${hub.compliance} with delivery velocity.`,
        'Construct an actionable iteration/sprint plan with prioritized deliverables and estimation metrics.',
        `Define a mid-cycle change-control protocol delivering ${archetype.deliverableFocus}.`,
      ];
    case 'Software Design':
    default:
      return [
        `Decompose ${city}'s ${topicName} problem into clean modular components following design principles in "${shortBook}".`,
        `Specify core interfaces, attributes, operations, and relationships engineered for ${hub.scale}.`,
        `Evaluate architectural trade-offs (coupling, cohesion, scalability) under ${difficulty.toLowerCase()} constraints and ${hub.compliance}.`,
        `Document verifiable acceptance criteria and ${archetype.deliverableFocus} demonstrating mastery of ${unitTitle}.`,
      ];
  }
}

// Optional live LLM API connectors
async function callGeminiAPI(
  params: GenerateChallengeParams & { challengeType: ChallengeType },
  unit: any,
  topic: any,
  co: any,
  globalScenario: { hub: GlobalHub; archetype: ProblemArchetype; key: string },
  apiKey: string
): Promise<Challenge | null> {
  const { hub, archetype } = globalScenario;
  const courseName = params.courseName || 'Engineering Core Course';
  const courseCode = params.courseCode || 'P22CS501';
  const textbooksList =
    params.textbooks && params.textbooks.length > 0
      ? `\n- Prescribed Textbooks:\n  ${params.textbooks.map((t) => `* ${t}`).join('\n  ')}`
      : '';
  const refBooksList =
    params.referenceBooks && params.referenceBooks.length > 0
      ? `\n- Reference Books:\n  ${params.referenceBooks.map((r) => `* ${r}`).join('\n  ')}`
      : '';
  const syllabusDocGrounding = params.syllabusCopy
    ? `\n\nOFFICIAL UPLOADED SYLLABUS COPY CONTENT:\n"""\n${params.syllabusCopy.substring(0, 3000)}\n"""`
    : params.syllabusUrl
    ? `\n\nOFFICIAL SYLLABUS REFERENCE LINK: ${params.syllabusUrl}`
    : '';
  const textbookDocGrounding = params.textbookCopy
    ? `\n\nPRESCRIBED TEXTBOOK EXCERPT / CHAPTER CONTENT:\n"""\n${params.textbookCopy.substring(0, 3000)}\n"""`
    : params.textbookUrl
    ? `\n\nPRESCRIBED TEXTBOOK REFERENCE LINK: ${params.textbookUrl}`
    : '';

  const prompt = `You are an expert Professor authoring a BRAND-NEW, unique global practical assessment challenge for P.E.S. College of Engineering (Course: ${courseCode} - ${courseName}).
Ground your output strictly in the prescribed textbook(s), syllabus copy, and unique international case setting below:
- Global Setting: ${hub.region} — ${hub.organization} (${hub.domain}, scale: ${hub.scale}, compliance: ${hub.compliance})
- Problem Archetype: ${archetype.label} (${archetype.trigger})
- Course: ${courseCode} - ${courseName}
- Unit: ${params.unitTitle || unit?.title}
- Topic: ${params.topicName || topic?.topic_name}
- Course Outcome: ${params.coCode || co?.co_code} (${co?.description || ''})
- Bloom Level: ${params.bloomLevel || co?.bloom_level || 'Apply'}
- Difficulty: ${params.difficulty}
- Auto-Assigned Workspace Engine: ${params.challengeType}${textbooksList}${refBooksList}${syllabusDocGrounding}${textbookDocGrounding}

MANDATORY INSTRUCTIONS:
1. Frame a completely novel engineering scenario set in ${hub.region} at ${hub.organization} (never repeat generic textbook examples).
2. Ground the scenario, problem statement, tasks, hints, and rubric explicitly in the prescribed textbook(s) and syllabus copy above.
Return ONLY valid JSON matching this schema:
{
  "title": "string",
  "scenario": "string",
  "problem_statement": "string",
  "learning_objective": "string",
  "tasks": ["string"],
  "expected_competencies": ["string"],
  "evidence_requirements": ["string"],
  "rubric": [
    {
      "id": "crit-1",
      "name": "string",
      "description": "string",
      "weight": 25,
      "required_evidence": "string",
      "scoring_guidance": "string",
      "levels": {
        "excellent": "string",
        "good": "string",
        "developing": "string",
        "needs_improvement": "string"
      }
    }
  ],
  "common_mistakes": ["string"],
  "hints": ["string"]
}`;

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { responseMimeType: 'application/json' },
      }),
    }
  );

  if (!response.ok) throw new Error(`Gemini HTTP error ${response.status}`);
  const data = await response.json();
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) return null;

  const parsed = JSON.parse(text);
  return {
    id: `ch-gemini-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`,
    course_id: params.courseId || 'course-p22cs501',
    unit_id: params.unitId,
    topic_id: params.topicId,
    co_id: params.coId,
    title: parsed.title,
    scenario: parsed.scenario,
    problem_statement: parsed.problem_statement,
    learning_objective: parsed.learning_objective,
    difficulty: params.difficulty,
    challenge_type: params.challengeType,
    tasks: parsed.tasks || [],
    expected_competencies: parsed.expected_competencies || [],
    evidence_requirements: parsed.evidence_requirements || [],
    rubric: parsed.rubric || [],
    common_mistakes: parsed.common_mistakes || [],
    hints: parsed.hints || [],
    status: 'draft',
    due_date: params.dueDate,
    target_department: params.targetDepartment,
    target_department_id: params.targetDepartmentId,
    target_semester: params.targetSemester,
    global_region: hub.region,
    created_at: new Date().toISOString(),
  };
}

async function callOpenAIAPI(
  params: GenerateChallengeParams & { challengeType: ChallengeType },
  unit: any,
  topic: any,
  co: any,
  globalScenario: { hub: GlobalHub; archetype: ProblemArchetype; key: string },
  apiKey: string
): Promise<Challenge | null> {
  const { hub, archetype } = globalScenario;
  const courseName = params.courseName || 'Engineering Core Course';
  const courseCode = params.courseCode || 'P22CS501';
  const textbooksList =
    params.textbooks && params.textbooks.length > 0
      ? `\nPrescribed Textbooks: ${params.textbooks.join('; ')}`
      : '';
  const syllabusDocGrounding = params.syllabusCopy
    ? `\nSyllabus Excerpt: ${params.syllabusCopy.substring(0, 1500)}`
    : '';
  const textbookDocGrounding = params.textbookCopy
    ? `\nTextbook Excerpt: ${params.textbookCopy.substring(0, 1500)}`
    : '';

  const prompt = `You are a professor at P.E.S. College of Engineering. Generate a brand-new practical assessment challenge for Course ${courseCode} (${courseName}).
Global Setting: ${hub.region} — ${hub.organization} (${hub.domain}, ${hub.scale})
Problem Angle: ${archetype.label}
Unit: ${params.unitTitle || unit?.title}
Topic: ${params.topicName || topic?.topic_name}
CO: ${params.coCode || co?.co_code} (${co?.description || ''})
Bloom: ${params.bloomLevel || co?.bloom_level || 'Apply'}
Difficulty: ${params.difficulty}${textbooksList}${syllabusDocGrounding}${textbookDocGrounding}
Frame a unique global scenario grounded strictly in the prescribed textbook(s) and syllabus copy. Return JSON only.`;

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: prompt }],
      response_format: { type: 'json_object' },
    }),
  });

  if (!response.ok) throw new Error(`OpenAI HTTP error ${response.status}`);
  const data = await response.json();
  const text = data.choices?.[0]?.message?.content;
  if (!text) return null;

  const parsed = JSON.parse(text);
  return {
    id: `ch-openai-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`,
    course_id: params.courseId || 'course-p22cs501',
    unit_id: params.unitId,
    topic_id: params.topicId,
    co_id: params.coId,
    title: parsed.title,
    scenario: parsed.scenario,
    problem_statement: parsed.problem_statement,
    learning_objective: parsed.learning_objective,
    difficulty: params.difficulty,
    challenge_type: params.challengeType,
    tasks: parsed.tasks || [],
    expected_competencies: parsed.expected_competencies || [],
    evidence_requirements: parsed.evidence_requirements || [],
    rubric: parsed.rubric || [],
    status: 'draft',
    due_date: params.dueDate,
    target_department: params.targetDepartment,
    target_department_id: params.targetDepartmentId,
    target_semester: params.targetSemester,
    global_region: hub.region,
    created_at: new Date().toISOString(),
  };
}
