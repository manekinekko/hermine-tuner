/**
 * YIN fundamental-frequency estimator (de Cheveigné & Kawahara, 2002),
 * tuned for plucked harp strings between C2 (65 Hz) and A6 (1760 Hz).
 */

export interface PitchOptions {
  minFreq?: number;
  maxFreq?: number;
  /** Absolute threshold on the cumulative mean normalised difference. */
  threshold?: number;
}

export interface PitchResult {
  freq: number;
  /** 0–1, higher is cleaner (1 − CMNDF at the chosen lag). */
  clarity: number;
}

export function rms(buf: Float32Array): number {
  let sum = 0;
  for (let i = 0; i < buf.length; i++) sum += buf[i] * buf[i];
  return Math.sqrt(sum / buf.length);
}

// Scratch buffer reused across calls to avoid per-frame allocations.
let scratch = new Float32Array(0);

export function detectPitch(
  buf: Float32Array,
  sampleRate: number,
  { minFreq = 55, maxFreq = 2000, threshold = 0.12 }: PitchOptions = {},
): PitchResult | null {
  const tauMin = Math.max(2, Math.floor(sampleRate / maxFreq));
  const tauMax = Math.min(Math.ceil(sampleRate / minFreq), Math.floor(buf.length / 2));
  if (tauMax <= tauMin + 2) return null;
  const window = buf.length - tauMax;

  if (scratch.length < tauMax + 2) scratch = new Float32Array(tauMax + 2);
  const d = scratch;

  // Difference function, then cumulative mean normalisation in place.
  d[0] = 1;
  let running = 0;
  for (let tau = 1; tau <= tauMax + 1; tau++) {
    let sum = 0;
    for (let j = 0; j < window; j++) {
      const delta = buf[j] - buf[j + tau];
      sum += delta * delta;
    }
    running += sum;
    d[tau] = running === 0 ? 1 : (sum * tau) / running;
  }

  // First dip under the threshold, walked down to its local minimum.
  let tau = -1;
  for (let t = tauMin; t <= tauMax; t++) {
    if (d[t] < threshold) {
      while (t + 1 <= tauMax && d[t + 1] < d[t]) t++;
      tau = t;
      break;
    }
  }
  if (tau === -1) {
    // No confident dip: fall back to the global minimum only if it is reasonably clean.
    let best = tauMin;
    for (let t = tauMin + 1; t <= tauMax; t++) if (d[t] < d[best]) best = t;
    if (d[best] > 0.35) return null;
    tau = best;
  }

  // Parabolic interpolation around the chosen lag.
  let refined = tau;
  if (tau > 1 && tau < tauMax) {
    const a = d[tau - 1];
    const b = d[tau];
    const c = d[tau + 1];
    const denom = a - 2 * b + c;
    if (denom !== 0) refined = tau + (a - c) / (2 * denom);
  }

  return { freq: sampleRate / refined, clarity: Math.max(0, Math.min(1, 1 - d[tau])) };
}

/**
 * Keeps the last few readings of one string and reports a median-smoothed
 * deviation plus how steady the reading is.
 */
export class ReadingSmoother {
  private values: number[] = [];
  constructor(private size = 7) {}

  push(cents: number): void {
    this.values.push(cents);
    if (this.values.length > this.size) this.values.shift();
  }

  reset(): void {
    this.values = [];
  }

  get count(): number {
    return this.values.length;
  }

  get median(): number {
    if (!this.values.length) return NaN;
    const sorted = [...this.values].sort((a, b) => a - b);
    const mid = sorted.length >> 1;
    return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
  }

  /** Spread in cents between the extreme readings. */
  get spread(): number {
    if (this.values.length < 2) return Infinity;
    return Math.max(...this.values) - Math.min(...this.values);
  }
}
