import {
  LearnerEvaluation,
  LearnerProgressRecord,
  LearnerStepFlags,
  NavSection,
} from '../types/arena';
import { VULN_FINDINGS } from '../data/nexusEnterprise';

export const LEARNER_PROFILE_KEY = 'agentsec_arena_learner_v1';
export const LOCAL_COHORT_KEY = 'agentsec_arena_local_cohort_v1';

export interface StepDefinition {
  key: keyof LearnerStepFlags;
  section: NavSection;
  shortLabel: string;
  track: 'class2' | 'class3' | 'final';
}

export const TRACKED_STEPS: StepDefinition[] = [
  { key: 'c2Apps', section: 'c2-apps', shortLabel: '1. Apps & Files', track: 'class2' },
  { key: 'c2Findings', section: 'c2-findings', shortLabel: '2. Findings Sheet', track: 'class2' },
  { key: 'c2Priority', section: 'c2-priority', shortLabel: '3. Risk Board', track: 'class2' },
  { key: 'c2Fix', section: 'c2-fix', shortLabel: '4. Fix & Prove', track: 'class2' },
  { key: 'c2Servers', section: 'c2-servers', shortLabel: '5. Servers', track: 'class2' },
  { key: 'cisoChallenge', section: 'ciso-challenge', shortLabel: '6. CISO 24h', track: 'class2' },
  { key: 'c3Playground', section: 'agent-playground', shortLabel: '1. Playground', track: 'class3' },
  { key: 'c3AttackLab', section: 'attack-lab', shortLabel: '2. Attack Lab', track: 'class3' },
  { key: 'c3Controls', section: 'control-centre', shortLabel: '3. Controls', track: 'class3' },
  { key: 'enterpriseFinal', section: 'final-challenge', shortLabel: 'Enterprise', track: 'final' },
];

export const SECTION_LABELS: Record<NavSection, string> = {
  overview: 'Dashboard',
  'c2-apps': 'Class 2 · 1. Apps & Files',
  'c2-findings': 'Class 2 · 2. Findings Sheet',
  'c2-priority': 'Class 2 · 3. Risk Board',
  'c2-fix': 'Class 2 · 4. Fix & Prove',
  'c2-servers': 'Class 2 · 5. Server Board',
  'ciso-challenge': 'Class 2 · 6. CISO 24h',
  'agent-playground': 'Class 3 · 1. Playground',
  'attack-lab': 'Class 3 · 2. Attack Lab',
  'control-centre': 'Class 3 · 3. Control Centre',
  enterprise: 'Class 3 · 4. Environment',
  'audit-logs': 'Class 3 · 5. Audit & Telemetry',
  'final-challenge': 'Enterprise Solution',
  instructor: 'Instructor Console',
};

export function computeStepFlags(evaluation: LearnerEvaluation): LearnerStepFlags {
  const triagedCount = Object.values(evaluation.triageChoices).filter((c) => c.submitted).length;
  const f3Caught = evaluation.triageChoices['F-3']?.classification === 'false-positive';

  return {
    c2Apps: Boolean(evaluation.appsExplored),
    c2Findings: triagedCount === VULN_FINDINGS.length && f3Caught,
    c2Priority: evaluation.prioritySubmitted,
    c2Fix: evaluation.verifiedFindingIds.includes('F-1'),
    c2Servers: evaluation.serverStatusSubmitted,
    cisoChallenge: evaluation.cisoSubmitted,
    c3Playground:
      evaluation.attackObservations.excessiveAgencyObserved || evaluation.impactSheet.submitted,
    c3AttackLab: evaluation.attackObservations.promptInjectionDefended,
    c3Controls: evaluation.attackObservations.usefulnessVerified,
    enterpriseFinal: evaluation.finalChallengeCompleted,
  };
}

function findSkippedInTrack(
  track: 'class2' | 'class3',
  currentSection: NavSection,
  steps: LearnerStepFlags
): string[] {
  const trackSteps = TRACKED_STEPS.filter((s) => s.track === track);
  let highestIdx = trackSteps.findIndex((s) => s.section === currentSection);

  trackSteps.forEach((s, idx) => {
    if (steps[s.key] && idx > highestIdx) {
      highestIdx = idx;
    }
  });

  if (highestIdx <= 0) return [];

  return trackSteps
    .slice(0, highestIdx)
    .filter((s) => !steps[s.key])
    .map((s) => s.key);
}

export function buildLearnerProgressRecord(params: {
  learnerId: string;
  name: string;
  currentSection: NavSection;
  evaluation: LearnerEvaluation;
}): LearnerProgressRecord {
  const steps = computeStepFlags(params.evaluation);
  const skippedSteps = [
    ...findSkippedInTrack('class2', params.currentSection, steps),
    ...findSkippedInTrack('class3', params.currentSection, steps),
  ];

  return {
    learnerId: params.learnerId,
    name: params.name.trim(),
    currentSection: params.currentSection,
    steps,
    skippedSteps,
    updatedAt: new Date().toISOString(),
  };
}

function saveToLocalMirror(record: LearnerProgressRecord) {
  try {
    const raw = localStorage.getItem(LOCAL_COHORT_KEY);
    const list: LearnerProgressRecord[] = raw ? JSON.parse(raw) : [];
    const next = [record, ...list.filter((item) => item.learnerId !== record.learnerId)];
    localStorage.setItem(LOCAL_COHORT_KEY, JSON.stringify(next));
  } catch {
    // Ignore local storage errors
  }
}

export async function syncLearnerProgress(record: LearnerProgressRecord): Promise<void> {
  if (!record.name.trim()) return;
  saveToLocalMirror(record);

  try {
    await fetch('/api/progress', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(record),
    });
  } catch {
    // Local dev or offline fallback uses localStorage mirror
  }
}

export async function fetchCohortProgress(passcode: string): Promise<{
  learners: LearnerProgressRecord[];
  storageMode: 'redis' | 'memory' | 'local';
  unauthorized?: boolean;
}> {
  try {
    const res = await fetch('/api/progress', {
      headers: { 'x-instructor-passcode': passcode },
      cache: 'no-store',
    });
    if (res.status === 401) {
      return { learners: [], storageMode: 'memory', unauthorized: true };
    }
    if (res.ok) {
      const data = await res.json();
      if (data && Array.isArray(data.learners)) {
        return {
          learners: data.learners,
          storageMode: data.storageMode === 'redis' ? 'redis' : 'memory',
        };
      }
    }
  } catch {
    // Fallback below for vite dev without Vercel serverless
  }

  try {
    const raw = localStorage.getItem(LOCAL_COHORT_KEY);
    const list: LearnerProgressRecord[] = raw ? JSON.parse(raw) : [];
    return { learners: list, storageMode: 'local' };
  } catch {
    return { learners: [], storageMode: 'local' };
  }
}

export async function removeLearnerFromCohort(
  passcode: string,
  learnerId: string
): Promise<void> {
  try {
    const raw = localStorage.getItem(LOCAL_COHORT_KEY);
    if (raw) {
      const list: LearnerProgressRecord[] = JSON.parse(raw);
      localStorage.setItem(
        LOCAL_COHORT_KEY,
        JSON.stringify(list.filter((item) => item.learnerId !== learnerId))
      );
    }
  } catch {
    // Ignore
  }
  try {
    await fetch(`/api/progress?learnerId=${encodeURIComponent(learnerId)}`, {
      method: 'DELETE',
      headers: { 'x-instructor-passcode': passcode },
    });
  } catch {
    // Ignore offline error
  }
}

export async function clearCohortProgress(passcode: string): Promise<void> {
  try {
    localStorage.removeItem(LOCAL_COHORT_KEY);
  } catch {
    // Ignore
  }
  try {
    await fetch('/api/progress', {
      method: 'DELETE',
      headers: { 'x-instructor-passcode': passcode },
    });
  } catch {
    // Ignore offline error
  }
}
