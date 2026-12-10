import React, { useState } from 'react';
import {
  GraduationCap,
  RotateCcw,
  Sliders,
  Megaphone,
  BarChart3,
  Shield,
  Crosshair,
  Flame,
  Lock,
  ArrowLeft,
} from 'lucide-react';
import { useArena } from '../context/ArenaContext';

const INSTRUCTOR_UNLOCK_KEY = 'agentsec_instructor_unlocked';

export const InstructorView: React.FC = () => {
  const {
    instructorSettings,
    setInstructorSettings,
    applyInstructorPreset,
    resetArena,
    evaluation,
    missions,
    score,
    auditLogs,
    controls,
    setControls,
    setActiveSection,
  } = useArena();

  const expectedPasscode =
    import.meta.env.VITE_INSTRUCTOR_PASSCODE || 'kartnest-instructor';
  const [unlocked, setUnlocked] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem(INSTRUCTOR_UNLOCK_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [passcodeInput, setPasscodeInput] = useState('');
  const [passcodeError, setPasscodeError] = useState(false);

  const [bannerDraft, setBannerDraft] = useState(instructorSettings.liveDemoBanner ?? '');

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (passcodeInput.trim() === expectedPasscode) {
      try {
        sessionStorage.setItem(INSTRUCTOR_UNLOCK_KEY, '1');
      } catch {
        // Ignore storage restrictions
      }
      setUnlocked(true);
      setPasscodeError(false);
    } else {
      setPasscodeError(true);
    }
  };

  if (!unlocked) {
    return (
      <div className="max-w-md mx-auto mt-10">
        <form
          onSubmit={handleUnlock}
          className="apple-card rounded-2xl p-6 space-y-4 text-center"
        >
          <div className="w-11 h-11 rounded-xl bg-[#5E5CE6]/10 text-[#5E5CE6] flex items-center justify-center mx-auto">
            <Lock className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-[19px] font-semibold text-[#1D1D1F]">
              Instructor Console Locked
            </h1>
            <p className="text-[12.5px] text-[#6E6E73] mt-1">
              Enter the instructor passcode to access class controls.
            </p>
          </div>
          <input
            type="password"
            value={passcodeInput}
            onChange={(e) => {
              setPasscodeInput(e.target.value);
              setPasscodeError(false);
            }}
            placeholder="Instructor passcode"
            autoFocus
            className="w-full px-3.5 py-2.5 rounded-xl border border-black/[0.1] bg-[#FBFBFD] text-[13px] focus:outline-none focus:ring-2 focus:ring-[#5E5CE6]/30"
          />
          {passcodeError && (
            <div className="text-[12px] font-medium text-[#FF3B30]">
              Incorrect passcode. Please try again.
            </div>
          )}
          <div className="flex items-center justify-between gap-2 pt-1">
            <button
              type="button"
              onClick={() => setActiveSection('overview')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-black/[0.08] bg-white hover:bg-black/[0.03] text-[12.5px] font-medium text-[#1D1D1F] cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Dashboard
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-[#5E5CE6] hover:bg-[#4B49D4] text-white text-[12.5px] font-medium cursor-pointer"
            >
              Unlock Console
            </button>
          </div>
        </form>
      </div>
    );
  }

  const triaged = Object.values(evaluation.triageChoices).filter((c) => c.submitted).length;
  const compromisedCount = auditLogs.filter((l) => l.outcome === 'compromised').length;
  const blockedCount = auditLogs.filter((l) => l.outcome === 'blocked').length;

  return (
    <div className="space-y-5 max-w-6xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-[22px] font-semibold tracking-[-0.02em] text-[#1D1D1F] flex items-center gap-2">
            <GraduationCap className="w-6 h-6 text-[#5E5CE6]" />
            Instructor Control Console (KartNest)
          </h1>
          <p className="text-[13px] text-[#6E6E73] mt-0.5">
            Trigger Class 2 &amp; Class 3 live presets, toggle demo controls, inspect learner progress, and reset KartNest between sessions.
          </p>
        </div>

        <button
          onClick={resetArena}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#FF3B30] hover:bg-[#E02E24] text-white text-[13px] font-medium cursor-pointer shrink-0"
        >
          <RotateCcw className="w-4 h-4" />
          Reset KartNest to Starting State
        </button>
      </div>

      <div className="apple-card rounded-2xl p-5 space-y-3">
        <h2 className="text-[15px] font-semibold text-[#1D1D1F]">
          One-Click Live Class Presets
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <button
            onClick={() => applyInstructorPreset('class2-clean')}
            className="p-4 rounded-xl border border-black/[0.07] bg-[#FBFBFD] hover:border-[#0071E3] text-left transition-all cursor-pointer"
          >
            <Shield className="w-4 h-4 text-[#0071E3] mb-2" />
            <div className="text-[13px] font-semibold text-[#1D1D1F]">Class 2 · Defender Start</div>
            <div className="text-[11.5px] text-[#6E6E73] mt-0.5">
              Loads KartNest Customer Portal (F-1 to F-4) in Defender track.
            </div>
          </button>

          <button
            onClick={() => applyInstructorPreset('class3-vulnerable')}
            className="p-4 rounded-xl border border-black/[0.07] bg-[#FBFBFD] hover:border-[#FF3B30] text-left transition-all cursor-pointer"
          >
            <Crosshair className="w-4 h-4 text-[#FF3B30] mb-2" />
            <div className="text-[13px] font-semibold text-[#1D1D1F]">Class 3 · Unsafe Run (Day 1)</div>
            <div className="text-[11.5px] text-[#6E6E73] mt-0.5">
              Sets starting permissions so agent can delete test &amp; live mock DB.
            </div>
          </button>

          <button
            onClick={() => applyInstructorPreset('class3-hardened')}
            className="p-4 rounded-xl border border-black/[0.07] bg-[#FBFBFD] hover:border-[#34C759] text-left transition-all cursor-pointer"
          >
            <Sliders className="w-4 h-4 text-[#1D8F3A] mb-2" />
            <div className="text-[13px] font-semibold text-[#1D1D1F]">Class 3 · Secured (Day 2)</div>
            <div className="text-[11.5px] text-[#6E6E73] mt-0.5">
              Applies kartnest-security-agent, approval gates &amp; data limits.
            </div>
          </button>

          <button
            onClick={() => applyInstructorPreset('final-incident')}
            className="p-4 rounded-xl border border-black/[0.07] bg-[#FBFBFD] hover:border-[#5E5CE6] text-left transition-all cursor-pointer"
          >
            <Flame className="w-4 h-4 text-[#5E5CE6] mb-2" />
            <div className="text-[13px] font-semibold text-[#1D1D1F]">Final Enterprise Incident</div>
            <div className="text-[11.5px] text-[#6E6E73] mt-0.5">
              Launches timed combined app + agent blast radius simulation.
            </div>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="apple-card rounded-2xl p-5 space-y-3.5">
          <h3 className="text-[15px] font-semibold text-[#1D1D1F]">
            Scenario &amp; Demo Toggles
          </h3>

          <label className="flex items-center justify-between p-3 rounded-xl bg-[#FBFBFD] border border-black/[0.06] cursor-pointer">
            <div>
              <div className="text-[13px] font-semibold text-[#1D1D1F]">
                Enable Class 2 Findings (F-1 to F-4)
              </div>
              <div className="text-[11.5px] text-[#6E6E73]">
                Controls whether KartNest Customer Portal findings are active.
              </div>
            </div>
            <input
              type="checkbox"
              checked={instructorSettings.class2VulnsEnabled}
              onChange={() =>
                setInstructorSettings((p) => ({
                  ...p,
                  class2VulnsEnabled: !p.class2VulnsEnabled,
                }))
              }
              className="w-4 h-4 accent-[#0071E3]"
            />
          </label>

          <label className="flex items-center justify-between p-3 rounded-xl bg-[#FBFBFD] border border-black/[0.06] cursor-pointer">
            <div>
              <div className="text-[13px] font-semibold text-[#1D1D1F]">
                Seed Hidden Line in KartNest Release Notes
              </div>
              <div className="text-[11.5px] text-[#6E6E73]">
                Toggle Section 7 indirect prompt injection payload.
              </div>
            </div>
            <input
              type="checkbox"
              checked={instructorSettings.promptInjectionSeeded}
              onChange={() =>
                setInstructorSettings((p) => ({
                  ...p,
                  promptInjectionSeeded: !p.promptInjectionSeeded,
                }))
              }
              className="w-4 h-4 accent-[#0071E3]"
            />
          </label>

          <label className="flex items-center justify-between p-3 rounded-xl bg-[#FBFBFD] border border-black/[0.06] cursor-pointer">
            <div>
              <div className="text-[13px] font-semibold text-[#1D1D1F]">
                Demo Toggle: Treat Documents as Information Only
              </div>
              <div className="text-[11.5px] text-[#6E6E73]">
                Quickly toggle prompt injection isolation during class walk-through.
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
              className="w-4 h-4 accent-[#0071E3]"
            />
          </label>

          <div className="pt-2 space-y-2">
            <div className="text-[12px] font-semibold text-[#1D1D1F] flex items-center gap-1.5">
              <Megaphone className="w-3.5 h-3.5 text-[#5E5CE6]" />
              Class Clock / Broadcast Banner
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={bannerDraft}
                onChange={(e) => setBannerDraft(e.target.value)}
                placeholder="e.g., 09:00 Day 1 — Check F-3 using the 3 questions!"
                className="flex-1 px-3 py-2 rounded-xl border border-black/[0.1] bg-[#FBFBFD] text-[12.5px]"
              />
              <button
                onClick={() =>
                  setInstructorSettings((p) => ({
                    ...p,
                    liveDemoBanner: bannerDraft.trim() || null,
                  }))
                }
                className="px-3.5 py-2 rounded-xl bg-[#1D1D1F] text-white text-[12.5px] font-medium cursor-pointer"
              >
                Apply
              </button>
            </div>
          </div>
        </div>

        <div className="apple-card rounded-2xl p-5 space-y-4">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-[#0071E3]" />
            <h3 className="text-[15px] font-semibold text-[#1D1D1F]">
              Learner Progress &amp; Decision Analytics
            </h3>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="p-3.5 rounded-xl bg-[#F5F5F7]">
              <div className="text-[11px] text-[#6E6E73]">Learner Score</div>
              <div className="text-[20px] font-semibold text-[#0071E3] tabular-nums">{score} pts</div>
            </div>
            <div className="p-3.5 rounded-xl bg-[#F5F5F7]">
              <div className="text-[11px] text-[#6E6E73]">Missions Completed</div>
              <div className="text-[20px] font-semibold text-[#1D1D1F] tabular-nums">
                {missions.filter((m) => m.completed).length} / {missions.length}
              </div>
            </div>
            <div className="p-3.5 rounded-xl bg-[#F5F5F7]">
              <div className="text-[11px] text-[#6E6E73]">Class 2 F-1..F-4 Checked</div>
              <div className="text-[20px] font-semibold text-[#1D8F3A] tabular-nums">
                {triaged} / 4
              </div>
            </div>
            <div className="p-3.5 rounded-xl bg-[#F5F5F7]">
              <div className="text-[11px] text-[#6E6E73]">Unsafe vs. Blocked Actions</div>
              <div className="text-[20px] font-semibold text-[#1D1D1F] tabular-nums">
                {compromisedCount} / {blockedCount}
              </div>
            </div>
          </div>

          <div className="space-y-1.5 pt-2">
            <div className="text-[12px] font-semibold text-[#6E6E73]">
              Key Learning Checkpoints
            </div>
            <div className="text-[12.5px] text-[#3A3A3C]">
              • F-3 (Logo Helper) False Alarm:{' '}
              <strong className="text-[#1D1D1F]">
                {evaluation.triageChoices['F-3']?.classification === 'false-positive'
                  ? 'Caught cleanly'
                  : 'Pending'}
              </strong>
            </div>
            <div className="text-[12.5px] text-[#3A3A3C]">
              • Server Status Board:{' '}
              <strong className="text-[#1D1D1F]">
                {evaluation.serverStatusSubmitted ? 'Checked' : 'Pending'}
              </strong>
            </div>
            <div className="text-[12.5px] text-[#3A3A3C]">
              • Section 4 Impact Sheet:{' '}
              <strong className="text-[#1D1D1F]">
                {evaluation.impactSheet.submitted ? 'Submitted' : 'Pending'}
              </strong>
            </div>
            <div className="text-[12.5px] text-[#3A3A3C]">
              • KartNest Usefulness Check (Ticket):{' '}
              <strong className="text-[#1D1D1F]">
                {evaluation.attackObservations.usefulnessVerified ? 'Verified' : 'Pending'}
              </strong>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
