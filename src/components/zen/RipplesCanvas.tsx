import { useEffect, useRef, useState } from 'react';
import { Smartphone } from 'lucide-react';

interface Ripple {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  color: string;
  lineWidth: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  decay: number;
  color: string;
}

const PALETTE = ['#84A98C', '#52796F', '#CAD2C5'];

export default function RipplesCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [vibrationEnabled, setVibrationEnabled] = useState(true);
  const vibrationRef = useRef(vibrationEnabled);
  vibrationRef.current = vibrationEnabled;

  const ripplesRef = useRef<Ripple[]>([]);
  const particlesRef = useRef<Particle[]>([]);
  const lastVibeRef = useRef(0);
  const pointerDownRef = useRef(false);
  const lastSpawnRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);

    let rafId = 0;

    const render = () => {
      const rect = canvas.getBoundingClientRect();
      const w = rect.width;
      const h = rect.height;

      ctx.fillStyle = 'rgba(15, 23, 42, 0.28)';
      ctx.fillRect(0, 0, w, h);

      // Update & draw ripples
      const nextRipples: Ripple[] = [];
      for (const r of ripplesRef.current) {
        r.radius += 1.45;
        r.alpha *= 0.982;
        if (r.alpha > 0.015 && r.radius < r.maxRadius) {
          ctx.beginPath();
          ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
          ctx.strokeStyle = r.color;
          ctx.globalAlpha = r.alpha;
          ctx.lineWidth = r.lineWidth;
          ctx.stroke();

          // Soft inner echo ring
          if (r.radius > 16) {
            ctx.beginPath();
            ctx.arc(r.x, r.y, r.radius * 0.62, 0, Math.PI * 2);
            ctx.globalAlpha = r.alpha * 0.4;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
          nextRipples.push(r);
        }
      }
      ripplesRef.current = nextRipples;

      // Update & draw particles
      const nextParticles: Particle[] = [];
      for (const p of particlesRef.current) {
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.99;
        p.vy *= 0.99;
        p.alpha -= p.decay;
        if (p.alpha > 0.015) {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fillStyle = p.color;
          ctx.globalAlpha = p.alpha;
          ctx.fill();
          nextParticles.push(p);
        }
      }
      particlesRef.current = nextParticles;
      ctx.globalAlpha = 1;

      rafId = requestAnimationFrame(render);
    };

    // Initial calm clear
    const rect = canvas.getBoundingClientRect();
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(0, 0, rect.width, rect.height);
    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, []);

  const spawnWave = (clientX: number, clientY: number, burst = false) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;

    const color = PALETTE[Math.floor(Math.random() * PALETTE.length)];
    ripplesRef.current.push({
      x,
      y,
      radius: 4,
      maxRadius: burst ? 150 : 115,
      alpha: burst ? 0.72 : 0.48,
      color,
      lineWidth: burst ? 2.2 : 1.5,
    });

    const count = burst ? 10 : 4;
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = (burst ? 0.7 : 0.45) + Math.random() * 1.1;
      particlesRef.current.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: 1.5 + Math.random() * 2.5,
        alpha: 0.75,
        decay: 0.008 + Math.random() * 0.008,
        color: PALETTE[Math.floor(Math.random() * PALETTE.length)],
      });
    }

    if (vibrationRef.current && typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      const now = performance.now();
      if (burst || now - lastVibeRef.current > 140) {
        try {
          navigator.vibrate(burst ? 14 : 7);
        } catch {
          // Ignore unsupported vibration calls
        }
        lastVibeRef.current = now;
      }
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-[#CAD2C5]/80">
          Tocá o deslizá el dedo por el agua calma para expandir ondas de luz.
        </p>
        <button
          type="button"
          onClick={() => setVibrationEnabled((v) => !v)}
          aria-pressed={vibrationEnabled}
          className={`min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-medium flex items-center gap-2 border transition-colors whitespace-nowrap ${
            vibrationEnabled
              ? 'bg-[#52796F]/30 border-[#84A98C]/50 text-[#F1F5F9]'
              : 'bg-[#0F172A]/55 border-[#CAD2C5]/15 text-[#CAD2C5]/65'
          }`}
        >
          <Smartphone className="w-3.5 h-3.5 text-[#84A98C]" aria-hidden="true" />
          <span>{vibrationEnabled ? 'Vibración suave: sí' : 'Vibración suave: no'}</span>
        </button>
      </div>

      <div className="relative rounded-2xl overflow-hidden border border-[#CAD2C5]/15 bg-[#0F172A]">
        <canvas
          ref={canvasRef}
          onPointerDown={(e) => {
            pointerDownRef.current = true;
            e.currentTarget.setPointerCapture(e.pointerId);
            spawnWave(e.clientX, e.clientY, true);
          }}
          onPointerMove={(e) => {
            if (!pointerDownRef.current) return;
            const now = performance.now();
            if (now - lastSpawnRef.current > 45) {
              lastSpawnRef.current = now;
              spawnWave(e.clientX, e.clientY, false);
            }
          }}
          onPointerUp={() => {
            pointerDownRef.current = false;
          }}
          onPointerCancel={() => {
            pointerDownRef.current = false;
          }}
          className="w-full h-[340px] sm:h-[400px] block touch-none cursor-pointer"
        />
      </div>
    </div>
  );
}
