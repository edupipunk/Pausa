import { useState } from 'react';
import RipplesCanvas from './zen/RipplesCanvas';
import CalmBlocksCanvas from './zen/CalmBlocksCanvas';
import EphemeralBoardCanvas from './zen/EphemeralBoardCanvas';

type ZenGameId = 'ripples' | 'blocks' | 'board';

const GAMES: { id: ZenGameId; label: string }[] = [
  { id: 'ripples', label: 'Ondas Táctiles' },
  { id: 'blocks', label: 'Bloques Tranquilos' },
  { id: 'board', label: 'Pizarra Efímera' },
];

export default function DistraerTab() {
  const [activeGame, setActiveGame] = useState<ZenGameId>('ripples');

  return (
    <section className="calm-card rounded-3xl p-6 sm:p-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-medium text-[#F1F5F9]">
            Mini-juegos zen sin presión
          </h2>
          <p className="text-sm text-[#CAD2C5]/75 mt-1">
            Ocupá las manos y la vista un rato para cortar el bucle mental. Sin reloj ni puntajes.
          </p>
        </div>

        {/* Segmented Game Selector */}
        <div
          role="tablist"
          aria-label="Elegir distracción zen"
          className="inline-flex flex-wrap sm:flex-nowrap items-center gap-1.5 p-1.5 rounded-2xl bg-[#0F172A]/70 border border-[#CAD2C5]/12"
        >
          {GAMES.map((game) => {
            const active = activeGame === game.id;
            return (
              <button
                key={game.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveGame(game.id)}
                className={`min-h-[44px] px-4 py-2 rounded-xl text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#84A98C] ${
                  active
                    ? 'bg-[#52796F] text-[#F1F5F9] shadow-sm'
                    : 'text-[#CAD2C5]/75 hover:text-[#F1F5F9]'
                }`}
              >
                {game.label}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        {activeGame === 'ripples' && <RipplesCanvas />}
        {activeGame === 'blocks' && <CalmBlocksCanvas />}
        {activeGame === 'board' && <EphemeralBoardCanvas />}
      </div>
    </section>
  );
}
