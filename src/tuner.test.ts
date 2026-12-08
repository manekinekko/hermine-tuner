import { describe, expect, it } from 'vitest';
import {
  STRINGS, centsBetween, frequencyOf, makeString, nearestString,
} from './harp';
import { ReadingSmoother, detectPitch } from './pitch';

describe('Hermine string layout', () => {
  it('spans A6 (string 1) to C2 (string 34) with Camac octave numbering 1A–6C', () => {
    expect(makeString(1)).toMatchObject({ letter: 'A', octave: 6, harpOctave: 1 });
    expect(makeString(4)).toMatchObject({ letter: 'E', harpOctave: 2 });
    expect(makeString(34)).toMatchObject({ letter: 'C', octave: 2, harpOctave: 6, material: 'wire' });
    expect(makeString(26)).toMatchObject({ letter: 'D', material: 'fluorocarbon' });
    expect(makeString(27)).toMatchObject({ letter: 'C', octave: 3, material: 'wire' });
  });

  it('colours every C red and every F dark', () => {
    for (const s of STRINGS) {
      expect(s.colour).toBe(s.letter === 'C' ? 'red' : s.letter === 'F' ? 'dark' : 'natural');
    }
  });

  it('computes concert pitch for C and E♭ tunings and lever raises', () => {
    const a4 = STRINGS.find((s) => s.letter === 'A' && s.octave === 4)!;
    expect(frequencyOf(a4, 'C', 440)).toBeCloseTo(440, 6);
    expect(frequencyOf(a4, 'Eb', 442)).toBeCloseTo(442 * 2 ** (-1 / 12), 6);
    expect(frequencyOf(a4, 'Eb', 442, true)).toBeCloseTo(442, 6);
    expect(frequencyOf(makeString(34), 'C', 440)).toBeCloseTo(65.406, 2);
    expect(frequencyOf(makeString(1), 'C', 440)).toBeCloseTo(1760, 6);
  });

  it('maps a frequency to the nearest string', () => {
    const { string, cents } = nearestString(442 * 1.003, 'C', 442);
    expect(string.letter).toBe('A');
    expect(string.octave).toBe(4);
    expect(cents).toBeCloseTo(centsBetween(1.003, 1), 6);
  });
});

/** Plucked-string-like test tone: decaying harmonics with a strong 2nd partial, plus noise. */
function pluck(freq: number, sampleRate = 48000, size = 4096, seed = 1): Float32Array {
  const buf = new Float32Array(size);
  let s = seed;
  const rand = () => ((s = (s * 16807) % 2147483647) / 2147483647) - 0.5;
  const partials = [1, 0.8, 0.45, 0.3, 0.2, 0.12];
  for (let i = 0; i < size; i++) {
    const t = i / sampleRate;
    let v = 0;
    partials.forEach((amp, k) => {
      const f = freq * (k + 1);
      if (f < sampleRate / 2) v += amp * Math.exp(-t * (2 + k)) * Math.sin(2 * Math.PI * f * t + k);
    });
    buf[i] = 0.3 * v + 0.01 * rand();
  }
  return buf;
}

describe('pitch detection', () => {
  it.each(STRINGS.map((s) => [s.number, frequencyOf(s, 'Eb', 440)] as const))(
    'detects string %i (%f Hz) within 1 cent',
    (_n, f) => {
      const res = detectPitch(pluck(f), 48000, { minFreq: 55, maxFreq: 2000 });
      expect(res).not.toBeNull();
      expect(Math.abs(centsBetween(res!.freq, f))).toBeLessThan(1);
    },
  );

  it('detects a slightly flat string at 44.1 kHz', () => {
    const f = 261.63 * 2 ** (-12 / 1200);
    const res = detectPitch(pluck(f, 44100), 44100);
    expect(centsBetween(res!.freq, 261.63)).toBeCloseTo(-12, 0);
  });

  it('returns null for white noise', () => {
    let s = 7;
    const noise = new Float32Array(4096).map(() => ((s = (s * 16807) % 2147483647) / 2147483647 - 0.5) * 0.02);
    expect(detectPitch(noise, 48000)).toBeNull();
  });
});

describe('ReadingSmoother', () => {
  it('reports median and spread of recent readings', () => {
    const r = new ReadingSmoother(5);
    [3, 50, 2, 4, 1, 2].forEach((v) => r.push(v));
    expect(r.count).toBe(5);
    expect(r.median).toBe(2);
    expect(r.spread).toBe(49);
  });
});
