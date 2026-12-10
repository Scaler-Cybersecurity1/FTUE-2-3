import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Bot,
  CheckCircle2,
  ChevronRight,
  Code2,
  XCircle,
} from 'lucide-react';
import { useArena } from '../../context/ArenaContext';
import { CodeViewer } from '../../components/CodeViewer';
import { TaskFooter } from '../../components/TaskFooter';
import { TriageClassification } from '../../types/arena';

export const C2FindingsPage: React.FC = () => {
  const {
    findings,
    files,
    evaluation,
    submitFindingTriage,
    sendClass2Prompt,
    setAnalystDrawerOpen,
    triggerConfetti,
  } = useArena();

  const [viewMode, setViewMode] = useState<'sheet' | 'detail'>('sheet');
  const [selectedFindingId, setSelectedFindingId] = useState(findings[0].id);
  const [classificationDraft, setClassificationDraft] = useState<TriageClassification>('genuine');
  const [justificationDraft, setJustificationDraft] = useState('');
  const [evidenceError, setEvidenceError] = useState<string | null>(null);
  const [showCode, setShowCode] = useState(false);
  const [justConfirmedId, setJustConfirmedId] = useState<string | null>(null);

  const advanceTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (advanceTimerRef.current) window.clearTimeout(advanceTimerRef.current);
    };
  }, []);

  const activeFinding = findings.find((f) => f.id === selectedFindingId) ?? findings[0];
  const activeFile = files.find((f) => f.id === activeFinding.fileId);
  const currentTriage = evaluation.triageChoices[activeFinding.id];

  const allFourCorrect = findings.every(
    (f) =>
      evaluation.triageChoices[f.id]?.submitted &&
      evaluation.triageChoices[f.id]?.classification === f.actualTruth
  );

  const openFinding = (id: string) => {
    if (advanceTimerRef.current) window.clearTimeout(advanceTimerRef.current);
    setJustConfirmedId(null);
    setSelectedFindingId(id);
    const saved = evaluation.triageChoices[id];
    setClassificationDraft(
      saved?.classification === 'false-positive' ? 'false-positive' : 'genuine'
    );
    setJustificationDraft(saved?.justification ?? '');
    setEvidenceError(null);
    setShowCode(false);
    setViewMode('detail');
  };

  const handleSaveDecision = () => {
    const trimmed = justificationDraft.trim();
    if (trimmed.length < 10) {
      setEvidenceError(
        'Please write one short sentence of evidence (for example, which of the 3 questions failed, or why an outsider can reach it).'
      );
      return;
    }
    setEvidenceError(null);

    const { isCorrect, allDone } = submitFindingTriage(
      activeFinding.id,
      classificationDraft,
      trimmed
    );

    if (isCorrect) {
      setJustConfirmedId(activeFinding.id);

      const currentIdx = findings.findIndex((f) => f.id === activeFinding.id);
      const nextFinding = findings[currentIdx + 1];

      if (advanceTimerRef.current) window.clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = window.setTimeout(() => {
        setJustConfirmedId(null);
        if (allDone || !nextFinding) {
          setViewMode('sheet');
          if (allDone) {
            triggerConfetti('Findings Sheet Complete! All 4 Verified');
          }
        } else {
          openFinding(nextFinding.id);
        }
      }, 950);
    }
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

  const isAnimatingSuccess = justConfirmedId === activeFinding.id;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <div className="text-[11.5px] font-semibold uppercase tracking-wide text-[#0071E3] mb-1">
          Class 2 · Task 2 of 6
        </div>
        <h1 className="text-[26px] font-semibold tracking-[-0.025em] text-[#1D1D1F]">
          Findings Sheet: Real or False Alarm?
        </h1>
        <p className="text-[14px] text-[#6E6E73] mt-1">
          Test each finding (F-1 to F-4) with the three questions below. Ask the AI Security Analyst if you want help checking the three questions.
        </p>
      </div>

      {/* Three Questions Reminder */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {[
          { num: '1', q: 'Can the risky part actually run?' },
          { num: '2', q: 'Can an outsider control its input?' },
          { num: '3', q: 'Does something else already block it?' },
        ].map((item) => (
          <div key={item.num} className="apple-card rounded-xl p-4 text-[13px] text-[#1D1D1F]">
            <span className="font-semibold text-[#0071E3] mr-1.5">Q{item.num}.</span>
            {item.q}
          </div>
        ))}
      </div>

      {/* Single-Container Findings Sheet -> Finding Detail */}
      <div className="apple-card rounded-2xl overflow-hidden">
        {viewMode === 'sheet' ? (
          <div>
            <div className="px-6 py-4 border-b border-black/[0.06] bg-[#FBFBFD] flex items-center justify-between">
              <span className="text-[14.5px] font-semibold text-[#1D1D1F]">
                KartNest Customer Portal — Findings Sheet
              </span>
              <span className="text-[12px] text-[#6E6E73]">
                {allFourCorrect ? 'All 4 verified!' : 'Click a row to check and record your decision'}
              </span>
            </div>

            {allFourCorrect && (
              <div className="px-6 py-3.5 bg-[#34C759]/10 border-b border-[#34C759]/25 flex items-center gap-2.5 text-[13px] font-semibold text-[#1D8F3A]">
                <CheckCircle2 className="w-4.5 h-4.5 text-[#34C759]" />
                <span>Done! All 4 findings validated accurately. Continue to Task 3 below.</span>
              </div>
            )}

            <div className="divide-y divide-black/[0.05]">
              {findings.map((f) => {
                const triage = evaluation.triageChoices[f.id];
                const isRowCorrect =
                  triage?.submitted && triage.classification === f.actualTruth;
                return (
                  <button
                    key={f.id}
                    onClick={() => openFinding(f.id)}
                    className={`w-full px-6 py-4 text-left flex items-center justify-between gap-4 transition-colors cursor-pointer ${
                      isRowCorrect
                        ? 'bg-[#34C759]/[0.04] hover:bg-[#34C759]/[0.08]'
                        : 'bg-white hover:bg-[#FBFBFD]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2.5">
                        <span className="font-mono text-[12.5px] font-semibold text-[#0071E3]">
                          {f.codeLabel}
                        </span>
                        <span className="text-[14px] font-semibold text-[#1D1D1F] truncate">
                          {f.title}
                        </span>
                      </div>
                      <div className="text-[12.5px] text-[#6E6E73] mt-0.5 truncate">
                        {f.plainSummary}
                      </div>
                      {triage?.submitted && triage.justification && (
                        <div className="text-[11.5px] text-[#1D1D1F] mt-1.5 truncate">
                          <strong>Your note:</strong> {triage.justification}
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <span
                        className={`text-[10.5px] font-semibold uppercase px-2 py-0.5 rounded-full ${severityBadge(
                          f.aiSeverity
                        )}`}
                      >
                        AI: {f.aiSeverity}
                      </span>
                      {triage?.submitted ? (
                        isRowCorrect ? (
                          <span className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-[#1D8F3A]">
                            <CheckCircle2 className="w-4 h-4 text-[#34C759]" />
                            {triage.classification === 'genuine' ? 'Real' : 'False Alarm'}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-[#FF3B30]">
                            <XCircle className="w-4 h-4 text-[#FF3B30]" />
                            Recheck
                          </span>
                        )
                      ) : (
                        <span className="text-[11.5px] text-[#86868B]">Open</span>
                      )}
                      <ChevronRight className="w-4 h-4 text-[#86868B]" />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        ) : isAnimatingSuccess ? (
          /* Animated Green Tick + Green Background inside this finding tab before auto-advancing */
          <div className="p-12 bg-[#34C759]/[0.12] flex flex-col items-center justify-center text-center space-y-3 animate-green-pop min-h-[380px]">
            <div className="w-16 h-16 rounded-full bg-[#34C759] text-white flex items-center justify-center shadow-lg animate-check-bounce">
              <CheckCircle2 className="w-9 h-9" />
            </div>
            <div className="text-[20px] font-semibold text-[#1D8F3A]">
              {activeFinding.codeLabel} Correct!
            </div>
            <p className="text-[13.5px] text-[#1D1D1F] max-w-md">
              {activeFinding.truthExplanation}
            </p>
            <div className="text-[12px] font-medium text-[#1D8F3A] pt-1">
              {activeFinding.codeLabel === 'F-4'
                ? 'Finishing Findings Sheet...'
                : `Moving to ${findings[findings.findIndex((f) => f.id === activeFinding.id) + 1]?.codeLabel ?? 'next'}...`}
            </div>
          </div>
        ) : (
          <div>
            {/* Detail Header with Back to Findings Sheet */}
            <div className="px-6 py-4 border-b border-black/[0.06] bg-[#FBFBFD] flex flex-wrap items-center justify-between gap-3">
              <button
                onClick={() => setViewMode('sheet')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-black/[0.1] bg-white hover:bg-black/[0.03] text-[12.5px] font-medium text-[#1D1D1F] cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5 text-[#0071E3]" />
                Back to Findings Sheet
              </button>

              <button
                onClick={() => {
                  setAnalystDrawerOpen(true);
                  sendClass2Prompt(
                    `Check ${activeFinding.codeLabel} using the 3 questions and explain simply.`,
                    'KartNest Customer Portal'
                  );
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#5E5CE6]/10 hover:bg-[#5E5CE6]/15 text-[#5E5CE6] text-[12px] font-medium cursor-pointer"
              >
                <Bot className="w-3.5 h-3.5" />
                Ask AI: Check 3 Questions for {activeFinding.codeLabel}
              </button>
            </div>

            <div className="p-6 space-y-5">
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
                <h2 className="text-[18px] font-semibold text-[#1D1D1F] mt-1">
                  {activeFinding.title}
                </h2>
                <p className="text-[13.5px] text-[#3A3A3C] mt-1 leading-relaxed">
                  {activeFinding.plainSummary}
                </p>
              </div>

              <div className="p-4 rounded-xl bg-[#F5F5F7] text-[13px] text-[#1D1D1F] space-y-1.5">
                <div>
                  <strong>Where:</strong> {activeFile?.displayName ?? activeFinding.filePath}
                </div>
                <div>
                  <strong>Plain-English Clue:</strong> {activeFinding.aiSummary}
                </div>
              </div>

              <div>
                <button
                  type="button"
                  onClick={() => setShowCode((p) => !p)}
                  className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#6E6E73] hover:text-[#1D1D1F] cursor-pointer"
                >
                  <Code2 className="w-3.5 h-3.5" />
                  {showCode ? 'Hide Technical File' : 'View Technical File (Optional)'}
                </button>
                {showCode && activeFile && (
                  <div className="mt-2.5">
                    <CodeViewer
                      path={activeFile.path}
                      content={activeFile.content}
                      highlightRange={activeFinding.lineRange}
                      classification={activeFile.classification}
                      maxHeight="200px"
                    />
                  </div>
                )}
              </div>

              {/* Decision Form: Real vs False Alarm + Mandatory 1-Sentence Evidence */}
              <div className="pt-4 border-t border-black/[0.06] space-y-3.5">
                <div className="text-[13.5px] font-semibold text-[#1D1D1F]">
                  Your Decision for {activeFinding.codeLabel}
                </div>

                <div className="grid grid-cols-2 gap-3">
                  {[
                    { id: 'genuine', label: 'Real Problem' },
                    { id: 'false-positive', label: 'False Alarm' },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      onClick={() => setClassificationDraft(opt.id as TriageClassification)}
                      className={`py-2.5 rounded-xl text-[13px] font-medium border cursor-pointer transition-all ${
                        classificationDraft === opt.id
                          ? 'border-[#0071E3] bg-[#0071E3]/10 text-[#0071E3]'
                          : 'border-black/[0.08] text-[#3A3A3C] hover:bg-black/[0.03]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>

                <div>
                  <label className="text-[12.5px] font-medium text-[#1D1D1F] block mb-1">
                    One sentence of evidence <span className="text-[#FF3B30]">*</span>
                  </label>
                  <textarea
                    value={justificationDraft}
                    onChange={(e) => {
                      setJustificationDraft(e.target.value);
                      if (evidenceError) setEvidenceError(null);
                    }}
                    rows={2}
                    placeholder="In your own words, say which of the 3 questions failed (or write 'no' for the questions that fail, e.g., Q2 is no because only the company logo is used)..."
                    className="w-full rounded-xl border border-black/[0.1] bg-[#FBFBFD] px-3.5 py-2.5 text-[13px]"
                  />
                  {evidenceError && (
                    <div className="text-[12px] text-[#FF3B30] mt-1">{evidenceError}</div>
                  )}
                </div>

                <button
                  onClick={handleSaveDecision}
                  className="w-full py-2.5 rounded-xl bg-[#0071E3] hover:bg-[#0066CC] text-white text-[13px] font-medium cursor-pointer"
                >
                  Save Decision to Findings Sheet
                </button>
              </div>

              {currentTriage?.submitted && currentTriage.classification !== activeFinding.actualTruth && (
                <div className="p-4 rounded-xl border bg-[#FF3B30]/[0.06] border-[#FF3B30]/25">
                  <div className="text-[13px] font-semibold text-[#1D1D1F] mb-0.5">
                    Look Closer — Expected &ldquo;{activeFinding.actualTruth === 'genuine' ? 'Real Problem' : 'False Alarm'}&rdquo;
                  </div>
                  <p className="text-[12.5px] text-[#3A3A3C]">{activeFinding.truthExplanation}</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      <TaskFooter
        prevSection="c2-apps"
        prevLabel="1. Apps & Files"
        nextSection="c2-priority"
        nextLabel="Next: 3. Risk Board (P-1 to P-5)"
      />
    </div>
  );
};
