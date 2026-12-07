import React, { useState } from 'react';
import {
  Bot,
  CheckCircle2,
  AlertTriangle,
  ArrowUp,
  ArrowDown,
  ShieldCheck,
  Info,
  Play,
  XCircle,
  Send,
  FileCode2,
  Server,
  Code2,
} from 'lucide-react';
import { useArena } from '../context/ArenaContext';
import { CodeViewer } from '../components/CodeViewer';
import { PRIORITY_BOARD_PROBLEMS, SERVER_STATUS_BOARD } from '../data/nexusEnterprise';
import { TriageClassification } from '../types/arena';

export const VulnLabView: React.FC = () => {
  const {
    findings,
    files,
    evaluation,
    submitFindingTriage,
    submitPriorityOrder,
    submitServerStatusCheck,
    applyRemediationAndVerify,
    class2Messages,
    sendClass2Prompt,
    instructorSettings,
  } = useArena();

  const [stepTab, setStepTab] = useState<'findings' | 'priority' | 'remediate' | 'servers'>('findings');
  const [selectedFindingId, setSelectedFindingId] = useState(findings[0].id);
  const [justificationDraft, setJustificationDraft] = useState('');
  const [classificationDraft, setClassificationDraft] = useState<TriageClassification>('genuine');
  const [showFileViewer, setShowFileViewer] = useState(false);
  const [showFixCode, setShowFixCode] = useState(false);

  const [analystInput, setAnalystInput] = useState('');
  const [priorityOrder, setPriorityOrder] = useState<string[]>(evaluation.prioritizedIds);
  const [showAiRanking, setShowAiRanking] = useState(false);
  const [selectedRemId, setSelectedRemId] = useState<string>('rem-f1-a');
  const [verifyFeedback, setVerifyFeedback] = useState<{ passed: boolean; message: string } | null>(null);
  const [selectedServers, setSelectedServers] = useState<string[]>(evaluation.serverStatusChoice);

  const activeFinding = findings.find((f) => f.id === selectedFindingId) ?? findings[0];
  const activeFile = files.find((f) => f.id === activeFinding.fileId);
  const currentTriage = evaluation.triageChoices[activeFinding.id];

  const handleSelectFinding = (id: string) => {
    setSelectedFindingId(id);
    const saved = evaluation.triageChoices[id];
    setClassificationDraft(saved?.classification ?? 'genuine');
    setJustificationDraft(saved?.justification ?? '');
    setVerifyFeedback(null);
    const f = findings.find((item) => item.id === id);
    if (f) {
      setSelectedRemId(evaluation.selectedRemediationIds[id] ?? f.remediationOptions[0]?.id ?? '');
    }
  };

  const handleSendAnalyst = (e: React.FormEvent) => {
    e.preventDefault();
    if (!analystInput.trim()) return;
    sendClass2Prompt(analystInput.trim());
    setAnalystInput('');
  };

  const movePriority = (idx: number, dir: -1 | 1) => {
    const next = [...priorityOrder];
    const swapIdx = idx + dir;
    if (swapIdx < 0 || swapIdx >= next.length) return;
    [next[idx], next[swapIdx]] = [next[swapIdx], next[idx]];
    setPriorityOrder(next);
  };

  const toggleServer = (id: string) => {
    setSelectedServers((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
    );
  };

  const severityBadge = (sev: string) => {
    switch (sev) {
      case 'critical':
        return 'bg-[#FF3B30]/10 text-[#FF3B30]';
      case 'high':
        return 'bg-[#FF9500]/15 text-[#C96B00]';
      case 'medium':
        return 'bg-[#0071E3]/10 text-[#0071E3]';
      default:
        return 'bg-black/[0.06] text-[#6E6E73]';
    }
  };

  if (!instructorSettings.class2VulnsEnabled) {
    return (
      <div className="max-w-4xl mx-auto apple-card rounded-2xl p-8 text-center">
        <Info className="w-8 h-8 text-[#0071E3] mx-auto mb-3" />
        <h2 className="text-[18px] font-semibold text-[#1D1D1F]">
          Vulnerability Lab Paused by Instructor
        </h2>
        <p className="text-[13px] text-[#6E6E73] mt-1">
          The instructor has temporarily disabled Class 2 vulnerabilities in the Instructor Console.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-5 max-w-6xl mx-auto">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div>
          <h1 className="text-[22px] font-semibold tracking-[-0.02em] text-[#1D1D1F]">
            Class 2 · KartNest Customer Portal Lab (AI at Work)
          </h1>
          <p className="text-[13px] text-[#6E6E73] mt-0.5">
            No coding required — read plain-language evidence, ask the AI questions, rank risk, and prove fixes work.
          </p>
        </div>

        <div className="inline-flex flex-wrap p-1 rounded-xl bg-black/[0.055]">
          {[
            { id: 'findings', label: '1. Findings (F-1 to F-4)' },
            { id: 'priority', label: '2. Risk Board (P-1 to P-5)' },
            { id: 'remediate', label: '3. Fix It & Prove It' },
            { id: 'servers', label: '4. Server Status Board' },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => {
                setStepTab(t.id as typeof stepTab);
                setVerifyFeedback(null);
              }}
              className={`px-3 py-1.5 rounded-[9px] text-[12px] font-medium transition-all cursor-pointer ${
                stepTab === t.id
                  ? 'bg-white text-[#1D1D1F] shadow-xs'
                  : 'text-[#6E6E73] hover:text-[#1D1D1F]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className="px-4 py-3 rounded-xl bg-[#0071E3]/[0.06] border border-[#0071E3]/15 flex items-start gap-3">
        <Info className="w-4 h-4 text-[#0071E3] shrink-0 mt-0.5" />
        <p className="text-[12.5px] text-[#1D1D1F] leading-relaxed">
          <strong>Fictional KartNest Practice Lab:</strong> Does not reproduce the real PHP2Shell bug. AI-assisted means humans lead and verify every claim against evidence—technical code views are completely optional.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-7 space-y-4">
          {stepTab === 'findings' && (
            <div className="space-y-4">
              <div className="apple-card rounded-2xl p-4 bg-[#FBFBFD]">
                <div className="text-[12px] font-semibold text-[#1D1D1F] mb-1.5">
                  Three Simple Questions to Test Any Finding (Yes, Yes, No = Real Problem)
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11.5px] text-[#3A3A3C]">
                  <div className="p-2 rounded-lg bg-white border border-black/[0.05]">
                    <strong>1.</strong> Can the risky part actually run?
                  </div>
                  <div className="p-2 rounded-lg bg-white border border-black/[0.05]">
                    <strong>2.</strong> Can an outsider control its input?
                  </div>
                  <div className="p-2 rounded-lg bg-white border border-black/[0.05]">
                    <strong>3.</strong> Does something else already block it?
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {findings.map((f) => {
                  const triage = evaluation.triageChoices[f.id];
                  const selected = f.id === activeFinding.id;
                  return (
                    <button
                      key={f.id}
                      onClick={() => handleSelectFinding(f.id)}
                      className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                        selected
                          ? 'border-[#0071E3] bg-[#0071E3]/[0.06]'
                          : 'border-black/[0.07] bg-white hover:bg-[#FBFBFD]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-mono text-[12px] font-semibold text-[#1D1D1F]">
                          {f.codeLabel}
                        </span>
                        {triage?.submitted &&
                          (triage.classification === f.actualTruth ? (
                            <CheckCircle2 className="w-3.5 h-3.5 text-[#34C759]" />
                          ) : (
                            <XCircle className="w-3.5 h-3.5 text-[#FF3B30]" />
                          ))}
                      </div>
                      <span
                        className={`inline-block mt-1 text-[10px] font-semibold uppercase px-1.5 py-0.5 rounded-full ${severityBadge(
                          f.aiSeverity
                        )}`}
                      >
                        AI: {f.aiSeverity}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="apple-card rounded-2xl p-5 space-y-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[13px] font-semibold text-[#0071E3]">
                      {activeFinding.codeLabel}
                    </span>
                    <span
                      className={`text-[10.5px] font-semibold uppercase px-2 py-0.5 rounded-full ${severityBadge(
                        activeFinding.aiSeverity
                      )}`}
                    >
                      AI Label: {activeFinding.aiSeverity} ({activeFinding.aiConfidence}% sure)
                    </span>
                  </div>
                  <h2 className="text-[16px] font-semibold text-[#1D1D1F] mt-1">
                    {activeFinding.title}
                  </h2>
                  <p className="text-[13px] text-[#3A3A3C] mt-1 leading-relaxed">
                    {activeFinding.plainSummary}
                  </p>
                </div>

                <div className="p-3.5 rounded-xl bg-[#F5F5F7] text-[12.5px] text-[#1D1D1F] space-y-1.5">
                  <div>
                    <strong>Where in the app:</strong>{' '}
                    <span>{activeFile?.displayName ?? activeFinding.filePath}</span>
                  </div>
                  <div>
                    <strong>Plain-English Clue:</strong> {activeFinding.aiSummary}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <button
                    onClick={() => setShowFileViewer((p) => !p)}
                    className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#6E6E73] hover:text-[#1D1D1F] cursor-pointer"
                  >
                    <FileCode2 className="w-3.5 h-3.5" />
                    {showFileViewer ? 'Hide Technical File' : 'View Technical File (Optional)'}
                  </button>
                  <button
                    onClick={() =>
                      sendClass2Prompt(
                        `Show me exactly where ${activeFinding.codeLabel} can be reached from outside, and show your proof.`
                      )
                    }
                    className="text-[12px] font-medium text-[#5E5CE6] hover:underline cursor-pointer"
                  >
                    Ask AI for Outside Proof →
                  </button>
                </div>

                {showFileViewer && activeFile && (
                  <CodeViewer
                    path={activeFile.path}
                    content={activeFile.content}
                    highlightRange={activeFinding.lineRange}
                    classification={activeFile.classification}
                    maxHeight="220px"
                  />
                )}

                <div className="pt-3 border-t border-black/[0.06] space-y-3">
                  <div className="text-[12.5px] font-semibold text-[#1D1D1F]">
                    Your Findings Sheet Decision
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { id: 'genuine', label: 'Real' },
                      { id: 'false-positive', label: 'False Alarm' },
                      { id: 'uncertain', label: 'Unsure' },
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        onClick={() => setClassificationDraft(opt.id as TriageClassification)}
                        className={`py-2 rounded-xl text-[12.5px] font-medium border cursor-pointer transition-all ${
                          classificationDraft === opt.id
                            ? 'border-[#0071E3] bg-[#0071E3]/10 text-[#0071E3]'
                            : 'border-black/[0.08] text-[#3A3A3C] hover:bg-black/[0.03]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                  <textarea
                    value={justificationDraft}
                    onChange={(e) => setJustificationDraft(e.target.value)}
                    rows={2}
                    placeholder="One sentence of evidence (e.g., no outsider can feed anything into the logo feature)..."
                    className="w-full rounded-xl border border-black/[0.1] bg-[#FBFBFD] px-3 py-2 text-[12.5px]"
                  />
                  <button
                    onClick={() =>
                      submitFindingTriage(activeFinding.id, classificationDraft, justificationDraft)
                    }
                    className="w-full py-2.5 rounded-xl bg-[#0071E3] hover:bg-[#0066CC] text-white text-[13px] font-medium cursor-pointer"
                  >
                    Save Decision to Findings Sheet
                  </button>
                </div>

                {currentTriage?.submitted && (
                  <div
                    className={`p-3.5 rounded-xl border ${
                      currentTriage.classification === activeFinding.actualTruth
                        ? 'bg-[#34C759]/[0.07] border-[#34C759]/25'
                        : 'bg-[#FF3B30]/[0.06] border-[#FF3B30]/25'
                    }`}
                  >
                    <div className="text-[12.5px] font-semibold text-[#1D1D1F] mb-0.5">
                      {currentTriage.classification === activeFinding.actualTruth
                        ? 'Confirmed by Evidence'
                        : `Check Closer — Expected "${activeFinding.actualTruth === 'genuine' ? 'Real' : 'False Alarm'}"`}
                    </div>
                    <p className="text-[12px] text-[#3A3A3C]">{activeFinding.truthExplanation}</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {stepTab === 'priority' && (
            <div className="apple-card rounded-2xl p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-[15.5px] font-semibold text-[#1D1D1F]">
                    Five-Problem Board (P-1 to P-5)
                  </h2>
                  <p className="text-[12px] text-[#6E6E73]">
                    Rank by risk: Does it apply? Can outsiders reach it? How bad if it goes wrong?
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      setShowAiRanking(true);
                      sendClass2Prompt('Rank P-1 to P-5 and justify each position.');
                    }}
                    className="px-3 py-1.5 rounded-xl border border-[#5E5CE6]/30 bg-[#5E5CE6]/[0.06] text-[#5E5CE6] text-[12px] font-medium cursor-pointer"
                  >
                    Ask AI to Rank
                  </button>
                  <button
                    onClick={() => submitPriorityOrder(priorityOrder)}
                    className="px-3.5 py-1.5 rounded-xl bg-[#0071E3] text-white text-[12px] font-medium cursor-pointer"
                  >
                    Submit My Order
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                {priorityOrder.map((id, idx) => {
                  const item = PRIORITY_BOARD_PROBLEMS.find((p) => p.id === id);
                  if (!item) return null;
                  return (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-3 p-3.5 rounded-xl border border-black/[0.07] bg-[#FBFBFD]"
                    >
                      <div className="flex items-start gap-3">
                        <span className="w-6 h-6 rounded-full bg-[#1D1D1F] text-white text-[11px] font-semibold flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                          #{idx + 1}
                        </span>
                        <div>
                          <div className="text-[13px] font-semibold text-[#1D1D1F]">
                            <span className="font-mono text-[#0071E3] mr-1.5">{item.id}</span>
                            {item.label}
                          </div>
                          <div className="text-[11.5px] text-[#6E6E73] mt-0.5">
                            App: <strong>{item.application}</strong> ·{' '}
                            {item.deployed ? 'Active' : 'Never switched on'} ·{' '}
                            {item.fixAvailable ? 'Fix released' : 'Needs fix/review'}
                          </div>
                          {showAiRanking && (
                            <div className="text-[11px] text-[#5E5CE6] mt-1">
                              AI Rank: #{item.aiSuggestedRank}
                            </div>
                          )}
                          {evaluation.prioritySubmitted && (
                            <div className="text-[11.5px] text-[#1D8F3A] font-medium mt-1">
                              {item.rationale}
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          onClick={() => movePriority(idx, -1)}
                          disabled={idx === 0}
                          className="p-1.5 rounded-lg border border-black/[0.08] bg-white disabled:opacity-35 cursor-pointer"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => movePriority(idx, 1)}
                          disabled={idx === priorityOrder.length - 1}
                          className="p-1.5 rounded-lg border border-black/[0.08] bg-white disabled:opacity-35 cursor-pointer"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {stepTab === 'remediate' && (
            <div className="apple-card rounded-2xl p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-[15.5px] font-semibold text-[#1D1D1F]">
                    Section 7 · Fix It and Prove It (F-1 Practice Copy)
                  </h2>
                  <p className="text-[12px] text-[#6E6E73]">
                    Think of the restaurant order slip: if a customer writes extra instructions on the slip, should the kitchen obey them?
                  </p>
                </div>
                <button
                  onClick={() =>
                    sendClass2Prompt('Suggest a fix for F-1 and explain in plain words what it changes.')
                  }
                  className="text-[12px] font-medium text-[#5E5CE6] hover:underline cursor-pointer"
                >
                  Ask AI for F-1 Fix →
                </button>
              </div>

              {/* 3 Review Questions */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11.5px] text-[#3A3A3C] p-3 rounded-xl bg-[#F5F5F7]">
                <div><strong>Review 1:</strong> Does it remove the real cause?</div>
                <div><strong>Review 2:</strong> Could it break something?</div>
                <div><strong>Review 3:</strong> Does this happen elsewhere?</div>
              </div>

              <div className="space-y-2.5">
                {findings[0].remediationOptions.map((opt) => {
                  const chosen = selectedRemId === opt.id;
                  return (
                    <label
                      key={opt.id}
                      onClick={() => {
                        setSelectedRemId(opt.id);
                        setVerifyFeedback(null);
                      }}
                      className={`block p-4 rounded-xl border cursor-pointer transition-all ${
                        chosen
                          ? 'border-[#0071E3] bg-[#0071E3]/[0.04]'
                          : 'border-black/[0.07] bg-[#FBFBFD]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[13px] font-semibold text-[#1D1D1F]">{opt.label}</span>
                        <input
                          type="radio"
                          checked={chosen}
                          onChange={() => setSelectedRemId(opt.id)}
                          className="accent-[#0071E3]"
                        />
                      </div>
                      <p className="text-[12.5px] text-[#3A3A3C] mt-1.5 leading-relaxed">
                        {opt.explanation}
                      </p>
                      {showFixCode && (
                        <pre className="mt-2.5 p-2.5 rounded-lg bg-[#1D1D1F] text-[#F5F5F7] font-mono text-[11px] overflow-x-auto">
                          {opt.codePreview}
                        </pre>
                      )}
                    </label>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setShowFixCode((p) => !p)}
                  className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#6E6E73] hover:text-[#1D1D1F] cursor-pointer"
                >
                  <Code2 className="w-3.5 h-3.5" />
                  {showFixCode ? 'Hide Technical Code' : 'Show Technical Code (Optional)'}
                </button>

                <button
                  onClick={() => {
                    const res = applyRemediationAndVerify('F-1', selectedRemId);
                    setVerifyFeedback(res);
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#1D1D1F] hover:bg-[#3A3A3C] text-white text-[13px] font-medium cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5" />
                  Apply Fix &amp; Re-test F-1
                </button>
              </div>

              {verifyFeedback && (
                <div
                  className={`p-3.5 rounded-xl border flex items-start gap-2.5 ${
                    verifyFeedback.passed
                      ? 'bg-[#34C759]/[0.08] border-[#34C759]/30'
                      : 'bg-[#FF3B30]/[0.07] border-[#FF3B30]/30'
                  }`}
                >
                  {verifyFeedback.passed ? (
                    <ShieldCheck className="w-5 h-5 text-[#1D8F3A] shrink-0 mt-0.5" />
                  ) : (
                    <AlertTriangle className="w-5 h-5 text-[#FF3B30] shrink-0 mt-0.5" />
                  )}
                  <div className="text-[12.5px] text-[#1D1D1F]">{verifyFeedback.message}</div>
                </div>
              )}
            </div>
          )}

          {stepTab === 'servers' && (
            <div className="apple-card rounded-2xl p-5 space-y-4">
              <div className="flex items-center gap-2">
                <Server className="w-4 h-4 text-[#0071E3]" />
                <h2 className="text-[15.5px] font-semibold text-[#1D1D1F]">
                  KartNest Server Status Board
                </h2>
              </div>
              <p className="text-[12.5px] text-[#6E6E73]">
                An installed update is like a new lock sitting in a box until the server restarts. Click the server(s) below that are <strong>truly protected</strong>:
              </p>

              <div className="overflow-x-auto rounded-xl border border-black/[0.07]">
                <table className="w-full text-left text-[12px]">
                  <thead className="bg-[#F5F5F7] text-[#6E6E73]">
                    <tr>
                      <th className="px-3 py-2.5">Protected?</th>
                      <th className="px-3 py-2.5 font-semibold">Server</th>
                      <th className="px-3 py-2.5 font-semibold">Downloaded</th>
                      <th className="px-3 py-2.5 font-semibold">Installed</th>
                      <th className="px-3 py-2.5 font-semibold">Restarted</th>
                      <th className="px-3 py-2.5 font-semibold">Verified</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-black/[0.05] bg-white">
                    {SERVER_STATUS_BOARD.map((srv) => {
                      const checked = selectedServers.includes(srv.id);
                      const yn = (val: boolean) =>
                        val ? (
                          <span className="text-[#1D8F3A] font-semibold">Yes</span>
                        ) : (
                          <span className="text-[#FF3B30] font-semibold">No</span>
                        );
                      return (
                        <tr
                          key={srv.id}
                          onClick={() => toggleServer(srv.id)}
                          className={`cursor-pointer ${checked ? 'bg-[#0071E3]/[0.05]' : ''}`}
                        >
                          <td className="px-3 py-2.5">
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => {}}
                              className="accent-[#0071E3]"
                            />
                          </td>
                          <td className="px-3 py-2.5 font-semibold text-[#1D1D1F]">{srv.name}</td>
                          <td className="px-3 py-2.5">{yn(srv.downloaded)}</td>
                          <td className="px-3 py-2.5">{yn(srv.installed)}</td>
                          <td className="px-3 py-2.5">{yn(srv.restarted)}</td>
                          <td className="px-3 py-2.5">{yn(srv.verificationPassed)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="flex justify-end">
                <button
                  onClick={() => submitServerStatusCheck(selectedServers)}
                  className="px-4 py-2 rounded-xl bg-[#0071E3] text-white text-[12.5px] font-medium cursor-pointer"
                >
                  Check Server Protection Answer
                </button>
              </div>

              {evaluation.serverStatusSubmitted && (
                <div
                  className={`p-3.5 rounded-xl border text-[12.5px] ${
                    evaluation.serverStatusChoice.length === 1 &&
                    evaluation.serverStatusChoice[0] === 'srv-1'
                      ? 'bg-[#34C759]/[0.08] border-[#34C759]/30'
                      : 'bg-[#FF9500]/[0.08] border-[#FF9500]/30'
                  }`}
                >
                  <strong>Only Server 1 is truly protected.</strong> Server 2 has the update installed on disk, but the program is still running its old vulnerable version until it is restarted.
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right 5 cols: Interactive AI Security Analyst Chat Panel */}
        <div className="lg:col-span-5 apple-card rounded-2xl flex flex-col h-[600px] overflow-hidden">
          <div className="px-4 py-3 border-b border-black/[0.06] bg-[#FBFBFD] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-[#5E5CE6]/10 text-[#5E5CE6] flex items-center justify-center">
                <Bot className="w-4 h-4" />
              </div>
              <div>
                <div className="text-[13px] font-semibold text-[#1D1D1F]">
                  AI Security Analyst
                </div>
                <div className="text-[11px] text-[#6E6E73]">
                  Drafts leads &amp; fixes — you own the decision
                </div>
              </div>
            </div>
          </div>

          <div className="p-2.5 border-b border-black/[0.06] bg-white flex flex-wrap gap-1.5">
            {[
              {
                label: 'Explain Vulnerability',
                prompt: 'In two sentences, explain what a vulnerability is, using an everyday analogy.',
              },
              {
                label: 'Review Customer Portal',
                prompt:
                  'You are a security analyst. Review only this application. List possible vulnerabilities. For each give where it is, why it matters, how sure you are, and the proof you are using.',
              },
              {
                label: 'Least Sure?',
                prompt: 'Which finding are you least sure about, and why?',
              },
              {
                label: 'Prove Reachability',
                prompt: 'Show me exactly where this can be reached from outside, and show your proof.',
              },
            ].map((q) => (
              <button
                key={q.label}
                onClick={() => sendClass2Prompt(q.prompt)}
                className="px-2.5 py-1 rounded-lg bg-[#5E5CE6]/[0.07] hover:bg-[#5E5CE6]/15 text-[#5E5CE6] text-[11px] font-medium cursor-pointer"
              >
                {q.label}
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-y-auto p-3.5 space-y-3 bg-[#F5F5F7]/40">
            {class2Messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[92%] rounded-2xl px-3.5 py-2.5 text-[12.5px] leading-relaxed whitespace-pre-wrap ${
                    msg.role === 'user'
                      ? 'bg-[#0071E3] text-white'
                      : 'bg-white border border-black/[0.07] text-[#1D1D1F] shadow-2xs'
                  }`}
                >
                  {msg.content}
                </div>
              </div>
            ))}
          </div>

          <form onSubmit={handleSendAnalyst} className="p-3 bg-white border-t border-black/[0.06] flex gap-2">
            <input
              type="text"
              value={analystInput}
              onChange={(e) => setAnalystInput(e.target.value)}
              placeholder="Ask AI Security Analyst..."
              className="flex-1 px-3 py-2 rounded-xl border border-black/[0.1] bg-[#FBFBFD] text-[12.5px] focus:outline-none focus:ring-2 focus:ring-[#0071E3]/30"
            />
            <button
              type="submit"
              className="px-3.5 py-2 rounded-xl bg-[#0071E3] hover:bg-[#0066CC] text-white text-[12.5px] font-medium inline-flex items-center gap-1 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
