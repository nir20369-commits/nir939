import React, { useState } from 'react';
import { ArrowLeft, Volume2, VolumeX, Shield, Globe, HelpCircle, Info, LogOut, ChevronRight, Check } from 'lucide-react';
import { sounds } from '../utils/audio';
import { SpringModalOverlay, SpringModalPanel } from './SpringMotion';

interface SettingsScreenProps {
  onBack: () => void;
  isMuted: boolean;
  onToggleMute: () => void;
  onResetProgress: () => void;
  onLogout: () => void;
}

export const SettingsScreen: React.FC<SettingsScreenProps> = ({
  onBack,
  isMuted,
  onToggleMute,
  onResetProgress,
  onLogout,
}) => {
  const [vibration, setVibration] = useState<boolean>(true);
  const [showParentGate, setShowParentGate] = useState<boolean>(false);
  const [parentGateAnswer, setParentGateAnswer] = useState<string>('');
  const [isUnlocked, setIsUnlocked] = useState<boolean>(false);

  const handleVerifyGate = (e: React.FormEvent) => {
    e.preventDefault();
    if (parentGateAnswer.trim() === '12') {
      sounds.playFanfare();
      setIsUnlocked(true);
      setShowParentGate(false);
    } else {
      sounds.playBoing();
      alert('Incorrect answer. Parent gate remains protected.');
    }
  };

  return (
    <div className="flex-1 flex flex-col p-4 pb-20 select-none space-y-4 bg-amber-50/40 min-h-screen">
      {/* Top Bar */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => {
            sounds.playPop();
            onBack();
          }}
          className="w-9 h-9 rounded-2xl bg-white hover:bg-amber-50 border border-amber-200 flex items-center justify-center text-slate-700 transition active:scale-95 shadow-sm"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>

        <h1 className="text-base font-black text-slate-800">Settings</h1>

        <div className="w-9 h-9" />
      </div>

      {/* Settings List matching Screen 17 */}
      <div className="bg-white rounded-3xl p-3 border-2 border-amber-200 cartoon-card divide-y divide-slate-100">
        {/* Sound & Music */}
        <div className="flex items-center justify-between py-3 px-2">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center">
              {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </div>
            <div>
              <div className="text-xs font-black text-slate-800">Sound & Music</div>
              <div className="text-[10px] font-bold text-slate-400">Playful sound effects & chimes</div>
            </div>
          </div>
          <button
            onClick={() => {
              sounds.playPop();
              onToggleMute();
            }}
            className={`w-12 h-7 rounded-full p-1 transition-colors ${
              !isMuted ? 'bg-emerald-500' : 'bg-slate-300'
            }`}
          >
            <div
              className={`w-5 h-5 rounded-full bg-white shadow-md transform transition-transform ${
                !isMuted ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        {/* Vibration */}
        <div className="flex items-center justify-between py-3 px-2">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-2xl bg-sky-100 text-sky-800 flex items-center justify-center">
              <span className="text-lg">📳</span>
            </div>
            <div>
              <div className="text-xs font-black text-slate-800">Haptic Feedback</div>
              <div className="text-[10px] font-bold text-slate-400">Tactile button taps</div>
            </div>
          </div>
          <button
            onClick={() => {
              sounds.playPop();
              setVibration(!vibration);
            }}
            className={`w-12 h-7 rounded-full p-1 transition-colors ${
              vibration ? 'bg-emerald-500' : 'bg-slate-300'
            }`}
          >
            <div
              className={`w-5 h-5 rounded-full bg-white shadow-md transform transition-transform ${
                vibration ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        {/* Parental Control */}
        <button
          onClick={() => {
            sounds.playPop();
            setShowParentGate(true);
          }}
          className="w-full flex items-center justify-between py-3 px-2 hover:bg-slate-50 transition text-left"
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-2xl bg-rose-100 text-rose-800 flex items-center justify-center">
              <Shield className="w-4 h-4" />
            </div>
            <div>
              <div className="text-xs font-black text-slate-800">Parental Control</div>
              <div className="text-[10px] font-bold text-slate-400">
                {isUnlocked ? 'Unlocked (Parent Access Active)' : 'Gated with math challenge'}
              </div>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-slate-400" />
        </button>

        {/* Language */}
        <div className="flex items-center justify-between py-3 px-2">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-2xl bg-indigo-100 text-indigo-800 flex items-center justify-center">
              <Globe className="w-4 h-4" />
            </div>
            <div>
              <div className="text-xs font-black text-slate-800">Language</div>
              <div className="text-[10px] font-bold text-slate-400">Primary voiceover language</div>
            </div>
          </div>
          <span className="text-xs font-black text-slate-600 bg-slate-100 px-2.5 py-1 rounded-xl">
            English
          </span>
        </div>

        {/* Help & Support */}
        <button
          onClick={() => {
            sounds.playPop();
            alert('Remix Kids Coloring & Learning Games\nHelp & Support: Contact us anytime!');
          }}
          className="w-full flex items-center justify-between py-3 px-2 hover:bg-slate-50 transition text-left"
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-2xl bg-teal-100 text-teal-800 flex items-center justify-center">
              <HelpCircle className="w-4 h-4" />
            </div>
            <div>
              <div className="text-xs font-black text-slate-800">Help & Support</div>
              <div className="text-[10px] font-bold text-slate-400">Guides and FAQ</div>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-slate-400" />
        </button>

        {/* About Us */}
        <button
          onClick={() => {
            sounds.playPop();
            alert('Remix Kids Coloring & Learning Games\nVersion 2.0\n100% Kid-Safe & COPPA Compliant!');
          }}
          className="w-full flex items-center justify-between py-3 px-2 hover:bg-slate-50 transition text-left"
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-2xl bg-yellow-100 text-yellow-800 flex items-center justify-center">
              <Info className="w-4 h-4" />
            </div>
            <div>
              <div className="text-xs font-black text-slate-800">About Us</div>
              <div className="text-[10px] font-bold text-slate-400">Version 2.0 • Kid Safe</div>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-slate-400" />
        </button>
      </div>

      {/* Parental Gate Modal */}
      <SpringModalOverlay isOpen={showParentGate} onBackdropClick={() => setShowParentGate(false)}>
        <SpringModalPanel className="bg-white rounded-3xl p-6 max-w-sm w-full border-4 border-amber-300 shadow-2xl">
          <div className="flex items-center gap-2 mb-3">
            <Shield className="w-6 h-6 text-rose-500" />
            <h3 className="text-base font-black text-slate-800">Parent Security Gate</h3>
          </div>
          <p className="text-xs font-bold text-slate-600 mb-4">
            Parents only! Please solve this question to continue:
          </p>
          <div className="text-center font-black text-xl text-amber-700 bg-amber-50 p-3 rounded-2xl border border-amber-200 mb-4">
            What is 7 + 5 = ?
          </div>

          <form onSubmit={handleVerifyGate} className="space-y-3">
            <input
              type="number"
              value={parentGateAnswer}
              onChange={(e) => setParentGateAnswer(e.target.value)}
              placeholder="Enter answer"
              className="w-full px-4 py-2 border-2 border-slate-200 rounded-xl text-center text-lg font-black focus:outline-none focus:border-amber-400"
              autoFocus
            />

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setShowParentGate(false)}
                className="flex-1 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 py-2 bg-rose-500 hover:bg-rose-600 text-white font-black text-xs rounded-xl shadow-md cartoon-btn cursor-pointer"
              >
                Confirm
              </button>
            </div>
          </form>
        </SpringModalPanel>
      </SpringModalOverlay>

      {/* Reset Progress if unlocked */}
      {isUnlocked && (
        <button
          onClick={() => {
            if (confirm('Are you sure you want to reset all earned stars and learning progress?')) {
              sounds.playBoing();
              onResetProgress();
            }
          }}
          className="w-full py-2.5 bg-rose-50 hover:bg-rose-100 text-rose-700 font-black text-xs rounded-2xl border border-rose-200 transition text-center"
        >
          Reset Learning Data & Progress
        </button>
      )}

      {/* Log Out Button */}
      <button
        onClick={() => {
          sounds.playPop();
          onLogout();
        }}
        className="w-full py-3.5 bg-rose-500 hover:bg-rose-600 text-white font-black text-sm rounded-2xl cartoon-btn flex items-center justify-center gap-2 shadow-sm transition active:scale-95"
      >
        <LogOut className="w-4 h-4" />
        <span>Log Out</span>
      </button>
    </div>
  );
};
