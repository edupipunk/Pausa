export type SoundPresetId = '432hz' | '174hz' | '528hz' | 'alpha10' | 'breeze';

export interface SoundPreset {
  id: SoundPresetId;
  label: string;
  hzTag: string;
  description: string;
}

export const SOUND_PRESETS: SoundPreset[] = [
  {
    id: '432hz',
    label: 'Calma cálida',
    hzTag: '432 Hz',
    description: 'Armónico tibio y suave, menos brillante que la afinación estándar; ayuda a descansar el oído.',
  },
  {
    id: '174hz',
    label: 'Anclaje profundo',
    hzTag: '174 Hz',
    description: 'Frecuencia grave y estable que acompaña a bajar la tensión física en pecho y hombros.',
  },
  {
    id: '528hz',
    label: 'Serenidad suave',
    hzTag: '528 Hz',
    description: 'Acorde ambiental amable para suavizar el ritmo mental sin estimular de más.',
  },
  {
    id: 'alpha10',
    label: 'Ondas Alfa',
    hzTag: '10 Hz (200/210 Hz)',
    description: 'Diferencia binaural suave asociada a calma despierta. Funciona mejor con auriculares.',
  },
  {
    id: 'breeze',
    label: 'Brisa nocturna',
    hzTag: 'Ruido cálido',
    description: 'Textura suave tipo lluvia o viento lejano sin tonos musicales, ideal para descansar.',
  },
];

interface ActiveNodes {
  stop: () => void;
}

class CalmSoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private activeNodes: ActiveNodes | null = null;
  private isPlaying = false;
  private currentPreset: SoundPresetId = '432hz';
  private volume = 0.35;

  private ensureContext(): AudioContext {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(0.0001, this.ctx.currentTime);

      const warmthFilter = this.ctx.createBiquadFilter();
      warmthFilter.type = 'lowpass';
      warmthFilter.frequency.setValueAtTime(820, this.ctx.currentTime);
      warmthFilter.Q.setValueAtTime(0.7, this.ctx.currentTime);

      this.masterGain.connect(warmthFilter);
      warmthFilter.connect(this.ctx.destination);
    }
    return this.ctx;
  }

  private createBrownNoiseBuffer(ctx: AudioContext, seconds = 6): AudioBuffer {
    const length = Math.floor(ctx.sampleRate * seconds);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      lastOut = (lastOut + 0.02 * white) / 1.02;
      data[i] = lastOut * 2.6;
    }
    // Crossfade start/end slightly for seamless loop
    const fadeSamples = Math.min(2048, Math.floor(length / 10));
    for (let i = 0; i < fadeSamples; i++) {
      const factor = i / fadeSamples;
      data[i] *= factor;
      data[length - 1 - i] *= factor;
    }
    return buffer;
  }

  private buildPresetGraph(preset: SoundPresetId): ActiveNodes {
    const ctx = this.ensureContext();
    const master = this.masterGain!;
    const now = ctx.currentTime;

    const cleanups: Array<() => void> = [];

    // 1. Soft filtered breeze bed (included subtly in all presets, main in 'breeze')
    const noiseSource = ctx.createBufferSource();
    noiseSource.buffer = this.createBrownNoiseBuffer(ctx, 6);
    noiseSource.loop = true;

    const noiseFilter = ctx.createBiquadFilter();
    noiseFilter.type = 'lowpass';
    noiseFilter.frequency.setValueAtTime(preset === 'breeze' ? 380 : 260, now);

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(preset === 'breeze' ? 0.55 : 0.14, now);

    // Slow wave swell LFO for organic feel
    const swellLfo = ctx.createOscillator();
    swellLfo.type = 'sine';
    swellLfo.frequency.setValueAtTime(0.085, now);
    const swellDepth = ctx.createGain();
    swellDepth.gain.setValueAtTime(preset === 'breeze' ? 0.14 : 0.03, now);
    swellLfo.connect(swellDepth);
    swellDepth.connect(noiseGain.gain);

    noiseSource.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(master);

    noiseSource.start(now);
    swellLfo.start(now);

    cleanups.push(() => {
      try {
        noiseSource.stop();
        swellLfo.stop();
        noiseSource.disconnect();
        noiseFilter.disconnect();
        noiseGain.disconnect();
        swellLfo.disconnect();
        swellDepth.disconnect();
      } catch {
        // Ignore already-stopped nodes
      }
    });

    // 2. Harmonic / Frequency Voices
    const addSineVoice = (freq: number, gainLevel: number, pan = 0) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);

      const voiceGain = ctx.createGain();
      voiceGain.gain.setValueAtTime(gainLevel, now);

      if (typeof ctx.createStereoPanner === 'function' && pan !== 0) {
        const panner = ctx.createStereoPanner();
        panner.pan.setValueAtTime(pan, now);
        osc.connect(voiceGain);
        voiceGain.connect(panner);
        panner.connect(master);
        cleanups.push(() => {
          try {
            osc.stop();
            osc.disconnect();
            voiceGain.disconnect();
            panner.disconnect();
          } catch {}
        });
      } else {
        osc.connect(voiceGain);
        voiceGain.connect(master);
        cleanups.push(() => {
          try {
            osc.stop();
            osc.disconnect();
            voiceGain.disconnect();
          } catch {}
        });
      }

      osc.start(now);
    };

    if (preset === '432hz') {
      addSineVoice(216, 0.24); // Warm sub-octave
      addSineVoice(432, 0.14); // 432 Hz primary
      addSineVoice(324, 0.09); // Soft fifth
    } else if (preset === '174hz') {
      addSineVoice(87, 0.20);  // Deep grounding warmth
      addSineVoice(174, 0.22); // 174 Hz primary
      addSineVoice(261, 0.07); // Gentle fifth overtone
    } else if (preset === '528hz') {
      addSineVoice(264, 0.22); // Root
      addSineVoice(528, 0.12); // 528 Hz primary
      addSineVoice(396, 0.09); // Warm fifth
    } else if (preset === 'alpha10') {
      addSineVoice(200, 0.18, -0.75); // Left ear
      addSineVoice(210, 0.18, 0.75);  // Right ear -> 10 Hz Alpha beat
      addSineVoice(100, 0.10, 0);     // Center warm anchor
    }

    return {
      stop: () => {
        cleanups.forEach((fn) => fn());
      },
    };
  }

  public async start(preset?: SoundPresetId): Promise<void> {
    if (preset) {
      this.currentPreset = preset;
    }
    const ctx = this.ensureContext();
    if (ctx.state === 'suspended') {
      await ctx.resume();
    }

    if (this.activeNodes) {
      this.activeNodes.stop();
      this.activeNodes = null;
    }

    this.activeNodes = this.buildPresetGraph(this.currentPreset);
    this.isPlaying = true;

    const now = ctx.currentTime;
    const target = Math.max(0.01, this.volume * 0.55);
    this.masterGain!.gain.cancelScheduledValues(now);
    this.masterGain!.gain.setValueAtTime(Math.max(0.0001, this.masterGain!.gain.value), now);
    this.masterGain!.gain.linearRampToValueAtTime(target, now + 0.8);
  }

  public stop(): void {
    if (!this.ctx || !this.masterGain) {
      this.isPlaying = false;
      return;
    }
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
    this.masterGain.gain.linearRampToValueAtTime(0.0001, now + 0.45);

    const nodesToStop = this.activeNodes;
    this.activeNodes = null;
    this.isPlaying = false;

    window.setTimeout(() => {
      nodesToStop?.stop();
    }, 500);
  }

  public async setPreset(preset: SoundPresetId): Promise<void> {
    this.currentPreset = preset;
    if (this.isPlaying) {
      await this.start(preset);
    }
  }

  public setVolume(vol: number): void {
    this.volume = Math.min(1, Math.max(0, vol));
    if (this.ctx && this.masterGain && this.isPlaying) {
      const now = this.ctx.currentTime;
      const target = Math.max(0.0001, this.volume * 0.55);
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(target, now, 0.08);
    }
  }

  public getState() {
    return {
      isPlaying: this.isPlaying,
      preset: this.currentPreset,
      volume: this.volume,
    };
  }
}

export const calmSoundEngine = new CalmSoundEngine();
