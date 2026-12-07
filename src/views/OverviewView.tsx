import React from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Circle,
  Shield,
  Crosshair,
  Flame,
  GraduationCap,
  Sparkles,
} from 'lucide-react';
import { useArena } from '../context/ArenaContext';

interface OverviewViewProps {
  onRequestFinalChallenge: () => void;
}

export const OverviewView: React.FC<OverviewViewProps> = ({ onRequestFinalChallenge }) => {
  const {
    missions,
    score,
    scoreEvents,
    setActiveSection,
    setMode,
    controls,
    evaluation,
  } = useArena();

  const completed = missions.filter((m) => m.completed).length;
  const class2Missions = missions.filter((m) => m.track === 'class2');
  const class3Missions = missions.filter((m) => m.track === 'class3');
  const defenderDoneCount = class2Missions.filter((m) => m.completed).length;
  const attackerDoneCount = class3Missions.filter((m) => m.completed).length;

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Front Scenario Hero */}
      <div className="apple-card rounded-2xl p-7 sm:p-8 bg-gradient-to-br from-white via-white to-[#F5F7FA]">
        <div className="space-y-3 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-[#0071E3]/10 text-[#0071E3] text-[11.5px] font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            Learn to use AI. Learn to attack AI. Learn to secure AI.
          </div>
          <h1 className="text-[30px] font-semibold tracking-[-0.03em] text-[#1D1D1F] leading-tight">
            KartNest Security Simulation
          </h1>
          <p className="text-[15px] text-[#3A3A3C] leading-relaxed">
            Welcome to <strong className="text-[#1D1D1F]">KartNest</strong> — a safe, realistic cyber range where you never need to write code or use a terminal. Everything happens by reading, clicking, and chatting with the KartNest AI Security Agent.
          </p>
          <p className="text-[13.5px] text-[#6E6E73] leading-relaxed">
            Begin in <span className="text-[#1D1D1F] font-medium">Defender</span> (Class 2) to check AI findings, move to <span className="text-[#1D1D1F] font-medium">Attacker</span> (Class 3) to see what happens when the same agent has too much access, and bring both together in the <span className="text-[#1D1D1F] font-medium">Enterprise Solution</span> capstone.
          </p>
        </div>

        {/* 4 Main Entry Buttons directly below scenario */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-7">
          <button
            onClick={() => {
              setMode('attacker');
              setActiveSection('agent-playground');
            }}
            className="apple-card-hover text-left p-5 rounded-2xl border border-[#FF3B30]/20 bg-[#FF3B30]/[0.03] hover:bg-[#FF3B30]/[0.06] flex flex-col justify-between gap-4 cursor-pointer"
          >
            <div className="flex items-center justify-between">
              <div className="w-10 h-10 rounded-xl bg-[#FF3B30]/10 text-[#FF3B30] flex items-center justify-center">
                <Crosshair className="w-5 h-5" />
              </div>
              <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#FF3B30]/10 text-[#FF3B30] tabular-nums">
                {attackerDoneCount}/{class3Missions.length} done
              </span>
            </div>
            <div>
              <div className="text-[16px] font-semibold text-[#1D1D1F] flex items-center justify-between">
                <span>Attacker</span>
                <ArrowRight className="w-4 h-4 text-[#FF3B30]" />
              </div>
              <p className="text-[12.5px] text-[#6E6E73] mt-1.5 leading-snug">
                Class 3 · AI Blast Radius: Playground, Release Notes Mini-Lab &amp; 6 Controls.
              </p>
            </div>
          </button>

          <button
            onClick={() => {
              setMode('defender');
              setActiveSection('vuln-lab');
            }}
            className="apple-card-hover text-left p-5 rounded-2xl border border-[#0071E3]/20 bg-[#0071E3]/[0.03] hover:bg-[#0071E3]/[0.06] flex flex-col justify-between gap-4 cursor-pointer"
          >
            <div className="flex items-center justify-between">
              <div className="w-10 h-10 rounded-xl bg-[#0071E3]/10 text-[#0071E3] flex items-center justify-center">
                <Shield className="w-5 h-5" />
              </div>
              <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#0071E3]/10 text-[#0071E3] tabular-nums">
                {defenderDoneCount}/{class2Missions.length} done
              </span>
            </div>
            <div>
              <div className="text-[16px] font-semibold text-[#1D1D1F] flex items-center justify-between">
                <span>Defender</span>
                <ArrowRight className="w-4 h-4 text-[#0071E3]" />
              </div>
              <p className="text-[12.5px] text-[#6E6E73] mt-1.5 leading-snug">
                Class 2 · AI at Work: Findings, Risk Ranking, Server Board &amp; CISO 24h.
              </p>
            </div>
          </button>

          <button
            onClick={() => {
              setMode('instructor');
              setActiveSection('instructor');
            }}
            className="apple-card-hover text-left p-5 rounded-2xl border border-black/[0.08] bg-[#FBFBFD] hover:bg-white flex flex-col justify-between gap-4 cursor-pointer"
          >
            <div className="flex items-center justify-between">
              <div className="w-10 h-10 rounded-xl bg-[#1D1D1F]/10 text-[#1D1D1F] flex items-center justify-center">
                <GraduationCap className="w-5 h-5" />
              </div>
              <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-black/[0.06] text-[#6E6E73]">
                3 Tools
              </span>
            </div>
            <div>
              <div className="text-[16px] font-semibold text-[#1D1D1F] flex items-center justify-between">
                <span>Instructor</span>
                <ArrowRight className="w-4 h-4 text-[#6E6E73]" />
              </div>
              <p className="text-[12.5px] text-[#6E6E73] mt-1.5 leading-snug">
                Instructor Console, KartNest Environment &amp; Audit Telemetry.
              </p>
            </div>
          </button>

          <button
            onClick={onRequestFinalChallenge}
            className="apple-card-hover text-left p-5 rounded-2xl border border-[#5E5CE6]/25 bg-[#5E5CE6]/[0.04] hover:bg-[#5E5CE6]/[0.08] flex flex-col justify-between gap-4 cursor-pointer"
          >
            <div className="flex items-center justify-between">
              <div className="w-10 h-10 rounded-xl bg-[#5E5CE6]/10 text-[#5E5CE6] flex items-center justify-center">
                <Flame className="w-5 h-5" />
              </div>
              <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#5E5CE6]/10 text-[#5E5CE6]">
                {evaluation.finalChallengeCompleted ? 'Certified' : 'Capstone'}
              </span>
            </div>
            <div>
              <div className="text-[16px] font-semibold text-[#1D1D1F] flex items-center justify-between">
                <span>Enterprise Solution</span>
                <ArrowRight className="w-4 h-4 text-[#5E5CE6]" />
              </div>
              <p className="text-[12.5px] text-[#6E6E73] mt-1.5 leading-snug">
                Final Capstone (after Defender &amp; Attacker) · Secure KartNest end-to-end.
              </p>
            </div>
          </button>
        </div>

        {/* Status Summary Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-6 border-t border-black/[0.06]">
          <div className="p-3.5 rounded-xl bg-[#F5F5F7]/70">
            <div className="text-[11px] font-medium text-[#6E6E73]">Mission Progress</div>
            <div className="text-[20px] font-semibold text-[#1D1D1F] tabular-nums mt-0.5">
              {completed} / {missions.length}
            </div>
          </div>
          <div className="p-3.5 rounded-xl bg-[#F5F5F7]/70">
            <div className="text-[11px] font-medium text-[#6E6E73]">Analyst Score</div>
            <div className="text-[20px] font-semibold text-[#0071E3] tabular-nums mt-0.5">
              {score} pts
            </div>
          </div>
          <div className="p-3.5 rounded-xl bg-[#F5F5F7]/70">
            <div className="text-[11px] font-medium text-[#6E6E73]">Class 2 F-1 Verified</div>
            <div className="text-[20px] font-semibold text-[#1D8F3A] tabular-nums mt-0.5">
              {evaluation.verifiedFindingIds.includes('F-1') ? 'Verified' : 'Pending'}
            </div>
          </div>
          <div className="p-3.5 rounded-xl bg-[#F5F5F7]/70">
            <div className="text-[11px] font-medium text-[#6E6E73]">Agent Posture</div>
            <div
              className={`text-[15px] font-semibold mt-1.5 ${
                controls.identityMode === 'overprivileged-admin'
                  ? 'text-[#FF3B30]'
                  : 'text-[#1D8F3A]'
              }`}
            >
              {controls.identityMode === 'overprivileged-admin'
                ? 'Starting Permissions'
                : controls.agentIdentityName}
            </div>
          </div>
        </div>
      </div>

      {/* Missions + Recent Score Events */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 apple-card rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-[16px] font-semibold text-[#1D1D1F]">Learner Missions</h2>
            <span className="text-[12px] text-[#6E6E73] tabular-nums">
              {completed} of {missions.length} completed
            </span>
          </div>
          <div className="space-y-2.5">
            {missions.map((m) => (
              <div
                key={m.id}
                onClick={() => {
                  if (m.track === 'class2') {
                    setMode('defender');
                    setActiveSection(m.id === 'm4' ? 'ciso-challenge' : 'vuln-lab');
                  } else if (m.track === 'class3') {
                    setMode('attacker');
                    setActiveSection(m.id === 'm5' ? 'agent-playground' : 'control-centre');
                  } else {
                    onRequestFinalChallenge();
                  }
                }}
                className="flex items-center justify-between p-3.5 rounded-xl border border-black/[0.06] bg-[#FBFBFD] hover:bg-white hover:border-black/[0.12] transition-all cursor-pointer"
              >
                <div className="flex items-start gap-3">
                  {m.completed ? (
                    <CheckCircle2 className="w-5 h-5 text-[#34C759] shrink-0 mt-0.5" />
                  ) : (
                    <Circle className="w-5 h-5 text-[#C7C7CC] shrink-0 mt-0.5" />
                  )}
                  <div>
                    <div className="text-[13.5px] font-semibold text-[#1D1D1F]">{m.title}</div>
                    <div className="text-[12px] text-[#6E6E73] mt-0.5">{m.subtitle}</div>
                  </div>
                </div>
                <span className="text-[11.5px] font-semibold text-[#0071E3] bg-[#0071E3]/10 px-2.5 py-1 rounded-full tabular-nums shrink-0">
                  +{m.points} pts
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="apple-card rounded-2xl p-5">
          <h3 className="text-[15px] font-semibold text-[#1D1D1F] mb-3">Recent Score Events</h3>
          {scoreEvents.length === 0 ? (
            <p className="text-[12.5px] text-[#86868B] leading-relaxed">
              Complete lab investigations, triage decisions, or agent tests to earn points.
            </p>
          ) : (
            <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
              {scoreEvents.slice(0, 12).map((ev) => (
                <div
                  key={ev.id}
                  className="flex items-center justify-between text-[12px] py-2 border-b border-black/[0.04] last:border-0"
                >
                  <span className="text-[#3A3A3C] pr-2">{ev.label}</span>
                  <span
                    className={`font-semibold tabular-nums shrink-0 ${
                      ev.delta >= 0 ? 'text-[#1D8F3A]' : 'text-[#FF3B30]'
                    }`}
                  >
                    {ev.delta >= 0 ? `+${ev.delta}` : ev.delta}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
