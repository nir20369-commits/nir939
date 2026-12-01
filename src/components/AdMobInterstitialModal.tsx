import React, { useState, useEffect } from 'react';
import { X, Info, Sparkles } from 'lucide-react';
import { adMobService, DEFAULT_ADMOB_CONFIG } from '../services/adMobService';
import { sounds } from '../services/soundEffects';

export const AdMobInterstitialModal: React.FC = () => {
  const [isShowing, setIsShowing] = useState(false);
  const [countdown, setCountdown] = useState(4);

  useEffect(() => {
    const unsub = adMobService.subscribeAdState((showing) => {
      setIsShowing(showing);
      if (showing) {
        setCountdown(4);
      }
    });
    return unsub;
  }, []);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isShowing && countdown > 0) {
      timer = setInterval(() => {
        setCountdown((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [isShowing, countdown]);

  if (!isShowing) return null;

  const handleClose = () => {
    sounds.playPop();
    adMobService.closeInterstitial();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200 select-none">
      <div className="bg-slate-900 rounded-3xl p-5 max-w-sm w-full border-4 border-amber-400 shadow-2xl relative text-center text-white space-y-3">
        {/* AdMob Policy Label */}
        <div className="flex items-center justify-between text-[10px] font-black uppercase text-amber-300">
          <span className="flex items-center gap-1 bg-amber-500/20 px-2 py-0.5 rounded-md border border-amber-400/40">
            <Info className="w-3 h-3 text-amber-400" />
            AdMob Interstitial Ad
          </span>
          <span>COPPA Family Safe</span>
        </div>

        {/* Ad Video Preview Box */}
        <div className="w-full aspect-video rounded-2xl bg-gradient-to-tr from-indigo-900 via-purple-900 to-pink-900 border-2 border-amber-400/60 flex flex-col items-center justify-center relative overflow-hidden shadow-inner p-3">
          <span className="text-4xl animate-bounce mb-1">🎮</span>
          <h3 className="text-sm font-black text-white leading-tight">
            Remix Kids Learning World!
          </h3>
          <p className="text-[10px] text-amber-200 font-semibold mt-1">
            265+ Coloring Pages, ABC Quizzes & Cake Studio!
          </p>
          <span className="mt-2 text-[9px] font-black bg-amber-400 text-slate-950 px-2.5 py-0.5 rounded-full shadow-xs">
            INSTALL FREE APP
          </span>
        </div>

        {/* Countdown & Close */}
        <div className="flex items-center justify-between pt-1">
          <span className="text-xs font-black text-amber-300">
            Ad closes in {countdown}s
          </span>

          <button
            onClick={handleClose}
            className="cartoon-btn-3d px-3 py-1 rounded-xl bg-amber-400 text-slate-950 font-black text-xs cursor-pointer border-b-2 border-amber-600 flex items-center gap-1"
          >
            <span>Skip Ad</span>
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
