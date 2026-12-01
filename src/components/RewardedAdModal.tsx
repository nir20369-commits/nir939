import React, { useState, useEffect } from 'react';
import { Play, X, Award, Sparkles, CheckCircle2 } from 'lucide-react';
import { sounds } from '../services/soundEffects';

interface RewardedAdModalProps {
  isOpen: boolean;
  onClose: () => void;
  onRewardEarned: (rewardAmount: number) => void;
  rewardTitle?: string;
  rewardStars?: number;
}

export const RewardedAdModal: React.FC<RewardedAdModalProps> = ({
  isOpen,
  onClose,
  onRewardEarned,
  rewardTitle = '50 Bonus Stars',
  rewardStars = 50,
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [countdown, setCountdown] = useState(5);
  const [isCompleted, setIsCompleted] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setIsPlaying(false);
      setCountdown(5);
      setIsCompleted(false);
    }
  }, [isOpen]);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isPlaying && countdown > 0) {
      timer = setInterval(() => {
        setCountdown((prev) => prev - 1);
      }, 1000);
    } else if (isPlaying && countdown === 0) {
      setIsPlaying(false);
      setIsCompleted(true);
      sounds.playFanfare();
      onRewardEarned(rewardStars);
    }
    return () => clearInterval(timer);
  }, [isPlaying, countdown, onRewardEarned, rewardStars]);

  if (!isOpen) return null;

  const handleStartAd = () => {
    sounds.playPop();
    setIsPlaying(true);
    setCountdown(5);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md animate-in fade-in duration-200 select-none">
      <div className="bg-gradient-to-b from-amber-50 to-orange-100 rounded-3xl p-5 max-w-sm w-full border-4 border-amber-300 shadow-2xl relative text-center space-y-4">
        {/* Close button */}
        {!isPlaying && (
          <button
            onClick={() => {
              sounds.playPop();
              onClose();
            }}
            className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/80 border border-amber-300 text-slate-600 flex items-center justify-center cursor-pointer hover:bg-white"
          >
            <X className="w-4 h-4" />
          </button>
        )}

        {!isPlaying && !isCompleted && (
          <div className="space-y-3">
            <div className="w-16 h-16 rounded-2xl bg-amber-300 border-2 border-amber-400 mx-auto flex items-center justify-center text-3xl shadow-md animate-bounce">
              🎬
            </div>
            <h3 className="text-lg font-black text-amber-950">Watch & Earn Rewards!</h3>
            <p className="text-xs text-amber-800 font-bold px-2">
              Watch a quick 5-second kid-friendly clip to receive{' '}
              <span className="text-amber-900 underline font-black">{rewardTitle}</span>!
            </p>

            <div className="p-3 bg-white/90 rounded-2xl border-2 border-amber-200 text-xs font-black text-amber-900 flex items-center justify-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-500" />
              <span>Reward: +{rewardStars} Bonus Stars ⭐</span>
            </div>

            <button
              onClick={handleStartAd}
              className="cartoon-btn-3d w-full py-3.5 rounded-2xl bg-gradient-to-r from-amber-400 to-yellow-400 hover:from-amber-300 hover:to-yellow-300 text-amber-950 font-black text-sm border-b-4 border-amber-600 shadow-md cursor-pointer flex items-center justify-center gap-2"
            >
              <Play className="w-4 h-4 fill-amber-950" />
              <span>WATCH SHORT CLIP (5s)</span>
            </button>
          </div>
        )}

        {isPlaying && (
          <div className="space-y-4 py-4">
            <div className="w-full aspect-video rounded-2xl bg-slate-900 border-4 border-amber-400 flex flex-col items-center justify-center relative overflow-hidden shadow-inner">
              <div className="absolute inset-0 bg-gradient-to-tr from-purple-900 via-indigo-900 to-blue-900 opacity-90 animate-pulse" />
              <div className="relative z-10 text-center space-y-2 p-3">
                <span className="text-4xl animate-bounce inline-block">🚀</span>
                <h4 className="text-sm font-black text-white">AdMob Family Safe Partner Clip</h4>
                <p className="text-[10px] text-amber-200 font-semibold">
                  Fun Learning Games & Sticker Adventures!
                </p>
              </div>
              <div className="absolute top-2 right-2 bg-black/60 px-2 py-0.5 rounded-full text-white text-[10px] font-black border border-white/20">
                Reward in {countdown}s
              </div>
            </div>

            <div className="w-full bg-slate-200 h-3 rounded-full overflow-hidden border border-amber-300">
              <div
                className="bg-amber-500 h-full transition-all duration-1000 ease-linear"
                style={{ width: `${((5 - countdown) / 5) * 100}%` }}
              />
            </div>
            <p className="text-xs font-black text-amber-900 animate-pulse">
              Playing Ad... Please wait {countdown} seconds!
            </p>
          </div>
        )}

        {isCompleted && (
          <div className="space-y-3 py-2 animate-in zoom-in-95 duration-200">
            <div className="w-16 h-16 rounded-2xl bg-emerald-400 border-2 border-emerald-500 mx-auto flex items-center justify-center text-3xl text-white shadow-md">
              <CheckCircle2 className="w-10 h-10" />
            </div>
            <h3 className="text-xl font-black text-emerald-950">Awesome Job! 🎉</h3>
            <p className="text-xs font-black text-emerald-800">
              You earned <span className="text-amber-600">{rewardTitle}</span>!
            </p>

            <button
              onClick={() => {
                sounds.playPop();
                onClose();
              }}
              className="cartoon-btn-3d w-full py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white font-black text-sm border-b-4 border-emerald-700 shadow-md cursor-pointer"
            >
              CLAIM REWARD & CLOSE
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
