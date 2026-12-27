import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShieldCheck, Lock, CheckCircle2, X } from 'lucide-react';
import {
  adMobService,
  FAMILY_AD_CREATIVES,
  getChildSafeAdRequestConfig,
} from '../services/adMobService';
import { sounds } from '../services/soundEffects';
import { SpringModalOverlay, SpringModalPanel } from './SpringMotion';

export type AdBannerFormat = 'adaptive' | 'banner' | 'large_banner' | 'medium_rectangle';

interface AdMobBannerProps {
  slotId?: string;
  format?: AdBannerFormat;
  className?: string;
  onAdClicked?: () => void;
  onAdLoaded?: (slotId: string) => void;
  onAdFailedToLoad?: (slotId: string, error: string) => void;
}

const FORMAT_STYLES: Record<AdBannerFormat, { rowMinH: string; thumbSize: string; maxW: string }> = {
  adaptive: {
    rowMinH: 'min-h-[60px] sm:min-h-[68px]',
    thumbSize: 'w-16 h-12 sm:w-20 sm:h-14',
    maxW: 'max-w-3xl',
  },
  banner: {
    rowMinH: 'min-h-[54px]',
    thumbSize: 'w-14 h-11',
    maxW: 'max-w-2xl',
  },
  large_banner: {
    rowMinH: 'min-h-[84px]',
    thumbSize: 'w-24 h-16',
    maxW: 'max-w-3xl',
  },
  medium_rectangle: {
    rowMinH: 'min-h-[124px]',
    thumbSize: 'w-28 h-24',
    maxW: 'max-w-xl',
  },
};

/**
 * Kids Studio Pro Max COPPA Policy-Compliant Bottom Banner
 * - Uses AdMob Banner Unit ID (defaults to Google COPPA-safe test unit ID)
 * - Smooth Framer Motion sizing, entrance/exit, and creative crossfade
 * - Non-Personalized Ads only (npa=1, tag_for_child_directed_treatment=1, max_ad_content_rating=G)
 * - Respects Parent Dashboard adsEnabled toggle in real time
 * - Parental Math Gate before showing external ad details
 */
export const AdMobBanner: React.FC<AdMobBannerProps> = ({
  slotId,
  format = 'adaptive',
  className = '',
  onAdClicked,
  onAdLoaded,
  onAdFailedToLoad,
}) => {
  const [adsEnabled, setAdsEnabled] = useState(() => adMobService.getAdsEnabled());
  const [creativeIdx, setCreativeIdx] = useState(() =>
    Math.floor(Math.random() * FAMILY_AD_CREATIVES.length)
  );
  const [showGate, setShowGate] = useState(false);
  const [challenge, setChallenge] = useState(() => {
    const a = 4 + Math.floor(Math.random() * 5);
    const b = 3 + Math.floor(Math.random() * 5);
    return { a, b, answer: a * b };
  });
  const [userInput, setUserInput] = useState('');
  const [gateError, setGateError] = useState(false);
  const [verifiedInfo, setVerifiedInfo] = useState(false);

  const activeSlotId = slotId || adMobService.getUnitIds().bannerSlotId;
  const isTestUnit = activeSlotId.includes('3940256099942544');
  const formatStyle = FORMAT_STYLES[format] || FORMAT_STYLES.adaptive;

  useEffect(() => {
    return adMobService.subscribeAdsEnabled(setAdsEnabled);
  }, []);

  useEffect(() => {
    if (!adsEnabled) return;
    if (!/^ca-app-pub-\d{16}\/\d{10}$/.test(activeSlotId.trim())) {
      adMobService.recordBannerFailed('invalid_unit_id', activeSlotId);
      onAdFailedToLoad?.(activeSlotId, 'invalid_unit_id');
      return;
    }
    adMobService.recordBannerLoaded(activeSlotId);
    onAdLoaded?.(activeSlotId);
    adMobService.recordBannerImpression();
    const rotate = window.setInterval(() => {
      setCreativeIdx((prev) => (prev + 1) % FAMILY_AD_CREATIVES.length);
    }, 12000);
    return () => window.clearInterval(rotate);
  }, [adsEnabled, activeSlotId, onAdLoaded, onAdFailedToLoad]);

  const creative = FAMILY_AD_CREATIVES[creativeIdx] || FAMILY_AD_CREATIVES[0];
  const policyFlags = getChildSafeAdRequestConfig();

  const handleTapAd = () => {
    sounds.playPop();
    const a = 4 + Math.floor(Math.random() * 5);
    const b = 3 + Math.floor(Math.random() * 5);
    setChallenge({ a, b, answer: a * b });
    setUserInput('');
    setGateError(false);
    setVerifiedInfo(false);
    setShowGate(true);
  };

  const handleVerifyParent = (e: React.FormEvent) => {
    e.preventDefault();
    if (parseInt(userInput.trim(), 10) === challenge.answer) {
      sounds.playChime();
      setVerifiedInfo(true);
      onAdClicked?.();
    } else {
      sounds.playBoing();
      setGateError(true);
    }
  };

  return (
    <>
      <AnimatePresence initial={false}>
        {adsEnabled && (
          <motion.aside
            key="coppa-admob-banner"
            role="region"
            aria-label="COPPA-safe Family advertisement"
            initial={{ opacity: 0, height: 0, y: 10 }}
            animate={{ opacity: 1, height: 'auto', y: 0 }}
            exit={{ opacity: 0, height: 0, y: 8 }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            data-ad-slot={activeSlotId}
            data-ad-format={format}
            data-ad-test-mode={isTestUnit ? 'true' : 'false'}
            data-npa={policyFlags.npa}
            data-tag-for-child-directed-treatment={policyFlags.tag_for_child_directed_treatment}
            data-tag-for-under-age-of-consent={policyFlags.tag_for_under_age_of_consent}
            data-max-rating={policyFlags.max_ad_content_rating}
            data-coppa-compliant="true"
            data-designed-for-families="true"
            className={`w-full ${formatStyle.maxW} mx-auto overflow-hidden select-none shrink-0 pt-3 pb-[max(0.25rem,env(safe-area-inset-bottom))] ${className}`}
          >
            {/* Clear separation line prevents accidental taps per COPPA Designed for Families policy */}
            <div className="border-t border-[#D5E3F8] mb-2.5 mx-1" aria-hidden="true" />
            <div className="p-2.5 sm:p-3 rounded-[22px] bg-white border border-[#D5E3F8] shadow-[0_6px_18px_-12px_rgba(17,31,56,0.16)]">
              <div className="flex items-center justify-between gap-2 px-1 mb-1.5 text-[11px] font-bold text-[#435775]">
                <span className="inline-flex items-center gap-1.5 min-w-0">
                  <span className="px-1.5 py-0.5 rounded-md bg-[#F2F7FF] border border-[#D5E3F8] text-[10px] font-extrabold text-[#2563EB] shrink-0">
                    {isTestUnit ? 'Test Ad' : 'Ad'}
                  </span>
                  <span className="truncate">Family Safe · G-Rated</span>
                </span>
                <span className="inline-flex items-center gap-1 text-[#1E7E48] font-extrabold shrink-0">
                  <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                  COPPA Safe
                </span>
              </div>

              <button
                type="button"
                onClick={handleTapAd}
                className={`w-full ${formatStyle.rowMinH} bg-[#F8FBFF] hover:bg-[#EDF4FF] rounded-[16px] p-2 sm:p-2.5 border border-[#D5E3F8] flex items-center justify-between gap-3 cursor-pointer transition-colors text-left`}
              >
                <div className="flex items-center gap-3 min-w-0 flex-1 overflow-hidden">
                  <div
                    className={`${formatStyle.thumbSize} rounded-[12px] overflow-hidden bg-[#DCEEFF] border border-[#D5E3F8] shadow-xs shrink-0 relative`}
                  >
                    <AnimatePresence mode="wait">
                      <motion.img
                        key={creative.id}
                        src={creative.image}
                        alt={creative.title}
                        referrerPolicy="no-referrer"
                        initial={{ opacity: 0, scale: 1.04 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.3 }}
                        className="absolute inset-0 w-full h-full object-cover object-center contrast-[1.04] saturate-[1.06]"
                      />
                    </AnimatePresence>
                  </div>

                  <div className="min-w-0 flex-1">
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={creative.id}
                        initial={{ opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        transition={{ duration: 0.25 }}
                      >
                        <h4 className="text-xs sm:text-sm font-extrabold text-[#111F38] leading-tight truncate">
                          {creative.title}
                        </h4>
                        <p className="text-[11px] text-[#435775] font-semibold truncate mt-0.5">
                          {creative.subtitle}
                        </p>
                      </motion.div>
                    </AnimatePresence>

                    <div className="flex items-center gap-1 mt-1.5" aria-hidden="true">
                      {FAMILY_AD_CREATIVES.map((c, idx) => (
                        <span
                          key={c.id}
                          className={`h-1.5 rounded-full transition-all duration-300 ${
                            idx === creativeIdx ? 'w-4 bg-[#2563EB]' : 'w-1.5 bg-[#C5D8F5]'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                </div>

                <span className="min-h-[44px] px-3.5 py-2 rounded-[14px] bg-[#2F7FE3] hover:bg-[#226CC9] text-white text-xs font-extrabold border-b-[3px] border-b-[#1D55A3] shrink-0 inline-flex items-center gap-1.5 whitespace-nowrap shadow-xs">
                  <Lock className="w-3.5 h-3.5 shrink-0" />
                  <span>{creative.ctaLabel}</span>
                </span>
              </button>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* COPPA Parental Gate Modal */}
      <SpringModalOverlay isOpen={showGate} onBackdropClick={() => setShowGate(false)}>
        <SpringModalPanel className="bg-white rounded-[28px] p-5 sm:p-6 max-w-xs w-full border border-[#D5E3F8] shadow-2xl space-y-3.5 text-center relative">
          <button
            type="button"
            onClick={() => setShowGate(false)}
            className="absolute top-3 right-3 min-w-[48px] min-h-[48px] rounded-full bg-[#F2F7FF] hover:bg-[#DCEEFF] text-[#111F38] flex items-center justify-center cursor-pointer"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="w-12 h-12 rounded-[16px] bg-[#DCEEFF] border border-[#B8D8FF] mx-auto flex items-center justify-center">
            <ShieldCheck className="w-6 h-6 text-[#2563EB]" />
          </div>

          {!verifiedInfo ? (
            <form onSubmit={handleVerifyParent} className="space-y-3">
              <h3 className="text-base font-extrabold text-[#111F38]">
                Grown-Ups Only
              </h3>
              <p className="text-xs font-semibold text-[#435775]">
                External ad links are locked for kids. Solve to preview ad details:
              </p>
              <div className="py-2.5 px-3 rounded-[16px] bg-[#F2F7FF] border border-[#D5E3F8] font-extrabold text-lg text-[#111F38] tabular-nums">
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
                className="w-full min-h-[48px] px-3 py-2 rounded-[14px] border-2 border-[#D5E3F8] text-center font-extrabold text-sm text-[#111F38] focus:border-[#2563EB] outline-none"
                autoFocus
              />
              {gateError && (
                <p className="text-xs font-bold text-[#C93636]">
                  Incorrect answer. Ask a grown-up for help!
                </p>
              )}
              <button
                type="submit"
                className="cartoon-btn-3d min-h-[48px] w-full py-2.5 rounded-[16px] bg-[#2F7FE3] hover:bg-[#226CC9] text-white font-extrabold text-sm border-b-[3px] border-b-[#1D55A3] cursor-pointer"
              >
                Verify &amp; Continue
              </button>
            </form>
          ) : (
            <div className="space-y-3 py-1">
              <CheckCircle2 className="w-10 h-10 text-[#1E7E48] mx-auto" />
              <h3 className="text-base font-extrabold text-[#111F38]">Parent Verified</h3>
              <p className="text-xs font-semibold text-[#435775] leading-relaxed">
                Ad Slot <code className="bg-[#F2F7FF] px-1.5 py-0.5 rounded text-[#111F38] break-all">{activeSlotId}</code>{' '}
                ({isTestUnit ? 'Google Test Unit' : 'Live Unit'}) runs with{' '}
                <strong className="text-[#111F38]">G-rated</strong> &amp;{' '}
                <strong className="text-[#111F38]">Non-Personalized (NPA=1)</strong> settings. Toggle ads off anytime inside Parent Zone.
              </p>
              <button
                type="button"
                onClick={() => setShowGate(false)}
                className="cartoon-btn-3d min-h-[48px] w-full py-2.5 rounded-[16px] bg-[#2E8B57] text-white font-extrabold text-sm border-b-[3px] border-b-[#1E633D] cursor-pointer"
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
