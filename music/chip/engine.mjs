// Multi-chip DSP synthesizer & step tracker for SHIFT & SORCERY.
// Pure zero-dependency ES module: runs in Node.js (to render music/audio/*.ogg)
// and in browsers (Web Audio preview). Combines NES 2A03 pulse/triangle/LFSR noise,
// Konami VRC6 sawtooth, YM2612-style 2-op FM, 60Hz hardware arpeggios, Cytomic SVF,
// tempo-synced stereo ping-pong echo, kick ducking, and seamless 2-pass loop mastering.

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
  let root = NOTE_BASE[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0);
  const intervals = CHORD_INTERVALS[m[3]];
  const base = (baseOctave + 1) * 12 + root;
  // Keep voicings compact within [baseOctave*12, (baseOctave+2)*12]
  return intervals.map(iv => base + iv);
}

// --- Pattern parsers ---

// Parse an array of bar strings (each bar has 16 sixteenth-note tokens; '|' is visual only).
// Token syntax:
//   '.' or '~' : rest / cut previous note
//   '-'        : sustain previous note
//   'C5'       : trigger note C5
//   'C5!'      : accented note (vel 1.18)
//   'C5_'      : soft/ghost note (vel 0.65)
//   'C5*'      : staccato note (gate 0.48)
//   'B4>C5'    : expressive pitch slide from B4 into C5
//   'D5+E5'    : two 32nd notes packed into one 16th slot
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
    // Split 32nd-note pair 'A+B'
    if (tok.includes('+')) {
      const subs = tok.split('+');
      const subLen = stepLen / subs.length;
      for (let i = 0; i < subs.length; i++) {
        pushToken(subs[i], stepPos + i * subLen, subLen);
      }
      return;
    }
    let vel = 1.0;
    let gate = 0.92;
    let t = tok;
    while (/[!_*]$/.test(t)) {
      const ch = t[t.length - 1];
      t = t.slice(0, -1);
      if (ch === '!') vel = 1.18;
      else if (ch === '_') vel = 0.65;
      else if (ch === '*') gate = 0.46;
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

// Parse chord/arp bars: each token is '.' (rest), '-' (sustain), or a chord symbol ('Cm', 'G7!', 'Ab*')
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
    let gate = 0.9;
    let t = tok;
    while (/[!_*]$/.test(t)) {
      const ch = t[t.length - 1];
      t = t.slice(0, -1);
      if (ch === '!') vel = 1.18;
      else if (ch === '_') vel = 0.68;
      else if (ch === '*') gate = 0.48;
    }
    let oct = baseOctave;
    // Allow explicit octave override like Cm@5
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

// Parse layered drum bars: each drum lane is an array of 16-token bar strings.
// Tokens: '.' rest, or drum code ('K', 'H', 'S', 'g', 'r', 'h', 'o', 'm', 'C', 't1'..'t4', 'R')
// Supports '+' for 32nd note double hits (e.g. 'S+S', 'K+K', 't1+t2') and '!' / '_' velocity modifiers.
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
          else if (code.endsWith('_')) { vel = 0.58; code = code.slice(0, -1); }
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

// Cytomic State-Variable Filter (stable under per-sample cutoff modulation)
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
    return x - this._k * v1 - v2; // hp
  }
}

// Authentic 15-bit NES LFSR noise generator (long white mode & 93-step metallic short mode)
class LFSR {
  constructor(seed = 1) {
    this.reg = seed & 0x7fff || 1;
    this.acc = 0;
    this.out = 1;
  }
  next(clockHz, sr, shortMode = false) {
    this.acc += clockHz / sr;
    while (this.acc >= 1) {
      this.acc -= 1;
      const tap = shortMode ? ((this.reg >> 6) & 1) : ((this.reg >> 1) & 1);
      const fb = (this.reg & 1) ^ tap;
      this.reg = (this.reg >> 1) | (fb << 14);
      this.out = (this.reg & 1) ? 1 : -1;
    }
    return this.out;
  }
}

// --- Channel Synthesizers ---

function renderMelodicChannel(events, totalSamples, stepSec, sr, ch) {
  const buf = new Float32Array(totalSamples);
  const hp = ch.hpf ? new SVF() : null;
  const lp = (ch.lpf || ch.lpEnv) ? new SVF() : null;

  const attack = ch.attack ?? 0.003;
  const decay = ch.decay ?? 0.12;
  const sustain = ch.sustain ?? 0.72;
  const release = ch.release ?? 0.04;
  const vibRate = ch.vibRate ?? 5.6;
  const vibDepth = ch.vibDepth ?? 0.0;
  const vibDelay = ch.vibDelay ?? 0.14;
  const slideTime = ch.slideTime ?? 0.045;
  const detune = ch.detune ?? 0; // in cents
  const detuneRatio = Math.pow(2, detune / 1200);
  const pwDefault = ch.pw ?? 0.25;
  const pwMacro = ch.pwMacro || null; // e.g. [0.125, 0.125, 0.25, 0.5] at 60Hz
  const pwRate = ch.pwRate ?? 60;
  const crushBits = ch.crush || 0;
  const crushStep = crushBits ? Math.pow(2, crushBits - 1) : 0;

  // FM params
  const fmRatio = ch.fmRatio ?? 2.0;
  const fmIndex = ch.fmIndex ?? 2.2;
  const fmDecay = ch.fmDecay ?? 0.14;
  const fmFloor = ch.fmFloor ?? 0.12;
  const fmFb = ch.fmFb ?? 0.15;
  const fmDrive = ch.fmDrive ?? 1.0;

  // Filter env params
  const lpfBase = ch.lpf ?? 16000;
  const lpEnv = ch.lpEnv ?? 0;
  const lpDecay = ch.lpDecay ?? 0.12;
  const lpQ = ch.lpQ ?? 1.2;

  for (const ev of events) {
    const startIdx = Math.floor(ev.step * stepSec * sr);
    const gateDur = Math.max(0.025, ev.durSteps * stepSec * (ch.gateScale ?? 1.0) * ev.gate);
    const totalDur = gateDur + release;
    const endIdx = Math.min(totalSamples, startIdx + Math.ceil(totalDur * sr));
    if (startIdx >= totalSamples || endIdx <= startIdx) continue;

    let phase = 0;
    let phase2 = 0; // FM modulator or subtle unison
    let prevMod = 0;
    const targetMidi = ev.midi + (ch.transpose ?? 0);
    const startMidi = ev.slideFrom !== null ? (ev.slideFrom + (ch.transpose ?? 0)) : targetMidi;
    const baseFreq = midiToFreq(targetMidi) * detuneRatio;
    const hasSlide = startMidi !== targetMidi;
    const pitchEnvSemi = ch.pitchEnv ?? 0;
    const pitchEnvDecay = ch.pitchEnvDecay ?? 0.025;
    const gateLevel = gateDur < attack
      ? gateDur / Math.max(0.0005, attack)
      : sustain + (1 - sustain) * Math.exp(-(gateDur - attack) / Math.max(0.005, decay));
    const invDecay = -1 / Math.max(0.005, decay);
    const invRel = -1 / Math.max(0.004, release * 0.35);

    for (let i = startIdx; i < endIdx; i++) {
      const age = (i - startIdx) / sr;

      // Amplitude ADSR
      let env;
      if (age < gateDur) {
        if (age < attack) {
          env = age / Math.max(0.0005, attack);
        } else {
          env = sustain + (1 - sustain) * Math.exp((age - attack) * invDecay);
        }
      } else {
        env = gateLevel * Math.exp((age - gateDur) * invRel);
      }
      if (env < 0.0002 && age > gateDur) break;

      // Pitch (with optional slide, pitch-env pluck, and delayed vibrato)
      let freq = baseFreq;
      let pitchMod = 0;
      if (hasSlide && age < slideTime) {
        const u = age / slideTime;
        pitchMod += (startMidi - targetMidi) * (1 - u) * (1 - u);
      }
      if (pitchEnvSemi !== 0) {
        pitchMod += pitchEnvSemi * Math.exp(-age / pitchEnvDecay);
      }
      if (vibDepth > 0 && age > vibDelay) {
        const vRamp = Math.min(1, (age - vibDelay) / 0.14);
        pitchMod += Math.sin(TWO_PI * vibRate * (age - vibDelay)) * vibDepth * vRamp;
      }
      if (pitchMod !== 0) {
        freq = baseFreq * Math.pow(2, pitchMod / 12);
      }

      const dt = freq / sr;
      phase += dt;
      if (phase >= 1) phase -= Math.floor(phase);

      let sample = 0;
      if (ch.type === 'pulse') {
        let pw = pwDefault;
        if (pwMacro) {
          const idx = Math.min(pwMacro.length - 1, Math.floor(age * pwRate));
          pw = pwMacro[idx];
        }
        let v = phase < pw ? 1 : -1;
        v += polyBlep(phase, dt);
        let p2 = phase - pw;
        if (p2 < 0) p2 += 1;
        v -= polyBlep(p2, dt);
        sample = v - (2 * pw - 1); // DC-free band-limited pulse
      } else if (ch.type === 'vrc6saw') {
        const clean = 2 * phase - 1 - polyBlep(phase, dt);
        const stepped = Math.round(clean * 14) / 14;
        sample = clean * 0.65 + stepped * 0.35;
      } else if (ch.type === 'nesTri') {
        const raw = phase < 0.5 ? (4 * phase - 1) : (3 - 4 * phase);
        sample = Math.round(raw * 7.5) / 7.5;
      } else if (ch.type === 'fm') {
        phase2 += dt * fmRatio;
        if (phase2 >= 1) phase2 -= Math.floor(phase2);
        const modEnv = fmFloor + (1 - fmFloor) * Math.exp(-age / Math.max(0.005, fmDecay));
        const mod = Math.sin(TWO_PI * phase2 + fmFb * prevMod);
        prevMod = mod;
        sample = Math.sin(TWO_PI * phase + fmIndex * modEnv * mod);
        if (fmDrive > 1) sample = Math.tanh(sample * fmDrive) / Math.tanh(fmDrive);
      } else if (ch.type === 'fmBass') {
        // Punchy Genesis slap/growl bass: 2-op FM + warm sub-sine reinforcement
        phase2 += dt * fmRatio;
        if (phase2 >= 1) phase2 -= Math.floor(phase2);
        const modEnv = fmFloor + (1 - fmFloor) * Math.exp(-age / Math.max(0.005, fmDecay));
        const mod = Math.sin(TWO_PI * phase2 + fmFb * prevMod);
        prevMod = mod;
        const fmSig = Math.sin(TWO_PI * phase + fmIndex * modEnv * mod);
        const subSig = Math.sin(TWO_PI * phase);
        sample = fmSig * 0.72 + subSig * 0.42;
        if (fmDrive > 1) sample = Math.tanh(sample * fmDrive) / Math.tanh(fmDrive);
      } else if (ch.type === 'chipBass') {
        // Hybrid Sunsoft VRC6 saw + NES triangle sub + snappy resonant pulse punch
        const saw = 2 * phase - 1 - polyBlep(phase, dt);
        const pw = 0.38;
        let sq = (phase < pw ? 1 : -1) + polyBlep(phase, dt);
        let p2 = phase - pw;
        if (p2 < 0) p2 += 1;
        sq -= polyBlep(p2, dt) + (2 * pw - 1);
        const triRaw = phase < 0.5 ? (4 * phase - 1) : (3 - 4 * phase);
        const tri = Math.round(triRaw * 7.5) / 7.5;
        sample = sq * 0.48 + saw * 0.28 + tri * 0.42;
      }

      if (crushStep > 0) {
        sample = Math.round(sample * crushStep) / crushStep;
      }

      // Per-note filter envelope if lpEnv is set
      if (lp && lpEnv > 0) {
        const fc = lpfBase + lpEnv * Math.exp(-age / Math.max(0.008, lpDecay));
        sample = lp.process(sample, fc, lpQ, sr, 'lp');
      }

      buf[i] += sample * env * ev.vel;
    }
    if (lp && lpEnv > 0) lp.reset();
  }

  // Channel-wide post filtering (HPF + static LPF)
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

// 60Hz Hardware Chiptune Chord Arpeggiator (or polyphonic organ/FM chord stab!)
function renderChordChannel(events, totalSamples, stepSec, sr, ch) {
  const buf = new Float32Array(totalSamples);
  const hp = ch.hpf ? new SVF() : null;
  const lp = ch.lpf ? new SVF() : null;
  const attack = ch.attack ?? 0.003;
  const decay = ch.decay ?? 0.15;
  const sustain = ch.sustain ?? 0.5;
  const release = ch.release ?? 0.04;
  const arpRate = ch.arpRate ?? 60; // 60Hz NTSC or 50Hz PAL
  const pw = ch.pw ?? 0.25;
  const mode = ch.mode ?? 'arp'; // 'arp' | 'fmOrgan' | 'padPulse'

  for (const ev of events) {
    const startIdx = Math.floor(ev.step * stepSec * sr);
    const gateDur = Math.max(0.03, ev.durSteps * stepSec * ev.gate);
    const totalDur = gateDur + release;
    const endIdx = Math.min(totalSamples, startIdx + Math.ceil(totalDur * sr));
    if (startIdx >= totalSamples || endIdx <= startIdx) continue;

    const midis = ev.midis.map(m => m + (ch.transpose ?? 0));

    if (mode === 'arp') {
      // Classic single-voice fast 60Hz hardware chord arpeggio (phase-continuous -> zero click!)
      let phase = 0;
      const pattern = ch.arpOrder === 'updown' && midis.length >= 3
        ? [...midis, ...midis.slice(1, -1).reverse()]
        : midis;
      for (let i = startIdx; i < endIdx; i++) {
        const age = (i - startIdx) / sr;
        let env;
        if (age < gateDur) {
          env = age < attack ? age / attack : sustain + (1 - sustain) * Math.exp(-(age - attack) / decay);
        } else {
          const gl = sustain + (1 - sustain) * Math.exp(-(Math.max(0, gateDur - attack)) / decay);
          env = gl * Math.exp(-(age - gateDur) / (release * 0.35));
        }
        const m = pattern[Math.floor(age * arpRate) % pattern.length];
        const dt = midiToFreq(m) / sr;
        phase += dt;
        if (phase >= 1) phase -= Math.floor(phase);
        let v = (phase < pw ? 1 : -1) + polyBlep(phase, dt);
        let p2 = phase - pw;
        if (p2 < 0) p2 += 1;
        v -= polyBlep(p2, dt);
        buf[i] += (v - (2 * pw - 1)) * env * ev.vel;
      }
    } else if (mode === 'fmOrgan') {
      // Rich gothic FM / brass-organ power chord
      const phases = midis.map(() => 0);
      const mPhases = midis.map(() => 0);
      const fmRatio = ch.fmRatio ?? 2.0;
      const fmIndex = ch.fmIndex ?? 1.7;
      const fmDecay = ch.fmDecay ?? 0.22;
      const scale = 1 / Math.sqrt(midis.length);
      for (let i = startIdx; i < endIdx; i++) {
        const age = (i - startIdx) / sr;
        let env;
        if (age < gateDur) {
          env = age < attack ? age / attack : sustain + (1 - sustain) * Math.exp(-(age - attack) / decay);
        } else {
          const gl = sustain + (1 - sustain) * Math.exp(-(Math.max(0, gateDur - attack)) / decay);
          env = gl * Math.exp(-(age - gateDur) / (release * 0.35));
        }
        const modEnv = 0.25 + 0.75 * Math.exp(-age / fmDecay);
        let sum = 0;
        for (let k = 0; k < midis.length; k++) {
          const dt = midiToFreq(midis[k]) / sr;
          phases[k] += dt;
          if (phases[k] >= 1) phases[k] -= 1;
          mPhases[k] += dt * fmRatio;
          if (mPhases[k] >= 1) mPhases[k] -= 1;
          sum += Math.sin(TWO_PI * phases[k] + fmIndex * modEnv * Math.sin(TWO_PI * mPhases[k]));
        }
        buf[i] += sum * scale * env * ev.vel;
      }
    }
  }

  if (hp || lp) {
    for (let i = 0; i < totalSamples; i++) {
      let x = buf[i];
      if (hp) x = hp.process(x, ch.hpf, 0.707, sr, 'hp');
      if (lp) x = lp.process(x, ch.lpf, ch.lpQ ?? 0.9, sr, 'lp');
      buf[i] = x;
    }
  }
  return buf;
}

// --- Authentic Multi-Chip Drum Kit ---

function renderDrums(hits, totalSamples, stepSec, sr, opts = {}) {
  const L = new Float32Array(totalSamples);
  const R = new Float32Array(totalSamples);
  const kickTimes = [];
  const kitPitch = opts.pitchScale ?? 1.0;

  for (const hit of hits) {
    const startIdx = Math.floor(hit.step * stepSec * sr);
    if (startIdx >= totalSamples) continue;
    const code = hit.code;
    const vel = hit.vel;

    if (code === 'K' || code === 'H') {
      // Punchy chiptune kick: swept triangle/sine body + crisp LFSR click transient
      kickTimes.push(startIdx);
      const heavy = code === 'H';
      const dur = heavy ? 0.25 : 0.20;
      const endIdx = Math.min(totalSamples, startIdx + Math.ceil(dur * sr));
      const fStart = (heavy ? 245 : 210) * kitPitch;
      const fEnd = (heavy ? 44 : 49) * kitPitch;
      const pDecay = heavy ? 0.044 : 0.038;
      const lfsr = new LFSR(0x1357);
      let phase = 0;
      const amp = (heavy ? 1.18 : 1.02) * vel;

      for (let i = startIdx; i < endIdx; i++) {
        const age = (i - startIdx) / sr;
        const freq = fEnd + (fStart - fEnd) * Math.exp(-age / pDecay);
        phase += freq / sr;
        if (phase >= 1) phase -= 1;
        const tri = phase < 0.5 ? (4 * phase - 1) : (3 - 4 * phase);
        const body = Math.sin(TWO_PI * phase) * 0.72 + tri * 0.28;
        const bodyEnv = Math.exp(-age / (heavy ? 0.092 : 0.072)) * Math.min(1, age / 0.0012);
        const click = age < 0.014 ? lfsr.next(19000, sr, false) * Math.exp(-age / 0.0032) * 0.44 : 0;
        const s = Math.tanh((body * bodyEnv + click) * 1.45) * amp;
        L[i] += s;
        R[i] += s;
      }
    } else if (code === 'S' || code === 'g' || code === 'r') {
      // Layered NES/Genesis Snare: punchy 180Hz thump + crisp 15-bit LFSR crack + metallic bite
      const ghost = code === 'g';
      const rim = code === 'r';
      const dur = rim ? 0.09 : ghost ? 0.13 : 0.24;
      const endIdx = Math.min(totalSamples, startIdx + Math.ceil(dur * sr));
      const lfsr = new LFSR(0x4a21 + (startIdx & 0xff));
      const lfsrMetal = new LFSR(0x2b11);
      const hp = new SVF();
      const bp = new SVF();
      let phase = 0;
      const amp = (rim ? 0.48 : ghost ? 0.38 : 0.90) * vel;
      const pan = ghost ? -0.14 : rim ? 0.18 : 0.0;
      const gL = Math.cos((pan + 1) * Math.PI * 0.25);
      const gR = Math.sin((pan + 1) * Math.PI * 0.25);

      for (let i = startIdx; i < endIdx; i++) {
        const age = (i - startIdx) / sr;
        const fBody = rim ? 540 : (155 + 170 * Math.exp(-age / 0.016));
        phase += fBody / sr;
        if (phase >= 1) phase -= 1;
        const body = Math.sin(TWO_PI * phase) * Math.exp(-age / (rim ? 0.016 : 0.045)) * (rim ? 0.65 : 0.62);
        const nzLong = lfsr.next(rim ? 16500 : 13500, sr, false);
        const nzShort = lfsrMetal.next(10000, sr, true);
        const nz = hp.process(nzLong * 0.85 + nzShort * 0.24, rim ? 1800 : 1050, 0.9, sr, 'hp');
        const snap = bp.process(nzLong, 2700, 1.35, sr, 'bp');
        const nzEnv = Math.exp(-age / (rim ? 0.025 : ghost ? 0.045 : 0.092));
        const s = Math.tanh((body + (nz * 0.78 + snap * 0.45) * nzEnv) * 1.32) * amp;
        L[i] += s * gL;
        R[i] += s * gR;
      }
    } else if (code === 'h' || code === 'o' || code === 'm') {
      // Crisp LFSR Hi-Hats & Short-Mode Metallic Percussion
      const open = code === 'o';
      const metal = code === 'm';
      const dur = open ? 0.24 : metal ? 0.11 : 0.055;
      const endIdx = Math.min(totalSamples, startIdx + Math.ceil(dur * sr));
      const lfsr = new LFSR(0x6c91 + (startIdx & 0x3f));
      const hp = new SVF();
      const amp = (open ? 0.34 : metal ? 0.30 : 0.26) * vel;
      const pan = metal ? -0.35 : 0.28;
      const gL = Math.cos((pan + 1) * Math.PI * 0.25);
      const gR = Math.sin((pan + 1) * Math.PI * 0.25);
      const clock = metal ? 11500 : open ? 20000 : 23000;

      for (let i = startIdx; i < endIdx; i++) {
        const age = (i - startIdx) / sr;
        const nz = lfsr.next(clock, sr, metal);
        const filt = hp.process(nz, metal ? 3200 : 7200, metal ? 1.4 : 0.9, sr, 'hp');
        const env = Math.exp(-age / (open ? 0.085 : metal ? 0.032 : 0.017));
        const s = filt * env * amp;
        L[i] += s * gL;
        R[i] += s * gR;
      }
    } else if (code === 'C') {
      // Big Stereo Chiptune Crash Cymbal
      const dur = 1.25;
      const endIdx = Math.min(totalSamples, startIdx + Math.ceil(dur * sr));
      const lfsrL = new LFSR(0x5a13);
      const lfsrR = new LFSR(0x3f95);
      const hpL = new SVF();
      const hpR = new SVF();
      const amp = 0.36 * vel;

      for (let i = startIdx; i < endIdx; i++) {
        const age = (i - startIdx) / sr;
        const clock = 18500 - 4000 * Math.min(1, age);
        const nL = lfsrL.next(clock, sr, false) * 0.8 + lfsrL.next(13000, sr, true) * 0.2;
        const nR = lfsrR.next(clock * 1.03, sr, false) * 0.8 + lfsrR.next(13400, sr, true) * 0.2;
        const env = Math.exp(-age / 0.36) * Math.min(1, age / 0.004);
        L[i] += hpL.process(nL, 4600, 0.85, sr, 'hp') * env * amp;
        R[i] += hpR.process(nR, 4800, 0.85, sr, 'hp') * env * amp;
      }
    } else if (code === 't1' || code === 't2' || code === 't3' || code === 't4') {
      // Tuned NES 2A03 / DPCM-style Toms for blazing fills
      const map = { t1: [330, 145, -0.35], t2: [255, 115, -0.12], t3: [195, 88, 0.14], t4: [148, 64, 0.36] };
      const [f0, f1, pan] = map[code];
      const dur = 0.20;
      const endIdx = Math.min(totalSamples, startIdx + Math.ceil(dur * sr));
      const gL = Math.cos((pan + 1) * Math.PI * 0.25);
      const gR = Math.sin((pan + 1) * Math.PI * 0.25);
      const lfsr = new LFSR(0x2199);
      let phase = 0;
      const amp = 0.78 * vel;

      for (let i = startIdx; i < endIdx; i++) {
        const age = (i - startIdx) / sr;
        const freq = f1 + (f0 - f1) * Math.exp(-age / 0.045);
        phase += freq / sr;
        if (phase >= 1) phase -= 1;
        const rawTri = phase < 0.5 ? (4 * phase - 1) : (3 - 4 * phase);
        const tri = Math.round(rawTri * 7.5) / 7.5;
        const env = Math.exp(-age / 0.068);
        const slap = age < 0.015 ? lfsr.next(11000, sr, false) * Math.exp(-age / 0.005) * 0.30 : 0;
        const s = (tri * 0.85 + Math.sin(TWO_PI * phase) * 0.25) * env * amp + slap * amp;
        L[i] += s * gL;
        R[i] += s * gR;
      }
    } else if (code === 'R' || code === 'R2') {
      // Sweeping resonant LFSR noise riser (1 bar = 16 steps for 'R', 2 bars for 'R2')
      const dur = (code === 'R2' ? 32 : 16) * stepSec;
      const endIdx = Math.min(totalSamples, startIdx + Math.ceil(dur * sr));
      const lfsrL = new LFSR(0x7103);
      const lfsrR = new LFSR(0x5917);
      const bpL = new SVF();
      const bpR = new SVF();
      const amp = 0.38 * vel;

      for (let i = startIdx; i < endIdx; i++) {
        const u = (i - startIdx) / (dur * sr);
        const fc = 350 * Math.pow(24, u * u);
        const env = Math.pow(u, 1.8) * (1 - Math.max(0, (u - 0.96) / 0.04));
        const nL = lfsrL.next(6000 + 18000 * u, sr, false);
        const nR = lfsrR.next(6200 + 18000 * u, sr, false);
        L[i] += bpL.process(nL, fc, 1.8, sr, 'bp') * env * amp;
        R[i] += bpR.process(nR, fc * 1.03, 1.8, sr, 'bp') * env * amp;
      }
    }
  }

  return { L, R, kickTimes };
}

// --- Stereo Effects & Mastering ---

function applyPingPongDelay(sendL, sendR, delaySecL, delaySecR, feedback, sr) {
  const n = sendL.length;
  const outL = new Float32Array(n);
  const outR = new Float32Array(n);
  const dL = Math.max(1, Math.round(delaySecL * sr));
  const dR = Math.max(1, Math.round(delaySecR * sr));
  const bufL = new Float32Array(dL);
  const bufR = new Float32Array(dR);
  const lpL = new SVF();
  const lpR = new SVF();
  const hpL = new SVF();
  const hpR = new SVF();
  let idxL = 0, idxR = 0;

  for (let i = 0; i < n; i++) {
    const tapL = bufL[idxL];
    const tapR = bufR[idxR];
    outL[i] = tapL;
    outR[i] = tapR;
    // Cross-feed with gentle chip tone shaping (300Hz..4200Hz)
    const fbL = hpL.process(lpL.process(sendL[i] + tapR * feedback, 4200, 0.75, sr, 'lp'), 300, 0.707, sr, 'hp');
    const fbR = hpR.process(lpR.process(sendR[i] + tapL * feedback, 3900, 0.75, sr, 'lp'), 300, 0.707, sr, 'hp');
    bufL[idxL] = fbL;
    bufR[idxR] = fbR;
    if (++idxL >= dL) idxL = 0;
    if (++idxR >= dR) idxR = 0;
  }
  return { L: outL, R: outR };
}

// Subtle short stereo arcade room diffuser (adds cohesion without washing out crisp chip transients)
function applyShortRoom(inL, inR, sr, wet = 0.08) {
  const n = inL.length;
  const delays = [Math.round(0.0137 * sr), Math.round(0.0193 * sr), Math.round(0.0251 * sr), Math.round(0.0317 * sr)];
  const bufs = delays.map(d => new Float32Array(d));
  const idxs = [0, 0, 0, 0];
  const lp = [new SVF(), new SVF(), new SVF(), new SVF()];
  const outL = new Float32Array(n);
  const outR = new Float32Array(n);
  const g = 0.42;

  for (let i = 0; i < n; i++) {
    const d0 = bufs[0][idxs[0]];
    const d1 = bufs[1][idxs[1]];
    const d2 = bufs[2][idxs[2]];
    const d3 = bufs[3][idxs[3]];
    const h0 = 0.5 * (d0 + d1 + d2 + d3);
    const h1 = 0.5 * (d0 - d1 + d2 - d3);
    const h2 = 0.5 * (d0 + d1 - d2 - d3);
    const h3 = 0.5 * (d0 - d1 - d2 + d3);
    bufs[0][idxs[0]] = lp[0].process(inL[i] + h0 * g, 5200, 0.7, sr, 'lp');
    bufs[1][idxs[1]] = lp[1].process(inR[i] + h1 * g, 4900, 0.7, sr, 'lp');
    bufs[2][idxs[2]] = lp[2].process(inL[i] * 0.7 + inR[i] * 0.3 + h2 * g, 4600, 0.7, sr, 'lp');
    bufs[3][idxs[3]] = lp[3].process(inR[i] * 0.7 + inL[i] * 0.3 + h3 * g, 5100, 0.7, sr, 'lp');
    for (let k = 0; k < 4; k++) if (++idxs[k] >= delays[k]) idxs[k] = 0;
    outL[i] = inL[i] + (d0 + d2) * 0.5 * wet;
    outR[i] = inR[i] + (d1 + d3) * 0.5 * wet;
  }
  return { L: outL, R: outR };
}

// Compute smooth kick sidechain ducking curve (1.0 normally, dips to 1 - depth on kick hit)
function buildDuckCurve(kickTimes, totalSamples, sr) {
  const curve = new Float32Array(totalSamples);
  curve.fill(1.0);
  const att = Math.max(1, Math.round(0.0025 * sr));
  const rel = Math.round(0.082 * sr);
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
  const passes = options.passes ?? 2; // Render 2 passes, take 2nd pass for seamless delay/room wrap
  const mute = options.mute instanceof Set ? options.mute : new Set(options.mute || []);
  const targetLoudDb = options.targetLoudDb ?? -17.0; // Matches 00-menu.ogg (-17 dBFS on loudest 4 bars)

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

  // 1. Drums (separate crisp bus so kick/snare transients punch cleanly without synth-bus saturation)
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
    }
  }

  const duckCurve = buildDuckCurve(kickTimes, totalSamples, sr);

  // 2. Melodic & Chord channels -> Synth Bus
  for (const ch of track.channels) {
    if (mute.has(ch.id)) continue;

    let mono;
    if (ch.kind === 'chord') {
      const baseEvs = parseChordBars(ch.bars, ch.baseOctave ?? 4);
      const allEvs = [];
      for (let p = 0; p < passes; p++) {
        const off = p * track.bars * 16;
        for (const e of baseEvs) allEvs.push({ ...e, step: e.step + off });
      }
      mono = renderChordChannel(allEvs, totalSamples, stepSec, sr, ch);
    } else {
      const baseEvs = parseMelodyBars(ch.bars);
      const allEvs = [];
      for (let p = 0; p < passes; p++) {
        const off = p * track.bars * 16;
        for (const e of baseEvs) allEvs.push({ ...e, step: e.step + off });
      }
      mono = renderMelodicChannel(allEvs, totalSamples, stepSec, sr, ch);
    }

    const gain = ch.gain ?? 0.5;
    const pan = ch.pan ?? 0;
    const gL = Math.cos((pan + 1) * Math.PI * 0.25) * gain;
    const gR = Math.sin((pan + 1) * Math.PI * 0.25) * gain;
    const duckAmt = ch.duck ?? 0;
    const delaySend = ch.delaySend ?? 0;
    const echoSteps = ch.echoSteps ?? 0;
    const echoGain = ch.echoGain ?? 0;
    const echoDelaySamples = Math.round(echoSteps * stepSec * sr);
    const echoPan = ch.echoPan ?? -pan;
    const eL = Math.cos((echoPan + 1) * Math.PI * 0.25) * gain * echoGain;
    const eR = Math.sin((echoPan + 1) * Math.PI * 0.25) * gain * echoGain;

    for (let i = 0; i < totalSamples; i++) {
      const duck = duckAmt > 0 ? (1 - duckAmt * (1 - duckCurve[i])) : 1;
      const v = mono[i] * duck;
      synthL[i] += v * gL;
      synthR[i] += v * gR;
      if (delaySend > 0) {
        delSendL[i] += v * gL * delaySend;
        delSendR[i] += v * gR * delaySend;
      }
      if (echoGain > 0 && i >= echoDelaySamples) {
        const ev = mono[i - echoDelaySamples] * duck;
        synthL[i] += ev * eL;
        synthR[i] += ev * eR;
      }
    }
  }

  // 3. Stereo ping-pong chip delay on synth bus
  const dStepsL = track.delayStepsL ?? 3;
  const dStepsR = track.delayStepsR ?? 6;
  const dFb = track.delayFeedback ?? 0.30;
  const delayed = applyPingPongDelay(delSendL, delSendR, dStepsL * stepSec, dStepsR * stepSec, dFb, sr);
  for (let i = 0; i < totalSamples; i++) {
    synthL[i] += delayed.L[i];
    synthR[i] += delayed.R[i];
  }

  // 4. Subtle arcade room cohesion (mostly on synth bus + tiny taste of drums)
  const roomInL = new Float32Array(totalSamples);
  const roomInR = new Float32Array(totalSamples);
  for (let i = 0; i < totalSamples; i++) {
    roomInL[i] = synthL[i] + drumL[i] * 0.35;
    roomInR[i] = synthR[i] + drumR[i] * 0.35;
  }
  const room = applyShortRoom(roomInL, roomInR, sr, track.roomWet ?? 0.07);

  // Sum warm-glued synth+room with crisp drum transients
  const startOff = passes > 1 ? loopSamples : 0;
  const preL = new Float32Array(loopSamples);
  const preR = new Float32Array(loopSamples);
  for (let i = 0; i < loopSamples; i++) {
    const j = startOff + i;
    const sL = Math.tanh((synthL[j] + (room.L[j] - roomInL[j])) * 0.85) / 0.85;
    const sR = Math.tanh((synthR[j] + (room.R[j] - roomInR[j])) * 0.85) / 0.85;
    preL[i] = sL + drumL[j];
    preR[i] = sR + drumR[j];
  }

  // 5. Measure loudest 4-bar RMS (matches mix.mjs -17 dBFS loudness standard)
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

  // 6. Clean peak limiter at -1.0 dBFS (0.891) — preserves crisp drum snap!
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
    l *= envLim;
    r *= envLim;
    if (l > ceil) l = ceil; else if (l < -ceil) l = -ceil;
    if (r > ceil) r = ceil; else if (r < -ceil) r = -ceil;
    finalL[i] = l;
    finalR[i] = r;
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
  const dataBytes = numSamples * 4; // 2 ch * 2 bytes
  const buf = new ArrayBuffer(44 + dataBytes);
  const view = new DataView(buf);
  const writeStr = (off, s) => { for (let i = 0; i < s.length; i++) view.setUint8(off + i, s.charCodeAt(i)); };

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + dataBytes, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true); // PCM chunk size
  view.setUint16(20, 1, true);  // PCM format
  view.setUint16(22, 2, true);  // stereo
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 4, true); // byte rate
  view.setUint16(32, 4, true);  // block align
  view.setUint16(34, 16, true); // bits per sample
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
