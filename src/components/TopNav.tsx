import React from 'react';
import {
  Shield,
  RotateCcw,
  BookOpen,
  Power,
  Award,
  Menu,
  Bot,
  User,
} from 'lucide-react';
import { useArena } from '../context/ArenaContext';

export const TopNav: React.FC = () => {
  const {
    activeSection,
    setActiveSection,
    sidebarOpen,
    setSidebarOpen,
    analystDrawerOpen,
    setAnalystDrawerOpen,
    score,
    missions,
    controls,
    resetArena,
    setCaseStudiesOpen,
    instructorSettings,
    pendingApprovals,
    learnerProfile,
    setIsNameModalOpen,
  } = useArena();

  const completedCount = missions.filter((m) => m.completed).length;
  const pendingCount = pendingApprovals.filter((p) => p.status === 'pending').length;
  const isInTrack = activeSection !== 'overview';
  const isClass2 =
    activeSection.startsWith('c2-') || activeSection === 'ciso-challenge';

  return (
    <header className="sticky top-0 z-30 apple-glass border-b border-black/[0.06]">
      {instructorSettings.liveDemoBanner && (
        <div className="bg-[#1D1D1F] text-white text-[12px] font-medium px-4 py-1.5 flex items-center justify-center gap-2 tracking-tight">
          <span className="inline-block w-2 h-2 rounded-full bg-[#34C759] animate-pulse" />
          <span>{instructorSettings.liveDemoBanner}</span>
        </div>
      )}
      <div className="h-14 px-4 sm:px-5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          {isInTrack && (
            <button
              onClick={() => setSidebarOpen((p) => !p)}
              className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-black/[0.05] text-[#1D1D1F] transition-colors cursor-pointer shrink-0"
              title={sidebarOpen ? 'Hide navigation sidebar' : 'Show navigation sidebar'}
              aria-label="Toggle navigation sidebar"
            >
              <Menu className="w-4 h-4" />
            </button>
          )}

          <button
            onClick={() => setActiveSection('overview')}
            className="flex items-center gap-2.5 min-w-0 text-left group cursor-pointer"
            title="Return to Front Dashboard"
          >
            <div className="w-8 h-8 rounded-[9px] bg-gradient-to-b from-[#1D1D1F] to-[#3A3A3C] flex items-center justify-center shadow-sm group-hover:scale-[1.03] transition-transform shrink-0">
              <Shield className="w-4 h-4 text-white" />
            </div>
            <div className="flex items-baseline gap-2.5 truncate">
              <span className="text-[15px] font-semibold tracking-[-0.02em] text-[#1D1D1F]">
                AgentSec Arena
              </span>
              <span className="hidden md:inline-flex items-center gap-1.5 text-[11px] font-medium px-2 py-0.5 rounded-full bg-black/[0.045] text-[#6E6E73]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#34C759]" />
                KartNest · Sandbox
              </span>
            </div>
          </button>
        </div>

        <div className="flex items-center gap-2">
          {controls.killSwitch && (
            <span className="hidden md:inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FF3B30]/10 text-[#FF3B30] text-[11.5px] font-semibold">
              <Power className="w-3 h-3" />
              Kill Switch ON
            </span>
          )}
          {pendingCount > 0 && (
            <span className="hidden md:inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FF9500]/15 text-[#C96B00] text-[11.5px] font-semibold tabular-nums">
              {pendingCount} Pending
            </span>
          )}

          {isClass2 && (
            <button
              onClick={() => setAnalystDrawerOpen((p) => !p)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[12px] font-medium border transition-colors cursor-pointer ${
                analystDrawerOpen
                  ? 'bg-[#5E5CE6] text-white border-[#5E5CE6]'
                  : 'bg-white text-[#5E5CE6] border-[#5E5CE6]/30 hover:bg-[#5E5CE6]/[0.06]'
              }`}
              title="Toggle AI Security Analyst Panel"
            >
              <Bot className="w-3.5 h-3.5" />
              <span>AI Analyst</span>
            </button>
          )}

          {activeSection !== 'instructor' && learnerProfile.name && (
            <button
              onClick={() => setIsNameModalOpen(true)}
              className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/[0.04] hover:bg-black/[0.07] text-[12px] font-medium text-[#1D1D1F] transition-colors cursor-pointer max-w-[140px]"
              title="Edit your display name"
            >
              <User className="w-3.5 h-3.5 text-[#0071E3] shrink-0" />
              <span className="truncate">{learnerProfile.name}</span>
            </button>
          )}

          <div className="hidden sm:flex items-center gap-2 px-3 py-1 rounded-full bg-black/[0.04] text-[12px] font-medium text-[#1D1D1F] tabular-nums">
            <Award className="w-3.5 h-3.5 text-[#0071E3]" />
            <span>{score} pts</span>
            <span className="text-black/20">|</span>
            <span className="text-[#6E6E73]">
              {completedCount}/{missions.length}
            </span>
          </div>

          <button
            onClick={() => setCaseStudiesOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[12px] font-medium bg-white border border-black/[0.08] text-[#1D1D1F] hover:bg-black/[0.03] transition-colors cursor-pointer"
            title="Case Studies & Teaching Guardrails"
          >
            <BookOpen className="w-3.5 h-3.5 text-[#5E5CE6]" />
            <span className="hidden lg:inline">Cases</span>
          </button>

          <button
            onClick={() => {
              if (window.confirm('Reset KartNest sandbox, findings, database, and controls to Day 1 starting state?')) {
                resetArena();
              }
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[12px] font-medium bg-white border border-black/[0.08] text-[#6E6E73] hover:text-[#1D1D1F] hover:bg-black/[0.03] transition-colors cursor-pointer"
            title="Reset Sandbox Environment"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden lg:inline">Reset</span>
          </button>
        </div>
      </div>
    </header>
  );
};
