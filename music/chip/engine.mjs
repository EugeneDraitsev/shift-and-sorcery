// Multi-chip & Atmospheric Synth DSP engine + step tracker for SHIFT & SORCERY.
// Pure zero-dependency ES module: runs in Node.js (to render music/audio/*.ogg)
// and in browsers (Web Audio preview).
//
// Core sonic DNA matches 00-menu.ogg (clean pulse leads, 12.5% starry arps,
// resonant filtered pulse bass, pure triangle hooks, fast square buzz-stabs,
// tight triangle-kick & white-noise drums) expanded with Lustre-inspired cold
// atmospheric tremolo synth walls and airy stereo shimmer reverb.

const TWO_PI = Math.PI * 2;

// --- Pitch & chord helpers ---

const NOTE_BASE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

export function noteToMidi(str) {
  const m = /^([A-Ga-g])([#b]?)(-?\d)$/.exec(str.trim());
  if (!m) throw new Error(`Invalid note: "${str}"`);
  let n = NOTE_BASE[m[1].toUpperCase()];
  if (m[2] === '#') n += 1;
  else if (m[2] === 'b') n -= 1;
  return (parseInt(m[3], 10) + 1) * 12 + n;
}

export function midiToFreq(midi) {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

const CHORD_INTERVALS = {
  '': [0, 4, 7],
  m: [0, 3, 7],
  '7': [0, 4, 7, 10],
  m7: [0, 3, 7, 10],
  maj7: [0, 4, 7, 11],
  dim: [0, 3, 6],
  dim7: [0, 3, 6, 9],
  aug: [0, 4, 8],
  sus2: [0, 2, 7],
  sus4: [0, 5, 7],
  '5': [0, 7, 12],
  add9: [0, 4, 7, 14],
  madd9: [0, 3, 7, 14],
};

export function chordToMidis(symbol, baseOctave = 4) {
  const [main] = symbol.split('/');
  const m = /^([A-G])([#b]?)(m7|maj7|madd9|add9|dim7|dim|aug|sus2|sus4|m|7|5|)$/.exec(main.trim());
  if (!m) throw new Error(`Invalid chord: "${symbol}"`);
  const root = NOTE_BASE[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0);
  const intervals = CHORD_INTERVALS[m[3]];
  const base = (baseOctave + 1) * 12 + root;
  return intervals.map(iv => base + iv);
}

// --- Pattern parsers ---

export function parseMelodyBars(bars, stepsPerBar = 16) {
  const flat = [];
  for (let b = 0; b < bars.length; b++) {
    const raw = bars[b];
    if (!raw || raw.trim() === '' || raw.trim() === '.') {
      for (let s = 0; s < stepsPerBar; s++) flat.push('.');
      continue;
    }
    const tokens = raw.replace(/\|/g, ' ').trim().split(/\s+/).filter(Boolean);
    if (tokens.length !== stepsPerBar) {
      throw new Error(`Bar ${b + 1} has ${tokens.length} tokens (expected ${stepsPerBar}): "${raw}"`);
    }
    for (const tok of tokens) flat.push(tok);
  }

  const events = [];
  let active = null;

  function pushToken(tok, stepPos, stepLen) {
    if (tok === '-') {
      if (active) active.durSteps += stepLen;
      return;
    }
    if (tok === '.' || tok === '~') {
      active = null;
      return;
    }
    if (tok.includes('+')) {
      const subs = tok.split('+');
      const subLen = stepLen / subs.length;
      for (let i = 0; i < subs.length; i++) {
        pushToken(subs[i], stepPos + i * subLen, subLen);
      }
      return;
    }
    let vel = 1.0;
    let gate = 0.94;
    let t = tok;
    while (/[!_*]$/.test(t)) {
      const ch = t[t.length - 1];
      t = t.slice(0, -1);
      if (ch === '!') vel = 1.16;
      else if (ch === '_') vel = 0.65;
      else if (ch === '*') gate = 0.48;
    }
    let slideFrom = null;
    if (t.includes('>')) {
      const [fromStr, toStr] = t.split('>');
      slideFrom = noteToMidi(fromStr);
      t = toStr;
    }
    const midi = noteToMidi(t);
    const ev = { step: stepPos, durSteps: stepLen, midi, vel, gate, slideFrom };
    events.push(ev);
    active = ev;
  }

  for (let i = 0; i < flat.length; i++) {
    pushToken(flat[i], i, 1);
  }
  return events;
}

export function parseChordBars(bars, baseOctave = 4, stepsPerBar = 16) {
  const flat = [];
  for (let b = 0; b < bars.length; b++) {
    const raw = bars[b];
    if (!raw || raw.trim() === '' || raw.trim() === '.') {
      for (let s = 0; s < stepsPerBar; s++) flat.push('.');
      continue;
    }
    const tokens = raw.replace(/\|/g, ' ').trim().split(/\s+/).filter(Boolean);
    if (tokens.length !== stepsPerBar) {
      throw new Error(`Chord bar ${b + 1} has ${tokens.length} tokens (expected ${stepsPerBar}): "${raw}"`);
    }
    for (const tok of tokens) flat.push(tok);
  }
  const events = [];
  let active = null;
  for (let i = 0; i < flat.length; i++) {
    const tok = flat[i];
    if (tok === '-') {
      if (active) active.durSteps += 1;
      continue;
    }
    if (tok === '.' || tok === '~') {
      active = null;
      continue;
    }
    let vel = 1.0;
    let gate = 0.95;
    let t = tok;
    while (/[!_*]$/.test(t)) {
      const ch = t[t.length - 1];
      t = t.slice(0, -1);
      if (ch === '!') vel = 1.15;
      else if (ch === '_') vel = 0.65;
      else if (ch === '*') gate = 0.48;
    }
    let oct = baseOctave;
    if (t.includes('@')) {
      const [sym, o] = t.split('@');
      t = sym;
      oct = parseInt(o, 10);
    }
    const midis = chordToMidis(t, oct);
    const ev = { step: i, durSteps: 1, midis, vel, gate };
    events.push(ev);
    active = ev;
  }
  return events;
}

export function parseDrumBars(lanes, stepsPerBar = 16) {
  const hits = [];
  for (const bars of lanes) {
    for (let b = 0; b < bars.length; b++) {
      const raw = bars[b];
      if (!raw || raw.trim() === '' || raw.trim() === '.') continue;
      const tokens = raw.replace(/\|/g, ' ').trim().split(/\s+/).filter(Boolean);
      if (tokens.length !== stepsPerBar) {
        throw new Error(`Drum bar ${b + 1} has ${tokens.length} tokens (expected ${stepsPerBar}): "${raw}"`);
      }
      for (let s = 0; s < stepsPerBar; s++) {
        const tok = tokens[s];
        if (tok === '.' || tok === '~' || tok === '-') continue;
        const subs = tok.split('+');
        for (let k = 0; k < subs.length; k++) {
          let code = subs[k];
          if (code === '.' || code === '~') continue;
          let vel = 1.0;
          if (code.endsWith('!')) { vel = 1.2; code = code.slice(0, -1); }
          else if (code.endsWith('_')) { vel = 0.55; code = code.slice(0, -1); }
          hits.push({ step: b * stepsPerBar + s + k / subs.length, code, vel });
        }
      }
    }
  }
  return hits;
}

// --- Core DSP primitives ---

function polyBlep(t, dt) {
  if (t < dt) {
    const x = t / dt;
    return x + x - x * x - 1;
  }
  if (t > 1 - dt) {
    const x = (t - 1) / dt;
    return x * x + x + x + 1;
  }
  return 0;
}

// Cytomic State-Variable Filter (cached coefficients, stable under per-sample modulation)
class SVF {
  constructor() {
    this.ic1eq = 0;
    this.ic2eq = 0;
    this._fc = -1;
    this._q = -1;
    this._k = 1;
    this._a1 = 0;
    this._a2 = 0;
    this._a3 = 0;
  }
  reset() {
    this.ic1eq = 0;
    this.ic2eq = 0;
  }
  process(x, cutoff, q, sr, mode = 'lp') {
    const fc = cutoff < 20 ? 20 : cutoff > sr * 0.44 ? sr * 0.44 : cutoff;
    const qq = q < 0.5 ? 0.5 : q;
    if (fc !== this._fc || qq !== this._q) {
      this._fc = fc;
      this._q = qq;
      const g = Math.tan(Math.PI * fc / sr);
      this._k = 1 / qq;
      this._a1 = 1 / (1 + g * (g + this._k));
      this._a2 = g * this._a1;
      this._a3 = g * this._a2;
    }
    const v3 = x - this.ic2eq;
    const v1 = this._a1 * this.ic1eq + this._a2 * v3;
    const v2 = this.ic2eq + this._a2 * this.ic1eq + this._a3 * v3;
    this.ic1eq = 2 * v1 - this.ic1eq;
    this.ic2eq = 2 * v2 - this.ic2eq;
    if (mode === 'lp') return v2;
    if (mode === 'bp') return v1;
    return x - this._k * v1 - v2;
  }
}

// Deterministic PRNG for clean white noise (00-menu.ogg style crisp drums)
class WhiteNoise {
  constructor(seed = 0x9e3779b9) {
    this.s = seed >>> 0 || 1;
  }
  next() {
    let x = this.s;
    x ^= x << 13;
    x ^= x >>> 17;
    x ^= x << 5;
    this.s = x >>> 0;
    return (this.s / 0x7fffffff) - 1;
  }
}

// --- Melodic Channel Synthesizer ---

function renderMelodicChannel(events, totalSamples, stepSec, sr, ch) {
  const buf = new Float32Array(totalSamples);
  const hp = ch.hpf ? new SVF() : null;
  const lp = (ch.lpf || ch.lpEnv) ? new SVF() : null;

  const attack = ch.attack ?? 0.005;
  const decay = ch.decay ?? 0.12;
  const sustain = ch.sustain ?? 0.75;
  const release = ch.release ?? 0.06;
  const vibRate = ch.vibRate ?? 5.5;
  const vibDepth = ch.vibDepth ?? 0.0;
  const vibDelay = ch.vibDelay ?? 0.14;
  const slideTime = ch.slideTime ?? 0.05;
  const detuneRatio = Math.pow(2, (ch.detune ?? 0) / 1200);
  const pwDefault = ch.pw ?? 0.25;
  const pwByBar = ch.pwByBar || null; // optional function(barIndex) -> pw (matches 00-menu's .25 -> .5!)
  const lpfBase = ch.lpf ?? 14000;
  const lpEnv = ch.lpEnv ?? 0;
  const lpDecay = ch.lpDecay ?? 0.14;
  const lpQ = ch.lpQ ?? 1.0;

  const invDecay = -1 / Math.max(0.005, decay);
  const invRel = -1 / Math.max(0.004, release * 0.38);

  for (const ev of events) {
    const startIdx = Math.floor(ev.step * stepSec * sr);
    const gateDur = Math.max(0.025, ev.durSteps * stepSec * (ch.gateScale ?? 1.0) * ev.gate);
    const totalDur = gateDur + release;
    const endIdx = Math.min(totalSamples, startIdx + Math.ceil(totalDur * sr));
    if (startIdx >= totalSamples || endIdx <= startIdx) continue;

    let phase = 0;
    let phase2 = 0;
    const barIdx = Math.floor(ev.step / 16);
    const pwNote = pwByBar ? pwByBar(barIdx) : pwDefault;
    const targetMidi = ev.midi + (ch.transpose ?? 0);
    const startMidi = ev.slideFrom !== null ? (ev.slideFrom + (ch.transpose ?? 0)) : targetMidi;
    const baseFreq = midiToFreq(targetMidi) * detuneRatio;
    const hasSlide = startMidi !== targetMidi;
    const gateLevel = gateDur < attack
      ? gateDur / Math.max(0.0005, attack)
      : sustain + (1 - sustain) * Math.exp((gateDur - attack) * invDecay);

    for (let i = startIdx; i < endIdx; i++) {
      const age = (i - startIdx) / sr;
      let env;
      if (age < gateDur) {
        env = age < attack ? (age / Math.max(0.0005, attack)) : (sustain + (1 - sustain) * Math.exp((age - attack) * invDecay));
      } else {
        env = gateLevel * Math.exp((age - gateDur) * invRel);
      }
      if (env < 0.0002 && age > gateDur) break;

      let freq = baseFreq;
      let pitchMod = 0;
      if (hasSlide && age < slideTime) {
        const u = age / slideTime;
        pitchMod += (startMidi - targetMidi) * (1 - u) * (1 - u);
      }
      if (vibDepth > 0 && age > vibDelay) {
        const vRamp = Math.min(1, (age - vibDelay) / 0.14);
        pitchMod += Math.sin(TWO_PI * vibRate * (age - vibDelay)) * vibDepth * vRamp;
      }
      if (pitchMod !== 0) freq = baseFreq * Math.pow(2, pitchMod / 12);

      const dt = freq / sr;
      phase += dt;
      if (phase >= 1) phase -= Math.floor(phase);

      let sample = 0;
      if (ch.type === 'pulse') {
        // Clean 00-menu.ogg DC-free band-limited pulse wave
        let v = (phase < pwNote ? 1 : -1) + polyBlep(phase, dt);
        let p2 = phase - pwNote; if (p2 < 0) p2 += 1;
        sample = v - polyBlep(p2, dt) - (2 * pwNote - 1);
      } else if (ch.type === 'menuBass') {
        // Exact 00-menu.ogg resonant pulse bass (pw 0.4 + warm sub support + snappy SVF filter env)
        const pw = pwNote ?? 0.4;
        let v = (phase < pw ? 1 : -1) + polyBlep(phase, dt);
        let p2 = phase - pw; if (p2 < 0) p2 += 1;
        v -= polyBlep(p2, dt) + (2 * pw - 1);
        sample = v * 0.86 + Math.sin(TWO_PI * phase) * 0.24;
      } else if (ch.type === 'smoothTri') {
        // Clean pure triangle wave (00-menu.ogg `box` hook!)
        sample = phase < 0.5 ? (4 * phase - 1) : (3 - 4 * phase);
      } else if (ch.type === 'starBell') {
        // Lustre-inspired cold starry synth bell: pure triangle + crystalline octave sine + faint shimmer
        const tri = phase < 0.5 ? (4 * phase - 1) : (3 - 4 * phase);
        phase2 += dt * 2.0015; if (phase2 >= 1) phase2 -= Math.floor(phase2);
        const oct = Math.sin(TWO_PI * phase2) * (0.28 + 0.35 * Math.exp(-age / 0.18));
        const fifth = Math.sin(TWO_PI * phase * 3) * 0.10 * Math.exp(-age / 0.10);
        sample = tri * 0.72 + oct + fifth;
      } else if (ch.type === 'vrc6saw') {
        const clean = 2 * phase - 1 - polyBlep(phase, dt);
        sample = clean * 0.75 + (Math.round(clean * 16) / 16) * 0.25;
      }

      if (lp && lpEnv > 0) {
        const fc = lpfBase + lpEnv * Math.exp(-age / Math.max(0.008, lpDecay));
        sample = lp.process(sample, fc, lpQ, sr, 'lp');
      }

      buf[i] += sample * env * ev.vel;
    }
    if (lp && lpEnv > 0) lp.reset();
  }

  if (hp || (lp && !lpEnv)) {
    if (lp) lp.reset();
    for (let i = 0; i < totalSamples; i++) {
      let x = buf[i];
      if (hp) x = hp.process(x, ch.hpf, 0.707, sr, 'hp');
      if (lp && !lpEnv) x = lp.process(x, lpfBase, lpQ, sr, 'lp');
      buf[i] = x;
    }
  }
  return buf;
}

// --- Chord Channel Synthesizer (returns stereo { L, R } for wide Lustre tremolo wall or centered chip stabs!) ---

function renderChordChannel(events, totalSamples, stepSec, sr, ch) {
  const L = new Float32Array(totalSamples);
  const R = new Float32Array(totalSamples);
  const hpL = ch.hpf ? new SVF() : null, hpR = ch.hpf ? new SVF() : null;
  const lpL = ch.lpf ? new SVF() : null, lpR = ch.lpf ? new SVF() : null;
  const attack = ch.attack ?? 0.005;
  const decay = ch.decay ?? 0.20;
  const sustain = ch.sustain ?? 0.80;
  const release = ch.release ?? 0.08;
  const mode = ch.mode ?? 'buzzStab';

  const invDec = -1 / Math.max(0.008, decay);
  const invRel = -1 / Math.max(0.008, release * 0.42);

  for (const ev of events) {
    const startIdx = Math.floor(ev.step * stepSec * sr);
    const gateDur = Math.max(0.03, ev.durSteps * stepSec * ev.gate);
    const totalDur = gateDur + release;
    const endIdx = Math.min(totalSamples, startIdx + Math.ceil(totalDur * sr));
    if (startIdx >= totalSamples || endIdx <= startIdx) continue;

    const midis = ev.midis.map(m => m + (ch.transpose ?? 0));
    const gateLevel = gateDur < attack
      ? gateDur / Math.max(0.001, attack)
      : sustain + (1 - sustain) * Math.exp((gateDur - attack) * invDec);

    if (mode === 'buzzStab') {
      // Exact 00-menu.ogg buzzing fast square-wave chord stabs (38-48 Hz arpeggio buzz!)
      const arpRate = ch.arpRate ?? 42;
      const pw = ch.pw ?? 0.5;
      let phase = 0;
      for (let i = startIdx; i < endIdx; i++) {
        const age = (i - startIdx) / sr;
        const env = age < gateDur
          ? (age < attack ? age / attack : sustain + (1 - sustain) * Math.exp((age - attack) * invDec))
          : gateLevel * Math.exp((age - gateDur) * invRel);
        const dt = midiToFreq(midis[Math.floor(age * arpRate) % midis.length]) / sr;
        phase += dt; if (phase >= 1) phase -= Math.floor(phase);
        let v = (phase < pw ? 1 : -1) + polyBlep(phase, dt);
        let p2 = phase - pw; if (p2 < 0) p2 += 1;
        const s = (v - polyBlep(p2, dt) - (2 * pw - 1)) * env * ev.vel;
        L[i] += s; R[i] += s;
      }
    } else if (mode === 'tremWall') {
      // LUSTRE signature cold atmospheric black-metal / shoegaze tremolo wall!
      // Wide stereo detuned band-limited saws + subtle hypnotic 16th-note tremolo shimmer + gentle overdrive warmth
      const freqs = midis.map(midiToFreq);
      const scale = 1 / Math.sqrt(freqs.length);
      const phL1 = freqs.map((_, k) => (k * 0.17) % 1);
      const phL2 = freqs.map((_, k) => (k * 0.43) % 1);
      const phR1 = freqs.map((_, k) => (k * 0.31) % 1);
      const phR2 = freqs.map((_, k) => (k * 0.67) % 1);
      const tremHz = ch.tremHz ?? (1 / stepSec); // synced to 16th-note tremolo picking!
      const tremDepth = ch.tremDepth ?? 0.22;
      const grit = ch.grit ?? 1.5;

      for (let i = startIdx; i < endIdx; i++) {
        const age = (i - startIdx) / sr;
        const env = age < gateDur
          ? (age < attack ? age / attack : sustain + (1 - sustain) * Math.exp((age - attack) * invDec))
          : gateLevel * Math.exp((age - gateDur) * invRel);
        if (env < 0.00025 && age > gateDur) break;

        // Subtle atmospheric tremolo-picking shimmer
        const tMod = 1 - tremDepth * (0.5 - 0.5 * Math.cos(TWO_PI * tremHz * (i / sr)));
        let sumL = 0, sumR = 0;
        for (let k = 0; k < freqs.length; k++) {
          const dt = freqs[k] / sr;
          const dtL1 = dt * 0.9962, dtL2 = dt * 1.0041;
          const dtR1 = dt * 0.9945, dtR2 = dt * 1.0058;
          phL1[k] += dtL1; if (phL1[k] >= 1) phL1[k] -= 1;
          phL2[k] += dtL2; if (phL2[k] >= 1) phL2[k] -= 1;
          phR1[k] += dtR1; if (phR1[k] >= 1) phR1[k] -= 1;
          phR2[k] += dtR2; if (phR2[k] >= 1) phR2[k] -= 1;
          sumL += (2 * phL1[k] - 1 - polyBlep(phL1[k], dtL1)) + (2 * phL2[k] - 1 - polyBlep(phL2[k], dtL2));
          sumR += (2 * phR1[k] - 1 - polyBlep(phR1[k], dtR1)) + (2 * phR2[k] - 1 - polyBlep(phR2[k], dtR2));
        }
        const sL = Math.tanh(sumL * 0.42 * scale * grit) / Math.tanh(grit);
        const sR = Math.tanh(sumR * 0.42 * scale * grit) / Math.tanh(grit);
        L[i] += sL * env * tMod * ev.vel;
        R[i] += sR * env * tMod * ev.vel;
      }
    } else if (mode === 'cathedralOrgan') {
      // Multi-rank pipe organ with dedicated half-frequency sub-octave phase accumulator
      const freqs = midis.map(midiToFreq);
      const scale = 1 / Math.sqrt(freqs.length);
      const phSub = freqs.map((_, k) => (k * 0.13) % 1);
      const phA = freqs.map((_, k) => (k * 0.29) % 1);
      const phB = freqs.map((_, k) => (k * 0.53) % 1);
      for (let i = startIdx; i < endIdx; i++) {
        const age = (i - startIdx) / sr;
        const env = age < gateDur
          ? (age < attack ? age / attack : sustain + (1 - sustain) * Math.exp((age - attack) * invDec))
          : gateLevel * Math.exp((age - gateDur) * invRel);
        if (env < 0.0003 && age > gateDur) break;
        let sum = 0;
        for (let k = 0; k < freqs.length; k++) {
          const dtA = freqs[k] / sr;
          const dtB = dtA * 1.0032;
          phSub[k] += dtA * 0.5; if (phSub[k] >= 1) phSub[k] -= 1;
          phA[k] += dtA; if (phA[k] >= 1) phA[k] -= 1;
          phB[k] += dtB; if (phB[k] >= 1) phB[k] -= 1;
          const p = phA[k] * TWO_PI, q = phB[k] * TWO_PI;
          sum += Math.sin(phSub[k] * TWO_PI) * 0.28 + Math.sin(p) * 0.52 + Math.sin(q * 2) * 0.34 + Math.sin(p * 3) * 0.18;
        }
        const s = Math.tanh(sum * scale * 0.95) * env * ev.vel;
        L[i] += s; R[i] += s;
      }
    }
  }

  if (hpL || lpL) {
    const q = ch.lpQ ?? 0.8;
    for (let i = 0; i < totalSamples; i++) {
      let l = L[i], r = R[i];
      if (hpL) { l = hpL.process(l, ch.hpf, 0.707, sr, 'hp'); r = hpR.process(r, ch.hpf, 0.707, sr, 'hp'); }
      if (lpL) { l = lpL.process(l, ch.lpf, q, sr, 'lp'); r = lpR.process(r, ch.lpf, q, sr, 'lp'); }
      L[i] = l; R[i] = r;
    }
  }
  return { L, R };
}

// --- Clean 00-menu.ogg Style Tight Chiptune Drums (with atmospheric ride/crash & subtle double-kick) ---

function renderDrums(hits, totalSamples, stepSec, sr, opts = {}) {
  const L = new Float32Array(totalSamples);
  const R = new Float32Array(totalSamples);
  const revSendL = new Float32Array(totalSamples);
  const revSendR = new Float32Array(totalSamples);
  const kickTimes = [];
  const kickBaseHz = opts.kickHz ?? 55; // a1 = 55 Hz just like 00-menu.js!

  for (const hit of hits) {
    const startIdx = Math.floor(hit.step * stepSec * sr);
    if (startIdx >= totalSamples) continue;
    const code = hit.code;
    const vel = hit.vel;

    if (code === 'K' || code === 'H') {
      // Exact 00-menu.js clean punchy falling triangle kick (2.5 octaves down to kickBaseHz!)
      kickTimes.push(startIdx);
      const heavy = code === 'H';
      const dur = heavy ? 0.23 : 0.19;
      const endIdx = Math.min(totalSamples, startIdx + Math.ceil(dur * sr));
      const fEnd = heavy ? (kickBaseHz * 0.92) : kickBaseHz;
      const fStart = fEnd * Math.pow(2, 2.45); // ~2.5 octaves drop (penv ~30)
      const pDecay = heavy ? 0.055 : 0.048;
      let phase = 0;
      const amp = (heavy ? 1.10 : 0.96) * vel;

      for (let i = startIdx; i < endIdx; i++) {
        const age = (i - startIdx) / sr;
        const freq = fEnd + (fStart - fEnd) * Math.exp(-age / pDecay);
        phase += freq / sr; if (phase >= 1) phase -= 1;
        const tri = phase < 0.5 ? (4 * phase - 1) : (3 - 4 * phase);
        const body = tri * 0.72 + Math.sin(TWO_PI * phase) * 0.28;
        const env = Math.exp(-age / (heavy ? 0.082 : 0.068)) * Math.min(1, age / 0.0012);
        const s = Math.tanh(body * env * 1.35) * amp;
        L[i] += s; R[i] += s;
      }
    } else if (code === 'S' || code === 'g') {
      // Exact 00-menu.js crisp white-noise snare (hpf 800, snappy decay, faint triangle pop)
      const ghost = code === 'g';
      const dur = ghost ? 0.11 : 0.22;
      const endIdx = Math.min(totalSamples, startIdx + Math.ceil(dur * sr));
      const wn = new WhiteNoise(0x4a21 + startIdx);
      const hp = new SVF(), lp = new SVF();
      let phase = 0;
      const amp = (ghost ? 0.34 : 0.78) * vel;

      for (let i = startIdx; i < endIdx; i++) {
        const age = (i - startIdx) / sr;
        const fBody = 175 + 110 * Math.exp(-age / 0.015);
        phase += fBody / sr; if (phase >= 1) phase -= 1;
        const pop = Math.sin(TWO_PI * phase) * Math.exp(-age / 0.035) * 0.28;
        let nz = hp.process(wn.next(), 850, 0.85, sr, 'hp');
        nz = lp.process(nz, 11500, 0.75, sr, 'lp');
        const nzEnv = Math.exp(-age / (ghost ? 0.038 : 0.072));
        const s = Math.tanh((pop + nz * 0.92 * nzEnv) * 1.18) * amp;
        L[i] += s; R[i] += s;
        if (!ghost) { revSendL[i] += s * 0.14; revSendR[i] += s * 0.14; }
      }
    } else if (code === 'h' || code === 'o' || code === 'd') {
      // Exact 00-menu.js crisp white-noise 16th hi-hats + atmospheric Lustre ride shimmer ('d')
      const open = code === 'o';
      const ride = code === 'd';
      const dur = ride ? 0.36 : open ? 0.20 : 0.048;
      const endIdx = Math.min(totalSamples, startIdx + Math.ceil(dur * sr));
      const wn = new WhiteNoise(0x71c3 + startIdx);
      const hp = new SVF();
      const amp = (ride ? 0.24 : open ? 0.28 : 0.24) * vel;
      const pan = ride ? -0.26 : 0.22;
      const gL = Math.cos((pan + 1) * Math.PI * 0.25), gR = Math.sin((pan + 1) * Math.PI * 0.25);

      for (let i = startIdx; i < endIdx; i++) {
        const age = (i - startIdx) / sr;
        const nz = hp.process(wn.next(), ride ? 6200 : 8800, 0.85, sr, 'hp');
        const s = nz * Math.exp(-age / (ride ? 0.12 : open ? 0.068 : 0.015)) * amp;
        L[i] += s * gL; R[i] += s * gR;
        if (ride) { revSendL[i] += s * gL * 0.25; revSendR[i] += s * gR * 0.25; }
      }
    } else if (code === 'C') {
      // Shimmering wide stereo crash cymbal (00-menu.js hpf 6000, decay 1.1)
      const dur = 1.6;
      const endIdx = Math.min(totalSamples, startIdx + Math.ceil(dur * sr));
      const wnL = new WhiteNoise(0x5a13 + startIdx), wnR = new WhiteNoise(0x3f95 + startIdx);
      const hpL = new SVF(), hpR = new SVF();
      const amp = 0.32 * vel;
      for (let i = startIdx; i < endIdx; i++) {
        const age = (i - startIdx) / sr;
        const env = Math.exp(-age / 0.44) * Math.min(1, age / 0.005);
        const sL = hpL.process(wnL.next(), 5600, 0.8, sr, 'hp') * env * amp;
        const sR = hpR.process(wnR.next(), 5800, 0.8, sr, 'hp') * env * amp;
        L[i] += sL; R[i] += sR;
        revSendL[i] += sL * 0.30; revSendR[i] += sR * 0.30;
      }
    } else if (code === 't1' || code === 't2' || code === 't3' || code === 't4') {
      // Exact 00-menu.js clean triangle pitch-drop toms (d3 -> a2 -> f2 -> d2!)
      const map = { t1: [147, -0.25], t2: [110, -0.08], t3: [87, 0.10], t4: [73, 0.26] };
      const [fEnd, pan] = map[code];
      const fStart = fEnd * Math.pow(2, 14 / 12); // penv(14)
      const dur = 0.22;
      const endIdx = Math.min(totalSamples, startIdx + Math.ceil(dur * sr));
      const gL = Math.cos((pan + 1) * Math.PI * 0.25), gR = Math.sin((pan + 1) * Math.PI * 0.25);
      let phase = 0;
      const amp = 0.72 * vel;
      for (let i = startIdx; i < endIdx; i++) {
        const age = (i - startIdx) / sr;
        const freq = fEnd + (fStart - fEnd) * Math.exp(-age / 0.065);
        phase += freq / sr; if (phase >= 1) phase -= 1;
        const tri = phase < 0.5 ? (4 * phase - 1) : (3 - 4 * phase);
        const s = tri * Math.exp(-age / 0.082) * amp;
        L[i] += s * gL; R[i] += s * gR;
      }
    }
  }

  return { L, R, revSendL, revSendR, kickTimes };
}

// --- Stereo Effects: Dotted-Eighth Delay (00-menu.ogg) + Cold Starlit Shimmer Reverb (Lustre) ---

function applyPingPongDelay(sendL, sendR, delaySecL, delaySecR, feedback, sr) {
  const n = sendL.length;
  const outL = new Float32Array(n), outR = new Float32Array(n);
  const dL = Math.max(1, Math.round(delaySecL * sr));
  const dR = Math.max(1, Math.round(delaySecR * sr));
  const bufL = new Float32Array(dL), bufR = new Float32Array(dR);
  const lpL = new SVF(), lpR = new SVF(), hpL = new SVF(), hpR = new SVF();
  let idxL = 0, idxR = 0;

  for (let i = 0; i < n; i++) {
    const tapL = bufL[idxL], tapR = bufR[idxR];
    outL[i] = tapL; outR[i] = tapR;
    bufL[idxL] = hpL.process(lpL.process(sendL[i] + tapR * feedback, 4800, 0.75, sr, 'lp'), 260, 0.707, sr, 'hp');
    bufR[idxR] = hpR.process(lpR.process(sendR[i] + tapL * feedback, 4500, 0.75, sr, 'lp'), 260, 0.707, sr, 'hp');
    if (++idxL >= dL) idxL = 0;
    if (++idxR >= dR) idxR = 0;
  }
  return { L: outL, R: outR };
}

// Cold airy Nordic night-sky reverb (FDN with high-passed clear lows and crystalline 4.4 kHz air)
function applyColdReverb(sendL, sendR, sr, decayGain = 0.76) {
  const n = sendL.length;
  const delays = [
    Math.round(0.0413 * sr),
    Math.round(0.0587 * sr),
    Math.round(0.0797 * sr),
    Math.round(0.1061 * sr),
  ];
  const bufs = delays.map(d => new Float32Array(d));
  const idxs = [0, 0, 0, 0];
  const lp = [new SVF(), new SVF(), new SVF(), new SVF()];
  const hpL = new SVF(), hpR = new SVF();
  const outL = new Float32Array(n), outR = new Float32Array(n);

  for (let i = 0; i < n; i++) {
    const d0 = bufs[0][idxs[0]], d1 = bufs[1][idxs[1]], d2 = bufs[2][idxs[2]], d3 = bufs[3][idxs[3]];
    const h0 = 0.5 * (d0 + d1 + d2 + d3);
    const h1 = 0.5 * (d0 - d1 + d2 - d3);
    const h2 = 0.5 * (d0 + d1 - d2 - d3);
    const h3 = 0.5 * (d0 - d1 - d2 + d3);
    bufs[0][idxs[0]] = lp[0].process(sendL[i] + h0 * decayGain, 4400, 0.7, sr, 'lp');
    bufs[1][idxs[1]] = lp[1].process(sendR[i] + h1 * decayGain, 4100, 0.7, sr, 'lp');
    bufs[2][idxs[2]] = lp[2].process(sendL[i] * 0.6 + sendR[i] * 0.4 + h2 * decayGain, 3800, 0.7, sr, 'lp');
    bufs[3][idxs[3]] = lp[3].process(sendR[i] * 0.6 + sendL[i] * 0.4 + h3 * decayGain, 4300, 0.7, sr, 'lp');
    for (let k = 0; k < 4; k++) if (++idxs[k] >= delays[k]) idxs[k] = 0;
    outL[i] = hpL.process((d0 + d2) * 0.52, 230, 0.707, sr, 'hp');
    outR[i] = hpR.process((d1 + d3) * 0.52, 230, 0.707, sr, 'hp');
  }
  return { L: outL, R: outR };
}

function buildDuckCurve(kickTimes, totalSamples, sr) {
  const curve = new Float32Array(totalSamples);
  curve.fill(1.0);
  const att = Math.max(1, Math.round(0.0025 * sr));
  const rel = Math.round(0.080 * sr);
  for (const kIdx of kickTimes) {
    const end = Math.min(totalSamples, kIdx + att + rel);
    for (let i = kIdx; i < end; i++) {
      const d = i - kIdx;
      const dip = d < att ? (d / att) : Math.exp(-(d - att) / (rel * 0.42));
      const val = 1 - dip;
      if (val < curve[i]) curve[i] = val;
    }
  }
  return curve;
}

// --- Full Track Renderer ---

export function renderTrack(track, options = {}) {
  const sr = options.sampleRate ?? 48000;
  const passes = options.passes ?? 2;
  const mute = options.mute instanceof Set ? options.mute : new Set(options.mute || []);
  const targetLoudDb = options.targetLoudDb ?? -17.0;

  const stepSec = 60 / track.bpm / 4;
  const barSec = stepSec * 16;
  const loopSamples = Math.round(track.bars * barSec * sr);
  const totalSamples = loopSamples * passes;

  const synthL = new Float32Array(totalSamples);
  const synthR = new Float32Array(totalSamples);
  const drumL = new Float32Array(totalSamples);
  const drumR = new Float32Array(totalSamples);
  const delSendL = new Float32Array(totalSamples);
  const delSendR = new Float32Array(totalSamples);
  const revSendL = new Float32Array(totalSamples);
  const revSendR = new Float32Array(totalSamples);

  // 1. Drums
  let kickTimes = [];
  if (track.drums && !mute.has('drums')) {
    const baseHits = parseDrumBars(track.drums.lanes);
    const allHits = [];
    for (let p = 0; p < passes; p++) {
      const off = p * track.bars * 16;
      for (const h of baseHits) allHits.push({ ...h, step: h.step + off });
    }
    const dr = renderDrums(allHits, totalSamples, stepSec, sr, track.drums);
    kickTimes = dr.kickTimes;
    const dGain = track.drums.gain ?? 0.95;
    for (let i = 0; i < totalSamples; i++) {
      drumL[i] = dr.L[i] * dGain;
      drumR[i] = dr.R[i] * dGain;
      revSendL[i] += dr.revSendL[i] * dGain;
      revSendR[i] += dr.revSendR[i] * dGain;
    }
  }

  const duckCurve = buildDuckCurve(kickTimes, totalSamples, sr);

  // 2. Melodic & Chord channels
  for (const ch of track.channels) {
    if (mute.has(ch.id)) continue;

    const gain = ch.gain ?? 0.5;
    const pan = ch.pan ?? 0;
    const gL = Math.cos((pan + 1) * Math.PI * 0.25) * gain;
    const gR = Math.sin((pan + 1) * Math.PI * 0.25) * gain;
    const duckAmt = ch.duck ?? 0;
    const delaySend = ch.delaySend ?? 0;
    const revSend = ch.reverbSend ?? 0;

    if (ch.kind === 'chord') {
      const baseEvs = parseChordBars(ch.bars, ch.baseOctave ?? 4);
      const allEvs = [];
      for (let p = 0; p < passes; p++) {
        const off = p * track.bars * 16;
        for (const e of baseEvs) allEvs.push({ ...e, step: e.step + off });
      }
      const st = renderChordChannel(allEvs, totalSamples, stepSec, sr, ch);
      const isStereo = ch.mode === 'tremWall';
      for (let i = 0; i < totalSamples; i++) {
        const duck = duckAmt > 0 ? (1 - duckAmt * (1 - duckCurve[i])) : 1;
        const vL = isStereo ? st.L[i] * gain * duck : st.L[i] * gL * duck;
        const vR = isStereo ? st.R[i] * gain * duck : st.R[i] * gR * duck;
        synthL[i] += vL; synthR[i] += vR;
        if (delaySend > 0) { delSendL[i] += vL * delaySend; delSendR[i] += vR * delaySend; }
        if (revSend > 0) { revSendL[i] += vL * revSend; revSendR[i] += vR * revSend; }
      }
    } else {
      const baseEvs = parseMelodyBars(ch.bars);
      const allEvs = [];
      for (let p = 0; p < passes; p++) {
        const off = p * track.bars * 16;
        for (const e of baseEvs) allEvs.push({ ...e, step: e.step + off });
      }
      const mono = renderMelodicChannel(allEvs, totalSamples, stepSec, sr, ch);
      for (let i = 0; i < totalSamples; i++) {
        const duck = duckAmt > 0 ? (1 - duckAmt * (1 - duckCurve[i])) : 1;
        const v = mono[i] * duck;
        synthL[i] += v * gL; synthR[i] += v * gR;
        if (delaySend > 0) { delSendL[i] += v * gL * delaySend; delSendR[i] += v * gR * delaySend; }
        if (revSend > 0) { revSendL[i] += v * gL * revSend; revSendR[i] += v * gR * revSend; }
      }
    }
  }

  // 3. Dotted-eighth stereo delay (matches 00-menu.ogg's lush rhythmic echo!)
  const delayed = applyPingPongDelay(
    delSendL, delSendR,
    (track.delayStepsL ?? 3) * stepSec,
    (track.delayStepsR ?? 3) * stepSec,
    track.delayFeedback ?? 0.38,
    sr
  );

  // 4. Cold Nordic shimmer reverb (Lustre atmosphere)
  const reverb = applyColdReverb(revSendL, revSendR, sr, track.reverbDecay ?? 0.76);
  const revMix = track.reverbWet ?? 0.36;

  // 5. Extract second pass for seamless looping
  const startOff = passes > 1 ? loopSamples : 0;
  const preL = new Float32Array(loopSamples);
  const preR = new Float32Array(loopSamples);
  for (let i = 0; i < loopSamples; i++) {
    const j = startOff + i;
    const sL = Math.tanh((synthL[j] + delayed.L[j] + reverb.L[j] * revMix) * 0.85) / 0.85;
    const sR = Math.tanh((synthR[j] + delayed.R[j] + reverb.R[j] * revMix) * 0.85) / 0.85;
    preL[i] = sL + drumL[j];
    preR[i] = sR + drumR[j];
  }

  // 6. Measure loudest 4-bar RMS (-17 dBFS loudness standard matching 00-menu.ogg)
  const fourBars = Math.round(4 * barSec * sr);
  let maxRms = 1e-6;
  const sectionRms = [];
  for (let pos = 0; pos + fourBars <= loopSamples; pos += fourBars) {
    let sum = 0;
    for (let i = pos; i < pos + fourBars; i++) {
      const m = 0.5 * (preL[i] + preR[i]);
      sum += m * m;
    }
    const rms = Math.sqrt(sum / fourBars);
    sectionRms.push(20 * Math.log10(Math.max(1e-6, rms)));
    if (rms > maxRms) maxRms = rms;
  }

  const maxRmsDb = 20 * Math.log10(maxRms);
  const gainDb = options.noNormalize ? 0 : (targetLoudDb - maxRmsDb);
  const masterGain = Math.pow(10, gainDb / 20);

  // 7. Transparent brickwall peak limiter at -1.0 dBFS (0.891)
  const finalL = new Float32Array(loopSamples);
  const finalR = new Float32Array(loopSamples);
  const ceil = 0.891;
  let envLim = 1.0;
  const relCoeff = Math.exp(-1 / (0.048 * sr));
  let peakOut = 0;
  let sumAll = 0;

  for (let i = 0; i < loopSamples; i++) {
    let l = preL[i] * masterGain;
    let r = preR[i] * masterGain;
    const pk = Math.max(Math.abs(l), Math.abs(r));
    const needed = pk > ceil ? ceil / pk : 1.0;
    if (needed < envLim) envLim = needed;
    else envLim = envLim * relCoeff + (1 - relCoeff);
    l *= envLim; r *= envLim;
    if (l > ceil) l = ceil; else if (l < -ceil) l = -ceil;
    if (r > ceil) r = ceil; else if (r < -ceil) r = -ceil;
    finalL[i] = l; finalR[i] = r;
    const m = 0.5 * (l + r);
    sumAll += m * m;
    const ap = Math.max(Math.abs(l), Math.abs(r));
    if (ap > peakOut) peakOut = ap;
  }

  return {
    L: finalL,
    R: finalR,
    sampleRate: sr,
    duration: loopSamples / sr,
    stats: {
      peakDb: 20 * Math.log10(Math.max(1e-6, peakOut)),
      meanDb: 20 * Math.log10(Math.max(1e-6, Math.sqrt(sumAll / loopSamples))),
      loudest4BarDb: maxRmsDb + gainDb,
      sectionRmsDb: sectionRms.map(v => +(v + gainDb).toFixed(1)),
      gainAppliedDb: +gainDb.toFixed(1),
    },
  };
}

// --- WAV Encoder (16-bit PCM Stereo) ---

export function encodeWav(L, R, sampleRate = 48000) {
  const numSamples = L.length;
  const dataBytes = numSamples * 4;
  const buf = new ArrayBuffer(44 + dataBytes);
  const view = new DataView(buf);
  const writeStr = (off, s) => { for (let i = 0; i < s.length; i++) view.setUint8(off + i, s.charCodeAt(i)); };

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + dataBytes, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 2, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 4, true);
  view.setUint16(32, 4, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, dataBytes, true);

  let off = 44;
  for (let i = 0; i < numSamples; i++) {
    const sL = Math.max(-1, Math.min(1, L[i]));
    const sR = Math.max(-1, Math.min(1, R[i]));
    view.setInt16(off, sL < 0 ? Math.round(sL * 32768) : Math.round(sL * 32767), true);
    view.setInt16(off + 2, sR < 0 ? Math.round(sR * 32768) : Math.round(sR * 32767), true);
    off += 4;
  }
  return new Uint8Array(buf);
}
