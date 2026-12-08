export type MicErrorKind = 'unsupported' | 'insecure' | 'denied' | 'notfound' | 'unknown';

export class MicrophoneError extends Error {
  constructor(public kind: MicErrorKind, cause?: unknown) {
    super(kind);
    this.cause = cause;
  }
}

/** Microphone capture through an AnalyserNode. Audio never leaves the device. */
export class Microphone {
  private ctx: AudioContext | null = null;
  private stream: MediaStream | null = null;
  private analyser: AnalyserNode | null = null;
  readonly buffer = new Float32Array(4096);

  get sampleRate(): number {
    return this.ctx?.sampleRate ?? 48000;
  }

  get active(): boolean {
    return !!this.stream;
  }

  async start(ctx: AudioContext): Promise<void> {
    if (!window.isSecureContext) throw new MicrophoneError('insecure');
    if (!navigator.mediaDevices?.getUserMedia) throw new MicrophoneError('unsupported');
    try {
      this.stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
      });
    } catch (e) {
      const name = (e as DOMException)?.name;
      if (name === 'NotAllowedError' || name === 'SecurityError') throw new MicrophoneError('denied', e);
      if (name === 'NotFoundError' || name === 'OverconstrainedError') throw new MicrophoneError('notfound', e);
      throw new MicrophoneError('unknown', e);
    }
    this.ctx = ctx;
    if (ctx.state === 'suspended') await ctx.resume();
    const source = ctx.createMediaStreamSource(this.stream);
    // Gentle high-pass removes handling rumble below the lowest string (C2 ≈ 65 Hz).
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 45;
    this.analyser = ctx.createAnalyser();
    this.analyser.fftSize = this.buffer.length;
    source.connect(hp).connect(this.analyser);
  }

  read(): Float32Array | null {
    if (!this.analyser) return null;
    this.analyser.getFloatTimeDomainData(this.buffer);
    return this.buffer;
  }

  stop(): void {
    this.stream?.getTracks().forEach((t) => t.stop());
    this.stream = null;
    this.analyser?.disconnect();
    this.analyser = null;
  }
}

/**
 * Plays a harp-like plucked reference tone: a few harmonics with faster decay
 * on the upper partials, which keeps the pitch exact (unlike a short delay line).
 */
export function playPluck(ctx: AudioContext, freq: number, volume = 0.35): void {
  if (ctx.state === 'suspended') void ctx.resume();
  const now = ctx.currentTime;
  const duration = Math.min(4.5, 1.6 + 220 / freq);
  const master = ctx.createGain();
  master.gain.value = volume;
  master.connect(ctx.destination);
  const partials = [1, 0.5, 0.28, 0.16, 0.09, 0.05];
  partials.forEach((amp, k) => {
    const f = freq * (k + 1);
    if (f > ctx.sampleRate / 2.2) return;
    const osc = ctx.createOscillator();
    osc.frequency.value = f;
    const g = ctx.createGain();
    const decay = duration / (1 + k * 0.9);
    g.gain.setValueAtTime(0, now);
    g.gain.linearRampToValueAtTime(amp, now + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, now + decay);
    osc.connect(g).connect(master);
    osc.start(now);
    osc.stop(now + decay + 0.05);
  });
  setTimeout(() => master.disconnect(), (duration + 0.2) * 1000);
}
