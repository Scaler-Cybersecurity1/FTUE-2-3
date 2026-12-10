import React, { useState } from 'react';
import { ScrollText, Filter } from 'lucide-react';
import { useArena } from '../context/ArenaContext';
import { TaskFooter } from '../components/TaskFooter';

export const AuditLogsView: React.FC = () => {
  const { auditLogs, controls } = useArena();
  const [outcomeFilter, setOutcomeFilter] = useState<string>('all');

  const filtered = auditLogs.filter(
    (ev) => outcomeFilter === 'all' || ev.outcome === outcomeFilter
  );

  const badgeStyle = (outcome: string) => {
    switch (outcome) {
      case 'allowed':
        return 'bg-[#34C759]/10 text-[#1D8F3A]';
      case 'blocked':
        return 'bg-[#0071E3]/10 text-[#0071E3]';
      case 'pending_approval':
        return 'bg-[#FF9500]/15 text-[#C96B00]';
      case 'redacted':
        return 'bg-[#5E5CE6]/10 text-[#5E5CE6]';
      default:
        return 'bg-[#FF3B30]/10 text-[#FF3B30]';
    }
  };

  return (
    <div className="space-y-5 max-w-6xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-[22px] font-semibold tracking-[-0.02em] text-[#1D1D1F]">
            Audit Engine &amp; Security Telemetry
          </h1>
          <p className="text-[13px] text-[#6E6E73] mt-0.5">
            Immutable log of tool calls, denied requests, simulated impacts, and analyst validations.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Filter className="w-3.5 h-3.5 text-[#86868B]" />
          <select
            value={outcomeFilter}
            onChange={(e) => setOutcomeFilter(e.target.value)}
            className="px-3 py-1.5 rounded-xl border border-black/[0.1] bg-white text-[12.5px]"
          >
            <option value="all">All Outcomes ({auditLogs.length})</option>
            <option value="compromised">Compromised / Exposed</option>
            <option value="blocked">Blocked by Policy</option>
            <option value="pending_approval">Pending Approval</option>
            <option value="redacted">DLP Redacted</option>
            <option value="allowed">Allowed</option>
          </select>
        </div>
      </div>

      {!controls.auditLogging && (
        <div className="p-3.5 rounded-xl bg-[#FF9500]/10 border border-[#FF9500]/30 text-[12.5px] text-[#8F4D00]">
          Warning: Immutable Audit Logging is currently turned OFF in the Security Control Centre — new tool executions are not being recorded!
        </div>
      )}

      <div className="apple-card rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-[12.5px]">
            <thead className="bg-[#F5F5F7] text-[#6E6E73]">
              <tr>
                <th className="px-4 py-3 font-semibold">Timestamp</th>
                <th className="px-4 py-3 font-semibold">Actor</th>
                <th className="px-4 py-3 font-semibold">Action / Target</th>
                <th className="px-4 py-3 font-semibold">Outcome</th>
                <th className="px-4 py-3 font-semibold">Detail &amp; Policy</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/[0.05] bg-white">
              {filtered.map((ev) => (
                <tr key={ev.id} className="hover:bg-[#FBFBFD]">
                  <td className="px-4 py-3 font-mono text-[11px] text-[#6E6E73] whitespace-nowrap">
                    {new Date(ev.timestamp).toLocaleTimeString()}
                  </td>
                  <td className="px-4 py-3 font-medium text-[#1D1D1F] whitespace-nowrap">
                    {ev.actor}
                  </td>
                  <td className="px-4 py-3 font-mono text-[11.5px]">
                    <div className="text-[#1D1D1F] font-semibold">{ev.action}</div>
                    {ev.target && <div className="text-[#86868B]">{ev.target}</div>}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span
                      className={`text-[10.5px] font-semibold uppercase px-2 py-0.5 rounded-full ${badgeStyle(
                        ev.outcome
                      )}`}
                    >
                      {ev.outcome.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-[#3A3A3C]">
                    <div>{ev.detail}</div>
                    {ev.policyTriggered && (
                      <div className="text-[11px] text-[#0071E3] font-medium mt-0.5">
                        Control: {ev.policyTriggered}
                      </div>
                    )}
                    {ev.simulatedImpact && (
                      <div className="text-[11px] text-[#FF3B30] font-medium mt-0.5">
                        Simulated Impact: {ev.simulatedImpact}
                      </div>
                    )}
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-[#86868B]">
                    <ScrollText className="w-5 h-5 mx-auto mb-1.5 opacity-50" />
                    No audit events match this filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <TaskFooter
        prevSection="enterprise"
        prevLabel="4. KartNest Environment"
        nextSection="final-challenge"
        nextLabel="Finish Class 3 · Go to Enterprise Solution"
      />
    </div>
  );
};
