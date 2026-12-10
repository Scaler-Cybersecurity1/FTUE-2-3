import React from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useArena } from '../context/ArenaContext';
import { NavSection } from '../types/arena';

interface TaskFooterProps {
  prevSection?: NavSection;
  prevLabel?: string;
  nextSection?: NavSection;
  nextLabel?: string;
}

export const TaskFooter: React.FC<TaskFooterProps> = ({
  prevSection,
  prevLabel,
  nextSection,
  nextLabel,
}) => {
  const { setActiveSection } = useArena();

  return (
    <div className="pt-4 mt-6 border-t border-black/[0.06] flex flex-wrap items-center justify-between gap-3">
      <div>
        {prevSection && prevLabel && (
          <button
            onClick={() => setActiveSection(prevSection)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-black/[0.09] bg-white hover:bg-black/[0.03] text-[13px] font-medium text-[#1D1D1F] cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-[#6E6E73]" />
            <span>{prevLabel}</span>
          </button>
        )}
      </div>

      <div>
        {nextSection && nextLabel && (
          <button
            onClick={() => setActiveSection(nextSection)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0071E3] hover:bg-[#0066CC] text-white text-[13px] font-medium shadow-xs cursor-pointer"
          >
            <span>{nextLabel}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  );
};
