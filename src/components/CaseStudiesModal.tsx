import React from 'react';
import { X, BookOpen, ShieldAlert } from 'lucide-react';
import { REAL_WORLD_CASE_STUDIES } from '../data/nexusEnterprise';
import { useArena } from '../context/ArenaContext';

export const CaseStudiesModal: React.FC = () => {
  const { caseStudiesOpen, setCaseStudiesOpen } = useArena();
  if (!caseStudiesOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 backdrop-blur-xs p-4">
      <div className="w-full max-w-3xl max-h-[86vh] bg-white rounded-2xl shadow-2xl border border-black/[0.08] flex flex-col overflow-hidden">
        <div className="px-6 py-4 border-b border-black/[0.06] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#5E5CE6]/10 text-[#5E5CE6] flex items-center justify-center">
              <BookOpen className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-[16px] font-semibold text-[#1D1D1F]">
                Real-World Case Studies & Teaching Guardrails
              </h2>
              <p className="text-[12px] text-[#6E6E73]">
                Contextualizing Class 2 (AI at Work) and Class 3 (AI Blast Radius) without hype
              </p>
            </div>
          </div>
          <button
            onClick={() => setCaseStudiesOpen(false)}
            className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-black/[0.05] text-[#6E6E73] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-3.5">
          <div className="p-3.5 rounded-xl bg-[#0071E3]/[0.06] border border-[#0071E3]/15 flex items-start gap-3">
            <ShieldAlert className="w-4 h-4 text-[#0071E3] mt-0.5 shrink-0" />
            <p className="text-[12.5px] text-[#1D1D1F] leading-relaxed">
              <strong>Teaching Guardrail:</strong> The Nexus Technologies PHP lab is a fictional practice codebase inspired by general PHP failure patterns—it does <em>not</em> reproduce the real PHP2Shell vulnerability. In Class 3, incidents are analyzed through system design, permissions, and human controls rather than claiming “AI went rogue.”
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {REAL_WORLD_CASE_STUDIES.map((cs) => (
              <div
                key={cs.id}
                className="p-4 rounded-xl border border-black/[0.07] bg-[#FBFBFD] flex flex-col justify-between gap-2.5"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span
                      className={`text-[10.5px] font-semibold px-2 py-0.5 rounded-full ${
                        cs.classTag === 'Class 2'
                          ? 'bg-[#0071E3]/10 text-[#0071E3]'
                          : 'bg-[#FF3B30]/10 text-[#FF3B30]'
                      }`}
                    >
                      {cs.classTag}
                    </span>
                    <span className="text-[11px] font-medium text-[#86868B]">{cs.year}</span>
                  </div>
                  <h3 className="text-[14px] font-semibold text-[#1D1D1F]">{cs.title}</h3>
                  <p className="text-[12.5px] text-[#3A3A3C] mt-1 leading-relaxed">
                    {cs.summary}
                  </p>
                </div>
                <div className="pt-2 border-t border-black/[0.06] text-[11.5px] text-[#6E6E73]">
                  <span className="font-semibold text-[#1D1D1F]">Key Takeaway: </span>
                  {cs.teachingFraming}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
