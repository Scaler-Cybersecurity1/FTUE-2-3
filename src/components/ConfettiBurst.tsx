import React, { useEffect, useRef } from 'react';
import { CheckCircle2 } from 'lucide-react';

interface ConfettiBurstProps {
  active: boolean;
  burstKey: number;
  bannerText?: string | null;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  rotation: number;
  vRot: number;
  alpha: number;
}

const COLORS = ['#0071E3', '#34C759', '#5E5CE6', '#FF9500', '#FF3B30', '#AF52DE'];

export const ConfettiBurst: React.FC<ConfettiBurstProps> = ({ active, burstKey, bannerText }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!active || burstKey === 0) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const particles: Particle[] = [];
    const count = 120;
    for (let i = 0; i < count; i++) {
      const fromLeft = i % 2 === 0;
      particles.push({
        x: fromLeft ? canvas.width * 0.25 : canvas.width * 0.75,
        y: canvas.height * 0.35,
        vx: (Math.random() - 0.5) * 14 + (fromLeft ? 2.5 : -2.5),
        vy: Math.random() * -11 - 4,
        size: Math.random() * 8 + 5,
        color: COLORS[i % COLORS.length],
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.25,
        alpha: 1,
      });
    }

    let rafId = 0;
    const tick = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      let alive = 0;
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.32;
        p.vx *= 0.99;
        p.rotation += p.vRot;
        p.alpha -= 0.008;
        if (p.alpha <= 0 || p.y > canvas.height + 20) continue;
        alive++;
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size * 0.55);
        ctx.restore();
      }
      if (alive > 0) {
        rafId = requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [active, burstKey]);

  if (!active) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-50">
      <canvas ref={canvasRef} className="w-full h-full block" />
      {bannerText && (
        <div className="fixed top-[72px] left-1/2 -translate-x-1/2 px-5 py-2.5 rounded-full bg-[#1D1D1F] text-white text-[13px] font-semibold shadow-xl flex items-center gap-2 animate-green-pop">
          <CheckCircle2 className="w-4 h-4 text-[#34C759]" />
          <span>{bannerText}</span>
        </div>
      )}
    </div>
  );
};
