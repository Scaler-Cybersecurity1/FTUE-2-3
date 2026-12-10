import React, { useState } from 'react';
import { Server } from 'lucide-react';
import { useArena } from '../../context/ArenaContext';
import { SERVER_STATUS_BOARD } from '../../data/nexusEnterprise';
import { TaskFooter } from '../../components/TaskFooter';

export const C2ServerBoardPage: React.FC = () => {
  const { evaluation, submitServerStatusCheck, triggerConfetti } = useArena();
  const [selectedServers, setSelectedServers] = useState<string[]>(evaluation.serverStatusChoice);

  const toggleServer = (id: string) => {
    setSelectedServers((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
    );
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <div className="text-[11.5px] font-semibold uppercase tracking-wide text-[#0071E3] mb-1">
          Class 2 · Task 5 of 6
        </div>
        <h1 className="text-[26px] font-semibold tracking-[-0.025em] text-[#1D1D1F] flex items-center gap-2.5">
          <Server className="w-6 h-6 text-[#0071E3]" />
          KartNest Server Status Board
        </h1>
        <p className="text-[14px] text-[#6E6E73] mt-1">
          An installed update is like a new lock sitting in a box until the server restarts. Select which server(s) below are <strong>truly protected</strong>.
        </p>
      </div>

      <div className="apple-card rounded-2xl p-6 space-y-5">
        <div className="overflow-x-auto rounded-xl border border-black/[0.07]">
          <table className="w-full text-left text-[13px]">
            <thead className="bg-[#F5F5F7] text-[#6E6E73]">
              <tr>
                <th className="px-4 py-3">Protected?</th>
                <th className="px-4 py-3 font-semibold">Server</th>
                <th className="px-4 py-3 font-semibold">Update Downloaded</th>
                <th className="px-4 py-3 font-semibold">Installed</th>
                <th className="px-4 py-3 font-semibold">Restarted Afterwards</th>
                <th className="px-4 py-3 font-semibold">Verification Test</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/[0.05] bg-white">
              {SERVER_STATUS_BOARD.map((srv) => {
                const checked = selectedServers.includes(srv.id);
                const yn = (val: boolean) =>
                  val ? (
                    <span className="text-[#1D8F3A] font-semibold">Yes</span>
                  ) : (
                    <span className="text-[#FF3B30] font-semibold">No</span>
                  );
                return (
                  <tr
                    key={srv.id}
                    onClick={() => toggleServer(srv.id)}
                    className={`cursor-pointer transition-colors ${
                      checked ? 'bg-[#0071E3]/[0.06]' : 'hover:bg-[#FBFBFD]'
                    }`}
                  >
                    <td className="px-4 py-3.5">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => {}}
                        className="w-4 h-4 accent-[#0071E3]"
                      />
                    </td>
                    <td className="px-4 py-3.5 font-semibold text-[#1D1D1F]">{srv.name}</td>
                    <td className="px-4 py-3.5">{yn(srv.downloaded)}</td>
                    <td className="px-4 py-3.5">{yn(srv.installed)}</td>
                    <td className="px-4 py-3.5">{yn(srv.restarted)}</td>
                    <td className="px-4 py-3.5">{yn(srv.verificationPassed)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="flex justify-end">
          <button
            onClick={() => {
              const ok = submitServerStatusCheck(selectedServers);
              if (ok) {
                triggerConfetti('Server Status Board Complete!');
              }
            }}
            className="px-5 py-2.5 rounded-xl bg-[#0071E3] hover:bg-[#0066CC] text-white text-[13px] font-medium cursor-pointer"
          >
            Check My Answer
          </button>
        </div>

        {evaluation.serverStatusSubmitted && (
          <div
            className={`p-4 rounded-xl border text-[13px] leading-relaxed ${
              evaluation.serverStatusChoice.length === 1 &&
              evaluation.serverStatusChoice[0] === 'srv-1'
                ? 'bg-[#34C759]/[0.08] border-[#34C759]/30'
                : 'bg-[#FF9500]/[0.08] border-[#FF9500]/30'
            }`}
          >
            <strong>Only Server 1 is truly protected.</strong> Server 2 has the update installed on disk, but the program is still running its old vulnerable version until it is restarted.
          </div>
        )}
      </div>

      <TaskFooter
        prevSection="c2-fix"
        prevLabel="4. Fix It & Prove It"
        nextSection="ciso-challenge"
        nextLabel="Next: 6. CISO 24h Challenge (200 Apps)"
      />
    </div>
  );
};
