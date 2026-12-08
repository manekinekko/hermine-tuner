import { STRINGS, STRING_COUNT, type HarpString } from './harp';

/**
 * Hand-built vector drawing of the Camac Hermine, proportioned from the
 * manufacturer's profile photographs: curved pillar on the bass side, S-curved
 * neck carrying tuning pins, bridge pins and a lever on every string, a slanted
 * spruce soundboard with string eyelets, the soundbox side wall, and the
 * four-footed base (low feet or high legs).
 */

export type Finish = 'cherry' | 'mahogany' | 'walnut' | 'maple';

export const FINISHES: Record<Finish, { light: string; mid: string; dark: string; grain: string }> = {
  cherry: { light: '#D08C46', mid: '#A9612A', dark: '#6A3614', grain: '#5A2A0C' },
  mahogany: { light: '#A4553A', mid: '#73311F', dark: '#401810', grain: '#2E0F08' },
  walnut: { light: '#94704F', mid: '#634430', dark: '#36241A', grain: '#22160E' },
  maple: { light: '#EDD3A6', mid: '#D3A96E', dark: '#9F7442', grain: '#8C6234' },
};

const NS = 'http://www.w3.org/2000/svg';

// ---- Geometry (viewBox units) ------------------------------------------------

const TREBLE_X = 540;
const STRING_GAP = 9.7;
export const stringX = (n: number) => TREBLE_X - (n - 1) * STRING_GAP;

/** The soundboard's string line: strings 1→34 land on it from top right to bottom left. */
const SB_TOP = { x: 548, y: 168 };
const SB_SLOPE = 2.132;
const soundboardY = (x: number) => SB_TOP.y + (SB_TOP.x - x) * SB_SLOPE;
const soundboardX = (y: number) => SB_TOP.x - (y - SB_TOP.y) / SB_SLOPE;

/** The neck's harmonic curve: where each string leaves its bridge pin. */
const BRIDGE_POINTS: [number, number][] = [
  [128, 64], [170, 70], [222, 86], [280, 120], [340, 166], [400, 205], [445, 220],
  [482, 208], [515, 176], [545, 142], [575, 118], [612, 112],
];
const bridgeY = monotoneCubic(BRIDGE_POINTS);
const neckThickness = (x: number) => 54 - 10 * Math.sin(Math.min(1, Math.max(0, (x - 150) / 420)) * Math.PI);

const BASE_Y = 902;

function monotoneCubic(points: [number, number][]): (x: number) => number {
  const n = points.length;
  const xs = points.map((p) => p[0]);
  const ys = points.map((p) => p[1]);
  const d: number[] = [];
  const m: number[] = [];
  for (let i = 0; i < n - 1; i++) d.push((ys[i + 1] - ys[i]) / (xs[i + 1] - xs[i]));
  m[0] = d[0];
  m[n - 1] = d[n - 2];
  for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2;
  for (let i = 0; i < n - 1; i++) {
    if (d[i] === 0) { m[i] = 0; m[i + 1] = 0; continue; }
    const a = m[i] / d[i];
    const b = m[i + 1] / d[i];
    const s = a * a + b * b;
    if (s > 9) { const t = 3 / Math.sqrt(s); m[i] = t * a * d[i]; m[i + 1] = t * b * d[i]; }
  }
  return (x: number) => {
    if (x <= xs[0]) return ys[0];
    if (x >= xs[n - 1]) return ys[n - 1];
    let i = 0;
    while (x > xs[i + 1]) i++;
    const h = xs[i + 1] - xs[i];
    const t = (x - xs[i]) / h;
    const t2 = t * t;
    const t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * ys[i] + (t3 - 2 * t2 + t) * h * m[i]
      + (-2 * t3 + 3 * t2) * ys[i + 1] + (t3 - t2) * h * m[i + 1];
  };
}

export function stringGeometry(n: number) {
  const x = stringX(n);
  return { x, top: bridgeY(x), bottom: soundboardY(x) };
}

const f = (v: number) => v.toFixed(1);

function el<K extends keyof SVGElementTagNameMap>(
  tag: K, attrs: Record<string, string | number> = {}, parent?: Element,
): SVGElementTagNameMap[K] {
  const node = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
  parent?.appendChild(node);
  return node;
}

// ---- Shapes -----------------------------------------------------------------

function neckPath(): string {
  const left = 128;
  const right = 612;
  const top: string[] = [];
  const bottom: string[] = [];
  const knuckle = 588;
  for (let x = left; x <= knuckle; x += 4) top.push(`${f(x)},${f(bridgeY(x) - neckThickness(x))}`);
  for (let x = 560; x >= left; x -= 4) bottom.push(`${f(x)},${f(bridgeY(x) + 9)}`);
  const capTop = bridgeY(left) - neckThickness(left);
  const capBot = bridgeY(left) + 9;
  const kTop = bridgeY(knuckle) - neckThickness(knuckle);
  // Rounded knuckle where the neck turns down into the soundbox.
  return `M${top.join(' L')} C${knuckle + 18},${f(kTop - 2)} ${right + 6},${f(kTop + 14)} ${right + 4},${f(kTop + 40)} `
    + `L${right},168 L560,168 L${bottom.join(' L')} `
    + `C${left - 26},${f(capBot)} ${left - 26},${f(capTop)} ${left},${f(capTop)}Z`;
}

function pillarPath(): string {
  return 'M114,70 C96,170 58,320 58,480 C58,650 98,800 128,906 '
    + 'L172,906 C146,800 112,660 114,490 C116,330 172,190 222,80Z';
}

const SB_TOP_Y = 140;
const SB_BOT_Y = BASE_Y - 4;
const lerpY = (y: number, a: number, b: number) => a + ((y - SB_TOP_Y) / (SB_BOT_Y - SB_TOP_Y)) * (b - a);
/** The soundboard widens toward the bass; strings land slightly left of its centre. */
const sbLeft = (y: number) => soundboardX(y) - lerpY(y, 7, 28);
const sbRight = (y: number) => soundboardX(y) + lerpY(y, 12, 104);

function soundboardBand(): string {
  const a = SB_TOP_Y;
  const b = SB_BOT_Y;
  return `M${f(sbLeft(a))},${a} L${f(sbRight(a))},${a} L${f(sbRight(b))},${b} L${f(sbLeft(b))},${b}Z`;
}

function sidewallPath(): string {
  const a = SB_TOP_Y - 4;
  const b = SB_BOT_Y;
  return `M${f(sbRight(a))},${a} L604,152 Q614,156 612,170 L382,${b} L${f(sbRight(b))},${b}Z`;
}

function basePaths(highLegs: boolean) {
  const drop = highLegs ? 120 : 0;
  const L = 104;
  const R = 404;
  const plinth = `M${L + 12},${BASE_Y} L${R - 12},${BASE_Y} Q${R},${BASE_Y} ${R},${BASE_Y + 12} L${R},${BASE_Y + 20} `
    + `Q${R},${BASE_Y + 30} ${R - 12},${BASE_Y + 30} L${L + 12},${BASE_Y + 30} Q${L},${BASE_Y + 30} ${L},${BASE_Y + 20} `
    + `L${L},${BASE_Y + 12} Q${L},${BASE_Y} ${L + 12},${BASE_Y}Z`;
  const y0 = BASE_Y + 24;
  // Curved splayed feet, mirrored about the plinth centre; back pair sits higher and darker.
  const mid = (L + R) / 2;
  const mirror = (d: string) => d.replace(/(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/g, (_, x, y) => `${f(2 * mid - Number(x))},${y}`);
  const footFront = `M${L + 14},${y0 - 2} C${L - 6},${y0 + 4} ${L - 36},${f(y0 + 16 + drop * 0.7)} ${L - 56},${f(y0 + 36 + drop)} `
    + `Q${L - 62},${f(y0 + 46 + drop)} ${L - 50},${f(y0 + 46 + drop)} `
    + `C${L - 26},${f(y0 + 32 + drop * 0.7)} ${L + 10},${y0 + 20} ${L + 48},${y0 + 12}Z`;
  const footBack = `M${L + 52},${y0 - 4} C${L + 34},${y0} ${L + 12},${f(y0 + 8 + drop * 0.7)} ${L - 4},${f(y0 + 20 + drop)} `
    + `Q${L - 8},${f(y0 + 27 + drop)} ${L + 2},${f(y0 + 27 + drop)} `
    + `C${L + 20},${f(y0 + 18 + drop * 0.7)} ${L + 44},${y0 + 10} ${L + 76},${y0 + 4}Z`;
  const back = [footBack, mirror(footBack)];
  const front = [footFront, mirror(footFront)];
  return { plinth, back, front, floorY: y0 + 46 + drop };
}

// ---- View -------------------------------------------------------------------

export interface HarpViewOptions {
  onSelect: (n: number) => void;
  onLever: (n: number) => void;
}

interface StringNodes {
  halo: SVGPathElement;
  main: SVGPathElement;
  ghostA: SVGPathElement;
  ghostB: SVGPathElement;
  eyelet: SVGEllipseElement;
  check: SVGPathElement;
  lever: SVGGElement;
  geo: ReturnType<typeof stringGeometry>;
}

export class HarpView {
  readonly svg: SVGSVGElement;
  private nodes = new Map<number, StringNodes>();
  private stops = new Map<string, SVGStopElement[]>();
  private base!: SVGGElement;
  private shadow!: SVGEllipseElement;
  private tag!: SVGGElement;
  private tagText!: SVGTextElement;
  private selected = 0;
  private vib = { n: 0, amp: 0, phase: 0 };
  private raf = 0;

  constructor(container: HTMLElement, private opts: HarpViewOptions) {
    this.svg = el('svg', {
      viewBox: '0 0 620 1000',
      class: 'harp',
      role: 'img',
      'aria-label': 'Camac Hermine lever harp, 34 strings',
    });
    this.build();
    container.appendChild(this.svg);
    // Tap a string to choose it; drag across the strings like a glissando.
    this.svg.addEventListener('pointerdown', (e) => {
      if (this.handlePointer(e, true)) this.dragging = e.pointerId;
    });
    this.svg.addEventListener('pointermove', (e) => {
      if (e.pointerId === this.dragging) this.handlePointer(e, false);
    });
    const end = (e: PointerEvent) => { if (e.pointerId === this.dragging) this.dragging = -1; };
    this.svg.addEventListener('pointerup', end);
    this.svg.addEventListener('pointercancel', end);
  }

  private dragging = -1;

  private gradient(id: string, x2: number, y2: number, stops: [number, string, number?][], role?: string) {
    const g = el('linearGradient', { id, x1: 0, y1: 0, x2, y2 });
    const list: SVGStopElement[] = [];
    for (const [offset, color, opacity] of stops) {
      list.push(el('stop', { offset, 'stop-color': color, 'stop-opacity': opacity ?? 1 }, g));
    }
    if (role) this.stops.set(role, list);
    return g;
  }

  private build(): void {
    const defs = el('defs', {}, this.svg);
    const wood = FINISHES.cherry;
    defs.append(
      this.gradient('g-pillar', 1, 0, [[0, wood.dark], [0.35, wood.light], [0.6, wood.mid], [1, wood.dark]], 'pillar'),
      this.gradient('g-neck', 0, 1, [[0, wood.light], [0.4, wood.mid], [1, wood.dark]], 'neck'),
      this.gradient('g-side', 1, 0.15, [[0, wood.dark], [0.18, wood.light], [0.55, wood.mid], [1, wood.dark]], 'side'),
      this.gradient('g-base', 0, 1, [[0, wood.light], [0.5, wood.mid], [1, wood.dark]], 'base'),
      this.gradient('g-spruce', 1, 0.2, [[0, '#E9D3A4'], [0.5, '#F6E8C6'], [1, '#E2C893']]),
      this.gradient('g-chrome', 1, 1, [[0, '#FFFFFF'], [0.45, '#B9BDC2'], [1, '#6E7378']]),
    );
    // Wood grain: stretched turbulence multiplied into the finish.
    for (const [id, freq] of [['grain-v', '0.09 0.004'], ['grain-h', '0.006 0.11']] as const) {
      const filter = el('filter', { id, x: 0, y: 0, width: 1, height: 1 }, defs);
      el('feTurbulence', { type: 'fractalNoise', baseFrequency: freq, numOctaves: 3, seed: 7, result: 'noise' }, filter);
      el('feColorMatrix', {
        in: 'noise', type: 'matrix', result: 'streaks',
        values: '0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.6 1.05',
      }, filter);
      el('feComposite', { in: 'streaks', in2: 'SourceGraphic', operator: 'in', result: 'masked' }, filter);
      el('feComponentTransfer', { in: 'masked', result: 'soft' }, filter).appendChild(
        el('feFuncA', { type: 'linear', slope: 0.22 }),
      );
      el('feBlend', { in: 'SourceGraphic', in2: 'soft', mode: 'multiply' }, filter);
    }
    const shadowFilter = el('filter', { id: 'floor-blur', x: -0.2, y: -1, width: 1.4, height: 3 }, defs);
    el('feGaussianBlur', { stdDeviation: 14 }, shadowFilter);
    // Spruce: pale, with fine grain running along the board's axis.
    const sbGrain = el('pattern', { id: 'p-spruce', width: 11, height: 60, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(25.1)' }, defs);
    el('rect', { width: 11, height: 60, fill: '#F1E2BF' }, sbGrain);
    el('path', { d: 'M2,0 V60 M5.5,0 V60 M9.5,0 V60', stroke: '#D9BF8C', 'stroke-width': 0.4, opacity: 0.45 }, sbGrain);

    // Floor shadow, offset toward the light's far side.
    this.shadow = el('ellipse', { cx: 290, cy: BASE_Y + 60, rx: 240, ry: 20, fill: '#2B2620', opacity: 0.28, filter: 'url(#floor-blur)' }, this.svg);

    this.base = el('g', { class: 'base' }, this.svg);
    this.drawBase(false);

    // Soundbox: side wall, then the spruce soundboard face with its centre strip.
    el('path', { d: sidewallPath(), fill: 'url(#g-side)', filter: 'url(#grain-v)', class: 'wood' }, this.svg);
    el('path', { d: soundboardBand(), fill: 'url(#p-spruce)', stroke: '#B48A52', 'stroke-width': 0.8 }, this.svg);
    el('path', {
      d: `M${f(sbRight(SB_TOP_Y))},${SB_TOP_Y} L${f(sbRight(SB_BOT_Y))},${SB_BOT_Y}`,
      stroke: 'url(#g-neck)', 'stroke-width': 5, class: 'wood',
    }, this.svg);
    el('path', {
      d: `M${f(soundboardX(166))},166 L${f(soundboardX(BASE_Y - 6))},${BASE_Y - 6}`,
      stroke: '#B98F55', 'stroke-width': 7, opacity: 0.32, 'stroke-linecap': 'round',
    }, this.svg);

    el('path', { d: pillarPath(), fill: 'url(#g-pillar)', filter: 'url(#grain-v)', class: 'wood' }, this.svg);
    el('path', { d: 'M100,160 C78,300 68,400 68,480 C68,640 104,800 134,900', stroke: '#fff', 'stroke-opacity': 0.22, 'stroke-width': 3, fill: 'none' }, this.svg);

    const strings = el('g', { class: 'strings' }, this.svg);
    const eyelets = el('g', { class: 'eyelets' }, this.svg);

    el('path', { d: neckPath(), fill: 'url(#g-neck)', filter: 'url(#grain-h)', class: 'wood' }, this.svg);
    // Brass-coloured metal band where neck meets soundbox.
    el('path', { d: 'M560,150 L612,146 L612,156 L560,160Z', fill: 'url(#g-chrome)' }, this.svg);

    const hardware = el('g', { class: 'hardware' }, this.svg);
    this.tag = el('g', { class: 'string-tag', 'aria-hidden': 'true' }, this.svg);
    el('rect', { x: -17, y: -13, width: 34, height: 26, rx: 13 }, this.tag);
    el('path', { d: 'M-5,12 L0,18 L5,12Z' }, this.tag);
    this.tagText = el('text', { x: 0, y: 5.5, 'text-anchor': 'middle' }, this.tag);

    for (const s of STRINGS) this.buildString(s, strings, eyelets, hardware);
  }

  private buildString(s: HarpString, strings: SVGGElement, eyelets: SVGGElement, hardware: SVGGElement) {
    const geo = stringGeometry(s.number);
    const wire = s.material === 'wire';
    const width = wire ? 2.3 + (s.number - 27) * 0.12 : 0.85 + ((s.number - 1) / 25) * 1.05;
    const colour = wire ? '#A39886'
      : s.colour === 'red' ? '#C42430' : s.colour === 'dark' ? '#1E2547' : '#E6DDCB';
    const line = `M${f(geo.x)},${f(geo.top)} L${f(geo.x)},${f(geo.bottom)}`;

    const halo = el('path', { d: line, class: 'halo', 'stroke-width': 13 }, strings);
    const ghostA = el('path', { d: line, stroke: colour, 'stroke-width': width, class: 'ghost' }, strings);
    const ghostB = el('path', { d: line, stroke: colour, 'stroke-width': width, class: 'ghost' }, strings);
    const main = el('path', {
      d: line, stroke: colour, 'stroke-width': width, class: `string ${s.colour}`, fill: 'none',
    }, strings);
    if (s.colour === 'natural' && !wire) {
      // Fluorocarbon reads as translucent: a faint shadow line keeps it visible on spruce.
      el('path', { d: `M${f(geo.x + 0.9)},${f(geo.top + 2)} L${f(geo.x + 0.9)},${f(geo.bottom)}`, stroke: '#6E5D44', 'stroke-width': 0.6, opacity: 0.55 }, strings);
    }
    if (wire) {
      el('path', { d: `M${f(geo.x - width * 0.18)},${f(geo.top + 2)} L${f(geo.x - width * 0.18)},${f(geo.bottom)}`, stroke: '#F2ECDF', 'stroke-width': width * 0.35, opacity: 0.85 }, strings);
    }
    if (wire && s.colour !== 'natural') {
      // Bass wires carry their colour as silk at the top.
      el('path', {
        d: `M${f(geo.x)},${f(geo.top + 4)} L${f(geo.x)},${f(geo.top + 26)}`,
        stroke: s.colour === 'red' ? '#C42430' : '#1E2547', 'stroke-width': width + 0.6,
      }, strings);
    }

    const eyelet = el('ellipse', { cx: f(geo.x), cy: f(geo.bottom), rx: 2.8, ry: 1.8, class: 'eyelet' }, eyelets);
    const check = el('path', {
      d: `M${f(geo.x - 3.4)},${f(geo.bottom - 0.2)} l2.4,2.4 l4.6,-5`,
      class: 'check', fill: 'none',
    }, eyelets);

    // Tuning pin high on the neck, bridge pin at the string, lever just above it.
    const pinY = geo.top - neckThickness(geo.x) * 0.66;
    el('circle', { cx: f(geo.x + 2), cy: f(pinY), r: 2.9, fill: '#3A2A1C', opacity: 0.45 }, hardware);
    el('circle', { cx: f(geo.x + 1.6), cy: f(pinY - 0.6), r: 2.5, fill: 'url(#g-chrome)' }, hardware);
    el('circle', { cx: f(geo.x - 1.6), cy: f(geo.top - 1.5), r: 1.5, fill: '#D8D2C4', stroke: '#6C6252', 'stroke-width': 0.4 }, hardware);

    const lever = el('g', {
      class: 'lever', transform: `translate(${f(geo.x + 3.4)},${f(geo.top - 12)}) scale(1.3)`, 'data-string': s.number,
    }, hardware);
    const arm = el('g', { class: 'lever-arm' }, lever);
    el('path', { d: 'M-2,-2.2 L12,-1.4 Q14,0 12,1.4 L-2,2.2Z', fill: 'url(#g-chrome)', stroke: '#4E5358', 'stroke-width': 0.35 }, arm);
    if (s.colour !== 'natural') {
      el('circle', { cx: 11, cy: 0, r: 1.4, fill: s.colour === 'red' ? '#C42430' : '#2B4BB0' }, arm);
    }
    el('circle', { r: 3, fill: 'url(#g-chrome)', stroke: '#4E5358', 'stroke-width': 0.45 }, lever);
    el('circle', { r: 0.9, fill: '#4E5358' }, lever);
    el('circle', { r: 7, fill: 'transparent', class: 'lever-hit' }, lever);

    this.nodes.set(s.number, { halo, main, ghostA, ghostB, eyelet, check, lever, geo });
  }

  private drawBase(highLegs: boolean) {
    this.base.replaceChildren();
    const { plinth, back, front, floorY } = basePaths(highLegs);
    for (const d of back) el('path', { d, fill: 'url(#g-base)', filter: 'url(#grain-h)', class: 'wood', opacity: 0.85 }, this.base);
    for (const d of back) el('path', { d, fill: '#1A0E06', opacity: 0.35 }, this.base);
    el('path', { d: plinth, fill: 'url(#g-base)', filter: 'url(#grain-h)', class: 'wood' }, this.base);
    el('path', { d: `M116,${BASE_Y + 2} L392,${BASE_Y + 2}`, stroke: '#fff', 'stroke-opacity': 0.25, 'stroke-width': 2 }, this.base);
    for (const d of front) el('path', { d, fill: 'url(#g-base)', filter: 'url(#grain-h)', class: 'wood' }, this.base);
    this.shadow.setAttribute('cy', String(floorY + 4));
    this.svg.setAttribute('viewBox', `0 0 620 ${floorY + 30}`);
  }

  setFinish(finish: Finish) {
    const w = FINISHES[finish];
    const apply = (role: string, colors: string[]) =>
      this.stops.get(role)?.forEach((stop, i) => stop.setAttribute('stop-color', colors[i]));
    apply('pillar', [w.dark, w.light, w.mid, w.dark]);
    apply('neck', [w.light, w.mid, w.dark]);
    apply('side', [w.dark, w.light, w.mid, w.dark]);
    apply('base', [w.light, w.mid, w.dark]);
  }

  setLegs(high: boolean) {
    this.drawBase(high);
  }

  setSelected(n: number) {
    if (this.selected) {
      const prev = this.nodes.get(this.selected);
      prev?.halo.classList.remove('on');
      prev?.main.classList.remove('sel');
    }
    this.selected = n;
    const node = this.nodes.get(n);
    if (!node) return;
    node.halo.classList.add('on');
    node.main.classList.add('sel');
    this.svg.classList.add('has-selection');
    const y = node.geo.top - neckThickness(node.geo.x) - 22;
    this.tag.setAttribute('transform', `translate(${f(node.geo.x)},${f(Math.max(16, y))})`);
    this.tagText.textContent = String(n);
  }

  setDone(done: ReadonlySet<number>) {
    for (const [n, node] of this.nodes) {
      node.eyelet.classList.toggle('done', done.has(n));
      node.check.classList.toggle('done', done.has(n));
    }
  }

  setLevers(up: ReadonlySet<number>) {
    for (const [n, node] of this.nodes) node.lever.classList.toggle('up', up.has(n));
  }

  /** Animate a string as if sounding; amp 0–1. */
  vibrate(n: number, amp: number) {
    if (n !== this.vib.n) this.reset(this.vib.n);
    this.vib.n = n;
    this.vib.amp = Math.max(this.vib.amp * 0.6, Math.min(1, amp));
    if (!this.raf) this.raf = requestAnimationFrame(() => this.tick());
  }

  /** Ripple across every string, bass to treble — the harp-complete moment. */
  glissando(onString?: (n: number) => void) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    for (let i = 0; i < STRING_COUNT; i++) {
      const n = STRING_COUNT - i;
      setTimeout(() => { this.vibrate(n, 0.8); onString?.(n); }, i * 55);
    }
  }

  private reset(n: number) {
    const node = this.nodes.get(n);
    if (!node) return;
    const line = `M${f(node.geo.x)},${f(node.geo.top)} L${f(node.geo.x)},${f(node.geo.bottom)}`;
    node.main.setAttribute('d', line);
    node.ghostA.style.opacity = node.ghostB.style.opacity = '0';
  }

  private tick() {
    this.raf = 0;
    const { n } = this.vib;
    const node = this.nodes.get(n);
    if (!node) return;
    this.vib.amp *= 0.93;
    if (this.vib.amp < 0.03 || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      this.vib.amp = 0;
      this.reset(n);
      return;
    }
    const { x, top, bottom } = node.geo;
    const mid = (top + bottom) / 2;
    const max = Math.min(6, 1.2 + (bottom - top) / 140) * this.vib.amp;
    this.vib.phase += 2.3;
    const off = max * Math.sin(this.vib.phase);
    const bow = (dx: number) => `M${f(x)},${f(top)} Q${f(x + dx * 2)},${f(mid)} ${f(x)},${f(bottom)}`;
    node.main.setAttribute('d', bow(off));
    node.ghostA.setAttribute('d', bow(max));
    node.ghostB.setAttribute('d', bow(-max));
    node.ghostA.style.opacity = node.ghostB.style.opacity = String(0.45 * this.vib.amp);
    this.raf = requestAnimationFrame(() => this.tick());
  }

  /** Returns true when the pointer landed on the string field (so a drag can follow). */
  private handlePointer(e: PointerEvent, isDown: boolean): boolean {
    if (isDown) {
      const lever = (e.target as Element).closest('.lever');
      if (lever) {
        this.opts.onLever(Number(lever.getAttribute('data-string')));
        return false;
      }
    }
    const ctm = this.svg.getScreenCTM();
    if (!ctm) return false;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(ctm.inverse());
    const n = Math.round((TREBLE_X - p.x) / STRING_GAP) + 1;
    if (n < 1 || n > STRING_COUNT) return false;
    const geo = stringGeometry(n);
    if (isDown && (p.y < geo.top - 70 || p.y > geo.bottom + 30)) return false;
    if (n !== this.selected || isDown) this.opts.onSelect(n);
    return true;
  }
}
