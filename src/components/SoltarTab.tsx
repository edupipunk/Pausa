import { useEffect, useState } from 'react';
import { Bookmark, Trash2, Wind } from 'lucide-react';

const QUICK_LABELS = [
  'Escenario catastrófico',
  'Duda molesta',
  'Idea que no pedí',
  'Crítica dura',
] as const;

const STORAGE_KEY = 'pausa_rincon_privado_v1';

interface SavedThought {
  id: string;
  label: string;
  text: string;
  createdAt: string;
}

function loadSavedThoughts(): SavedThought[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function formatGentleTime(iso: string): string {
  try {
    const d = new Date(iso);
    return d.toLocaleDateString('es-AR', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return 'Guardado acá';
  }
}

export default function SoltarTab() {
  const [selectedLabel, setSelectedLabel] = useState<string>(QUICK_LABELS[0]);
  const [customLine, setCustomLine] = useState('');
  const [isFadingOut, setIsFadingOut] = useState(false);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);
  const [savedThoughts, setSavedThoughts] = useState<SavedThought[]>(() => loadSavedThoughts());

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(savedThoughts));
    } catch {
      // Ignore storage quota errors quietly
    }
  }, [savedThoughts]);

  const hasContent = selectedLabel.trim().length > 0 || customLine.trim().length > 0;

  const handleLetGo = () => {
    if (!hasContent || isFadingOut) return;
    setIsFadingOut(true);
    setFeedbackMessage(null);
    window.setTimeout(() => {
      setCustomLine('');
      setSelectedLabel('');
      setIsFadingOut(false);
      setFeedbackMessage('Se fue. No tenés que resolverlo ahora.');
    }, 550);
  };

  const handleSaveLocal = () => {
    if (!hasContent || isFadingOut) return;
    const entry: SavedThought = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      label: selectedLabel || 'Pensamiento pasajero',
      text: customLine.trim(),
      createdAt: new Date().toISOString(),
    };
    setSavedThoughts((prev) => [entry, ...prev]);
    setCustomLine('');
    setFeedbackMessage('Guardado solo en este dispositivo, en tu rincón privado.');
  };

  const handleRemoveSaved = (id: string) => {
    setSavedThoughts((prev) => prev.filter((item) => item.id !== id));
  };

  const handleClearAll = () => {
    setSavedThoughts([]);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Main Reframing & Release Flow */}
      <section className="lg:col-span-7 calm-card rounded-3xl p-6 sm:p-8 space-y-6">
        <div>
          <h2 className="text-xl sm:text-2xl font-medium text-[#F1F5F9]">
            Etiquetar pensamiento intrusivo
          </h2>
          <p className="text-sm text-[#CAD2C5]/75 mt-1 leading-relaxed">
            Un espacio breve para tomar distancia. Nombrarlo le quita peso.
          </p>
        </div>

        {/* Paso 1 */}
        <div
          className={`space-y-4 transition-all duration-500 ${
            isFadingOut
              ? 'opacity-0 -translate-y-4 scale-[0.97] blur-[3px]'
              : 'opacity-100 translate-y-0 scale-100 blur-0'
          }`}
        >
          <div className="space-y-2.5">
            <span className="text-xs font-medium text-[#84A98C]">
              Paso 1 · Elegí una etiqueta rápida o escribí una línea
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {QUICK_LABELS.map((label) => {
                const active = selectedLabel === label;
                return (
                  <button
                    key={label}
                    type="button"
                    onClick={() => {
                      setSelectedLabel(active ? '' : label);
                      setFeedbackMessage(null);
                    }}
                    aria-pressed={active}
                    className={`min-h-[46px] px-4 py-2.5 rounded-2xl text-sm text-left transition-all duration-150 border whitespace-nowrap truncate focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#84A98C] ${
                      active
                        ? 'bg-[#52796F]/40 border-[#84A98C] text-[#F1F5F9] font-medium'
                        : 'bg-[#0F172A]/55 border-[#CAD2C5]/12 text-[#CAD2C5]/85 hover:border-[#CAD2C5]/30'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label htmlFor="thought-line" className="sr-only">
              Escribí una línea corta (opcional)
            </label>
            <textarea
              id="thought-line"
              rows={2}
              maxLength={180}
              value={customLine}
              onChange={(e) => {
                setCustomLine(e.target.value);
                if (feedbackMessage) setFeedbackMessage(null);
              }}
              placeholder="O escribí una línea corta si te ayuda sacarlo de la cabeza..."
              className="w-full rounded-2xl bg-[#0F172A]/65 border border-[#CAD2C5]/15 focus:border-[#84A98C] focus:outline-none px-4 py-3 text-sm text-[#F1F5F9] placeholder-[#CAD2C5]/40 resize-none transition-colors"
            />
          </div>
        </div>

        {/* Paso 2: Reframe */}
        <div className="rounded-2xl bg-[#52796F]/18 border border-[#84A98C]/25 p-5 space-y-1.5">
          <span className="text-xs font-medium text-[#84A98C] block">
            Paso 2 · Tomá un poco de aire
          </span>
          <p className="text-sm sm:text-base text-[#F1F5F9] leading-relaxed font-normal">
            Tener un pensamiento intrusivo no significa que sea verdad ni que defina quién sos; es solo ruido mental pasando de largo.
          </p>
        </div>

        {/* Paso 3: Actions */}
        <div className="space-y-3">
          <span className="text-xs font-medium text-[#84A98C] block">
            Paso 3 · Elegí qué hacer con esto
          </span>
          <div className="flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={handleLetGo}
              disabled={!hasContent || isFadingOut}
              className="flex-1 min-h-[48px] px-5 py-3 rounded-2xl bg-[#84A98C] hover:bg-[#95b89d] disabled:opacity-40 disabled:pointer-events-none active:scale-[0.98] text-[#0F172A] font-semibold text-sm flex items-center justify-center gap-2 transition-all duration-150 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#CAD2C5]"
            >
              <Wind className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Dejar pasar</span>
            </button>

            <button
              type="button"
              onClick={handleSaveLocal}
              disabled={!hasContent || isFadingOut}
              className="flex-1 min-h-[48px] px-5 py-3 rounded-2xl bg-[#0F172A]/65 hover:bg-[#0F172A]/90 disabled:opacity-40 disabled:pointer-events-none active:scale-[0.98] border border-[#CAD2C5]/20 text-[#CAD2C5] font-medium text-sm flex items-center justify-center gap-2 transition-all duration-150 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#84A98C]"
            >
              <Bookmark className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Guardar en rincón privado</span>
            </button>
          </div>

          {feedbackMessage && (
            <p className="text-xs text-[#84A98C] pt-1" role="status">
              {feedbackMessage}
            </p>
          )}
        </div>
      </section>

      {/* Private Local Corner */}
      <section className="lg:col-span-5 calm-card rounded-3xl p-6 sm:p-8 space-y-5">
        <div className="flex items-baseline justify-between gap-4">
          <div>
            <h3 className="text-lg font-medium text-[#F1F5F9]">Rincón privado</h3>
            <p className="text-xs text-[#CAD2C5]/65 mt-1">
              Solo en este dispositivo · sin servidores externos
            </p>
          </div>
          {savedThoughts.length > 0 && (
            <button
              type="button"
              onClick={handleClearAll}
              className="min-h-[44px] px-3 py-2 text-xs text-[#CAD2C5]/65 hover:text-[#F1F5F9] transition-colors whitespace-nowrap"
            >
              Soltar todo
            </button>
          )}
        </div>

        {savedThoughts.length === 0 ? (
          <div className="rounded-2xl bg-[#0F172A]/45 border border-[#CAD2C5]/10 p-6 text-center space-y-2">
            <p className="text-sm text-[#CAD2C5]/80">Tu rincón privado está vacío.</p>
            <p className="text-xs text-[#CAD2C5]/55 leading-relaxed">
              Si elegís dejar pasar un pensamiento, desaparece sin dejar rastro. Solo se guarda acá lo que vos decidas archivar.
            </p>
          </div>
        ) : (
          <ul className="space-y-2.5 max-h-[420px] overflow-y-auto pr-1">
            {savedThoughts.map((item) => (
              <li
                key={item.id}
                className="rounded-2xl bg-[#0F172A]/55 border border-[#CAD2C5]/10 p-4 flex items-start justify-between gap-3"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-2 text-xs text-[#84A98C]">
                    <span className="font-medium truncate">{item.label}</span>
                    <span aria-hidden="true" className="text-[#CAD2C5]/35">
                      ·
                    </span>
                    <span className="text-[#CAD2C5]/55 whitespace-nowrap">
                      {formatGentleTime(item.createdAt)}
                    </span>
                  </div>
                  {item.text ? (
                    <p className="text-sm text-[#F1F5F9]/90 leading-relaxed break-words">
                      {item.text}
                    </p>
                  ) : (
                    <p className="text-xs text-[#CAD2C5]/55 italic">
                      Solo etiquetado en silencio
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => handleRemoveSaved(item.id)}
                  aria-label="Soltar este registro"
                  className="min-h-[44px] min-w-[44px] -mt-1 -mr-1 flex items-center justify-center rounded-xl text-[#CAD2C5]/50 hover:text-[#F1F5F9] hover:bg-[#CAD2C5]/10 transition-colors shrink-0"
                >
                  <Trash2 className="w-4 h-4" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
