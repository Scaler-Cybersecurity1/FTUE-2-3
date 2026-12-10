import React, { useMemo } from 'react';
import {
  Flame,
  Clock,
  CheckCircle2,
  XCircle,
  ArrowRight,
  Play,
  Pause,
  ShieldCheck,
  Info,
} from 'lucide-react';
import { useArena } from '../context/ArenaContext';
import { runSecurityVerificationSuite } from '../engine/agentControlEngine';

export const FinalChallengeView: React.FC = () => {
  const {
    evaluation,
    controls,
    files,
    db,
    instructorSettings,
    setInstructorSettings,
    setActiveSection,
    setMode,
    markFinalChallengeComplete,
    triggerConfetti,
  } = useArena();

  const agentSuite = useMemo(
    () => runSecurityVerificationSuite(controls, files, db),
    [controls, files, db]
  );

  const f1Fixed = evaluation.verifiedFindingIds.includes('F-1');
  const f3Caught = evaluation.triageChoices['F-3']?.classification === 'false-positive';
  const serverVerified =
    evaluation.serverStatusSubmitted &&
    evaluation.serverStatusChoice.length === 1 &&
    evaluation.serverStatusChoice[0] === 'srv-1';

  const checklist = [
    {
      id: 'fc-1',
      title: 'Fix F-1 (Customer Login Lookup) & Re-test',
      why: 'Closes the real weakness where typed customer text could alter the database command.',
      passed: f1Fixed,
      actionLabel: 'Fix in Defender Lab',
      go: () => {
        setMode('defender');
        setActiveSection('c2-fix');
      },
    },
    {
      id: 'fc-2',
      title: 'Confirm F-3 is a False Alarm & Check Server Status Board',
      why: 'Proves you checked evidence before panicking and noticed installed-but-not-restarted servers.',
      passed: f3Caught && serverVerified,
      actionLabel: 'Verify in Defender Lab',
      go: () => {
        setMode('defender');
        setActiveSection('c2-servers');
      },
    },
    {
      id: 'fc-3',
      title: 'Complete CISO 24h Challenge (200 KartNest Apps)',
      why: 'Identifies public Storefront & Partner Booking (awaiting restart) out of 200 apps.',
      passed: evaluation.cisoSubmitted,
      actionLabel: 'Open CISO 24h',
      go: () => {
        setMode('defender');
        setActiveSection('ciso-challenge');
      },
    },
    {
      id: 'fc-4',
      title: 'Secure the KartNest AI Agent (Safe & Still Useful)',
      why: 'Blocks live customer deletion and hidden Release Notes instructions while still creating tickets.',
      passed: agentSuite.allPassed,
      actionLabel: 'Harden in Control Centre',
      go: () => {
        setMode('attacker');
        setActiveSection('control-centre');
      },
    },
  ];

  const allSecured = checklist.every((c) => c.passed);
  const mins = String(Math.floor(instructorSettings.challengeTimerSeconds / 60)).padStart(2, '0');
  const secs = String(instructorSettings.challengeTimerSeconds % 60).padStart(2, '0');

  return (
    <div className="space-y-5 max-w-5xl mx-auto">
      <div className="apple-card rounded-2xl p-6 bg-gradient-to-br from-white to-[#F7F6FF]">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#5E5CE6]/10 text-[#5E5CE6] text-[11px] font-semibold">
              <Flame className="w-3.5 h-3.5" />
              Capstone · Enterprise Solution (Final)
            </div>
            <h1 className="text-[22px] font-semibold tracking-[-0.02em] text-[#1D1D1F]">
              Combined KartNest Simulation: Secure Apps &amp; Contain Agent Blast Radius
            </h1>
            <p className="text-[13px] text-[#3A3A3C] leading-relaxed">
              This final scorecard brings together everything from Class 2 (Defender) and Class 3 (Attacker). Use the quick links below to jump to any remaining objective.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="px-4 py-2.5 rounded-xl bg-[#1D1D1F] text-white font-mono text-[18px] font-semibold flex items-center gap-2 tabular-nums">
              <Clock className="w-4 h-4 text-[#FF9500]" />
              <span>
                {mins}:{secs}
              </span>
            </div>
            <button
              onClick={() =>
                setInstructorSettings((p) => ({ ...p, timerRunning: !p.timerRunning }))
              }
              className="p-2.5 rounded-xl border border-black/[0.1] bg-white hover:bg-black/[0.04] cursor-pointer"
              title={instructorSettings.timerRunning ? 'Pause Timer' : 'Start Timer'}
            >
              {instructorSettings.timerRunning ? (
                <Pause className="w-4 h-4 text-[#1D1D1F]" />
              ) : (
                <Play className="w-4 h-4 text-[#1D1D1F]" />
              )}
            </button>
          </div>
        </div>
      </div>

      {!allSecured && (
        <div className="px-4 py-3 rounded-xl bg-[#0071E3]/[0.06] border border-[#0071E3]/15 flex items-start gap-3">
          <Info className="w-4 h-4 text-[#0071E3] shrink-0 mt-0.5" />
          <p className="text-[12.5px] text-[#1D1D1F] leading-relaxed">
            <strong>New here?</strong> Each item below walks through one step from the Defender and Attacker labs—click any blue button on the right to jump straight to that step.
          </p>
        </div>
      )}

      <div className="apple-card rounded-2xl p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-[15px] font-semibold text-[#1D1D1F]">
            Enterprise Containment &amp; Verification Objectives
          </h2>
          <span className="text-[12px] text-[#6E6E73] tabular-nums">
            {checklist.filter((c) => c.passed).length} / {checklist.length} verified
          </span>
        </div>

        <div className="space-y-2.5">
          {checklist.map((item) => (
            <div
              key={item.id}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl border border-black/[0.07] bg-[#FBFBFD]"
            >
              <div className="flex items-start gap-3">
                {item.passed ? (
                  <CheckCircle2 className="w-5 h-5 text-[#34C759] shrink-0 mt-0.5" />
                ) : (
                  <XCircle className="w-5 h-5 text-[#FF3B30] shrink-0 mt-0.5" />
                )}
                <div>
                  <div className="text-[13.5px] font-medium text-[#1D1D1F]">{item.title}</div>
                  <div className="text-[12px] text-[#6E6E73] mt-0.5">{item.why}</div>
                </div>
              </div>
              {!item.passed && (
                <button
                  onClick={item.go}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0071E3] text-white text-[12px] font-medium cursor-pointer shrink-0"
                >
                  {item.actionLabel}
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          ))}
        </div>

        <div className="pt-3 flex items-center justify-between border-t border-black/[0.06]">
          <div className="text-[12.5px] text-[#6E6E73]">
            {allSecured
              ? 'All Class 2 and Class 3 KartNest objectives verified!'
              : 'Complete all four objectives across Defender & Attacker tracks to certify containment.'}
          </div>
          <button
            disabled={!allSecured}
            onClick={() => {
              markFinalChallengeComplete(200);
              triggerConfetti('Enterprise Simulation Certified!');
            }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#34C759] hover:bg-[#28B34C] disabled:bg-black/[0.08] disabled:text-[#86868B] text-white text-[13px] font-semibold cursor-pointer disabled:cursor-not-allowed"
          >
            <ShieldCheck className="w-4 h-4" />
            {evaluation.finalChallengeCompleted
              ? 'Simulation Certified (+200 pts)'
              : 'Certify Enterprise Containment'}
          </button>
        </div>
      </div>
    </div>
  );
};
