import React, { useEffect, useState } from 'react';
import { ShieldCheck, Lock, CheckCircle2, X, Sparkles } from 'lucide-react';
import {
  adMobService,
  FAMILY_AD_CREATIVES,
  getChildSafeAdRequestConfig,
} from '../services/adMobService';
import { sounds } from '../services/soundEffects';
import { SpringModalOverlay, SpringModalPanel } from './SpringMotion';

interface NativeAdCardProps {
  className?: string;
}

/**
 * Kids Studio Pro Max — COPPA-Safe Native Sponsored Partner Card
 * Designed to blend seamlessly inside the Home Screen feed while clearly labeled "Ad · Family-Safe".
 * Uses Parental Math Gate before revealing external partner details.
 */
export const NativeAdCard: React.FC<NativeAdCardProps> = ({ className = '' }) => {
  const [adsEnabled, setAdsEnabled] = useState(() => adMobService.getAdsEnabled());
  const [creativeIdx] = useState(() => Math.floor(Math.random() * FAMILY_AD_CREATIVES.length));
  const [showGate, setShowGate] = useState(false);
  const [challenge, setChallenge] = useState({ a: 5, b: 4, answer: 20 });
  const [userInput, setUserInput] = useState('');
  const [gateError, setGateError] = useState(false);
  const [verified, setVerified] = useState(false);

  useEffect(() => {
    return adMobService.subscribeAdsEnabled(setAdsEnabled);
  }, []);

  useEffect(() => {
    if (!adsEnabled) return;
    adMobService.recordNativeImpression();
  }, [adsEnabled]);

  if (!adsEnabled) return null;

  const creative = FAMILY_AD_CREATIVES[creativeIdx] || FAMILY_AD_CREATIVES[0];
  const policyFlags = getChildSafeAdRequestConfig();
  const slotId = adMobService.getUnitIds().nativeSlotId;

  const openGate = () => {
    sounds.playPop();
    const a = 3 + Math.floor(Math.random() * 6);
    const b = 3 + Math.floor(Math.random() * 5);
    setChallenge({ a, b, answer: a * b });
    setUserInput('');
    setGateError(false);
    setVerified(false);
    setShowGate(true);
  };

  const handleVerify = (e: React.FormEvent) => {
    e.preventDefault();
    if (parseInt(userInput.trim(), 10) === challenge.answer) {
      sounds.playChime();
      setVerified(true);
    } else {
      sounds.playBoing();
      setGateError(true);
    }
  };

  return (
    <>
      <div
        data-ad-format="native"
        data-ad-slot={slotId}
        data-ad-test-mode={slotId.includes('3940256099942544') ? 'true' : 'false'}
        data-npa={policyFlags.npa}
        data-tag-for-child-directed-treatment={policyFlags.tag_for_child_directed_treatment}
        data-tag-for-under-age-of-consent={policyFlags.tag_for_under_age_of_consent}
        data-max-rating={policyFlags.max_ad_content_rating}
        data-coppa-compliant="true"
        data-designed-for-families="true"
        className={`ui-8d-card w-full rounded-[22px] border-2 border-[#D5E3F8] overflow-hidden select-none ${className}`}
      >
        <div className="flex items-center justify-between gap-2 px-4 py-2 bg-[#F4F8FF] border-b border-[#E2ECFA] text-[11px] font-bold text-[#435775]">
          <span className="inline-flex items-center gap-1.5 min-w-0">
            <span className="px-1.5 py-0.5 rounded-md bg-white border border-[#C6DDFC] text-[10px] font-extrabold text-[#1D4ED8] shrink-0">
              {slotId.includes('3940256099942544') ? 'Test Ad' : 'Ad'}
            </span>
            <Sparkles className="w-3.5 h-3.5 text-[#7C3AED] shrink-0" />
            <span className="truncate">Sponsored · Family-Safe Native</span>
          </span>
          <span className="inline-flex items-center gap-1 text-[#15803D] font-extrabold">
            <ShieldCheck className="w-3.5 h-3.5" />
            G-Rated · COPPA
          </span>
        </div>

        <div className="p-4 sm:p-5 flex flex-col sm:flex-row items-center gap-4">
          <div className="w-full sm:w-44 aspect-[16/10] rounded-[15px] overflow-hidden bg-[#DCEEFF] border border-[#D4E2F6] shrink-0">
            <img
              src={creative.image}
              alt={creative.title}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center contrast-[1.04]"
            />
          </div>

          <div className="flex-1 min-w-0 text-center sm:text-left space-y-1">
            <h4 className="text-base sm:text-lg font-extrabold text-[#111F38] leading-tight">
              {creative.title}
            </h4>
            <p className="text-xs sm:text-sm font-semibold text-[#435775]">
              {creative.subtitle} · Non-personalized child-safe recommendation.
            </p>
          </div>

          <button
            type="button"
            onClick={openGate}
            className="cartoon-btn-3d min-h-[46px] px-5 py-2.5 rounded-[14px] bg-gradient-to-b from-[#3B82F6] to-[#2563EB] text-white font-extrabold text-xs sm:text-sm border-b-[3px] border-b-[#1D4ED8] inline-flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
          >
            <Lock className="w-4 h-4" />
            <span>Parent Info</span>
          </button>
        </div>
      </div>

      <SpringModalOverlay isOpen={showGate} onBackdropClick={() => setShowGate(false)}>
        <SpringModalPanel className="bg-white rounded-[28px] p-5 sm:p-6 max-w-xs w-full border border-[#DCE6F7] shadow-2xl space-y-3.5 text-center relative">
          <button
            type="button"
            onClick={() => setShowGate(false)}
            className="absolute top-3 right-3 min-w-[44px] min-h-[44px] rounded-full bg-[#F5F8FF] hover:bg-[#DCEEFF] text-[#263650] flex items-center justify-center cursor-pointer"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="w-12 h-12 rounded-[16px] bg-[#DCEEFF] border border-[#B8D8FF] mx-auto flex items-center justify-center">
            <ShieldCheck className="w-6 h-6 text-[#4C91E8]" />
          </div>

          {!verified ? (
            <form onSubmit={handleVerify} className="space-y-3">
              <h3 className="text-base font-extrabold text-[#263650]">Grown-Ups Only</h3>
              <p className="text-xs font-semibold text-[#77859A]">
                Solve to view native ad unit details:
              </p>
              <div className="py-2.5 px-3 rounded-[16px] bg-[#F5F8FF] border border-[#DCE6F7] font-extrabold text-lg text-[#263650] tabular-nums">
                {challenge.a} × {challenge.b} = ?
              </div>
              <input
                type="number"
                inputMode="numeric"
                value={userInput}
                onChange={(e) => {
                  setUserInput(e.target.value);
                  setGateError(false);
                }}
                placeholder="Enter answer"
                className="w-full min-h-[48px] px-3 py-2 rounded-[14px] border-2 border-[#DCE6F7] text-center font-extrabold text-sm text-[#263650] focus:border-[#4C91E8] outline-none"
                autoFocus
              />
              {gateError && (
                <p className="text-xs font-bold text-[#D94B4B]">Incorrect answer. Ask a grown-up!</p>
              )}
              <button
                type="submit"
                className="cartoon-btn-3d min-h-[48px] w-full py-2.5 rounded-[16px] bg-[#4C91E8] text-white font-extrabold text-sm border-b-[3px] border-b-[#2B64B0] cursor-pointer"
              >
                Verify &amp; Continue
              </button>
            </form>
          ) : (
            <div className="space-y-3 py-1">
              <CheckCircle2 className="w-10 h-10 text-[#2E8B57] mx-auto" />
              <h3 className="text-base font-extrabold text-[#263650]">Parent Verified</h3>
              <p className="text-xs font-semibold text-[#77859A] leading-relaxed">
                Native Ad Slot <code className="bg-[#F5F8FF] px-1.5 py-0.5 rounded text-[#263650]">{slotId}</code> serves strictly <strong>G-rated, Non-Personalized (NPA=1)</strong> creatives.
              </p>
              <button
                type="button"
                onClick={() => setShowGate(false)}
                className="cartoon-btn-3d min-h-[48px] w-full py-2.5 rounded-[16px] bg-[#34A853] text-white font-extrabold text-sm border-b-[3px] border-b-[#227A3A] cursor-pointer"
              >
                Done
              </button>
            </div>
          )}
        </SpringModalPanel>
      </SpringModalOverlay>
    </>
  );
};
