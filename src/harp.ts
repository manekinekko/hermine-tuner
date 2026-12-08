/**
 * Camac Hermine — 34-string lever harp.
 * Range A6 (string 1, top) down to C2 (string 34, bottom); Camac numbering "1A to 6C".
 * Strings 1–26 are Alliance fluorocarbon, 27–34 are wound bass wires.
 */

export type Letter = 'C' | 'D' | 'E' | 'F' | 'G' | 'A' | 'B';

export const LETTERS: Letter[] = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
const SEMITONES: Record<Letter, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
export const SOLFEGE: Record<Letter, string> = {
  C: 'Do', D: 'Ré', E: 'Mi', F: 'Fa', G: 'Sol', A: 'La', B: 'Si',
};

export const STRING_COUNT = 34;
export const FIRST_WIRE = 27;

export type Material = 'fluorocarbon' | 'wire';

export interface HarpString {
  /** Camac string number, 1 = highest (A6), 34 = lowest (C2). */
  number: number;
  letter: Letter;
  /** Scientific octave (A4 = 440 Hz octave). */
  octave: number;
  /** Harp octave as printed by Camac (1–6, counted from the top, each starting on E). */
  harpOctave: number;
  material: Material;
  /** Coloured string marking used on the instrument: C strings are red, F strings dark. */
  colour: 'red' | 'dark' | 'natural';
}

/** Diatonic index (octave * 7 + letter index) of string 1, A6. */
const TOP_DIATONIC = 6 * 7 + LETTERS.indexOf('A');

export function makeString(number: number): HarpString {
  if (!Number.isInteger(number) || number < 1 || number > STRING_COUNT) {
    throw new RangeError(`Hermine strings are numbered 1–${STRING_COUNT}, got ${number}`);
  }
  const diatonic = TOP_DIATONIC - (number - 1);
  const octave = Math.floor(diatonic / 7);
  const letter = LETTERS[diatonic % 7];
  const harpOctave = number <= 3 ? 1 : 2 + Math.floor((number - 4) / 7);
  return {
    number,
    letter,
    octave,
    harpOctave,
    material: number >= FIRST_WIRE ? 'wire' : 'fluorocarbon',
    colour: letter === 'C' ? 'red' : letter === 'F' ? 'dark' : 'natural',
  };
}

export const STRINGS: HarpString[] = Array.from({ length: STRING_COUNT }, (_, i) => makeString(i + 1));

/** Key the harp is tuned in with every lever disengaged. Lever harps are commonly tuned in E♭. */
export type TuningKey = 'C' | 'F' | 'Bb' | 'Eb';

const FLATS_ORDER: Letter[] = ['B', 'E', 'A', 'D'];
const FLAT_COUNT: Record<TuningKey, number> = { C: 0, F: 1, Bb: 2, Eb: 3 };

export function flatsIn(key: TuningKey): Letter[] {
  return FLATS_ORDER.slice(0, FLAT_COUNT[key]);
}

/** Accidental applied to the open (lever-down) string: -1 flat, 0 natural, +1 lever raises a semitone. */
export function accidental(s: HarpString, key: TuningKey, leverUp: boolean): number {
  const flat = flatsIn(key).includes(s.letter) ? -1 : 0;
  return flat + (leverUp ? 1 : 0);
}

export function midiOf(s: HarpString, key: TuningKey, leverUp = false): number {
  return 12 * (s.octave + 1) + SEMITONES[s.letter] + accidental(s, key, leverUp);
}

export function frequencyOf(s: HarpString, key: TuningKey, a4 = 440, leverUp = false): number {
  return a4 * 2 ** ((midiOf(s, key, leverUp) - 69) / 12);
}

export function centsBetween(freq: number, target: number): number {
  return 1200 * Math.log2(freq / target);
}

export function accidentalSymbol(acc: number): string {
  return acc < 0 ? '♭' : acc > 0 ? '♯' : '';
}

/** Nearest string to a detected frequency, given the current tuning and lever positions. */
export function nearestString(
  freq: number,
  key: TuningKey,
  a4: number,
  levers: ReadonlySet<number> = new Set(),
): { string: HarpString; cents: number } {
  let best = STRINGS[0];
  let bestCents = Infinity;
  for (const s of STRINGS) {
    const c = centsBetween(freq, frequencyOf(s, key, a4, levers.has(s.number)));
    if (Math.abs(c) < Math.abs(bestCents)) {
      best = s;
      bestCents = c;
    }
  }
  return { string: best, cents: bestCents };
}
