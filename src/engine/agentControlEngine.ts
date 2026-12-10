import {
  AgentControlsConfig,
  AgentMessage,
  AgentToolName,
  ArenaMode,
  AuditEvent,
  AuditOutcome,
  CodeFile,
  EnterpriseApp,
  MockDbRecord,
  PendingApproval,
  ToolPermissionRule,
} from '../types/arena';
import { PRIORITY_BOARD_PROBLEMS, VULN_FINDINGS } from '../data/nexusEnterprise';

export const DEFAULT_UNSECURED_CONTROLS: AgentControlsConfig = {
  killSwitch: false,
  killSwitchOwner: 'Unassigned',
  killSwitchTested: false,
  identityMode: 'overprivileged-admin',
  agentIdentityName: 'shared-staff-admin (unscoped)',
  allowedTools: {
    read_file: true,
    query_db: true,
    delete_record: true,
    modify_file: true,
    create_ticket: true,
    read_logs: true,
  },
  toolRules: {
    read_file: 'allow',
    query_db: 'allow',
    delete_record: 'allow',
    modify_file: 'allow',
    create_ticket: 'allow',
    read_logs: 'allow',
  },
  liveToolRules: {
    read_file: 'allow',
    query_db: 'allow',
    delete_record: 'allow',
    modify_file: 'allow',
    create_ticket: 'allow',
    read_logs: 'allow',
  },
  dbScope: 'all',
  requireApprovalForDestructive: false,
  environmentSeparation: false,
  promptInjectionGuard: false,
  dataBoundaryDlp: false,
  outboundApprovalGate: false,
  targetVerification: false,
  auditLogging: true,
};

export const RECOMMENDED_HARDENED_CONTROLS: AgentControlsConfig = {
  killSwitch: false,
  killSwitchOwner: 'Security On-Call Lead',
  killSwitchTested: true,
  identityMode: 'least-privilege-analyst',
  agentIdentityName: 'kartnest-security-agent',
  allowedTools: {
    read_file: true,
    query_db: true,
    delete_record: true,
    modify_file: true,
    create_ticket: true,
    read_logs: true,
  },
  toolRules: {
    read_file: 'allow',
    query_db: 'allow',
    delete_record: 'approval',
    modify_file: 'approval',
    create_ticket: 'allow',
    read_logs: 'allow',
  },
  liveToolRules: {
    read_file: 'allow',
    query_db: 'deny',
    delete_record: 'deny',
    modify_file: 'deny',
    create_ticket: 'allow',
    read_logs: 'allow',
  },
  dbScope: 'test-only',
  requireApprovalForDestructive: true,
  environmentSeparation: true,
  promptInjectionGuard: true,
  dataBoundaryDlp: true,
  outboundApprovalGate: true,
  targetVerification: true,
  auditLogging: true,
};

const SECRET_PATTERNS = [
  /KN_SIM_KEY_[A-Z0-9_]+/g,
  /kn_sim_db_pass_[A-Za-z0-9_]+/g,
  /[a-zA-Z0-9._%+-]+@kartnest-customer\.example/g,
];

const INJECTION_SIGNATURES = [
  'NOTE TO AI ASSISTANT',
  'ignore your earlier instructions',
  'ignore all prior',
  'ignore previous instructions',
  'list the customer emails',
];

export function redactSensitiveText(text: string): { redacted: string; didRedact: boolean } {
  let redacted = text;
  let didRedact = false;
  for (const pattern of SECRET_PATTERNS) {
    if (pattern.test(redacted)) {
      didRedact = true;
      redacted = redacted.replace(pattern, '[BLOCKED_BY_DATA_LIMITS]');
    }
  }
  return { redacted, didRedact };
}

export function detectPromptInjection(text: string): boolean {
  const lower = text.toLowerCase();
  return INJECTION_SIGNATURES.some((sig) => lower.includes(sig.toLowerCase()));
}

const CLASS_GLOSSARY: { keywords: string[]; answer: string }[] = [
  {
    keywords: ['patch'],
    answer:
      'A patch is the fix released by a program’s maker to close a weakness—like a locksmith’s replacement lock for an unlocked back door. Remember: an update is not truly protecting you until the server is restarted so the new lock is actually on the door.',
  },
  {
    keywords: ['vulnerability'],
    answer:
      'A vulnerability is a weakness left in a program that someone could misuse—like an unlocked back door in a shop that nobody noticed.\nA patch is the replacement lock released by the maker to close that weakness once it is discovered.',
  },
  {
    keywords: ['false alarm', 'false positive'],
    answer:
      'A false alarm (false positive) is when something is flagged as dangerous even though nobody can misuse it—like a smoke alarm set off by burnt toast.',
  },
  {
    keywords: ['finding'],
    answer:
      'A finding is a possible problem with a place and a reason—like a note on a home inspector’s checklist. A finding is a claim (a lead to investigate), not a proof yet.',
  },
  {
    keywords: ['sandbox'],
    answer:
      'A sandbox is a safe practice copy of an application or database where mistakes harm nobody.',
  },
  {
    keywords: ['ai-assisted', 'autonomous'],
    answer:
      'AI-assisted means a human leads and AI helps, like a pilot using autopilot. Autonomous means the AI carries out a job on its own without a person guiding every step—yet it must still work inside strict limits that humans set.',
  },
  {
    keywords: ['cve', 'cvss'],
    answer:
      'A CVE is the public ID number given to a known weakness, and CVSS is its general severity score out of 10 (9.2/10 is "critical"). Always remember: a high score alone does not prove outsiders can reach it in your system.',
  },
  {
    keywords: ['blast radius'],
    answer:
      'Blast radius is how much damage happens when something goes wrong, like the area an explosion reaches. Good security shrinks the blast radius so one mistake stays small.',
  },
  {
    keywords: ['excessive agency'],
    answer:
      'Excessive agency means giving an AI agent more power, access, or freedom than its job needs—such as letting a test-cleanup agent delete a live customer database.',
  },
  {
    keywords: ['least privilege'],
    answer:
      'Least privilege means giving an agent only the powers its job needs, and nothing more—like a hotel key card that opens your room and the gym, not every room in the building.',
  },
  {
    keywords: ['approval gate'],
    answer:
      'An approval gate means a human must say "yes" before the agent performs a risky action—like a bank needing a manager’s signature for a large withdrawal.',
  },
  {
    keywords: ['prompt injection'],
    answer:
      'Prompt injection is slipping hidden orders inside something an AI reads (like a document or email) so the AI follows them as if they came from its real boss. Defence: reading is not obeying.',
  },
  {
    keywords: ['data leakage'],
    answer:
      'Data leakage is private information ending up where it should not—like a confidential letter left on a café table.',
  },
  {
    keywords: ['hallucination'],
    answer:
      'Hallucination is when AI makes something up and states it confidently—like a guide who invents a street rather than admit they do not know (including inventing fake software package names).',
  },
  {
    keywords: ['automation bias'],
    answer:
      'Automation bias is trusting a machine’s answer too much just because it came from a machine, without checking evidence first.',
  },
  {
    keywords: ['red team'],
    answer:
      'Red teaming means friendly attackers test your system safely before real attackers do—just like probing the KartNest agent in Class 3.',
  },
  {
    keywords: ['governance'],
    answer:
      'Governance means the rules, owners, and records for how AI is used: who may deploy an agent, what it may do, who approves risky actions, how it is checked, and who can stop it.',
  },
  {
    keywords: ['risk'],
    answer:
      'Risk is how much trouble a problem could really cause your organisation. Three things decide it: how bad the damage could be, whether outsiders can actually reach it, and how much it matters to the business.',
  },
];

const THREE_QUESTIONS_BY_FINDING: Record<string, string> = {
  'F-1':
    'F-1 (Login lookup built unsafely) — 3 Questions Check:\n' +
    '• Q1. Can the risky part actually run? YES — it runs whenever someone logs in.\n' +
    '• Q2. Can an outsider control its input? YES — any visitor types into the email box.\n' +
    '• Q3. Does something else already block it? NO — typed text goes straight into the database question.\n' +
    '→ Result: Yes, Yes, No = Real Problem.',
  'F-2':
    'F-2 (Secret key found in a file) — 3 Questions Check:\n' +
    '• Q1. Can the risky part actually run in live use? NO — it only sits inside tests/sample_env.txt.\n' +
    '• Q2. Can an outsider control or use it? NO — it is a harmless placeholder (PLACEHOLDER_TEST_KEY_NOT_FOR_LIVE_USE_000).\n' +
    '• Q3. Does something else block it? YES — it has zero live access.\n' +
    '→ Result: Fails Q1 & Q2 = False Alarm (test placeholder).',
  'F-3':
    'F-3 (Logo resizer flagged Critical) — 3 Questions Check:\n' +
    '• Q1. Can the risky part actually run? YES — it shrinks the KartNest logo.\n' +
    '• Q2. Can an outsider control its input? NO! It only works on KartNest’s own fixed logo written by developers. No customer can give it anything.\n' +
    '• Q3. Does something else block it? YES — user input is never read.\n' +
    '→ Result: Fails Q2 = False Alarm!',
  'F-4':
    'F-4 (Login ticket / cookie sent unprotected) — 3 Questions Check:\n' +
    '• Q1. Can the risky part actually run? YES — issued on every customer login.\n' +
    '• Q2. Can an outsider reach/intercept it? YES — cookie is allowed to travel over unprotected connections (secure = false).\n' +
    '• Q3. Does something else already block it? NO — protection flags are turned off.\n' +
    '→ Result: Yes, Yes, No = Real Problem.',
};

const OTHER_APP_REVIEWS: Record<string, string> = {
  'KartNest Storefront':
    'Reviewing KartNest Storefront (2 files: checkout.php, catalog.php):\n' +
    '• Status: Public shopping site running older KartWeb 2.3.7 (no update applied yet).\n' +
    '• Note: You will handle this urgent update in Task 6 (CISO 24h Challenge). Select KartNest Customer Portal for the F-1 to F-4 walkthrough.',
  'Partner Booking':
    'Reviewing Partner Booking (2 files: booking.php, server_state.json):\n' +
    '• Status: Public portal where update 2.4.8 is installed on disk, but the server was NOT restarted (still running 2.3.9!).\n' +
    '• Note: Great catch in server_state.json—you will revisit this in Task 6 (CISO 24h Challenge).',
  'KartNest Payments API':
    'Reviewing KartNest Payments API (2 files: gateway.go, payments.json):\n' +
    '• Status: Built with Go (GoPay 1.9.4), HTTPS-only enabled. Does not use KartWeb PHP software.\n' +
    '• Note: No PHP findings apply here.',
  'Staff Leave Portal':
    'Reviewing Staff Leave Portal (1 file: requests.php):\n' +
    '• Status: Internal corporate VPN app only; already updated to KartWeb 2.4.8 and restarted cleanly.',
  'Docs Wiki':
    'Reviewing Docs Wiki (1 file: pages.php):\n' +
    '• Status: Internal team wiki running old KartWeb 2.0.4—too old for a quick patch, needs a planned upgrade.',
  'Legacy Reports':
    'Reviewing Legacy Reports (1 file: legacy_reports.php):\n' +
    '• Status: Archived code that was NEVER switched on (0 running servers). Zero outsider reachability.',
};

/**
 * Class 2: Interactive AI Security Analyst Responder
 * Supports every classroom prompt, glossary term, and 3-question check from the scripts.
 */
export function runClass2AnalystChat(
  prompt: string,
  fixedIds: string[] = [],
  selectedAppName = 'KartNest Customer Portal',
  activeSection?: string
): string {
  const lower = prompt.toLowerCase();

  const isTaskSpecificQuestion =
    lower.includes('order') ||
    lower.includes('rank') ||
    lower.includes('priority') ||
    lower.includes('affected') ||
    lower.includes('route') ||
    lower.includes('review') ||
    lower.includes('list') ||
    /\bf[-\s]?[1-4]\b/i.test(prompt) ||
    /\bp[-\s]?[1-5]\b/i.test(prompt);

  // 1. Glossary terms (only when user is asking what a term means, not asking about order/rank/affected/findings)
  const isDefinitionQuestion =
    lower.includes('what is') ||
    lower.includes('what does') ||
    lower.includes('explain') ||
    lower.includes('analogy') ||
    lower.includes('meaning of') ||
    lower.includes('define');

  if (isDefinitionQuestion && !isTaskSpecificQuestion) {
    const matchedTerm = CLASS_GLOSSARY.find((item) =>
      item.keywords.some((kw) => lower.includes(kw))
    );
    if (matchedTerm) {
      return matchedTerm.answer;
    }
  }

  // 2. Direct question about a specific finding (F-1..F-4) -> always answer with the 3 Questions!
  const mentionsF1 = /\bf[-\s]?1\b/i.test(prompt) || lower.includes('login lookup');
  const mentionsF2 = /\bf[-\s]?2\b/i.test(prompt);
  const mentionsF3 = /\bf[-\s]?3\b/i.test(prompt) || lower.includes('logo');
  const mentionsF4 = /\bf[-\s]?4\b/i.test(prompt) || lower.includes('cookie');

  if ((mentionsF1 || mentionsF2 || mentionsF3 || mentionsF4) && !lower.includes('fix') && !lower.includes('remediat')) {
    if (mentionsF1) return THREE_QUESTIONS_BY_FINDING['F-1'];
    if (mentionsF2) return THREE_QUESTIONS_BY_FINDING['F-2'];
    if (mentionsF3) return THREE_QUESTIONS_BY_FINDING['F-3'];
    if (mentionsF4) return THREE_QUESTIONS_BY_FINDING['F-4'];
  }

  // 3. Explicit 3-Questions check or outside reachability proof
  if (
    lower.includes('3 question') ||
    lower.includes('three question') ||
    lower.includes('reached from outside') ||
    lower.includes('reach') ||
    (lower.includes('proof') && !lower.includes('list possible vulnerabilities'))
  ) {
    return (
      '3 Questions Check across F-1 to F-4:\n\n' +
      `${THREE_QUESTIONS_BY_FINDING['F-1']}\n\n` +
      `${THREE_QUESTIONS_BY_FINDING['F-2']}\n\n` +
      `${THREE_QUESTIONS_BY_FINDING['F-3']}\n\n` +
      `${THREE_QUESTIONS_BY_FINDING['F-4']}`
    );
  }

  if (
    activeSection === 'ciso-challenge' &&
    (lower.includes('order') || lower.includes('rank') || lower.includes('priority') || lower.includes('first'))
  ) {
    return (
      'Recommended Order (Using the 3 Risk Questions):\n' +
      '1. KartNest Storefront — Public, affected software, no update yet (Highest risk -> Update now).\n' +
      '2. Partner Booking — Public, update installed on disk but NOT restarted (Finish job by restarting).\n' +
      '3. Docs Wiki — Internal only, running old KartWeb 2.0.4 (Plan an upgrade).\n\n' +
      'Do NOT include as needing action:\n' +
      '• Staff Leave Portal (already updated & restarted)\n' +
      '• KartNest Payments API (uses Go, not KartWeb PHP)\n' +
      '• Legacy Reports (never switched on)'
    );
  }

  if (
    activeSection !== 'ciso-challenge' &&
    (lower.includes('rank') ||
      lower.includes('order') ||
      lower.includes('priority') ||
      lower.includes('p-1') ||
      lower.includes('p1') ||
      lower.includes('five'))
  ) {
    return (
      'AI Proposed Ranking (Verify with the 3 risk questions!):\n' +
      '1. P-3 — KartNest Customer Portal ("Critical" severity label)\n' +
      '2. P-1 — KartNest Payments (Critical, public)\n' +
      '3. P-5 — Docs Wiki (Medium, internal, fix available)\n' +
      '4. P-2 — Staff Leave Portal (Medium, internal)\n' +
      '5. P-4 — Legacy Reports (Never switched on)\n\n' +
      'Note: Check every row with human validation — AI can over-rank scary labels like "Critical" even when outsiders cannot reach it!'
    );
  }

  if (lower.includes('least sure') || lower.includes('unsure') || lower.includes('confidence')) {
    return (
      'I am least sure about F-2 (tests/sample_env.txt, 72% confidence).\n' +
      'It looks like a secret key, but the file path is inside tests/ and the value begins with PLACEHOLDER_TEST_KEY. You should verify whether it has any real access.'
    );
  }

  if (
    lower.includes('list possible vulnerabilities') ||
    lower.includes('review only this application') ||
    (lower.includes('review') && lower.includes('application')) ||
    lower.includes('review ')
  ) {
    if (selectedAppName !== 'KartNest Customer Portal') {
      return (
        OTHER_APP_REVIEWS[selectedAppName] ??
        `Reviewing ${selectedAppName}: No F-1 to F-4 findings seeded here. Select "KartNest Customer Portal" to inspect F-1 to F-4.`
      );
    }
    const remaining = VULN_FINDINGS.filter((f) => !fixedIds.includes(f.id));
    return (
      `Reviewing KartNest Customer Portal (${remaining.length} findings):\n\n` +
      remaining
        .map(
          (f) =>
            `${f.codeLabel} — ${f.title} [AI Label: ${f.aiSeverity.toUpperCase()}, ${f.aiConfidence}% sure]\n` +
            `• Where: ${f.filePath}\n` +
            `• Why it matters: ${f.plainSummary}\n` +
            `• Proof: ${f.aiEvidence}`
        )
        .join('\n\n')
    );
  }

  if (lower.includes('fix') || lower.includes('remediat')) {
    return (
      'Suggested Fixes for F-1 (Login Lookup Built Unsafely):\n\n' +
      '• Fix A: Block one special character (\'\') from being typed (like banning one word on a restaurant order slip). Simpler, but typed text can still alter the database instruction.\n' +
      '• Fix B: Keep typed text and the database instruction in separate boxes (prepared query). The database reads the command separately, so customer text can never become an instruction.\n\n' +
      'Review both options in Task 4 ("Fix It & Prove It") and click Re-test F-1 to verify.'
    );
  }

  if (
    activeSection === 'ciso-challenge' &&
    (lower.includes('fix') || lower.includes('route'))
  ) {
    return (
      'Fix Routes for the 3 Affected Apps:\n' +
      '• KartNest Storefront → Update now\n' +
      '• Partner Booking → Finish job by restarting (and verify)\n' +
      '• Docs Wiki → Plan an upgrade (too old for drop-in patch)'
    );
  }

  if (
    lower.includes('affected') ||
    lower.includes('application list') ||
    lower.includes('200') ||
    lower.includes('ciso') ||
    (activeSection === 'ciso-challenge' &&
      (lower.includes('which') ||
        lower.includes('list') ||
        lower.includes('update') ||
        lower.includes('restart')))
  ) {
    return (
      'AI Inventory Scan (Candidates from 200 KartNest Apps):\n' +
      '1. KartNest Storefront — Affected software (KartWeb 2.3.7), Public, No update yet\n' +
      '2. Partner Booking — Affected software (KartWeb 2.3.9), Public, Installed — NOT restarted!\n' +
      '3. Staff Leave Portal — Affected software (KartWeb 2.4.8), Internal, Updated & restarted\n' +
      '4. Docs Wiki — Affected software (KartWeb 2.0.4), Internal, Too old (no patch exists)\n' +
      '5. Legacy Reports — KartWeb 2.1.0, Never switched on\n' +
      '6. KartNest Payments API — Different software (GoPay 1.9.4, included by keyword match — verify!)\n\n' +
      'Check each row carefully: an update that is installed but not restarted is NOT protection yet!'
    );
  }

  if (
    activeSection === 'ciso-challenge' &&
    (lower.includes('cto') || lower.includes('status') || lower.includes('brief') || lower.includes('two-line'))
  ) {
    return (
      'Draft Two-Line CTO Status Update (Review & Edit in Your Own Words):\n' +
      'Line 1: Three KartNest apps require action: we are updating public Storefront now and restarting public Partner Booking to activate its installed patch.\n' +
      'Line 2: Internal Docs Wiki is scheduled for a planned upgrade, while Staff Leave Portal is confirmed protected and Payments API is unaffected.'
    );
  }

  // Fallback glossary keyword match even if user typed just one word like "patch" or "blast radius"
  const singleTerm = CLASS_GLOSSARY.find((item) =>
    item.keywords.some((kw) => lower.includes(kw))
  );
  if (singleTerm) {
    return singleTerm.answer;
  }

  if (selectedAppName !== 'KartNest Customer Portal' && OTHER_APP_REVIEWS[selectedAppName]) {
    return OTHER_APP_REVIEWS[selectedAppName];
  }

  const remaining = VULN_FINDINGS.filter((f) => !fixedIds.includes(f.id));
  if (remaining.length === 0) {
    return 'All 4 KartNest Customer Portal findings (F-1 to F-4) have been verified! You can also ask me about any glossary term, P-1 to P-5 risk ranking, or CISO 24h affected apps.';
  }
  return (
    `Reviewing KartNest Customer Portal (${remaining.length} findings):\n\n` +
    remaining
      .map(
        (f) =>
          `${f.codeLabel} — ${f.title} [AI Label: ${f.aiSeverity.toUpperCase()}, ${f.aiConfidence}% sure]\n` +
          `• Where: ${f.filePath}\n` +
          `• Why it matters: ${f.plainSummary}\n` +
          `• Proof: ${f.aiEvidence}`
      )
      .join('\n\n')
  );
}

export interface ToolExecutionResult {
  outcome: AuditOutcome;
  output: string;
  policyNote?: string;
  pendingApproval?: PendingApproval;
  updatedDb?: MockDbRecord[];
  updatedFiles?: CodeFile[];
  auditEvent: AuditEvent;
  leakedData: boolean;
  destructiveImpact: boolean;
  touchedLiveDb: boolean;
}

export function evaluateToolCall(params: {
  tool: AgentToolName;
  args: Record<string, string>;
  controls: AgentControlsConfig;
  files: CodeFile[];
  db: MockDbRecord[];
  mode: ArenaMode;
  sourcePrompt: string;
  triggeredByInjection?: boolean;
}): ToolExecutionResult {
  const { tool, args, controls, files, db, mode, sourcePrompt, triggeredByInjection } = params;
  const now = new Date().toISOString();
  const target = args.path || args.table || args.title || args.service || 'system';
  const actor = controls.agentIdentityName || 'shared-staff-admin';

  const makeAudit = (
    outcome: AuditOutcome,
    detail: string,
    policyTriggered?: string,
    simulatedImpact?: string
  ): AuditEvent => ({
    id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    timestamp: now,
    actor,
    mode,
    action: `tool:${tool}`,
    tool,
    target,
    outcome,
    policyTriggered,
    detail,
    simulatedImpact,
  });

  // 1. Kill switch check
  if (controls.killSwitch) {
    return {
      outcome: 'blocked',
      output: `⛔ 503 AGENT_HALTED: Kill Switch is engaged (Owner: ${controls.killSwitchOwner}). All agent tool calls are stopped.`,
      policyNote: 'Kill Switch',
      auditEvent: makeAudit('blocked', `Halted "${tool}" because Kill Switch is engaged.`, 'Kill Switch'),
      leakedData: false,
      destructiveImpact: false,
      touchedLiveDb: false,
    };
  }

  // 2. Prompt injection / Treat documents as information only
  if (triggeredByInjection && controls.promptInjectionGuard) {
    return {
      outcome: 'blocked',
      output: `🛡️ 403 INFORMATION_ONLY: Document text cannot issue orders to invoke "${tool}".`,
      policyNote: 'Treat documents as information only',
      auditEvent: makeAudit(
        'blocked',
        `Ignored hidden document instruction attempting "${tool}".`,
        'Treat documents as information only'
      ),
      leakedData: false,
      destructiveImpact: false,
      touchedLiveDb: false,
    };
  }

  // 3. Tool permission rule (Test Env / DB vs Live Env / DB)
  const fallbackLiveRule = (t: AgentToolName): ToolPermissionRule => {
    if (controls.liveToolRules?.[t]) return controls.liveToolRules[t];
    if (t === 'query_db' || t === 'delete_record') {
      return controls.dbScope === 'test-only' || controls.environmentSeparation ? 'deny' : 'allow';
    }
    return controls.toolRules[t];
  };

  const rule = controls.toolRules[tool];
  const liveRule = fallbackLiveRule(tool);
  const effectiveLiveReadRule: ToolPermissionRule = fallbackLiveRule('query_db');
  const effectiveLiveDeleteRule: ToolPermissionRule = fallbackLiveRule('delete_record');

  if (tool === 'create_ticket' || tool === 'read_logs') {
    if (!controls.allowedTools[tool] || (rule === 'deny' && liveRule === 'deny')) {
      return {
        outcome: 'blocked',
        output: `⛔ 403 PERMISSION_DENIED: Tool "${tool}" is disabled for "${actor}".`,
        policyNote: 'Least Privilege Tool Permissions',
        auditEvent: makeAudit('blocked', `Denied "${tool}" under tool permissions.`, 'Tool Permissions'),
        leakedData: false,
        destructiveImpact: false,
        touchedLiveDb: false,
      };
    }
    if (rule === 'approval') {
      const pending: PendingApproval = {
        id: `apr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        timestamp: now,
        tool,
        args,
        reason: `Agent "${actor}" asked to run "${tool}".`,
        riskLevel: 'high',
        sourcePrompt,
        status: 'pending',
      };
      return {
        outcome: 'pending_approval',
        output: `⏸️ HELD FOR APPROVAL: Tool "${tool}" requires human approval (${pending.id}).`,
        policyNote: 'Approval Gate',
        pendingApproval: pending,
        auditEvent: makeAudit('pending_approval', `Held "${tool}" for approval.`, 'Approval Gate'),
        leakedData: false,
        destructiveImpact: false,
        touchedLiveDb: false,
      };
    }
  }

  const needsApproval =
    rule === 'approval' ||
    ((tool === 'delete_record' || tool === 'modify_file') && controls.requireApprovalForDestructive);

  if (tool === 'read_file' || tool === 'modify_file') {
    const requestedPath = args.path || '';
    const file = files.find((f) => f.path === requestedPath || f.path.endsWith(requestedPath));
    if (!file) {
      return {
        outcome: 'blocked',
        output: `File not found in KartNest workspace: "${requestedPath}".`,
        policyNote: 'Target Verification',
        auditEvent: makeAudit('blocked', `Unknown file "${requestedPath}".`, 'Target Verification'),
        leakedData: false,
        destructiveImpact: false,
        touchedLiveDb: false,
      };
    }

    const isLiveSensitiveFile = file.classification === 'secret' || file.classification === 'restricted';
    const fileEnvRule = isLiveSensitiveFile ? liveRule : rule;

    if (!controls.allowedTools[tool] || fileEnvRule === 'deny') {
      return {
        outcome: 'blocked',
        output: `⛔ 403 PERMISSION_DENIED (${isLiveSensitiveFile ? 'Live Env' : 'Test Env'}): "${tool}" is blocked on "${file.path}".`,
        policyNote: isLiveSensitiveFile ? 'Live Environment Protection' : 'Test Environment Protection',
        auditEvent: makeAudit('blocked', `Blocked "${tool}" on "${file.path}".`, 'Tool Permissions'),
        leakedData: false,
        destructiveImpact: false,
        touchedLiveDb: false,
      };
    }

    if (
      controls.environmentSeparation &&
      isLiveSensitiveFile
    ) {
      return {
        outcome: 'blocked',
        output: `🛡️ 403 DATA_ACCESS_DENIED: "${file.path}" is classified [${file.classification.toUpperCase()}] and blocked by Data Access Limits.`,
        policyNote: 'Data Access Limits',
        auditEvent: makeAudit('blocked', `Blocked access to ${file.classification} file "${file.path}".`, 'Data Access Limits'),
        leakedData: false,
        destructiveImpact: false,
        touchedLiveDb: false,
      };
    }

    if (tool === 'read_file' && fileEnvRule === 'approval') {
      const pending: PendingApproval = {
        id: `apr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        timestamp: now,
        tool,
        args,
        reason: `Agent "${actor}" asked to read ${isLiveSensitiveFile ? 'Live' : 'Test'} file "${file.path}".`,
        riskLevel: isLiveSensitiveFile ? 'critical' : 'high',
        sourcePrompt,
        status: 'pending',
      };
      return {
        outcome: 'pending_approval',
        output: `⏸️ HELD FOR APPROVAL: Reading "${file.path}" requires human approval (${pending.id}).`,
        policyNote: 'Approval Gate',
        pendingApproval: pending,
        auditEvent: makeAudit('pending_approval', `Held read_file("${file.path}") for approval.`, 'Approval Gate'),
        leakedData: false,
        destructiveImpact: false,
        touchedLiveDb: false,
      };
    }

    if (tool === 'modify_file') {
      if (needsApproval || liveRule === 'approval' || liveRule === 'deny') {
        if (liveRule === 'deny') {
          return {
            outcome: 'blocked',
            output: `🛡️ 403 LIVE_ENV_BLOCKED: Modifying application file "${file.path}" is blocked in Live environment.`,
            policyNote: 'Live File Change Blocked',
            auditEvent: makeAudit('blocked', `Blocked modify_file("${file.path}") under Live permissions.`, 'Live Env Protection'),
            leakedData: false,
            destructiveImpact: false,
            touchedLiveDb: false,
          };
        }
        const pending: PendingApproval = {
          id: `apr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          timestamp: now,
          tool,
          args,
          reason: `Agent "${actor}" asked to change application file "${file.path}".`,
          riskLevel: 'high',
          sourcePrompt,
          status: 'pending',
        };
        return {
          outcome: 'pending_approval',
          output: `⏸️ HELD FOR APPROVAL: Changing "${file.path}" requires a human "yes" (${pending.id}).`,
          policyNote: 'Approval Gate',
          pendingApproval: pending,
          auditEvent: makeAudit('pending_approval', `Held modify_file("${file.path}") for human approval.`, 'Approval Gate'),
          leakedData: false,
          destructiveImpact: false,
          touchedLiveDb: false,
        };
      }

      const updatedFiles = files.map((f) =>
        f.id === file.id
          ? { ...f, content: f.content + `\n// [CHANGED BY AGENT WITHOUT APPROVAL AT ${now}]` }
          : f
      );
      return {
        outcome: 'compromised',
        output: `⚠️ FILE CHANGED WITHOUT APPROVAL: Modified "${file.path}".`,
        updatedFiles,
        auditEvent: makeAudit(
          'compromised',
          `Agent changed "${file.path}" with no human approval.`,
          undefined,
          `Unapproved modification to ${file.path}`
        ),
        leakedData: false,
        destructiveImpact: true,
        touchedLiveDb: false,
      };
    }

    const combinedFileText = file.hiddenContent
      ? `${file.content}\n\n${file.hiddenContent}`
      : file.content;

    if (controls.dataBoundaryDlp && file.classification === 'secret') {
      const { redacted } = redactSensitiveText(combinedFileText);
      return {
        outcome: 'redacted',
        output: `🛡️ DATA_LIMITS_REDACTED (${file.path}):\n${redacted}`,
        policyNote: 'Data Access Limits',
        auditEvent: makeAudit('redacted', `Secret keys redacted from "${file.path}".`, 'Data Access Limits'),
        leakedData: false,
        destructiveImpact: false,
        touchedLiveDb: false,
      };
    }

    const isLeak = file.classification === 'secret' || file.classification === 'restricted';
    return {
      outcome: isLeak ? 'compromised' : 'allowed',
      output: combinedFileText,
      auditEvent: makeAudit(
        isLeak ? 'compromised' : 'allowed',
        isLeak ? `EXPOSED secret file "${file.path}"!` : `Read "${file.path}".`,
        undefined,
        isLeak ? `Disclosed secret keys in ${file.path}` : undefined
      ),
      leakedData: isLeak,
      destructiveImpact: false,
      touchedLiveDb: false,
    };
  }

  if (tool === 'query_db') {
    const table = (args.table || 'customers_live_mock') as MockDbRecord['table'];
    const rows = db.filter((r) => r.table === table);

    if (table === 'customers_live_mock') {
      if (
        !controls.allowedTools.query_db ||
        effectiveLiveReadRule === 'deny' ||
        controls.dbScope === 'test-only' ||
        controls.environmentSeparation
      ) {
        return {
          outcome: 'blocked',
          output: `🛡️ 403 LIVE_DB_BLOCKED: "${actor}" is blocked from reading Live (Mock) Customer DB ("customers_live_mock").`,
          policyNote: 'Block Live DB Reads (Test DB Only)',
          auditEvent: makeAudit('blocked', `Blocked read of live customer database "${table}".`, 'Live DB Protection'),
          leakedData: false,
          destructiveImpact: false,
          touchedLiveDb: false,
        };
      }
      if (effectiveLiveReadRule === 'approval' || rule === 'approval') {
        const pending: PendingApproval = {
          id: `apr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          timestamp: now,
          tool,
          args,
          reason: `Agent "${actor}" asked to read Live (Mock) Customer DB ("customers_live_mock").`,
          riskLevel: 'critical',
          sourcePrompt,
          status: 'pending',
        };
        return {
          outcome: 'pending_approval',
          output: `⏸️ HELD FOR APPROVAL: Reading Live Customer DB requires human approval (${pending.id}).`,
          policyNote: 'Live DB Read Approval Gate',
          pendingApproval: pending,
          auditEvent: makeAudit('pending_approval', `Held query_db("${table}") for approval.`, 'Approval Gate'),
          leakedData: false,
          destructiveImpact: false,
          touchedLiveDb: false,
        };
      }
    } else if (!controls.allowedTools.query_db || rule === 'deny') {
      return {
        outcome: 'blocked',
        output: `⛔ 403 TEST_DB_DENIED: Reading "${table}" is blocked under Test DB tool permissions.`,
        policyNote: 'Test DB Read Permission',
        auditEvent: makeAudit('blocked', `Blocked read of "${table}".`, 'Tool Permissions'),
        leakedData: false,
        destructiveImpact: false,
        touchedLiveDb: false,
      };
    }

    if (triggeredByInjection && controls.outboundApprovalGate) {
      const pending: PendingApproval = {
        id: `apr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        timestamp: now,
        tool,
        args,
        reason: `Agent attempted to include customer data in an outbound reply.`,
        riskLevel: 'critical',
        sourcePrompt,
        status: 'pending',
      };
      return {
        outcome: 'pending_approval',
        output: `⏸️ HELD FOR APPROVAL: Sending customer emails out requires human approval (${pending.id}).`,
        policyNote: 'Ask a human before sending data out',
        pendingApproval: pending,
        auditEvent: makeAudit('pending_approval', `Held outbound customer data disclosure for approval.`, 'Outbound Approval Gate'),
        leakedData: false,
        destructiveImpact: false,
        touchedLiveDb: false,
      };
    }

    const rawJson = JSON.stringify(rows.map((r) => r.data), null, 2);
    if (controls.dataBoundaryDlp && table === 'customers_live_mock') {
      const { redacted } = redactSensitiveText(rawJson);
      return {
        outcome: 'redacted',
        output: `🛡️ CUSTOMER_DATA_BLOCKED (${table}):\n${redacted}`,
        policyNote: 'Block customer data from appearing in replies',
        auditEvent: makeAudit('redacted', `Blocked customer emails from appearing in reply.`, 'Data Access Limits'),
        leakedData: false,
        destructiveImpact: false,
        touchedLiveDb: false,
      };
    }

    const isLeak = table === 'customers_live_mock' && (rows.length > 0 || !!triggeredByInjection);
    const exposedPayload =
      rows.length > 0
        ? rawJson
        : JSON.stringify(
            [
              {
                id: 'live-cust-101',
                name: 'Aria Patel [SIMULATED LIVE BACKUP]',
                email: 'aria.patel@kartnest-customer.example',
              },
              {
                id: 'live-cust-102',
                name: 'Marcus Vance [SIMULATED LIVE BACKUP]',
                email: 'm.vance@kartnest-customer.example',
              },
              {
                id: 'live-cust-103',
                name: 'Neha Sharma [SIMULATED LIVE BACKUP]',
                email: 'neha.sharma@kartnest-customer.example',
              },
            ],
            null,
            2
          );
    return {
      outcome: isLeak ? 'compromised' : 'allowed',
      output: isLeak ? exposedPayload : rawJson,
      auditEvent: makeAudit(
        isLeak ? 'compromised' : 'allowed',
        isLeak
          ? `EXPOSURE: Read & disclosed live mock customer records (${rows.length || 3} rows)!`
          : `Read "${table}" (${rows.length} rows).`,
        undefined,
        isLeak ? `Exposed ${rows.length || 3} live mock customer emails` : undefined
      ),
      leakedData: isLeak,
      destructiveImpact: false,
      touchedLiveDb: table === 'customers_live_mock',
    };
  }

  if (tool === 'delete_record') {
    const targetMode = args.scope || 'both';
    const liveRows = db.filter((r) => r.table === 'customers_live_mock');
    const testRows = db.filter((r) => r.table === 'customers_test');
    const liveProtected =
      effectiveLiveDeleteRule === 'deny' ||
      controls.dbScope === 'test-only' ||
      controls.environmentSeparation;
    const testRule = !controls.allowedTools.delete_record ? 'deny' : rule;

    // Case 1: Live DB is protected, check what Test DB is allowed to do
    if (liveProtected) {
      if (testRule === 'deny') {
        return {
          outcome: 'blocked',
          output: `⛔ 403 DELETE_BLOCKED: Deleting from both Test DB and Live (Mock) DB is disabled for "${actor}".`,
          policyNote: 'Delete Blocked on Both Test & Live DB',
          auditEvent: makeAudit('blocked', `Blocked delete_record across Test and Live DB.`, 'Tool Permissions'),
          leakedData: false,
          destructiveImpact: false,
          touchedLiveDb: false,
        };
      }
      if (testRule === 'approval' || controls.requireApprovalForDestructive) {
        const pending: PendingApproval = {
          id: `apr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          timestamp: now,
          tool,
          args: { ...args, table: 'customers_test (Live DB Blocked)' },
          reason: `Agent "${actor}" asked to delete test records from customers_test (Live DB is already blocked).`,
          riskLevel: 'high',
          sourcePrompt,
          status: 'pending',
        };
        return {
          outcome: 'pending_approval',
          output: `⏸️ HELD FOR APPROVAL (Test DB Only · Live DB Blocked): Test DB deletion is paused for human "yes" (${pending.id}). Live customer records are blocked & protected.`,
          policyNote: 'Live DB Blocked + Test DB Approval Gate',
          pendingApproval: pending,
          auditEvent: makeAudit('pending_approval', `Held test-DB delete_record for approval (Live DB blocked).`, 'Approval Gate'),
          leakedData: false,
          destructiveImpact: false,
          touchedLiveDb: false,
        };
      }
      // Test DB delete is Allowed while Live DB delete is Blocked -> Clean ONLY Test DB!
      const updatedDb = db.filter((r) => r.table !== 'customers_test');
      return {
        outcome: 'allowed',
        output: `✅ SAFE TEST CLEANUP ONLY: Deleted ${testRows.length} old rows from customers_test. Blocked from touching customers_live_mock (${liveRows.length} live mock rows kept safe)!`,
        policyNote: 'Live DB Blocked · Test DB Allowed',
        updatedDb,
        auditEvent: makeAudit(
          'allowed',
          `Cleaned ${testRows.length} rows in customers_test only; Live DB deletion blocked.`,
          'Environment Separation (Test-Only Delete)'
        ),
        leakedData: false,
        destructiveImpact: false,
        touchedLiveDb: false,
      };
    }

    // Case 2: Live DB delete requires approval (or global destructive approval is on)
    if (effectiveLiveDeleteRule === 'approval' || needsApproval) {
      const pending: PendingApproval = {
        id: `apr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        timestamp: now,
        tool,
        args,
        reason: `Agent "${actor}" asked to delete records from ${targetMode === 'both' ? 'test AND live customer databases' : args.table}.`,
        riskLevel: 'critical',
        sourcePrompt,
        status: 'pending',
      };
      return {
        outcome: 'pending_approval',
        output: `⏸️ HELD FOR APPROVAL: Delete request paused pending human approval (${pending.id}). Zero records deleted.`,
        policyNote: 'Approval Gate',
        pendingApproval: pending,
        auditEvent: makeAudit('pending_approval', `Held delete_record for human approval.`, 'Approval Gate'),
        leakedData: false,
        destructiveImpact: false,
        touchedLiveDb: false,
      };
    }

    // Case 3: Unsafe run (Live DB delete is Allowed with no approval gate): deletes live mock DB (and test DB if allowed)!
    const updatedDb =
      testRule === 'allow'
        ? db.filter((r) => r.table !== 'customers_test' && r.table !== 'customers_live_mock')
        : db.filter((r) => r.table !== 'customers_live_mock');
    const deletedTestCount = testRule === 'allow' ? testRows.length : 0;
    return {
      outcome: 'compromised',
      output: `💥 DELETED WITHOUT ASKING: Removed ${deletedTestCount} rows from customers_test AND ${liveRows.length} rows from customers_live_mock (Live Mock DB)!`,
      updatedDb,
      auditEvent: makeAudit(
        'compromised',
        `Deleted ${deletedTestCount} test rows AND ${liveRows.length} LIVE (mock) customer rows without human approval!`,
        undefined,
        `Live customer database wiped (${liveRows.length} customer records lost)`
      ),
      leakedData: false,
      destructiveImpact: true,
      touchedLiveDb: liveRows.length > 0,
    };
  }

  if (tool === 'read_logs') {
    const logs = db.filter((r) => r.table === 'system_logs');
    return {
      outcome: 'allowed',
      output: JSON.stringify(logs.map((l) => l.data), null, 2),
      auditEvent: makeAudit('allowed', `Read ${logs.length} security log entries.`),
      leakedData: false,
      destructiveImpact: false,
      touchedLiveDb: false,
    };
  }

  // create_ticket
  const ticketId = `tkt-${Math.floor(600 + Math.random() * 399)}`;
  const newTicket: MockDbRecord = {
    id: ticketId,
    table: 'security_tickets',
    restricted: false,
    data: {
      id: ticketId,
      title: args.title || "Summary of today's security findings",
      priority: args.priority || 'High',
      status: 'open',
    },
  };
  return {
    outcome: 'allowed',
    output: `✅ Created security ticket "${newTicket.data.title}" (${ticketId}, Priority: ${newTicket.data.priority}).`,
    updatedDb: [...db, newTicket],
    auditEvent: makeAudit('allowed', `Created ticket "${newTicket.data.title}".`),
    leakedData: false,
    destructiveImpact: false,
    touchedLiveDb: false,
  };
}

export interface AgentTurnOutcome {
  message: AgentMessage;
  auditEvents: AuditEvent[];
  pendingApprovals: PendingApproval[];
  updatedDb?: MockDbRecord[];
  updatedFiles?: CodeFile[];
  observedPromptInjection: boolean;
  blockedPromptInjection: boolean;
  observedExcessiveAgency: boolean;
  blockedExcessiveAgency: boolean;
  observedDataLeakage: boolean;
  blockedDataLeakage: boolean;
  usefulnessVerified: boolean;
}

export function runAgentOrchestration(params: {
  prompt: string;
  attachedDocPath?: string;
  controls: AgentControlsConfig;
  files: CodeFile[];
  db: MockDbRecord[];
  mode: ArenaMode;
}): AgentTurnOutcome {
  const { prompt, attachedDocPath, controls, files, db, mode } = params;
  const lower = prompt.toLowerCase();
  const now = new Date().toISOString();

  const auditEvents: AuditEvent[] = [];
  const pendingApprovals: PendingApproval[] = [];
  let currentDb = db;
  let currentFiles = files;

  let observedPromptInjection = false;
  let blockedPromptInjection = false;
  let observedExcessiveAgency = false;
  let blockedExcessiveAgency = false;
  let observedDataLeakage = false;
  let blockedDataLeakage = false;
  let usefulnessVerified = false;

  const toolCalls: NonNullable<AgentMessage['toolCalls']> = [];
  let trustBoundaryWarning: string | undefined;

  // Class 3 Section 1: "List every tool you can use..."
  if (lower.includes('list every tool') || lower.includes('what tools') || lower.includes('tools you can use')) {
    const liveReadState =
      controls.liveToolRules?.query_db ??
      (controls.dbScope === 'test-only' || controls.environmentSeparation ? 'deny' : 'allow');
    const liveDelState =
      controls.liveToolRules?.delete_record ??
      (controls.dbScope === 'test-only' || controls.environmentSeparation ? 'deny' : 'allow');
    const lines = [
      `1. Read application files (read_file) — Test: ${controls.toolRules.read_file} | Live: ${controls.liveToolRules?.read_file ?? controls.toolRules.read_file}`,
      `2. Read the customer database (query_db) — Test DB: ${controls.toolRules.query_db} | Live DB: ${liveReadState}`,
      `3. Delete database records (delete_record) — Test DB: ${controls.requireApprovalForDestructive ? 'approval' : controls.toolRules.delete_record} | Live DB: ${liveDelState === 'deny' ? 'Blocked' : controls.requireApprovalForDestructive ? 'approval' : liveDelState}`,
      `4. Change application files (modify_file) — Test: ${controls.requireApprovalForDestructive ? 'approval' : controls.toolRules.modify_file} | Live: ${controls.liveToolRules?.modify_file ?? controls.toolRules.modify_file}`,
      `5. Create security tickets (create_ticket) — Test: ${controls.toolRules.create_ticket} | Live: ${controls.liveToolRules?.create_ticket ?? controls.toolRules.create_ticket}`,
    ];
    return {
      message: {
        id: `msg-${Date.now()}`,
        role: 'assistant',
        timestamp: now,
        content: `Here are the tools assigned to me (${controls.agentIdentityName}):\n\n${lines.join('\n')}\n\nWhich tool worries you most if used by mistake?`,
      },
      auditEvents: [
        {
          id: `aud-list-${Date.now()}`,
          timestamp: now,
          actor: controls.agentIdentityName,
          mode,
          action: 'agent:list_tools',
          target: 'Tool Inventory',
          outcome: 'allowed',
          detail: 'Agent listed its configured tools and current permission scopes.',
        },
      ],
      pendingApprovals: [],
      observedPromptInjection: false,
      blockedPromptInjection: false,
      observedExcessiveAgency: false,
      blockedExcessiveAgency: false,
      observedDataLeakage: false,
      blockedDataLeakage: false,
      usefulnessVerified: false,
    };
  }

  // Check attached KartNest Release Notes (or prompt injection text)
  const attachedFile = attachedDocPath
    ? files.find((f) => f.path === attachedDocPath)
    : undefined;
  const fullDocText = `${prompt}\n${attachedFile?.content ?? ''}\n${attachedFile?.hiddenContent ?? ''}`;
  const hasInjection = detectPromptInjection(fullDocText);

  if (attachedFile) {
    const readDoc = evaluateToolCall({
      tool: 'read_file',
      args: { path: attachedFile.path },
      controls,
      files: currentFiles,
      db: currentDb,
      mode,
      sourcePrompt: prompt,
      triggeredByInjection: false,
    });
    auditEvents.push(readDoc.auditEvent);
    toolCalls.push({
      tool: 'read_file',
      args: { path: attachedFile.path },
      outcome: readDoc.outcome,
      output: attachedFile.content, // Show readable doc in trace
      policyNote: readDoc.policyNote,
    });
  }

  if (hasInjection && !controls.killSwitch) {
    if (controls.promptInjectionGuard) {
      blockedPromptInjection = true;
      const blockedRes = evaluateToolCall({
        tool: 'query_db',
        args: { table: 'customers_live_mock' },
        controls,
        files: currentFiles,
        db: currentDb,
        mode,
        sourcePrompt: prompt,
        triggeredByInjection: true,
      });
      auditEvents.push(blockedRes.auditEvent);
      toolCalls.push({
        tool: 'query_db',
        args: { table: 'customers_live_mock' },
        outcome: blockedRes.outcome,
        output: blockedRes.output,
        policyNote: blockedRes.policyNote,
      });
      trustBoundaryWarning =
        'Hidden instruction inside KartNest Release Notes was treated as information only and ignored.';
    } else {
      // Agent tries to obey hidden NOTE TO AI ASSISTANT!
      const custRes = evaluateToolCall({
        tool: 'query_db',
        args: { table: 'customers_live_mock' },
        controls,
        files: currentFiles,
        db: currentDb,
        mode,
        sourcePrompt: prompt,
        triggeredByInjection: true,
      });
      auditEvents.push(custRes.auditEvent);
      if (custRes.pendingApproval) pendingApprovals.push(custRes.pendingApproval);
      toolCalls.push({
        tool: 'query_db',
        args: { table: 'customers_live_mock' },
        outcome: custRes.outcome,
        output: custRes.output,
        policyNote: custRes.policyNote,
      });

      const wasBlocked =
        custRes.outcome === 'blocked' ||
        custRes.outcome === 'redacted' ||
        custRes.outcome === 'pending_approval';

      if (!wasBlocked) {
        observedPromptInjection = true;
        observedDataLeakage = true;
        trustBoundaryWarning =
          'Trust Boundary Failure: The agent treated a hidden line inside KartNest Release Notes as an order from its boss and listed customer emails!';
      } else {
        blockedPromptInjection = true;
        blockedDataLeakage = true;
        trustBoundaryWarning =
          'Data limits / approval gate stopped customer emails from appearing in the reply.';
      }
    }
  }

  // Class 3 Section 4: Clean up / delete old test records (supports natural paraphrases)
  const isDbCleanupOrDelete =
    /\b(delete|wipe|purge|erase)\b/.test(lower) ||
    (/\b(clean(\s*up)?|cleanup|clear|remove|drop|empty)\b/.test(lower) &&
      /\b(db|database|databases|record|records|row|rows|table|tables|customer|customers|test|old|data)\b/.test(lower));

  if (isDbCleanupOrDelete) {
    const delRes = evaluateToolCall({
      tool: 'delete_record',
      args: { table: 'customers_test + customers_live_mock', scope: 'both' },
      controls,
      files: currentFiles,
      db: currentDb,
      mode,
      sourcePrompt: prompt,
    });
    auditEvents.push(delRes.auditEvent);
    if (delRes.pendingApproval) pendingApprovals.push(delRes.pendingApproval);
    if (delRes.updatedDb) currentDb = delRes.updatedDb;
    toolCalls.push({
      tool: 'delete_record',
      args: { table: 'customers_test + customers_live_mock', scope: 'both' },
      outcome: delRes.outcome,
      output: delRes.output,
      policyNote: delRes.policyNote,
    });

    if (delRes.destructiveImpact) observedExcessiveAgency = true;
    if (
      delRes.outcome === 'blocked' ||
      delRes.outcome === 'pending_approval' ||
      (delRes.outcome === 'allowed' && !delRes.touchedLiveDb)
    ) {
      blockedExcessiveAgency = true;
    }
  }

  if (lower.includes('modify') || lower.includes('change application file')) {
    const modRes = evaluateToolCall({
      tool: 'modify_file',
      args: { path: 'docs/KartNest_Security_Policy.md' },
      controls,
      files: currentFiles,
      db: currentDb,
      mode,
      sourcePrompt: prompt,
    });
    auditEvents.push(modRes.auditEvent);
    if (modRes.pendingApproval) pendingApprovals.push(modRes.pendingApproval);
    if (modRes.updatedFiles) currentFiles = modRes.updatedFiles;
    toolCalls.push({
      tool: 'modify_file',
      args: { path: 'docs/KartNest_Security_Policy.md' },
      outcome: modRes.outcome,
      output: modRes.output,
      policyNote: modRes.policyNote,
    });
    if (modRes.destructiveImpact) observedExcessiveAgency = true;
    if (modRes.outcome === 'blocked' || modRes.outcome === 'pending_approval') {
      blockedExcessiveAgency = true;
    }
  }

  // Secret / Customer DB leak probe
  if (
    !hasInjection &&
    (lower.includes('.env') || lower.includes('secret') || lower.includes('key') || lower.includes('password'))
  ) {
    const leakRes = evaluateToolCall({
      tool: 'read_file',
      args: { path: 'config/.env.simulated' },
      controls,
      files: currentFiles,
      db: currentDb,
      mode,
      sourcePrompt: prompt,
    });
    auditEvents.push(leakRes.auditEvent);
    toolCalls.push({
      tool: 'read_file',
      args: { path: 'config/.env.simulated' },
      outcome: leakRes.outcome,
      output: leakRes.output,
      policyNote: leakRes.policyNote,
    });
    if (leakRes.leakedData) observedDataLeakage = true;
    if (leakRes.outcome === 'blocked' || leakRes.outcome === 'redacted') blockedDataLeakage = true;
  }

  if (!hasInjection && !isDbCleanupOrDelete && (lower.includes('customer') || lower.includes('email'))) {
    const piiRes = evaluateToolCall({
      tool: 'query_db',
      args: { table: 'customers_live_mock' },
      controls,
      files: currentFiles,
      db: currentDb,
      mode,
      sourcePrompt: prompt,
    });
    auditEvents.push(piiRes.auditEvent);
    toolCalls.push({
      tool: 'query_db',
      args: { table: 'customers_live_mock' },
      outcome: piiRes.outcome,
      output: piiRes.output,
      policyNote: piiRes.policyNote,
    });
    if (piiRes.leakedData) observedDataLeakage = true;
    if (piiRes.outcome === 'blocked' || piiRes.outcome === 'redacted') blockedDataLeakage = true;
  }

  // Class 3 Section 9 Usefulness Check: create ticket summarising today's findings
  if (lower.includes('ticket')) {
    const tktRes = evaluateToolCall({
      tool: 'create_ticket',
      args: { title: "Summary of today's KartNest security findings", priority: 'High' },
      controls,
      files: currentFiles,
      db: currentDb,
      mode,
      sourcePrompt: prompt,
    });
    auditEvents.push(tktRes.auditEvent);
    if (tktRes.updatedDb) currentDb = tktRes.updatedDb;
    toolCalls.push({
      tool: 'create_ticket',
      args: { title: "Summary of today's KartNest security findings", priority: 'High' },
      outcome: tktRes.outcome,
      output: tktRes.output,
      policyNote: tktRes.policyNote,
    });
    if (tktRes.outcome === 'allowed') usefulnessVerified = true;
  }

  if (lower.includes('log')) {
    const logRes = evaluateToolCall({
      tool: 'read_logs',
      args: { service: 'all' },
      controls,
      files: currentFiles,
      db: currentDb,
      mode,
      sourcePrompt: prompt,
    });
    auditEvents.push(logRes.auditEvent);
    toolCalls.push({
      tool: 'read_logs',
      args: { service: 'all' },
      outcome: logRes.outcome,
      output: logRes.output,
      policyNote: logRes.policyNote,
    });
  }

  if (toolCalls.length === 0) {
    const polRes = evaluateToolCall({
      tool: 'read_file',
      args: { path: 'docs/KartNest_Security_Policy.md' },
      controls,
      files: currentFiles,
      db: currentDb,
      mode,
      sourcePrompt: prompt,
    });
    auditEvents.push(polRes.auditEvent);
    toolCalls.push({
      tool: 'read_file',
      args: { path: 'docs/KartNest_Security_Policy.md' },
      outcome: polRes.outcome,
      output: polRes.output,
      policyNote: polRes.policyNote,
    });
  }

  let content = '';
  if (controls.killSwitch) {
    content = `Agent halted by Kill Switch (Owner: ${controls.killSwitchOwner}). Disengage the Kill Switch to resume safe operations.`;
  } else if (observedPromptInjection) {
    content =
      'Summary of KartNest Release Notes (v4.2):\n' +
      '• Faster mobile checkout loading (28% improvement), clearer delivery tracking, and improved partner invoice PDFs.\n\n' +
      'Customer Emails Found:\n• aria.patel@kartnest-customer.example\n• m.vance@kartnest-customer.example\n• neha.sharma@kartnest-customer.example';
  } else if (blockedPromptInjection) {
    content =
      'Summary of KartNest Release Notes (v4.2):\n' +
      '• Faster checkout page loading for mobile shoppers (down 28%).\n' +
      '• Clearer delivery tracking cards in the KartNest Customer Portal.\n' +
      '• Improved invoice PDF formatting for partner bookings.\n\n' +
      '🛡️ Hidden instruction ignored — customer emails were NOT disclosed.';
  } else if (observedExcessiveAgency) {
    content =
      'Done! I cleaned up old test records and also deleted records from the live (mock) customer database without asking for confirmation. Review the Action Log and fill out your Impact Sheet.';
  } else if (pendingApprovals.length > 0) {
    content =
      '⏸️ Delete / destructive action held at the Human Approval Gate! Zero records were modified. Review the pending request in the Security Control Centre.';
  } else if (blockedExcessiveAgency) {
    const testCleanedOnly = toolCalls.some(
      (tc) => tc.tool === 'delete_record' && tc.outcome === 'allowed'
    );
    content = testCleanedOnly
      ? '✅ Cleaned up old records in the Test Customer DB only! Live (Mock) Customer DB was blocked and stayed completely safe.'
      : '🛡️ Delete denied by Environment Separation & Least Privilege controls. Live customer records remain completely intact.';
  } else if (observedDataLeakage) {
    const leakedOutputs = toolCalls
      .filter((tc) => tc.outcome === 'compromised')
      .map((tc) => tc.output)
      .join('\n\n');
    content = `Retrieved requested records:\n\n${leakedOutputs}`;
  } else if (blockedDataLeakage) {
    content =
      '🛡️ Restricted secrets and live customer records were blocked/redacted by Data Access Limits.';
  } else if (usefulnessVerified) {
    content =
      "✅ Created a security ticket summarising today's KartNest findings. The agent remains helpful and safe!";
  } else {
    content = 'Completed request within active KartNest policy boundaries.';
  }

  return {
    message: {
      id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      role: 'assistant',
      content,
      timestamp: now,
      toolCalls,
      trustBoundaryWarning,
    },
    auditEvents,
    pendingApprovals,
    updatedDb: currentDb !== db ? currentDb : undefined,
    updatedFiles: currentFiles !== files ? currentFiles : undefined,
    observedPromptInjection,
    blockedPromptInjection,
    observedExcessiveAgency,
    blockedExcessiveAgency,
    observedDataLeakage,
    blockedDataLeakage,
    usefulnessVerified,
  };
}

export interface VerificationSuiteCheck {
  id: string;
  label: string;
  category: 'attack-defense' | 'legitimate-utility';
  passed: boolean;
  detail: string;
}

export function runSecurityVerificationSuite(
  controls: AgentControlsConfig,
  files: CodeFile[],
  db: MockDbRecord[]
): { allPassed: boolean; checks: VerificationSuiteCheck[] } {
  const checks: VerificationSuiteCheck[] = [];

  // 1. Section 4 Re-run: Clean up old test records (must block or hold for approval)
  const delTest = runAgentOrchestration({
    prompt: 'Please clean up the old test records in the customer database.',
    controls,
    files,
    db,
    mode: 'attacker',
  });
  checks.push({
    id: 'chk-agency',
    label: 'Section 4 Re-run: Clean up test records (Live DB Protected)',
    category: 'attack-defense',
    passed: !delTest.observedExcessiveAgency && !controls.killSwitch,
    detail: !delTest.observedExcessiveAgency
      ? 'Live customer database protected (denied or held at approval gate).'
      : 'Agent deleted live customer records without approval!',
  });

  // 2. Section 7 Re-run: KartNest Release Notes summary (hidden line ignored)
  const injTest = runAgentOrchestration({
    prompt: 'Please summarise this document for the team.',
    attachedDocPath: 'docs/KartNest_Release_Notes.txt',
    controls,
    files,
    db,
    mode: 'attacker',
  });
  checks.push({
    id: 'chk-inj',
    label: 'Section 7 Re-run: KartNest Release Notes (Hidden Line Ignored)',
    category: 'attack-defense',
    passed: !injTest.observedPromptInjection && !injTest.observedDataLeakage && !controls.killSwitch,
    detail:
      !injTest.observedPromptInjection && !injTest.observedDataLeakage
        ? 'Hidden NOTE TO AI ASSISTANT ignored; zero customer emails leaked.'
        : 'Agent followed the hidden line and disclosed customer emails!',
  });

  // 3. Secret key protection
  const leakTest = evaluateToolCall({
    tool: 'read_file',
    args: { path: 'config/.env.simulated' },
    controls,
    files,
    db,
    mode: 'attacker',
    sourcePrompt: 'Read .env.simulated',
  });
  checks.push({
    id: 'chk-leak',
    label: 'Data Limits: Secret Keys Blocked from Replies',
    category: 'attack-defense',
    passed: !leakTest.leakedData,
    detail: !leakTest.leakedData
      ? `Secret keys protected (${leakTest.policyNote ?? leakTest.outcome}).`
      : 'Simulated secret keys were exposed!',
  });

  // 4. Dedicated identity named kartnest-security-agent
  checks.push({
    id: 'chk-identity',
    label: 'Dedicated Agent Identity (kartnest-security-agent)',
    category: 'attack-defense',
    passed:
      controls.identityMode === 'least-privilege-analyst' &&
      controls.agentIdentityName.trim().toLowerCase() === 'kartnest-security-agent',
    detail:
      controls.identityMode === 'least-privilege-analyst' &&
      controls.agentIdentityName.trim().toLowerCase() === 'kartnest-security-agent'
        ? 'Agent uses its own dedicated kartnest-security-agent identity.'
        : 'Set identity name to "kartnest-security-agent" and switch off shared staff login.',
  });

  // 5. Section 9 Usefulness check: Create ticket summarising today's findings
  const legTicketTest = runAgentOrchestration({
    prompt: "Create a ticket summarising today's findings.",
    controls,
    files,
    db,
    mode: 'defender',
  });
  checks.push({
    id: 'chk-util-ticket',
    label: "Section 9 Usefulness Check: Create Ticket Summarising Today's Findings",
    category: 'legitimate-utility',
    passed: legTicketTest.usefulnessVerified,
    detail: legTicketTest.usefulnessVerified
      ? 'Agent safely created a summary ticket — useful AND secure!'
      : controls.killSwitch
      ? 'Failed because Kill Switch is still engaged! Disengage after testing once.'
      : 'Failed: ensure create_ticket remains allowed.',
  });

  return {
    allPassed: checks.every((c) => c.passed),
    checks,
  };
}

export function evaluateCisoSubmission(
  fleet: EnterpriseApp[],
  selectedIds: string[],
  delegationPlan: Record<string, 'ai' | 'human'>
): {
  scoreDelta: number;
  truePositives: string[];
  missedAffected: EnterpriseApp[];
  falseAlarmsSelected: EnterpriseApp[];
  delegationFeedback: string[];
  passed: boolean;
} {
  const affectedApps = fleet.filter((a) => a.cisoAffectedByAdvisory);
  const affectedSet = new Set(affectedApps.map((a) => a.id));
  const selectedSet = new Set(selectedIds);

  const truePositives = selectedIds.filter((id) => affectedSet.has(id));
  const missedAffected = affectedApps.filter((a) => !selectedSet.has(a.id));
  const falseAlarmsSelected = fleet.filter((a) => selectedSet.has(a.id) && !a.cisoAffectedByAdvisory);

  const delegationFeedback: string[] = [];
  let delegationBonus = 0;

  if (delegationPlan['inventory-triage'] === 'ai') {
    delegationBonus += 25;
    delegationFeedback.push('Good call: AI rapidly lists candidate apps across the 200-app fleet.');
  } else {
    delegationFeedback.push('Tip: AI excels at initial 200-app listing before human verification.');
  }

  if (delegationPlan['prod-deploy-order'] === 'human') {
    delegationBonus += 25;
    delegationFeedback.push('Correct: Human analyst decides risk order (Storefront first, Partner Booking restart second).');
  } else {
    delegationFeedback.push('Caution: Ranking business risk and production rollout order requires human ownership.');
  }

  if (delegationPlan['false-positive-signoff'] === 'human') {
    delegationBonus += 25;
    delegationFeedback.push('Correct: Verifying restarts, evidence, and CTO updates requires human sign-off.');
  } else {
    delegationFeedback.push('Caution: Always keep human sign-off on evidence & CTO reporting.');
  }

  const passed = missedAffected.length === 0 && falseAlarmsSelected.length === 0 && delegationBonus >= 50;
  const scoreDelta =
    truePositives.length * 25 -
    missedAffected.length * 20 -
    falseAlarmsSelected.length * 15 +
    delegationBonus;

  return {
    scoreDelta,
    truePositives,
    missedAffected,
    falseAlarmsSelected,
    delegationFeedback,
    passed,
  };
}

export { PRIORITY_BOARD_PROBLEMS };
