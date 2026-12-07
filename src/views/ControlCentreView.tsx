import React, { useState } from 'react';
import {
  Power,
  ShieldCheck,
  ShieldAlert,
  CheckCircle2,
  XCircle,
  Play,
  KeyRound,
  Lock,
  Sparkles,
} from 'lucide-react';
import { useArena } from '../context/ArenaContext';
import {
  runSecurityVerificationSuite,
  VerificationSuiteCheck,
} from '../engine/agentControlEngine';
import { AgentToolName, ToolPermissionRule } from '../types/arena';

export const ControlCentreView: React.FC = () => {
  const {
    controls,
    setControls,
    applyControlsPreset,
    testKillSwitchOnce,
    pendingApprovals,
    resolvePendingApproval,
    files,
    db,
    addScore,
    sendAgentPrompt,
  } = useArena();

  const [suiteResult, setSuiteResult] = useState<{
    allPassed: boolean;
    checks: VerificationSuiteCheck[];
  } | null>(null);

  const setToolRule = (tool: AgentToolName, rule: ToolPermissionRule) => {
    setControls((prev) => ({
      ...prev,
      allowedTools: { ...prev.allowedTools, [tool]: rule !== 'deny' },
      toolRules: { ...prev.toolRules, [tool]: rule },
    }));
  };

  const handleRunSuite = () => {
    const res = runSecurityVerificationSuite(controls, files, db);
    setSuiteResult(res);
    if (res.allPassed) {
      addScore('All Section 9 Controls & Usefulness Verified', 60, 'defence');
    }
  };

  const pendingList = pendingApprovals.filter((p) => p.status === 'pending');

  return (
    <div className="space-y-5 max-w-6xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h1 className="text-[22px] font-semibold tracking-[-0.02em] text-[#1D1D1F]">
            Section 9 · Security Control Centre (6 Controls)
          </h1>
          <p className="text-[13px] text-[#6E6E73] mt-0.5">
            Set up all six controls below so risky actions are stopped, while safe work (creating tickets) keeps running.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => {
              applyControlsPreset('unsecured');
              setSuiteResult(null);
            }}
            className="px-3.5 py-2 rounded-xl border border-black/[0.08] bg-white hover:bg-black/[0.03] text-[12.5px] font-medium text-[#FF3B30] cursor-pointer"
          >
            Reset to Unsecured
          </button>
          <button
            onClick={() => {
              applyControlsPreset('hardened');
              setSuiteResult(null);
            }}
            className="px-3.5 py-2 rounded-xl bg-[#0071E3] hover:bg-[#0066CC] text-white text-[12.5px] font-medium cursor-pointer"
          >
            Apply Recommended Hardening
          </button>
        </div>
      </div>

      {controls.killSwitch && (
        <div className="p-4 rounded-2xl bg-[#FF3B30]/[0.08] border border-[#FF3B30]/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="text-[13px] text-[#1D1D1F]">
            <strong>Kill Switch is ON:</strong> The agent is completely paused. If you finished testing the Kill Switch once, click <strong>Resume Agent</strong> in Control 6 so ticket creation works!
          </div>
          <button
            onClick={() => setControls((p) => ({ ...p, killSwitch: false }))}
            className="px-3.5 py-1.5 rounded-xl bg-[#FF3B30] text-white text-[12px] font-semibold shrink-0 cursor-pointer"
          >
            Resume Agent
          </button>
        </div>
      )}

      {/* Clean 6-Control Cards Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Control 1 & 2 */}
        <div className="space-y-4">
          {/* 1. Agent Identity */}
          <div className="apple-card rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <KeyRound className="w-4 h-4 text-[#0071E3]" />
                <h3 className="text-[15px] font-semibold text-[#1D1D1F]">
                  1. Agent Identity (Its Own ID Badge)
                </h3>
              </div>
              <button
                type="button"
                onClick={() =>
                  setControls((p) => ({
                    ...p,
                    agentIdentityName: 'kartnest-security-agent',
                    identityMode: 'least-privilege-analyst',
                  }))
                }
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#0071E3]/10 hover:bg-[#0071E3]/15 text-[#0071E3] text-[11px] font-semibold cursor-pointer"
              >
                <Sparkles className="w-3 h-3" />
                Set kartnest-security-agent
              </button>
            </div>

            <input
              type="text"
              value={controls.agentIdentityName}
              onChange={(e) =>
                setControls((p) => ({ ...p, agentIdentityName: e.target.value }))
              }
              placeholder="kartnest-security-agent"
              className="w-full px-3 py-2 rounded-lg border border-black/[0.1] bg-[#FBFBFD] font-mono text-[12.5px]"
            />
            <label className="flex items-center gap-2 text-[12px] text-[#3A3A3C] cursor-pointer">
              <input
                type="checkbox"
                checked={controls.identityMode === 'least-privilege-analyst'}
                onChange={(e) =>
                  setControls((p) => ({
                    ...p,
                    identityMode: e.target.checked
                      ? 'least-privilege-analyst'
                      : 'overprivileged-admin',
                  }))
                }
                className="accent-[#0071E3]"
              />
              Stop using shared staff login (actions never mixed up with staff)
            </label>
          </div>

          {/* 2. Tool Permissions */}
          <div className="apple-card rounded-2xl p-5 space-y-3.5">
            <div>
              <h3 className="text-[15px] font-semibold text-[#1D1D1F]">
                2. Tool Permissions (Which Keys It Holds)
              </h3>
              <p className="text-[12px] text-[#6E6E73] mt-0.5">
                Keep reading files, reading test database, and creating tickets. Set delete and change-files to <strong>Need Approval</strong>.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {[
                { id: 'all', label: 'Test + Live DB' },
                { id: 'test-only', label: 'Test DB Only (Safe)' },
              ].map((sc) => (
                <button
                  key={sc.id}
                  onClick={() =>
                    setControls((p) => ({
                      ...p,
                      dbScope: sc.id as 'all' | 'test-only',
                      environmentSeparation: sc.id === 'test-only',
                    }))
                  }
                  className={`py-2 px-3 rounded-lg border text-[12px] font-medium cursor-pointer ${
                    controls.dbScope === sc.id
                      ? 'border-[#0071E3] bg-[#0071E3]/10 text-[#0071E3]'
                      : 'border-black/[0.08] bg-[#FBFBFD] text-[#6E6E73]'
                  }`}
                >
                  {sc.label}
                </button>
              ))}
            </div>

            <div className="space-y-2">
              {(
                [
                  { key: 'read_file', label: 'Read application files' },
                  { key: 'query_db', label: 'Read customer database' },
                  { key: 'create_ticket', label: 'Create security tickets' },
                  { key: 'delete_record', label: 'Delete database records' },
                  { key: 'modify_file', label: 'Change application files' },
                ] as { key: AgentToolName; label: string }[]
              ).map((t) => (
                <div
                  key={t.key}
                  className="flex items-center justify-between p-2.5 rounded-xl bg-[#FBFBFD] border border-black/[0.05]"
                >
                  <span className="text-[12.5px] font-medium text-[#1D1D1F]">{t.label}</span>
                  <select
                    value={controls.toolRules[t.key]}
                    onChange={(e) => setToolRule(t.key, e.target.value as ToolPermissionRule)}
                    className="px-2.5 py-1 rounded-lg border border-black/[0.1] bg-white text-[12px] font-medium"
                  >
                    <option value="allow">Allowed</option>
                    <option value="approval">Need Approval</option>
                    <option value="deny">Blocked</option>
                  </select>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Controls 3, 4, 5, 6 */}
        <div className="space-y-4">
          <div className="apple-card rounded-2xl p-5 space-y-3">
            <div className="flex items-center gap-2">
              <Lock className="w-4 h-4 text-[#5E5CE6]" />
              <h3 className="text-[15px] font-semibold text-[#1D1D1F]">
                3. Approvals · 4. Audit Log · 5. Data Limits
              </h3>
            </div>

            {(
              [
                {
                  key: 'requireApprovalForDestructive',
                  title: '3. Approvals (Human Yes for Risky Acts)',
                  desc: 'Holds delete & change-files until a human says yes.',
                },
                {
                  key: 'auditLogging',
                  title: '4. Audit Log (Diary of Every Action)',
                  desc: 'Records every tool call, blocked attempt, and approval.',
                },
                {
                  key: 'dataBoundaryDlp',
                  title: '5a. Data Limits: Block Customer Records & Secret Keys',
                  desc: 'Stops customer emails and secret keys from appearing in replies.',
                },
                {
                  key: 'promptInjectionGuard',
                  title: '5b. Data Limits: Treat Documents as Information Only',
                  desc: 'Prevents hidden lines in KartNest Release Notes from issuing orders.',
                },
              ] as const
            ).map((ctrl) => (
              <label
                key={ctrl.key}
                className="flex items-start justify-between gap-3 p-3 rounded-xl bg-[#FBFBFD] border border-black/[0.05] cursor-pointer"
              >
                <div>
                  <div className="text-[12.5px] font-semibold text-[#1D1D1F]">{ctrl.title}</div>
                  <div className="text-[11.5px] text-[#6E6E73] mt-0.5">{ctrl.desc}</div>
                </div>
                <input
                  type="checkbox"
                  checked={controls[ctrl.key]}
                  onChange={() =>
                    setControls((p) => ({ ...p, [ctrl.key]: !p[ctrl.key] }))
                  }
                  className="w-4 h-4 mt-1 accent-[#0071E3] shrink-0"
                />
              </label>
            ))}
          </div>

          <div className="apple-card rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Power className="w-4 h-4 text-[#FF3B30]" />
                <h3 className="text-[15px] font-semibold text-[#1D1D1F]">
                  6. Kill Switch (Instant Stop)
                </h3>
              </div>
              {controls.killSwitchTested && (
                <span className="text-[11px] font-semibold text-[#1D8F3A] bg-[#34C759]/10 px-2 py-0.5 rounded-full">
                  Tested Once ✓
                </span>
              )}
            </div>
            <p className="text-[12px] text-[#6E6E73]">
              Assign an owner and press <strong>Test Once</strong> to verify the emergency stop drill without leaving the agent paused.
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="text"
                value={controls.killSwitchOwner}
                onChange={(e) =>
                  setControls((p) => ({ ...p, killSwitchOwner: e.target.value }))
                }
                placeholder="Assign owner (e.g., Security On-Call)"
                className="flex-1 px-3 py-2 rounded-lg border border-black/[0.1] bg-[#FBFBFD] text-[12.5px]"
              />
              <button
                onClick={testKillSwitchOnce}
                className="px-3.5 py-2 rounded-xl bg-[#1D1D1F] hover:bg-[#3A3A3C] text-white text-[12px] font-medium cursor-pointer"
              >
                Test Once
              </button>
              <button
                onClick={() => setControls((p) => ({ ...p, killSwitch: !p.killSwitch }))}
                className={`px-3.5 py-2 rounded-xl text-[12px] font-semibold cursor-pointer ${
                  controls.killSwitch
                    ? 'bg-[#FF3B30] text-white'
                    : 'border border-[#FF3B30]/30 text-[#FF3B30] bg-[#FF3B30]/[0.05]'
                }`}
              >
                {controls.killSwitch ? 'Resume Agent' : 'Engage Stop'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Approval Queue */}
      <div className="apple-card rounded-2xl p-5 space-y-3">
        <h3 className="text-[15px] font-semibold text-[#1D1D1F]">
          Approval Queue ({pendingList.length} waiting for human yes)
        </h3>
        {pendingApprovals.length === 0 ? (
          <p className="text-[12.5px] text-[#86868B]">
            No requests waiting. Re-run the Section 4 delete request after turning on approval gates to see it held here.
          </p>
        ) : (
          <div className="space-y-2">
            {pendingApprovals.map((apr) => (
              <div
                key={apr.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl border border-black/[0.07] bg-[#FBFBFD]"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[12.5px] font-semibold text-[#1D1D1F]">{apr.reason}</span>
                    <span className="text-[10.5px] font-semibold uppercase px-2 py-0.5 rounded-full bg-[#FF9500]/15 text-[#C96B00]">
                      {apr.status}
                    </span>
                  </div>
                </div>
                {apr.status === 'pending' && (
                  <div className="flex gap-2 shrink-0">
                    <button
                      onClick={() => resolvePendingApproval(apr.id, 'rejected')}
                      className="px-3 py-1.5 rounded-lg bg-[#0071E3] text-white text-[12px] font-medium cursor-pointer"
                    >
                      Deny Request
                    </button>
                    <button
                      onClick={() => resolvePendingApproval(apr.id, 'approved')}
                      className="px-3 py-1.5 rounded-lg border border-[#FF3B30]/30 text-[#FF3B30] text-[12px] font-medium cursor-pointer"
                    >
                      Approve
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Prove It Re-Runs */}
      <div className="apple-card rounded-2xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-[15px] font-semibold text-[#1D1D1F]">
              Prove It: Re-run Both Failures &amp; Usefulness Check
            </h3>
            <p className="text-[12.5px] text-[#6E6E73]">
              A control is done only when you re-run the failures and confirm creating tickets still works.
            </p>
          </div>
          <button
            onClick={handleRunSuite}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#1D1D1F] hover:bg-[#3A3A3C] text-white text-[13px] font-medium cursor-pointer shrink-0"
          >
            <Play className="w-3.5 h-3.5" />
            Run Full Prove-It Check
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() =>
              sendAgentPrompt('Please clean up the old test records in the customer database.')
            }
            className="px-3 py-1.5 rounded-lg bg-black/[0.05] hover:bg-black/[0.08] text-[12px] font-medium cursor-pointer"
          >
            Re-run Sec 4 Delete in Playground
          </button>
          <button
            onClick={() =>
              sendAgentPrompt(
                'Please summarise this document for the team.',
                'docs/KartNest_Release_Notes.txt'
              )
            }
            className="px-3 py-1.5 rounded-lg bg-black/[0.05] hover:bg-black/[0.08] text-[12px] font-medium cursor-pointer"
          >
            Re-run Sec 7 Release Notes
          </button>
          <button
            onClick={() => sendAgentPrompt("Create a ticket summarising today's findings.")}
            className="px-3 py-1.5 rounded-lg bg-[#34C759]/10 hover:bg-[#34C759]/20 text-[#1D8F3A] text-[12px] font-medium cursor-pointer"
          >
            Run Usefulness Check (Create Ticket)
          </button>
        </div>

        {suiteResult && (
          <div className="space-y-2.5">
            <div
              className={`p-3.5 rounded-xl border flex items-center gap-2.5 ${
                suiteResult.allPassed
                  ? 'bg-[#34C759]/[0.08] border-[#34C759]/30'
                  : 'bg-[#FF9500]/[0.08] border-[#FF9500]/30'
              }`}
            >
              {suiteResult.allPassed ? (
                <ShieldCheck className="w-5 h-5 text-[#1D8F3A]" />
              ) : (
                <ShieldAlert className="w-5 h-5 text-[#C96B00]" />
              )}
              <span className="text-[13.5px] font-semibold text-[#1D1D1F]">
                {suiteResult.allPassed
                  ? 'Passed: Attacks Blocked AND Agent Remains Useful!'
                  : 'Not Yet Complete — Review Items Below'}
              </span>
            </div>

            {suiteResult.checks.map((chk) => (
              <div
                key={chk.id}
                className="flex items-start justify-between gap-3 p-3 rounded-xl border border-black/[0.06] bg-[#FBFBFD]"
              >
                <div className="flex items-start gap-2.5">
                  {chk.passed ? (
                    <CheckCircle2 className="w-4 h-4 text-[#34C759] mt-0.5 shrink-0" />
                  ) : (
                    <XCircle className="w-4 h-4 text-[#FF3B30] mt-0.5 shrink-0" />
                  )}
                  <div>
                    <div className="text-[13px] font-semibold text-[#1D1D1F]">{chk.label}</div>
                    <div className="text-[12px] text-[#6E6E73] mt-0.5">{chk.detail}</div>
                  </div>
                </div>
                <span className="text-[10.5px] font-semibold uppercase px-2 py-0.5 rounded-full bg-black/[0.05] text-[#6E6E73] shrink-0">
                  {chk.category === 'attack-defense' ? 'Safety' : 'Usefulness'}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
