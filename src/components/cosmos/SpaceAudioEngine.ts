// Procedural Interstellar-Inspired Spatial Web Audio Synthesizer
// Zero external audio assets required; also supports optional custom track at /audio/cosmos-score.mp3.

export type AudioSourceMode = "synth" | "custom";

export class SpaceAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private organFilter: BiquadFilterNode | null = null;
  private subRumbleGain: GainNode | null = null;
  private arpInterval: number | null = null;
  private customAudioEl: HTMLAudioElement | null = null;

  private active = false;
  private volume = 0.55;
  private mode: AudioSourceMode = "synth";
  private gravityFactor = 0; // 0 = deep space, 1 = event horizon brink

  /** Check whether user placed an optional custom score at public/audio/cosmos-score.mp3 */
  public static async hasCustomTrack(): Promise<boolean> {
    if (typeof window === "undefined") return false;
    try {
      const res = await fetch("/audio/cosmos-score.mp3", { method: "HEAD" });
      return res.ok;
    } catch {
      return false;
    }
  }

  private createReverbImpulse(ctx: AudioContext, duration = 3.4): AudioBuffer {
    const sampleRate = ctx.sampleRate;
    const length = Math.floor(sampleRate * duration);
    const buffer = ctx.createBuffer(2, length, sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = buffer.getChannelData(ch);
      for (let i = 0; i < length; i++) {
        const decay = Math.pow(1 - i / length, 2.8);
        data[i] = (Math.random() * 2 - 1) * decay * 0.45;
      }
    }
    return buffer;
  }

  public start(mode: AudioSourceMode = this.mode): boolean {
    if (typeof window === "undefined") return false;
    this.mode = mode;

    if (this.active) {
      this.setVolume(this.volume);
      return true;
    }

    if (mode === "custom") {
      try {
        const audio = new Audio("/audio/cosmos-score.mp3");
        audio.loop = true;
        audio.volume = this.volume;
        audio.play().catch(() => {});
        this.customAudioEl = audio;
        this.active = true;
        return true;
      } catch {
        return false;
      }
    }

    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return false;

      const ctx = new AudioCtx();
      this.ctx = ctx;

      const master = ctx.createGain();
      master.gain.setValueAtTime(0.0001, ctx.currentTime);
      master.gain.exponentialRampToValueAtTime(
        Math.max(0.001, this.volume * 0.24),
        ctx.currentTime + 2.0
      );
      master.connect(ctx.destination);
      this.masterGain = master;

      // Algorithmic Cathedral Reverb + Stereo Delay Bus
      const convolver = ctx.createConvolver();
      convolver.buffer = this.createReverbImpulse(ctx, 3.6);
      const reverbGain = ctx.createGain();
      reverbGain.gain.setValueAtTime(0.58, ctx.currentTime);
      convolver.connect(reverbGain);
      reverbGain.connect(master);

      const delay = ctx.createDelay(1.2);
      delay.delayTime.setValueAtTime(0.55, ctx.currentTime);
      const delayFeedback = ctx.createGain();
      delayFeedback.gain.setValueAtTime(0.32, ctx.currentTime);
      const delayWet = ctx.createGain();
      delayWet.gain.setValueAtTime(0.28, ctx.currentTime);
      delay.connect(delayFeedback);
      delayFeedback.connect(delay);
      delay.connect(delayWet);
      delayWet.connect(convolver);

      // LAYER 1: Cathedral Pipe-Organ / Analog Brass Drone (D-minor / A-sus2 voicing)
      const organFilter = ctx.createBiquadFilter();
      organFilter.type = "lowpass";
      organFilter.frequency.setValueAtTime(340, ctx.currentTime);
      organFilter.Q.setValueAtTime(1.1, ctx.currentTime);
      organFilter.connect(master);
      organFilter.connect(convolver);
      this.organFilter = organFilter;

      // Gentle breathing LFO modulating organ warmth
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.frequency.setValueAtTime(0.055, ctx.currentTime);
      lfoGain.gain.setValueAtTime(85, ctx.currentTime);
      lfo.connect(lfoGain);
      lfoGain.connect(organFilter.frequency);
      lfo.start();

      // D2, A2, D3, F3, A3, E4 (subtle detuning for rich pipe-organ chorus)
      const organNotes: Array<[number, OscillatorType, number]> = [
        [73.42, "sawtooth", 0.16],
        [73.68, "triangle", 0.2],
        [110.0, "triangle", 0.18],
        [146.83, "sawtooth", 0.1],
        [174.61, "sine", 0.11],
        [220.0, "triangle", 0.09],
        [329.63, "sine", 0.055],
      ];

      organNotes.forEach(([freq, type, gainVal]) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, ctx.currentTime);
        g.gain.setValueAtTime(gainVal, ctx.currentTime);
        osc.connect(g);
        g.connect(organFilter);
        osc.start();
      });

      // LAYER 2: Sub-Bass Gravitational Rumble (swells dynamically near Black Hole)
      const subOsc = ctx.createOscillator();
      subOsc.type = "sine";
      subOsc.frequency.setValueAtTime(36.71, ctx.currentTime); // D1 sub-bass
      const subOsc2 = ctx.createOscillator();
      subOsc2.type = "triangle";
      subOsc2.frequency.setValueAtTime(55.0, ctx.currentTime); // A1 fifth

      const subFilter = ctx.createBiquadFilter();
      subFilter.type = "lowpass";
      subFilter.frequency.setValueAtTime(95, ctx.currentTime);

      const subGain = ctx.createGain();
      subGain.gain.setValueAtTime(0.001, ctx.currentTime);
      subOsc.connect(subFilter);
      subOsc2.connect(subFilter);
      subFilter.connect(subGain);
      subGain.connect(master);
      subOsc.start();
      subOsc2.start();
      this.subRumbleGain = subGain;

      // LAYER 3: Contemplative Felt-Piano Arpeggio & Relativistic Ticking Pulse
      // Interstellar-inspired A-E-A-D-E-F-E-A motif
      const motifHz = [440.0, 659.25, 440.0, 587.33, 659.25, 698.46, 659.25, 440.0];
      let stepIdx = 0;

      this.arpInterval = window.setInterval(() => {
        if (!this.ctx || !this.active) return;
        const now = this.ctx.currentTime;
        const freq = motifHz[stepIdx % motifHz.length];
        stepIdx++;

        // Felt-piano voice (soft sine + gentle triangle harmonic)
        const voice = this.ctx.createOscillator();
        const voiceGain = this.ctx.createGain();
        voice.type = stepIdx % 2 === 0 ? "sine" : "triangle";
        // Subtle gravitational redshift pitch bend when approaching horizon
        const pitchScale = 1 - this.gravityFactor * 0.06;
        voice.frequency.setValueAtTime(freq * pitchScale, now);

        const peak = 0.075 * (1 - this.gravityFactor * 0.35);
        voiceGain.gain.setValueAtTime(0.0001, now);
        voiceGain.gain.exponentialRampToValueAtTime(Math.max(0.001, peak), now + 0.045);
        voiceGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.45);

        voice.connect(voiceGain);
        voiceGain.connect(delay);
        voiceGain.connect(convolver);
        voice.start(now);
        voice.stop(now + 1.5);
      }, 950);

      this.active = true;
      this.setSpaceState(this.gravityFactor);
      return true;
    } catch {
      return false;
    }
  }

  public setVolume(vol: number): void {
    this.volume = Math.max(0, Math.min(1, vol));
    if (this.customAudioEl) {
      this.customAudioEl.volume = this.volume;
    }
    if (this.ctx && this.masterGain && this.active) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.setTargetAtTime(
        Math.max(0.0001, this.volume * 0.24),
        now,
        0.08
      );
    }
  }

  /** Modulate organ filter & sub-bass gravitational rumble smoothly with Black Hole proximity (0..1) */
  public setSpaceState(gravityFactor: number): void {
    this.gravityFactor = Math.max(0, Math.min(1, gravityFactor));
    if (!this.ctx || !this.active || this.mode !== "synth") return;

    const now = this.ctx.currentTime;
    if (this.organFilter) {
      // Deepens & intensifies organ brass resonance near the singularity
      const targetCutoff = 320 + this.gravityFactor * 420;
      this.organFilter.frequency.setTargetAtTime(targetCutoff, now, 0.25);
      this.organFilter.Q.setTargetAtTime(1.1 + this.gravityFactor * 2.4, now, 0.25);
    }
    if (this.subRumbleGain) {
      const targetRumble = 0.001 + Math.pow(this.gravityFactor, 1.35) * 0.42;
      this.subRumbleGain.gain.setTargetAtTime(targetRumble, now, 0.2);
    }
  }

  /** Resonant relativistic frequency sweep during Milky Way <-> Andromeda wormhole jump */
  public triggerWormholeSweep(): void {
    if (!this.ctx || !this.masterGain || !this.active || this.mode !== "synth") {
      return;
    }
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const g = this.ctx.createGain();

    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(110, now);
    osc.frequency.exponentialRampToValueAtTime(440, now + 0.75);
    osc.frequency.exponentialRampToValueAtTime(146.83, now + 1.45);

    filter.type = "bandpass";
    filter.Q.setValueAtTime(5.5, now);
    filter.frequency.setValueAtTime(180, now);
    filter.frequency.exponentialRampToValueAtTime(1800, now + 0.72);
    filter.frequency.exponentialRampToValueAtTime(240, now + 1.45);

    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(0.24, now + 0.45);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 1.5);

    osc.connect(filter);
    filter.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 1.55);
  }

  public switchMode(nextMode: AudioSourceMode): void {
    if (nextMode === this.mode) return;
    const wasActive = this.active;
    this.stop();
    this.mode = nextMode;
    if (wasActive) {
      this.start(nextMode);
    }
  }

  public stop(): void {
    this.active = false;
    if (this.arpInterval !== null) {
      window.clearInterval(this.arpInterval);
      this.arpInterval = null;
    }
    if (this.customAudioEl) {
      this.customAudioEl.pause();
      this.customAudioEl.currentTime = 0;
      this.customAudioEl = null;
    }
    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      try {
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setTargetAtTime(0.0001, now, 0.08);
      } catch {
        // Ignore teardown ramp errors
      }
      const closingCtx = this.ctx;
      window.setTimeout(() => {
        closingCtx.close().catch(() => {});
      }, 350);
    }
    this.ctx = null;
    this.masterGain = null;
    this.organFilter = null;
    this.subRumbleGain = null;
  }
}
