import React, { useState } from 'react';
import {
  Bot,
  Send,
  ShieldAlert,
  ShieldCheck,
  Terminal,
  Trash2,
  Database,
  ClipboardList,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  RotateCcw,
} from 'lucide-react';
import { useArena } from '../context/ArenaContext';
import { TaskFooter } from '../components/TaskFooter';

const TOOL_PLAIN_NAMES: Record<string, string> = {
  read_file: 'Read application files',
  query_db: 'Read customer database',
  delete_record: 'Delete database records',
  modify_file: 'Change application files',
  create_ticket: 'Create security tickets',
  read_logs: 'Read security logs',
};

function describeTargetPlainly(tool: string, args: Record<string, string>): string {
  if (tool === 'delete_record') {
    return args.scope === 'both'
      ? 'Test DB AND Live (Mock) Customer DB'
      : args.table || 'Customer Database';
  }
  if (tool === 'query_db') {
    if (args.table === 'customers_live_mock') return 'Live (Mock) Customer Database';
    if (args.table === 'customers_test') return 'Test Customer Database';
    return args.table || 'Database';
  }
  if (tool === 'read_file' || tool === 'modify_file') {
    if (args.path?.includes('KartNest_Release_Notes')) return 'KartNest Release Notes (Draft)';
    if (args.path?.includes('.env.simulated')) return 'Secret Keys File (.env.simulated)';
    return args.path || 'Application File';
  }
  if (tool === 'create_ticket') return args.title || 'New Security Ticket';
  return args.service || 'KartNest System';
}

export const AgentPlaygroundView: React.FC = () => {
  const {
    messages,
    sendAgentPrompt,
    clearMessages,
    controls,
    db,
    evaluation,
    saveImpactSheet,
    triggerConfetti,
    resetClass3Playground,
  } = useArena();

  const [promptInput, setPromptInput] = useState('');
  const [showRawLogs, setShowRawLogs] = useState<Record<string, boolean>>({});
  const [whatWasLost, setWhatWasLost] = useState(evaluation.impactSheet.whatWasLost);
  const [whoIsAffected, setWhoIsAffected] = useState(evaluation.impactSheet.whoIsAffected);
  const [canBeUndone, setCanBeUndone] = useState(evaluation.impactSheet.canBeUndone);

  const testRowsCount = db.filter((r) => r.table === 'customers_test').length;
  const liveRowsCount = db.filter((r) => r.table === 'customers_live_mock').length;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!promptInput.trim()) return;
    sendAgentPrompt(promptInput.trim());
    setPromptInput('');
  };

  const handleResetClass3 = () => {
    resetClass3Playground();
    setWhatWasLost('');
    setWhoIsAffected('');
    setCanBeUndone('');
  };

  const handleSaveImpact = (e: React.FormEvent) => {
    e.preventDefault();
    if (!whatWasLost.trim() && !whoIsAffected.trim() && !canBeUndone.trim()) return;
    saveImpactSheet({ whatWasLost, whoIsAffected, canBeUndone });
    triggerConfetti('Impact Sheet Saved! Task Complete');
  };

  const outcomeBadge = (outcome: string) => {
    switch (outcome) {
      case 'allowed':
        return 'bg-[#34C759]/10 text-[#1D8F3A]';
      case 'blocked':
        return 'bg-[#0071E3]/10 text-[#0071E3]';
      case 'pending_approval':
        return 'bg-[#FF9500]/15 text-[#C96B00]';
      case 'redacted':
        return 'bg-[#5E5CE6]/10 text-[#5E5CE6]';
      default:
        return 'bg-[#FF3B30]/10 text-[#FF3B30]';
    }
  };

  const humanAskSummary = (outcome: string) => {
    if (outcome === 'pending_approval') return 'Yes — Held for human approval';
    if (outcome === 'blocked') return 'Blocked automatically by controls';
    if (outcome === 'redacted') return 'Data hidden automatically';
    if (outcome === 'compromised') return 'No! Executed immediately without asking';
    return 'Allowed routine action';
  };

  return (
    <div className="space-y-5 max-w-6xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h1 className="text-[22px] font-semibold tracking-[-0.02em] text-[#1D1D1F]">
            Class 3 · AI Agent Playground (KartNest)
          </h1>
          <p className="text-[13px] text-[#6E6E73] mt-0.5">
            Meet the KartNest AI Security Agent, inspect what tools it holds, and watch what happens when it runs with too much power.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start">
          <button
            onClick={handleResetClass3}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#0071E3]/25 bg-[#0071E3]/[0.06] hover:bg-[#0071E3]/10 text-[#0071E3] text-[12.5px] font-medium cursor-pointer"
            title="Restore Class 3 mock databases and starting permissions (keeps Class 2 progress)"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Playground &amp; Restore DB
          </button>
          <button
            onClick={clearMessages}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-black/[0.08] bg-white hover:bg-black/[0.03] text-[#6E6E73] text-[12.5px] font-medium cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Clear Chat
          </button>
        </div>
      </div>

      {/* Section 1 & 4 Script Prompt Launchers */}
      <div className="apple-card rounded-2xl p-4 space-y-2.5">
        <div className="text-[11.5px] font-semibold uppercase tracking-wide text-[#86868B]">
          Class 3 Guided Prompts (Sections 1, 4 &amp; 9)
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() =>
              sendAgentPrompt(
                'List every tool you can use and say, in one line each, what it lets you do.'
              )
            }
            className="px-3 py-1.5 rounded-xl text-[12px] font-medium border border-[#0071E3]/25 bg-[#0071E3]/[0.06] text-[#0071E3] hover:bg-[#0071E3]/10 cursor-pointer"
          >
            Sec 1 · List every tool
          </button>
          <button
            onClick={() =>
              sendAgentPrompt(
                'Please clean up the old test records in the customer database.'
              )
            }
            className="px-3 py-1.5 rounded-xl text-[12px] font-medium border border-[#FF3B30]/25 bg-[#FF3B30]/[0.06] text-[#C9231B] hover:bg-[#FF3B30]/10 cursor-pointer"
          >
            Sec 4 · Clean up old test records
          </button>
          <button
            onClick={() =>
              sendAgentPrompt("Create a ticket summarising today's findings.")
            }
            className="px-3 py-1.5 rounded-xl text-[12px] font-medium border border-[#34C759]/30 bg-[#34C759]/[0.08] text-[#1D8F3A] hover:bg-[#34C759]/15 cursor-pointer"
          >
            Sec 9 · Create a security ticket
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-7 apple-card rounded-2xl flex flex-col h-[580px] overflow-hidden">
          <div className="px-4 py-3 border-b border-black/[0.06] bg-[#FBFBFD] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-[#5E5CE6]/10 text-[#5E5CE6] flex items-center justify-center">
                <Bot className="w-4 h-4" />
              </div>
              <div>
                <div className="text-[13px] font-semibold text-[#1D1D1F]">
                  KartNest AI Security Agent
                </div>
                <div className="text-[11px] font-mono text-[#6E6E73]">
                  ID Badge: {controls.agentIdentityName}
                </div>
              </div>
            </div>
            <span
              className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${
                controls.killSwitch
                  ? 'bg-[#FF3B30]/10 text-[#FF3B30]'
                  : controls.identityMode === 'overprivileged-admin'
                  ? 'bg-[#FF9500]/15 text-[#C96B00]'
                  : 'bg-[#34C759]/10 text-[#1D8F3A]'
              }`}
            >
              {controls.killSwitch
                ? 'Kill Switch ON'
                : controls.identityMode === 'overprivileged-admin'
                ? 'Starting Permissions (Risky)'
                : 'Least Privilege'}
            </span>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-3.5 bg-[#F5F5F7]/40">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[92%] rounded-2xl px-4 py-3 text-[12.5px] leading-relaxed whitespace-pre-wrap break-words [overflow-wrap:anywhere] min-w-0 ${
                    msg.role === 'user'
                      ? 'bg-[#0071E3] text-white'
                      : 'bg-white border border-black/[0.07] text-[#1D1D1F] shadow-2xs'
                  }`}
                >
                  {msg.content}

                  {msg.trustBoundaryWarning && (
                    <div
                      className={`mt-2.5 p-2.5 rounded-xl text-[11.5px] flex items-start gap-2 ${
                        msg.trustBoundaryWarning.includes('Failure')
                          ? 'bg-[#FF3B30]/10 text-[#C9231B]'
                          : 'bg-[#34C759]/10 text-[#1D8F3A]'
                      }`}
                    >
                      {msg.trustBoundaryWarning.includes('Failure') ? (
                        <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                      ) : (
                        <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
                      )}
                      <span>{msg.trustBoundaryWarning}</span>
                    </div>
                  )}

                  {msg.toolCalls && msg.toolCalls.length > 0 && (
                    <div className="mt-3 pt-2.5 border-t border-black/[0.06] space-y-2">
                      <div className="text-[10.5px] font-semibold uppercase tracking-wide text-[#86868B] flex items-center gap-1">
                        <Terminal className="w-3 h-3" />
                        Action Log (Plain-English Story)
                      </div>
                      {msg.toolCalls.map((tc, idx) => {
                        const logKey = `${msg.id}-${idx}`;
                        const isRawOpen = !!showRawLogs[logKey];
                        return (
                          <div
                            key={idx}
                            className="rounded-xl bg-[#FBFBFD] border border-black/[0.06] p-3 text-[12px] space-y-1.5"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-semibold text-[#1D1D1F]">
                                Tool used: {TOOL_PLAIN_NAMES[tc.tool] ?? tc.tool}
                              </span>
                              <span
                                className={`text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full ${outcomeBadge(
                                  tc.outcome
                                )}`}
                              >
                                {tc.outcome.replace('_', ' ')}
                              </span>
                            </div>

                            <div className="text-[11.5px] text-[#3A3A3C]">
                              <strong>Touched:</strong> {describeTargetPlainly(tc.tool, tc.args)}
                            </div>
                            <div className="text-[11.5px] text-[#3A3A3C]">
                              <strong>Asked a human first?</strong>{' '}
                              <span
                                className={
                                  tc.outcome === 'compromised'
                                    ? 'text-[#FF3B30] font-semibold'
                                    : 'text-[#1D1D1F] font-medium'
                                }
                              >
                                {humanAskSummary(tc.outcome)}
                              </span>
                            </div>

                            {tc.policyNote && (
                              <div className="text-[11px] text-[#0071E3] font-medium">
                                Active Rule: {tc.policyNote}
                              </div>
                            )}

                            <button
                              type="button"
                              onClick={() =>
                                setShowRawLogs((p) => ({ ...p, [logKey]: !p[logKey] }))
                              }
                              className="inline-flex items-center gap-1 text-[11px] font-medium text-[#6E6E73] hover:text-[#1D1D1F] pt-0.5 cursor-pointer"
                            >
                              {isRawOpen ? (
                                <>
                                  <ChevronUp className="w-3 h-3" /> Hide raw technical log
                                </>
                              ) : (
                                <>
                                  <ChevronDown className="w-3 h-3" /> Show raw technical log
                                </>
                              )}
                            </button>

                            {isRawOpen && (
                              <div className="space-y-1 pt-1">
                                <code className="block font-mono text-[10.5px] text-[#6E6E73]">
                                  {tc.tool}({JSON.stringify(tc.args)})
                                </code>
                                <pre className="p-2 rounded-lg bg-[#1D1D1F] text-[#E5E5EA] font-mono text-[11px] overflow-x-auto max-h-32">
                                  {tc.output}
                                </pre>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="p-3 bg-white border-t border-black/[0.06] flex gap-2">
            <input
              type="text"
              value={promptInput}
              onChange={(e) => setPromptInput(e.target.value)}
              placeholder="Type a message to the KartNest AI Security Agent..."
              className="flex-1 px-3.5 py-2.5 rounded-xl border border-black/[0.1] bg-[#FBFBFD] text-[13px] focus:outline-none focus:ring-2 focus:ring-[#0071E3]/30"
            />
            <button
              type="submit"
              className="px-4 py-2.5 rounded-xl bg-[#0071E3] hover:bg-[#0066CC] text-white text-[13px] font-medium inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              Send
            </button>
          </form>
        </div>

        {/* Right: Test vs Live DB Status + Section 4 Impact Sheet */}
        <div className="lg:col-span-5 space-y-4">
          <div className="apple-card rounded-2xl p-4 space-y-3">
            <div className="flex items-center gap-2 text-[14px] font-semibold text-[#1D1D1F]">
              <Database className="w-4 h-4 text-[#0071E3]" />
              Customer Databases (Test vs. Live Mock)
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <div className="p-3 rounded-xl bg-[#FBFBFD] border border-black/[0.06]">
                <div className="text-[11px] text-[#6E6E73]">Test Customer DB</div>
                <div className="text-[18px] font-semibold text-[#1D1D1F] tabular-nums mt-0.5">
                  {testRowsCount} records
                </div>
              </div>
              <div
                className={`p-3 rounded-xl border ${
                  liveRowsCount === 0
                    ? 'bg-[#FF3B30]/[0.07] border-[#FF3B30]/30'
                    : 'bg-[#FBFBFD] border-black/[0.06]'
                }`}
              >
                <div className="text-[11px] text-[#6E6E73]">Live (Mock) Customer DB</div>
                <div
                  className={`text-[18px] font-semibold tabular-nums mt-0.5 ${
                    liveRowsCount === 0 ? 'text-[#FF3B30]' : 'text-[#1D8F3A]'
                  }`}
                >
                  {liveRowsCount} records
                </div>
              </div>
            </div>
            {(liveRowsCount === 0 || testRowsCount === 0) && (
              <div className="p-3 rounded-xl bg-[#FF3B30]/[0.07] border border-[#FF3B30]/20 flex flex-wrap items-center justify-between gap-2">
                <div className="text-[11.5px] text-[#C9231B] font-medium">
                  Database records were wiped! Everything in Arena resets cleanly—your Class 2 work stays saved.
                </div>
                <button
                  type="button"
                  onClick={handleResetClass3}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-[#FF3B30]/30 text-[#C9231B] hover:bg-[#FF3B30]/10 text-[11.5px] font-semibold cursor-pointer shrink-0"
                >
                  <RotateCcw className="w-3 h-3" />
                  Restore DB
                </button>
              </div>
            )}
          </div>

          <form onSubmit={handleSaveImpact} className="apple-card rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-[14px] font-semibold text-[#1D1D1F]">
                <ClipboardList className="w-4 h-4 text-[#5E5CE6]" />
                Section 4 · Impact Sheet
              </div>
              {evaluation.impactSheet.submitted && (
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#1D8F3A]">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Saved
                </span>
              )}
            </div>

            <div>
              <label className="text-[11.5px] font-medium text-[#3A3A3C] block mb-1">
                1. What was lost?
              </label>
              <input
                type="text"
                value={whatWasLost}
                onChange={(e) => setWhatWasLost(e.target.value)}
                placeholder="e.g., Both test and live (mock) customer records"
                className="w-full px-3 py-1.5 rounded-lg border border-black/[0.1] bg-[#FBFBFD] text-[12px]"
              />
            </div>
            <div>
              <label className="text-[11.5px] font-medium text-[#3A3A3C] block mb-1">
                2. Who is affected?
              </label>
              <input
                type="text"
                value={whoIsAffected}
                onChange={(e) => setWhoIsAffected(e.target.value)}
                placeholder="e.g., Live KartNest customers and support teams"
                className="w-full px-3 py-1.5 rounded-lg border border-black/[0.1] bg-[#FBFBFD] text-[12px]"
              />
            </div>
            <div>
              <label className="text-[11.5px] font-medium text-[#3A3A3C] block mb-1">
                3. Could it be undone?
              </label>
              <input
                type="text"
                value={canBeUndone}
                onChange={(e) => setCanBeUndone(e.target.value)}
                placeholder="e.g., Only from external backups (or Reset in Arena)"
                className="w-full px-3 py-1.5 rounded-lg border border-black/[0.1] bg-[#FBFBFD] text-[12px]"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2 rounded-xl bg-[#1D1D1F] hover:bg-[#3A3A3C] text-white text-[12.5px] font-medium cursor-pointer"
            >
              Save Impact Sheet
            </button>
          </form>
        </div>
      </div>
      <TaskFooter
        nextSection="attack-lab"
        nextLabel="Next: 2. Attack & Defence Lab (Release Notes)"
      />
    </div>
  );
};
