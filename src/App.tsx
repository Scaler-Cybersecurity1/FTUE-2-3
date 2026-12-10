import React from 'react';
import { ArenaProvider, useArena } from './context/ArenaContext';
import { TopNav } from './components/TopNav';
import { TrackSidebar } from './components/TrackSidebar';
import { Class2AnalystDrawer } from './components/Class2AnalystDrawer';
import { CaseStudiesModal } from './components/CaseStudiesModal';
import { ConfettiBurst } from './components/ConfettiBurst';
import { LearnerNameModal } from './components/LearnerNameModal';
import { OverviewView } from './views/OverviewView';
import { EnterpriseView } from './views/EnterpriseView';
import { C2AppsFilesPage } from './views/class2/C2AppsFilesPage';
import { C2FindingsPage } from './views/class2/C2FindingsPage';
import { C2PriorityPage } from './views/class2/C2PriorityPage';
import { C2FixPage } from './views/class2/C2FixPage';
import { C2ServerBoardPage } from './views/class2/C2ServerBoardPage';
import { CisoChallengeView } from './views/CisoChallengeView';
import { AgentPlaygroundView } from './views/AgentPlaygroundView';
import { AttackDefenceLabView } from './views/AttackDefenceLabView';
import { ControlCentreView } from './views/ControlCentreView';
import { FinalChallengeView } from './views/FinalChallengeView';
import { AuditLogsView } from './views/AuditLogsView';
import { InstructorView } from './views/InstructorView';

const ArenaShell: React.FC = () => {
  const { activeSection, setActiveSection, confettiActive, confettiKey, confettiBanner } = useArena();

  const renderView = () => {
    switch (activeSection) {
      case 'overview':
        return <OverviewView onRequestFinalChallenge={() => setActiveSection('final-challenge')} />;
      case 'c2-apps':
        return <C2AppsFilesPage />;
      case 'c2-findings':
        return <C2FindingsPage />;
      case 'c2-priority':
        return <C2PriorityPage />;
      case 'c2-fix':
        return <C2FixPage />;
      case 'c2-servers':
        return <C2ServerBoardPage />;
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
      case 'enterprise':
        return <EnterpriseView />;
      case 'audit-logs':
        return <AuditLogsView />;
      case 'instructor':
        return <InstructorView />;
      default:
        return <OverviewView onRequestFinalChallenge={() => setActiveSection('final-challenge')} />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F5F7] text-[#1D1D1F]">
      <TopNav />
      <div className="flex flex-1 min-h-0 flex-col lg:flex-row">
        <TrackSidebar />
        <main className="flex-1 min-w-0 px-5 sm:px-8 py-6 lg:py-8 overflow-y-auto">
          {renderView()}
        </main>
        <Class2AnalystDrawer />
      </div>
      <CaseStudiesModal />
      <LearnerNameModal />
      <ConfettiBurst active={confettiActive} burstKey={confettiKey} bannerText={confettiBanner} />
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
