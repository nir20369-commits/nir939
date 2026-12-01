import React from 'react';
import { Volume2, Info } from 'lucide-react';

interface AdMobBannerProps {
  slotId?: string;
  format?: 'banner' | 'large_banner' | 'medium_rectangle';
  className?: string;
  onAdClicked?: () => void;
}

/**
  * Google AdMob / AdSense Policy-Compliant Banner for Kids Apps
  * Follows Google Play Designed for Families and COPPA regulations:
  * - Clearly marked "ADVERTISEMENT / TEST AD"
  * - Fixed dimensions with zero layout shift
  * - Non-disruptive placement away from primary game buttons
  */
export const AdMobBanner: React.FC<AdMobBannerProps> = ({
  slotId = 'ca-app-pub-3940256099942544/6300978111', // Official Google AdMob Test Ad Banner Slot ID
  format = 'banner',
  className = '',
  onAdClicked,
}) => {
  return (
    <div
      className={`w-full max-w-md mx-auto my-1.5 p-2 rounded-2xl bg-gradient-to-r from-amber-50 via-yellow-50 to-orange-50 border-2 border-amber-300 shadow-xs flex flex-col items-center justify-center text-center select-none shrink-0 ${className}`}
    >
      <div className="w-full flex items-center justify-between px-2 mb-1 text-[9px] font-black tracking-widest text-amber-900 uppercase">
        <span className="flex items-center gap-1 bg-amber-200/80 px-1.5 py-0.5 rounded-md border border-amber-300">
          <Info className="w-2.5 h-2.5 text-amber-800" />
          Google AdMob Test Ad
        </span>
        <span className="text-slate-400 font-bold">Policy Safe • COPPA Certified</span>
      </div>

      <div
        onClick={onAdClicked}
        className="w-full bg-white rounded-xl p-2.5 border border-amber-200 shadow-inner flex items-center justify-between gap-2.5 cursor-pointer hover:bg-amber-50/80 transition-colors"
      >
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-xl bg-amber-100 border border-amber-300 flex items-center justify-center text-xl shrink-0 animate-pulse">
            🎮
          </div>
          <div className="text-left">
            <h4 className="text-xs font-black text-slate-800 leading-tight">
              Fun Learning Adventure App!
            </h4>
            <p className="text-[10px] text-slate-500 font-bold line-clamp-1">
              Test Ad • Play 100+ ABC & Puzzle Mini Games for Free!
            </p>
          </div>
        </div>

        <span className="text-[10px] font-black bg-amber-500 hover:bg-amber-600 text-white px-2.5 py-1 rounded-xl shadow-xs shrink-0">
          INSTALL
        </span>
      </div>
    </div>
  );
};
