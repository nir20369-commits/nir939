import React from 'react';
import magicSkyBackdrop from '../assets/images/magician_sky_backdrop_1798035060934.jpg';

interface MagicSkyBackdropProps {
  framed?: boolean;
  variant?: 'home' | 'soft';
}

const EDGE_BUBBLES = [
  { id: 'b1', left: '2.5%', size: 32, duration: '21s', delay: '0s', drift: 'magic-bubble-drift-a' },
  { id: 'b2', left: '6.8%', size: 20, duration: '17s', delay: '-7s', drift: 'magic-bubble-drift-b' },
  { id: 'b3', left: '11%', size: 14, duration: '24s', delay: '-13s', drift: 'magic-bubble-drift-a' },
  { id: 'b4', left: '89%', size: 16, duration: '22s', delay: '-4s', drift: 'magic-bubble-drift-b' },
  { id: 'b5', left: '93.5%', size: 30, duration: '19s', delay: '-10s', drift: 'magic-bubble-drift-a' },
  { id: 'b6', left: '96.5%', size: 18, duration: '25s', delay: '-15s', drift: 'magic-bubble-drift-b' },
];

const SOFT_BUBBLES = [
  EDGE_BUBBLES[0],
  EDGE_BUBBLES[2],
  EDGE_BUBBLES[3],
  EDGE_BUBBLES[4],
];

const EDGE_SPARKLES = [
  { id: 's1', top: '12%', left: '3.5%', size: 18, delay: '0s', dur: '3.6s', color: '#FFE88A' },
  { id: 's2', top: '27%', left: '8.2%', size: 12, delay: '1.2s', dur: '3.0s', color: '#FFFFFF' },
  { id: 's3', top: '50%', left: '2.6%', size: 15, delay: '0.7s', dur: '4.1s', color: '#FFD96B' },
  { id: 's4', top: '76%', left: '5.8%', size: 13, delay: '1.9s', dur: '3.3s', color: '#FFFFFF' },
  { id: 's5', top: '11%', right: '4.5%', size: 20, delay: '0.4s', dur: '3.8s', color: '#FFF0A8' },
  { id: 's6', top: '31%', right: '7.5%', size: 13, delay: '1.6s', dur: '2.9s', color: '#FFFFFF' },
  { id: 's7', top: '56%', right: '3.4%', size: 16, delay: '1.0s', dur: '4.2s', color: '#FFE27D' },
  { id: 's8', top: '79%', right: '6.4%', size: 14, delay: '2.3s', dur: '3.4s', color: '#FFFFFF' },
];

const SOFT_SPARKLES = [
  EDGE_SPARKLES[0],
  EDGE_SPARKLES[3],
  EDGE_SPARKLES[4],
  EDGE_SPARKLES[6],
];

const EDGE_FIREFLIES = [
  { id: 'f1', top: '22%', left: '5%', size: 6, delay: '0s', dur: '6.5s' },
  { id: 'f2', top: '42%', left: '9%', size: 5, delay: '-2s', dur: '7.2s' },
  { id: 'f3', top: '65%', left: '4%', size: 7, delay: '-4s', dur: '8s' },
  { id: 'f4', top: '20%', right: '6%', size: 6, delay: '-1s', dur: '7s' },
  { id: 'f5', top: '46%', right: '8.5%', size: 5, delay: '-3.5s', dur: '6.8s' },
  { id: 'f6', top: '69%', right: '5%', size: 7, delay: '-5s', dur: '7.8s' },
];

/**
 * 8D HD Pro Max Animated Magical Sky World Backdrop
 * - Ultra-HD Pixar-style sunlit morning sky with clear luminous center
 * - Pure GPU-accelerated CSS transforms & opacity (silky 60fps on phones & desktops)
 * - `variant="soft"` uses fewer layers and a calmer veil on inner learning screens
 * - Automatically stills itself under prefers-reduced-motion
 */
export const MagicSkyBackdrop: React.FC<MagicSkyBackdropProps> = ({
  framed = false,
  variant = 'home',
}) => {
  const isSoft = variant === 'soft';
  const bubbles = isSoft ? SOFT_BUBBLES : EDGE_BUBBLES;
  const sparkles = isSoft ? SOFT_SPARKLES : EDGE_SPARKLES;

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none z-0 overflow-hidden select-none ${
        framed ? 'absolute inset-0' : 'fixed inset-0'
      }`}
    >
      {/* Slowly breathing ultra-HD 3D Pixar sky world */}
      <img
        src={magicSkyBackdrop}
        alt=""
        referrerPolicy="no-referrer"
        decoding="sync"
        className={`w-full h-full object-cover object-center magic-sky-kenburns will-change-transform ${
          isSoft ? 'opacity-72' : 'opacity-100'
        }`}
      />

      {/* Volumetric golden sunbeams sweeping gently from the sunlit top-right corner */}
      <div
        className={`magic-sun-rays absolute -top-[38%] -right-[24%] w-[98vw] h-[98vw] max-w-[1160px] max-h-[1160px] rounded-full pointer-events-none ${
          isSoft ? 'opacity-[0.11]' : 'opacity-[0.22]'
        }`}
      />

      {/* Soft translucent drifting cloud wisps framing upper sky (Home only) */}
      {!isSoft && (
        <>
          <div className="magic-cloud-glide-slow absolute top-[4%] -left-[260px] w-[320px] h-[76px] rounded-full bg-white/42 blur-[24px]" />
          <div className="magic-cloud-glide-fast absolute top-[15%] -left-[210px] w-[230px] h-[56px] rounded-full bg-white/32 blur-[20px]" />
        </>
      )}

      {/* Soft glowing fairy dust motes drifting along outer margins (Home only) */}
      {!isSoft &&
        EDGE_FIREFLIES.map((m) => (
          <span
            key={m.id}
            className="absolute rounded-full bg-[#FFF7C7] magic-mote-float"
            style={{
              top: m.top,
              left: m.left,
              right: m.right,
              width: `${m.size}px`,
              height: `${m.size}px`,
              animationDelay: m.delay,
              animationDuration: m.dur,
              boxShadow: '0 0 12px 3px rgba(255, 232, 130, 0.78)',
            }}
          />
        ))}

      {/* Iridescent floating 3D soap bubbles along outer edges */}
      {bubbles.map((b) => (
        <span
          key={b.id}
          className={`absolute -bottom-12 rounded-full ${b.drift}`}
          style={{
            left: b.left,
            width: `${b.size}px`,
            height: `${b.size}px`,
            animationDuration: b.duration,
            animationDelay: b.delay,
            background:
              'radial-gradient(circle at 30% 28%, rgba(255,255,255,0.95) 0%, rgba(255,255,255,0.3) 30%, rgba(164,218,255,0.22) 64%, rgba(214,190,255,0.32) 100%)',
            border: '1px solid rgba(255,255,255,0.78)',
            boxShadow:
              'inset -3px -4px 9px rgba(130,184,255,0.24), 0 6px 16px -6px rgba(64,136,228,0.26)',
          }}
        />
      ))}

      {/* Crisp twinkling 4-point fairy sparkles around outer margins */}
      {sparkles.map((s) => (
        <svg
          key={s.id}
          viewBox="0 0 24 24"
          className="absolute magic-sparkle-twinkle"
          style={{
            top: s.top,
            left: s.left,
            right: s.right,
            width: `${s.size}px`,
            height: `${s.size}px`,
            animationDelay: s.delay,
            animationDuration: s.dur,
            filter: `drop-shadow(0 0 6px ${s.color})`,
          }}
          fill={s.color}
        >
          <path d="M12 1.5C12.7 7.6 16.4 11.3 22.5 12C16.4 12.7 12.7 16.4 12 22.5C11.3 16.4 7.6 12.7 1.5 12C7.6 11.3 11.3 7.6 12 1.5Z" />
        </svg>
      ))}

      {/* Atmospheric luminous mist veil — preserves vivid sky edges & crisp readability behind cards */}
      <div
        className={`absolute inset-0 ${
          isSoft
            ? 'bg-gradient-to-b from-white/40 via-white/56 to-white/46'
            : 'bg-gradient-to-b from-white/4 via-white/16 to-white/22'
        }`}
      />
    </div>
  );
};
