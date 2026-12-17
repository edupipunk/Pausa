import { useState } from 'react';
import { Check, Plus, Shuffle } from 'lucide-react';

interface MicroAction {
  id: string;
  title: string;
  detail: string;
  duration: string;
}

const DEFAULT_ACTIONS: MicroAction[] = [
  {
    id: 'agua',
    title: 'Tomar un vaso de agua fresca',
    detail: 'Despacio, sintiendo la temperatura en las manos y al tragar.',
    duration: '2 min',
  },
  {
    id: 'vaso',
    title: 'Lavar un vaso o una taza',
    detail: 'Solo uno. Sentí el agua tibia y el movimiento simple de las manos.',
    duration: '3 min',
  },
  {
    id: 'hombros',
    title: 'Estirar los hombros y el cuello',
    detail: 'Subí los hombros despacio al inhalar y soltalos pesados al exhalar.',
    duration: '3 min',
  },
  {
    id: 'habitacion',
    title: 'Cambiar de habitación o abrir una ventana',
    detail: 'Dejá entrar aire distinto y cambiá de paisaje aunque sea un minuto.',
    duration: '2 min',
  },
  {
    id: 'musica',
    title: 'Poner música tranquila o sonidos suaves',
    detail: 'Algo instrumental o conocido que acompañe sin exigir atención.',
    duration: '5 min',
  },
  {
    id: 'cara',
    title: 'Lavarse la cara con agua fresca',
    detail: 'Ayuda al cuerpo a bajar la activación física casi al instante.',
    duration: '2 min',
  },
  {
    id: 'rincon',
    title: 'Ordenar un solo rincón chico',
    detail: 'Tres objetos de la mesa o doblar una prenda. Sin perfeccionismo.',
    duration: '5–10 min',
  },
];

export default function AccionTab() {
  const [actions, setActions] = useState<MicroAction[]>(DEFAULT_ACTIONS);
  const [completed, setCompleted] = useState<Record<string, boolean>>({});
  const [highlightedId, setHighlightedId] = useState<string | null>(null);
  const [customInput, setCustomInput] = useState('');

  const toggleAction = (id: string) => {
    setCompleted((prev) => ({ ...prev, [id]: !prev[id] }));
    if (highlightedId === id) {
      setHighlightedId(null);
    }
  };

  const suggestOne = () => {
    const remaining = actions.filter((a) => !completed[a.id]);
    const pool = remaining.length > 0 ? remaining : actions;
    if (pool.length === 0) return;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    setHighlightedId(pick.id);
  };

  const addCustomAction = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = customInput.trim();
    if (!trimmed) return;
    const newItem: MicroAction = {
      id: `custom-${Date.now()}`,
      title: trimmed,
      detail: 'Un paso pequeño elegido por vos, a tu ritmo.',
      duration: '2–5 min',
    };
    setActions((prev) => [newItem, ...prev]);
    setCustomInput('');
    setHighlightedId(newItem.id);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <section className="lg:col-span-8 calm-card rounded-3xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-medium text-[#F1F5F9]">Siguiente paso</h2>
            <p className="text-sm text-[#CAD2C5]/75 mt-1 leading-relaxed">
              Micro-acciones físicas de 2 a 10 minutos para volver a lo concreto sin pelearse con la mente.
            </p>
          </div>
          <button
            type="button"
            onClick={suggestOne}
            className="min-h-[44px] px-4 py-2.5 rounded-2xl bg-[#52796F]/35 hover:bg-[#52796F]/55 border border-[#84A98C]/35 text-xs font-medium text-[#F1F5F9] flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#84A98C]"
          >
            <Shuffle className="w-4 h-4 text-[#84A98C]" aria-hidden="true" />
            <span>Elegir una al azar</span>
          </button>
        </div>

        <ul className="space-y-2.5">
          {actions.map((action) => {
            const done = Boolean(completed[action.id]);
            const highlighted = highlightedId === action.id;
            return (
              <li key={action.id}>
                <button
                  type="button"
                  onClick={() => toggleAction(action.id)}
                  aria-pressed={done}
                  className={`w-full min-h-[60px] p-4 rounded-2xl text-left flex items-start gap-3.5 transition-all duration-150 border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#84A98C] ${
                    done
                      ? 'bg-[#52796F]/20 border-[#84A98C]/40 opacity-75'
                      : highlighted
                      ? 'bg-[#84A98C]/15 border-[#84A98C] shadow-sm'
                      : 'bg-[#0F172A]/55 border-[#CAD2C5]/10 hover:border-[#CAD2C5]/25'
                  }`}
                >
                  <span
                    className={`mt-0.5 w-5 h-5 rounded-full flex items-center justify-center shrink-0 border transition-colors ${
                      done
                        ? 'bg-[#84A98C] border-[#84A98C] text-[#0F172A]'
                        : highlighted
                        ? 'border-[#84A98C]'
                        : 'border-[#CAD2C5]/35'
                    }`}
                  >
                    {done && <Check className="w-3.5 h-3.5 stroke-[2.5]" aria-hidden="true" />}
                  </span>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-baseline justify-between gap-3">
                      <span
                        className={`text-sm sm:text-base font-medium ${
                          done ? 'line-through text-[#CAD2C5]/70' : 'text-[#F1F5F9]'
                        }`}
                      >
                        {action.title}
                      </span>
                      <span className="text-xs text-[#84A98C] tabular-nums whitespace-nowrap shrink-0">
                        {action.duration}
                      </span>
                    </div>
                    <p className="text-xs text-[#CAD2C5]/65 mt-1 leading-relaxed">
                      {action.detail}
                    </p>
                  </div>
                </button>
              </li>
            );
          })}
        </ul>
      </section>

      <aside className="lg:col-span-4 calm-card rounded-3xl p-6 sm:p-8 space-y-5">
        <div>
          <h3 className="text-lg font-medium text-[#F1F5F9]">Tu propio paso</h3>
          <p className="text-xs text-[#CAD2C5]/70 mt-1 leading-relaxed">
            Sumá algo simple y amable que tengas cerca hoy. No hay metas ni listas pendientes.
          </p>
        </div>

        <form onSubmit={addCustomAction} className="space-y-3">
          <label htmlFor="custom-action" className="sr-only">
            Agregar micro-acción personal
          </label>
          <input
            id="custom-action"
            type="text"
            maxLength={80}
            value={customInput}
            onChange={(e) => setCustomInput(e.target.value)}
            placeholder="Ej: regar una planta, preparar un té..."
            className="w-full min-h-[46px] rounded-2xl bg-[#0F172A]/65 border border-[#CAD2C5]/15 focus:border-[#84A98C] focus:outline-none px-4 py-2.5 text-sm text-[#F1F5F9] placeholder-[#CAD2C5]/40 transition-colors"
          />
          <button
            type="submit"
            disabled={!customInput.trim()}
            className="w-full min-h-[46px] px-4 py-2.5 rounded-2xl bg-[#84A98C] hover:bg-[#95b89d] disabled:opacity-40 disabled:pointer-events-none text-[#0F172A] font-semibold text-sm flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Agregar a la lista</span>
          </button>
        </form>

        <div className="rounded-2xl bg-[#0F172A]/45 border border-[#CAD2C5]/10 p-4 space-y-1.5">
          <p className="text-xs font-medium text-[#CAD2C5]">Recordatorio suave</p>
          <p className="text-xs text-[#CAD2C5]/65 leading-relaxed">
            Con hacer una sola cosa pequeña ya alcanza. La calma vuelve más fácil por el cuerpo que discutiendo con la cabeza.
          </p>
        </div>
      </aside>
    </div>
  );
}
