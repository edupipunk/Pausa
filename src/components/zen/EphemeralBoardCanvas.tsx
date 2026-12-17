import { useEffect, useRef, useState } from 'react';
import { Eraser } from 'lucide-react';

interface StrokeSegment {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color: string;
  createdAt: number;
}

const FADE_DURATION_MS = 4000;

const COLORS = [
  { name: 'Salvia', hex: '#84A98C' },
  { name: 'Bruma', hex: '#52796F' },
  { name: 'Arena', hex: '#CAD2C5' },
  { name: 'Alba', hex: '#E2E8F0' },
];

export default function EphemeralBoardCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const segmentsRef = useRef<StrokeSegment[]>([]);
  const drawingRef = useRef(false);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);

  const [selectedColor, setSelectedColor] = useState(COLORS[0].hex);
  const selectedColorRef = useRef(selectedColor);
  selectedColorRef.current = selectedColor;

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

    const render = (now: number) => {
      const rect = canvas.getBoundingClientRect();
      ctx.fillStyle = '#0F172A';
      ctx.fillRect(0, 0, rect.width, rect.height);

      const active: StrokeSegment[] = [];
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      for (const seg of segmentsRef.current) {
        const age = now - seg.createdAt;
        if (age >= FADE_DURATION_MS) continue;

        const life = 1 - age / FADE_DURATION_MS;
        // Soft smooth fade curve
        const alpha = life * life;

        ctx.save();
        ctx.globalAlpha = alpha * 0.35;
        ctx.strokeStyle = seg.color;
        ctx.lineWidth = 11;
        ctx.beginPath();
        ctx.moveTo(seg.x1, seg.y1);
        ctx.lineTo(seg.x2, seg.y2);
        ctx.stroke();

        ctx.globalAlpha = alpha * 0.95;
        ctx.lineWidth = 4.5;
        ctx.beginPath();
        ctx.moveTo(seg.x1, seg.y1);
        ctx.lineTo(seg.x2, seg.y2);
        ctx.stroke();
        ctx.restore();

        active.push(seg);
      }

      segmentsRef.current = active;
      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, []);

  const getLocalPos = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: clientX - rect.left,
      y: clientY - rect.top,
    };
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-[#CAD2C5]/80">
          Trazá líneas o formas suaves con el dedo. Todo se desvanece solo en 4 segundos.
        </p>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 bg-[#0F172A]/60 border border-[#CAD2C5]/15 rounded-xl p-1">
            {COLORS.map((c) => {
              const active = selectedColor === c.hex;
              return (
                <button
                  key={c.hex}
                  type="button"
                  onClick={() => setSelectedColor(c.hex)}
                  aria-label={`Color ${c.name}`}
                  aria-pressed={active}
                  className={`min-h-[36px] min-w-[36px] rounded-lg flex items-center justify-center transition-transform ${
                    active ? 'ring-2 ring-[#F1F5F9] scale-95' : 'opacity-70 hover:opacity-100'
                  }`}
                >
                  <span
                    className="w-5 h-5 rounded-full block"
                    style={{ backgroundColor: c.hex }}
                  />
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => {
              segmentsRef.current = [];
            }}
            aria-label="Limpiar pizarra"
            className="min-h-[44px] px-3 py-2 rounded-xl bg-[#0F172A]/60 border border-[#CAD2C5]/15 text-xs text-[#CAD2C5] hover:border-[#CAD2C5]/30 flex items-center gap-1.5 transition-colors whitespace-nowrap"
          >
            <Eraser className="w-3.5 h-3.5 text-[#84A98C]" aria-hidden="true" />
            <span>Limpiar</span>
          </button>
        </div>
      </div>

      <div className="relative rounded-2xl overflow-hidden border border-[#CAD2C5]/15 bg-[#0F172A]">
        <canvas
          ref={canvasRef}
          onPointerDown={(e) => {
            drawingRef.current = true;
            e.currentTarget.setPointerCapture(e.pointerId);
            const pt = getLocalPos(e.clientX, e.clientY);
            lastPointRef.current = pt;
            segmentsRef.current.push({
              x1: pt.x,
              y1: pt.y,
              x2: pt.x + 0.5,
              y2: pt.y + 0.5,
              color: selectedColorRef.current,
              createdAt: performance.now(),
            });
          }}
          onPointerMove={(e) => {
            if (!drawingRef.current || !lastPointRef.current) return;
            const pt = getLocalPos(e.clientX, e.clientY);
            segmentsRef.current.push({
              x1: lastPointRef.current.x,
              y1: lastPointRef.current.y,
              x2: pt.x,
              y2: pt.y,
              color: selectedColorRef.current,
              createdAt: performance.now(),
            });
            lastPointRef.current = pt;
          }}
          onPointerUp={() => {
            drawingRef.current = false;
            lastPointRef.current = null;
          }}
          onPointerCancel={() => {
            drawingRef.current = false;
            lastPointRef.current = null;
          }}
          className="w-full h-[340px] sm:h-[400px] block touch-none cursor-crosshair"
        />
      </div>
    </div>
  );
}
