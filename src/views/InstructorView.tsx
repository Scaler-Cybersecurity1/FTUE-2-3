import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  GraduationCap,
  Lock,
  LogOut,
  RefreshCw,
  Search,
  Trash2,
  Users,
} from 'lucide-react';
import { useArena } from '../context/ArenaContext';
import { LearnerProgressRecord, LearnerStepFlags } from '../types/arena';
import {
  clearCohortProgress,
  fetchCohortProgress,
  removeLearnerFromCohort,
  SECTION_LABELS,
  TRACKED_STEPS,
} from '../utils/progressTracker';

const INSTRUCTOR_PASS_KEY = 'agentsec_instructor_passcode';

function formatRelativeTime(iso: string): string {
  const diffSec = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
  if (diffSec < 15) return 'just now';
  if (diffSec < 60) return `${diffSec}s ago`;
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  return `${Math.floor(diffMin / 60)}h ago`;
}

export const InstructorView: React.FC = () => {
  const { setActiveSection } = useArena();

  const [savedPasscode, setSavedPasscode] = useState<string>(() => {
    try {
      return sessionStorage.getItem(INSTRUCTOR_PASS_KEY) ?? '';
    } catch {
      return '';
    }
  });
  const [passcodeInput, setPasscodeInput] = useState('');
  const [passcodeError, setPasscodeError] = useState(false);
  const [checkingPasscode, setCheckingPasscode] = useState(false);

  const [learners, setLearners] = useState<LearnerProgressRecord[]>([]);
  const [storageMode, setStorageMode] = useState<'redis' | 'memory' | 'local'>('local');
  const [loading, setLoading] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [trackFilter, setTrackFilter] = useState<'class2' | 'class3' | 'all'>('class2');
  const [statusFilter, setStatusFilter] = useState<'all' | 'skipped' | 'clean'>('all');
  const [search, setSearch] = useState('');

  const expectedFallbackPasscode =
    import.meta.env.VITE_INSTRUCTOR_PASSCODE || 'kartnest-instructor';

  const loadLearners = useCallback(
    async (codeToUse: string) => {
      if (!codeToUse) return;
      setLoading(true);
      const res = await fetchCohortProgress(codeToUse);
      setLoading(false);

      if (res.unauthorized) {
        try {
          sessionStorage.removeItem(INSTRUCTOR_PASS_KEY);
        } catch {
          // Ignore storage error
        }
        setSavedPasscode('');
        setPasscodeError(true);
        return;
      }

      setLearners(res.learners);
      setStorageMode(res.storageMode);
    },
    []
  );

  useEffect(() => {
    if (!savedPasscode) return;
    loadLearners(savedPasscode);
  }, [savedPasscode, loadLearners]);

  useEffect(() => {
    if (!savedPasscode || !autoRefresh) return;
    const timer = window.setInterval(() => {
      loadLearners(savedPasscode);
    }, 8000);
    return () => window.clearInterval(timer);
  }, [savedPasscode, autoRefresh, loadLearners]);

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    const candidate = passcodeInput.trim();
    if (!candidate) {
      setPasscodeError(true);
      return;
    }

    setCheckingPasscode(true);
    const res = await fetchCohortProgress(candidate);
    setCheckingPasscode(false);

    // Local vite dev fallback has no serverless route, so validate client-side fallback when storageMode === 'local'
    const validLocally =
      res.storageMode === 'local' ? candidate === expectedFallbackPasscode : !res.unauthorized;

    if (!validLocally || res.unauthorized) {
      setPasscodeError(true);
      return;
    }

    try {
      sessionStorage.setItem(INSTRUCTOR_PASS_KEY, candidate);
    } catch {
      // Ignore storage error
    }
    setPasscodeError(false);
    setSavedPasscode(candidate);
    setLearners(res.learners);
    setStorageMode(res.storageMode);
  };

  const handleLock = () => {
    try {
      sessionStorage.removeItem(INSTRUCTOR_PASS_KEY);
    } catch {
      // Ignore
    }
    setSavedPasscode('');
    setPasscodeInput('');
  };

  const handleClearRoster = async () => {
    if (!window.confirm('Clear all learner names & progress from the instructor roster?')) return;
    await clearCohortProgress(savedPasscode);
    setLearners([]);
  };

  const handleRemoveLearner = async (learnerId: string, name: string) => {
    if (!window.confirm(`Remove "${name}" from the instructor tracker?`)) return;
    await removeLearnerFromCohort(savedPasscode, learnerId);
    setLearners((prev) => prev.filter((item) => item.learnerId !== learnerId));
  };

  const visibleColumns = useMemo(() => {
    if (trackFilter === 'class2') return TRACKED_STEPS.filter((s) => s.track === 'class2');
    if (trackFilter === 'class3') {
      return TRACKED_STEPS.filter((s) => s.track === 'class3' || s.track === 'final');
    }
    return TRACKED_STEPS;
  }, [trackFilter]);

  const filteredLearners = useMemo(() => {
    return learners.filter((l) => {
      if (statusFilter === 'skipped' && l.skippedSteps.length === 0) return false;
      if (statusFilter === 'clean' && l.skippedSteps.length > 0) return false;
      if (search.trim() && !l.name.toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    });
  }, [learners, statusFilter, search]);

  const skippedCount = useMemo(
    () => learners.filter((l) => l.skippedSteps.length > 0).length,
    [learners]
  );

  const class2DoneCount = useMemo(
    () =>
      learners.filter((l) =>
        TRACKED_STEPS.filter((s) => s.track === 'class2').every((s) => l.steps[s.key])
      ).length,
    [learners]
  );

  const class3DoneCount = useMemo(
    () =>
      learners.filter((l) =>
        TRACKED_STEPS.filter((s) => s.track === 'class3').every((s) => l.steps[s.key])
      ).length,
    [learners]
  );

  const stepLabel = (key: string) =>
    TRACKED_STEPS.find((s) => s.key === key)?.shortLabel ?? key;

  if (!savedPasscode) {
    return (
      <div className="max-w-md mx-auto mt-10">
        <form onSubmit={handleUnlock} className="apple-card rounded-2xl p-6 space-y-4 text-center">
          <div className="w-11 h-11 rounded-xl bg-[#5E5CE6]/10 text-[#5E5CE6] flex items-center justify-center mx-auto">
            <Lock className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-[19px] font-semibold text-[#1D1D1F]">
              Instructor Console Locked
            </h1>
            <p className="text-[12.5px] text-[#6E6E73] mt-1">
              Enter your instructor passcode to view live learner progress.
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
              disabled={checkingPasscode}
              className="px-4 py-2 rounded-xl bg-[#5E5CE6] hover:bg-[#4B49D4] disabled:opacity-60 text-white text-[12.5px] font-medium cursor-pointer"
            >
              {checkingPasscode ? 'Checking...' : 'Unlock Tracker'}
            </button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="space-y-5 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h1 className="text-[22px] font-semibold tracking-[-0.02em] text-[#1D1D1F] flex items-center gap-2">
            <GraduationCap className="w-6 h-6 text-[#5E5CE6]" />
            Instructor Live Cohort Tracker
          </h1>
          <p className="text-[13px] text-[#6E6E73] mt-0.5">
            Privacy-minimal: tracks only learner display names, current step, completed sections, and skipped tasks for doubt check-ins.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setAutoRefresh((p) => !p)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-[12px] font-medium cursor-pointer ${
              autoRefresh
                ? 'border-[#34C759]/30 bg-[#34C759]/[0.08] text-[#1D8F3A]'
                : 'border-black/[0.08] bg-white text-[#6E6E73]'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            {autoRefresh ? 'Live (8s)' : 'Paused'}
          </button>

          <button
            onClick={() => loadLearners(savedPasscode)}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-black/[0.08] bg-white hover:bg-black/[0.03] text-[12px] font-medium text-[#1D1D1F] cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>

          <button
            onClick={handleClearRoster}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#FF3B30]/25 bg-[#FF3B30]/[0.06] hover:bg-[#FF3B30]/10 text-[#C9231B] text-[12px] font-medium cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Clear Roster
          </button>

          <button
            onClick={handleLock}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-black/[0.08] bg-white hover:bg-black/[0.03] text-[12px] font-medium text-[#6E6E73] cursor-pointer"
            title="Lock Instructor Console"
          >
            <LogOut className="w-3.5 h-3.5" />
            Lock
          </button>
        </div>
      </div>

      {storageMode === 'memory' && (
        <div className="p-3.5 rounded-2xl bg-[#FF9500]/[0.08] border border-[#FF9500]/30 text-[12.5px] text-[#1D1D1F]">
          <strong>Connect shared storage on Vercel:</strong> Currently running in single-instance memory mode. In your Vercel project, go to <strong>Storage → Create Database → Upstash Redis</strong> and connect it to sync all learners across devices.
        </div>
      )}

      {/* Summary Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="apple-card rounded-2xl p-4">
          <div className="text-[11.5px] text-[#6E6E73] flex items-center gap-1.5">
            <Users className="w-3.5 h-3.5 text-[#0071E3]" />
            Active Learners
          </div>
          <div className="text-[22px] font-semibold text-[#1D1D1F] tabular-nums mt-1">
            {learners.length}
          </div>
        </div>

        <button
          onClick={() => setStatusFilter((p) => (p === 'skipped' ? 'all' : 'skipped'))}
          className={`apple-card rounded-2xl p-4 text-left cursor-pointer transition-all ${
            statusFilter === 'skipped' ? 'ring-2 ring-[#FF9500]' : ''
          }`}
        >
          <div className="text-[11.5px] text-[#6E6E73] flex items-center gap-1.5">
            <AlertTriangle className="w-3.5 h-3.5 text-[#C96B00]" />
            Skipped a Step (Doubts?)
          </div>
          <div className="text-[22px] font-semibold text-[#C96B00] tabular-nums mt-1">
            {skippedCount}
          </div>
        </button>

        <div className="apple-card rounded-2xl p-4">
          <div className="text-[11.5px] text-[#6E6E73]">Class 2 Completed</div>
          <div className="text-[22px] font-semibold text-[#1D8F3A] tabular-nums mt-1">
            {class2DoneCount} / {learners.length}
          </div>
        </div>

        <div className="apple-card rounded-2xl p-4">
          <div className="text-[11.5px] text-[#6E6E73]">Class 3 Completed</div>
          <div className="text-[22px] font-semibold text-[#5E5CE6] tabular-nums mt-1">
            {class3DoneCount} / {learners.length}
          </div>
        </div>
      </div>

      {/* Filters & View Tabs */}
      <div className="apple-card rounded-2xl overflow-hidden">
        <div className="p-4 border-b border-black/[0.06] bg-[#FBFBFD] flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex p-0.5 rounded-xl bg-black/[0.055]">
            {[
              { id: 'class2' as const, label: 'Class 2 (Defender)' },
              { id: 'class3' as const, label: 'Class 3 & Capstone' },
              { id: 'all' as const, label: 'All Sections' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setTrackFilter(tab.id)}
                className={`px-3 py-1.5 rounded-[10px] text-[12px] font-medium cursor-pointer transition-all ${
                  trackFilter === tab.id
                    ? 'bg-white text-[#1D1D1F] shadow-2xs'
                    : 'text-[#6E6E73] hover:text-[#1D1D1F]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[#86868B] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Find learner..."
                className="pl-8 pr-3 py-1.5 rounded-lg border border-black/[0.1] bg-white text-[12px] w-44 focus:outline-none focus:ring-2 focus:ring-[#0071E3]/30"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
              className="px-2.5 py-1.5 rounded-lg border border-black/[0.1] bg-white text-[12px]"
            >
              <option value="all">All Learners</option>
              <option value="skipped">Skipped a Step (Needs Doubt Check)</option>
              <option value="clean">On Track (No Skips)</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-[12px]">
            <thead className="bg-[#F5F5F7] text-[#6E6E73]">
              <tr>
                <th className="px-4 py-3 font-semibold whitespace-nowrap">Learner Name</th>
                <th className="px-3 py-3 font-semibold whitespace-nowrap">Doing Now</th>
                {visibleColumns.map((col) => (
                  <th key={col.key} className="px-2.5 py-3 font-semibold text-center whitespace-nowrap">
                    {col.shortLabel}
                  </th>
                ))}
                <th className="px-4 py-3 font-semibold whitespace-nowrap">Doubt Check</th>
                <th className="px-3 py-3 font-semibold text-right whitespace-nowrap">Remove</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/[0.05] bg-white">
              {filteredLearners.map((learner) => (
                <tr key={learner.learnerId} className="hover:bg-[#FBFBFD]">
                  <td className="px-4 py-3 whitespace-nowrap">
                    <div className="font-semibold text-[#1D1D1F] text-[13px]">{learner.name}</div>
                    <div className="text-[11px] text-[#86868B]">
                      Active {formatRelativeTime(learner.updatedAt)}
                    </div>
                  </td>

                  <td className="px-3 py-3 whitespace-nowrap">
                    <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-[#0071E3]/10 text-[#0071E3] text-[11px] font-medium">
                      {SECTION_LABELS[learner.currentSection] ?? learner.currentSection}
                    </span>
                  </td>

                  {visibleColumns.map((col) => {
                    const done = learner.steps[col.key as keyof LearnerStepFlags];
                    const skipped = learner.skippedSteps.includes(col.key);
                    const activeNow = learner.currentSection === col.section && !done;
                    return (
                      <td key={col.key} className="px-2.5 py-3 text-center whitespace-nowrap">
                        {done ? (
                          <span
                            className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-[#34C759]/15 text-[#1D8F3A]"
                            title="Completed"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                          </span>
                        ) : skipped ? (
                          <span
                            className="inline-flex items-center px-2 py-0.5 rounded-full bg-[#FF9500]/15 text-[#C96B00] text-[10.5px] font-semibold"
                            title="Learner moved past this step without completing it"
                          >
                            Skipped
                          </span>
                        ) : activeNow ? (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-[#0071E3]/10 text-[#0071E3] text-[10.5px] font-medium">
                            Now
                          </span>
                        ) : (
                          <span className="text-[#C7C7CC]">—</span>
                        )}
                      </td>
                    );
                  })}

                  <td className="px-4 py-3">
                    {learner.skippedSteps.length > 0 ? (
                      <div className="inline-flex items-center gap-1.5 text-[11.5px] font-medium text-[#C96B00] bg-[#FF9500]/[0.08] border border-[#FF9500]/25 px-2.5 py-1 rounded-lg">
                        <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                        <span>
                          Ask doubt on: {learner.skippedSteps.map(stepLabel).join(', ')}
                        </span>
                      </div>
                    ) : (
                      <span className="text-[11.5px] text-[#1D8F3A] font-medium">On track</span>
                    )}
                  </td>
                  <td className="px-3 py-3 text-right whitespace-nowrap">
                    <button
                      onClick={() => handleRemoveLearner(learner.learnerId, learner.name)}
                      className="inline-flex items-center justify-center p-1.5 rounded-lg text-[#86868B] hover:text-[#FF3B30] hover:bg-[#FF3B30]/10 transition-colors cursor-pointer"
                      title={`Remove ${learner.name}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}

              {filteredLearners.length === 0 && (
                <tr>
                  <td colSpan={visibleColumns.length + 4} className="px-4 py-10 text-center text-[#86868B]">
                    {learners.length === 0
                      ? 'No learners connected yet. Share your main app URL and names will appear here as learners start.'
                      : 'No learners match this filter.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
