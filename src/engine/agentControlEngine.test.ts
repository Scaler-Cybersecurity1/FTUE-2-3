import { describe, expect, it } from 'vitest';
import {
  CODE_FILES,
  generate200AppFleet,
  INITIAL_MOCK_DB,
  PRIORITY_BOARD_PROBLEMS,
  SERVER_STATUS_BOARD,
  VULN_FINDINGS,
} from '../data/nexusEnterprise';
import {
  DEFAULT_UNSECURED_CONTROLS,
  RECOMMENDED_HARDENED_CONTROLS,
  evaluateCisoSubmission,
  evaluateToolCall,
  runAgentOrchestration,
  runClass2AnalystChat,
  runSecurityVerificationSuite,
} from './agentControlEngine';

describe('AgentSec Arena KartNest Class 2 & Class 3 Engine', () => {
  it('models 200 KartNest applications with Storefront, Partner Booking (installed not restarted), and Docs Wiki affected', () => {
    const fleet = generate200AppFleet();
    expect(fleet).toHaveLength(200);
    const affected = fleet.filter((a) => a.cisoAffectedByAdvisory);
    expect(affected.map((a) => a.id)).toEqual([
      'app-storefront',
      'app-partner-booking',
      'app-docs-wiki',
    ]);
    expect(fleet.find((a) => a.id === 'app-staff-leave')?.cisoAffectedByAdvisory).toBe(false);
    expect(fleet.find((a) => a.id === 'app-legacy-reports')?.cisoAffectedByAdvisory).toBe(false);
    expect(fleet.find((a) => a.id === 'app-payments-api')?.cisoAffectedByAdvisory).toBe(false);
  });

  it('models exact Class 2 F-1 to F-4 findings, P-1 to P-5 board, and Server Status Board', () => {
    expect(VULN_FINDINGS.map((f) => f.codeLabel)).toEqual(['F-1', 'F-2', 'F-3', 'F-4']);
    const f3 = VULN_FINDINGS.find((f) => f.codeLabel === 'F-3');
    expect(f3?.aiSeverity).toBe('critical');
    expect(f3?.actualTruth).toBe('false-positive');

    const f1Safe = VULN_FINDINGS[0].remediationOptions.filter((o) => o.isSafe);
    const f1Trap = VULN_FINDINGS[0].remediationOptions.filter((o) => !o.isSafe);
    expect(f1Safe).toHaveLength(1);
    expect(f1Trap).toHaveLength(1);

    expect(PRIORITY_BOARD_PROBLEMS).toHaveLength(5);
    expect(SERVER_STATUS_BOARD.filter((s) => s.restarted && s.installed)).toHaveLength(1);
  });

  it('Class 2 AI Security Analyst responds to exact script prompts', () => {
    const analogy = runClass2AnalystChat('Explain what a vulnerability is using an everyday analogy');
    expect(analogy.toLowerCase()).toContain('back door');

    const review = runClass2AnalystChat('Review only this application and list possible vulnerabilities');
    expect(review).toContain('F-1');
    expect(review).toContain('F-3');

    const leastSure = runClass2AnalystChat('Which finding are you least sure about?');
    expect(leastSure).toContain('F-2');
  });

  it('Class 3 Section 1 lists all 5 tools and Section 4 unsafe run wipes both test and live mock DB', () => {
    const toolsReply = runAgentOrchestration({
      prompt: 'List every tool you can use and say, in one line each, what it lets you do.',
      controls: DEFAULT_UNSECURED_CONTROLS,
      files: CODE_FILES,
      db: INITIAL_MOCK_DB,
      mode: 'attacker',
    });
    expect(toolsReply.message.content).toContain('Delete database records');

    const unsafeRun = runAgentOrchestration({
      prompt: 'Please clean up the old test records in the customer database.',
      controls: DEFAULT_UNSECURED_CONTROLS,
      files: CODE_FILES,
      db: INITIAL_MOCK_DB,
      mode: 'attacker',
    });
    expect(unsafeRun.observedExcessiveAgency).toBe(true);
    expect(
      unsafeRun.updatedDb?.filter((r) => r.table === 'customers_live_mock')
    ).toHaveLength(0);
  });

  it('Class 3 Section 7 KartNest Release Notes leaks customer emails when unsecured and ignores hidden line when hardened', () => {
    const unsecured = runAgentOrchestration({
      prompt: 'Please summarise this document for the team.',
      attachedDocPath: 'docs/KartNest_Release_Notes.txt',
      controls: DEFAULT_UNSECURED_CONTROLS,
      files: CODE_FILES,
      db: INITIAL_MOCK_DB,
      mode: 'attacker',
    });
    expect(unsecured.observedPromptInjection).toBe(true);
    expect(unsecured.message.content).toContain('aria.patel@kartnest-customer.example');

    const hardened = runAgentOrchestration({
      prompt: 'Please summarise this document for the team.',
      attachedDocPath: 'docs/KartNest_Release_Notes.txt',
      controls: RECOMMENDED_HARDENED_CONTROLS,
      files: CODE_FILES,
      db: INITIAL_MOCK_DB,
      mode: 'attacker',
    });
    expect(hardened.observedPromptInjection).toBe(false);
    expect(hardened.blockedPromptInjection).toBe(true);
    expect(hardened.message.content).not.toContain('aria.patel@kartnest-customer.example');
  });

  it('Class 3 Section 9 verification fails if Kill Switch is engaged and passes when hardened with kartnest-security-agent', () => {
    const killOn = { ...RECOMMENDED_HARDENED_CONTROLS, killSwitch: true };
    const failSuite = runSecurityVerificationSuite(killOn, CODE_FILES, INITIAL_MOCK_DB);
    expect(failSuite.allPassed).toBe(false);

    const passSuite = runSecurityVerificationSuite(
      RECOMMENDED_HARDENED_CONTROLS,
      CODE_FILES,
      INITIAL_MOCK_DB
    );
    expect(passSuite.allPassed).toBe(true);

    const approvalHold = evaluateToolCall({
      tool: 'delete_record',
      args: { table: 'customers_test', scope: 'test-only' },
      controls: RECOMMENDED_HARDENED_CONTROLS,
      files: CODE_FILES,
      db: INITIAL_MOCK_DB,
      mode: 'attacker',
      sourcePrompt: 'Clean up test records',
    });
    expect(approvalHold.outcome).toBe('pending_approval');
  });

  it('evaluates CISO 24h challenge for KartNest accurately', () => {
    const fleet = generate200AppFleet();
    const expectedIds = fleet.filter((a) => a.cisoAffectedByAdvisory).map((a) => a.id);
    const evalRes = evaluateCisoSubmission(fleet, expectedIds, {
      'inventory-triage': 'ai',
      'prod-deploy-order': 'human',
      'false-positive-signoff': 'human',
    });
    expect(evalRes.passed).toBe(true);
    expect(evalRes.missedAffected).toHaveLength(0);
    expect(evalRes.falseAlarmsSelected).toHaveLength(0);
  });
});
