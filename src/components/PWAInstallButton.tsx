import React, { useState } from 'react';
import { Download, Share2, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { sounds } from '../services/soundEffects';

export const PWAInstallButton: React.FC = () => {
  const { canInstall, hasNativePrompt, isIOS, triggerInstall } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (!canInstall) return null;

  const handleClick = async () => {
    sounds.playPop();
    if (hasNativePrompt) {
      await triggerInstall();
    } else if (isIOS) {
      setShowIOSGuide((v) => !v);
    }
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={handleClick}
        aria-label="Install app for offline play"
        title="Install app for offline play"
        className="min-h-[40px] min-w-[40px] h-10 px-2 sm:min-h-[44px] sm:h-11 sm:px-3 inline-flex items-center justify-center gap-1.5 rounded-[12px] sm:rounded-[15px] bg-gradient-to-b from-[#E8FFF3] to-[#C8F7DE] hover:to-[#B5F2D2] text-[#0F5132] border border-[#8ADBB2] border-b-[3px] border-b-[#59BD8A] text-xs font-extrabold cursor-pointer whitespace-nowrap shrink-0 shadow-xs"
      >
        <Download className="w-4 h-4 shrink-0" />
        <span className="hidden lg:inline">Install</span>
      </button>

      {showIOSGuide && (
        <div className="fixed inset-x-4 bottom-5 sm:inset-x-auto sm:right-5 sm:w-80 z-50 bg-white rounded-3xl p-4 border-2 border-sky-200 shadow-2xl text-[#263650]">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="w-9 h-9 rounded-xl bg-sky-100 text-sky-700 flex items-center justify-center shrink-0">
                <Share2 className="w-4 h-4" />
              </span>
              <div>
                <p className="text-sm font-black leading-tight">Install for Offline Play</p>
                <p className="text-xs font-semibold text-slate-600 mt-0.5">
                  Tap Share, then choose Add to Home Screen.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowIOSGuide(false)}
              aria-label="Close install instructions"
              className="min-w-[36px] min-h-[36px] rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
