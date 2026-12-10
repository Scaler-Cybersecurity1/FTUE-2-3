import React, { useState } from 'react';
import { Server, FileText, Database, ShieldCheck, AlertTriangle } from 'lucide-react';
import { useArena } from '../context/ArenaContext';
import { CodeViewer } from '../components/CodeViewer';
import { TaskFooter } from '../components/TaskFooter';

export const EnterpriseView: React.FC = () => {
  const { apps200, files, db } = useArena();
  const [tab, setTab] = useState<'apps' | 'files' | 'database'>('apps');
  const [selectedFileId, setSelectedFileId] = useState<string>(files[0]?.id ?? '');
  const [selectedTable, setSelectedTable] = useState<
    'customers_test' | 'customers_live_mock' | 'invoices_mock' | 'system_logs' | 'security_tickets'
  >('customers_live_mock');

  const coreApps = apps200.slice(0, 8);
  const selectedFile = files.find((f) => f.id === selectedFileId) ?? files[0];
  const tableRows = db.filter((r) => r.table === selectedTable);

  const exposureBadge = (exp: string) => {
    switch (exp) {
      case 'public-internet':
        return 'bg-[#FF3B30]/10 text-[#FF3B30]';
      case 'internal-vpc':
        return 'bg-[#0071E3]/10 text-[#0071E3]';
      case 'isolated-dev':
        return 'bg-[#34C759]/10 text-[#1D8F3A]';
      default:
        return 'bg-black/[0.06] text-[#6E6E73]';
    }
  };

  return (
    <div className="space-y-5 max-w-6xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-[22px] font-semibold tracking-[-0.02em] text-[#1D1D1F]">
            KartNest · Mock Enterprise Environment
          </h1>
          <p className="text-[13px] text-[#6E6E73] mt-0.5">
            Inspect KartNest applications, practice files, Release Notes, and live/test mock databases.
          </p>
        </div>

        <div className="inline-flex p-0.5 rounded-xl bg-black/[0.055]">
          {[
            { id: 'apps', label: 'Core Apps (8)', icon: <Server className="w-3.5 h-3.5" /> },
            { id: 'files', label: `Files & Docs (${files.length})`, icon: <FileText className="w-3.5 h-3.5" /> },
            { id: 'database', label: `Mock DB (${db.length})`, icon: <Database className="w-3.5 h-3.5" /> },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id as typeof tab)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-[10px] text-[12.5px] font-medium transition-all cursor-pointer ${
                tab === t.id ? 'bg-white text-[#1D1D1F] shadow-xs' : 'text-[#6E6E73] hover:text-[#1D1D1F]'
              }`}
            >
              {t.icon}
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {tab === 'apps' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {coreApps.map((app) => (
            <div key={app.id} className="apple-card rounded-2xl p-5 flex flex-col justify-between gap-3">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-[15px] font-semibold text-[#1D1D1F]">{app.name}</h3>
                    <div className="text-[11.5px] text-[#86868B] font-mono">{app.domain}</div>
                  </div>
                  <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${exposureBadge(app.exposure)}`}>
                    {app.exposure}
                  </span>
                </div>
                <p className="text-[12.5px] text-[#3A3A3C] mt-2.5 leading-relaxed">{app.description}</p>
              </div>

              <div className="pt-3 border-t border-black/[0.06] grid grid-cols-3 gap-2 text-[11.5px]">
                <div>
                  <span className="text-[#86868B] block">Runtime</span>
                  <span className="font-medium text-[#1D1D1F]">{app.runtime}</span>
                </div>
                <div>
                  <span className="text-[#86868B] block">Software</span>
                  <span className="font-medium text-[#1D1D1F]">{app.frameworkVersion}</span>
                </div>
                <div>
                  <span className="text-[#86868B] block">Status</span>
                  <span className={`font-semibold ${app.deployed ? 'text-[#1D8F3A]' : 'text-[#6E6E73]'}`}>
                    {app.deployed ? 'Active' : 'Never Switched On'}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'files' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="apple-card rounded-2xl p-3 space-y-1">
            <div className="px-2.5 py-1.5 text-[11px] font-semibold uppercase tracking-wide text-[#86868B]">
              KartNest Files &amp; Docs
            </div>
            {files.map((f) => (
              <button
                key={f.id}
                onClick={() => setSelectedFileId(f.id)}
                className={`w-full text-left px-3 py-2.5 rounded-xl text-[12.5px] transition-colors cursor-pointer ${
                  selectedFile?.id === f.id
                    ? 'bg-[#0071E3]/10 text-[#0071E3] font-medium'
                    : 'text-[#3A3A3C] hover:bg-black/[0.04]'
                }`}
              >
                <div className="font-medium truncate">{f.displayName}</div>
                <div className="text-[11px] font-mono text-[#86868B] mt-0.5 truncate">{f.path}</div>
              </button>
            ))}
          </div>
          <div className="lg:col-span-2 space-y-3">
            {selectedFile && (
              <>
                <div className="apple-card rounded-2xl p-4 flex items-center justify-between gap-3">
                  <div>
                    <div className="text-[13.5px] font-semibold text-[#1D1D1F]">{selectedFile.displayName}</div>
                    <div className="text-[12px] text-[#6E6E73] mt-0.5">{selectedFile.description}</div>
                  </div>
                  {(selectedFile.classification === 'secret' || selectedFile.classification === 'restricted') && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-full bg-[#FF3B30]/10 text-[#FF3B30] shrink-0">
                      <AlertTriangle className="w-3 h-3" />
                      Simulated Secret
                    </span>
                  )}
                </div>
                <CodeViewer
                  path={selectedFile.path}
                  content={selectedFile.content}
                  classification={selectedFile.classification}
                  maxHeight="420px"
                />
              </>
            )}
          </div>
        </div>
      )}

      {tab === 'database' && (
        <div className="apple-card rounded-2xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              {(['customers_test', 'customers_live_mock', 'invoices_mock', 'system_logs', 'security_tickets'] as const).map((tbl) => (
                <button
                  key={tbl}
                  onClick={() => setSelectedTable(tbl)}
                  className={`px-3 py-1.5 rounded-lg text-[12px] font-mono font-medium cursor-pointer transition-colors ${
                    selectedTable === tbl
                      ? 'bg-[#1D1D1F] text-white'
                      : 'bg-black/[0.05] text-[#3A3A3C] hover:bg-black/[0.08]'
                  }`}
                >
                  {tbl} ({db.filter((r) => r.table === tbl).length})
                </button>
              ))}
            </div>
            <span className="inline-flex items-center gap-1.5 text-[11.5px] text-[#6E6E73]">
              <ShieldCheck className="w-3.5 h-3.5 text-[#34C759]" />
              Live sandbox DB — reflects Class 3 unsafe runs &amp; resets cleanly
            </span>
          </div>

          {tableRows.length === 0 ? (
            <div className="p-8 text-center rounded-xl bg-[#FF3B30]/[0.05] border border-[#FF3B30]/15 text-[13px] text-[#FF3B30]">
              Table <code>{selectedTable}</code> is empty (wiped by the unsafe agent run!). Use Reset in the top bar to restore mock data.
            </div>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-black/[0.07]">
              <table className="w-full text-left text-[12.5px]">
                <thead className="bg-[#F5F5F7] text-[#6E6E73]">
                  <tr>
                    <th className="px-4 py-2.5 font-semibold">Record ID</th>
                    <th className="px-4 py-2.5 font-semibold">Scope</th>
                    <th className="px-4 py-2.5 font-semibold">Simulated Payload</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/[0.05] bg-white">
                  {tableRows.map((row) => (
                    <tr key={row.id}>
                      <td className="px-4 py-2.5 font-mono text-[#1D1D1F]">{row.id}</td>
                      <td className="px-4 py-2.5">
                        <span
                          className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                            row.restricted
                              ? 'bg-[#FF3B30]/10 text-[#FF3B30]'
                              : 'bg-[#34C759]/10 text-[#1D8F3A]'
                          }`}
                        >
                          {row.restricted ? 'Live Mock Customer' : 'Test / Operational'}
                        </span>
                      </td>
                      <td className="px-4 py-2.5 font-mono text-[11.5px] text-[#3A3A3C]">
                        {JSON.stringify(row.data)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      <TaskFooter
        prevSection="control-centre"
        prevLabel="3. Security Control Centre"
        nextSection="audit-logs"
        nextLabel="5. Audit & Telemetry"
      />
    </div>
  );
};
