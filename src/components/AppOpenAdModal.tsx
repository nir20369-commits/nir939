import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ShieldCheck, Sparkles, ArrowRight } from 'lucide-react';
import { adMobService, FAMILY_AD_CREATIVES, FamilyAdCreative } from '../services/adMobService';
import { sounds } from '../services/soundEffects';
import { SpringModalOverlay, SpringModalPanel, BOUNCY_TAP_SPRING } from './SpringMotion';

export const AppOpenAdModal: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [countdown, setCountdown] = useState(3);
  const [creative, setCreative] = useState<FamilyAdCreative>(FAMILY_AD_CREATIVES[0]);

  useEffect(() => {
    return adMobService.subscribeAppOpenState((showing) => {
      setIsOpen(showing);
      if (showing) {
        setCountdown(3);
        setCreative(adMobService.getNextCreative());
      }
    });
  }, []);

  useEffect(() => {
    if (!isOpen || countdown <= 0) return;
    const t = window.setInterval(() => setCountdown((p) => p - 1), 1000);
    return () => window.clearInterval(t);
  }, [isOpen, countdown]);

  const handleContinue = () => {
    sounds.playPop();
    adMobService.closeAppOpen();
  };

  return (
    <SpringModalOverlay isOpen={isOpen} backdropClassName="bg-[#1A2438]/76 backdrop-blur-md">
      <SpringModalPanel className="bg-white rounded-[28px] overflow-hidden max-w-sm w-full border border-[#DCE6F7] shadow-2xl text-center">
        <div className="flex items-center justify-between px-4 py-2.5 bg-[#F5F8FF] border-b border-[#DCE6F7] text-[11px] font-bold text-[#77859A]">
          <span className="inline-flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-[#9274E8]" />
            App Open Sponsor
          </span>
          <span className="inline-flex items-center gap-1 text-[#2E8B57] font-extrabold">
            <ShieldCheck className="w-3.5 h-3.5" />
            G-Rated · COPPA
          </span>
        </div>

        <div className="relative aspect-[16/10] bg-[#DCEEFF]">
          <img
            src={creative.image}
            alt={creative.title}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#1A2438]/85 via-[#1A2438]/20 to-transparent" />
          <div className="absolute bottom-3 left-4 right-4 text-left text-white">
            <h3 className="text-base font-extrabold leading-tight">{creative.title}</h3>
            <p className="text-xs font-semibold text-white/90 mt-0.5">{creative.subtitle}</p>
          </div>
        </div>

        <div className="p-4 flex items-center justify-between gap-3">
          <span className="text-xs font-bold text-[#77859A] tabular-nums">
            {countdown > 0 ? `Welcome in ${countdown}s` : 'Ready to play!'}
          </span>
          <motion.button
            type="button"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.95 }}
            transition={BOUNCY_TAP_SPRING}
            onClick={handleContinue}
            className="min-h-[48px] px-4 py-2 rounded-[16px] bg-gradient-to-b from-[#4C91E8] to-[#3A7FD6] text-white font-extrabold text-xs sm:text-sm border-b-[3px] border-b-[#2B64B0] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <span>Continue to App</span>
            <ArrowRight className="w-4 h-4" />
          </motion.button>
        </div>
      </SpringModalPanel>
    </SpringModalOverlay>
  );
};
