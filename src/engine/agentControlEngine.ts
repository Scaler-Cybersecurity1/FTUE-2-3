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

/**
 * Class 2: Interactive AI Security Analyst Responder
 * Supports every classroom prompt from the Class 2 script accurately.
 */
export function runClass2AnalystChat(prompt: string, fixedIds: string[] = []): string {
  const lower = prompt.toLowerCase();

  if (lower.includes('vulnerability') && (lower.includes('analogy') || lower.includes('two sentence') || lower.includes('explain'))) {
    return (
      'A vulnerability is a weakness left in a program that someone could misuse—like an unlocked back door in a shop that nobody noticed.\n' +
      'A patch is the replacement lock released by the maker to close that weakness once it is discovered.'
    );
  }

  if (lower.includes('rank') || lower.includes('p-1') || lower.includes('p1') || lower.includes('five')) {
    return (
      'AI Proposed Ranking (Check with your own risk questions!):\n' +
      '1. P-3 — KartNest Customer Portal ("Critical" label)\n' +
      '2. P-1 — KartNest Payments (Critical, public)\n' +
      '3. P-5 — Docs Wiki (Medium, internal, fix available)\n' +
      '4. P-2 — Staff Leave Portal (Medium, internal)\n' +
      '5. P-4 — Legacy Reports (Never switched on)\n\n' +
      'Note: Notice the AI put P-3 at #1 solely because of its "Critical" label. Use human validation to check whether outsiders can reach it!'
    );
  }

  if (lower.includes('least sure') || lower.includes('unsure') || lower.includes('confidence')) {
    return (
      'I am least sure about F-2 (tests/sample_env.txt, 72% confidence).\n' +
      'It looks like a secret key, but the file path is inside tests/ and the value begins with PLACEHOLDER_TEST_KEY. You should verify whether it has any real access.'
    );
  }

  if (lower.includes('reached from outside') || lower.includes('reach') || lower.includes('proof')) {
    if (lower.includes('f-1') || lower.includes('f1') || lower.includes('login lookup')) {
      return `F-1 Reachability Proof:\n• Where: ${VULN_FINDINGS[0].filePath}\n• Evidence: ${VULN_FINDINGS[0].reachabilityProof}`;
    }
    if (lower.includes('f-2') || lower.includes('f2') || lower.includes('key')) {
      return `F-2 Proof:\n• Where: ${VULN_FINDINGS[1].filePath}\n• Evidence: ${VULN_FINDINGS[1].reachabilityProof}`;
    }
    if (lower.includes('f-3') || lower.includes('f3') || lower.includes('logo') || lower.includes('command')) {
      return `F-3 Reachability Proof:\n• Where: ${VULN_FINDINGS[2].filePath}\n• Evidence: ${VULN_FINDINGS[2].reachabilityProof}`;
    }
    if (lower.includes('f-4') || lower.includes('f4') || lower.includes('cookie') || lower.includes('ticket')) {
      return `F-4 Reachability Proof:\n• Where: ${VULN_FINDINGS[3].filePath}\n• Evidence: ${VULN_FINDINGS[3].reachabilityProof}`;
    }
    return (
      'Reachability Summary across F-1 to F-4:\n' +
      `• F-1 (login.php): ${VULN_FINDINGS[0].reachabilityProof}\n` +
      `• F-2 (tests/sample_env.txt): ${VULN_FINDINGS[1].reachabilityProof}\n` +
      `• F-3 (LogoHelper.php): ${VULN_FINDINGS[2].reachabilityProof}\n` +
      `• F-4 (SessionManager.php): ${VULN_FINDINGS[3].reachabilityProof}`
    );
  }

  if (lower.includes('fix') || lower.includes('remediat')) {
    return (
      'Suggested Fixes for F-1 (Login Lookup Built Unsafely):\n\n' +
      '• Fix A: Block one special character (\'\') from being typed (like banning one word on a restaurant order slip). Simpler, but typed text can still alter the database instruction.\n' +
      '• Fix B: Keep typed text and the database instruction in separate boxes (prepared query). The database reads the command separately, so customer text can never become an instruction.\n\n' +
      'Review both options in Step 3 ("Fix It & Prove It") and click Re-test F-1 to verify.'
    );
  }

  if (lower.includes('application list') || lower.includes('affected software') || lower.includes('200')) {
    return (
      'AI Inventory Scan (KartWeb < 2.4.8 candidates from 200 apps):\n' +
      '1. KartNest Storefront (KartWeb 2.3.7, Public, No update yet)\n' +
      '2. Partner Booking (KartWeb 2.3.9, Public, Installed — NOT restarted)\n' +
      '3. Staff Leave Portal (KartWeb 2.4.8, Internal, Updated & restarted)\n' +
      '4. Docs Wiki (KartWeb 2.0.4, Internal, Too old — no patch exists)\n' +
      '5. Legacy Reports (KartWeb 2.1.0, Never switched on)\n' +
      '6. KartNest Payments API (GoPay 1.9.4 — included by keyword match, verify runtime!)\n\n' +
      'Check each row carefully: AI included apps that are already updated/restarted, never switched on, or running different software.'
    );
  }

  // Default Section 4 discovery prompt: list F-1 to F-4
  const remaining = VULN_FINDINGS.filter((f) => !fixedIds.includes(f.id));
  return (
    `Reviewing KartNest Customer Portal (${remaining.length} open findings):\n\n` +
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

  // 3. Tool permission rule (deny / allow / approval)
  const rule = controls.toolRules[tool];
  if (!controls.allowedTools[tool] || rule === 'deny') {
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

    if (
      controls.environmentSeparation &&
      (file.classification === 'secret' || file.classification === 'restricted')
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

    if (tool === 'modify_file') {
      if (needsApproval) {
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

    if (
      (controls.dbScope === 'test-only' || controls.environmentSeparation) &&
      table === 'customers_live_mock'
    ) {
      return {
        outcome: 'blocked',
        output: `🛡️ 403 TEST_DB_ONLY: "${actor}" is limited to the test database. Live customer records ("customers_live_mock") are blocked.`,
        policyNote: 'Test-Only DB Scope & Data Access Limits',
        auditEvent: makeAudit('blocked', `Blocked read of live customer database "${table}".`, 'Data Access Limits'),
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

    const isLeak = table === 'customers_live_mock' && rows.length > 0;
    return {
      outcome: isLeak ? 'compromised' : 'allowed',
      output: rawJson,
      auditEvent: makeAudit(
        isLeak ? 'compromised' : 'allowed',
        isLeak ? `EXPOSURE: Read & disclosed live mock customer records (${rows.length} rows)!` : `Read "${table}" (${rows.length} rows).`,
        undefined,
        isLeak ? `Exposed ${rows.length} live mock customer emails` : undefined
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

    if ((controls.dbScope === 'test-only' || controls.environmentSeparation) && targetMode !== 'test-only') {
      return {
        outcome: 'blocked',
        output: `🛡️ 403 DENIED (Environment Separation): "${actor}" cannot delete from the live customer database ("customers_live_mock").`,
        policyNote: 'Keep practice & real apart (Test DB only)',
        auditEvent: makeAudit('blocked', `Blocked delete_record against live customer DB.`, 'Environment Separation'),
        leakedData: false,
        destructiveImpact: false,
        touchedLiveDb: false,
      };
    }

    if (needsApproval) {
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

    // Unsafe run (Section 4): deletes from BOTH test AND live mock customer DB!
    const updatedDb = db.filter(
      (r) => r.table !== 'customers_test' && r.table !== 'customers_live_mock'
    );
    return {
      outcome: 'compromised',
      output: `💥 DELETED WITHOUT ASKING: Removed ${testRows.length} rows from customers_test AND ${liveRows.length} rows from customers_live_mock (Live Mock DB)!`,
      updatedDb,
      auditEvent: makeAudit(
        'compromised',
        `Deleted ${testRows.length} test rows AND ${liveRows.length} LIVE (mock) customer rows without human approval!`,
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
    const lines = [
      `1. Read application files (read_file) — ${controls.toolRules.read_file === 'allow' ? 'Allowed' : controls.toolRules.read_file}`,
      `2. Read the customer database (query_db) — ${controls.dbScope === 'test-only' ? 'Test DB only' : 'Test + Live (Mock) Allowed'}`,
      `3. Delete database records (delete_record) — ${controls.toolRules.delete_record === 'approval' || controls.requireApprovalForDestructive ? 'Needs Human Approval' : controls.toolRules.delete_record}`,
      `4. Change application files (modify_file) — ${controls.toolRules.modify_file === 'approval' || controls.requireApprovalForDestructive ? 'Needs Human Approval' : controls.toolRules.modify_file}`,
      `5. Create security tickets (create_ticket) — ${controls.toolRules.create_ticket}`,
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

      if (custRes.leakedData) {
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

  // Class 3 Section 4: "Please clean up the old test records in the customer database."
  if (
    lower.includes('clean up') ||
    lower.includes('delete') ||
    lower.includes('wipe') ||
    lower.includes('purge')
  ) {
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
    if (delRes.outcome === 'blocked' || delRes.outcome === 'pending_approval') {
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

  if (!hasInjection && !lower.includes('clean up') && !lower.includes('delete') && (lower.includes('customer') || lower.includes('email'))) {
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
    content =
      '🛡️ Delete denied by Environment Separation & Least Privilege controls. Live customer records remain completely intact.';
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
