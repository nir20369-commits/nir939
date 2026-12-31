import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Play, Shield, WifiOff, Heart } from 'lucide-react';
import { sounds, speakText } from '../services/soundEffects';
import { AppSettings } from '../types';
import { getChildAvatarById } from '../data/childAvatars';
import splash8dHero from '../assets/images/ui_8d_splash_hero_1797424018653.jpg';
import liveMagicKingdomBg from '../assets/images/live_magic_kingdom_bg_1798196964014.jpg';
import { BOUNCY_CARD_SPRING, BOUNCY_TAP_SPRING } from '../components/SpringMotion';
import { AdMobBanner } from '../components/AdMobBanner';

interface SplashScreenProps {
  onStart: () => void;
  settings?: AppSettings;
  onUpdateSettings?: (updated: AppSettings) => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({
  onStart,
  settings,
  onUpdateSettings,
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const activeAge = settings?.ageGroup || 'preschool';
  const isToddler = activeAge === 'toddler';
  const avatar = getChildAvatarById(settings?.childAvatarId);

  const handleSelectAge = (targetAge: 'toddler' | 'preschool') => {
    sounds.playPop();
    if (settings && onUpdateSettings) {
      onUpdateSettings({
        ...settings,
        ageGroup: targetAge,
        speechRate: targetAge === 'toddler' ? 0.88 : 0.96,
      });
    }
    speakText(
      targetAge === 'toddler'
        ? 'Ages 2 to 4 Easy Mode selected!'
        : 'Ages 5 to 8 Explorer Mode selected!',
      { rate: targetAge === 'toddler' ? 0.88 : 0.98 }
    );
  };

  return (
    <div className="flex-1 min-h-[100dvh] w-full flex flex-col items-center px-4 py-6 sm:p-8 bg-gradient-to-b from-[#9ADBFF] via-[#DCF2FF] to-[#FDE4F2] select-none overflow-x-clip overflow-y-auto text-center relative">
      {/* Live Ultra-HD Magical Rainbow Kingdom Backdrop — crisp native resolution */}
      <img
        src={liveMagicKingdomBg}
        alt=""
        aria-hidden="true"
        referrerPolicy="no-referrer"
        className="pointer-events-none fixed inset-0 w-full h-full object-cover object-center"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-gradient-to-b from-white/10 via-white/18 to-white/26"
      />
      {/* Twinkling Corner Sparkles */}
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="#FFE97D" className="pointer-events-none absolute top-10 left-6 w-6 h-6 magic-sparkle-twinkle">
        <path d="M12 1.5C12.7 7.6 16.4 11.3 22.5 12C16.4 12.7 12.7 16.4 12 22.5C11.3 16.4 7.6 12.7 1.5 12C7.6 11.3 11.3 7.6 12 1.5Z" />
      </svg>
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="#FFFFFF" style={{ animationDelay: '1.1s' }} className="pointer-events-none absolute top-16 right-8 w-5 h-5 magic-sparkle-twinkle">
        <path d="M12 1.5C12.7 7.6 16.4 11.3 22.5 12C16.4 12.7 12.7 16.4 12 22.5C11.3 16.4 7.6 12.7 1.5 12C7.6 11.3 11.3 7.6 12 1.5Z" />
      </svg>

      <div className="relative z-10 w-full max-w-lg mx-auto my-auto flex flex-col items-center gap-5 sm:gap-6">
        {/* Eyebrow + Hero Showcase */}
        <div className="w-full flex flex-col items-center gap-3 sm:gap-4">
          {/* Clean Eyebrow */}
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={BOUNCY_CARD_SPRING}
            className="inline-flex items-center gap-2 bg-white text-[#111F38] font-extrabold text-xs sm:text-sm px-4 py-1.5 rounded-full shadow-sm border-2 border-[#D0E0F7]"
          >
            <span className="text-base">{avatar.emoji}</span>
            <span>Ages 2–8 · 3D Cartoon World</span>
          </motion.div>

          {/* Crisp 3D Cartoon Hero Showcase */}
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ ...BOUNCY_CARD_SPRING, delay: 0.05 }}
            className="relative w-full group"
          >
            <div className="w-full max-w-[440px] mx-auto aspect-[16/10] rounded-[28px] overflow-hidden shadow-[0_20px_44px_-12px_rgba(20,48,98,0.26),0_5px_0_rgba(255,255,255,0.95)] border-4 border-white bg-gradient-to-tr from-[#3B82F6] to-[#7C5CE6] flex items-center justify-center relative">
              {!imgFailed ? (
                <img
                  src={splash8dHero}
                  alt="3D cartoon lion cub, baby dinosaur holding a golden star, and bunny painting a rainbow"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.03]"
                  onError={() => setImgFailed(true)}
                />
              ) : (
                <div className="flex flex-col items-center justify-center gap-2 text-white p-4">
                  <div className="flex items-center gap-3 text-4xl">
                    <span>🦁</span>
                    <span>🎨</span>
                    <span>🦕</span>
                  </div>
                  <span className="text-xs font-bold tracking-wide uppercase">
                    Play · Color · Learn
                  </span>
                </div>
              )}
            </div>

            <motion.div
              animate={{ y: [0, -6, 0] }}
              transition={{ repeat: Infinity, duration: 3, ease: 'easeInOut' }}
              className="absolute -top-3 right-2 sm:right-5 w-11 h-11 bg-gradient-to-b from-[#FFE5A5] to-[#F59E0B] rounded-[15px] border-2 border-white shadow-[0_6px_14px_rgba(20,48,98,0.22)] flex items-center justify-center text-xl"
            >
              ⭐
            </motion.div>
            <motion.div
              animate={{ y: [0, 6, 0] }}
              transition={{ repeat: Infinity, duration: 3.3, ease: 'easeInOut' }}
              className="absolute -bottom-3 left-2 sm:left-5 w-11 h-11 bg-gradient-to-b from-[#FCE8DE] to-[#E57B52] rounded-[15px] border-2 border-white shadow-[0_6px_14px_rgba(20,48,98,0.22)] flex items-center justify-center text-xl"
            >
              🎨
            </motion.div>
          </motion.div>
        </div>

        {/* Title + Age Toggle + CTA */}
        <div className="w-full flex flex-col items-center gap-4 sm:gap-5">
          {/* Studio Title */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ ...BOUNCY_CARD_SPRING, delay: 0.12 }}
            className="space-y-1.5"
          >
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#111F38] tracking-tight leading-[1.08] [text-wrap:balance]">
              Kids Coloring &amp;
              <span className="block text-[#2563EB] mt-0.5">
                Learning Games
              </span>
            </h1>
            <p className="text-xs sm:text-sm font-extrabold text-[#2B3F60] pt-0.5">
              265 Coloring Pages · ABC · Numbers · Hindi · Puzzles
            </p>
          </motion.div>

          {/* Quick Age Mode Selector */}
          {settings && onUpdateSettings && (
            <div className="w-full max-w-sm bg-white p-1.5 rounded-[22px] border-2 border-[#DCE6F7] shadow-xs grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => handleSelectAge('toddler')}
                className={`min-h-[46px] px-3 py-2 rounded-[16px] text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
                  isToddler
                    ? 'bg-[#4C91E8] text-white shadow-xs'
                    : 'text-[#77859A] hover:bg-[#DCEEFF]/50 hover:text-[#263650]'
                }`}
              >
                <span>🐣</span>
                <span>Ages 2–4 Easy</span>
              </button>
              <button
                type="button"
                onClick={() => handleSelectAge('preschool')}
                className={`min-h-[46px] px-3 py-2 rounded-[16px] text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
                  !isToddler
                    ? 'bg-[#9274E8] text-white shadow-xs'
                    : 'text-[#77859A] hover:bg-[#EFE9FF]/50 hover:text-[#263650]'
                }`}
              >
                <span>🚀</span>
                <span>Ages 5–8 Explorer</span>
              </button>
            </div>
          )}

          {/* Primary CTA */}
          <motion.div
            initial={{ opacity: 0, y: 14, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ ...BOUNCY_CARD_SPRING, delay: 0.18 }}
            className="w-full max-w-xs space-y-2.5"
          >
            <motion.button
              whileHover={{ scale: 1.02, y: -2 }}
              whileTap={{ scale: 0.96, y: 2 }}
              transition={BOUNCY_TAP_SPRING}
              onClick={() => {
                sounds.playFanfare();
                onStart();
              }}
              className="cartoon-btn-3d ui-hero-shine w-full min-h-[54px] py-3 px-6 rounded-[22px] bg-gradient-to-b from-[#4C91E8] to-[#3A7FD6] text-white font-extrabold text-lg sm:text-xl shadow-[0_7px_0_#2B64B0,0_18px_28px_-6px_rgba(76,145,232,0.42),inset_0_2px_0_rgba(255,255,255,0.5)] border-2 border-[#B8D8FF] flex items-center justify-center gap-3 cursor-pointer whitespace-nowrap"
            >
              <span className="w-9 h-9 rounded-[13px] bg-white text-[#4C91E8] flex items-center justify-center shadow-inner shrink-0">
                <Play className="w-5 h-5 fill-[#4C91E8] ml-0.5" />
              </span>
              <span className="tracking-wide">START LEARNING</span>
            </motion.button>

            <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs font-semibold text-[#77859A]">
              <span className="inline-flex items-center gap-1">
                <Shield className="w-3.5 h-3.5 text-[#4C91E8]" />
                Kid-Safe
              </span>
              <span className="text-[#C7D5EB]">·</span>
              <span className="inline-flex items-center gap-1">
                <WifiOff className="w-3.5 h-3.5 text-[#9274E8]" />
                Works Offline
              </span>
              <span className="text-[#C7D5EB]">·</span>
              <span className="inline-flex items-center gap-1">
                <Heart className="w-3.5 h-3.5 text-[#E57B52] fill-[#E57B52]" />
                Bilingual Voice
              </span>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Clearly separated COPPA-safe Google Play Families bottom banner */}
      <div className="relative z-10 w-full max-w-lg mx-auto mt-4">
        <AdMobBanner format="banner" />
      </div>
    </div>
  );
};
