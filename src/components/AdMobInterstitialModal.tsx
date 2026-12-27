import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { X, ShieldCheck } from 'lucide-react';
import {
  adMobService,
  FAMILY_AD_CREATIVES,
  FamilyAdCreative,
  getChildSafeAdRequestConfig,
} from '../services/adMobService';
import { sounds } from '../services/soundEffects';
import { SpringModalOverlay, SpringModalPanel, BOUNCY_TAP_SPRING } from './SpringMotion';

const INTERSTITIAL_DURATION_SECONDS = 4;

export const AdMobInterstitialModal: React.FC = () => {
  const [isShowing, setIsShowing] = useState(false);
  const [countdown, setCountdown] = useState(INTERSTITIAL_DURATION_SECONDS);
  const [creative, setCreative] = useState<FamilyAdCreative>(FAMILY_AD_CREATIVES[0]);
  const closedRef = useRef(false);

  const closeOnce = (playSound: boolean) => {
    if (closedRef.current) return;
    closedRef.current = true;
    if (playSound) sounds.playPop();
    adMobService.closeInterstitial();
  };

  useEffect(() => {
    const unsub = adMobService.subscribeAdState((showing) => {
      setIsShowing(showing);
      if (showing) {
        closedRef.current = false;
        setCountdown(INTERSTITIAL_DURATION_SECONDS);
        setCreative(adMobService.getNextCreative());
      }
    });
    return unsub;
  }, []);

  useEffect(() => {
    if (!isShowing) return;
    if (countdown <= 0) {
      const autoCloseTimer = window.setTimeout(() => {
        closeOnce(false);
      }, 150);
      return () => window.clearTimeout(autoCloseTimer);
    }
    const timer = window.setInterval(() => {
      setCountdown((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isShowing, countdown]);

  const handleClose = () => {
    closeOnce(true);
  };

  const slotId = adMobService.getUnitIds().interstitialSlotId;
  const isTestUnit = slotId.includes('3940256099942544');
  const policyFlags = getChildSafeAdRequestConfig();

  return (
    <SpringModalOverlay isOpen={isShowing} backdropClassName="bg-[#1A2438]/72 backdrop-blur-sm">
      <SpringModalPanel
        data-ad-slot={slotId}
        data-ad-format="interstitial"
        data-ad-test-mode={isTestUnit ? 'true' : 'false'}
        data-npa={policyFlags.npa}
        data-tag-for-child-directed-treatment={policyFlags.tag_for_child_directed_treatment}
        data-tag-for-under-age-of-consent={policyFlags.tag_for_under_age_of_consent}
        data-max-rating={policyFlags.max_ad_content_rating}
        data-coppa-compliant="true"
        data-designed-for-families="true"
        className="bg-white rounded-[28px] overflow-hidden max-w-sm w-full border border-[#DCE6F7] shadow-2xl relative text-center"
      >
        {/* Top Metadata Header */}
        <div className="flex items-center justify-between gap-2 px-4 py-2.5 bg-[#F5F8FF] border-b border-[#DCE6F7] text-[11px] font-bold text-[#77859A]">
          <span className="inline-flex items-center gap-1.5 min-w-0">
            <span className="px-1.5 py-0.5 rounded-md bg-white border border-[#C9D8EE] text-[10px] font-extrabold text-[#2F7FE3] shrink-0">
              {isTestUnit ? 'Test Ad' : 'Ad'}
            </span>
            <span className="truncate">Family-Safe Break</span>
          </span>
          <span className="inline-flex items-center gap-1 text-[#2E8B57] font-extrabold shrink-0">
            <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
            COPPA · G-Rated
          </span>
        </div>

        {/* Ultra-HD 3D Cartoon Creative */}
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#DCEEFF]">
          <img
            src={creative.image}
            alt={creative.title}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#1A2438]/85 via-[#1A2438]/20 to-transparent" />
          <div className="absolute bottom-3 left-4 right-4 text-left text-white">
            <h3 className="text-base font-extrabold leading-tight drop-shadow-sm">
              {creative.title}
            </h3>
            <p className="text-xs font-semibold text-white/90 mt-0.5">
              {creative.subtitle}
            </p>
          </div>
        </div>

        {/* Linear Countdown Progress Bar */}
        <div className="h-1.5 w-full bg-[#DCEEFF] overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-[#4C91E8] to-[#9274E8] transition-all duration-1000 ease-linear"
            style={{ width: `${((INTERSTITIAL_DURATION_SECONDS - countdown) / INTERSTITIAL_DURATION_SECONDS) * 100}%` }}
          />
        </div>

        {/* Countdown & Seamless Skip Action */}
        <div className="p-4 flex items-center justify-between gap-3">
          <span className="text-xs font-bold text-[#77859A] tabular-nums">
            {countdown > 0 ? `Auto-opening in ${countdown}s` : 'Opening...'}
          </span>

          <motion.button
            type="button"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.94 }}
            transition={BOUNCY_TAP_SPRING}
            onClick={handleClose}
            className="min-h-[48px] px-4 py-2 rounded-[16px] bg-gradient-to-b from-[#4C91E8] to-[#3A7FD6] text-white font-extrabold text-xs sm:text-sm cursor-pointer border-b-[3px] border-b-[#2B64B0] inline-flex items-center gap-1.5 whitespace-nowrap shadow-sm"
          >
            <span>{countdown > 0 ? 'Skip Break' : 'Opening...'}</span>
            <X className="w-4 h-4" />
          </motion.button>
        </div>
      </SpringModalPanel>
    </SpringModalOverlay>
  );
};
