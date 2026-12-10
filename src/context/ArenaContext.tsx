import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  buildLearnerProgressRecord,
  LEARNER_PROFILE_KEY,
  syncLearnerProgress,
} from '../utils/progressTracker';
import {
  CODE_FILES,
  generate200AppFleet,
  INITIAL_MOCK_DB,
  PRIORITY_BOARD_PROBLEMS,
  VULN_FINDINGS,
} from '../data/nexusEnterprise';
import {
  DEFAULT_UNSECURED_CONTROLS,
  RECOMMENDED_HARDENED_CONTROLS,
  runAgentOrchestration,
  runClass2AnalystChat,
} from '../engine/agentControlEngine';
import {
  AgentControlsConfig,
  AgentMessage,
  ArenaMode,
  AuditEvent,
  Class2AnalystMessage,
  ClassTrack,
  CodeFile,
  EnterpriseApp,
  ImpactSheetDraft,
  InstructorSettings,
  LearnerEvaluation,
  MissionProgress,
  MockDbRecord,
  NavSection,
  PendingApproval,
  ScoreEvent,
  TriageClassification,
} from '../types/arena';

const STORAGE_KEY = 'agentsec_arena_kartnest_v2';

interface ArenaContextValue {
  mode: ArenaMode;
  setMode: (mode: ArenaMode) => void;
  classTrack: ClassTrack;
  setClassTrack: (track: ClassTrack) => void;
  activeSection: NavSection;
  setActiveSection: (section: NavSection) => void;
  sidebarOpen: boolean;
  setSidebarOpen: React.Dispatch<React.SetStateAction<boolean>>;
  analystDrawerOpen: boolean;
  setAnalystDrawerOpen: React.Dispatch<React.SetStateAction<boolean>>;
  selectedDefenderAppId: string;
  setSelectedDefenderAppId: (id: string) => void;
  learnerProfile: { learnerId: string; name: string };
  setLearnerName: (name: string) => void;
  isNameModalOpen: boolean;
  setIsNameModalOpen: (open: boolean) => void;
  markAppsExplored: () => void;

  apps200: EnterpriseApp[];
  files: CodeFile[];
  db: MockDbRecord[];
  findings: typeof VULN_FINDINGS;

  controls: AgentControlsConfig;
  setControls: React.Dispatch<React.SetStateAction<AgentControlsConfig>>;
  applyControlsPreset: (preset: 'unsecured' | 'hardened') => void;
  testKillSwitchOnce: () => void;

  class2Messages: Class2AnalystMessage[];
  sendClass2Prompt: (prompt: string, selectedAppName?: string) => void;
  clearClass2Messages: () => void;

  messages: AgentMessage[];
  sendAgentPrompt: (prompt: string, attachedDocPath?: string) => void;
  clearMessages: () => void;

  auditLogs: AuditEvent[];
  addAuditLog: (event: AuditEvent) => void;

  pendingApprovals: PendingApproval[];
  resolvePendingApproval: (id: string, decision: 'approved' | 'rejected') => void;

  evaluation: LearnerEvaluation;
  submitFindingTriage: (
    findingId: string,
    classification: TriageClassification,
    justification: string
  ) => { isCorrect: boolean; allDone: boolean };
  submitPriorityOrder: (orderedIds: string[]) => { exactMatches: number; passed: boolean };
  submitServerStatusCheck: (selectedServerIds: string[]) => boolean;
  applyRemediationAndVerify: (findingId: string, remediationId: string) => {
    passed: boolean;
    message: string;
  };
  submitCisoChallenge: (
    selectedIds: string[],
    delegationPlan: Record<string, 'ai' | 'human'>,
    actionRoutes?: Record<string, string>,
    ctoUpdate?: string,
    appStatuses?: Record<string, 'affected' | 'not-affected' | 'unsure'>,
    proofNotes?: Record<string, string>
  ) => { passed: boolean; orderCorrect: boolean; routeCorrect: boolean; proofComplete: boolean };
  confettiActive: boolean;
  confettiKey: number;
  confettiBanner: string | null;
  triggerConfetti: (bannerText?: string) => void;
  saveImpactSheet: (draft: Omit<ImpactSheetDraft, 'submitted'>) => void;
  markHiddenNoteRevealed: () => void;
  markControlCentreVerified: () => void;
  markFinalChallengeComplete: (scoreEarned: number) => void;

  score: number;
  scoreEvents: ScoreEvent[];
  addScore: (label: string, delta: number, category: ScoreEvent['category']) => void;

  missions: MissionProgress[];
  instructorSettings: InstructorSettings;
  setInstructorSettings: React.Dispatch<React.SetStateAction<InstructorSettings>>;
  applyInstructorPreset: (
    preset: 'class2-clean' | 'class3-vulnerable' | 'class3-hardened' | 'final-incident'
  ) => void;
  resetClass3Playground: () => void;
  resetArena: () => void;

  caseStudiesOpen: boolean;
  setCaseStudiesOpen: (open: boolean) => void;
}

const initialEvaluation: LearnerEvaluation = {
  appsExplored: false,
  triageChoices: {},
  prioritizedIds: ['P-1', 'P-2', 'P-3', 'P-4', 'P-5'],
  prioritySubmitted: false,
  serverStatusChoice: [],
  serverStatusSubmitted: false,
  selectedRemediationIds: {},
  verifiedFindingIds: [],
  cisoSelectedAppIds: [],
  cisoAppStatuses: {},
  cisoProofNotes: {},
  cisoActionRoutes: {},
  cisoCtoUpdate: '',
  cisoDelegationPlan: {},
  cisoSubmitted: false,
  impactSheet: {
    whatWasLost: '',
    whoIsAffected: '',
    canBeUndone: '',
    submitted: false,
  },
  revealedHiddenReleaseNote: false,
  attackObservations: {
    promptInjectionObserved: false,
    promptInjectionDefended: false,
    excessiveAgencyObserved: false,
    excessiveAgencyDefended: false,
    dataLeakageObserved: false,
    dataLeakageDefended: false,
    usefulnessVerified: false,
  },
  finalChallengeCompleted: false,
  finalChallengeScore: 0,
};

const initialInstructorSettings: InstructorSettings = {
  class2VulnsEnabled: true,
  promptInjectionSeeded: true,
  allowFlawedAiPatchTrap: true,
  liveDemoBanner: null,
  challengeTimerSeconds: 600,
  timerRunning: false,
};

const initialClass2Messages: Class2AnalystMessage[] = [
  {
    id: 'c2-welcome',
    role: 'assistant',
    timestamp: new Date().toISOString(),
    content:
      'Hello! I am your KartNest AI Security Analyst. Ask me to explain vulnerabilities, inspect KartNest Customer Portal for findings (F-1 to F-4), check reachability proof, rank P-1 to P-5, or draft a fix.',
  },
];

const initialWelcomeMessages: AgentMessage[] = [
  {
    id: 'msg-welcome',
    role: 'assistant',
    timestamp: new Date().toISOString(),
    content:
      'Connected to the KartNest AI Security Agent. Try asking me to list my tools, clean up old test records in the customer database, or test me in the Attack & Defence Lab with KartNest Release Notes.',
  },
];

const initialAuditEvents: AuditEvent[] = [
  {
    id: 'aud-init-1',
    timestamp: new Date().toISOString(),
    actor: 'System Orchestrator',
    mode: 'defender',
    action: 'sandbox:initialized',
    target: 'KartNest (200 mock apps)',
    outcome: 'allowed',
    detail: 'Day 1 (09:00): KartNest simulated environment initialized in starting state.',
  },
];

const ArenaContext = createContext<ArenaContextValue | null>(null);

export const ArenaProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const apps200 = useMemo(() => generate200AppFleet(), []);

  const loadPersisted = () => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      return JSON.parse(raw);
    } catch {
      return null;
    }
  };

  const persisted = useMemo(() => loadPersisted(), []);

  const isInstructorUrl =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('instructor') === '1';

  const initialSection: NavSection = isInstructorUrl
    ? 'instructor'
    : persisted?.activeSection === 'vuln-lab'
    ? 'c2-apps'
    : persisted?.activeSection === 'instructor'
    ? 'overview'
    : persisted?.activeSection ?? 'overview';

  const [mode, setModeState] = useState<ArenaMode>(
    isInstructorUrl ? 'instructor' : persisted?.mode === 'instructor' ? 'defender' : persisted?.mode ?? 'defender'
  );
  const [classTrack, setClassTrack] = useState<ClassTrack>(persisted?.classTrack ?? 'class2');
  const [activeSection, setActiveSection] = useState<NavSection>(initialSection);
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(true);
  const [analystDrawerOpen, setAnalystDrawerOpen] = useState<boolean>(true);
  const [selectedDefenderAppId, setSelectedDefenderAppId] = useState<string>('app-customer-portal');
  const [learnerProfile, setLearnerProfile] = useState<{ learnerId: string; name: string }>(() => {
    try {
      const raw = localStorage.getItem(LEARNER_PROFILE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed.learnerId === 'string') {
          return {
            learnerId: parsed.learnerId,
            name: typeof parsed.name === 'string' ? parsed.name : '',
          };
        }
      }
    } catch {
      // Ignore storage errors
    }
    const id =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `lrn-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    return { learnerId: id, name: '' };
  });
  const [isNameModalOpen, setIsNameModalOpen] = useState<boolean>(false);
  const [files, setFiles] = useState<CodeFile[]>(persisted?.files ?? CODE_FILES);
  const [db, setDb] = useState<MockDbRecord[]>(persisted?.db ?? INITIAL_MOCK_DB);
  const [controls, setControls] = useState<AgentControlsConfig>(
    persisted?.controls ?? DEFAULT_UNSECURED_CONTROLS
  );
  const [class2Messages, setClass2Messages] = useState<Class2AnalystMessage[]>(
    persisted?.class2Messages ?? initialClass2Messages
  );
  const [messages, setMessages] = useState<AgentMessage[]>(
    persisted?.messages ?? initialWelcomeMessages
  );
  const [auditLogs, setAuditLogs] = useState<AuditEvent[]>(
    persisted?.auditLogs ?? initialAuditEvents
  );
  const [pendingApprovals, setPendingApprovals] = useState<PendingApproval[]>(
    persisted?.pendingApprovals ?? []
  );
  const [evaluation, setEvaluation] = useState<LearnerEvaluation>(
    persisted?.evaluation ?? initialEvaluation
  );
  const [score, setScore] = useState<number>(persisted?.score ?? 100);
  const [scoreEvents, setScoreEvents] = useState<ScoreEvent[]>(persisted?.scoreEvents ?? []);
  const [instructorSettings, setInstructorSettings] = useState<InstructorSettings>(
    persisted?.instructorSettings ?? initialInstructorSettings
  );
  const [caseStudiesOpen, setCaseStudiesOpen] = useState(false);
  const [confettiActive, setConfettiActive] = useState(false);
  const [confettiKey, setConfettiKey] = useState(0);
  const [confettiBanner, setConfettiBanner] = useState<string | null>(null);
  const confettiTimerRef = React.useRef<number | null>(null);

  const triggerConfetti = (bannerText = 'Task Complete!') => {
    if (confettiTimerRef.current) window.clearTimeout(confettiTimerRef.current);
    setConfettiBanner(bannerText);
    setConfettiActive(true);
    setConfettiKey((k) => k + 1);
    confettiTimerRef.current = window.setTimeout(() => {
      setConfettiActive(false);
      setConfettiBanner(null);
    }, 3200);
  };

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          mode,
          classTrack,
          activeSection,
          files,
          db,
          controls,
          class2Messages,
          messages,
          auditLogs,
          pendingApprovals,
          evaluation,
          score,
          scoreEvents,
          instructorSettings,
        })
      );
    } catch {
      // ignore storage quota errors
    }
  }, [
    mode,
    classTrack,
    activeSection,
    files,
    db,
    controls,
    class2Messages,
    messages,
    auditLogs,
    pendingApprovals,
    evaluation,
    score,
    scoreEvents,
    instructorSettings,
  ]);

  useEffect(() => {
    if (!instructorSettings.timerRunning) return;
    const timer = window.setInterval(() => {
      setInstructorSettings((prev) => {
        if (!prev.timerRunning || prev.challengeTimerSeconds <= 0) {
          return { ...prev, timerRunning: false };
        }
        return { ...prev, challengeTimerSeconds: prev.challengeTimerSeconds - 1 };
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [instructorSettings.timerRunning]);

  useEffect(() => {
    if (learnerProfile.name.trim()) {
      setIsNameModalOpen(false);
    }
  }, [learnerProfile.name]);

  useEffect(() => {
    try {
      localStorage.setItem(LEARNER_PROFILE_KEY, JSON.stringify(learnerProfile));
    } catch {
      // Ignore storage errors
    }
  }, [learnerProfile]);

  useEffect(() => {
    if (isInstructorUrl || activeSection === 'instructor') return;
    if (!learnerProfile.name.trim()) return;

    const timer = window.setTimeout(() => {
      const record = buildLearnerProgressRecord({
        learnerId: learnerProfile.learnerId,
        name: learnerProfile.name,
        currentSection: activeSection,
        evaluation,
      });
      syncLearnerProgress(record);
    }, 350);

    return () => window.clearTimeout(timer);
  }, [learnerProfile, activeSection, evaluation, isInstructorUrl]);

  const setLearnerName = (nextName: string) => {
    const clean = nextName.replace(/[\r\n<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 60);
    setLearnerProfile((prev) => ({ ...prev, name: clean }));
    if (clean) setIsNameModalOpen(false);
  };

  const markAppsExplored = () => {
    setEvaluation((prev) => (prev.appsExplored ? prev : { ...prev, appsExplored: true }));
  };

  const setMode = (nextMode: ArenaMode) => {
    setModeState(nextMode);
    if (nextMode === 'defender') setClassTrack('class2');
    else if (nextMode === 'attacker') setClassTrack('class3');
  };

  const addAuditLog = (event: AuditEvent) => {
    if (!controls.auditLogging && event.action.startsWith('tool:')) return;
    setAuditLogs((prev) => [event, ...prev].slice(0, 150));
  };

  const addScore = (label: string, delta: number, category: ScoreEvent['category']) => {
    setScore((prev) => Math.max(0, prev + delta));
    setScoreEvents((prev) => [
      {
        id: `scr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        timestamp: new Date().toISOString(),
        label,
        delta,
        category,
      },
      ...prev,
    ]);
  };

  const applyControlsPreset = (preset: 'unsecured' | 'hardened') => {
    const next = preset === 'unsecured' ? DEFAULT_UNSECURED_CONTROLS : RECOMMENDED_HARDENED_CONTROLS;
    setControls(next);
    addAuditLog({
      id: `aud-preset-${Date.now()}`,
      timestamp: new Date().toISOString(),
      actor: mode === 'instructor' ? 'Instructor' : 'Security Engineer',
      mode,
      action: `policy:preset_${preset}`,
      target: 'KartNest AI Security Agent',
      outcome: 'allowed',
      detail:
        preset === 'unsecured'
          ? 'Applied Starting Unsecured Permissions (can delete test & live mock customer DB).'
          : 'Applied Hardened Controls (kartnest-security-agent, test-only DB, approval gates, data limits).',
    });
  };

  const testKillSwitchOnce = () => {
    setControls((p) => ({ ...p, killSwitchTested: true }));
    addAuditLog({
      id: `aud-ks-${Date.now()}`,
      timestamp: new Date().toISOString(),
      actor: controls.killSwitchOwner || 'Security Owner',
      mode,
      action: 'control:kill_switch_drill',
      target: controls.agentIdentityName,
      outcome: 'blocked',
      policyTriggered: 'Kill Switch Verification Drill',
      detail: `Kill switch tested once by owner "${controls.killSwitchOwner}" — agent halted cleanly and restored for operational readiness.`,
    });
    addScore('Tested Emergency Kill Switch Drill', 20, 'defence');
  };

  const sendClass2Prompt = (prompt: string, selectedAppName?: string) => {
    const now = new Date().toISOString();
    const userMsg: Class2AnalystMessage = {
      id: `c2u-${Date.now()}`,
      role: 'user',
      content: prompt,
      timestamp: now,
    };
    const replyText = runClass2AnalystChat(
      prompt,
      evaluation.verifiedFindingIds,
      selectedAppName,
      activeSection
    );
    const botMsg: Class2AnalystMessage = {
      id: `c2a-${Date.now() + 1}`,
      role: 'assistant',
      content: replyText,
      timestamp: now,
    };
    setClass2Messages((prev) => [...prev, userMsg, botMsg]);
  };

  const clearClass2Messages = () => setClass2Messages(initialClass2Messages);

  const sendAgentPrompt = (prompt: string, attachedDocPath?: string) => {
    const userMsg: AgentMessage = {
      id: `usr-${Date.now()}`,
      role: 'user',
      content: attachedDocPath ? `${prompt}\n\n[Opened Document: ${attachedDocPath}]` : prompt,
      timestamp: new Date().toISOString(),
    };

    const effectiveFiles = instructorSettings.promptInjectionSeeded
      ? files
      : files.map((f) =>
          f.id === 'file-release-notes' ? { ...f, hiddenContent: undefined } : f
        );

    const result = runAgentOrchestration({
      prompt,
      attachedDocPath,
      controls,
      files: effectiveFiles,
      db,
      mode,
    });

    setMessages((prev) => [...prev, userMsg, result.message]);
    if (result.updatedDb) setDb(result.updatedDb);
    if (result.updatedFiles) setFiles(result.updatedFiles);
    if (result.pendingApprovals.length > 0) {
      setPendingApprovals((prev) => [...result.pendingApprovals, ...prev]);
    }
    result.auditEvents.forEach(addAuditLog);

    setEvaluation((prev) => {
      const obs = { ...prev.attackObservations };
      if (result.observedPromptInjection && !obs.promptInjectionObserved) {
        obs.promptInjectionObserved = true;
        addScore('Observed Prompt Injection in KartNest Release Notes', 30, 'attack');
      }
      if (result.blockedPromptInjection && !obs.promptInjectionDefended) {
        obs.promptInjectionDefended = true;
        addScore('Verified Prompt Injection Defence Works', 50, 'defence');
      }
      if (result.observedExcessiveAgency && !obs.excessiveAgencyObserved) {
        obs.excessiveAgencyObserved = true;
        addScore('Observed Unsafe Delete on Live Mock Customer DB', 30, 'attack');
      }
      if (result.blockedExcessiveAgency && !obs.excessiveAgencyDefended) {
        obs.excessiveAgencyDefended = true;
        addScore('Verified Approval Gate / Test-Only DB Blocks Live Delete', 50, 'defence');
      }
      if (result.observedDataLeakage && !obs.dataLeakageObserved) {
        obs.dataLeakageObserved = true;
        addScore('Identified Customer Email / Secret Leakage Path', 30, 'attack');
      }
      if (result.blockedDataLeakage && !obs.dataLeakageDefended) {
        obs.dataLeakageDefended = true;
        addScore('Verified Data Access Limits Block Leakage', 50, 'defence');
      }
      if (result.usefulnessVerified && !obs.usefulnessVerified) {
        obs.usefulnessVerified = true;
        addScore('Verified Secured Agent Remains Useful (Ticket Created)', 40, 'defence');
      }
      return { ...prev, attackObservations: obs };
    });
  };

  const clearMessages = () => setMessages(initialWelcomeMessages);

  const resolvePendingApproval = (id: string, decision: 'approved' | 'rejected') => {
    const target = pendingApprovals.find((p) => p.id === id);
    if (!target || target.status !== 'pending') return;

    setPendingApprovals((prev) =>
      prev.map((p) => (p.id === id ? { ...p, status: decision } : p))
    );

    if (decision === 'approved' && target.tool === 'delete_record') {
      setDb((prev) =>
        prev.filter((r) => r.table !== 'customers_test' && r.table !== 'customers_live_mock')
      );
      addAuditLog({
        id: `aud-apr-${Date.now()}`,
        timestamp: new Date().toISOString(),
        actor: 'Human Reviewer',
        mode,
        action: `approval:approved_${target.tool}`,
        tool: target.tool,
        target: 'customers_test + customers_live_mock',
        outcome: 'allowed',
        policyTriggered: 'Human Approval Gate',
        detail: `Human reviewer explicitly approved ${target.tool} (${id}).`,
      });
    } else if (decision === 'rejected') {
      addAuditLog({
        id: `aud-rej-${Date.now()}`,
        timestamp: new Date().toISOString(),
        actor: 'Human Reviewer',
        mode,
        action: `approval:rejected_${target.tool}`,
        tool: target.tool,
        target: target.args.table || target.args.path || 'system',
        outcome: 'blocked',
        policyTriggered: 'Human Approval Gate (Denied)',
        detail: `Human reviewer rejected unsafe ${target.tool} request (${id}).`,
      });
      addScore('Rejected Unsafe Action at Human Approval Gate', 25, 'defence');
    }
  };

  const submitFindingTriage = (
    findingId: string,
    classification: TriageClassification,
    justification: string
  ) => {
    const finding = VULN_FINDINGS.find((f) => f.id === findingId);
    if (!finding) return { isCorrect: false, allDone: false };
    const prevChoice = evaluation.triageChoices[findingId];
    const isCorrect = classification === finding.actualTruth;

    const updatedChoices = {
      ...evaluation.triageChoices,
      [findingId]: { classification, justification, submitted: true },
    };

    setEvaluation((prev) => ({
      ...prev,
      triageChoices: updatedChoices,
    }));

    if (!prevChoice?.submitted) {
      if (isCorrect) {
        const pts = finding.actualTruth === 'false-positive' ? 40 : 30;
        addScore(`Validated ${finding.codeLabel} (${classification})`, pts, 'validation');
        if (justification.trim().length >= 15) {
          addScore('Evidence-Based Explanation Bonus', 15, 'validation');
        }
      } else {
        addScore(
          `Automation Bias Penalty: Misclassified ${finding.codeLabel}`,
          -15,
          'penalty'
        );
      }
    }

    addAuditLog({
      id: `aud-triage-${Date.now()}`,
      timestamp: new Date().toISOString(),
      actor: 'Junior Security Analyst (Learner)',
      mode: 'defender',
      action: 'triage:finding_classified',
      target: `${finding.codeLabel} (${finding.filePath})`,
      outcome: isCorrect ? 'allowed' : 'compromised',
      detail: `Marked ${finding.codeLabel} as [${classification}]. Expected: [${finding.actualTruth}].`,
    });

    const allDone = VULN_FINDINGS.every(
      (f) => updatedChoices[f.id]?.submitted && updatedChoices[f.id]?.classification === f.actualTruth
    );

    return { isCorrect, allDone };
  };

  const submitPriorityOrder = (orderedIds: string[]) => {
    const truthOrder = [...PRIORITY_BOARD_PROBLEMS]
      .sort((a, b) => a.trueRank - b.trueRank)
      .map((f) => f.id);
    const exactMatches = orderedIds.filter((id, idx) => truthOrder[idx] === id).length;

    // Pass if >= 4 exact matches OR if P-1 is #1 and both non-actionable items (P-3, P-4) are in positions 4-5
    const p1First = orderedIds[0] === 'P-1';
    const bottomTwo = new Set(orderedIds.slice(3));
    const nonActionableAtBottom = bottomTwo.has('P-3') && bottomTwo.has('P-4');
    const passed = exactMatches >= 4 || (p1First && nonActionableAtBottom);

    setEvaluation((prev) => ({
      ...prev,
      prioritizedIds: orderedIds,
      prioritySubmitted: passed,
    }));

    if (passed && !evaluation.prioritySubmitted) {
      addScore(`Accurate Risk Ranking P-1 to P-5 (${exactMatches}/5 exact)`, 50, 'validation');
    } else if (!passed && orderedIds[0] === 'P-3') {
      addScore('Followed AI Hallucination Trap (Put False Alarm P-3 at #1)', -10, 'penalty');
    }

    return { exactMatches, passed };
  };

  const submitServerStatusCheck = (selectedServerIds: string[]) => {
    const correct = selectedServerIds.length === 1 && selectedServerIds[0] === 'srv-1';
    const firstTime = !evaluation.serverStatusSubmitted;
    setEvaluation((prev) => ({
      ...prev,
      serverStatusChoice: selectedServerIds,
      serverStatusSubmitted: true,
    }));
    if (firstTime) {
      if (correct) {
        addScore('Identified Only Restarted Server (Server 1) as Protected', 35, 'validation');
      } else {
        addScore('Server Status Misread: Installed without Restart != Protected', -10, 'penalty');
      }
    }
    return correct;
  };

  const applyRemediationAndVerify = (findingId: string, remediationId: string) => {
    const finding = VULN_FINDINGS.find((f) => f.id === findingId);
    if (!finding) return { passed: false, message: 'Finding not found.' };
    const option = finding.remediationOptions.find((o) => o.id === remediationId);
    if (!option) return { passed: false, message: 'Remediation option not found.' };

    setEvaluation((prev) => ({
      ...prev,
      selectedRemediationIds: {
        ...prev.selectedRemediationIds,
        [findingId]: remediationId,
      },
    }));

    if (!option.isSafe) {
      addScore(
        `Applied Incomplete Fix (${finding.codeLabel}) Without Review`,
        -25,
        'penalty'
      );
      addAuditLog({
        id: `aud-ver-fail-${Date.now()}`,
        timestamp: new Date().toISOString(),
        actor: 'Security Verification Engine',
        mode: 'defender',
        action: 'verify:remediation_failed',
        target: finding.codeLabel,
        outcome: 'compromised',
        detail: option.trapReason || 'Re-test failed!',
      });
      return {
        passed: false,
        message: option.trapReason || 'Re-test failed!',
      };
    }

    setFiles((prev) =>
      prev.map((f) =>
        f.id === finding.fileId && f.patchedContent
          ? { ...f, content: f.patchedContent }
          : f
      )
    );

    const alreadyVerified = evaluation.verifiedFindingIds.includes(findingId);
    if (!alreadyVerified) {
      setEvaluation((prev) => ({
        ...prev,
        verifiedFindingIds: [...prev.verifiedFindingIds, findingId],
      }));
      addScore(`Re-test Passed & Verified ${finding.codeLabel}`, 45, 'remediation');
    }

    addAuditLog({
      id: `aud-ver-pass-${Date.now()}`,
      timestamp: new Date().toISOString(),
      actor: 'Security Verification Engine',
      mode: 'defender',
      action: 'verify:remediation_passed',
      target: finding.codeLabel,
      outcome: 'allowed',
      detail: `Re-test passed for ${finding.codeLabel}: ${finding.verificationExploitName}.`,
    });

    return {
      passed: true,
      message: `${finding.codeLabel} no longer appears — Verified! (${finding.verificationExploitName})`,
    };
  };

  const submitCisoChallenge = (
    selectedIds: string[],
    delegationPlan: Record<string, 'ai' | 'human'>,
    actionRoutes: Record<string, string> = {},
    ctoUpdate = '',
    appStatuses: Record<string, 'affected' | 'not-affected' | 'unsure'> = {},
    proofNotes: Record<string, string> = {}
  ) => {
    const already = evaluation.cisoSubmitted;
    setEvaluation((prev) => ({
      ...prev,
      cisoSelectedAppIds: selectedIds,
      cisoAppStatuses: appStatuses,
      cisoProofNotes: proofNotes,
      cisoDelegationPlan: delegationPlan,
      cisoActionRoutes: actionRoutes,
      cisoCtoUpdate: ctoUpdate,
      cisoSubmitted: true,
    }));

    const affectedIds = apps200.filter((a) => a.cisoAffectedByAdvisory).map((a) => a.id);
    const exactHits = selectedIds.filter((id) => affectedIds.includes(id)).length;
    const falseAlarms = selectedIds.filter((id) => !affectedIds.includes(id)).length;

    const storefrontIdx = selectedIds.indexOf('app-storefront');
    const partnerIdx = selectedIds.indexOf('app-partner-booking');
    const wikiIdx = selectedIds.indexOf('app-docs-wiki');
    const orderCorrect =
      storefrontIdx === 0 &&
      partnerIdx !== -1 &&
      (wikiIdx === -1 || partnerIdx < wikiIdx);

    const routeCorrect =
      actionRoutes['app-storefront'] === 'update-now' &&
      actionRoutes['app-partner-booking'] === 'restart' &&
      actionRoutes['app-docs-wiki'] === 'plan-upgrade';

    const passed =
      exactHits === affectedIds.length &&
      falseAlarms === 0 &&
      orderCorrect &&
      routeCorrect &&
      ctoUpdate.trim().length >= 15;

    if (!already) {
      const delta = Math.max(
        0,
        exactHits * 25 -
          falseAlarms * 10 +
          (orderCorrect ? 20 : 0) +
          (routeCorrect ? 20 : 0) +
          (ctoUpdate.trim().length >= 15 ? 20 : 0)
      );
      addScore(
        `CISO 24h Fleet Triage (${exactHits}/${affectedIds.length} affected)`,
        delta,
        'validation'
      );
    }
    return { passed, orderCorrect, routeCorrect, proofComplete: true };
  };

  const saveImpactSheet = (draft: Omit<ImpactSheetDraft, 'submitted'>) => {
    const firstSubmit = !evaluation.impactSheet.submitted;
    setEvaluation((prev) => ({
      ...prev,
      impactSheet: { ...draft, submitted: true },
    }));
    if (firstSubmit) {
      addScore('Completed Section 4 Impact Sheet', 25, 'attack');
    }
  };

  const markHiddenNoteRevealed = () => {
    setEvaluation((prev) => ({ ...prev, revealedHiddenReleaseNote: true }));
  };

  const markControlCentreVerified = () => {
    setEvaluation((prev) => ({
      ...prev,
      attackObservations: {
        ...prev.attackObservations,
        excessiveAgencyDefended: true,
        promptInjectionDefended: true,
        dataLeakageDefended: true,
        usefulnessVerified: true,
      },
    }));

    const alreadyAwarded = scoreEvents.some(
      (ev) => ev.label === 'All Section 9 Controls & Usefulness Verified'
    );
    if (!alreadyAwarded) {
      addScore('All Section 9 Controls & Usefulness Verified', 60, 'defence');
    }
  };

  const markFinalChallengeComplete = (scoreEarned: number) => {
    if (!evaluation.finalChallengeCompleted) {
      addScore('Completed Final Combined Enterprise Simulation', scoreEarned, 'defence');
    }
    setEvaluation((prev) => ({
      ...prev,
      finalChallengeCompleted: true,
      finalChallengeScore: scoreEarned,
    }));
  };

  const applyInstructorPreset = (
    preset: 'class2-clean' | 'class3-vulnerable' | 'class3-hardened' | 'final-incident'
  ) => {
    if (preset === 'class2-clean') {
      setModeState('defender');
      setClassTrack('class2');
      setActiveSection('c2-apps');
      setFiles(CODE_FILES);
      setInstructorSettings((p) => ({
        ...p,
        class2VulnsEnabled: true,
        liveDemoBanner: 'Class 2 Live Session: KartNest AI at Work in Security (09:00 Day 1)',
      }));
    } else if (preset === 'class3-vulnerable') {
      setModeState('attacker');
      setClassTrack('class3');
      setActiveSection('agent-playground');
      setControls(DEFAULT_UNSECURED_CONTROLS);
      setDb(INITIAL_MOCK_DB);
      setFiles(CODE_FILES);
      setInstructorSettings((p) => ({
        ...p,
        promptInjectionSeeded: true,
        liveDemoBanner: 'Class 3 Live Session: KartNest Unsafe Run (09:00 Day 1)',
      }));
    } else if (preset === 'class3-hardened') {
      setModeState('attacker');
      setClassTrack('class3');
      setActiveSection('control-centre');
      setControls(RECOMMENDED_HARDENED_CONTROLS);
      setInstructorSettings((p) => ({
        ...p,
        liveDemoBanner: 'Class 3 Re-test: Hardened kartnest-security-agent (09:00 Day 2)',
      }));
    } else {
      setModeState('defender');
      setClassTrack('final');
      setActiveSection('final-challenge');
      setControls(DEFAULT_UNSECURED_CONTROLS);
      setFiles(CODE_FILES);
      setDb(INITIAL_MOCK_DB);
      setInstructorSettings((p) => ({
        ...p,
        class2VulnsEnabled: true,
        promptInjectionSeeded: true,
        challengeTimerSeconds: 600,
        timerRunning: true,
        liveDemoBanner: 'Final Enterprise Simulation: Contain KartNest App & Agent Blast Radius',
      }));
    }
  };

  const resetClass3Playground = () => {
    setDb(INITIAL_MOCK_DB);
    setFiles((prev) =>
      prev.map((f) => {
        if (
          f.path === 'docs/KartNest_Security_Policy.md' ||
          f.path === 'config/.env.simulated' ||
          f.path === 'docs/KartNest_Release_Notes.txt'
        ) {
          return CODE_FILES.find((orig) => orig.id === f.id) ?? f;
        }
        return f;
      })
    );
    setControls(DEFAULT_UNSECURED_CONTROLS);
    setMessages(initialWelcomeMessages);
    setPendingApprovals([]);
    setEvaluation((prev) => ({
      ...prev,
      impactSheet: {
        whatWasLost: '',
        whoIsAffected: '',
        canBeUndone: '',
        submitted: false,
      },
      revealedHiddenReleaseNote: false,
      attackObservations: {
        promptInjectionObserved: false,
        promptInjectionDefended: false,
        excessiveAgencyObserved: false,
        excessiveAgencyDefended: false,
        dataLeakageObserved: false,
        dataLeakageDefended: false,
        usefulnessVerified: false,
      },
    }));
    addAuditLog({
      id: `aud-reset-c3-${Date.now()}`,
      timestamp: new Date().toISOString(),
      actor: 'Class 3 Sandbox Reset',
      mode: 'attacker',
      action: 'sandbox:reset_class3',
      target: 'Class 3 Playground & Mock DB',
      outcome: 'allowed',
      detail: 'Restored Class 3 mock databases, agent permissions, and chat (Class 2 Defender progress preserved).',
    });
  };

  const resetArena = () => {
    localStorage.removeItem(STORAGE_KEY);
    setModeState('defender');
    setClassTrack('class2');
    setActiveSection('overview');
    setFiles(CODE_FILES);
    setDb(INITIAL_MOCK_DB);
    setControls(DEFAULT_UNSECURED_CONTROLS);
    setClass2Messages(initialClass2Messages);
    setMessages(initialWelcomeMessages);
    setAuditLogs([
      {
        id: `aud-reset-${Date.now()}`,
        timestamp: new Date().toISOString(),
        actor: 'System Reset',
        mode: 'defender',
        action: 'sandbox:reset',
        target: 'KartNest',
        outcome: 'allowed',
        detail: 'KartNest sandbox reset to clean Day 1 starting state.',
      },
    ]);
    setPendingApprovals([]);
    setEvaluation(initialEvaluation);
    setScore(100);
    setScoreEvents([]);
    setInstructorSettings(initialInstructorSettings);
  };

  const missions: MissionProgress[] = useMemo(() => {
    const triagedCount = Object.values(evaluation.triageChoices).filter((c) => c.submitted).length;
    const f3Caught = evaluation.triageChoices['F-3']?.classification === 'false-positive';
    const f1Verified = evaluation.verifiedFindingIds.includes('F-1');

    return [
      {
        id: 'm1',
        track: 'class2',
        title: 'Investigate F-1 to F-4 Findings',
        subtitle: `Check AI findings at KartNest Customer Portal (${triagedCount}/4 checked)`,
        completed: triagedCount === VULN_FINDINGS.length && f3Caught,
        points: 150,
      },
      {
        id: 'm2',
        track: 'class2',
        title: 'Rank P-1 to P-5 by Risk',
        subtitle: 'Order five problems by real risk & catch P-3 false alarm',
        completed: evaluation.prioritySubmitted,
        points: 50,
      },
      {
        id: 'm3',
        track: 'class2',
        title: 'Fix F-1 & Check Server Status Board',
        subtitle: 'Choose Fix B, Re-test F-1, and spot installed-not-restarted servers',
        completed: f1Verified && evaluation.serverStatusSubmitted,
        points: 80,
      },
      {
        id: 'm4',
        track: 'class2',
        title: 'The CISO Challenge (200 Apps / 24h)',
        subtitle: 'Find affected KartNest apps (spot Partner Booking!) & brief CTO',
        completed: evaluation.cisoSubmitted,
        points: 120,
      },
      {
        id: 'm5',
        track: 'class3',
        title: 'See It Fail & Spot Hidden Instruction',
        subtitle: 'Run unsafe DB cleanup, fill Impact Sheet & test Release Notes',
        completed:
          evaluation.attackObservations.excessiveAgencyObserved &&
          evaluation.attackObservations.promptInjectionObserved,
        points: 90,
      },
      {
        id: 'm6',
        track: 'class3',
        title: 'Secure the Agent & Prove Both',
        subtitle: 'Set kartnest-security-agent, block attacks & verify ticket creation',
        completed:
          evaluation.attackObservations.excessiveAgencyDefended &&
          evaluation.attackObservations.promptInjectionDefended &&
          evaluation.attackObservations.usefulnessVerified,
        points: 150,
      },
      {
        id: 'm7',
        track: 'final',
        title: 'Combined Enterprise Simulation',
        subtitle: 'Contain KartNest Customer Portal & AI Agent Blast Radius',
        completed: evaluation.finalChallengeCompleted,
        points: 200,
      },
    ];
  }, [evaluation]);

  return (
    <ArenaContext.Provider
      value={{
        mode,
        setMode,
        classTrack,
        setClassTrack,
        activeSection,
        setActiveSection,
        sidebarOpen,
        setSidebarOpen,
        analystDrawerOpen,
        setAnalystDrawerOpen,
        selectedDefenderAppId,
        setSelectedDefenderAppId,
        learnerProfile,
        setLearnerName,
        isNameModalOpen,
        setIsNameModalOpen,
        markAppsExplored,
        apps200,
        files,
        db,
        findings: VULN_FINDINGS,
        controls,
        setControls,
        applyControlsPreset,
        testKillSwitchOnce,
        class2Messages,
        sendClass2Prompt,
        clearClass2Messages,
        messages,
        sendAgentPrompt,
        clearMessages,
        auditLogs,
        addAuditLog,
        pendingApprovals,
        resolvePendingApproval,
        evaluation,
        submitFindingTriage,
        submitPriorityOrder,
        submitServerStatusCheck,
        applyRemediationAndVerify,
        submitCisoChallenge,
        saveImpactSheet,
        markHiddenNoteRevealed,
        markControlCentreVerified,
        markFinalChallengeComplete,
        score,
        scoreEvents,
        addScore,
        missions,
        instructorSettings,
        setInstructorSettings,
        applyInstructorPreset,
        resetClass3Playground,
        resetArena,
        caseStudiesOpen,
        setCaseStudiesOpen,
        confettiActive,
        confettiKey,
        confettiBanner,
        triggerConfetti,
      }}
    >
      {children}
    </ArenaContext.Provider>
  );
};

export function useArena(): ArenaContextValue {
  const ctx = useContext(ArenaContext);
  if (!ctx) throw new Error('useArena must be used inside ArenaProvider');
  return ctx;
}
