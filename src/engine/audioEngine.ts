// Real procedural Web Audio API ocean wave & harmonic tone synthesizer (zero external audio files)

export type SoundscapeId = 'night-tide' | 'coral-depths' | 'dawn-whisper';

class OceanAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private noiseSource: AudioBufferSourceNode | null = null;
  private filterNode: BiquadFilterNode | null = null;
  private lfoOsc: OscillatorNode | null = null;
  private lfoGain: GainNode | null = null;
  private droneOsc: OscillatorNode | null = null;
  private droneGain: GainNode | null = null;
  private playing = false;
  private currentPreset: SoundscapeId = 'night-tide';
  private volume = 0.45;

  private ensureContext(): AudioContext | null {
    try {
      if (!this.ctx) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume().catch(() => {
          // Will unlock on next user gesture
        });
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  public isRunning(): boolean {
    return this.playing && this.ctx?.state === 'running';
  }

  public resume(): boolean {
    if (!this.playing) return this.start(this.currentPreset);
    if (this.ctx && this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
    return this.ctx?.state === 'running';
  }

  public start(preset: SoundscapeId = this.currentPreset): boolean {
    const ctx = this.ensureContext();
    if (!ctx) return false;
    if (this.playing) {
      this.setPreset(preset);
      return ctx.state === 'running';
    }

    this.currentPreset = preset;

    // Generate 4 seconds of warm pink-ish ocean noise
    const bufSize = ctx.sampleRate * 4;
    const buffer = ctx.createBuffer(2, bufSize, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = buffer.getChannelData(ch);
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      for (let i = 0; i < bufSize; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.04;
        b6 = white * 0.115926;
      }
    }

    this.noiseSource = ctx.createBufferSource();
    this.noiseSource.buffer = buffer;
    this.noiseSource.loop = true;

    this.filterNode = ctx.createBiquadFilter();
    this.filterNode.type = 'lowpass';

    this.lfoOsc = ctx.createOscillator();
    this.lfoGain = ctx.createGain();
    this.lfoOsc.type = 'sine';
    this.lfoOsc.connect(this.lfoGain);
    this.lfoGain.connect(this.filterNode.frequency);

    this.droneOsc = ctx.createOscillator();
    this.droneGain = ctx.createGain();
    this.droneOsc.type = 'sine';
    this.droneOsc.connect(this.droneGain);

    this.masterGain = ctx.createGain();
    this.masterGain.gain.setValueAtTime(0.001, ctx.currentTime);
    this.masterGain.gain.exponentialRampToValueAtTime(Math.max(0.01, this.volume), ctx.currentTime + 1.0);

    this.noiseSource.connect(this.filterNode);
    this.filterNode.connect(this.masterGain);
    this.droneGain.connect(this.masterGain);
    this.masterGain.connect(ctx.destination);

    this.applyPresetParams(preset);

    this.noiseSource.start();
    this.lfoOsc.start();
    this.droneOsc.start();
    this.playing = true;
    return ctx.state === 'running';
  }

  private applyPresetParams(preset: SoundscapeId) {
    if (!this.ctx || !this.filterNode || !this.lfoOsc || !this.lfoGain || !this.droneOsc || !this.droneGain) return;
    const t = this.ctx.currentTime;
    if (preset === 'night-tide') {
      this.filterNode.frequency.setTargetAtTime(420, t, 0.35);
      this.lfoOsc.frequency.setTargetAtTime(0.11, t, 0.35);
      this.lfoGain.gain.setTargetAtTime(240, t, 0.35);
      this.droneOsc.frequency.setTargetAtTime(108, t, 0.35);
      this.droneGain.gain.setTargetAtTime(0.035, t, 0.35);
    } else if (preset === 'coral-depths') {
      this.filterNode.frequency.setTargetAtTime(260, t, 0.35);
      this.lfoOsc.frequency.setTargetAtTime(0.075, t, 0.35);
      this.lfoGain.gain.setTargetAtTime(130, t, 0.35);
      this.droneOsc.frequency.setTargetAtTime(84, t, 0.35);
      this.droneGain.gain.setTargetAtTime(0.055, t, 0.35);
    } else {
      this.filterNode.frequency.setTargetAtTime(640, t, 0.35);
      this.lfoOsc.frequency.setTargetAtTime(0.15, t, 0.35);
      this.lfoGain.gain.setTargetAtTime(320, t, 0.35);
      this.droneOsc.frequency.setTargetAtTime(174, t, 0.35);
      this.droneGain.gain.setTargetAtTime(0.025, t, 0.35);
    }
  }

  public setPreset(preset: SoundscapeId) {
    this.currentPreset = preset;
    this.applyPresetParams(preset);
  }

  public setVolume(v: number) {
    this.volume = Math.max(0, Math.min(1, v));
    if (this.ctx && this.masterGain && this.playing) {
      this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.12);
    }
  }

  public stop() {
    if (!this.playing || !this.ctx || !this.masterGain) return;
    const ctx = this.ctx;
    this.masterGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.25);
    const ns = this.noiseSource;
    const lfo = this.lfoOsc;
    const dr = this.droneOsc;
    this.playing = false;
    window.setTimeout(() => {
      try {
        ns?.stop();
        lfo?.stop();
        dr?.stop();
      } catch {
        // already stopped
      }
    }, 650);
  }

  public isPlaying() {
    return this.playing;
  }

  public playBreathCue(type: 'inhale' | 'exhale') {
    try {
      this.ensureContext();
      if (!this.ctx) return;
      const ctx = this.ctx;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      const now = ctx.currentTime;
      osc.frequency.setValueAtTime(type === 'inhale' ? 220 : 196, now);
      osc.frequency.exponentialRampToValueAtTime(type === 'inhale' ? 329.6 : 146.8, now + 0.55);
      g.gain.setValueAtTime(0.001, now);
      g.gain.exponentialRampToValueAtTime(0.045, now + 0.12);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.8);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.85);
    } catch {
      // ignore if autoplay blocked
    }
  }
}

export const oceanAudio = new OceanAudioEngine();
