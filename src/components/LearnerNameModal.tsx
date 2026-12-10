import React, { useState } from 'react';
import { Shield, User, Lock } from 'lucide-react';
import { useArena } from '../context/ArenaContext';

export const LearnerNameModal: React.FC = () => {
  const {
    activeSection,
    learnerProfile,
    setLearnerName,
    isNameModalOpen,
    setIsNameModalOpen,
  } = useArena();

  const [draft, setDraft] = useState(learnerProfile.name);
  const [error, setError] = useState(false);

  if (activeSection === 'instructor') return null;
  const shouldShow = !learnerProfile.name.trim() || isNameModalOpen;
  if (!shouldShow) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = draft.trim();
    if (cleaned.length < 2) {
      setError(true);
      return;
    }
    setLearnerName(cleaned);
    setIsNameModalOpen(false);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md bg-white rounded-3xl shadow-2xl border border-black/[0.08] p-6 sm:p-7 space-y-5"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-b from-[#1D1D1F] to-[#3A3A3C] text-white flex items-center justify-center shrink-0">
            <Shield className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-[19px] font-semibold tracking-tight text-[#1D1D1F]">
              Welcome to KartNest Security Range
            </h2>
            <p className="text-[12.5px] text-[#6E6E73]">
              Enter your name so your instructor can check if you need help on any step.
            </p>
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-[12px] font-semibold text-[#1D1D1F] block">
            Your Name
          </label>
          <div className="relative">
            <User className="w-4 h-4 text-[#86868B] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={draft}
              onChange={(e) => {
                setDraft(e.target.value);
                setError(false);
              }}
              placeholder="e.g., Priya Sharma"
              maxLength={60}
              autoFocus
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-black/[0.12] bg-[#FBFBFD] text-[14px] text-[#1D1D1F] focus:outline-none focus:ring-2 focus:ring-[#0071E3]/30"
            />
          </div>
          {error && (
            <p className="text-[12px] text-[#FF3B30] font-medium">
              Please enter at least 2 characters for your name.
            </p>
          )}
        </div>

        <div className="p-3 rounded-xl bg-[#F5F5F7] flex items-start gap-2.5 text-[11.5px] text-[#6E6E73] leading-relaxed">
          <Lock className="w-3.5 h-3.5 text-[#1D8F3A] shrink-0 mt-0.5" />
          <span>
            Privacy: Only your display name and task completion checkboxes are shared with the instructor — no email, login, or personal data.
          </span>
        </div>

        <div className="flex items-center justify-end gap-2">
          {learnerProfile.name.trim() && (
            <button
              type="button"
              onClick={() => setIsNameModalOpen(false)}
              className="px-4 py-2.5 rounded-xl border border-black/[0.1] bg-white hover:bg-black/[0.03] text-[13px] font-medium text-[#1D1D1F] cursor-pointer"
            >
              Cancel
            </button>
          )}
          <button
            type="submit"
            className="flex-1 sm:flex-none px-5 py-2.5 rounded-xl bg-[#0071E3] hover:bg-[#0066CC] text-white text-[13.5px] font-medium cursor-pointer"
          >
            {learnerProfile.name.trim() ? 'Update Name' : 'Start Practice Range'}
          </button>
        </div>
      </form>
    </div>
  );
};
