import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Shield, X, Lock, KeyRound, Calculator } from 'lucide-react';
import { sounds } from '../services/soundEffects';
import { SpringModalOverlay, SpringModalPanel, BOUNCY_TAP_SPRING } from './SpringMotion';

interface ParentalGateModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  lang?: string;
  pinEnabled?: boolean;
  configuredPin?: string;
}

export const ParentalGateModal: React.FC<ParentalGateModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  pinEnabled = false,
  configuredPin = '1234',
}) => {
  const [num1, setNum1] = useState(7);
  const [num2, setNum2] = useState(6);
  const [options, setOptions] = useState<number[]>([]);
  const [hasError, setHasError] = useState(false);

  // 4-Digit PIN entry state
  const [mode, setMode] = useState<'pin' | 'math'>(
    pinEnabled && configuredPin.length === 4 ? 'pin' : 'math'
  );
  const [pinInput, setPinInput] = useState('');

  useEffect(() => {
    if (isOpen) {
      const a = Math.floor(Math.random() * 8) + 5; // 5 - 12
      const b = Math.floor(Math.random() * 8) + 4; // 4 - 11
      const answer = a + b;
      setNum1(a);
      setNum2(b);
      setHasError(false);
      setPinInput('');
      setMode(pinEnabled && configuredPin.length === 4 ? 'pin' : 'math');

      const wrong = new Set<number>();
      while (wrong.size < 3) {
        const offset = (Math.random() > 0.5 ? 1 : -1) * (Math.floor(Math.random() * 4) + 1);
        const candidate = answer + offset;
        if (candidate > 0 && candidate !== answer) {
          wrong.add(candidate);
        }
      }
      const allChoices = [answer, ...Array.from(wrong)].sort(() => Math.random() - 0.5);
      setOptions(allChoices);
    }
  }, [isOpen, pinEnabled, configuredPin]);

  const handleSelectChoice = (val: number) => {
    if (val === num1 + num2) {
      sounds.playChime();
      onSuccess();
    } else {
      sounds.playBoing();
      setHasError(true);
      setTimeout(() => setHasError(false), 1200);
    }
  };

  const handlePinDigit = (digit: string) => {
    if (pinInput.length >= 4) return;
    sounds.playTap();
    const next = pinInput + digit;
    setPinInput(next);
    if (next.length === 4) {
      if (next === configuredPin) {
        sounds.playChime();
        setTimeout(() => onSuccess(), 120);
      } else {
        sounds.playBoing();
        setHasError(true);
        setTimeout(() => {
          setPinInput('');
          setHasError(false);
        }, 900);
      }
    }
  };

  return (
    <SpringModalOverlay isOpen={isOpen} onBackdropClick={onClose}>
      <SpringModalPanel className="bg-[#FFF9F0] rounded-3xl p-6 max-w-sm w-full border-4 border-[#73DDB3] shadow-2xl relative text-center text-[#29354A]">
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          transition={BOUNCY_TAP_SPRING}
          onClick={() => {
            sounds.playPop();
            onClose();
          }}
          className="cartoon-btn-3d absolute top-4 right-4 w-9 h-9 rounded-full bg-white hover:bg-slate-100 text-[#29354A] flex items-center justify-center cursor-pointer border border-amber-200 shadow-xs"
          aria-label="Close"
        >
          <X className="w-5 h-5" />
        </motion.button>

        <div className="w-16 h-16 rounded-2xl bg-[#73DDB3]/20 border-2 border-[#73DDB3] text-emerald-800 flex items-center justify-center mx-auto mb-3 shadow-md">
          {mode === 'pin' ? (
            <KeyRound className="w-9 h-9 text-emerald-600" />
          ) : (
            <Shield className="w-9 h-9 text-emerald-600" />
          )}
        </div>

        <h3 className="text-xl font-black text-[#29354A] mb-1 flex items-center justify-center gap-1.5">
          <Lock className="w-4 h-4 text-emerald-700" />
          Grown-Ups Only
        </h3>

        {mode === 'pin' ? (
          <>
            <p className="text-xs font-semibold text-slate-600 mb-4">
              Enter your 4-digit Parent PIN to unlock Parent &amp; Educator Zone:
            </p>

            {/* 4 PIN dots */}
            <div className="flex items-center justify-center gap-3 mb-4">
              {[0, 1, 2, 3].map((idx) => (
                <div
                  key={idx}
                  className={`w-11 h-12 rounded-2xl border-2 flex items-center justify-center text-2xl font-black transition-all ${
                    hasError
                      ? 'border-rose-400 bg-rose-50 text-rose-600'
                      : idx < pinInput.length
                      ? 'border-emerald-500 bg-emerald-50 text-emerald-700 shadow-sm'
                      : 'border-emerald-200 bg-white text-slate-300'
                  }`}
                >
                  {idx < pinInput.length ? '●' : '○'}
                </div>
              ))}
            </div>

            {hasError && (
              <div className="text-xs font-black text-[#FF817A] mb-3 animate-bounce">
                Incorrect PIN! Please try again.
              </div>
            )}

            {/* PIN Numeric Keypad */}
            <div className="grid grid-cols-3 gap-2 mb-3">
              {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => (
                <motion.button
                  key={d}
                  type="button"
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.92 }}
                  transition={BOUNCY_TAP_SPRING}
                  onClick={() => handlePinDigit(d)}
                  className="cartoon-btn-3d py-2.5 rounded-2xl bg-white hover:bg-emerald-50 text-[#29354A] font-black text-lg border border-emerald-200 border-b-4 border-b-emerald-300 cursor-pointer"
                >
                  {d}
                </motion.button>
              ))}
              <motion.button
                type="button"
                whileTap={{ scale: 0.92 }}
                transition={BOUNCY_TAP_SPRING}
                onClick={() => {
                  sounds.playTap();
                  setPinInput('');
                }}
                className="py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-600 font-black text-xs cursor-pointer"
              >
                Clear
              </motion.button>
              <motion.button
                type="button"
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.92 }}
                transition={BOUNCY_TAP_SPRING}
                onClick={() => handlePinDigit('0')}
                className="cartoon-btn-3d py-2.5 rounded-2xl bg-white hover:bg-emerald-50 text-[#29354A] font-black text-lg border border-emerald-200 border-b-4 border-b-emerald-300 cursor-pointer"
              >
                0
              </motion.button>
              <motion.button
                type="button"
                whileTap={{ scale: 0.92 }}
                transition={BOUNCY_TAP_SPRING}
                onClick={() => {
                  sounds.playTap();
                  setPinInput((p) => p.slice(0, -1));
                }}
                className="py-2.5 rounded-2xl bg-amber-100 hover:bg-amber-200 text-amber-800 font-black text-xs cursor-pointer"
              >
                ⌫
              </motion.button>
            </div>

            <button
              type="button"
              onClick={() => {
                sounds.playTap();
                setMode('math');
              }}
              className="inline-flex items-center gap-1.5 text-[11px] font-bold text-sky-700 hover:underline cursor-pointer"
            >
              <Calculator className="w-3.5 h-3.5" />
              Use Parent Math Verification instead
            </button>
          </>
        ) : (
          <>
            <p className="text-xs font-semibold text-slate-600 mb-4">
              Please solve this simple problem to verify parental access:
            </p>

            <div className="bg-white p-4 rounded-2xl border-2 border-emerald-200 shadow-inner mb-4">
              <div className="text-3xl font-black text-[#29354A] tracking-wider">
                {num1} + {num2} = ?
              </div>
            </div>

            {hasError && (
              <div className="text-xs font-black text-[#FF817A] mb-3 animate-bounce">
                Oops! That&apos;s not quite right. Try again!
              </div>
            )}

            <div className="grid grid-cols-2 gap-2.5">
              {options.map((choice) => (
                <motion.button
                  key={choice}
                  whileHover={{ scale: 1.04, y: -2 }}
                  whileTap={{ scale: 0.92, y: 2 }}
                  transition={BOUNCY_TAP_SPRING}
                  onClick={() => handleSelectChoice(choice)}
                  className="cartoon-btn-3d py-3 px-4 rounded-2xl bg-[#54C8F5] hover:bg-[#3db8e8] text-white font-black text-xl shadow-md border-b-4 border-[#209ecc] cursor-pointer"
                >
                  {choice}
                </motion.button>
              ))}
            </div>

            {pinEnabled && configuredPin.length === 4 && (
              <button
                type="button"
                onClick={() => {
                  sounds.playTap();
                  setMode('pin');
                }}
                className="mt-3 inline-flex items-center gap-1.5 text-[11px] font-bold text-emerald-700 hover:underline cursor-pointer"
              >
                <KeyRound className="w-3.5 h-3.5" />
                Unlock with 4-Digit PIN
              </button>
            )}
          </>
        )}

        <p className="text-[11px] font-bold text-slate-500 mt-4">
          COPPA-compliant security gate to protect young learners.
        </p>
      </SpringModalPanel>
    </SpringModalOverlay>
  );
};
