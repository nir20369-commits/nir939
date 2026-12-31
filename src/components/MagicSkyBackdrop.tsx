import React from 'react';
import liveMagicKingdomBg from '../assets/images/live_magic_kingdom_bg_1798196964014.jpg';

interface MagicSkyBackdropProps {
  framed?: boolean;
  variant?: 'home' | 'soft';
}

const LIVE_SPARKLES = [
  { id: 's1', top: '12%', left: '4%', size: 20, delay: '0s', dur: '3.8s', color: '#FFE97D', mobileShow: true },
  { id: 's4', top: '10%', right: '5%', size: 22, delay: '0.6s', dur: '3.6s', color: '#FFF2A6', mobileShow: true },
  { id: 's3', top: '62%', left: '4.5%', size: 17, delay: '0.9s', dur: '4.2s', color: '#FFD8F0', mobileShow: false },
  { id: 's6', top: '68%', right: '4%', size: 18, delay: '1.2s', dur: '4.0s', color: '#FFE58A', mobileShow: false },
];

/**
 * Ultra-HD Magical Sky Kingdom Backdrop (Zero Scroll Lag on Every Device)
 * - Keeps custom Pixar-style rainbow sky artwork 100% razor-sharp at native resolution
 * - Minimal lightweight corner sparkles on larger screens (zero drifting full-viewport repaint)
 */
export const MagicSkyBackdrop: React.FC<MagicSkyBackdropProps> = ({
  framed = false,
  variant = 'home',
}) => {
  const isSoft = variant === 'soft';

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none z-0 overflow-hidden select-none bg-gradient-to-b from-[#7DD3FC] via-[#E0F2FE] to-[#FEF9C3] ${
        framed ? 'absolute inset-0' : 'fixed inset-0'
      }`}
    >
      {/* Ultra-HD Magical Rainbow Kingdom Sky Artwork — sharp 1:1 native clarity */}
      <img
        src={liveMagicKingdomBg}
        alt=""
        referrerPolicy="no-referrer"
        decoding="async"
        className={`w-full h-full object-cover object-center ${
          isSoft ? 'opacity-88' : 'opacity-100'
        }`}
      />

      {/* Lightweight Twinkling Golden Corner Stars */}
      {LIVE_SPARKLES.filter((s) => !isSoft || s.mobileShow).map((s) => (
        <svg
          key={s.id}
          viewBox="0 0 24 24"
          className={`${s.mobileShow ? 'hidden sm:block' : 'hidden lg:block'} absolute magic-sparkle-twinkle`}
          style={{
            top: s.top,
            left: s.left,
            right: s.right,
            width: `${s.size}px`,
            height: `${s.size}px`,
            animationDelay: s.delay,
            animationDuration: s.dur,
          }}
          fill={s.color}
        >
          <path d="M12 1.5C12.7 7.6 16.4 11.3 22.5 12C16.4 12.7 12.7 16.4 12 22.5C11.3 16.4 7.6 12.7 1.5 12C7.6 11.3 11.3 7.6 12 1.5Z" />
        </svg>
      ))}

      {/* Crisp Balanced Sky Veil — ultra-HD vibrant clarity with crisp foreground contrast */}
      <div
        className={`absolute inset-0 ${
          isSoft
            ? 'bg-gradient-to-b from-white/16 via-white/22 to-[#F0F9FF]/28'
            : 'bg-gradient-to-b from-white/6 via-white/10 to-white/14'
        }`}
      />
    </div>
  );
};
