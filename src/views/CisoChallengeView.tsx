import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Search,
  Sparkles,
  AlertOctagon,
  CheckCircle2,
  ShieldAlert,
  Users,
  Bot,
  ArrowUp,
  ArrowDown,
  ArrowLeft,
} from 'lucide-react';
import { useArena } from '../context/ArenaContext';
import { TaskFooter } from '../components/TaskFooter';

export const CisoChallengeView: React.FC = () => {
  const {
    apps200,
    evaluation,
    submitCisoChallenge,
    triggerConfetti,
    sendClass2Prompt,
    setAnalystDrawerOpen,
  } = useArena();

  const [phase, setPhase] = useState<1 | 2 | 3>(1);
  const [search, setSearch] = useState('');
  const [exposureFilter, setExposureFilter] = useState<string>('all');
  const [aiShortlistActive, setAiShortlistActive] = useState(false);

  const [orderedIds, setOrderedIds] = useState<string[]>(evaluation.cisoSelectedAppIds);
  const [actionRoutes, setActionRoutes] = useState<Record<string, string>>(
    evaluation.cisoActionRoutes ?? {}
  );
  const [ctoUpdate, setCtoUpdate] = useState(evaluation.cisoCtoUpdate);
  const [delegation, setDelegation] = useState<Record<string, 'ai' | 'human'>>(
    evaluation.cisoDelegationPlan
  );

  // Per-phase validation & green-tick feedback
  const [phase1Done, setPhase1Done] = useState(evaluation.cisoSubmitted);
  const [phase1Anim, setPhase1Anim] = useState(false);
  const [phase1Feedback, setPhase1Feedback] = useState<string | null>(null);

  const [phase2Done, setPhase2Done] = useState(evaluation.cisoSubmitted);
  const [phase2Anim, setPhase2Anim] = useState(false);
  const [phase2Feedback, setPhase2Feedback] = useState<string | null>(null);

  const [phase3Feedback, setPhase3Feedback] = useState<string | null>(null);

  const timerRef = useRef<number | null>(null);
  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const filteredApps = useMemo(() => {
    const shortlistIds = [
      'app-storefront',
      'app-partner-booking',
      'app-payments-api',
      'app-staff-leave',
      'app-docs-wiki',
      'app-legacy-reports',
    ];
    return apps200.filter((app) => {
      if (aiShortlistActive && !shortlistIds.includes(app.id)) return false;
      if (exposureFilter !== 'all' && app.exposure !== exposureFilter) return false;
      if (
        search &&
        !app.name.toLowerCase().includes(search.toLowerCase()) &&
        !app.frameworkVersion.toLowerCase().includes(search.toLowerCase()) &&
        !app.ownerTeam.toLowerCase().includes(search.toLowerCase())
      ) {
        return false;
      }
      return true;
    });
  }, [apps200, aiShortlistActive, exposureFilter, search]);

  const toggleApp = (id: string) => {
    setPhase1Feedback(null);
    setOrderedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const moveOrder = (idx: number, dir: -1 | 1) => {
    setPhase2Feedback(null);
    const next = [...orderedIds];
    const swapIdx = idx + dir;
    if (swapIdx < 0 || swapIdx >= next.length) return;
    [next[idx], next[swapIdx]] = [next[swapIdx], next[idx]];
    setOrderedIds(next);
  };

  const validatePhase1 = () => {
    const expectedIds = apps200.filter((a) => a.cisoAffectedByAdvisory).map((a) => a.id);
    const missing = apps200.filter(
      (a) => a.cisoAffectedByAdvisory && !orderedIds.includes(a.id)
    );
    const extras = apps200.filter(
      (a) => !a.cisoAffectedByAdvisory && orderedIds.includes(a.id)
    );

    if (missing.length === 0 && extras.length === 0 && orderedIds.length === expectedIds.length) {
      setPhase1Feedback(null);
      setPhase1Done(true);
      setPhase1Anim(true);
      if (timerRef.current) window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => {
        setPhase1Anim(false);
        setPhase(2);
      }, 950);
      return;
    }

    const parts: string[] = [];
    if (missing.length > 0) {
      parts.push(
        `Missing affected apps: ${missing.map((a) => a.name).join(', ')} (remember: installed but not restarted is still vulnerable!).`
      );
    }
    if (extras.length > 0) {
      parts.push(
        `Remove unaffected apps: ${extras.map((a) => `${a.name} (${a.cisoAdvisoryReason})`).join('; ')}.`
      );
    }
    setPhase1Feedback(parts.join(' '));
  };

  const validatePhase2 = () => {
    const storefrontIdx = orderedIds.indexOf('app-storefront');
    const partnerIdx = orderedIds.indexOf('app-partner-booking');
    const wikiIdx = orderedIds.indexOf('app-docs-wiki');

    const orderOk =
      storefrontIdx === 0 && partnerIdx === 1 && wikiIdx === 2;
    const routesOk =
      actionRoutes['app-storefront'] === 'update-now' &&
      actionRoutes['app-partner-booking'] === 'restart' &&
      actionRoutes['app-docs-wiki'] === 'plan-upgrade';

    if (orderOk && routesOk) {
      setPhase2Feedback(null);
      setPhase2Done(true);
      setPhase2Anim(true);
      if (timerRef.current) window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => {
        setPhase2Anim(false);
        setPhase(3);
      }, 950);
      return;
    }

    const hints: string[] = [];
    if (!orderOk) {
      hints.push(
        'Check Order: #1 KartNest Storefront (public, no update yet), #2 Partner Booking (public, needs restart), #3 Docs Wiki (internal).'
      );
    }
    if (!routesOk) {
      hints.push(
        'Check Fix Routes: Storefront → Update now, Partner Booking → Finish job by restarting, Docs Wiki → Plan an upgrade.'
      );
    }
    setPhase2Feedback(hints.join(' '));
  };

  const handleSubmitFinal = () => {
    const requiredKeys = [
      'inventory-triage',
      'prod-deploy-order',
      'false-positive-signoff',
    ];
    if (requiredKeys.some((k) => !delegation[k])) {
      setPhase3Feedback('Please choose "AI Did" or "I Owned" for all 3 steps before submitting.');
      return;
    }
    if (ctoUpdate.trim().length < 15) {
      setPhase3Feedback('Please write a short 2-line status update for the CTO before submitting.');
      return;
    }
    setPhase3Feedback(null);
    const statusMap: Record<string, 'affected' | 'not-affected'> = {};
    orderedIds.forEach((id) => {
      statusMap[id] = 'affected';
    });
    const res = submitCisoChallenge(
      orderedIds,
      delegation,
      actionRoutes,
      ctoUpdate,
      statusMap
    );
    if (res.passed) {
      triggerConfetti('CISO 24h Challenge Complete!');
    } else {
      setPhase3Feedback('Make sure Phases 1 and 2 are verified green before final submission.');
    }
  };

  const updateStatusLabel = (status: string) => {
    switch (status) {
      case 'not-updated':
        return <span className="text-[#FF3B30] font-semibold">No update yet</span>;
      case 'installed-not-restarted':
        return <span className="text-[#C96B00] font-semibold">Installed, NOT restarted</span>;
      case 'updated-and-restarted':
        return <span className="text-[#1D8F3A] font-semibold">Yes, confirmed</span>;
      case 'too-old-no-patch':
        return <span className="text-[#C96B00] font-semibold">Too old (no update exists)</span>;
      default:
        return <span className="text-[#6E6E73]">Not needed</span>;
    }
  };

  const plainSoftwareLabel = (fw: string, runtime: string) => {
    if (fw.startsWith('KartWeb')) return `Affected Web Software (${fw})`;
    return `Different Software (${runtime.split('/')[0].trim()})`;
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#FF3B30]/10 text-[#FF3B30] text-[11px] font-semibold mb-1.5">
          <AlertOctagon className="w-3.5 h-3.5" />
          09:00 Day 1 → 09:00 Day 2 · 200 KartNest Applications
        </div>
        <h1 className="text-[26px] font-semibold tracking-[-0.025em] text-[#1D1D1F]">
          The CISO Challenge: 200 Apps, First 24 Hours
        </h1>
        <p className="text-[14px] text-[#6E6E73] mt-1">
          Complete each phase in order: 1. Tick affected apps · 2. Order &amp; choose fix route · 3. Brief the CTO.
        </p>
      </div>

      {/* 3-Phase Stepper with Green Checkmarks */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        {[
          { num: 1 as const, title: '1. List & Tick Affected', desc: `${orderedIds.length} ticked`, done: phase1Done },
          { num: 2 as const, title: '2. Order & Fix Route', desc: 'Rank & pick route', done: phase2Done },
          { num: 3 as const, title: '3. Ownership & CTO', desc: '2-line update & submit', done: evaluation.cisoSubmitted },
        ].map((p) => {
          const active = phase === p.num;
          return (
            <button
              key={p.num}
              onClick={() => setPhase(p.num)}
              className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer flex items-center justify-between gap-2 ${
                active
                  ? 'border-[#0071E3] bg-[#0071E3]/[0.06] shadow-2xs'
                  : p.done
                  ? 'border-[#34C759]/30 bg-[#34C759]/[0.05]'
                  : 'border-black/[0.07] bg-white hover:bg-[#FBFBFD]'
              }`}
            >
              <div>
                <div className={`text-[13px] font-semibold ${active ? 'text-[#0071E3]' : 'text-[#1D1D1F]'}`}>
                  {p.title}
                </div>
                <div className="text-[11.5px] text-[#6E6E73] mt-0.5">{p.desc}</div>
              </div>
              {p.done && <CheckCircle2 className="w-4.5 h-4.5 text-[#34C759] shrink-0" />}
            </button>
          );
        })}
      </div>

      {/* PHASE 1: SIMPLE TICK-BOX LIST */}
      {phase === 1 && (
        <div className="apple-card rounded-2xl overflow-hidden">
          {phase1Anim ? (
            <div className="p-12 bg-[#34C759]/[0.12] flex flex-col items-center justify-center text-center space-y-3 animate-green-pop min-h-[340px]">
              <div className="w-16 h-16 rounded-full bg-[#34C759] text-white flex items-center justify-center shadow-lg animate-check-bounce">
                <CheckCircle2 className="w-9 h-9" />
              </div>
              <div className="text-[20px] font-semibold text-[#1D8F3A]">
                Phase 1 Complete!
              </div>
              <p className="text-[13.5px] text-[#1D1D1F] max-w-md">
                You identified all 3 KartNest apps needing action (Storefront, Partner Booking awaiting restart, and Docs Wiki).
              </p>
              <div className="text-[12px] font-medium text-[#1D8F3A]">
                Moving to Phase 2 (Order &amp; Fix Route)...
              </div>
            </div>
          ) : (
            <div className="p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-[16px] font-semibold text-[#1D1D1F]">
                    Phase 1 · Tick Only the Apps That Need Action
                  </h2>
                  <p className="text-[12.5px] text-[#6E6E73] mt-0.5">
                    Click any row (or tick its box) to mark it affected. Watch out for apps installed but <strong>not restarted</strong>.
                  </p>
                </div>
                <button
                  onClick={() => {
                    const next = !aiShortlistActive;
                    setAiShortlistActive(next);
                    if (next) {
                      setAnalystDrawerOpen(true);
                      sendClass2Prompt(
                        'From the application list, name every application that uses the affected software.',
                        'KartNest Customer Portal'
                      );
                    }
                  }}
                  className={`px-4 py-2 rounded-xl text-[12.5px] font-medium inline-flex items-center gap-2 shrink-0 cursor-pointer transition-all ${
                    aiShortlistActive
                      ? 'bg-[#5E5CE6] text-white shadow-xs'
                      : 'bg-[#1D1D1F] hover:bg-[#3A3A3C] text-white'
                  }`}
                >
                  <Sparkles className="w-4 h-4" />
                  {aiShortlistActive
                    ? `Showing AI Candidates (${filteredApps.length})`
                    : 'Ask AI to Filter Candidates'}
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-[#86868B] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Search 200 apps..."
                      className="pl-8 pr-3 py-1.5 rounded-lg border border-black/[0.1] bg-[#FBFBFD] text-[12.5px] w-52 focus:outline-none focus:ring-2 focus:ring-[#0071E3]/30"
                    />
                  </div>

                  <select
                    value={exposureFilter}
                    onChange={(e) => setExposureFilter(e.target.value)}
                    className="px-3 py-1.5 rounded-lg border border-black/[0.1] bg-[#FBFBFD] text-[12.5px]"
                  >
                    <option value="all">All Exposures</option>
                    <option value="public-internet">Open to Public</option>
                    <option value="internal-vpc">Internal Only</option>
                    <option value="decommissioned">Never Switched On</option>
                  </select>
                </div>

                <div className="text-[12px] text-[#6E6E73] tabular-nums">
                  Ticked: <strong className="text-[#0071E3]">{orderedIds.length}</strong>
                </div>
              </div>

              <div className="max-h-96 overflow-y-auto rounded-xl border border-black/[0.07]">
                <table className="w-full text-left text-[12.5px]">
                  <thead className="bg-[#F5F5F7] text-[#6E6E73] sticky top-0">
                    <tr>
                      <th className="px-3.5 py-2.5 w-12">Tick</th>
                      <th className="px-3.5 py-2.5 font-semibold">Application</th>
                      <th className="px-3.5 py-2.5 font-semibold">Software</th>
                      <th className="px-3.5 py-2.5 font-semibold">Update &amp; Restart</th>
                      <th className="px-3.5 py-2.5 font-semibold">Public?</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-black/[0.05] bg-white">
                    {filteredApps.slice(0, 50).map((app) => {
                      const checked = orderedIds.includes(app.id);
                      return (
                        <tr
                          key={app.id}
                          onClick={() => toggleApp(app.id)}
                          className={`cursor-pointer transition-colors ${
                            checked ? 'bg-[#0071E3]/[0.07]' : 'hover:bg-black/[0.02]'
                          }`}
                        >
                          <td className="px-3.5 py-2.5">
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => {}}
                              className="w-4 h-4 accent-[#0071E3] cursor-pointer"
                            />
                          </td>
                          <td className="px-3.5 py-2.5">
                            <div className="font-semibold text-[#1D1D1F]">{app.name}</div>
                            <div className="text-[11px] text-[#86868B]">{app.ownerTeam}</div>
                          </td>
                          <td className="px-3.5 py-2.5">
                            {plainSoftwareLabel(app.frameworkVersion, app.runtime)}
                          </td>
                          <td className="px-3.5 py-2.5">{updateStatusLabel(app.updateStatus)}</td>
                          <td className="px-3.5 py-2.5">
                            {app.exposure === 'public-internet' ? (
                              <span className="text-[#FF3B30] font-semibold">Yes</span>
                            ) : app.exposure === 'decommissioned' ? (
                              <span className="text-[#86868B]">Off</span>
                            ) : (
                              <span>No</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {phase1Feedback && (
                <div className="p-3.5 rounded-xl bg-[#FF9500]/[0.08] border border-[#FF9500]/30 flex items-start gap-2.5 text-[12.5px] text-[#1D1D1F]">
                  <ShieldAlert className="w-4.5 h-4.5 text-[#C96B00] shrink-0 mt-0.5" />
                  <span>{phase1Feedback}</span>
                </div>
              )}

              <div className="flex justify-end pt-2">
                <button
                  onClick={validatePhase1}
                  className="px-5 py-2.5 rounded-xl bg-[#0071E3] hover:bg-[#0066CC] text-white text-[13px] font-medium cursor-pointer"
                >
                  Confirm Selected Apps &amp; Continue
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* PHASE 2: ORDER & FIX ROUTE ONLY */}
      {phase === 2 && (
        <div className="apple-card rounded-2xl overflow-hidden">
          {phase2Anim ? (
            <div className="p-12 bg-[#34C759]/[0.12] flex flex-col items-center justify-center text-center space-y-3 animate-green-pop min-h-[340px]">
              <div className="w-16 h-16 rounded-full bg-[#34C759] text-white flex items-center justify-center shadow-lg animate-check-bounce">
                <CheckCircle2 className="w-9 h-9" />
              </div>
              <div className="text-[20px] font-semibold text-[#1D8F3A]">
                Phase 2 Complete!
              </div>
              <p className="text-[13.5px] text-[#1D1D1F] max-w-md">
                Right priority order and fix routes chosen: Storefront (#1 Update now), Partner Booking (#2 Restart), Docs Wiki (#3 Plan upgrade).
              </p>
              <div className="text-[12px] font-medium text-[#1D8F3A]">
                Moving to Phase 3 (Ownership &amp; CTO Update)...
              </div>
            </div>
          ) : (
            <div className="p-6 space-y-4">
              <div>
                <h2 className="text-[16px] font-semibold text-[#1D1D1F]">
                  Phase 2 · Put Affected Apps in Order &amp; Choose Fix Route
                </h2>
                <p className="text-[12.5px] text-[#6E6E73] mt-0.5">
                  Use the arrows to order #1 (most urgent) to #3, and pick the right Fix Route for each app.
                </p>
              </div>

              {orderedIds.length === 0 ? (
                <div className="p-6 rounded-xl bg-[#FBFBFD] border border-black/[0.06] text-center space-y-3">
                  <p className="text-[13px] text-[#6E6E73]">
                    No apps ticked yet. Go back to Phase 1 and tick the affected apps.
                  </p>
                  <button
                    onClick={() => setPhase(1)}
                    className="px-4 py-2 rounded-xl bg-[#0071E3] text-white text-[12.5px] font-medium cursor-pointer"
                  >
                    Back to Phase 1
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {orderedIds.map((id, idx) => {
                    const app = apps200.find((a) => a.id === id);
                    if (!app) return null;
                    return (
                      <div
                        key={app.id}
                        className="p-4 rounded-xl border border-black/[0.08] bg-[#FBFBFD] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                      >
                        <div className="flex items-center gap-3">
                          <span className="w-7 h-7 rounded-full bg-[#1D1D1F] text-white text-[12px] font-semibold flex items-center justify-center tabular-nums shrink-0">
                            #{idx + 1}
                          </span>
                          <div>
                            <div className="text-[14px] font-semibold text-[#1D1D1F]">{app.name}</div>
                            <div className="text-[11.5px] text-[#6E6E73]">
                              {app.exposure === 'public-internet' ? 'Open to Public' : 'Internal Only'} ·{' '}
                              {updateStatusLabel(app.updateStatus)}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2.5 shrink-0">
                          <select
                            value={actionRoutes[app.id] ?? 'none'}
                            onChange={(e) => {
                              setPhase2Feedback(null);
                              setActionRoutes((p) => ({ ...p, [app.id]: e.target.value }));
                            }}
                            className="px-3 py-1.5 rounded-lg border border-black/[0.1] bg-white text-[12.5px] font-medium"
                          >
                            <option value="none">Choose fix route...</option>
                            <option value="update-now">Update now</option>
                            <option value="restart">Finish job by restarting</option>
                            <option value="plan-upgrade">Plan an upgrade</option>
                          </select>

                          <button
                            onClick={() => moveOrder(idx, -1)}
                            disabled={idx === 0}
                            className="p-1.5 rounded-lg border border-black/[0.08] bg-white disabled:opacity-35 cursor-pointer"
                            title="Move up"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => moveOrder(idx, 1)}
                            disabled={idx === orderedIds.length - 1}
                            className="p-1.5 rounded-lg border border-black/[0.08] bg-white disabled:opacity-35 cursor-pointer"
                            title="Move down"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {phase2Feedback && (
                <div className="p-3.5 rounded-xl bg-[#FF9500]/[0.08] border border-[#FF9500]/30 flex items-start gap-2.5 text-[12.5px] text-[#1D1D1F]">
                  <ShieldAlert className="w-4.5 h-4.5 text-[#C96B00] shrink-0 mt-0.5" />
                  <span>{phase2Feedback}</span>
                </div>
              )}

              <div className="flex items-center justify-between pt-2">
                <button
                  onClick={() => setPhase(1)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-black/[0.1] bg-white text-[12.5px] font-medium cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Back to Phase 1
                </button>
                <button
                  onClick={validatePhase2}
                  className="px-5 py-2.5 rounded-xl bg-[#0071E3] hover:bg-[#0066CC] text-white text-[13px] font-medium cursor-pointer"
                >
                  Confirm Order &amp; Fix Routes
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* PHASE 3: OWNERSHIP + 2-LINE CTO UPDATE */}
      {phase === 3 && (
        <div className="apple-card rounded-2xl p-6 space-y-5">
          <div>
            <h2 className="text-[16px] font-semibold text-[#1D1D1F]">
              Phase 3 · Ownership &amp; Two-Line CTO Status Update
            </h2>
            <p className="text-[12.5px] text-[#6E6E73] mt-0.5">
              Mark what AI did vs. what you owned, and write a two-line update for the CTO.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
            {[
              {
                key: 'inventory-triage',
                title: '1. List Candidates from 200 Apps',
                desc: 'Initial filtering across 200 app inventories.',
              },
              {
                key: 'prod-deploy-order',
                title: '2. Decide Order & Check Restarts',
                desc: 'Storefront first, Partner Booking restart second.',
              },
              {
                key: 'false-positive-signoff',
                title: '3. Collect Proof & Brief CTO',
                desc: 'Verify evidence before closing each app.',
              },
            ].map((item) => (
              <div
                key={item.key}
                className="p-4 rounded-xl border border-black/[0.07] bg-[#FBFBFD] flex flex-col justify-between gap-3 h-full"
              >
                <div>
                  <div className="text-[13px] font-semibold text-[#1D1D1F]">{item.title}</div>
                  <div className="text-[11.5px] text-[#6E6E73] mt-0.5">{item.desc}</div>
                </div>
                <div className="grid grid-cols-2 gap-1.5 pt-1">
                  <button
                    onClick={() => {
                      setPhase3Feedback(null);
                      setDelegation((p) => ({ ...p, [item.key]: 'ai' }));
                    }}
                    className={`py-1.5 rounded-lg text-[12px] font-medium inline-flex items-center justify-center gap-1 border cursor-pointer transition-colors ${
                      delegation[item.key] === 'ai'
                        ? 'border-[#5E5CE6] bg-[#5E5CE6]/10 text-[#5E5CE6]'
                        : 'border-black/[0.08] bg-white text-[#6E6E73] hover:bg-black/[0.02]'
                    }`}
                  >
                    <Bot className="w-3.5 h-3.5" />
                    AI Did
                  </button>
                  <button
                    onClick={() => {
                      setPhase3Feedback(null);
                      setDelegation((p) => ({ ...p, [item.key]: 'human' }));
                    }}
                    className={`py-1.5 rounded-lg text-[12px] font-medium inline-flex items-center justify-center gap-1 border cursor-pointer transition-colors ${
                      delegation[item.key] === 'human'
                        ? 'border-[#0071E3] bg-[#0071E3]/10 text-[#0071E3]'
                        : 'border-black/[0.08] bg-white text-[#6E6E73] hover:bg-black/[0.02]'
                    }`}
                  >
                    <Users className="w-3.5 h-3.5" />
                    I Owned
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="space-y-1.5">
            <label className="text-[12.5px] font-semibold text-[#1D1D1F] block">
              Two-Line Status Update for the CISO to Forward to the CTO
            </label>
            <textarea
              value={ctoUpdate}
              onChange={(e) => {
                setCtoUpdate(e.target.value);
                setPhase3Feedback(null);
              }}
              rows={2}
              placeholder="e.g., 3 KartNest apps need action: updating public Storefront now and restarting Partner Booking to activate its patch; planning upgrade for internal Docs Wiki."
              className="w-full rounded-xl border border-black/[0.1] bg-[#FBFBFD] px-3.5 py-2.5 text-[13px]"
            />
          </div>

          {phase3Feedback && (
            <div className="p-3.5 rounded-xl bg-[#FF9500]/[0.08] border border-[#FF9500]/30 flex items-start gap-2.5 text-[12.5px] text-[#1D1D1F]">
              <ShieldAlert className="w-4.5 h-4.5 text-[#C96B00] shrink-0 mt-0.5" />
              <span>{phase3Feedback}</span>
            </div>
          )}

          {evaluation.cisoSubmitted && !phase3Feedback && (
            <div className="p-3.5 rounded-xl bg-[#34C759]/[0.08] border border-[#34C759]/30 flex items-center gap-2 text-[13px] font-semibold text-[#1D8F3A]">
              <CheckCircle2 className="w-4.5 h-4.5 text-[#34C759]" />
              <span>24-Hour CISO Response Plan Submitted!</span>
            </div>
          )}

          <div className="flex items-center justify-between pt-2">
            <button
              onClick={() => setPhase(2)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-black/[0.1] bg-white text-[12.5px] font-medium cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Phase 2
            </button>

            <button
              onClick={handleSubmitFinal}
              className="px-5 py-2.5 rounded-xl bg-[#0071E3] hover:bg-[#0066CC] text-white text-[13px] font-medium cursor-pointer"
            >
              Submit 24-Hour Response Plan
            </button>
          </div>
        </div>
      )}

      <TaskFooter
        prevSection="c2-servers"
        prevLabel="5. Server Status Board"
        nextSection="final-challenge"
        nextLabel="Finish Class 2 · Go to Enterprise Solution"
      />
    </div>
  );
};
