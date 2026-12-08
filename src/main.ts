import '@fontsource/atkinson-hyperlegible-next/400.css';
import '@fontsource/atkinson-hyperlegible-next/600.css';
import '@fontsource/atkinson-hyperlegible-next/800.css';
import './style.css';

import {
  SOLFEGE, STRINGS, STRING_COUNT, accidental, accidentalSymbol, centsBetween, frequencyOf,
  nearestString, type TuningKey,
} from './harp';
import { FINISHES, HarpView, type Finish } from './harp-view';
import { Microphone, MicrophoneError, playPluck } from './audio';
import { ReadingSmoother, detectPitch, rms } from './pitch';
import { STRINGS_BY_LANG, detectLang, type Lang, type Strings } from './i18n';

// ---- State ------------------------------------------------------------------

interface Settings {
  a4: number;
  key: TuningKey;
  order: 'bassUp' | 'trebleDown';
  tolerance: number;
  autoAdvance: boolean;
  finish: Finish;
  legs: 'low' | 'high';
  lang: Lang;
  names: 'letters' | 'solfege';
  mode: 'guided' | 'auto';
}

interface Saved {
  settings: Settings;
  current: number;
  done: number[];
  levers: number[];
}

const STORE = 'hermine-tuner/v1';
const defaults = (): Settings => {
  const lang = detectLang();
  return {
    a4: 440, key: 'Eb', order: 'bassUp', tolerance: 3, autoAdvance: true, finish: 'cherry',
    legs: 'low', lang, names: lang === 'fr' ? 'solfege' : 'letters', mode: 'guided',
  };
};

function load(): Saved {
  try {
    const raw = JSON.parse(localStorage.getItem(STORE) ?? 'null') as Partial<Saved> | null;
    if (raw) {
      return {
        settings: { ...defaults(), ...raw.settings },
        current: raw.current && raw.current >= 1 && raw.current <= STRING_COUNT ? raw.current : STRING_COUNT,
        done: raw.done ?? [],
        levers: raw.levers ?? [],
      };
    }
  } catch { /* corrupt storage: start fresh */ }
  return { settings: defaults(), current: STRING_COUNT, done: [], levers: [] };
}

const saved = load();
const settings = saved.settings;
let current = saved.current;
const done = new Set(saved.done);
const levers = new Set(saved.levers);
let t: Strings = STRINGS_BY_LANG[settings.lang];

const persist = () => localStorage.setItem(STORE, JSON.stringify({
  settings, current, done: [...done], levers: [...levers],
} satisfies Saved));

// ---- DOM --------------------------------------------------------------------

const $ = <T extends Element = HTMLElement>(sel: string) => document.querySelector(sel) as T;
const ui = {
  stage: $('#stage'),
  progress: $('#progress'),
  stringNo: $('#string-no'),
  swatch: $('#swatch'),
  note: $('#note'),
  meta: $('#meta'),
  meter: $('#meter'),
  zone: $('#meter-zone'),
  scale: $<SVGSVGElement>('#meter-scale'),
  needle: $('#needle'),
  hint: $('#hint'),
  hintIcon: $<SVGUseElement>('#hint-icon'),
  hintWord: $('#hint-word'),
  hintDetail: $('#hint-detail'),
  targetHz: $('#target-hz'),
  heardHz: $('#heard-hz'),
  live: $('#live'),
  listen: $<HTMLButtonElement>('#listen'),
  lower: $<HTMLButtonElement>('#lower'),
  higher: $<HTMLButtonElement>('#higher'),
  reference: $<HTMLButtonElement>('#reference'),
  lever: $<HTMLButtonElement>('#lever'),
  leverLabel: $('#lever-label'),
  settings: $<HTMLDialogElement>('#settings'),
};

const harp = new HarpView(ui.stage, {
  onSelect: (n) => select(n, { pluck: !mic.active }),
  onLever: (n) => toggleLever(n),
});

let audioCtx: AudioContext | null = null;
const ctx = () => (audioCtx ??= new AudioContext({ latencyHint: 'interactive' }));
const mic = new Microphone();
const smoother = new ReadingSmoother(7);

// ---- Rendering --------------------------------------------------------------

const target = (n = current) => frequencyOf(STRINGS[n - 1], settings.key, settings.a4, levers.has(n));

function noteName(n: number) {
  const s = STRINGS[n - 1];
  const acc = accidentalSymbol(accidental(s, settings.key, levers.has(n)));
  const letter = `${s.letter}${acc}`;
  const solf = `${SOLFEGE[s.letter]}${acc}`;
  return settings.names === 'solfege'
    ? { main: solf, alt: letter, octave: s.octave }
    : { main: letter, alt: solf, octave: s.octave };
}

function renderText() {
  document.documentElement.lang = settings.lang;
  document.title = `${t.title}: Camac Hermine`;
  document.querySelectorAll<HTMLElement>('[data-t]').forEach((node) => {
    const v = t[node.dataset.t as keyof Strings];
    if (typeof v === 'string') node.textContent = v;
  });
  document.querySelectorAll<HTMLElement>('[data-t-aria]').forEach((node) => {
    const v = t[node.dataset.tAria as keyof Strings];
    if (typeof v === 'string') node.setAttribute('aria-label', v);
  });
  const keys = $('#keys');
  keys.replaceChildren(...(['Eb', 'Bb', 'F', 'C'] as TuningKey[]).map((k) => {
    const label = document.createElement('label');
    label.innerHTML = `<input type="radio" name="key" value="${k}" /><span></span>`;
    label.querySelector('span')!.textContent = t.keys[k];
    return label;
  }));
  const finishes = $('#finishes');
  finishes.replaceChildren(...(Object.keys(FINISHES) as Finish[]).map((f) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.dataset.finish = f;
    b.style.setProperty('--wood', FINISHES[f].mid);
    b.style.setProperty('--wood-light', FINISHES[f].light);
    b.innerHTML = '<span class="wood-chip" aria-hidden="true"></span><span></span>';
    b.lastElementChild!.textContent = t.finishes[f];
    return b;
  }));
  renderListenButton();
  syncSettingsForm();
}

function renderString() {
  const s = STRINGS[current - 1];
  const name = noteName(current);
  ui.stringNo.textContent = String(current);
  ui.swatch.className = `swatch ${s.material === 'wire' ? 'wire' : s.colour}`;
  ui.note.innerHTML = '';
  const main = document.createElement('span');
  main.textContent = name.main;
  const oct = document.createElement('sub');
  oct.textContent = String(name.octave);
  ui.note.append(main, oct);
  ui.note.classList.toggle('done', done.has(current));
  ui.meta.textContent = `${name.alt}${name.octave} · ${t.octave} ${s.harpOctave} · ${s.material === 'wire' ? t.wire : t.fluoro}`;
  ui.targetHz.textContent = `${target().toFixed(2)} Hz`;
  ui.meter.setAttribute('aria-valuetext', '');
  ui.lever.setAttribute('aria-pressed', String(levers.has(current)));
  ui.leverLabel.textContent = t.lever;
  ui.lever.setAttribute('aria-label', `${t.lever} ${levers.has(current) ? t.leverUp : t.leverDown}`);
  ui.lever.title = t.leverHint;
  ui.lower.disabled = current >= STRING_COUNT;
  ui.higher.disabled = current <= 1;
  harp.setSelected(current);
  ui.progress.textContent = t.progress(done.size);
  document.querySelectorAll<HTMLButtonElement>('.segmented [data-mode]').forEach((b) =>
    b.setAttribute('aria-checked', String(b.dataset.mode === settings.mode)));
}

function drawScale() {
  const svg = ui.scale;
  const { width, height } = svg.getBoundingClientRect();
  if (!width) return;
  const dpr = window.devicePixelRatio || 1;
  // Ticks snapped to device pixels so every hairline renders crisp.
  const snap = (v: number) => (Math.round(v * dpr) + 0.5) / dpr;
  svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
  let d = '';
  for (let c = -50; c <= 50; c += 5) {
    const x = snap(((c + 50) / 100) * width);
    const len = c === 0 ? height : c % 10 === 0 ? height * 0.55 : height * 0.3;
    d += `M${x},${height} V${height - len} `;
  }
  svg.innerHTML = `<path d="${d}" stroke="currentColor" stroke-width="${1 / dpr}" fill="none" />`;
  const tol = settings.tolerance;
  ui.zone.style.left = `${50 - tol}%`;
  ui.zone.style.width = `${tol * 2}%`;
}

type Reading = { state: 'idle' | 'quiet' | 'unstable' | 'wrong'; other?: number }
  | { state: 'reading'; cents: number; freq: number; inTune: boolean; holding: boolean; hold?: number };

let flashMessage = '';
let flashKind: 'ok' | 'error' = 'ok';
let flashUntil = 0;
function flash(message: string, kind: 'ok' | 'error' = 'ok', ms = 2600) {
  flashMessage = message;
  flashKind = kind;
  flashUntil = performance.now() + ms;
  if (!mic.active || kind === 'error') renderReading({ state: 'idle' });
}

let lastAnnounced = '';
function announce(message: string) {
  if (message && message !== lastAnnounced) ui.live.textContent = lastAnnounced = message;
}

const signed = (c: number) => `${c > 0 ? '+' : c < 0 ? '−' : '±'}${Math.abs(c).toFixed(1)} ¢`;

function renderReading(r: Reading) {
  const tol = settings.tolerance;
  ui.meter.classList.remove('flat', 'sharp', 'in-tune', 'live');
  ui.hint.className = 'hint';
  ui.hint.style.setProperty('--hold', r.state === 'reading' && r.holding ? String(r.hold ?? 0) : '0');
  if (r.state !== 'reading') {
    ui.heardHz.textContent = '—';
    ui.needle.style.setProperty('--pos', '0.5');
    ui.meter.setAttribute('aria-valuenow', '0');
    ui.hintWord.textContent = '';
    if (performance.now() < flashUntil) {
      ui.hint.classList.add(flashKind === 'error' ? 'error' : 'ok');
      ui.hintIcon.setAttribute('href', flashKind === 'error' ? '#i-close' : '#i-check');
      ui.hintDetail.textContent = flashMessage;
      announce(flashMessage);
      return;
    }
    ui.hint.classList.add('muted');
    ui.hintIcon.setAttribute('href', '#i-mic');
    ui.hintDetail.textContent = r.state === 'idle' ? (done.size === STRING_COUNT ? t.allDone : t.idle)
      : r.state === 'unstable' ? t.unstable
      : r.state === 'wrong' ? t.wrongString(r.other!)
      : settings.mode === 'auto' ? t.pluckAny : t.pluck(current);
    announce(ui.hintDetail.textContent);
    return;
  }
  const c = Math.max(-50, Math.min(50, r.cents));
  ui.meter.classList.add('live', r.inTune ? 'in-tune' : r.cents < 0 ? 'flat' : 'sharp');
  ui.needle.style.setProperty('--pos', String((c + 50) / 100));
  ui.meter.setAttribute('aria-valuenow', String(Math.round(r.cents)));
  ui.heardHz.textContent = `${r.freq.toFixed(2)} Hz`;
  if (Math.abs(r.cents) <= tol) {
    ui.hint.classList.add('ok');
    ui.hintIcon.setAttribute('href', '#i-check');
    ui.hintWord.textContent = t.inTune;
    ui.hintDetail.textContent = r.holding ? `${signed(r.cents)} · ${t.hold}` : signed(r.cents);
  } else {
    const low = r.cents < 0;
    ui.hint.classList.add(low ? 'low' : 'high');
    ui.hintIcon.setAttribute('href', low ? '#i-up' : '#i-down');
    ui.hintWord.textContent = low ? t.tighten : t.loosen;
    ui.hintDetail.textContent = `${signed(r.cents)} · ${low ? t.tightenHint : t.loosenHint}`;
  }
  announce(ui.hintWord.textContent ?? '');
}

function renderListenButton() {
  const on = mic.active;
  ui.listen.classList.toggle('on', on);
  ui.listen.querySelector('use')!.setAttribute('href', on ? '#i-stop' : '#i-mic');
  ui.listen.querySelector('span')!.textContent = on ? t.stop : t.listen;
  ui.listen.setAttribute('aria-pressed', String(on));
}

// ---- Actions ----------------------------------------------------------------

const HOLD_MS = 900;
let holdStart = 0;
let ignoreUntil = 0;
const justTuned = { n: 0, until: 0 };

function select(n: number, { pluck = false } = {}) {
  if (n < 1 || n > STRING_COUNT) return;
  if (n !== current) {
    current = n;
    smoother.reset();
    holdStart = 0;
    persist();
    renderString();
    renderReading({ state: mic.active ? 'quiet' : 'idle' });
  }
  if (pluck) playPluck(ctx(), target(n), 0.22);
}

function toggleLever(n: number) {
  if (levers.has(n)) levers.delete(n); else levers.add(n);
  done.delete(n);
  harp.setLevers(levers);
  harp.setDone(done);
  if (n !== current) select(n);
  smoother.reset();
  persist();
  renderString();
}

function orderedStrings(): number[] {
  const asc = Array.from({ length: STRING_COUNT }, (_, i) => i + 1);
  return settings.order === 'bassUp' ? asc.reverse() : asc;
}

function nextPending(): number | null {
  const order = orderedStrings();
  const start = order.indexOf(current);
  for (let i = 1; i <= order.length; i++) {
    const n = order[(start + i) % order.length];
    if (!done.has(n)) return n;
  }
  return null;
}

function markDone(n: number) {
  done.add(n);
  justTuned.n = n;
  justTuned.until = performance.now() + 4000;
  harp.setDone(done);
  persist();
  renderString();
  flash(t.done(n));
  ui.note.classList.remove('celebrate');
  void ui.note.offsetWidth;
  ui.note.classList.add('celebrate');
  navigator.vibrate?.(40);
  if (done.size === STRING_COUNT) {
    if (mic.active) stopListening();
    flash(t.allDone, 'ok', 8000);
    harp.glissando((s) => playPluck(ctx(), target(s), 0.06));
    return;
  }
  if (settings.mode === 'guided' && settings.autoAdvance) {
    const next = nextPending();
    ignoreUntil = performance.now() + 900;
    setTimeout(() => { if (next) select(next); }, 650);
  }
}

// ---- Listening loop -------------------------------------------------------------

let loop = 0;
let lastSound = 0;
let wakeLock: { release(): Promise<void> } | null = null;

async function startListening() {
  try {
    await mic.start(ctx());
  } catch (e) {
    const kind = e instanceof MicrophoneError ? e.kind : 'unknown';
    flash(t.errors[kind], 'error', 60000);
    return;
  }
  flashUntil = 0;
  try {
    wakeLock = await (navigator as Navigator & { wakeLock?: { request(t: 'screen'): Promise<{ release(): Promise<void> }> } })
      .wakeLock?.request('screen') ?? null;
  } catch { /* wake lock is optional */ }
  smoother.reset();
  renderListenButton();
  renderReading({ state: 'quiet' });
  loop = requestAnimationFrame(analyse);
}

function stopListening() {
  cancelAnimationFrame(loop);
  mic.stop();
  void wakeLock?.release().catch(() => {});
  wakeLock = null;
  renderListenButton();
  renderReading({ state: 'idle' });
}

function analyse(now: number) {
  loop = requestAnimationFrame(analyse);
  const buf = mic.read();
  if (!buf) return;
  const level = rms(buf);
  if (level < 0.0035) {
    if (now - lastSound > 400) {
      smoother.reset();
      holdStart = 0;
      renderReading({ state: 'quiet' });
    }
    return;
  }
  lastSound = now;
  if (now < ignoreUntil) return;

  const guided = settings.mode === 'guided';
  const goal = target();
  const res = detectPitch(buf, mic.sampleRate, guided
    ? { minFreq: goal / 1.45, maxFreq: goal * 1.45 }
    : { minFreq: 58, maxFreq: 1950 });
  if (!res || res.clarity < 0.75) {
    if (smoother.count === 0) renderReading({ state: 'unstable' });
    return;
  }

  let cents: number;
  if (guided) {
    cents = centsBetween(res.freq, goal);
    if (Math.abs(cents) > 60) {
      const near = nearestString(res.freq, settings.key, settings.a4, levers);
      const other = near.string.number !== current && Math.abs(near.cents) < 30;
      // The string just tuned keeps ringing after the guide moves on: ignore it.
      if (other && near.string.number === justTuned.n && now < justTuned.until) {
        renderReading({ state: 'quiet' });
        return;
      }
      if (other && Math.abs(cents) > 150) {
        smoother.reset();
        renderReading({ state: 'wrong', other: near.string.number });
        return;
      }
    }
  } else {
    const near = nearestString(res.freq, settings.key, settings.a4, levers);
    if (near.string.number !== current) select(near.string.number);
    cents = near.cents;
  }

  harp.vibrate(current, Math.min(1, level * 14));
  smoother.push(cents);
  if (smoother.count < 3) {
    renderReading({ state: 'unstable' });
    return;
  }
  const median = smoother.median;
  const steady = smoother.spread <= Math.max(5, settings.tolerance * 2.5);
  const inTune = steady && Math.abs(median) <= settings.tolerance;
  if (inTune) holdStart ||= now; else holdStart = 0;
  const holding = inTune && !done.has(current);
  renderReading({
    state: 'reading', cents: median, freq: goal * 2 ** (median / 1200), inTune, holding,
    hold: holdStart ? Math.min(1, (now - holdStart) / HOLD_MS) : 0,
  });
  if (holding && now - holdStart > HOLD_MS) {
    holdStart = 0;
    markDone(current);
  }
}

// ---- Settings ---------------------------------------------------------------------

function syncSettingsForm() {
  const form = $<HTMLFormElement>('#settings-form');
  (form.elements.namedItem('a4') as HTMLInputElement).value = String(settings.a4);
  form.querySelectorAll<HTMLInputElement>('input[name="key"]').forEach((i) => { i.checked = i.value === settings.key; });
  form.querySelectorAll<HTMLInputElement>('input[name="order"]').forEach((i) => { i.checked = i.value === settings.order; });
  (form.elements.namedItem('autoAdvance') as HTMLInputElement).checked = settings.autoAdvance;
  const press = (attr: string, value: string) => form.querySelectorAll<HTMLButtonElement>(`[data-${attr}]`)
    .forEach((b) => b.setAttribute('aria-pressed', String(b.dataset[attr] === value)));
  press('a4', String(settings.a4));
  press('tol', String(settings.tolerance));
  press('finish', settings.finish);
  press('legs', settings.legs);
  press('lang', settings.lang);
  press('names', settings.names);
}

function applySettings({ retune = false } = {}) {
  t = STRINGS_BY_LANG[settings.lang];
  harp.setFinish(settings.finish);
  harp.setLegs(settings.legs === 'high');
  if (retune) {
    done.clear();
    harp.setDone(done);
    smoother.reset();
  }
  persist();
  renderText();
  renderString();
  drawScale();
  if (!mic.active) renderReading({ state: 'idle' });
}

function wireSettings() {
  const form = $<HTMLFormElement>('#settings-form');
  form.addEventListener('click', (e) => {
    const b = (e.target as Element).closest<HTMLButtonElement>('button[type="button"]');
    if (!b) return;
    const d = b.dataset;
    if (d.a4) { settings.a4 = Number(d.a4); applySettings({ retune: true }); }
    else if (d.tol) { settings.tolerance = Number(d.tol); applySettings(); }
    else if (d.finish) { settings.finish = d.finish as Finish; applySettings(); }
    else if (d.legs) { settings.legs = d.legs as Settings['legs']; applySettings(); }
    else if (d.lang) { settings.lang = d.lang as Lang; applySettings(); }
    else if (d.names) { settings.names = d.names as Settings['names']; applySettings(); }
    else if (b.id === 'reset') {
      done.clear();
      levers.clear();
      harp.setDone(done);
      harp.setLevers(levers);
      current = orderedStrings()[0];
      applySettings();
      ui.settings.close();
    }
  });
  form.addEventListener('change', (e) => {
    const input = e.target as HTMLInputElement;
    if (input.name === 'a4') {
      const v = Math.round(Number(input.value));
      if (v >= 415 && v <= 466) { settings.a4 = v; applySettings({ retune: true }); }
      else input.value = String(settings.a4);
    } else if (input.name === 'key') { settings.key = input.value as TuningKey; applySettings({ retune: true }); }
    else if (input.name === 'order') { settings.order = input.value as Settings['order']; applySettings(); }
    else if (input.name === 'autoAdvance') { settings.autoAdvance = input.checked; applySettings(); }
  });
  $('#open-settings').addEventListener('click', () => ui.settings.showModal());
  ui.settings.addEventListener('click', (e) => { if (e.target === ui.settings) ui.settings.close(); });
}

// ---- Wiring ------------------------------------------------------------------------

ui.listen.addEventListener('click', () => (mic.active ? stopListening() : void startListening()));
ui.lower.addEventListener('click', () => select(current + 1));
ui.higher.addEventListener('click', () => select(current - 1));
ui.reference.addEventListener('click', () => playPluck(ctx(), target()));
ui.lever.addEventListener('click', () => toggleLever(current));
document.querySelectorAll<HTMLButtonElement>('.segmented [data-mode]').forEach((b) =>
  b.addEventListener('click', () => {
    settings.mode = b.dataset.mode as Settings['mode'];
    smoother.reset();
    persist();
    renderString();
  }));
document.addEventListener('keydown', (e) => {
  if (ui.settings.open || (e.target as Element).closest('input, select, textarea')) return;
  if (e.key === 'ArrowLeft') { select(current + 1); e.preventDefault(); }
  else if (e.key === 'ArrowRight') { select(current - 1); e.preventDefault(); }
  else if (e.key === ' ' && e.target === document.body) { playPluck(ctx(), target()); e.preventDefault(); }
});
new ResizeObserver(drawScale).observe(ui.scale);

wireSettings();
harp.setLevers(levers);
harp.setDone(done);
applySettings();

if (import.meta.env.DEV) {
  Object.assign(window, { __hermine: { renderReading, select, markDone, harp, flash } });
}

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  import('virtual:pwa-register').then(({ registerSW }) => registerSW({ immediate: true })).catch(() => {});
}
