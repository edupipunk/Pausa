import { useState } from 'react';
import { ChevronDown, ChevronUp, Headphones, Pause, Play, Volume2 } from 'lucide-react';
import {
  SOUND_PRESETS,
  SoundPresetId,
  calmSoundEngine,
} from '../audio/calmSoundEngine';

export default function CalmSoundControl() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [preset, setPreset] = useState<SoundPresetId>('432hz');
  const [volume, setVolume] = useState(0.35);
  const [expanded, setExpanded] = useState(false);

  const activePreset = SOUND_PRESETS.find((p) => p.id === preset) ?? SOUND_PRESETS[0];

  const handleTogglePlay = async () => {
    if (isPlaying) {
      calmSoundEngine.stop();
      setIsPlaying(false);
    } else {
      await calmSoundEngine.start(preset);
      setIsPlaying(true);
    }
  };

  const handleSelectPreset = async (id: SoundPresetId) => {
    setPreset(id);
    if (isPlaying) {
      await calmSoundEngine.setPreset(id);
    } else {
      await calmSoundEngine.start(id);
      setIsPlaying(true);
    }
  };

  const handleVolumeChange = (nextVol: number) => {
    setVolume(nextVol);
    calmSoundEngine.setVolume(nextVol);
  };

  return (
    <section
      aria-label="Sonido y frecuencias relajantes"
      className="calm-card rounded-2xl p-3.5 sm:p-4 space-y-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={handleTogglePlay}
            aria-label={isPlaying ? 'Pausar música relajante' : 'Reproducir música relajante'}
            className={`min-h-[44px] min-w-[44px] px-4 py-2 rounded-xl font-medium text-xs sm:text-sm flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#84A98C] ${
              isPlaying
                ? 'bg-[#84A98C] text-[#0F172A]'
                : 'bg-[#52796F]/35 hover:bg-[#52796F]/55 border border-[#84A98C]/35 text-[#F1F5F9]'
            }`}
          >
            {isPlaying ? (
              <Pause className="w-4 h-4 shrink-0" aria-hidden="true" />
            ) : (
              <Play className="w-4 h-4 shrink-0" aria-hidden="true" />
            )}
            <span>{isPlaying ? 'Pausar sonido' : 'Música calma'}</span>
          </button>

          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs sm:text-sm font-medium text-[#F1F5F9] truncate">
              <span className="truncate">{activePreset.label}</span>
              <span className="text-[#CAD2C5]/40" aria-hidden="true">·</span>
              <span className="text-[#84A98C] tabular-nums whitespace-nowrap">
                {activePreset.hzTag}
              </span>
            </div>
            <p className="text-[11px] text-[#CAD2C5]/65 truncate hidden sm:block">
              {activePreset.description}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 ml-auto">
          <label className="hidden sm:flex items-center gap-2 text-xs text-[#CAD2C5]/75">
            <Volume2 className="w-4 h-4 text-[#84A98C]" aria-hidden="true" />
            <span className="sr-only">Volumen</span>
            <input
              type="range"
              min={0.05}
              max={1}
              step={0.05}
              value={volume}
              onChange={(e) => handleVolumeChange(Number(e.target.value))}
              className="w-20 accent-[#84A98C] cursor-pointer"
            />
          </label>

          <button
            type="button"
            onClick={() => setExpanded((e) => !e)}
            aria-expanded={expanded}
            className="min-h-[44px] px-3 py-2 rounded-xl bg-[#0F172A]/60 hover:bg-[#0F172A]/85 border border-[#CAD2C5]/15 text-xs text-[#CAD2C5] flex items-center gap-1.5 transition-colors whitespace-nowrap"
          >
            <span>Elegir Hz</span>
            {expanded ? (
              <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {expanded && (
        <div className="pt-3 border-t border-[#CAD2C5]/10 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2">
            {SOUND_PRESETS.map((item) => {
              const selected = item.id === preset;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectPreset(item.id)}
                  aria-pressed={selected}
                  className={`min-h-[56px] p-3 rounded-xl text-left border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#84A98C] ${
                    selected
                      ? 'bg-[#52796F]/35 border-[#84A98C] text-[#F1F5F9]'
                      : 'bg-[#0F172A]/55 border-[#CAD2C5]/12 text-[#CAD2C5]/80 hover:border-[#CAD2C5]/28'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold truncate">{item.label}</span>
                    {item.id === 'alpha10' && (
                      <Headphones className="w-3.5 h-3.5 text-[#84A98C] shrink-0" aria-hidden="true" />
                    )}
                  </div>
                  <span className="text-[11px] text-[#84A98C] tabular-nums block mt-0.5">
                    {item.hzTag}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[#CAD2C5]/70">
            <p className="leading-relaxed">
              {activePreset.description}
            </p>
            <label className="flex sm:hidden items-center gap-2.5">
              <Volume2 className="w-4 h-4 text-[#84A98C] shrink-0" aria-hidden="true" />
              <span>Volumen</span>
              <input
                type="range"
                min={0.05}
                max={1}
                step={0.05}
                value={volume}
                onChange={(e) => handleVolumeChange(Number(e.target.value))}
                className="flex-1 accent-[#84A98C]"
              />
            </label>
          </div>
        </div>
      )}
    </section>
  );
}
