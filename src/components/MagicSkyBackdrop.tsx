import React from 'react';
import liveMagicKingdomBg from '../assets/images/live_magic_kingdom_bg_1798196964014.jpg';

interface MagicSkyBackdropProps {
  framed?: boolean;
  variant?: 'home' | 'soft';
}

const LIVE_BUBBLES = [
  { id: 'b1', left: '4%', size: 30, duration: '22s', delay: '0s', drift: 'magic-bubble-drift-a', mobileShow: true },
  { id: 'b2', left: '12%', size: 18, duration: '19s', delay: '-8s', drift: 'magic-bubble-drift-b', mobileShow: false },
  { id: 'b3', left: '26%', size: 14, duration: '25s', delay: '-14s', drift: 'magic-bubble-drift-a', mobileShow: false },
  { id: 'b4', left: '74%', size: 16, duration: '24s', delay: '-10s', drift: 'magic-bubble-drift-b', mobileShow: false },
  { id: 'b5', left: '87%', size: 20, duration: '21s', delay: '-4s', drift: 'magic-bubble-drift-b', mobileShow: true },
  { id: 'b6', left: '94%', size: 32, duration: '20s', delay: '-13s', drift: 'magic-bubble-drift-a', mobileShow: true },
];

const LIVE_SPARKLES = [
  { id: 's1', top: '12%', left: '4%', size: 20, delay: '0s', dur: '3.6s', color: '#FFE97D', mobileShow: true },
  { id: 's2', top: '34%', left: '2.5%', size: 15, delay: '1.2s', dur: '4.2s', color: '#FFFFFF', mobileShow: false },
  { id: 's3', top: '62%', left: '4.5%', size: 18, delay: '0.7s', dur: '3.9s', color: '#FFD8F0', mobileShow: true },
  { id: 's4', top: '10%', right: '5%', size: 22, delay: '0.5s', dur: '3.5s', color: '#FFF2A6', mobileShow: true },
  { id: 's5', top: '38%', right: '3%', size: 16, delay: '1.8s', dur: '4.1s', color: '#FFFFFF', mobileShow: false },
  { id: 's6', top: '68%', right: '4%', size: 18, delay: '1.0s', dur: '3.8s', color: '#FFE58A', mobileShow: true },
];

const DRIFTING_CLOUDS = [
  { id: 'c1', top: '7%', width: 150, height: 48, className: 'magic-cloud-glide-slow opacity-50' },
  { id: 'c2', top: '19%', width: 118, height: 38, className: 'magic-cloud-glide-fast opacity-40' },
];

/**
 * Living Ultra-HD Magical Sky Kingdom Backdrop (60fps GPU-only)
 * - Keeps the custom Pixar-style rainbow sky artwork razor-sharp (no blurry CSS scale loops)
 * - Animates crisp twinkling magician stars, smooth drifting clouds & floating iridescent sparkles
 * - Respects prefers-reduced-motion automatically via CSS
 */
export const MagicSkyBackdrop: React.FC<MagicSkyBackdropProps> = ({
  framed = false,
  variant = 'home',
}) => {
  const isSoft = variant === 'soft';

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none z-0 overflow-hidden select-none bg-gradient-to-b from-[#9ADBFF] via-[#DCF2FF] to-[#FDE4F2] ${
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
          isSoft ? 'opacity-85' : 'opacity-100'
        }`}
      />

      {/* Crisp Gently Drifting Clouds — desktop/tablet only for rock-solid phone 60fps */}
      {DRIFTING_CLOUDS.map((cloud) => (
        <div
          key={cloud.id}
          style={{
            top: cloud.top,
            width: `${cloud.width}px`,
            height: `${cloud.height}px`,
          }}
          className={`hidden md:block absolute -left-40 rounded-full ${cloud.className} ${
            isSoft ? 'opacity-30' : 'opacity-65'
          }`}
        >
          <div className="absolute inset-0 rounded-full bg-white/85" />
          <div className="absolute -top-4 left-5 w-14 h-14 rounded-full bg-white/90" />
          <div className="absolute -top-6 left-14 w-16 h-16 rounded-full bg-white/95" />
          <div className="absolute -top-3 right-5 w-12 h-12 rounded-full bg-white/85" />
        </div>
      ))}

      {/* Floating Iridescent Soap Bubbles — trimmed on compact phones to eliminate jank */}
      {LIVE_BUBBLES.filter((b) => !isSoft || b.mobileShow).map((b) => (
        <span
          key={b.id}
          className={`hidden sm:block absolute -bottom-12 rounded-full ${b.drift}`}
          style={{
            left: b.left,
            width: `${isSoft ? Math.round(b.size * 0.8) : b.size}px`,
            height: `${isSoft ? Math.round(b.size * 0.8) : b.size}px`,
            animationDuration: b.duration,
            animationDelay: b.delay,
            background:
              'radial-gradient(circle at 30% 28%, rgba(255,255,255,0.96) 0%, rgba(164,218,255,0.34) 60%, rgba(255,190,235,0.36) 100%)',
            border: '1.5px solid rgba(255,255,255,0.9)',
          }}
        />
      ))}

      {/* Twinkling Golden & Pastel Star Sparkles */}
      {LIVE_SPARKLES.filter((s) => !isSoft || s.mobileShow).map((s) => (
        <svg
          key={s.id}
          viewBox="0 0 24 24"
          className={`${s.mobileShow ? 'block' : 'hidden md:block'} absolute magic-sparkle-twinkle`}
          style={{
            top: s.top,
            left: s.left,
            right: s.right,
            width: `${isSoft ? Math.round(s.size * 0.85) : s.size}px`,
            height: `${isSoft ? Math.round(s.size * 0.85) : s.size}px`,
            animationDelay: s.delay,
            animationDuration: s.dur,
          }}
          fill={s.color}
        >
          <path d="M12 1.5C12.7 7.6 16.4 11.3 22.5 12C16.4 12.7 12.7 16.4 12 22.5C11.3 16.4 7.6 12.7 1.5 12C7.6 11.3 11.3 7.6 12 1.5Z" />
        </svg>
      ))}

      {/* Crisp Balanced Sky Veil — zero milky haze, ultra-HD foreground clarity */}
      <div
        className={`absolute inset-0 ${
          isSoft
            ? 'bg-gradient-to-b from-white/28 via-white/36 to-[#F8FAFF]/40'
            : 'bg-gradient-to-b from-white/14 via-white/20 to-white/28'
        }`}
      />
    </div>
  );
};
