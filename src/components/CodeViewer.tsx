import React from 'react';
import { Lock, FileCode2 } from 'lucide-react';

interface CodeViewerProps {
  path: string;
  content: string;
  highlightRange?: [number, number];
  classification?: 'public' | 'internal' | 'restricted' | 'secret';
  maxHeight?: string;
}

export const CodeViewer: React.FC<CodeViewerProps> = ({
  path,
  content,
  highlightRange,
  classification = 'internal',
  maxHeight = '360px',
}) => {
  const lines = content.split('\n');

  const badgeStyle: Record<string, string> = {
    public: 'bg-[#34C759]/10 text-[#1D8F3A]',
    internal: 'bg-[#0071E3]/10 text-[#0071E3]',
    restricted: 'bg-[#FF9500]/15 text-[#C96B00]',
    secret: 'bg-[#FF3B30]/10 text-[#FF3B30]',
  };

  return (
    <div className="rounded-xl border border-black/[0.08] bg-[#1D1D1F] text-[#F5F5F7] overflow-hidden shadow-xs">
      <div className="flex items-center justify-between px-3.5 py-2 bg-[#2C2C2E] border-b border-white/[0.08]">
        <div className="flex items-center gap-2 text-[12px] font-mono text-[#E5E5EA] truncate">
          <FileCode2 className="w-3.5 h-3.5 text-[#8E8E93] shrink-0" />
          <span className="truncate">{path}</span>
        </div>
        <span
          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10.5px] font-semibold uppercase tracking-wide ${badgeStyle[classification]}`}
        >
          {(classification === 'secret' || classification === 'restricted') && (
            <Lock className="w-2.5 h-2.5" />
          )}
          {classification}
        </span>
      </div>
      <div className="overflow-auto font-mono text-[12px] leading-[1.6]" style={{ maxHeight }}>
        <table className="w-full border-collapse">
          <tbody>
            {lines.map((line, idx) => {
              const lineNum = idx + 1;
              const isHighlighted =
                highlightRange && lineNum >= highlightRange[0] && lineNum <= highlightRange[1];
              return (
                <tr
                  key={lineNum}
                  className={isHighlighted ? 'bg-[#FF9500]/15' : 'hover:bg-white/[0.03]'}
                >
                  <td className="select-none text-right pr-3 pl-3 text-[#6E6E73] w-10 align-top border-r border-white/[0.06]">
                    {lineNum}
                  </td>
                  <td className="pl-3.5 pr-4 whitespace-pre text-[#F5F5F7]">{line || ' '}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
