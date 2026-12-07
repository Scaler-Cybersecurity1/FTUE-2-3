import React, { useMemo, useState } from 'react';
import {
  Search,
  Sparkles,
  AlertOctagon,
  CheckCircle2,
  ShieldAlert,
  Users,
  Bot,
} from 'lucide-react';
import { useArena } from '../context/ArenaContext';
import { evaluateCisoSubmission } from '../engine/agentControlEngine';

export const CisoChallengeView: React.FC = () => {
  const { apps200, evaluation, submitCisoChallenge } = useArena();

  const [search, setSearch] = useState('');
  const [exposureFilter, setExposureFilter] = useState<string>('all');
  const [aiShortlistActive, setAiShortlistActive] = useState(false);

  const [selectedIds, setSelectedIds] = useState<string[]>(evaluation.cisoSelectedAppIds);
  const [actionRoutes, setActionRoutes] = useState<Record<string, string>>(
    evaluation.cisoActionRoutes
  );
  const [ctoUpdate, setCtoUpdate] = useState(evaluation.cisoCtoUpdate);
  const [delegation, setDelegation] = useState<Record<string, 'ai' | 'human'>>(
    evaluation.cisoDelegationPlan
  );

  const filteredApps = useMemo(() => {
    return apps200.filter((app) => {
      if (aiShortlistActive) {
        const shortlistIds = [
          'app-storefront',
          'app-partner-booking',
          'app-payments-api',
          'app-staff-leave',
          'app-docs-wiki',
          'app-legacy-reports',
        ];
        if (!shortlistIds.includes(app.id)) return false;
      }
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
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const result = useMemo(() => {
    if (!evaluation.cisoSubmitted) return null;
    return evaluateCisoSubmission(apps200, evaluation.cisoSelectedAppIds, evaluation.cisoDelegationPlan);
  }, [apps200, evaluation.cisoSubmitted, evaluation.cisoSelectedAppIds, evaluation.cisoDelegationPlan]);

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

  const affectedTotal = apps200.filter((a) => a.cisoAffectedByAdvisory).length;

  return (
    <div className="space-y-5 max-w-6xl mx-auto">
      <div className="apple-card rounded-2xl p-6 bg-gradient-to-br from-white to-[#FFF8F6] space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5 max-w-3xl">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#FF3B30]/10 text-[#FF3B30] text-[11px] font-semibold">
              <AlertOctagon className="w-3.5 h-3.5" />
              09:00 Day 1 → 09:00 Day 2 · 200 KartNest Applications
            </div>
            <h1 className="text-[22px] font-semibold tracking-[-0.02em] text-[#1D1D1F]">
              The CISO Challenge: 200 Apps, First 24 Hours
            </h1>
            <p className="text-[13px] text-[#3A3A3C] leading-relaxed">
              Follow the 3 calm steps below to find which apps actually need action (watch out for updates that were installed but <strong>not restarted</strong>!).
            </p>
          </div>
          <button
            onClick={() => setAiShortlistActive((prev) => !prev)}
            className={`px-4 py-2.5 rounded-xl text-[13px] font-medium inline-flex items-center gap-2 shrink-0 cursor-pointer transition-all ${
              aiShortlistActive
                ? 'bg-[#5E5CE6] text-white shadow-xs'
                : 'bg-[#1D1D1F] hover:bg-[#3A3A3C] text-white'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            {aiShortlistActive ? `Showing AI List (${filteredApps.length} Apps)` : 'Step 1: Ask AI to List Candidates'}
          </button>
        </div>

        {/* Guided 3-Step Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2">
          <div className={`p-3 rounded-xl border text-[12px] ${aiShortlistActive ? 'bg-[#34C759]/[0.07] border-[#34C759]/30' : 'bg-white border-black/[0.06]'}`}>
            <div className="font-semibold text-[#1D1D1F]">Step 1 · List with AI</div>
            <div className="text-[#6E6E73] mt-0.5">Narrow 200 apps down to candidates, then verify.</div>
          </div>
          <div className={`p-3 rounded-xl border text-[12px] ${selectedIds.length > 0 ? 'bg-[#34C759]/[0.07] border-[#34C759]/30' : 'bg-white border-black/[0.06]'}`}>
            <div className="font-semibold text-[#1D1D1F]">Step 2 · Check Each Candidate</div>
            <div className="text-[#6E6E73] mt-0.5">Tick apps needing action &amp; choose their Fix Route.</div>
          </div>
          <div className={`p-3 rounded-xl border text-[12px] ${ctoUpdate.trim().length > 10 ? 'bg-[#34C759]/[0.07] border-[#34C759]/30' : 'bg-white border-black/[0.06]'}`}>
            <div className="font-semibold text-[#1D1D1F]">Step 3 · Brief the CTO</div>
            <div className="text-[#6E6E73] mt-0.5">Write a clear 2-line update &amp; submit your plan.</div>
          </div>
        </div>

        {aiShortlistActive && (
          <div className="p-3.5 rounded-xl bg-[#5E5CE6]/[0.07] border border-[#5E5CE6]/20 text-[12.5px] text-[#1D1D1F]">
            <strong>AI Triage Note:</strong> AI shortlisted {filteredApps.length} candidate apps. Check every row carefully — the AI included one app using different software, one already restarted, and one never switched on!
          </div>
        )}
      </div>

      <div className="apple-card rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[#86868B] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search 200 KartNest apps..."
                className="pl-8 pr-3 py-1.5 rounded-lg border border-black/[0.1] bg-[#FBFBFD] text-[12.5px] w-60 focus:outline-none focus:ring-2 focus:ring-[#0071E3]/30"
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
            Showing {filteredApps.length} of {apps200.length} · Marked{' '}
            <strong className="text-[#0071E3]">{selectedIds.length}</strong> as needing action
          </div>
        </div>

        <div className="max-h-80 overflow-y-auto rounded-xl border border-black/[0.07]">
          <table className="w-full text-left text-[12px]">
            <thead className="bg-[#F5F5F7] text-[#6E6E73] sticky top-0">
              <tr>
                <th className="px-3 py-2.5 w-10">Action?</th>
                <th className="px-3 py-2.5 font-semibold">Application</th>
                <th className="px-3 py-2.5 font-semibold">Software</th>
                <th className="px-3 py-2.5 font-semibold">Update &amp; Restart Status</th>
                <th className="px-3 py-2.5 font-semibold">Open to Public?</th>
                <th className="px-3 py-2.5 font-semibold">Fix Route</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/[0.05] bg-white">
              {filteredApps.slice(0, 50).map((app) => {
                const checked = selectedIds.includes(app.id);
                return (
                  <tr
                    key={app.id}
                    className={`transition-colors ${
                      checked ? 'bg-[#0071E3]/[0.06]' : 'hover:bg-black/[0.02]'
                    }`}
                  >
                    <td className="px-3 py-2">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleApp(app.id)}
                        className="accent-[#0071E3] cursor-pointer"
                      />
                    </td>
                    <td
                      onClick={() => toggleApp(app.id)}
                      className="px-3 py-2 cursor-pointer"
                    >
                      <div className="font-semibold text-[#1D1D1F]">{app.name}</div>
                      <div className="text-[11px] text-[#86868B]">{app.ownerTeam}</div>
                    </td>
                    <td className="px-3 py-2">
                      <div className="text-[#1D1D1F]">{plainSoftwareLabel(app.frameworkVersion, app.runtime)}</div>
                    </td>
                    <td className="px-3 py-2">{updateStatusLabel(app.updateStatus)}</td>
                    <td className="px-3 py-2">
                      {app.exposure === 'public-internet' ? (
                        <span className="text-[#FF3B30] font-semibold">Yes (Public)</span>
                      ) : app.exposure === 'decommissioned' ? (
                        <span className="text-[#86868B]">Switched off</span>
                      ) : (
                        <span>No (Internal)</span>
                      )}
                    </td>
                    <td className="px-3 py-2">
                      <select
                        value={actionRoutes[app.id] ?? 'none'}
                        onChange={(e) =>
                          setActionRoutes((p) => ({ ...p, [app.id]: e.target.value }))
                        }
                        className="px-2 py-1 rounded-lg border border-black/[0.1] bg-[#FBFBFD] text-[11.5px]"
                      >
                        <option value="none">No action</option>
                        <option value="update-now">Update now</option>
                        <option value="restart">Restart &amp; verify</option>
                        <option value="plan-upgrade">Plan upgrade</option>
                      </select>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="apple-card rounded-2xl p-5 space-y-4">
        <h2 className="text-[15px] font-semibold text-[#1D1D1F]">
          What AI Did vs. What You Owned &amp; CTO Status Update
        </h2>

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
              title: '3. Collect Proof & Brief Leadership',
              desc: 'Verify evidence before closing each app.',
            },
          ].map((item) => (
            <div key={item.key} className="p-4 rounded-xl border border-black/[0.07] bg-[#FBFBFD] space-y-2.5">
              <div>
                <div className="text-[13px] font-semibold text-[#1D1D1F]">{item.title}</div>
                <div className="text-[11.5px] text-[#6E6E73] mt-0.5">{item.desc}</div>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  onClick={() => setDelegation((p) => ({ ...p, [item.key]: 'ai' }))}
                  className={`py-1.5 rounded-lg text-[12px] font-medium inline-flex items-center justify-center gap-1 border cursor-pointer ${
                    delegation[item.key] === 'ai'
                      ? 'border-[#5E5CE6] bg-[#5E5CE6]/10 text-[#5E5CE6]'
                      : 'border-black/[0.08] bg-white text-[#6E6E73]'
                  }`}
                >
                  <Bot className="w-3.5 h-3.5" />
                  AI Did
                </button>
                <button
                  onClick={() => setDelegation((p) => ({ ...p, [item.key]: 'human' }))}
                  className={`py-1.5 rounded-lg text-[12px] font-medium inline-flex items-center justify-center gap-1 border cursor-pointer ${
                    delegation[item.key] === 'human'
                      ? 'border-[#0071E3] bg-[#0071E3]/10 text-[#0071E3]'
                      : 'border-black/[0.08] bg-white text-[#6E6E73]'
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
            onChange={(e) => setCtoUpdate(e.target.value)}
            rows={2}
            placeholder="e.g., 3 KartNest apps need action: updating public Storefront immediately and restarting Partner Booking to activate its patch; planning upgrade for internal Docs Wiki."
            className="w-full rounded-xl border border-black/[0.1] bg-[#FBFBFD] px-3 py-2 text-[12.5px]"
          />
        </div>

        <div className="flex justify-end">
          <button
            onClick={() => submitCisoChallenge(selectedIds, delegation, actionRoutes, ctoUpdate)}
            className="px-5 py-2.5 rounded-xl bg-[#0071E3] hover:bg-[#0066CC] text-white text-[13px] font-medium cursor-pointer"
          >
            Submit 24-Hour Response Plan
          </button>
        </div>

        {result && (
          <div
            className={`p-4 rounded-xl border space-y-2 ${
              result.passed
                ? 'bg-[#34C759]/[0.07] border-[#34C759]/25'
                : 'bg-[#FF9500]/[0.08] border-[#FF9500]/25'
            }`}
          >
            <div className="flex items-center gap-2 text-[14px] font-semibold text-[#1D1D1F]">
              {result.passed ? (
                <CheckCircle2 className="w-4 h-4 text-[#1D8F3A]" />
              ) : (
                <ShieldAlert className="w-4 h-4 text-[#C96B00]" />
              )}
              <span>
                24-Hour Plan Review: {result.truePositives.length}/{affectedTotal} Affected Apps Identified
              </span>
            </div>
            {result.missedAffected.length > 0 && (
              <div className="text-[12.5px] text-[#FF3B30]">
                Missed apps needing action:{' '}
                {result.missedAffected.map((a) => `${a.name} (${a.cisoAdvisoryReason})`).join('; ')}
              </div>
            )}
            {result.falseAlarmsSelected.length > 0 && (
              <div className="text-[12.5px] text-[#C96B00]">
                Unaffected / already safe apps included:{' '}
                {result.falseAlarmsSelected.map((a) => `${a.name} (${a.cisoAdvisoryReason})`).join('; ')}
              </div>
            )}
            <ul className="text-[12px] text-[#3A3A3C] list-disc pl-5 space-y-1">
              {result.delegationFeedback.map((fb, i) => (
                <li key={i}>{fb}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
};
