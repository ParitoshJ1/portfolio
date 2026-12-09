// Procedural Web Audio API Deep-Space Ambient Drone + Subtle Pulsar Pulse
// Always starts muted; initialized only after explicit user interaction.

export class AmbientSpaceAudio {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private pulsarInterval: number | null = null;
  private active = false;

  public start(): boolean {
    if (typeof window === "undefined") return false;
    if (this.active) return true;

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
      master.gain.exponentialRampToValueAtTime(0.08, ctx.currentTime + 1.8);
      master.connect(ctx.destination);
      this.masterGain = master;

      // Low-pass filter for warm cosmic atmosphere
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(210, ctx.currentTime);
      filter.Q.setValueAtTime(1.4, ctx.currentTime);
      filter.connect(master);

      // Slow LFO modulating filter cutoff
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.frequency.setValueAtTime(0.07, ctx.currentTime);
      lfoGain.gain.setValueAtTime(65, ctx.currentTime);
      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);
      lfo.start();

      // Harmonic sub-drone oscillators (A1 = 55 Hz, E2 = 82.41 Hz, slight detune)
      const freqs = [55, 55.28, 82.41, 110.15];
      freqs.forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const oscGain = ctx.createGain();
        osc.type = idx % 2 === 0 ? "sine" : "triangle";
        osc.frequency.setValueAtTime(f, ctx.currentTime);
        oscGain.gain.setValueAtTime(idx < 2 ? 0.34 : 0.14, ctx.currentTime);
        osc.connect(oscGain);
        oscGain.connect(filter);
        osc.start();
      });

      // Distant subtle pulsar pulse (period ~1.337s, inspired by PSR B1919+21)
      this.pulsarInterval = window.setInterval(() => {
        if (!this.ctx || !this.masterGain || !this.active) return;
        const now = this.ctx.currentTime;
        const ping = this.ctx.createOscillator();
        const pingGain = this.ctx.createGain();
        ping.type = "sine";
        ping.frequency.setValueAtTime(440, now);
        ping.frequency.exponentialRampToValueAtTime(220, now + 0.18);

        pingGain.gain.setValueAtTime(0.0001, now);
        pingGain.gain.exponentialRampToValueAtTime(0.09, now + 0.025);
        pingGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);

        ping.connect(pingGain);
        pingGain.connect(this.masterGain);
        ping.start(now);
        ping.stop(now + 0.26);
      }, 1337);

      this.active = true;
      return true;
    } catch {
      return false;
    }
  }

  public stop(): void {
    this.active = false;
    if (this.pulsarInterval !== null) {
      window.clearInterval(this.pulsarInterval);
      this.pulsarInterval = null;
    }
    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      try {
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setValueAtTime(
          Math.max(this.masterGain.gain.value, 0.0001),
          now
        );
        this.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);
      } catch {
        // Ignore ramp errors on closing context
      }
      const closingCtx = this.ctx;
      window.setTimeout(() => {
        closingCtx.close().catch(() => {});
      }, 400);
    }
    this.ctx = null;
    this.masterGain = null;
  }
}
