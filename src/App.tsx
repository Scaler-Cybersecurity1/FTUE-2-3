import React from 'react';
import {
  Bug,
  Globe2,
  Bot,
  ShieldAlert,
  Sliders,
  GraduationCap,
  Building2,
  ScrollText,
  ArrowLeft,
} from 'lucide-react';
import { ArenaProvider, useArena } from './context/ArenaContext';
import { TopNav } from './components/TopNav';
import { CaseStudiesModal } from './components/CaseStudiesModal';
import { OverviewView } from './views/OverviewView';
import { EnterpriseView } from './views/EnterpriseView';
import { VulnLabView } from './views/VulnLabView';
import { CisoChallengeView } from './views/CisoChallengeView';
import { AgentPlaygroundView } from './views/AgentPlaygroundView';
import { AttackDefenceLabView } from './views/AttackDefenceLabView';
import { ControlCentreView } from './views/ControlCentreView';
import { FinalChallengeView } from './views/FinalChallengeView';
import { AuditLogsView } from './views/AuditLogsView';
import { InstructorView } from './views/InstructorView';
import { NavSection } from './types/arena';

const TrackSubNav: React.FC = () => {
  const {
    activeSection,
    setActiveSection,
    pendingApprovals,
    auditLogs,
    evaluation,
    controls,
  } = useArena();

  if (activeSection === 'overview') return null;

  const pendingCount = pendingApprovals.filter((p) => p.status === 'pending').length;
  const openFindingsCount = 4 - Object.values(evaluation.triageChoices).filter((t) => t.submitted).length;

  const isDefender = activeSection === 'vuln-lab' || activeSection === 'ciso-challenge';
  const isAttacker =
    activeSection === 'agent-playground' ||
    activeSection === 'attack-lab' ||
    activeSection === 'control-centre';
  const isInstructor =
    activeSection === 'instructor' ||
    activeSection === 'enterprise' ||
    activeSection === 'audit-logs';

  const tabs: { id: NavSection; label: string; icon: React.ReactNode; badge?: string }[] = isDefender
    ? [
        {
          id: 'vuln-lab',
          label: 'Vulnerability Lab',
          icon: <Bug className="w-3.5 h-3.5" />,
          badge: openFindingsCount > 0 ? `${openFindingsCount} open` : 'Done',
        },
        {
          id: 'ciso-challenge',
          label: 'CISO 24h Challenge',
          icon: <Globe2 className="w-3.5 h-3.5" />,
          badge: evaluation.cisoSubmitted ? 'Scored' : '200 apps',
        },
      ]
    : isAttacker
    ? [
        {
          id: 'agent-playground',
          label: 'AI Agent Playground',
          icon: <Bot className="w-3.5 h-3.5" />,
          badge: controls.identityMode === 'overprivileged-admin' ? 'Exposed' : 'Scoped',
        },
        {
          id: 'attack-lab',
          label: 'Attack & Defence Lab',
          icon: <ShieldAlert className="w-3.5 h-3.5" />,
          badge: evaluation.attackObservations.promptInjectionDefended ? 'Defended' : 'Mini-Lab',
        },
        {
          id: 'control-centre',
          label: 'Security Control Centre',
          icon: <Sliders className="w-3.5 h-3.5" />,
          badge: pendingCount > 0 ? `${pendingCount} gate` : '6 Controls',
        },
      ]
    : isInstructor
    ? [
        {
          id: 'instructor',
          label: 'Instructor Console',
          icon: <GraduationCap className="w-3.5 h-3.5" />,
        },
        {
          id: 'enterprise',
          label: 'KartNest Environment',
          icon: <Building2 className="w-3.5 h-3.5" />,
          badge: '8+200',
        },
        {
          id: 'audit-logs',
          label: 'Audit & Telemetry',
          icon: <ScrollText className="w-3.5 h-3.5" />,
          badge: `${auditLogs.length}`,
        },
      ]
    : [];

  const trackLabel = isDefender
    ? 'Defender · Class 2: AI at Work'
    : isAttacker
    ? 'Attacker · Class 3: AI Blast Radius'
    : isInstructor
    ? 'Instructor · Governance & Environment'
    : 'Enterprise Solution (Final)';

  return (
    <div className="max-w-6xl mx-auto mb-5 flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-3">
        <button
          onClick={() => setActiveSection('overview')}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-black/[0.08] hover:bg-black/[0.03] text-[12.5px] font-medium text-[#1D1D1F] shadow-2xs transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5 text-[#0071E3]" />
          <span>Dashboard</span>
        </button>
        <span className="text-[12.5px] font-semibold text-[#6E6E73]">{trackLabel}</span>
      </div>

      {tabs.length > 0 && (
        <div className="inline-flex flex-wrap p-1 rounded-full bg-black/[0.055] border border-black/[0.04]">
          {tabs.map((t) => {
            const active = activeSection === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setActiveSection(t.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[12.5px] font-medium transition-all cursor-pointer ${
                  active
                    ? 'bg-white text-[#1D1D1F] shadow-xs'
                    : 'text-[#6E6E73] hover:text-[#1D1D1F]'
                }`}
              >
                {t.icon}
                <span>{t.label}</span>
                {t.badge && (
                  <span className="text-[10.5px] font-semibold px-1.5 py-0.2 rounded-full bg-black/[0.06] text-[#6E6E73] tabular-nums">
                    {t.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

const ArenaShell: React.FC = () => {
  const { activeSection, setActiveSection } = useArena();

  const goToFinalChallenge = () => {
    setActiveSection('final-challenge');
  };

  const renderView = () => {
    switch (activeSection) {
      case 'overview':
        return <OverviewView onRequestFinalChallenge={goToFinalChallenge} />;
      case 'enterprise':
        return <EnterpriseView />;
      case 'vuln-lab':
        return <VulnLabView />;
      case 'ciso-challenge':
        return <CisoChallengeView />;
      case 'agent-playground':
        return <AgentPlaygroundView />;
      case 'attack-lab':
        return <AttackDefenceLabView />;
      case 'control-centre':
        return <ControlCentreView />;
      case 'final-challenge':
        return <FinalChallengeView />;
      case 'audit-logs':
        return <AuditLogsView />;
      case 'instructor':
        return <InstructorView />;
      default:
        return <OverviewView onRequestFinalChallenge={goToFinalChallenge} />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F5F7] text-[#1D1D1F]">
      <TopNav />
      <main className="flex-1 w-full px-5 sm:px-8 py-6 lg:py-8 overflow-y-auto">
        <TrackSubNav />
        {renderView()}
      </main>
      <CaseStudiesModal />
    </div>
  );
};

export default function App() {
  return (
    <ArenaProvider>
      <ArenaShell />
    </ArenaProvider>
  );
}
