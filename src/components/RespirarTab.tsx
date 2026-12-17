import { useEffect, useRef, useState } from 'react';
import { Check, Eye, Hand, Volume2, Pause, Play, RotateCcw } from 'lucide-react';

type BreathPhase = 'inhale' | 'hold' | 'exhale';

interface PhaseConfig {
  key: BreathPhase;
  label: string;
  helper: string;
  durationMs: number;
}

const PHASES: PhaseConfig[] = [
  { key: 'inhale', label: 'Inhalá suave', helper: 'Por la nariz, sin forzar', durationMs: 4000 },
  { key: 'hold', label: 'Sostené', helper: 'Dejá caer los hombros', durationMs: 4000 },
  { key: 'exhale', label: 'Exhalá lento', helper: 'Soltá el aire despacio', durationMs: 6000 },
];

const TOTAL_CYCLE_MS = 14000;

function easeInOutSine(t: number): number {
  return -(Math.cos(Math.PI * t) - 1) / 2;
}

interface GroundingItem {
  id: string;
  group: 'see' | 'touch' | 'hear';
  prompt: string;
  hint: string;
}

const GROUNDING_ITEMS: GroundingItem[] = [
  { id: 'see-1', group: 'see', prompt: 'Algo con luz o brillo suave', hint: 'Una ventana, una lámpara o un reflejo' },
  { id: 'see-2', group: 'see', prompt: 'Un color tranquilo cerca tuyo', hint: 'En la pared, la ropa o un objeto' },
  { id: 'see-3', group: 'see', prompt: 'Una línea o forma quieta', hint: 'El borde de una mesa, una planta, un marco' },
  { id: 'touch-1', group: 'touch', prompt: 'El apoyo de tus pies o tu cuerpo', hint: 'El peso sobre la silla, la cama o el piso' },
  { id: 'touch-2', group: 'touch', prompt: 'Una textura con tus manos', hint: 'La tela de tu ropa, algo frío o tibio' },
  { id: 'hear-1', group: 'hear', prompt: 'Un sonido real en este momento', hint: 'Lejano o cercano, sin juzgarlo' },
];

export default function RespirarTab() {
  const [isRunning, setIsRunning] = useState(false);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [checkedIds, setCheckedIds] = useState<Record<string, boolean>>({});
  const [notes, setNotes] = useState<Record<string, string>>({});

  const rafRef = useRef<number | null>(null);
  const lastFrameRef = useRef<number | null>(null);

  useEffect(() => {
    if (!isRunning) {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      lastFrameRef.current = null;
      return;
    }

    const tick = (now: number) => {
      if (lastFrameRef.current === null) {
        lastFrameRef.current = now;
      }
      const delta = now - lastFrameRef.current;
      lastFrameRef.current = now;

      setElapsedMs((prev) => (prev + delta) % TOTAL_CYCLE_MS);
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [isRunning]);

  // Compute current phase, seconds remaining, and circle scale (0.72 -> 1.0 -> 0.72)
  let currentPhase = PHASES[0];
  let phaseElapsed = elapsedMs;
  if (elapsedMs < 4000) {
    currentPhase = PHASES[0];
    phaseElapsed = elapsedMs;
  } else if (elapsedMs < 8000) {
    currentPhase = PHASES[1];
    phaseElapsed = elapsedMs - 4000;
  } else {
    currentPhase = PHASES[2];
    phaseElapsed = elapsedMs - 8000;
  }

  const phaseProgress = Math.min(1, Math.max(0, phaseElapsed / currentPhase.durationMs));
  const secondsLeft = Math.max(1, Math.ceil((currentPhase.durationMs - phaseElapsed) / 1000));

  let circleScale = 0.74;
  if (!isRunning && elapsedMs === 0) {
    circleScale = 0.78;
  } else if (currentPhase.key === 'inhale') {
    circleScale = 0.74 + 0.28 * easeInOutSine(phaseProgress);
  } else if (currentPhase.key === 'hold') {
    circleScale = 1.02 + 0.015 * Math.sin(phaseProgress * Math.PI);
  } else {
    circleScale = 1.02 - 0.28 * easeInOutSine(phaseProgress);
  }

  const handleResetBreath = () => {
    setIsRunning(false);
    setElapsedMs(0);
  };

  const toggleGrounding = (id: string) => {
    setCheckedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const completedCount = GROUNDING_ITEMS.filter((item) => checkedIds[item.id]).length;
  const allGrounded = completedCount === GROUNDING_ITEMS.length;

  const resetGrounding = () => {
    setCheckedIds({});
    setNotes({});
  };

  const renderGroup = (
    group: 'see' | 'touch' | 'hear',
    title: string,
    countLabel: string,
    Icon: typeof Eye
  ) => {
    const items = GROUNDING_ITEMS.filter((i) => i.group === group);
    return (
      <div className="space-y-2.5">
        <div className="flex items-center justify-between text-xs text-[#CAD2C5]/80 px-1">
          <div className="flex items-center gap-2 font-medium text-[#CAD2C5]">
            <Icon className="w-4 h-4 text-[#84A98C]" aria-hidden="true" />
            <span>{title}</span>
          </div>
          <span className="tabular-nums text-[#CAD2C5]/65">{countLabel}</span>
        </div>
        <div className="space-y-2">
          {items.map((item) => {
            const done = Boolean(checkedIds[item.id]);
            return (
              <div
                key={item.id}
                className={`rounded-2xl transition-colors duration-200 border ${
                  done
                    ? 'bg-[#52796F]/25 border-[#84A98C]/45'
                    : 'bg-[#0F172A]/55 border-[#CAD2C5]/10 hover:border-[#CAD2C5]/25'
                }`}
              >
                <button
                  type="button"
                  onClick={() => toggleGrounding(item.id)}
                  aria-pressed={done}
                  className="w-full min-h-[48px] px-4 py-3 flex items-start gap-3.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#84A98C] rounded-2xl"
                >
                  <span
                    className={`mt-0.5 w-5 h-5 rounded-full flex items-center justify-center shrink-0 border transition-colors duration-200 ${
                      done
                        ? 'bg-[#84A98C] border-[#84A98C] text-[#0F172A]'
                        : 'border-[#CAD2C5]/35 bg-transparent'
                    }`}
                  >
                    {done && <Check className="w-3.5 h-3.5 stroke-[2.5]" aria-hidden="true" />}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p
                      className={`text-sm font-medium transition-colors ${
                        done ? 'text-[#F1F5F9]' : 'text-[#CAD2C5]'
                      }`}
                    >
                      {item.prompt}
                    </p>
                    <p className="text-xs text-[#CAD2C5]/60 mt-0.5">{item.hint}</p>
                  </div>
                </button>
                <div className="px-4 pb-3 pl-12">
                  <input
                    type="text"
                    value={notes[item.id] ?? ''}
                    onChange={(e) => {
                      const val = e.target.value;
                      setNotes((prev) => ({ ...prev, [item.id]: val }));
                      if (val.trim().length > 0 && !done) {
                        setCheckedIds((prev) => ({ ...prev, [item.id]: true }));
                      }
                    }}
                    placeholder="Anotar en una palabra (opcional)..."
                    className="w-full bg-transparent text-xs text-[#F1F5F9] placeholder-[#CAD2C5]/40 border-b border-[#CAD2C5]/10 focus:border-[#84A98C]/60 focus:outline-none py-1 transition-colors"
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Breathing Circle Card */}
      <section className="lg:col-span-6 calm-card rounded-3xl p-6 sm:p-8 flex flex-col items-center text-center">
        <div className="w-full flex items-baseline justify-between gap-4 mb-4">
          <h2 className="text-xl sm:text-2xl font-medium text-[#F1F5F9]">Bajar el cambio</h2>
          <span className="text-xs text-[#CAD2C5]/70 tabular-nums whitespace-nowrap">
            4 s · 4 s · 6 s
          </span>
        </div>

        <p className="text-sm text-[#CAD2C5]/80 max-w-md mb-6 leading-relaxed">
          Seguí el ritmo del círculo a tu propio tiempo. No hace falta hacerlo perfecto, solo acompañar el aire.
        </p>

        {/* Breathing Canvas / Visual */}
        <div className="relative w-64 h-64 sm:w-72 sm:h-72 flex items-center justify-center my-2 select-none">
          {/* Outer soft ambient halo */}
          <div
            aria-hidden="true"
            className="absolute inset-4 rounded-full bg-[#52796F]/20 blur-xl will-change-transform"
            style={{
              transform: `scale(${circleScale * 1.06})`,
            }}
          />
          {/* Secondary guide ring */}
          <div
            aria-hidden="true"
            className="absolute inset-3 rounded-full border border-[#CAD2C5]/15"
          />
          {/* Main breathing orb */}
          <div
            className="relative w-48 h-48 sm:w-52 sm:h-52 rounded-full flex flex-col items-center justify-center px-4 will-change-transform border border-[#84A98C]/40"
            style={{
              transform: `scale(${circleScale})`,
              background:
                'radial-gradient(circle at 35% 30%, rgba(132, 169, 140, 0.36), rgba(82, 121, 111, 0.28) 65%, rgba(15, 23, 42, 0.55))',
              boxShadow: '0 0 42px rgba(132, 169, 140, 0.16)',
            }}
          >
            <span className="text-lg sm:text-xl font-medium text-[#F1F5F9] tracking-tight">
              {!isRunning && elapsedMs === 0 ? 'Cuando quieras' : currentPhase.label}
            </span>
            <span className="mt-1.5 text-3xl font-semibold text-[#CAD2C5] tabular-nums">
              {!isRunning && elapsedMs === 0 ? '4 · 4 · 6' : `${secondsLeft}`}
            </span>
            <span className="mt-1.5 text-xs text-[#CAD2C5]/80">
              {!isRunning && elapsedMs === 0
                ? 'Tocá iniciar para empezar'
                : currentPhase.helper}
            </span>
          </div>
        </div>

        {/* Phase Indicator Line */}
        <div className="flex items-center justify-center gap-3 text-xs text-[#CAD2C5]/75 mt-4 mb-6">
          {PHASES.map((phase, idx) => {
            const active = (isRunning || elapsedMs > 0) && currentPhase.key === phase.key;
            return (
              <div key={phase.key} className="flex items-center gap-3">
                <span
                  className={`transition-colors whitespace-nowrap ${
                    active ? 'text-[#84A98C] font-semibold' : 'text-[#CAD2C5]/55'
                  }`}
                >
                  {phase.key === 'inhale' ? 'Inhalar 4 s' : phase.key === 'hold' ? 'Sostener 4 s' : 'Exhalar 6 s'}
                </span>
                {idx < PHASES.length - 1 && (
                  <span className="text-[#CAD2C5]/30" aria-hidden="true">
                    ·
                  </span>
                )}
              </div>
            );
          })}
        </div>

        {/* Controls */}
        <div className="flex items-center justify-center gap-3 w-full max-w-xs">
          <button
            type="button"
            onClick={() => setIsRunning((prev) => !prev)}
            className="flex-1 min-h-[48px] px-6 py-3 rounded-2xl bg-[#84A98C] hover:bg-[#95b89d] active:scale-[0.98] text-[#0F172A] font-semibold text-sm flex items-center justify-center gap-2 transition-all duration-150 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#CAD2C5]"
          >
            {isRunning ? (
              <>
                <Pause className="w-4 h-4" aria-hidden="true" />
                <span>Pausar</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4" aria-hidden="true" />
                <span>{elapsedMs > 0 ? 'Continuar' : 'Iniciar'}</span>
              </>
            )}
          </button>

          {elapsedMs > 0 && (
            <button
              type="button"
              onClick={handleResetBreath}
              aria-label="Reiniciar respiración"
              className="min-h-[48px] min-w-[48px] px-4 py-3 rounded-2xl bg-[#0F172A]/60 hover:bg-[#0F172A]/85 border border-[#CAD2C5]/15 text-[#CAD2C5] flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#84A98C]"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </section>

      {/* 5 Senses Grounding Card (3 see, 2 touch, 1 hear) */}
      <section className="lg:col-span-6 calm-card rounded-3xl p-6 sm:p-8 space-y-6">
        <div className="flex items-baseline justify-between gap-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-medium text-[#F1F5F9]">Anclaje al presente</h2>
            <p className="text-sm text-[#CAD2C5]/75 mt-1">
              Ejercicio rápido de sentidos para volver al cuerpo: 3 que ves, 2 que tocás, 1 que escuchás.
            </p>
          </div>
          <span className="text-xs text-[#84A98C] tabular-nums whitespace-nowrap shrink-0">
            {completedCount} / {GROUNDING_ITEMS.length}
          </span>
        </div>

        <div className="space-y-5">
          {renderGroup('see', 'Cosas que ves ahora', '3 pasos', Eye)}
          {renderGroup('touch', 'Cosas que tocás', '2 pasos', Hand)}
          {renderGroup('hear', 'Algo que escuchás', '1 paso', Volume2)}
        </div>

        {allGrounded ? (
          <div className="rounded-2xl bg-[#52796F]/25 border border-[#84A98C]/35 p-4 flex items-center justify-between gap-4">
            <p className="text-sm text-[#F1F5F9]">
              Ya estás acá, en este lugar y en este momento.
            </p>
            <button
              type="button"
              onClick={resetGrounding}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-[#0F172A]/60 hover:bg-[#0F172A]/85 text-xs font-medium text-[#CAD2C5] whitespace-nowrap shrink-0 transition-colors"
            >
              Limpiar
            </button>
          </div>
        ) : completedCount > 0 ? (
          <div className="flex justify-end">
            <button
              type="button"
              onClick={resetGrounding}
              className="min-h-[44px] px-3 py-2 text-xs text-[#CAD2C5]/65 hover:text-[#CAD2C5] transition-colors"
            >
              Volver a empezar
            </button>
          </div>
        ) : null}
      </section>
    </div>
  );
}
