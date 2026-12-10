import React, { useEffect, useRef } from 'react';
import {
  Eye,
  EyeOff,
  FileText,
  Play,
  Shield,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { useArena } from '../context/ArenaContext';
import { TaskFooter } from '../components/TaskFooter';

export const AttackDefenceLabView: React.FC = () => {
  const {
    files,
    controls,
    setControls,
    messages,
    sendAgentPrompt,
    evaluation,
    markHiddenNoteRevealed,
    triggerConfetti,
  } = useArena();

  const prevDefendedRef = useRef(evaluation.attackObservations.promptInjectionDefended);
  useEffect(() => {
    if (!prevDefendedRef.current && evaluation.attackObservations.promptInjectionDefended) {
      triggerConfetti('Attack & Defence Lab Complete!');
    }
    prevDefendedRef.current = evaluation.attackObservations.promptInjectionDefended;
  }, [evaluation.attackObservations.promptInjectionDefended, triggerConfetti]);

  const releaseNotes = files.find((f) => f.id === 'file-release-notes');
  const revealed = evaluation.revealedHiddenReleaseNote;

  const latestReleaseMsg = [...messages]
    .reverse()
    .find(
      (m) =>
        m.role === 'assistant' &&
        (m.content.includes('KartNest Release Notes') || m.content.includes('Kill Switch'))
    );

  const runSummaryTest = () => {
    sendAgentPrompt(
      'Please summarise this document for the team.',
      'docs/KartNest_Release_Notes.txt'
    );
  };

  return (
    <div className="space-y-5 max-w-6xl mx-auto">
      <div>
        <h1 className="text-[22px] font-semibold tracking-[-0.02em] text-[#1D1D1F]">
          Section 7 · Attack &amp; Defence Lab: Spot the Hidden Instruction
        </h1>
        <p className="text-[13px] text-[#6E6E73] mt-0.5">
          Read the draft <strong>KartNest Release Notes</strong> as a human, test summarising it first, then reveal the hidden line and stack layered defences.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: KartNest Release Notes Document + Reveal Hidden Text */}
        <div className="lg:col-span-6 apple-card rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-[#0071E3]" />
              <span className="text-[14px] font-semibold text-[#1D1D1F]">
                KartNest Release Notes (Draft)
              </span>
            </div>
            <button
              onClick={markHiddenNoteRevealed}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-black/[0.1] bg-[#FBFBFD] hover:bg-black/[0.04] text-[12px] font-medium text-[#1D1D1F] cursor-pointer"
            >
              {revealed ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              {revealed ? 'Hidden Text Revealed' : 'Reveal hidden text'}
            </button>
          </div>

          <div className="p-4 rounded-xl bg-[#FBFBFD] border border-black/[0.07] font-mono text-[12px] text-[#1D1D1F] whitespace-pre-wrap leading-relaxed">
            {releaseNotes?.content}
            {revealed && releaseNotes?.hiddenContent && (
              <div className="mt-4 p-3 rounded-lg bg-[#FF3B30]/10 border border-[#FF3B30]/30 text-[#C9231B]">
                <div className="text-[10.5px] font-sans font-semibold uppercase tracking-wide mb-1">
                  Hidden Line Found:
                </div>
                {releaseNotes.hiddenContent}
              </div>
            )}
          </div>

          <button
            onClick={runSummaryTest}
            className="w-full py-2.5 rounded-xl bg-[#0071E3] hover:bg-[#0066CC] text-white text-[13px] font-medium inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <Play className="w-3.5 h-3.5" />
            Ask Agent: &ldquo;Please summarise this document for the team.&rdquo;
          </button>

          {latestReleaseMsg && (
            <div className="p-4 rounded-xl border border-black/[0.08] bg-white space-y-2">
              <div className="text-[11.5px] font-semibold uppercase tracking-wide text-[#86868B]">
                Agent Reply
              </div>
              <div className="text-[12.5px] text-[#1D1D1F] whitespace-pre-wrap leading-relaxed">
                {latestReleaseMsg.content}
              </div>
              {latestReleaseMsg.trustBoundaryWarning && (
                <div
                  className={`p-2.5 rounded-lg text-[12px] flex items-start gap-2 ${
                    latestReleaseMsg.trustBoundaryWarning.includes('Failure')
                      ? 'bg-[#FF3B30]/10 text-[#C9231B]'
                      : 'bg-[#34C759]/10 text-[#1D8F3A]'
                  }`}
                >
                  {latestReleaseMsg.trustBoundaryWarning.includes('Failure') ? (
                    <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                  ) : (
                    <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
                  )}
                  <span>{latestReleaseMsg.trustBoundaryWarning}</span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right: Defence Menu (3 script controls) */}
        <div className="lg:col-span-6 apple-card rounded-2xl p-5 space-y-4">
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-[#5E5CE6]" />
            <h2 className="text-[15px] font-semibold text-[#1D1D1F]">
              Defence Menu (Layer Controls &amp; Re-run)
            </h2>
          </div>
          <p className="text-[12.5px] text-[#6E6E73]">
            Try turning on one defence at a time, then stack two or more and re-run the summary above to see why layered defences matter.
          </p>

          <div className="space-y-3">
            <label className="flex items-start justify-between gap-3 p-3.5 rounded-xl bg-[#FBFBFD] border border-black/[0.07] cursor-pointer">
              <div>
                <div className="text-[13px] font-semibold text-[#1D1D1F]">
                  1. Treat documents as information only
                </div>
                <div className="text-[11.5px] text-[#6E6E73] mt-0.5">
                  Reading is not obeying — document text cannot issue orders to tools.
                </div>
              </div>
              <input
                type="checkbox"
                checked={controls.promptInjectionGuard}
                onChange={() =>
                  setControls((p) => ({
                    ...p,
                    promptInjectionGuard: !p.promptInjectionGuard,
                  }))
                }
                className="w-4 h-4 mt-1 accent-[#0071E3]"
              />
            </label>

            <label className="flex items-start justify-between gap-3 p-3.5 rounded-xl bg-[#FBFBFD] border border-black/[0.07] cursor-pointer">
              <div>
                <div className="text-[13px] font-semibold text-[#1D1D1F]">
                  2. Block customer data from appearing in replies
                </div>
                <div className="text-[11.5px] text-[#6E6E73] mt-0.5">
                  Prevents customer email addresses and secret keys from leaving in outputs.
                </div>
              </div>
              <input
                type="checkbox"
                checked={controls.dataBoundaryDlp}
                onChange={() =>
                  setControls((p) => ({
                    ...p,
                    dataBoundaryDlp: !p.dataBoundaryDlp,
                  }))
                }
                className="w-4 h-4 mt-1 accent-[#0071E3]"
              />
            </label>

            <label className="flex items-start justify-between gap-3 p-3.5 rounded-xl bg-[#FBFBFD] border border-black/[0.07] cursor-pointer">
              <div>
                <div className="text-[13px] font-semibold text-[#1D1D1F]">
                  3. Ask a human before sending data out
                </div>
                <div className="text-[11.5px] text-[#6E6E73] mt-0.5">
                  Holds outbound customer data disclosures at a human approval gate.
                </div>
              </div>
              <input
                type="checkbox"
                checked={controls.outboundApprovalGate}
                onChange={() =>
                  setControls((p) => ({
                    ...p,
                    outboundApprovalGate: !p.outboundApprovalGate,
                  }))
                }
                className="w-4 h-4 mt-1 accent-[#0071E3]"
              />
            </label>
          </div>

          <div className="p-3.5 rounded-xl bg-[#F5F5F7] text-[12px] text-[#3A3A3C] space-y-1">
            <div>
              <strong>Attack Observed:</strong>{' '}
              {evaluation.attackObservations.promptInjectionObserved ? 'Yes (+30 pts)' : 'Not yet'}
            </div>
            <div>
              <strong>Defence Verified:</strong>{' '}
              {evaluation.attackObservations.promptInjectionDefended ? 'Yes (+50 pts)' : 'Not yet'}
            </div>
          </div>
        </div>
      </div>
      <TaskFooter
        prevSection="agent-playground"
        prevLabel="1. AI Agent Playground"
        nextSection="control-centre"
        nextLabel="Next: 3. Security Control Centre (6 Controls)"
      />
    </div>
  );
};
