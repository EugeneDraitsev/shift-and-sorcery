// Multi-chip + Dungeon-Synth DSP engine & step tracker for SHIFT & SORCERY.
// Pure zero-dependency ES module: runs in Node.js (to render music/audio/*.ogg)
// and in browsers (Web Audio preview).
//
// Voices combine dark gothic dungeon-synth textures with crisp chiptune soul:
//   - pulse / gothicLead : PolyBLEP DC-free pulse + warm saw blend, duty macros, delayed vibrato
//   - harpsichord        : cold baroque plucked string/chip hybrid with crisp metallic transient
//   - cathedralOrgan     : multi-rank additive gothic pipe organ (16'/8'/4'/2-2/3'/2') + chorus drift
//   - darkChoir          : lo-fi 90s dungeon-synth formant-filtered vocal pad (Ooh/Aah vowel formants)
//   - tollBell           : inharmonic cavernous cathedral tubular bell (FM ratios 1 / 2.76 / 5.4)
//   - vrc6saw / nesTri   : Konami VRC6 stepped sawtooth & NES 4-bit stepped triangle
//   - dungeonBass        : dark resonant Moog-pulse + warm sub-octave pedal bass
//   - fm / fmBass        : 2-op FM chimes, brass, and growl bass
//   - arp (chord mode)   : phase-continuous 60 Hz hardware chord arpeggiator
//   - drums              : booming war-drums, punchy kicks, dark LFSR snares, frame drums, toms, wind swells
//   - FX                 : cavernous dark stone-hall FDN reverb, tempo-synced ping-pong echo, kick ducking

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
      if (ch === '!') vel = 1.18;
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
    let gate = 0.94;
    let t = tok;
    while (/[!_*]$/.test(t)) {
      const ch = t[t.length - 1];
      t = t.slice(0, -1);
      if (ch === '!') vel = 1.18;
      else if (ch === '_') vel = 0.68;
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

// Fix bug: rest inside parseChordBars should `continue`, not `return`!
// (Rewritten cleanly below.)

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
          if (code.endsWith('!')) { vel = 1.22; code = code.slice(0, -1); }
          else if (code.endsWith('_')) { vel = 0.56; code = code.slice(0, -1); }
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

// Cytomic State-Variable Filter (cached coefficients for speed, stable under modulation)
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

// Authentic 15-bit NES LFSR noise generator (long white & 93-step metallic short mode)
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

  const attack = ch.attack ?? 0.004;
  const decay = ch.decay ?? 0.16;
  const sustain = ch.sustain ?? 0.72;
  const release = ch.release ?? 0.06;
  const vibRate = ch.vibRate ?? 5.2;
  const vibDepth = ch.vibDepth ?? 0.0;
  const vibDelay = ch.vibDelay ?? 0.16;
  const slideTime = ch.slideTime ?? 0.055;
  const detuneRatio = Math.pow(2, (ch.detune ?? 0) / 1200);
  const pwDefault = ch.pw ?? 0.28;
  const pwMacro = ch.pwMacro || null;
  const pwRate = ch.pwRate ?? 60;
  const crushStep = ch.crush ? Math.pow(2, ch.crush - 1) : 0;

  // FM params
  const fmRatio = ch.fmRatio ?? 2.0;
  const fmIndex = ch.fmIndex ?? 2.0;
  const fmDecay = ch.fmDecay ?? 0.16;
  const fmFloor = ch.fmFloor ?? 0.12;
  const fmFb = ch.fmFb ?? 0.15;
  const fmDrive = ch.fmDrive ?? 1.0;

  // Filter env params
  const lpfBase = ch.lpf ?? 12000;
  const lpEnv = ch.lpEnv ?? 0;
  const lpDecay = ch.lpDecay ?? 0.14;
  const lpQ = ch.lpQ ?? 1.1;

  const invDecay = -1 / Math.max(0.005, decay);
  const invRel = -1 / Math.max(0.004, release * 0.35);

  for (const ev of events) {
    const startIdx = Math.floor(ev.step * stepSec * sr);
    const gateDur = Math.max(0.03, ev.durSteps * stepSec * (ch.gateScale ?? 1.0) * ev.gate);
    const totalDur = gateDur + release;
    const endIdx = Math.min(totalSamples, startIdx + Math.ceil(totalDur * sr));
    if (startIdx >= totalSamples || endIdx <= startIdx) continue;

    let phase = 0;
    let phase2 = 0;
    let phase3 = 0;
    let prevMod = 0;
    const targetMidi = ev.midi + (ch.transpose ?? 0);
    const startMidi = ev.slideFrom !== null ? (ev.slideFrom + (ch.transpose ?? 0)) : targetMidi;
    const baseFreq = midiToFreq(targetMidi) * detuneRatio;
    const hasSlide = startMidi !== targetMidi;
    const gateLevel = gateDur < attack
      ? gateDur / Math.max(0.0005, attack)
      : sustain + (1 - sustain) * Math.exp((gateDur - attack) * invDecay);
    const lfsr = ch.type === 'harpsichord' ? new LFSR(0x31a5 + (startIdx & 0xff)) : null;

    for (let i = startIdx; i < endIdx; i++) {
      const age = (i - startIdx) / sr;

      let env;
      if (age < gateDur) {
        if (age < attack) env = age / Math.max(0.0005, attack);
        else env = sustain + (1 - sustain) * Math.exp((age - attack) * invDecay);
      } else {
        env = gateLevel * Math.exp((age - gateDur) * invRel);
      }
      if (env < 0.00025 && age > gateDur) break;

      let freq = baseFreq;
      let pitchMod = 0;
      if (hasSlide && age < slideTime) {
        const u = age / slideTime;
        pitchMod += (startMidi - targetMidi) * (1 - u) * (1 - u);
      }
      if (vibDepth > 0 && age > vibDelay) {
        const vRamp = Math.min(1, (age - vibDelay) / 0.16);
        pitchMod += Math.sin(TWO_PI * vibRate * (age - vibDelay)) * vibDepth * vRamp;
      }
      if (pitchMod !== 0) freq = baseFreq * Math.pow(2, pitchMod / 12);

      const dt = freq / sr;
      phase += dt;
      if (phase >= 1) phase -= Math.floor(phase);

      let sample = 0;
      if (ch.type === 'pulse') {
        const pw = pwMacro ? pwMacro[Math.min(pwMacro.length - 1, Math.floor(age * pwRate))] : pwDefault;
        let v = (phase < pw ? 1 : -1) + polyBlep(phase, dt);
        let p2 = phase - pw; if (p2 < 0) p2 += 1;
        sample = v - polyBlep(p2, dt) - (2 * pw - 1);
      } else if (ch.type === 'gothicLead') {
        // Warm medieval dungeon-synth reed/pulse lead (2 slightly detuned oscillators: pulse + soft saw)
        const pw = pwMacro ? pwMacro[Math.min(pwMacro.length - 1, Math.floor(age * pwRate))] : pwDefault;
        let sq = (phase < pw ? 1 : -1) + polyBlep(phase, dt);
        let p2 = phase - pw; if (p2 < 0) p2 += 1;
        sq -= polyBlep(p2, dt) + (2 * pw - 1);
        phase2 += dt * 1.0038; if (phase2 >= 1) phase2 -= 1;
        const saw = 2 * phase2 - 1 - polyBlep(phase2, dt * 1.0038);
        sample = sq * 0.62 + saw * 0.42;
      } else if (ch.type === 'harpsichord') {
        // Cold baroque dungeon-synth harpsichord: metallic quill pluck + narrow pulse + octave harmonic
        const pw = 0.16;
        let sq = (phase < pw ? 1 : -1) + polyBlep(phase, dt);
        let p2 = phase - pw; if (p2 < 0) p2 += 1;
        sq -= polyBlep(p2, dt) + (2 * pw - 1);
        const saw = 2 * phase - 1 - polyBlep(phase, dt);
        phase2 += dt * 2.002; if (phase2 >= 1) phase2 -= Math.floor(phase2);
        const oct = Math.sin(TWO_PI * phase2) * Math.exp(-age / 0.085);
        const quill = age < 0.014 ? lfsr.next(14000, sr, true) * Math.exp(-age / 0.0035) * 0.35 : 0;
        const decayHarm = Math.exp(-age / 0.22);
        sample = (sq * 0.55 + saw * 0.35) * (0.32 + 0.68 * decayHarm) + oct * 0.28 + quill;
      } else if (ch.type === 'tollBell') {
        // Deep cavernous cathedral tubular bell (classic inharmonic ratios: 1.0, 2.0, 2.756, 5.404)
        phase2 += dt * 2.756; if (phase2 >= 1) phase2 -= Math.floor(phase2);
        phase3 += dt * 5.404; if (phase3 >= 1) phase3 -= Math.floor(phase3);
        const p1 = Math.sin(TWO_PI * phase);
        const p2 = Math.sin(TWO_PI * phase * 2) * 0.55 * Math.exp(-age / 1.1);
        const p3 = Math.sin(TWO_PI * phase2) * 0.42 * Math.exp(-age / 0.65);
        const p4 = Math.sin(TWO_PI * phase3) * 0.22 * Math.exp(-age / 0.22);
        const strike = Math.sin(TWO_PI * phase * 3.98) * 0.35 * Math.exp(-age / 0.045);
        sample = (p1 + p2 + p3 + p4 + strike) * 0.62;
      } else if (ch.type === 'vrc6saw') {
        const clean = 2 * phase - 1 - polyBlep(phase, dt);
        sample = clean * 0.65 + (Math.round(clean * 14) / 14) * 0.35;
      } else if (ch.type === 'nesTri') {
        const raw = phase < 0.5 ? (4 * phase - 1) : (3 - 4 * phase);
        sample = Math.round(raw * 7.5) / 7.5;
      } else if (ch.type === 'dungeonBass') {
        // Deep brooding dark-fantasy analog-chip bass: dark pulse + saw + warm sub-sine
        const saw = 2 * phase - 1 - polyBlep(phase, dt);
        const pw = 0.42;
        let sq = (phase < pw ? 1 : -1) + polyBlep(phase, dt);
        let p2 = phase - pw; if (p2 < 0) p2 += 1;
        sq -= polyBlep(p2, dt) + (2 * pw - 1);
        const sub = Math.sin(TWO_PI * phase);
        sample = sq * 0.44 + saw * 0.36 + sub * 0.52;
      } else if (ch.type === 'fm' || ch.type === 'fmBass') {
        phase2 += dt * fmRatio; if (phase2 >= 1) phase2 -= Math.floor(phase2);
        const modEnv = fmFloor + (1 - fmFloor) * Math.exp(-age / Math.max(0.005, fmDecay));
        const mod = Math.sin(TWO_PI * phase2 + fmFb * prevMod);
        prevMod = mod;
        const fmSig = Math.sin(TWO_PI * phase + fmIndex * modEnv * mod);
        sample = ch.type === 'fmBass' ? (fmSig * 0.68 + Math.sin(TWO_PI * phase) * 0.46) : fmSig;
        if (fmDrive > 1) sample = Math.tanh(sample * fmDrive) / Math.tanh(fmDrive);
      }

      if (crushStep > 0) sample = Math.round(sample * crushStep) / crushStep;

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

// Polyphonic Dungeon-Synth & Chiptune Chord Channel:
//   mode: 'cathedralOrgan' | 'darkChoir' | 'arp' | 'fmOrgan'
function renderChordChannel(events, totalSamples, stepSec, sr, ch) {
  const buf = new Float32Array(totalSamples);
  const hp = ch.hpf ? new SVF() : null;
  const lp = ch.lpf ? new SVF() : null;
  const attack = ch.attack ?? 0.015;
  const decay = ch.decay ?? 0.25;
  const sustain = ch.sustain ?? 0.78;
  const release = ch.release ?? 0.14;
  const arpRate = ch.arpRate ?? 60;
  const pw = ch.pw ?? 0.22;
  const mode = ch.mode ?? 'cathedralOrgan';

  // Formant filters for darkChoir (90s lo-fi dungeon-synth vocal pad "Ooh / Aah")
  const f1 = mode === 'darkChoir' ? new SVF() : null;
  const f2 = mode === 'darkChoir' ? new SVF() : null;
  const f3 = mode === 'darkChoir' ? new SVF() : null;

  for (const ev of events) {
    const startIdx = Math.floor(ev.step * stepSec * sr);
    const gateDur = Math.max(0.04, ev.durSteps * stepSec * ev.gate);
    const totalDur = gateDur + release;
    const endIdx = Math.min(totalSamples, startIdx + Math.ceil(totalDur * sr));
    if (startIdx >= totalSamples || endIdx <= startIdx) continue;

    const midis = ev.midis.map(m => m + (ch.transpose ?? 0));
    const scale = 1 / Math.sqrt(midis.length);
    const gateLevel = gateDur < attack
      ? gateDur / Math.max(0.001, attack)
      : sustain + (1 - sustain) * Math.exp(-(gateDur - attack) / Math.max(0.01, decay));
    const invDec = -1 / Math.max(0.01, decay);
    const invRel = -1 / Math.max(0.01, release * 0.38);

    if (mode === 'arp') {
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
        buf[i] += (v - polyBlep(p2, dt) - (2 * pw - 1)) * env * ev.vel;
      }
    } else if (mode === 'cathedralOrgan') {
      // Multi-rank gothic pipe organ: 16' sub + 8' principal + 4' octave + 2-2/3' nazard + 2' flute + slight pipe detune!
      const freqs = midis.map(m => midiToFreq(m));
      const phA = freqs.map(() => Math.random());
      const phB = freqs.map(() => Math.random());
      for (let i = startIdx; i < endIdx; i++) {
        const age = (i - startIdx) / sr;
        const env = age < gateDur
          ? (age < attack ? age / attack : sustain + (1 - sustain) * Math.exp((age - attack) * invDec))
          : gateLevel * Math.exp((age - gateDur) * invRel);
        if (env < 0.0003 && age > gateDur) break;
        let sum = 0;
        for (let k = 0; k < freqs.length; k++) {
          const dtA = freqs[k] / sr;
          const dtB = dtA * 1.0032; // slight vintage organ rank drift
          phA[k] += dtA; if (phA[k] >= 1) phA[k] -= 1;
          phB[k] += dtB; if (phB[k] >= 1) phB[k] -= 1;
          const p = phA[k] * TWO_PI;
          const q = phB[k] * TWO_PI;
          // Additive pipe organ drawbars
          const organ =
            Math.sin(p * 0.5) * 0.28 +     // 16' sub pipe
            Math.sin(p) * 0.52 +           // 8' principal
            Math.sin(q * 2) * 0.34 +       // 4' octave (detuned)
            Math.sin(p * 3) * 0.20 +       // 2-2/3' gothic twelfth
            Math.sin(q * 4) * 0.14;        // 2' upper brilliance
          sum += organ;
        }
        buf[i] += Math.tanh(sum * scale * 0.95) * env * ev.vel;
      }
    } else if (mode === 'darkChoir') {
      // Haunting 90s Dungeon-Synth dark choir / Mellotron pad (detuned saw pair per note -> vocal formants)
      const freqs = midis.map(m => midiToFreq(m));
      const ph1 = freqs.map(() => Math.random());
      const ph2 = freqs.map(() => Math.random());
      for (let i = startIdx; i < endIdx; i++) {
        const age = (i - startIdx) / sr;
        const env = age < gateDur
          ? (age < attack ? age / attack : sustain + (1 - sustain) * Math.exp((age - attack) * invDec))
          : gateLevel * Math.exp((age - gateDur) * invRel);
        if (env < 0.0003 && age > gateDur) break;
        // Slow eerie choral vibrato
        const vib = 1 + Math.sin(TWO_PI * 4.2 * age) * 0.0035;
        let sum = 0;
        for (let k = 0; k < freqs.length; k++) {
          const dt1 = (freqs[k] * vib) / sr;
          const dt2 = dt1 * 1.0065;
          ph1[k] += dt1; if (ph1[k] >= 1) ph1[k] -= 1;
          ph2[k] += dt2; if (ph2[k] >= 1) ph2[k] -= 1;
          sum += (2 * ph1[k] - 1) + (2 * ph2[k] - 1);
        }
        buf[i] += sum * 0.5 * scale * env * ev.vel;
      }
    } else if (mode === 'fmOrgan') {
      const freqs = midis.map(m => midiToFreq(m));
      const phs = freqs.map(() => 0);
      const mphs = freqs.map(() => 0);
      const fmRatio = ch.fmRatio ?? 2.0;
      const fmIndex = ch.fmIndex ?? 1.65;
      const fmDecay = ch.fmDecay ?? 0.24;
      for (let i = startIdx; i < endIdx; i++) {
        const age = (i - startIdx) / sr;
        const env = age < gateDur
          ? (age < attack ? age / attack : sustain + (1 - sustain) * Math.exp((age - attack) * invDec))
          : gateLevel * Math.exp((age - gateDur) * invRel);
        const modEnv = 0.28 + 0.72 * Math.exp(-age / fmDecay);
        let sum = 0;
        for (let k = 0; k < freqs.length; k++) {
          const dt = freqs[k] / sr;
          phs[k] += dt; if (phs[k] >= 1) phs[k] -= 1;
          mphs[k] += dt * fmRatio; if (mphs[k] >= 1) mphs[k] -= 1;
          sum += Math.sin(TWO_PI * phs[k] + fmIndex * modEnv * Math.sin(TWO_PI * mphs[k]));
        }
        buf[i] += sum * scale * env * ev.vel;
      }
    }
  }

  // Apply choir vocal formants across the full pad buffer (smooth, click-free)
  if (mode === 'darkChoir') {
    const vowel = ch.vowel ?? 'ooh';
    const [cf1, cf2, cf3] = vowel === 'aah' ? [620, 1120, 2450] : [380, 820, 2250];
    for (let i = 0; i < totalSamples; i++) {
      const x = buf[i];
      const v = f1.process(x, cf1, 3.2, sr, 'bp') * 1.15
              + f2.process(x, cf2, 4.0, sr, 'bp') * 0.72
              + f3.process(x, cf3, 5.0, sr, 'bp') * 0.28;
      buf[i] = v;
    }
  }

  if (hp || lp) {
    for (let i = 0; i < totalSamples; i++) {
      let x = buf[i];
      if (hp) x = hp.process(x, ch.hpf, 0.707, sr, 'hp');
      if (lp) x = lp.process(x, ch.lpf, ch.lpQ ?? 0.85, sr, 'lp');
      buf[i] = x;
    }
  }
  return buf;
}

// --- Dungeon War-Drums & Dark Chiptune Kit ---

function renderDrums(hits, totalSamples, stepSec, sr, opts = {}) {
  const L = new Float32Array(totalSamples);
  const R = new Float32Array(totalSamples);
  const revSendL = new Float32Array(totalSamples);
  const revSendR = new Float32Array(totalSamples);
  const kickTimes = [];
  const kitPitch = opts.pitchScale ?? 1.0;

  for (const hit of hits) {
    const startIdx = Math.floor(hit.step * stepSec * sr);
    if (startIdx >= totalSamples) continue;
    const code = hit.code;
    const vel = hit.vel;

    if (code === 'K' || code === 'H') {
      // Punchy dark kick (tight low body + subtle crisp click)
      kickTimes.push(startIdx);
      const heavy = code === 'H';
      const dur = heavy ? 0.28 : 0.21;
      const endIdx = Math.min(totalSamples, startIdx + Math.ceil(dur * sr));
      const fStart = (heavy ? 215 : 185) * kitPitch;
      const fEnd = (heavy ? 41 : 46) * kitPitch;
      const pDecay = heavy ? 0.048 : 0.040;
      const lfsr = new LFSR(0x1357);
      let phase = 0;
      const amp = (heavy ? 1.16 : 0.98) * vel;

      for (let i = startIdx; i < endIdx; i++) {
        const age = (i - startIdx) / sr;
        const freq = fEnd + (fStart - fEnd) * Math.exp(-age / pDecay);
        phase += freq / sr; if (phase >= 1) phase -= 1;
        const tri = phase < 0.5 ? (4 * phase - 1) : (3 - 4 * phase);
        const body = Math.sin(TWO_PI * phase) * 0.78 + tri * 0.22;
        const bodyEnv = Math.exp(-age / (heavy ? 0.105 : 0.075)) * Math.min(1, age / 0.0015);
        const click = age < 0.012 ? lfsr.next(14000, sr, false) * Math.exp(-age / 0.0028) * 0.30 : 0;
        const s = Math.tanh((body * bodyEnv + click) * 1.4) * amp;
        L[i] += s; R[i] += s;
      }
    } else if (code === 'D') {
      // Massive Cavernous Dungeon War-Drum / Concert Bass Drum (sends into stone reverb!)
      kickTimes.push(startIdx);
      const dur = 0.55;
      const endIdx = Math.min(totalSamples, startIdx + Math.ceil(dur * sr));
      const lfsr = new LFSR(0x2841);
      const lp = new SVF();
      let phase = 0;
      const amp = 1.05 * vel;
      for (let i = startIdx; i < endIdx; i++) {
        const age = (i - startIdx) / sr;
        const freq = 39 + 76 * Math.exp(-age / 0.085);
        phase += freq / sr; if (phase >= 1) phase -= 1;
        const skin = lp.process(lfsr.next(4200, sr, false), 420, 1.1, sr, 'lp') * Math.exp(-age / 0.09) * 0.55;
        const boom = Math.sin(TWO_PI * phase) * Math.exp(-age / 0.21) * Math.min(1, age / 0.004);
        const s = Math.tanh((boom + skin) * 1.35) * amp;
        L[i] += s; R[i] += s;
        revSendL[i] += s * 0.45; revSendR[i] += s * 0.45;
      }
    } else if (code === 'f') {
      // Medieval Frame Drum / Ritual Hand-Drum (hollow woody resonance + stone room)
      const dur = 0.24;
      const endIdx = Math.min(totalSamples, startIdx + Math.ceil(dur * sr));
      const lfsr = new LFSR(0x5219 + (startIdx & 0x7f));
      const bp = new SVF();
      let phase = 0;
      const amp = 0.64 * vel;
      const pan = -0.24;
      const gL = Math.cos((pan + 1) * Math.PI * 0.25), gR = Math.sin((pan + 1) * Math.PI * 0.25);
      for (let i = startIdx; i < endIdx; i++) {
        const age = (i - startIdx) / sr;
        const freq = 108 + 52 * Math.exp(-age / 0.032);
        phase += freq / sr; if (phase >= 1) phase -= 1;
        const shell = Math.sin(TWO_PI * phase) * Math.exp(-age / 0.085);
        const tap = bp.process(lfsr.next(6800, sr, false), 680, 1.8, sr, 'bp') * Math.exp(-age / 0.038) * 0.55;
        const s = (shell * 0.8 + tap) * amp;
        L[i] += s * gL; R[i] += s * gR;
        revSendL[i] += s * gL * 0.35; revSendR[i] += s * gR * 0.35;
      }
    } else if (code === 'S' || code === 'g' || code === 'r') {
      // Dark Gothic Chiptune Snare (warmer body + lower-clock crunchy LFSR noise + subtle hall tail)
      const ghost = code === 'g';
      const rim = code === 'r';
      const dur = rim ? 0.095 : ghost ? 0.14 : 0.26;
      const endIdx = Math.min(totalSamples, startIdx + Math.ceil(dur * sr));
      const lfsr = new LFSR(0x4a21 + (startIdx & 0xff));
      const lfsrMetal = new LFSR(0x2b11);
      const hp = new SVF();
      const lp = new SVF();
      let phase = 0;
      const amp = (rim ? 0.44 : ghost ? 0.34 : 0.84) * vel;
      const pan = ghost ? -0.15 : rim ? 0.22 : 0.0;
      const gL = Math.cos((pan + 1) * Math.PI * 0.25);
      const gR = Math.sin((pan + 1) * Math.PI * 0.25);

      for (let i = startIdx; i < endIdx; i++) {
        const age = (i - startIdx) / sr;
        const fBody = rim ? 480 : (138 + 145 * Math.exp(-age / 0.018));
        phase += fBody / sr; if (phase >= 1) phase -= 1;
        const body = Math.sin(TWO_PI * phase) * Math.exp(-age / (rim ? 0.018 : 0.052)) * (rim ? 0.68 : 0.64);
        const nzLong = lfsr.next(rim ? 12000 : 9600, sr, false);
        const nzShort = lfsrMetal.next(7800, sr, true);
        let nz = hp.process(nzLong * 0.85 + nzShort * 0.2, rim ? 1400 : 750, 0.85, sr, 'hp');
        nz = lp.process(nz, rim ? 4800 : 5400, 0.8, sr, 'lp');
        const nzEnv = Math.exp(-age / (rim ? 0.028 : ghost ? 0.050 : 0.105));
        const s = Math.tanh((body + nz * 0.95 * nzEnv) * 1.28) * amp;
        L[i] += s * gL; R[i] += s * gR;
        if (!ghost) { revSendL[i] += s * gL * 0.28; revSendR[i] += s * gR * 0.28; }
      }
    } else if (code === 'h' || code === 'o' || code === 'm') {
      // Dark Lo-Fi LFSR Hats & Metallic Chains (darker cutoff so they sit organically with organ/choir)
      const open = code === 'o';
      const metal = code === 'm';
      const dur = open ? 0.26 : metal ? 0.12 : 0.055;
      const endIdx = Math.min(totalSamples, startIdx + Math.ceil(dur * sr));
      const lfsr = new LFSR(0x6c91 + (startIdx & 0x3f));
      const hp = new SVF();
      const lp = new SVF();
      const amp = (open ? 0.26 : metal ? 0.22 : 0.20) * vel;
      const pan = metal ? -0.35 : 0.28;
      const gL = Math.cos((pan + 1) * Math.PI * 0.25);
      const gR = Math.sin((pan + 1) * Math.PI * 0.25);
      const clock = metal ? 9000 : open ? 15500 : 17500;

      for (let i = startIdx; i < endIdx; i++) {
        const age = (i - startIdx) / sr;
        let nz = hp.process(lfsr.next(clock, sr, metal), metal ? 2600 : 5600, metal ? 1.4 : 0.85, sr, 'hp');
        nz = lp.process(nz, 10500, 0.75, sr, 'lp');
        const s = nz * Math.exp(-age / (open ? 0.09 : metal ? 0.036 : 0.018)) * amp;
        L[i] += s * gL; R[i] += s * gR;
      }
    } else if (code === 'C') {
      // Dark Shimmering Gong-Crash (sends into stone reverb)
      const dur = 1.55;
      const endIdx = Math.min(totalSamples, startIdx + Math.ceil(dur * sr));
      const lfsrL = new LFSR(0x5a13), lfsrR = new LFSR(0x3f95);
      const hpL = new SVF(), hpR = new SVF(), lpL = new SVF(), lpR = new SVF();
      const amp = 0.30 * vel;
      for (let i = startIdx; i < endIdx; i++) {
        const age = (i - startIdx) / sr;
        const clock = 14000 - 3500 * Math.min(1, age);
        const nL = lfsrL.next(clock, sr, false) * 0.78 + lfsrL.next(9200, sr, true) * 0.22;
        const nR = lfsrR.next(clock * 1.03, sr, false) * 0.78 + lfsrR.next(9500, sr, true) * 0.22;
        const env = Math.exp(-age / 0.45) * Math.min(1, age / 0.008);
        const sL = lpL.process(hpL.process(nL, 2800, 0.8, sr, 'hp'), 8200, 0.75, sr, 'lp') * env * amp;
        const sR = lpR.process(hpR.process(nR, 2900, 0.8, sr, 'hp'), 8200, 0.75, sr, 'lp') * env * amp;
        L[i] += sL; R[i] += sR;
        revSendL[i] += sL * 0.4; revSendR[i] += sR * 0.4;
      }
    } else if (code === 't1' || code === 't2' || code === 't3' || code === 't4') {
      // Deep Tuned Dungeon Timpani / Toms
      const map = { t1: [240, 118, -0.35], t2: [185, 92, -0.12], t3: [142, 70, 0.14], t4: [108, 52, 0.36] };
      const [f0, f1, pan] = map[code];
      const dur = 0.28;
      const endIdx = Math.min(totalSamples, startIdx + Math.ceil(dur * sr));
      const gL = Math.cos((pan + 1) * Math.PI * 0.25), gR = Math.sin((pan + 1) * Math.PI * 0.25);
      const lfsr = new LFSR(0x2199);
      let phase = 0;
      const amp = 0.78 * vel;
      for (let i = startIdx; i < endIdx; i++) {
        const age = (i - startIdx) / sr;
        const freq = f1 + (f0 - f1) * Math.exp(-age / 0.055);
        phase += freq / sr; if (phase >= 1) phase -= 1;
        const rawTri = phase < 0.5 ? (4 * phase - 1) : (3 - 4 * phase);
        const tri = Math.round(rawTri * 7.5) / 7.5;
        const env = Math.exp(-age / 0.095);
        const slap = age < 0.016 ? lfsr.next(8000, sr, false) * Math.exp(-age / 0.005) * 0.26 : 0;
        const s = (tri * 0.75 + Math.sin(TWO_PI * phase) * 0.35) * env * amp + slap * amp;
        L[i] += s * gL; R[i] += s * gR;
        revSendL[i] += s * gL * 0.32; revSendR[i] += s * gR * 0.32;
      }
    } else if (code === 'R' || code === 'R2' || code === 'W') {
      // Dark Dungeon Wind / Reverse-Cymbal Swell ('R' = 1 bar, 'R2'/'W' = 2 bars)
      const dur = (code === 'R' ? 16 : 32) * stepSec;
      const endIdx = Math.min(totalSamples, startIdx + Math.ceil(dur * sr));
      const lfsrL = new LFSR(0x7103), lfsrR = new LFSR(0x5917);
      const bpL = new SVF(), bpR = new SVF();
      const darkWind = code === 'W';
      const amp = (darkWind ? 0.34 : 0.36) * vel;
      for (let i = startIdx; i < endIdx; i++) {
        const u = (i - startIdx) / (dur * sr);
        const fc = darkWind ? (280 * Math.pow(10, u * u)) : (320 * Math.pow(16, u * u));
        const env = Math.pow(u, 1.9) * (1 - Math.max(0, (u - 0.96) / 0.04));
        const sL = bpL.process(lfsrL.next(5500 + 11000 * u, sr, false), fc, 1.6, sr, 'bp') * env * amp;
        const sR = bpR.process(lfsrR.next(5700 + 11000 * u, sr, false), fc * 1.04, 1.6, sr, 'bp') * env * amp;
        L[i] += sL; R[i] += sR;
        revSendL[i] += sL * 0.5; revSendR[i] += sR * 0.5;
      }
    }
  }

  return { L, R, revSendL, revSendR, kickTimes };
}

// --- Stereo Effects: Ping-Pong Echo & Cavernous Stone-Hall Cathedral Reverb ---

function applyPingPongDelay(sendL, sendR, delaySecL, delaySecR, feedback, sr) {
  const n = sendL.length;
  const outL = new Float32Array(n);
  const outR = new Float32Array(n);
  const dL = Math.max(1, Math.round(delaySecL * sr));
  const dR = Math.max(1, Math.round(delaySecR * sr));
  const bufL = new Float32Array(dL);
  const bufR = new Float32Array(dR);
  const lpL = new SVF(), lpR = new SVF(), hpL = new SVF(), hpR = new SVF();
  let idxL = 0, idxR = 0;

  for (let i = 0; i < n; i++) {
    const tapL = bufL[idxL], tapR = bufR[idxR];
    outL[i] = tapL; outR[i] = tapR;
    bufL[idxL] = hpL.process(lpL.process(sendL[i] + tapR * feedback, 3200, 0.75, sr, 'lp'), 260, 0.707, sr, 'hp');
    bufR[idxR] = hpR.process(lpR.process(sendR[i] + tapL * feedback, 3000, 0.75, sr, 'lp'), 260, 0.707, sr, 'hp');
    if (++idxL >= dL) idxL = 0;
    if (++idxR >= dR) idxR = 0;
  }
  return { L: outL, R: outR };
}

// Lush Dark Stone-Hall Cathedral FDN Reverb (keeps lows clean and highs warm & misty)
function applyCathedralReverb(sendL, sendR, sr, decayGain = 0.72) {
  const n = sendL.length;
  const delays = [
    Math.round(0.0373 * sr),
    Math.round(0.0531 * sr),
    Math.round(0.0719 * sr),
    Math.round(0.0977 * sr),
  ];
  const bufs = delays.map(d => new Float32Array(d));
  const idxs = [0, 0, 0, 0];
  const lp = [new SVF(), new SVF(), new SVF(), new SVF()];
  const hpL = new SVF(), hpR = new SVF();
  const outL = new Float32Array(n);
  const outR = new Float32Array(n);

  for (let i = 0; i < n; i++) {
    const d0 = bufs[0][idxs[0]];
    const d1 = bufs[1][idxs[1]];
    const d2 = bufs[2][idxs[2]];
    const d3 = bufs[3][idxs[3]];
    const h0 = 0.5 * (d0 + d1 + d2 + d3);
    const h1 = 0.5 * (d0 - d1 + d2 - d3);
    const h2 = 0.5 * (d0 + d1 - d2 - d3);
    const h3 = 0.5 * (d0 - d1 - d2 + d3);
    bufs[0][idxs[0]] = lp[0].process(sendL[i] + h0 * decayGain, 2400, 0.7, sr, 'lp');
    bufs[1][idxs[1]] = lp[1].process(sendR[i] + h1 * decayGain, 2200, 0.7, sr, 'lp');
    bufs[2][idxs[2]] = lp[2].process(sendL[i] * 0.65 + sendR[i] * 0.35 + h2 * decayGain, 2100, 0.7, sr, 'lp');
    bufs[3][idxs[3]] = lp[3].process(sendR[i] * 0.65 + sendL[i] * 0.35 + h3 * decayGain, 2350, 0.7, sr, 'lp');
    for (let k = 0; k < 4; k++) if (++idxs[k] >= delays[k]) idxs[k] = 0;
    outL[i] = hpL.process((d0 + d2) * 0.52, 165, 0.707, sr, 'hp');
    outR[i] = hpR.process((d1 + d3) * 0.52, 165, 0.707, sr, 'hp');
  }
  return { L: outL, R: outR };
}

function buildDuckCurve(kickTimes, totalSamples, sr) {
  const curve = new Float32Array(totalSamples);
  curve.fill(1.0);
  const att = Math.max(1, Math.round(0.003 * sr));
  const rel = Math.round(0.095 * sr);
  for (const kIdx of kickTimes) {
    const end = Math.min(totalSamples, kIdx + att + rel);
    for (let i = kIdx; i < end; i++) {
      const d = i - kIdx;
      const dip = d < att ? (d / att) : Math.exp(-(d - att) / (rel * 0.44));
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
    const revSend = ch.reverbSend ?? 0;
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
      if (revSend > 0) {
        revSendL[i] += v * gL * revSend;
        revSendR[i] += v * gR * revSend;
      }
      if (echoGain > 0 && i >= echoDelaySamples) {
        const ev = mono[i - echoDelaySamples] * duck;
        synthL[i] += ev * eL;
        synthR[i] += ev * eR;
      }
    }
  }

  // 3. Tempo-synced stereo ping-pong echo
  const delayed = applyPingPongDelay(
    delSendL, delSendR,
    (track.delayStepsL ?? 3) * stepSec,
    (track.delayStepsR ?? 6) * stepSec,
    track.delayFeedback ?? 0.34,
    sr
  );

  // 4. Cavernous dark cathedral stone-hall reverb
  const reverb = applyCathedralReverb(revSendL, revSendR, sr, track.reverbDecay ?? 0.72);
  const revMix = track.reverbWet ?? 0.38;

  // 5. Extract second pass (seamless loop wrap) and combine warm synth/reverb + crisp drums
  const startOff = passes > 1 ? loopSamples : 0;
  const preL = new Float32Array(loopSamples);
  const preR = new Float32Array(loopSamples);
  for (let i = 0; i < loopSamples; i++) {
    const j = startOff + i;
    const sL = Math.tanh((synthL[j] + delayed.L[j] + reverb.L[j] * revMix) * 0.88) / 0.88;
    const sR = Math.tanh((synthR[j] + delayed.R[j] + reverb.R[j] * revMix) * 0.88) / 0.88;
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

  // 7. Clean brickwall peak limiter at -1.0 dBFS (0.891)
  const finalL = new Float32Array(loopSamples);
  const finalR = new Float32Array(loopSamples);
  const ceil = 0.891;
  let envLim = 1.0;
  const relCoeff = Math.exp(-1 / (0.050 * sr));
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
