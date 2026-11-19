// Interactive Workspace Data Types for all 8 Challenge Types

export interface StakeholderItem {
  id: string;
  name: string;
  role: string;
  interest: 'High' | 'Medium' | 'Low';
  influence: 'High' | 'Medium' | 'Low';
  primaryConcern: string;
}

export interface RequirementItem {
  id: string;
  title: string;
  description: string;
  type: 'Functional' | 'Non-Functional';
  category: string; // e.g. Performance, Security, Usability, Core Workflow
  isAmbiguous: boolean;
  ambiguityResolution: string;
  priority: 'Must Have' | 'Should Have' | 'Could Have' | "Won't Have";
  justification: string;
}

export interface RequirementConflictItem {
  id: string;
  reqAId: string;
  reqBId: string;
  conflictDescription: string;
  resolutionStrategy: string;
}

export interface RequirementsWorkspaceData {
  stakeholders: StakeholderItem[];
  requirements: RequirementItem[];
  conflicts?: RequirementConflictItem[];
  architecturalDecisions: string;
}

export interface BacklogItem {
  id: string;
  userStory: string;
  storyPoints: number;
  priority: 'High' | 'Medium' | 'Low';
  sprint: number;
  acceptanceCriteria: string;
  kanbanStatus?: 'To Do' | 'In Progress' | 'Done';
}

export interface CustomerChangeRequest {
  id: string;
  title: string;
  description: string;
  requestedPoints: number;
  urgency: 'Immediate' | 'Next Sprint' | 'Low';
  decision?: 'Accept Current Sprint' | 'Negotiate Next Sprint' | 'Cancel Sprint & Re-plan';
  decisionRationale?: string;
}

export interface AgileWorkspaceData {
  selectedProcessModel: string;
  modelJustification: string;
  sprintDurationWeeks: number;
  sprintGoal: string;
  backlog: BacklogItem[];
  changeManagementStrategy: string;
  iterationDecisions: string;
  activeCustomerChange?: CustomerChangeRequest;
}

export interface ProcessModelCondition {
  requirementVolatility: 'High' | 'Medium' | 'Low';
  projectScale: 'Small' | 'Medium' | 'Large' | 'Mission-Critical';
  customerCadence: 'Weekly' | 'Bi-Weekly' | 'Milestone Only';
  regulatoryRigor: 'Strict (Medical/FinTech/Aero)' | 'Standard Commercial';
  teamExperience: 'Junior' | 'Balanced' | 'Senior Cross-Functional';
}

export interface ProcessPhaseItem {
  id: string;
  name: string;
  durationWeeks: number;
  hasReviewGate: boolean;
  deliverable: string;
}

export interface ProcessModelSimulatorData {
  selectedModel: 'Waterfall' | 'Incremental' | 'Spiral' | 'Scrum / Agile' | 'Lean Software Development';
  modelJustification: string;
  developmentPhases: ProcessPhaseItem[];
  iterationLengthWeeks: number;
  activeStressScenario?: string;
  simulatedMetrics: {
    scheduleAdherence: number;
    budgetEfficiency: number;
    qualityDefectRisk: number;
    customerSatisfaction: number;
  };
  changeResponseProtocol: string;
}

export interface RiskItem {
  id: string;
  description: string;
  category: 'Technical' | 'Project Management' | 'People & Team' | 'Organizational' | 'Requirement & Scope';
  probability: number; // 1-5
  impact: number; // 1-5
  exposure: number; // probability * impact
  priority: 'High' | 'Medium' | 'Low';
  mitigationStrategy: string;
  contingencyPlan: string;
}

export interface RiskWorkspaceData {
  risks: RiskItem[];
  overallRiskAssessment: string;
  monitoringPlan: string;
}

export interface ConflictWorkspaceData {
  conflictSummary: string;
  identifiedRootCause: 'Resource Scarcity' | 'Schedule Pressure' | 'Technical Disagreement' | 'Role Ambiguity' | 'Communication Breakdown' | 'Requirement Volatility';
  managementResponseStyle: 'Collaborating / Problem Solving' | 'Compromising' | 'Smoothing / Accommodating' | 'Forcing / Competing' | 'Avoiding / Withdrawing';
  responseJustification: string;
  stepByStepActionPlan: string;
  teamRestorationStrategy: string;
}

export interface TestCaseItem {
  id: string;
  testCaseId: string; // e.g. TC-001
  scenario: string;
  testType: 'Positive' | 'Negative' | 'Boundary Value' | 'Security / Robustness';
  preconditions: string;
  inputData: string;
  executionSteps: string;
  expectedResult: string;
  actualResult: string;
  status: 'Pass' | 'Fail' | 'Blocked' | 'Untested';
}

export interface DefectReportItem {
  id: string;
  bugId: string;
  title: string;
  module: 'Login' | 'Registration' | 'Payment';
  severity: 'Critical' | 'High' | 'Medium' | 'Low';
  stepsToReproduce: string;
  expectedBehavior: string;
  actualBehavior: string;
  status: 'New' | 'Verified' | 'Resolved';
}

export interface TestingWorkspaceData {
  testStrategySummary: string;
  testCases: TestCaseItem[];
  reportedDefects?: DefectReportItem[];
  discoveredDefectIds?: string[];
  coverageRationale: string;
  automationRecommendations: string;
}

export interface ChangeRequestItem {
  id: string;
  crId: string; // e.g. CR-104
  description: string;
  requester: string;
  affectedComponents: string;
  impactAssessment: string;
  decision: 'Approve' | 'Reject' | 'Defer';
  decisionRationale: string;
}

export interface ConfigManagementWorkspaceData {
  changeRequests: ChangeRequestItem[];
  versioningStrategy: string; // e.g. SemVer 2.0.0
  releasePlan: string;
  rollbackPlan: string;
}

export interface ClassAttribute {
  id: string;
  name: string;
  type: string;
  visibility: '+' | '-' | '#';
}

export interface ClassMethod {
  id: string;
  name: string;
  returnType: string;
  visibility: '+' | '-' | '#';
  parameters?: string;
}

export interface UMLClassItem {
  id: string;
  name: string;
  stereotype: 'Entity' | 'Control' | 'Boundary' | 'Service' | 'Interface';
  attributes: ClassAttribute[];
  methods: ClassMethod[];
  responsibility: string;
}

export interface UMLRelationshipItem {
  id: string;
  sourceClass: string;
  targetClass: string;
  type: 'Association' | 'Inheritance' | 'Dependency' | 'Aggregation' | 'Composition';
  multiplicity: string;
}

export interface SoftwareDesignWorkspaceData {
  classes: UMLClassItem[];
  relationships: UMLRelationshipItem[];
  designPatternApplied: string;
  patternJustification: string;
  cohesionCouplingAnalysis: string;
}

export interface EVMWorkspaceData {
  plannedValuePV: number;
  earnedValueEV: number;
  actualCostAC: number;
  // Programmatic results (can be entered or validated)
  studentCV?: number;
  studentSV?: number;
  studentCPI?: number;
  studentSPI?: number;
  performanceInterpretation: string;
  projectStatus: 'Under Budget & Ahead of Schedule' | 'Over Budget & Behind Schedule' | 'Under Budget & Behind Schedule' | 'Over Budget & Ahead of Schedule' | 'On Budget & On Schedule';
  rootCauseAnalysis: string;
  recommendedCorrectiveActions: string;
}

// =========================================================================
// SUBJECT-SPECIFIC INTERACTIVE WORKSPACE DATA TYPES
// =========================================================================

// 1. Digital Signal Processing (ECE)
export interface DSPFilterWorkspaceData {
  samplingRate: number;
  cutoffFrequency: number;
  filterType: 'FIR Lowpass' | 'FIR Highpass' | 'FIR Bandstop (Notch)' | 'IIR Butterworth Biquad';
  filterOrder: number;
  windowType: 'Rectangular' | 'Hamming' | 'Hanning' | 'Blackman' | 'Kaiser';
  poles: { r: number; theta: number }[];
  zeros: { r: number; theta: number }[];
  measuredAttenuationDb: number;
  measuredSnrGainDb: number;
  passbandRippleDb: number;
  groupDelaySamples: number;
  biomedicalNoiseResolved: boolean;
  engineeringRationale: string;
  verificationNotes: string;
}

// 2. Machine Learning & Deep Learning (AIML)
export interface MLClassImbalanceWorkspaceData {
  decisionThreshold: number;
  smoteRatio: number;
  lossFunction: 'Binary Cross-Entropy' | 'Weighted BCE (1:10)' | 'Focal Loss (gamma=2)';
  confusionMatrix: { tp: number; fp: number; fn: number; tn: number };
  metrics: { precision: number; recall: number; f1: number; f2: number; rocAuc: number; expectedCost: number };
  perturbedFeature: string;
  modelFairnessAudit: string;
  clinicalSafetyJustification: string;
}

// 3. Database Systems & Concurrency (CSE DBMS)
export interface DBMSConcurrencyWorkspaceData {
  isolationLevel: 'Read Uncommitted' | 'Read Committed' | 'Repeatable Read' | 'Serializable';
  lockingStrategy: 'Pessimistic (SELECT FOR UPDATE)' | 'Optimistic (Version Column)' | 'SELECT FOR UPDATE SKIP LOCKED';
  txHistory: { stepId: number; tx: 'Tx1' | 'Tx2'; action: string; resource: string; lockGranted: boolean; state: string }[];
  deadlockDetected: boolean;
  deadlockCycle: string[];
  btreeIndexed: boolean;
  seqScanCost: number;
  indexScanCost: number;
  oversoldPreventionVerified: boolean;
  architecturalJustification: string;
}

// 4. Computer Networks & Protocols (CSE Networks)
export interface NetworkTopologyWorkspaceData {
  subnetMaskPrefix: number;
  baseNetwork: string;
  calculatedSubnet: { mask: string; networkAddr: string; broadcastAddr: string; totalHosts: number; usableHosts: number };
  vlans: { id: number; name: string; subnet: string; allowedAcl: string }[];
  firewallRules: { id: string; priority: number; source: string; destination: string; port: string; action: 'ALLOW' | 'DENY'; hits: number }[];
  pingSimulationResults: { from: string; to: string; success: boolean; latencyMs: number; droppedAt?: string; traceHops: string[] }[];
  trafficEngineeringJustification: string;
}

// 5. Applied Thermodynamics & Thermal Engineering (Mechanical)
export interface ThermodynamicsWorkspaceData {
  boilerPressureMpa: number;
  superheatTempC: number;
  reheatPressureMpa: number;
  condenserPressureKpa: number;
  feedwaterHeaterStages: number;
  calculatedStates: { point: number; p: number; t: number; h: number; s: number; quality?: number }[];
  thermalEfficiency: number;
  turbineWorkKjKg: number;
  pumpWorkKjKg: number;
  netWorkKjKg: number;
  turbineExitQuality: number;
  plantHeatRateKjKwh: number;
  optimizationTradeoff: string;
}

export type WorkspaceSubmissionData =
  | { type: 'Requirements Analysis'; data: RequirementsWorkspaceData }
  | { type: 'Process Model Selection' | 'Agile Decision Making' | 'Lean Software Development'; data: AgileWorkspaceData }
  | { type: 'Risk Management'; data: RiskWorkspaceData }
  | { type: 'Conflict Management'; data: ConflictWorkspaceData }
  | { type: 'Software Testing'; data: TestingWorkspaceData }
  | { type: 'Configuration Management'; data: ConfigManagementWorkspaceData }
  | { type: 'Software Design' | 'UML and Design Patterns'; data: SoftwareDesignWorkspaceData }
  | { type: 'Earned Value Management'; data: EVMWorkspaceData }
  | { type: 'DSP Filter'; data: DSPFilterWorkspaceData }
  | { type: 'Machine Learning Imbalance'; data: MLClassImbalanceWorkspaceData }
  | { type: 'DBMS Concurrency'; data: DBMSConcurrencyWorkspaceData }
  | { type: 'Network Topology'; data: NetworkTopologyWorkspaceData }
  | { type: 'Thermodynamics Cycle'; data: ThermodynamicsWorkspaceData }
  | { type: string; data: any };

