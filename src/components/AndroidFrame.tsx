import React, { useState, useEffect } from 'react';
import { Wifi, Battery, Maximize2 } from 'lucide-react';
import { sounds } from '../services/soundEffects';

interface AndroidFrameProps {
  children: React.ReactNode;
  isFrameActive: boolean;
  onToggleFrame: () => void;
  isMuted: boolean;
  onToggleMute: () => void;
}

export const AndroidFrame: React.FC<AndroidFrameProps> = ({
  children,
  isFrameActive,
  onToggleFrame,
}) => {
  const [time, setTime] = useState('9:41');
  const [isMobileViewport, setIsMobileViewport] = useState(() => {
    if (typeof window === 'undefined') return false;
    const sw = Math.min(window.screen.width || 0, window.screen.height || 0);
    return (sw > 0 && sw < 600) || window.innerWidth < 768;
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const updateMobile = () => {
      const sw = Math.min(window.screen.width || 0, window.screen.height || 0);
      setIsMobileViewport((sw > 0 && sw < 600) || window.innerWidth < 768);
    };
    updateMobile();
    window.addEventListener('resize', updateMobile);
    window.addEventListener('orientationchange', updateMobile);
    return () => {
      window.removeEventListener('resize', updateMobile);
      window.removeEventListener('orientationchange', updateMobile);
    };
  }, []);

  const showFrame = isFrameActive && !isMobileViewport;

  useEffect(() => {
    if (!showFrame) return;
    const updateTime = () => {
      const now = new Date();
      const hours = now.getHours().toString().padStart(2, '0');
      const mins = now.getMinutes().toString().padStart(2, '0');
      setTime(`${hours}:${mins}`);
    };
    updateTime();
    const interval = setInterval(updateTime, 30000);
    return () => clearInterval(interval);
  }, [showFrame]);

  // Default Clean Full-Bleed Mode: zero outer clutter, zero nested boxes, 100% viewport clarity
  if (!showFrame) {
    return (
      <div className="min-h-[100dvh] w-full max-w-full min-w-0 ui-8d-canvas font-sans antialiased text-[#263650] flex flex-col overflow-x-clip pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)] pb-[env(safe-area-inset-bottom)]">
        <main id="game-area-main" className="flex-1 w-full min-w-0 flex flex-col relative">
          {children}
        </main>
      </div>
    );
  }

  // Optional Phone Preview Frame Mode (toggleable inside Parent Zone)
  return (
    <div className="min-h-screen ui-8d-stage-bg p-3 sm:p-6 flex flex-col items-center justify-center font-sans antialiased text-[#263650] relative overflow-x-clip">
      <div className="w-full max-w-[460px] mb-2 flex justify-end">
        <button
          type="button"
          onClick={() => {
            sounds.playPop();
            onToggleFrame();
          }}
          className="min-h-[48px] flex items-center gap-1.5 bg-white/95 hover:bg-white text-[#1E3A8A] px-4 py-2 rounded-[16px] border border-white cursor-pointer font-bold text-xs shadow-sm"
        >
          <Maximize2 className="w-3.5 h-3.5" />
          <span>Full Screen</span>
        </button>
      </div>

      <div className="w-full max-w-[440px] sm:max-w-[480px] rounded-[50px] p-3 sm:p-4 bg-gradient-to-b from-slate-800 via-slate-900 to-slate-950 shadow-[0_28px_60px_-14px_rgba(15,23,42,0.52),0_0_0_6px_rgba(255,255,255,0.2)] ring-1 ring-slate-700">
        <div className="relative w-full ui-8d-canvas overflow-hidden flex flex-col rounded-[38px] aspect-[9/18] min-h-[720px] max-h-[900px] shadow-inner">
          <div className="h-9 px-6 bg-[#F5F8FF] flex items-center justify-between text-[#263650] text-xs font-bold z-30 shrink-0 select-none border-b border-[#DCE6F7]">
            <span>{time}</span>
            <div className="w-4 h-4 rounded-full bg-slate-900 border-2 border-slate-700/60 shadow-inner -mt-1" />
            <div className="flex items-center gap-2">
              <Wifi className="w-3.5 h-3.5" />
              <span className="text-[10px] font-extrabold">5G</span>
              <Battery className="w-4 h-4" />
            </div>
          </div>

          <main id="game-area-main" className="flex-1 w-full overflow-y-auto relative flex flex-col ui-8d-canvas text-[#263650]">
            {children}
          </main>

          <div className="h-6 bg-[#F5F8FF]/95 flex items-center justify-center shrink-0 z-20 border-t border-[#DCE6F7]">
            <div className="w-28 h-1.5 bg-[#77859A]/45 rounded-full" />
          </div>
        </div>
      </div>
    </div>
  );
};
