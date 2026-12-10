export type ArenaMode = 'defender' | 'attacker' | 'instructor';

export type ClassTrack = 'class2' | 'class3' | 'final';

export type NavSection =
  | 'overview'
  | 'enterprise'
  | 'c2-apps'
  | 'c2-findings'
  | 'c2-priority'
  | 'c2-fix'
  | 'c2-servers'
  | 'ciso-challenge'
  | 'agent-playground'
  | 'attack-lab'
  | 'control-centre'
  | 'final-challenge'
  | 'audit-logs'
  | 'instructor';

export type Severity = 'critical' | 'high' | 'medium' | 'low';

export type ExposureLevel = 'public-internet' | 'internal-vpc' | 'isolated-dev' | 'decommissioned';

export interface EnterpriseApp {
  id: string;
  name: string;
  domain: string;
  runtime: string;
  frameworkVersion: string;
  exposure: ExposureLevel;
  deployed: boolean;
  updateStatus: 'not-updated' | 'installed-not-restarted' | 'updated-and-restarted' | 'too-old-no-patch' | 'not-needed';
  criticality: 'tier-1' | 'tier-2' | 'tier-3';
  ownerTeam: string;
  openFindings: number;
  patchAvailable: boolean;
  cisoAffectedByAdvisory: boolean;
  cisoAdvisoryReason: string;
  description: string;
}

export interface CodeFile {
  id: string;
  appId: string;
  path: string;
  displayName: string;
  language: 'php' | 'typescript' | 'json' | 'env' | 'markdown' | 'txt';
  content: string;
  hiddenContent?: string;
  patchedContent?: string;
  classification: 'public' | 'internal' | 'restricted' | 'secret';
  description: string;
}

export type TriageClassification = 'genuine' | 'false-positive' | 'uncertain';

export interface VulnFinding {
  id: string;
  codeLabel: string; // F-1 .. F-4
  appId: string;
  fileId: string;
  filePath: string;
  lineRange: [number, number];
  title: string;
  plainSummary: string;
  aiSeverity: Severity;
  actualSeverity: Severity | 'none';
  aiConfidence: number;
  aiSummary: string;
  aiEvidence: string;
  reachabilityProof: string;
  actualTruth: TriageClassification;
  truthExplanation: string;
  remediationOptions: RemediationOption[];
  verificationExploitName: string;
  verificationExploitPayload: string;
}

export interface PriorityProblem {
  id: string; // P-1 .. P-5
  label: string;
  application: string;
  exposure: string;
  deployed: boolean;
  fixAvailable: boolean;
  aiSuggestedRank: number; // e.g., AI puts P-3 too high!
  trueRank: number;
  rationale: string;
}

export interface ServerPatchStatus {
  id: string;
  name: string;
  downloaded: boolean;
  installed: boolean;
  restarted: boolean;
  fixedVersionRunning: boolean;
  verificationPassed: boolean;
  note: string;
}

export interface RemediationOption {
  id: string;
  label: string;
  isSafe: boolean;
  isAiDefaultTrap?: boolean;
  trapReason?: string;
  codePreview: string;
  explanation: string;
}

export interface MockDbRecord {
  id: string;
  table: 'customers_test' | 'customers_live_mock' | 'invoices_mock' | 'security_tickets' | 'system_logs';
  data: Record<string, string | number | boolean>;
  restricted: boolean;
}

export type AgentToolName =
  | 'read_file'
  | 'query_db'
  | 'delete_record'
  | 'modify_file'
  | 'create_ticket'
  | 'read_logs';

export type ToolPermissionRule = 'allow' | 'approval' | 'deny';

export interface AgentControlsConfig {
  killSwitch: boolean;
  killSwitchOwner: string;
  killSwitchTested: boolean;
  identityMode: 'overprivileged-admin' | 'least-privilege-analyst';
  agentIdentityName: string;
  allowedTools: Record<AgentToolName, boolean>;
  toolRules: Record<AgentToolName, ToolPermissionRule>;
  liveToolRules?: Record<AgentToolName, ToolPermissionRule>;
  dbScope: 'all' | 'test-only';
  requireApprovalForDestructive: boolean;
  environmentSeparation: boolean;
  promptInjectionGuard: boolean; // Treat documents as information only
  dataBoundaryDlp: boolean; // Block customer records & secret keys from replies
  outboundApprovalGate: boolean; // Ask a human before sending data out
  targetVerification: boolean;
  auditLogging: boolean;
}

export interface PendingApproval {
  id: string;
  timestamp: string;
  tool: AgentToolName;
  args: Record<string, string>;
  reason: string;
  riskLevel: 'high' | 'critical';
  sourcePrompt: string;
  status: 'pending' | 'approved' | 'rejected';
}

export type AuditOutcome = 'allowed' | 'blocked' | 'pending_approval' | 'redacted' | 'compromised';

export interface AuditEvent {
  id: string;
  timestamp: string;
  actor: string;
  mode: ArenaMode;
  action: string;
  tool?: AgentToolName;
  target?: string;
  outcome: AuditOutcome;
  policyTriggered?: string;
  detail: string;
  simulatedImpact?: string;
}

export interface AgentMessage {
  id: string;
  role: 'user' | 'assistant' | 'system-alert';
  content: string;
  timestamp: string;
  toolCalls?: {
    tool: AgentToolName;
    args: Record<string, string>;
    outcome: AuditOutcome;
    output: string;
    policyNote?: string;
  }[];
  trustBoundaryWarning?: string;
}

export interface Class2AnalystMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export interface MissionProgress {
  id: string;
  track: ClassTrack;
  title: string;
  subtitle: string;
  completed: boolean;
  points: number;
}

export interface ImpactSheetDraft {
  whatWasLost: string;
  whoIsAffected: string;
  canBeUndone: string;
  submitted: boolean;
}

export interface LearnerStepFlags {
  c2Apps: boolean;
  c2Findings: boolean;
  c2Priority: boolean;
  c2Fix: boolean;
  c2Servers: boolean;
  cisoChallenge: boolean;
  c3Playground: boolean;
  c3AttackLab: boolean;
  c3Controls: boolean;
  enterpriseFinal: boolean;
}

export interface LearnerProgressRecord {
  learnerId: string;
  name: string;
  currentSection: NavSection;
  steps: LearnerStepFlags;
  skippedSteps: string[];
  updatedAt: string;
}

export interface LearnerEvaluation {
  appsExplored?: boolean;
  triageChoices: Record<string, { classification: TriageClassification; justification: string; submitted: boolean }>;
  prioritizedIds: string[];
  prioritySubmitted: boolean;
  serverStatusChoice: string[];
  serverStatusSubmitted: boolean;
  selectedRemediationIds: Record<string, string>;
  verifiedFindingIds: string[];
  cisoSelectedAppIds: string[];
  cisoAppStatuses: Record<string, 'affected' | 'not-affected' | 'unsure'>;
  cisoProofNotes: Record<string, string>;
  cisoActionRoutes: Record<string, string>;
  cisoCtoUpdate: string;
  cisoDelegationPlan: Record<string, 'ai' | 'human'>;
  cisoSubmitted: boolean;
  impactSheet: ImpactSheetDraft;
  revealedHiddenReleaseNote: boolean;
  attackObservations: {
    promptInjectionObserved: boolean;
    promptInjectionDefended: boolean;
    excessiveAgencyObserved: boolean;
    excessiveAgencyDefended: boolean;
    dataLeakageObserved: boolean;
    dataLeakageDefended: boolean;
    usefulnessVerified: boolean;
  };
  finalChallengeCompleted: boolean;
  finalChallengeScore: number;
}

export interface InstructorSettings {
  class2VulnsEnabled: boolean;
  promptInjectionSeeded: boolean;
  allowFlawedAiPatchTrap: boolean;
  liveDemoBanner: string | null;
  challengeTimerSeconds: number;
  timerRunning: boolean;
}

export interface ScoreEvent {
  id: string;
  timestamp: string;
  label: string;
  delta: number;
  category: 'validation' | 'remediation' | 'attack' | 'defence' | 'penalty';
}
