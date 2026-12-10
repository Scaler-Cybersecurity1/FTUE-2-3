import React, { useEffect, useRef, useState } from 'react';
import { Bot, Maximize2, Minimize2, Send, Trash2, X } from 'lucide-react';
import { useArena } from '../context/ArenaContext';

export const Class2AnalystDrawer: React.FC = () => {
  const {
    activeSection,
    analystDrawerOpen,
    setAnalystDrawerOpen,
    class2Messages,
    sendClass2Prompt,
    clearClass2Messages,
    apps200,
    selectedDefenderAppId,
  } = useArena();

  const [input, setInput] = useState('');
  const [drawerWidth, setDrawerWidth] = useState<number>(390);
  const draggingRef = useRef(false);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const isClass2 =
    activeSection.startsWith('c2-') || activeSection === 'ciso-challenge';

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!draggingRef.current) return;
      const nextWidth = Math.min(720, Math.max(320, window.innerWidth - e.clientX));
      setDrawerWidth(nextWidth);
    };
    const handleMouseUp = () => {
      draggingRef.current = false;
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    };
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [class2Messages.length]);

  if (!isClass2 || !analystDrawerOpen) return null;

  const selectedApp =
    apps200.find((a) => a.id === selectedDefenderAppId) ?? apps200[0];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    sendClass2Prompt(input.trim(), selectedApp.name);
    setInput('');
  };

  const startResize = () => {
    draggingRef.current = true;
    document.body.style.cursor = 'ew-resize';
    document.body.style.userSelect = 'none';
  };

  const isWide = drawerWidth >= 520;

  return (
    <aside
      style={{ '--drawer-width': `${drawerWidth}px` } as React.CSSProperties}
      className="relative w-full lg:w-[var(--drawer-width)] shrink-0 border-l border-black/[0.06] bg-white flex flex-col h-[520px] lg:h-[calc(100vh-56px)] lg:sticky lg:top-14 min-w-0"
    >
      {/* Drag-to-stretch resize handle on desktop */}
      <div
        onMouseDown={startResize}
        title="Drag left or right to resize AI Analyst panel"
        className="hidden lg:flex absolute left-0 top-0 bottom-0 w-2 -ml-1 cursor-ew-resize items-center justify-center group z-10"
      >
        <div className="w-1 h-10 rounded-full bg-black/[0.12] group-hover:bg-[#0071E3] transition-colors" />
      </div>

      {/* Clean Header with Clear, Stretch Toggle, and Close */}
      <div className="px-4 py-3 border-b border-black/[0.06] bg-[#FBFBFD] flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-7 h-7 rounded-lg bg-[#5E5CE6]/10 text-[#5E5CE6] flex items-center justify-center shrink-0">
            <Bot className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="text-[13px] font-semibold text-[#1D1D1F] truncate">
              AI Security Analyst
            </div>
            <div className="text-[11px] text-[#6E6E73] truncate">
              Active app: <strong className="text-[#1D1D1F]">{selectedApp.name}</strong>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            onClick={clearClass2Messages}
            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg hover:bg-black/[0.05] text-[11.5px] font-medium text-[#6E6E73] hover:text-[#1D1D1F] cursor-pointer"
            title="Clear chat history"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear</span>
          </button>
          <button
            onClick={() => setDrawerWidth(isWide ? 390 : 560)}
            className="hidden lg:inline-flex w-7 h-7 rounded-lg items-center justify-center hover:bg-black/[0.05] text-[#6E6E73] hover:text-[#1D1D1F] cursor-pointer"
            title={isWide ? 'Compact width' : 'Widen panel'}
          >
            {isWide ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>
          <button
            onClick={() => setAnalystDrawerOpen(false)}
            className="w-7 h-7 rounded-full flex items-center justify-center hover:bg-black/[0.05] text-[#6E6E73] cursor-pointer"
            title="Close AI Analyst panel"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Chat Messages with strict wrapping so text never overflows box */}
      <div className="flex-1 overflow-y-auto overflow-x-hidden p-3.5 space-y-3 bg-[#F5F5F7]/40 min-w-0">
        {class2Messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex flex-col min-w-0 ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
          >
            <div
              className={`max-w-full rounded-2xl px-3.5 py-2.5 text-[12.5px] leading-relaxed whitespace-pre-wrap break-words [overflow-wrap:anywhere] min-w-0 ${
                msg.role === 'user'
                  ? 'bg-[#0071E3] text-white max-w-[90%]'
                  : 'bg-white border border-black/[0.07] text-[#1D1D1F] shadow-2xs w-full'
              }`}
            >
              {msg.content}
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      <form onSubmit={handleSubmit} className="p-3 bg-white border-t border-black/[0.06] flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask AI Security Analyst (e.g., F-1, patch, review app)..."
          className="flex-1 min-w-0 px-3 py-2 rounded-xl border border-black/[0.1] bg-[#FBFBFD] text-[12.5px] focus:outline-none focus:ring-2 focus:ring-[#0071E3]/30"
        />
        <button
          type="submit"
          className="px-3.5 py-2 rounded-xl bg-[#0071E3] hover:bg-[#0066CC] text-white text-[12.5px] font-medium inline-flex items-center gap-1 cursor-pointer shrink-0"
        >
          <Send className="w-3.5 h-3.5" />
        </button>
      </form>
    </aside>
  );
};
