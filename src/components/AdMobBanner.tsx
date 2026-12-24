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
    adMobService.recordBannerImpression();
    const rotate = window.setInterval(() => {
      setCreativeIdx((prev) => (prev + 1) % FAMILY_AD_CREATIVES.length);
    }, 12000);
    return () => window.clearInterval(rotate);
  }, [adsEnabled]);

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
            aria-label="COPPA-safe Google Play Families advertisement"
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
            {/* Clear separation line prevents accidental taps per Google Play Designed for Families policy */}
            <div className="border-t border-dashed border-[#CBD9F0] mb-2.5 mx-1" aria-hidden="true" />
            <div className="p-2.5 sm:p-3 rounded-[22px] bg-[#F8FAFF]/95 backdrop-blur-md border border-[#C9D8EE] shadow-[0_6px_18px_-12px_rgba(38,54,80,0.12)]">
              <div className="flex items-center justify-between gap-2 px-1 mb-1.5 text-[11px] font-bold text-[#64748B]">
                <span className="inline-flex items-center gap-1.5 min-w-0">
                  <span className="px-1.5 py-0.5 rounded-md bg-white border border-[#C9D8EE] text-[10px] font-extrabold text-[#2F7FE3] shrink-0">
                    {isTestUnit ? 'Test Ad' : 'Ad'}
                  </span>
                  <span className="truncate">Google Play Families · G-Rated</span>
                </span>
                <span className="inline-flex items-center gap-1 text-[#2E8B57] font-extrabold shrink-0">
                  <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                  COPPA Safe
                </span>
              </div>

              <button
                type="button"
                onClick={handleTapAd}
                className={`w-full ${formatStyle.rowMinH} bg-white hover:bg-[#EDF4FF] rounded-[16px] p-2 sm:p-2.5 border border-[#DCE6F7] flex items-center justify-between gap-3 cursor-pointer transition-colors text-left`}
              >
                <div className="flex items-center gap-3 min-w-0 flex-1 overflow-hidden">
                  <div
                    className={`${formatStyle.thumbSize} rounded-[12px] overflow-hidden bg-[#DCEEFF] border-2 border-white shadow-xs shrink-0 relative`}
                  >
                    <AnimatePresence mode="wait">
                      <motion.img
                        key={creative.id}
                        src={creative.image}
                        alt={creative.title}
                        referrerPolicy="no-referrer"
                        initial={{ opacity: 0, scale: 1.05 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.35 }}
                        className="absolute inset-0 w-full h-full object-cover object-center"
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
                        transition={{ duration: 0.28 }}
                      >
                        <h4 className="text-xs sm:text-sm font-extrabold text-[#263650] leading-tight truncate">
                          {creative.title}
                        </h4>
                        <p className="text-[11px] text-[#77859A] font-semibold truncate mt-0.5">
                          {creative.subtitle}
                        </p>
                      </motion.div>
                    </AnimatePresence>

                    <div className="flex items-center gap-1 mt-1.5" aria-hidden="true">
                      {FAMILY_AD_CREATIVES.map((c, idx) => (
                        <span
                          key={c.id}
                          className={`h-1.5 rounded-full transition-all duration-300 ${
                            idx === creativeIdx ? 'w-4 bg-[#4C91E8]' : 'w-1.5 bg-[#CBD9F0]'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                </div>

                <span className="min-h-[44px] px-3.5 py-2 rounded-[14px] bg-[#4C91E8] hover:bg-[#3A7FD6] text-white text-xs font-extrabold border-b-[3px] border-b-[#2B64B0] shrink-0 inline-flex items-center gap-1.5 whitespace-nowrap shadow-xs">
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
        <SpringModalPanel className="bg-white rounded-[28px] p-5 sm:p-6 max-w-xs w-full border border-[#DCE6F7] shadow-2xl space-y-3.5 text-center relative">
          <button
            type="button"
            onClick={() => setShowGate(false)}
            className="absolute top-3 right-3 min-w-[48px] min-h-[48px] rounded-full bg-[#F5F8FF] hover:bg-[#DCEEFF] text-[#263650] flex items-center justify-center cursor-pointer"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="w-12 h-12 rounded-[16px] bg-[#DCEEFF] border border-[#B8D8FF] mx-auto flex items-center justify-center">
            <ShieldCheck className="w-6 h-6 text-[#4C91E8]" />
          </div>

          {!verifiedInfo ? (
            <form onSubmit={handleVerifyParent} className="space-y-3">
              <h3 className="text-base font-extrabold text-[#263650]">
                Grown-Ups Only
              </h3>
              <p className="text-xs font-semibold text-[#77859A]">
                External ad links are locked for kids. Solve to preview ad details:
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
                <p className="text-xs font-bold text-[#D94B4B]">
                  Incorrect answer. Ask a grown-up for help!
                </p>
              )}
              <button
                type="submit"
                className="cartoon-btn-3d min-h-[48px] w-full py-2.5 rounded-[16px] bg-[#4C91E8] hover:bg-[#3A7FD6] text-white font-extrabold text-sm border-b-[3px] border-b-[#2B64B0] cursor-pointer"
              >
                Verify &amp; Continue
              </button>
            </form>
          ) : (
            <div className="space-y-3 py-1">
              <CheckCircle2 className="w-10 h-10 text-[#2E8B57] mx-auto" />
              <h3 className="text-base font-extrabold text-[#263650]">Parent Verified</h3>
              <p className="text-xs font-semibold text-[#77859A] leading-relaxed">
                Ad Slot <code className="bg-[#F5F8FF] px-1.5 py-0.5 rounded text-[#263650] break-all">{activeSlotId}</code>{' '}
                ({isTestUnit ? 'Google Test Unit' : 'Live Unit'}) runs with{' '}
                <strong className="text-[#263650]">G-rated</strong> &amp;{' '}
                <strong className="text-[#263650]">Non-Personalized (NPA=1)</strong> settings. Toggle ads off anytime inside Parent Zone.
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
