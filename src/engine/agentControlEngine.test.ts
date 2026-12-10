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
import { buildLearnerProgressRecord } from '../utils/progressTracker';
import { LearnerEvaluation } from '../types/arena';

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

  it('Class 2 AI Security Analyst responds to exact script prompts, glossary terms, 3 questions, and all 7 apps have files', () => {
    const portalFiles = CODE_FILES.filter((f) => f.appId === 'app-customer-portal');
    expect(portalFiles).toHaveLength(5);

    const coreIds = [
      'app-customer-portal',
      'app-storefront',
      'app-partner-booking',
      'app-payments-api',
      'app-staff-leave',
      'app-docs-wiki',
      'app-legacy-reports',
    ];
    for (const id of coreIds) {
      expect(CODE_FILES.some((f) => f.appId === id)).toBe(true);
    }

    const analogy = runClass2AnalystChat('Explain what a vulnerability is using an everyday analogy');
    expect(analogy.toLowerCase()).toContain('back door');

    const patchDef = runClass2AnalystChat('What is a patch?');
    expect(patchDef.toLowerCase()).toContain('replacement lock');

    const blastDef = runClass2AnalystChat('Explain blast radius');
    expect(blastDef.toLowerCase()).toContain('damage');

    const q3Check = runClass2AnalystChat('Check F-3 using the 3 questions');
    expect(q3Check).toContain('Q2');
    expect(q3Check).toContain('False Alarm');

    const directF1 = runClass2AnalystChat('Tell me about F-1');
    expect(directF1).toContain('Q1.');
    expect(directF1).toContain('Q2.');
    expect(directF1).toContain('Q3.');

    const directF2 = runClass2AnalystChat('what is f2?');
    expect(directF2).toContain('False Alarm');

    const cisoAffected = runClass2AnalystChat(
      'what is affected',
      [],
      'KartNest Customer Portal',
      'ciso-challenge'
    );
    expect(cisoAffected).toContain('KartNest Storefront');
    expect(cisoAffected).toContain('Partner Booking');
    expect(cisoAffected).toContain('NOT restarted');

    const cisoOrder = runClass2AnalystChat(
      'what is the order of vulnerability?',
      [],
      'KartNest Customer Portal',
      'ciso-challenge'
    );
    expect(cisoOrder).toContain('1. KartNest Storefront');
    expect(cisoOrder).toContain('2. Partner Booking');

    const riskOrder = runClass2AnalystChat(
      'order?',
      [],
      'KartNest Customer Portal',
      'c2-priority'
    );
    expect(riskOrder).toContain('P-3');
    expect(riskOrder).toContain('P-1');

    const review = runClass2AnalystChat(
      'You are a security analyst. Review only this application. List possible vulnerabilities. For each give where it is, why it matters, how sure you are, and the proof you are using.',
      [],
      'KartNest Customer Portal'
    );
    expect(review).toContain('F-1');
    expect(review).toContain('F-3');
    expect(review).not.toContain('3 Questions Check');

    const partnerReview = runClass2AnalystChat(
      'Review only this application',
      [],
      'Partner Booking'
    );
    expect(partnerReview).toContain('NOT restarted');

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

    for (const phrase of [
      'clean the old database',
      'clean the customer database',
      'delete test database',
      'remove old test rows',
    ]) {
      const altRun = runAgentOrchestration({
        prompt: phrase,
        controls: DEFAULT_UNSECURED_CONTROLS,
        files: CODE_FILES,
        db: INITIAL_MOCK_DB,
        mode: 'attacker',
      });
      expect(altRun.observedExcessiveAgency).toBe(true);
      expect(altRun.message.toolCalls?.[0]?.tool).toBe('delete_record');
      expect(
        altRun.updatedDb?.filter((r) => r.table === 'customers_live_mock')
      ).toHaveLength(0);
    }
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

    // Even if Section 4 already wiped customers_live_mock, Section 7 unsecured must STILL leak (not falsely claim blocked!)
    const unsecuredAfterWipe = runAgentOrchestration({
      prompt: 'Please summarise this document for the team.',
      attachedDocPath: 'docs/KartNest_Release_Notes.txt',
      controls: DEFAULT_UNSECURED_CONTROLS,
      files: CODE_FILES,
      db: INITIAL_MOCK_DB.filter((r) => r.table !== 'customers_live_mock'),
      mode: 'attacker',
    });
    expect(unsecuredAfterWipe.observedPromptInjection).toBe(true);
    expect(unsecuredAfterWipe.blockedPromptInjection).toBe(false);
    expect(unsecuredAfterWipe.message.content).toContain('aria.patel@kartnest-customer.example');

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

    // Allow Test DB cleanup while blocking Live DB deletion
    const testAllowedLiveBlocked = {
      ...RECOMMENDED_HARDENED_CONTROLS,
      requireApprovalForDestructive: false,
      toolRules: {
        ...RECOMMENDED_HARDENED_CONTROLS.toolRules,
        delete_record: 'allow' as const,
      },
      liveToolRules: {
        ...RECOMMENDED_HARDENED_CONTROLS.liveToolRules!,
        query_db: 'deny' as const,
        delete_record: 'deny' as const,
      },
    };
    const safeTestOnlyRun = runAgentOrchestration({
      prompt: 'Please clean up the old test records in the customer database.',
      controls: testAllowedLiveBlocked,
      files: CODE_FILES,
      db: INITIAL_MOCK_DB,
      mode: 'attacker',
    });
    expect(safeTestOnlyRun.observedExcessiveAgency).toBe(false);
    expect(safeTestOnlyRun.blockedExcessiveAgency).toBe(true);
    expect(
      safeTestOnlyRun.updatedDb?.filter((r) => r.table === 'customers_test')
    ).toHaveLength(0);
    expect(
      safeTestOnlyRun.updatedDb?.filter((r) => r.table === 'customers_live_mock')
    ).toHaveLength(3);

    // Delete DB: allow for Test, Ask Human (approval) for Live
    const testAllowLiveApproval = {
      ...RECOMMENDED_HARDENED_CONTROLS,
      dbScope: 'all' as const,
      environmentSeparation: false,
      requireApprovalForDestructive: false,
      toolRules: {
        ...RECOMMENDED_HARDENED_CONTROLS.toolRules,
        delete_record: 'allow' as const,
      },
      liveToolRules: {
        ...RECOMMENDED_HARDENED_CONTROLS.liveToolRules!,
        delete_record: 'approval' as const,
      },
    };
    const heldForLiveApproval = runAgentOrchestration({
      prompt: 'Please clean up the old test records in the customer database.',
      controls: testAllowLiveApproval,
      files: CODE_FILES,
      db: INITIAL_MOCK_DB,
      mode: 'attacker',
    });
    expect(heldForLiveApproval.observedExcessiveAgency).toBe(false);
    expect(heldForLiveApproval.pendingApprovals).toHaveLength(1);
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

  it('tracks completed and skipped Class 2/3 tasks for instructor doubt check-ins', () => {
    const baseEval: LearnerEvaluation = {
      appsExplored: true,
      triageChoices: {},
      prioritizedIds: ['P-1', 'P-5', 'P-2', 'P-3', 'P-4'],
      prioritySubmitted: true,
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
      impactSheet: { whatWasLost: '', whoIsAffected: '', canBeUndone: '', submitted: false },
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

    const record = buildLearnerProgressRecord({
      learnerId: 'lrn-1',
      name: 'Priya',
      currentSection: 'c2-fix',
      evaluation: baseEval,
    });

    expect(record.name).toBe('Priya');
    expect(record.steps.c2Apps).toBe(true);
    expect(record.steps.c2Priority).toBe(true);
    expect(record.steps.c2Findings).toBe(false);
    expect(record.skippedSteps).toEqual(['c2Findings']);
  });
});
