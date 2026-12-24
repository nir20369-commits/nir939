import React, { useEffect, useRef } from 'react';

interface SoundWaveVisualizerProps {
  isActive: boolean;
  intensity?: number;
  label?: string;
  colorScheme?: 'purple' | 'rainbow' | 'emerald' | 'amber' | 'sky';
}

export const SoundWaveVisualizer: React.FC<SoundWaveVisualizerProps> = ({
  isActive,
  intensity = 50,
  label,
  colorScheme = 'purple',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let particles: Array<{ x: number; y: number; vx: number; vy: number; radius: number; color: string; alpha: number }> = [];

    // Initialize floating particles
    for (let i = 0; i < 18; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 1.5,
        vy: -Math.random() * 2 - 0.5,
        radius: Math.random() * 4 + 2,
        color: ['#f472b6', '#a855f7', '#38bdf8', '#fbbf24', '#34d399'][Math.floor(Math.random() * 5)],
        alpha: Math.random() * 0.7 + 0.3,
      });
    }

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Draw glowing background wave bars
      const barCount = 24;
      const barWidth = canvas.width / barCount;

      for (let i = 0; i < barCount; i++) {
        const timeFactor = Date.now() * 0.008 + i * 0.4;
        const activeMultiplier = isActive ? (intensity / 50) : 0.25;
        const waveHeight = (Math.sin(timeFactor) * 0.5 + 0.5) * (canvas.height * 0.75) * activeMultiplier + 8;

        const x = i * barWidth + 2;
        const y = canvas.height - waveHeight;

        const grad = ctx.createLinearGradient(0, canvas.height, 0, 0);
        if (colorScheme === 'rainbow') {
          grad.addColorStop(0, '#ec4899');
          grad.addColorStop(0.5, '#8b5cf6');
          grad.addColorStop(1, '#3b82f6');
        } else if (colorScheme === 'emerald') {
          grad.addColorStop(0, '#059669');
          grad.addColorStop(1, '#34d399');
        } else if (colorScheme === 'amber') {
          grad.addColorStop(0, '#d97706');
          grad.addColorStop(1, '#fbbf24');
        } else if (colorScheme === 'sky') {
          grad.addColorStop(0, '#0284c7');
          grad.addColorStop(1, '#38bdf8');
        } else {
          // purple
          grad.addColorStop(0, '#7c3aed');
          grad.addColorStop(0.5, '#c084fc');
          grad.addColorStop(1, '#f472b6');
        }

        ctx.fillStyle = grad;
        ctx.shadowColor = colorScheme === 'rainbow' ? '#ec4899' : '#a855f7';
        ctx.shadowBlur = isActive ? 12 : 3;

        // Rounded bar rectangle
        ctx.beginPath();
        ctx.roundRect(x, y, barWidth - 4, waveHeight, [6, 6, 0, 0]);
        ctx.fill();
      }

      // Draw and update glowing particles if active
      if (isActive) {
        particles.forEach((p) => {
          p.x += p.vx;
          p.y += p.vy;
          if (p.y < 0) {
            p.y = canvas.height + 10;
            p.x = Math.random() * canvas.width;
          }

          ctx.save();
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
          ctx.fillStyle = p.color;
          ctx.shadowColor = p.color;
          ctx.shadowBlur = 10;
          ctx.globalAlpha = p.alpha;
          ctx.fill();
          ctx.restore();
        });
      }

      animId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animId);
    };
  }, [isActive, intensity, colorScheme]);

  return (
    <div className="relative w-full rounded-2xl overflow-hidden bg-slate-900/90 border-2 border-fuchsia-400/50 shadow-[0_0_20px_rgba(168,85,247,0.25)] p-2">
      <canvas
        ref={canvasRef}
        width={400}
        height={90}
        className="w-full h-20 sm:h-24 object-cover rounded-xl block"
      />
      {label && (
        <div className="absolute top-2.5 left-3 px-2 py-0.5 rounded-md bg-black/60 backdrop-blur-xs text-[10px] font-black text-white border border-white/20 flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
          <span>{label}</span>
        </div>
      )}
    </div>
  );
};
