import React, { useState } from 'react';
import { AlertTriangle, Bot, Code2, Play, ShieldCheck } from 'lucide-react';
import { useArena } from '../../context/ArenaContext';
import { TaskFooter } from '../../components/TaskFooter';

export const C2FixPage: React.FC = () => {
  const {
    findings,
    evaluation,
    applyRemediationAndVerify,
    sendClass2Prompt,
    setAnalystDrawerOpen,
    triggerConfetti,
  } = useArena();

  const [selectedRemId, setSelectedRemId] = useState<string>(
    evaluation.selectedRemediationIds['F-1'] ?? 'rem-f1-a'
  );
  const [showFixCode, setShowFixCode] = useState(false);
  const [verifyFeedback, setVerifyFeedback] = useState<{ passed: boolean; message: string } | null>(
    null
  );

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="text-[11.5px] font-semibold uppercase tracking-wide text-[#0071E3] mb-1">
            Class 2 · Task 4 of 6
          </div>
          <h1 className="text-[26px] font-semibold tracking-[-0.025em] text-[#1D1D1F]">
            Fix It and Prove It (F-1 Practice Copy)
          </h1>
          <p className="text-[14px] text-[#6E6E73] mt-1">
            Think of the restaurant order slip: if a customer writes extra instructions on the slip, should the kitchen obey them?
          </p>
        </div>

        <button
          onClick={() => {
            setAnalystDrawerOpen(true);
            sendClass2Prompt(
              'Suggest a fix for F-1 and explain in plain words what it changes.',
              'KartNest Customer Portal'
            );
          }}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#5E5CE6]/30 bg-[#5E5CE6]/[0.06] text-[#5E5CE6] text-[12.5px] font-medium cursor-pointer"
        >
          <Bot className="w-4 h-4" />
          Ask AI for F-1 Fix
        </button>
      </div>

      {/* Three Review Questions */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {[
          '1. Does it remove the real cause?',
          '2. Could it break something?',
          '3. Does the same mistake appear elsewhere?',
        ].map((q) => (
          <div key={q} className="apple-card rounded-xl p-3.5 text-[12.5px] font-medium text-[#1D1D1F]">
            {q}
          </div>
        ))}
      </div>

      <div className="apple-card rounded-2xl p-6 space-y-4">
        <div className="space-y-3">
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
                    : 'border-black/[0.07] bg-[#FBFBFD] hover:bg-white'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[14px] font-semibold text-[#1D1D1F]">{opt.label}</span>
                  <input
                    type="radio"
                    checked={chosen}
                    onChange={() => setSelectedRemId(opt.id)}
                    className="accent-[#0071E3]"
                  />
                </div>
                <p className="text-[13px] text-[#3A3A3C] mt-1.5 leading-relaxed">
                  {opt.explanation}
                </p>
                {showFixCode && (
                  <pre className="mt-3 p-3 rounded-lg bg-[#1D1D1F] text-[#F5F5F7] font-mono text-[11.5px] overflow-x-auto">
                    {opt.codePreview}
                  </pre>
                )}
              </label>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <button
            type="button"
            onClick={() => setShowFixCode((p) => !p)}
            className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[#6E6E73] hover:text-[#1D1D1F] cursor-pointer"
          >
            <Code2 className="w-4 h-4" />
            {showFixCode ? 'Hide Technical Code' : 'Show Technical Code (Optional)'}
          </button>

          <button
            onClick={() => {
              const res = applyRemediationAndVerify('F-1', selectedRemId);
              setVerifyFeedback(res);
              if (res.passed) {
                triggerConfetti('Fix Verified! F-1 Closed');
              }
            }}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#1D1D1F] hover:bg-[#3A3A3C] text-white text-[13px] font-medium cursor-pointer"
          >
            <Play className="w-3.5 h-3.5" />
            Apply Fix &amp; Re-test F-1
          </button>
        </div>

        {verifyFeedback && (
          <div
            className={`p-4 rounded-xl border flex items-start gap-2.5 ${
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
            <div className="text-[13px] text-[#1D1D1F]">{verifyFeedback.message}</div>
          </div>
        )}
      </div>

      <TaskFooter
        prevSection="c2-priority"
        prevLabel="3. Risk Board"
        nextSection="c2-servers"
        nextLabel="Next: 5. Server Status Board"
      />
    </div>
  );
};
