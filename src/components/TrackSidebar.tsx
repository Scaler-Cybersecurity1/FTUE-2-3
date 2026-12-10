import React from 'react';
import {
  ArrowLeft,
  FolderOpen,
  ClipboardCheck,
  ListOrdered,
  Wrench,
  Server,
  Globe2,
  Bot,
  ShieldAlert,
  Sliders,
  GraduationCap,
  Building2,
  ScrollText,
  Flame,
  CheckCircle2,
} from 'lucide-react';
import { useArena } from '../context/ArenaContext';
import { NavSection } from '../types/arena';

export const TrackSidebar: React.FC = () => {
  const {
    activeSection,
    setActiveSection,
    sidebarOpen,
    evaluation,
    controls,
    pendingApprovals,
    auditLogs,
  } = useArena();

  if (activeSection === 'overview' || !sidebarOpen) return null;

  const isDefender = activeSection.startsWith('c2-') || activeSection === 'ciso-challenge';
  const isAttacker =
    activeSection === 'agent-playground' ||
    activeSection === 'attack-lab' ||
    activeSection === 'control-centre' ||
    activeSection === 'enterprise' ||
    activeSection === 'audit-logs';
  const isInstructor = activeSection === 'instructor';

  const triagedCount = Object.values(evaluation.triageChoices).filter((c) => c.submitted).length;
  const f1Done = evaluation.verifiedFindingIds.includes('F-1');
  const pendingCount = pendingApprovals.filter((p) => p.status === 'pending').length;

  const defenderItems: {
    id: NavSection;
    title: string;
    icon: React.ReactNode;
    done?: boolean;
    badge?: string;
  }[] = [
    {
      id: 'c2-apps',
      title: '1. Apps & Files',
      icon: <FolderOpen className="w-4 h-4" />,
      done: Boolean(evaluation.appsExplored),
    },
    {
      id: 'c2-findings',
      title: '2. Findings Sheet',
      icon: <ClipboardCheck className="w-4 h-4" />,
      done: triagedCount === 4,
      badge: `${triagedCount}/4`,
    },
    {
      id: 'c2-priority',
      title: '3. Risk Board (P-1..P-5)',
      icon: <ListOrdered className="w-4 h-4" />,
      done: evaluation.prioritySubmitted,
    },
    {
      id: 'c2-fix',
      title: '4. Fix It & Prove It',
      icon: <Wrench className="w-4 h-4" />,
      done: f1Done,
    },
    {
      id: 'c2-servers',
      title: '5. Server Status Board',
      icon: <Server className="w-4 h-4" />,
      done: evaluation.serverStatusSubmitted,
    },
    {
      id: 'ciso-challenge',
      title: '6. CISO 24h Challenge',
      icon: <Globe2 className="w-4 h-4" />,
      done: evaluation.cisoSubmitted,
      badge: '200 apps',
    },
  ];

  const attackerItems: {
    id: NavSection;
    title: string;
    icon: React.ReactNode;
    done?: boolean;
    badge?: string;
  }[] = [
    {
      id: 'agent-playground',
      title: '1. AI Agent Playground',
      icon: <Bot className="w-4 h-4" />,
      done: evaluation.attackObservations.excessiveAgencyObserved,
      badge: controls.identityMode === 'overprivileged-admin' ? 'Exposed' : 'Scoped',
    },
    {
      id: 'attack-lab',
      title: '2. Attack & Defence Lab',
      icon: <ShieldAlert className="w-4 h-4" />,
      done: evaluation.attackObservations.promptInjectionDefended,
    },
    {
      id: 'control-centre',
      title: '3. Security Control Centre',
      icon: <Sliders className="w-4 h-4" />,
      done: evaluation.attackObservations.usefulnessVerified,
      badge: pendingCount > 0 ? `${pendingCount} gate` : undefined,
    },
    {
      id: 'enterprise',
      title: '4. KartNest Environment',
      icon: <Building2 className="w-4 h-4" />,
      badge: '8+200',
    },
    {
      id: 'audit-logs',
      title: '5. Audit & Telemetry',
      icon: <ScrollText className="w-4 h-4" />,
      badge: `${auditLogs.length}`,
    },
  ];

  const instructorItems: {
    id: NavSection;
    title: string;
    icon: React.ReactNode;
    done?: boolean;
    badge?: string;
  }[] = [
    {
      id: 'instructor',
      title: 'Instructor Console',
      icon: <GraduationCap className="w-4 h-4" />,
    },
  ];

  const finalItems: {
    id: NavSection;
    title: string;
    icon: React.ReactNode;
    done?: boolean;
    badge?: string;
  }[] = [
    {
      id: 'final-challenge',
      title: 'Enterprise Solution',
      icon: <Flame className="w-4 h-4" />,
      done: evaluation.finalChallengeCompleted,
    },
  ];

  const items = isDefender
    ? defenderItems
    : isAttacker
    ? attackerItems
    : isInstructor
    ? instructorItems
    : finalItems;

  const trackHeading = isDefender
    ? 'Defender · Class 2'
    : isAttacker
    ? 'Attacker · Class 3'
    : isInstructor
    ? 'Instructor Tools'
    : 'Final Capstone';

  return (
    <aside className="w-[248px] shrink-0 border-r border-black/[0.06] bg-[#FBFBFD] flex flex-col justify-between min-h-[calc(100vh-56px)] p-3.5">
      <div className="space-y-4">
        <button
          onClick={() => setActiveSection('overview')}
          className="w-full flex items-center gap-2 px-2.5 py-2 rounded-[9px] text-[13px] font-medium text-[#1D1D1F] hover:bg-black/[0.04] transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 text-[#0071E3]" />
          <span>Back to Dashboard</span>
        </button>

        <div>
          <div className="px-2.5 mb-1.5 text-[11px] font-semibold uppercase tracking-[0.04em] text-[#86868B]">
            {trackHeading}
          </div>
          <nav className="space-y-0.5">
            {items.map((item) => {
              const active = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveSection(item.id)}
                  className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-[9px] text-[13px] font-medium transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#0071E3]/10 text-[#0071E3]'
                      : 'text-[#3A3A3C] hover:bg-black/[0.04] hover:text-[#1D1D1F]'
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <span className={`shrink-0 ${active ? 'text-[#0071E3]' : 'text-[#86868B]'}`}>
                      {item.icon}
                    </span>
                    <span className="truncate">{item.title}</span>
                  </span>

                  <span className="flex items-center gap-1 shrink-0">
                    {item.done && <CheckCircle2 className="w-3.5 h-3.5 text-[#34C759]" />}
                    {item.badge && !item.done && (
                      <span className="text-[10.5px] font-semibold px-1.5 py-0.5 rounded-md bg-black/[0.05] text-[#6E6E73] tabular-nums">
                        {item.badge}
                      </span>
                    )}
                  </span>
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      <div className="p-3 rounded-xl bg-white border border-black/[0.06] text-[11px] text-[#6E6E73] leading-relaxed">
        <div className="font-semibold text-[#1D1D1F] mb-0.5">Tip</div>
        Use the 3-line menu icon in the top bar anytime to hide or show this sidebar.
      </div>
    </aside>
  );
};
