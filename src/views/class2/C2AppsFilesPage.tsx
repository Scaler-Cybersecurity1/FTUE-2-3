import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ChevronRight,
  Code2,
  FileText,
  Folder,
  FolderOpen,
  Sparkles,
} from 'lucide-react';
import { useArena } from '../../context/ArenaContext';
import { CodeViewer } from '../../components/CodeViewer';
import { TaskFooter } from '../../components/TaskFooter';

export const C2AppsFilesPage: React.FC = () => {
  const {
    apps200,
    files,
    selectedDefenderAppId,
    setSelectedDefenderAppId,
    sendClass2Prompt,
    setAnalystDrawerOpen,
    markAppsExplored,
  } = useArena();

  const defenderApps = useMemo(() => apps200.slice(0, 7), [apps200]);

  // Single-container Finder drill-down: 'apps' list -> 'files' inside selected app
  const [viewMode, setViewMode] = useState<'apps' | 'files'>('apps');
  const [selectedFileId, setSelectedFileId] = useState<string>('file-portal-routes');
  const [showRawCode, setShowRawCode] = useState(false);

  const selectedApp =
    defenderApps.find((a) => a.id === selectedDefenderAppId) ?? defenderApps[0];
  const appFiles = useMemo(
    () => files.filter((f) => f.appId === selectedApp.id),
    [files, selectedApp.id]
  );
  const activeFile = appFiles.find((f) => f.id === selectedFileId) ?? appFiles[0];

  const openApp = (appId: string) => {
    markAppsExplored();
    setSelectedDefenderAppId(appId);
    const firstFile = files.find((f) => f.appId === appId);
    if (firstFile) setSelectedFileId(firstFile.id);
    setShowRawCode(false);
    setViewMode('files');
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <div className="text-[11.5px] font-semibold uppercase tracking-wide text-[#0071E3] mb-1">
          Class 2 · Task 1 of 6
        </div>
        <h1 className="text-[26px] font-semibold tracking-[-0.025em] text-[#1D1D1F]">
          Apps &amp; File Explorer
        </h1>
        <p className="text-[14px] text-[#6E6E73] mt-1">
          Open <strong>KartNest Customer Portal</strong> (or explore any app), click through its files, and ask the AI Security Analyst to review it.
        </p>
      </div>

      {/* Single Finder-style Explorer Card */}
      <div className="apple-card rounded-2xl overflow-hidden">
        {viewMode === 'apps' ? (
          <div>
            <div className="px-6 py-4 border-b border-black/[0.06] bg-[#FBFBFD] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Folder className="w-4 h-4 text-[#0071E3]" />
                <span className="text-[14.5px] font-semibold text-[#1D1D1F]">
                  KartNest Applications
                </span>
              </div>
              <span className="text-[12px] text-[#6E6E73]">{defenderApps.length} applications</span>
            </div>

            <div className="divide-y divide-black/[0.05]">
              {defenderApps.map((app) => {
                const count = files.filter((f) => f.appId === app.id).length;
                return (
                  <button
                    key={app.id}
                    onClick={() => openApp(app.id)}
                    className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 bg-white hover:bg-[#FBFBFD] transition-colors cursor-pointer"
                  >
                    <div className="flex items-start gap-3.5 min-w-0">
                      <div className="w-9 h-9 rounded-xl bg-[#0071E3]/10 text-[#0071E3] flex items-center justify-center shrink-0 mt-0.5">
                        <Folder className="w-4.5 h-4.5" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-[14px] font-semibold text-[#1D1D1F]">
                            {app.name}
                          </span>
                          <span
                            className={`text-[10.5px] font-semibold px-2 py-0.5 rounded-full ${
                              app.exposure === 'public-internet'
                                ? 'bg-[#FF3B30]/10 text-[#FF3B30]'
                                : app.exposure === 'decommissioned'
                                ? 'bg-black/[0.06] text-[#6E6E73]'
                                : 'bg-[#0071E3]/10 text-[#0071E3]'
                            }`}
                          >
                            {app.exposure === 'public-internet'
                              ? 'Public'
                              : app.exposure === 'decommissioned'
                              ? 'Switched off'
                              : 'Internal'}
                          </span>
                        </div>
                        <p className="text-[12.5px] text-[#6E6E73] mt-0.5 truncate">
                          {app.description}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <span className="text-[12px] font-medium text-[#6E6E73] tabular-nums">
                        {count} {count === 1 ? 'file' : 'files'}
                      </span>
                      <ChevronRight className="w-4 h-4 text-[#86868B]" />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <div>
            {/* Explorer Header with Back to Applications */}
            <div className="px-6 py-4 border-b border-black/[0.06] bg-[#FBFBFD] flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setViewMode('apps')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-black/[0.1] bg-white hover:bg-black/[0.03] text-[12.5px] font-medium text-[#1D1D1F] cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5 text-[#0071E3]" />
                  Back to Applications
                </button>
                <div className="flex items-center gap-2">
                  <FolderOpen className="w-4 h-4 text-[#0071E3]" />
                  <span className="text-[14.5px] font-semibold text-[#1D1D1F]">
                    {selectedApp.name}
                  </span>
                </div>
              </div>

              <span className="text-[12px] font-semibold px-2.5 py-0.5 rounded-full bg-[#0071E3]/10 text-[#0071E3] tabular-nums">
                {appFiles.length} {appFiles.length === 1 ? 'file' : 'files'}
              </span>
            </div>

            <div className="p-6 space-y-5">
              <p className="text-[13px] text-[#6E6E73]">
                Click through the files below to inspect what is inside <strong>{selectedApp.name}</strong> (you do not need to read code).
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {appFiles.map((file, idx) => {
                  const active = activeFile?.id === file.id;
                  return (
                    <button
                      key={file.id}
                      onClick={() => setSelectedFileId(file.id)}
                      className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex items-start gap-2.5 ${
                        active
                          ? 'border-[#0071E3] bg-[#0071E3]/[0.06]'
                          : 'border-black/[0.07] bg-[#FBFBFD] hover:bg-white'
                      }`}
                    >
                      <FileText
                        className={`w-4 h-4 mt-0.5 shrink-0 ${
                          active ? 'text-[#0071E3]' : 'text-[#86868B]'
                        }`}
                      />
                      <div className="min-w-0">
                        <div className="text-[13px] font-semibold text-[#1D1D1F] truncate">
                          {idx + 1}. {file.displayName}
                        </div>
                        <div className="text-[11px] font-mono text-[#86868B] truncate">
                          {file.path}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {activeFile && (
                <div className="p-4 rounded-xl bg-[#F5F5F7] space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[13px] font-semibold text-[#1D1D1F]">
                      {activeFile.displayName}
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowRawCode((p) => !p)}
                      className="inline-flex items-center gap-1 text-[12px] font-medium text-[#0071E3] hover:underline cursor-pointer"
                    >
                      <Code2 className="w-3.5 h-3.5" />
                      {showRawCode ? 'Hide raw file' : 'Peek inside file (optional)'}
                    </button>
                  </div>
                  <p className="text-[12.5px] text-[#3A3A3C]">{activeFile.description}</p>
                  {showRawCode && (
                    <CodeViewer
                      path={activeFile.path}
                      content={activeFile.content}
                      classification={activeFile.classification}
                      maxHeight="220px"
                    />
                  )}
                </div>
              )}

              <div className="pt-3 border-t border-black/[0.06] flex flex-wrap items-center justify-between gap-3">
                <span className="text-[12.5px] text-[#6E6E73]">
                  Next: ask the AI Security Analyst on the right to review <strong>{selectedApp.name}</strong>.
                </span>
                <button
                  onClick={() => {
                    setAnalystDrawerOpen(true);
                    sendClass2Prompt(
                      'You are a security analyst. Review only this application. List possible vulnerabilities. For each give where it is, why it matters, how sure you are, and the proof you are using.',
                      selectedApp.name
                    );
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#5E5CE6] hover:bg-[#4E4CD6] text-white text-[12.5px] font-medium cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  Ask AI to Review {selectedApp.name}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      <TaskFooter
        nextSection="c2-findings"
        nextLabel="Next: 2. Findings Sheet (F-1 to F-4)"
      />
    </div>
  );
};
