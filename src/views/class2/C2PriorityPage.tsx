import React, { useState } from 'react';
import { ArrowDown, ArrowUp, Bot, CheckCircle2, AlertTriangle } from 'lucide-react';
import { useArena } from '../../context/ArenaContext';
import { PRIORITY_BOARD_PROBLEMS } from '../../data/nexusEnterprise';
import { TaskFooter } from '../../components/TaskFooter';

export const C2PriorityPage: React.FC = () => {
  const {
    evaluation,
    submitPriorityOrder,
    sendClass2Prompt,
    setAnalystDrawerOpen,
    triggerConfetti,
  } = useArena();

  const [priorityOrder, setPriorityOrder] = useState<string[]>(evaluation.prioritizedIds);
  const [showAiRanking, setShowAiRanking] = useState(false);
  const [lastResult, setLastResult] = useState<{ exactMatches: number; passed: boolean } | null>(
    null
  );

  const movePriority = (idx: number, dir: -1 | 1) => {
    const next = [...priorityOrder];
    const swapIdx = idx + dir;
    if (swapIdx < 0 || swapIdx >= next.length) return;
    [next[idx], next[swapIdx]] = [next[swapIdx], next[idx]];
    setPriorityOrder(next);
    setLastResult(null);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="text-[11.5px] font-semibold uppercase tracking-wide text-[#0071E3] mb-1">
            Class 2 · Task 3 of 6
          </div>
          <h1 className="text-[26px] font-semibold tracking-[-0.025em] text-[#1D1D1F]">
            Risk Board: Urgent or Can Wait?
          </h1>
          <p className="text-[14px] text-[#6E6E73] mt-1">
            Rank P-1 to P-5 by real risk: Does it apply? Can outsiders reach it? How bad if it goes wrong?
          </p>
        </div>

        <button
          onClick={() => {
            setShowAiRanking(true);
            setAnalystDrawerOpen(true);
            sendClass2Prompt('Rank P-1 to P-5 and justify each position.', 'KartNest Customer Portal');
          }}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#5E5CE6]/30 bg-[#5E5CE6]/[0.06] text-[#5E5CE6] text-[12.5px] font-medium cursor-pointer"
        >
          <Bot className="w-4 h-4" />
          Ask AI to Rank &amp; Compare
        </button>
      </div>

      <div className="apple-card rounded-2xl p-6 space-y-3">
        {priorityOrder.map((id, idx) => {
          const item = PRIORITY_BOARD_PROBLEMS.find((p) => p.id === id);
          if (!item) return null;
          return (
            <div
              key={item.id}
              className="flex items-center justify-between gap-4 p-4 rounded-xl border border-black/[0.07] bg-[#FBFBFD]"
            >
              <div className="flex items-start gap-3.5">
                <span className="w-7 h-7 rounded-full bg-[#1D1D1F] text-white text-[12px] font-semibold flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                  #{idx + 1}
                </span>
                <div>
                  <div className="text-[14px] font-semibold text-[#1D1D1F]">
                    <span className="font-mono text-[#0071E3] mr-2">{item.id}</span>
                    {item.label}
                  </div>
                  <div className="text-[12px] text-[#6E6E73] mt-0.5">
                    App: <strong>{item.application}</strong> ·{' '}
                    {item.deployed ? 'Active' : 'Never switched on'} ·{' '}
                    {item.fixAvailable ? 'Fix already released' : 'Needs fix/review'}
                  </div>
                  {showAiRanking && (
                    <div className="text-[12px] text-[#5E5CE6] font-medium mt-1">
                      AI Proposed Rank: #{item.aiSuggestedRank}
                    </div>
                  )}
                  {evaluation.prioritySubmitted && (
                    <div className="text-[12px] text-[#1D8F3A] font-medium mt-1">
                      {item.rationale}
                    </div>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  onClick={() => movePriority(idx, -1)}
                  disabled={idx === 0}
                  className="p-2 rounded-lg border border-black/[0.08] bg-white hover:bg-black/[0.03] disabled:opacity-35 cursor-pointer"
                  title="Move up"
                >
                  <ArrowUp className="w-4 h-4" />
                </button>
                <button
                  onClick={() => movePriority(idx, 1)}
                  disabled={idx === priorityOrder.length - 1}
                  className="p-2 rounded-lg border border-black/[0.08] bg-white hover:bg-black/[0.03] disabled:opacity-35 cursor-pointer"
                  title="Move down"
                >
                  <ArrowDown className="w-4 h-4" />
                </button>
              </div>
            </div>
          );
        })}

        {lastResult && (() => {
          const followedAiTrap =
            !lastResult.passed &&
            (priorityOrder[0] === 'P-3' ||
              priorityOrder.indexOf('P-3') < priorityOrder.indexOf('P-1'));
          return (
            <div
              className={`p-4 rounded-xl border flex items-start gap-2.5 text-[13px] ${
                lastResult.passed
                  ? 'bg-[#34C759]/[0.08] border-[#34C759]/30 text-[#1D1D1F]'
                  : followedAiTrap
                  ? 'bg-[#FF3B30]/[0.07] border-[#FF3B30]/30 text-[#1D1D1F]'
                  : 'bg-[#FF9500]/[0.08] border-[#FF9500]/30 text-[#1D1D1F]'
              }`}
            >
              {lastResult.passed ? (
                <CheckCircle2 className="w-5 h-5 text-[#34C759] shrink-0 mt-0.5" />
              ) : (
                <AlertTriangle
                  className={`w-5 h-5 shrink-0 mt-0.5 ${
                    followedAiTrap ? 'text-[#FF3B30]' : 'text-[#C96B00]'
                  }`}
                />
              )}
              <div className="space-y-1">
                {lastResult.passed ? (
                  <span>
                    <strong>Risk Board Complete!</strong> You put public critical risk first (P-1), quick-win/internal risks next (P-5, P-2), and closed the false alarm (P-3) and inactive app (P-4) at the bottom.
                  </span>
                ) : followedAiTrap ? (
                  <>
                    <div>
                      <strong className="text-[#C9231B]">
                        Careful — AI can hallucinate or get fooled by scary labels!
                      </strong>{' '}
                      You followed the AI&apos;s wrong ranking, which put <strong>P-3</strong> ahead of <strong>P-1</strong> just because P-3 says &ldquo;Critical&rdquo;—even though outsiders cannot reach it.
                    </div>
                    <div className="text-[12.5px] text-[#3A3A3C]">
                      <strong>Real Risk Order:</strong> <strong>#1 P-1</strong> (public critical) → <strong>#2 P-5</strong> (fix ready) → <strong>#3 P-2</strong> (internal medium) → <strong>#4 P-3</strong> (false alarm) &amp; <strong>#5 P-4</strong> (never switched on). Reorder and click Submit again.
                    </div>
                  </>
                ) : (
                  <>
                    <div>
                      <strong>Not quite right yet ({lastResult.exactMatches}/5 matched):</strong>{' '}
                      Check the 3 risk questions (Does it apply? Can outsiders reach it? How bad if it goes wrong?).
                    </div>
                    <div className="text-[12.5px] text-[#3A3A3C]">
                      <strong>Real Risk Order:</strong> <strong>#1 P-1</strong> (public critical) → <strong>#2 P-5</strong> (fix ready) → <strong>#3 P-2</strong> (internal) → <strong>#4 P-3</strong> (false alarm) &amp; <strong>#5 P-4</strong> (never switched on).
                    </div>
                  </>
                )}
              </div>
            </div>
          );
        })()}

        <div className="pt-3 flex justify-end">
          <button
            onClick={() => {
              const res = submitPriorityOrder(priorityOrder);
              setLastResult(res);
              if (res.passed) {
                triggerConfetti('Risk Board Complete!');
              }
            }}
            className="px-5 py-2.5 rounded-xl bg-[#0071E3] hover:bg-[#0066CC] text-white text-[13px] font-medium cursor-pointer"
          >
            Submit My Order
          </button>
        </div>
      </div>

      <TaskFooter
        prevSection="c2-findings"
        prevLabel="2. Findings Sheet"
        nextSection="c2-fix"
        nextLabel="Next: 4. Fix It & Prove It"
      />
    </div>
  );
};
