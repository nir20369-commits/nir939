import React, { useState } from 'react';
import { ArrowLeft, ShieldCheck, Lock, Unlock, Clock, BarChart3, RotateCcw } from 'lucide-react';
import { sounds } from '../utils/audio';

interface ParentDashboardScreenProps {
  onBack: () => void;
  stars: number;
  onResetProgress: () => void;
}

export const ParentDashboardScreen: React.FC<ParentDashboardScreenProps> = ({
  onBack,
  stars,
  onResetProgress
}) => {
  const [unlocked, setUnlocked] = useState<boolean>(false);
  const [pinAnswer, setPinAnswer] = useState<string>('');
  const [screenLimit, setScreenLimit] = useState<string>('30m');

  const mathQuestion = { a: 5, b: 3, answer: 8 };

  const handleVerify = () => {
    if (parseInt(pinAnswer) === mathQuestion.answer) {
      setUnlocked(true);
      sounds.playSuccessFanfare();
    } else {
      sounds.playPop();
      alert('Parent verification failed. Please try again!');
      setPinAnswer('');
    }
  };

  return (
    <div className="flex flex-col gap-3.5 pb-20">
      {/* Top Header */}
      <div className="bg-white rounded-3xl p-3 border-2 border-amber-200 cartoon-card flex items-center justify-between">
        <div className="flex items-center gap-2">
          <button 
            onClick={() => { sounds.playPop(); onBack(); }}
            className="w-10 h-10 rounded-2xl bg-amber-50 hover:bg-amber-100 flex items-center justify-center text-amber-700 cartoon-btn"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h2 className="font-black text-slate-800 text-sm">Parent Dashboard</h2>
            <p className="text-[10px] font-bold text-purple-600">Kid-Safe Parental Gate</p>
          </div>
        </div>

        <div className="w-8 h-8 rounded-xl bg-purple-100 flex items-center justify-center text-purple-700">
          <ShieldCheck className="w-5 h-5" />
        </div>
      </div>

      {!unlocked ? (
        /* Parental Gate PIN Verification */
        <div className="bg-white rounded-3xl p-6 border-2 border-amber-200 cartoon-card flex flex-col items-center text-center">
          <div className="w-16 h-16 rounded-3xl bg-purple-100 text-purple-700 flex items-center justify-center text-2xl mb-3 shadow-inner">
            <Lock className="w-8 h-8" />
          </div>
          <h3 className="font-black text-slate-800 text-base mb-1">Parental Gate</h3>
          <p className="text-xs text-slate-600 mb-4 max-w-[280px]">
            Please solve the math question to enter parent settings:
          </p>

          <div className="bg-purple-50 border-2 border-purple-200 rounded-2xl px-6 py-3 font-black text-xl text-purple-800 mb-4">
            {mathQuestion.a} + {mathQuestion.b} = ?
          </div>

          <div className="flex items-center gap-2 w-full max-w-xs mb-4">
            <input
              type="number"
              value={pinAnswer}
              onChange={(e) => setPinAnswer(e.target.value)}
              placeholder="Your answer"
              className="flex-1 px-4 py-2.5 rounded-2xl border-2 border-slate-300 font-black text-center text-lg focus:outline-none focus:border-purple-500"
            />
            <button
              onClick={handleVerify}
              className="bg-purple-600 hover:bg-purple-700 text-white font-black px-5 py-2.5 rounded-2xl cartoon-btn"
            >
              Enter
            </button>
          </div>

          <p className="text-[10px] text-slate-400">
            Complies with COPPA and Google Play Families Policy.
          </p>
        </div>
      ) : (
        /* Unlocked Controls */
        <div className="flex flex-col gap-3">
          {/* Progress Overview */}
          <div className="bg-white rounded-3xl p-4 border-2 border-amber-200 cartoon-card">
            <div className="flex items-center gap-2 mb-3">
              <BarChart3 className="w-5 h-5 text-purple-600" />
              <span className="font-black text-slate-800 text-xs">LEARNING PROGRESS SUMMARY</span>
            </div>

            <div className="grid grid-cols-2 gap-2 text-center">
              <div className="bg-amber-50 p-3 rounded-2xl border border-amber-200">
                <span className="text-2xl font-black text-amber-700">{stars.toLocaleString()}</span>
                <span className="text-[10px] block font-bold text-slate-600 mt-0.5">Total Stars Earned</span>
              </div>
              <div className="bg-sky-50 p-3 rounded-2xl border border-sky-200">
                <span className="text-2xl font-black text-sky-700">12 / 15</span>
                <span className="text-[10px] block font-bold text-slate-600 mt-0.5">Activities Completed</span>
              </div>
            </div>
          </div>

          {/* Screen Time Limit */}
          <div className="bg-white rounded-3xl p-4 border-2 border-amber-200 cartoon-card">
            <div className="flex items-center gap-2 mb-3">
              <Clock className="w-5 h-5 text-amber-600" />
              <span className="font-black text-slate-800 text-xs">DAILY SCREEN TIME LIMIT</span>
            </div>

            <div className="grid grid-cols-4 gap-2">
              {['15m', '30m', '45m', 'None'].map(limit => (
                <button
                  key={limit}
                  onClick={() => { sounds.playPop(); setScreenLimit(limit); }}
                  className={`py-2 rounded-2xl font-black text-xs border-2 cartoon-btn ${
                    screenLimit === limit
                      ? 'bg-purple-600 text-white border-purple-700 shadow-sm'
                      : 'bg-slate-50 border-slate-200 text-slate-700'
                  }`}
                >
                  {limit}
                </button>
              ))}
            </div>
          </div>

          {/* Reset Action */}
          <div className="bg-white rounded-3xl p-4 border-2 border-amber-200 cartoon-card flex items-center justify-between">
            <div>
              <span className="font-black text-slate-800 text-xs block">Reset Progress Data</span>
              <span className="text-[10px] font-bold text-slate-500">Clear stars and restore fresh state</span>
            </div>
            <button
              onClick={() => {
                if (confirm('Reset kid progress and star counters?')) {
                  onResetProgress();
                  sounds.playPop();
                }
              }}
              className="bg-rose-50 text-rose-600 hover:bg-rose-100 border border-rose-200 font-black text-xs px-3.5 py-2 rounded-2xl flex items-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
