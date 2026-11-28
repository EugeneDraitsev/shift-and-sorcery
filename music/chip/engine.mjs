// Chip + chamber-orchestra synthesizer and step tracker for SHIFT & SORCERY.
// Zero dependencies: a plain ES module. render.mjs uses it in Node to turn music/chip/NN-*.mjs into music/audio/*.ogg.
//
// Nothing is sampled. The voices are band-limited pulse / triangle / saw oscillators, plucked strings
// (Karplus-Strong), struck bars and bells (modal), a formant choir, filtered-saw brass, a breathy flute, timpani and
// a kit made of noise. They go through a tempo-synced ping-pong delay, a 16-line feedback-delay-network hall and a
// look-ahead limiter. Every layer is balanced to the level of its role (the same targets music/tools/mix.mjs uses
// for the Strudel sketches), so a track written here sits next to the others without being mixed by ear.
//
// A track is `{ bpm, bars, beatsPerBar, stepsPerBar, drums, channels }`. A channel's `bars` is one string per bar,
// one token per step:
//   C5      a note            C4,Eb4,G4  several notes at once        A4>C5  slide into C5 from A4
//   -       hold              .          rest                         C5+D5  split the step (trills, grace notes)
//   !  louder     _  softer     *  staccato     '  tongue / change the bow inside a legato line

const TAU = Math.PI * 2;
const clamp = (x, lo, hi) => (x < lo ? lo : x > hi ? hi : x);
const toDb = v => 20 * Math.log10(Math.max(v, 1e-9));
const fromDb = d => 10 ** (d / 20);

function hashStr(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function mulberry(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

// ---------- notes and patterns ----------

const NOTE_BASE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
export function noteToMidi(str) {
  const m = /^([A-Ga-g])([#b]?)(-?\d)$/.exec(str);
  if (!m) throw new Error(`bad note "${str}"`);
  return (parseInt(m[3], 10) + 1) * 12 + NOTE_BASE[m[1].toUpperCase()] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0);
}
export const midiToFreq = m => 440 * 2 ** ((m - 69) / 12);

function splitBar(raw, spb, where) {
  if (!raw || raw.trim() === '' || raw.trim() === '.') return new Array(spb).fill('.');
  const toks = raw.replace(/\|/g, ' ').trim().split(/\s+/);
  if (toks.length !== spb) throw new Error(`${where}: ${toks.length} steps, expected ${spb}: "${raw}"`);
  return toks;
}

export function parseBars(bars, spb, name = '?') {
  const events = [];
  let active = null, lastEnd = -1;
  const push = (tok, pos, len) => {
    if (tok === '-') { if (active) { active.durSteps += len; lastEnd = active.step + active.durSteps; } return; }
    if (tok === '.' || tok === '~') { active = null; return; }
    if (tok.includes('+')) { const subs = tok.split('+'); subs.forEach((s, i) => push(s, pos + i * len / subs.length, len / subs.length)); return; }
    let t = tok, vel = 1, stac = false, artic = false;
    for (;;) {
      const c = t[t.length - 1];
      if (c === '!') vel *= 1.18; else if (c === '_') vel *= 0.7; else if (c === '*') stac = true; else if (c === "'") artic = true; else break;
      t = t.slice(0, -1);
    }
    let slideFrom = null;
    if (t.includes('>')) { const [a, b] = t.split('>'); slideFrom = noteToMidi(a); t = b; }
    const ev = { step: pos, durSteps: len, midis: t.split(',').map(noteToMidi), vel, stac, artic, slideFrom, contig: Math.abs(pos - lastEnd) < 1e-6 };
    events.push(ev); active = ev; lastEnd = pos + len;
  };
  bars.forEach((raw, b) => splitBar(raw, spb, `${name} bar ${b + 1}`).forEach((tok, s) => push(tok, b * spb + s, 1)));
  return events;
}

export function parseDrums(lanes, spb, name = 'drums') {
  const hits = [];
  lanes.forEach((bars, li) => {
    let active = null;
    bars.forEach((raw, b) => splitBar(raw, spb, `${name} lane ${li + 1} bar ${b + 1}`).forEach((tok, s) => {
      if (tok === '-') { if (active) active.durSteps += 1; return; }
      active = null;
      if (tok === '.' || tok === '~') return;
      const subs = tok.split('+');
      subs.forEach((raw2, k) => {
        let code = raw2, vel = 1;
        if (code === '.' || code === '~') return;
        for (;;) { const c = code[code.length - 1]; if (c === '!') vel *= 1.2; else if (c === '_') vel *= 0.62; else break; code = code.slice(0, -1); }
        if (!DRUM_GROUP[code]) throw new Error(`${name} lane ${li + 1} bar ${b + 1}: unknown drum "${raw2}"`);
        active = { step: b * spb + s + k / subs.length, durSteps: 1 / subs.length, code, vel };
        hits.push(active);
      });
    }));
  });
  return hits.sort((a, b) => a.step - b.step);
}

// ---------- DSP building blocks ----------

function polyBlep(t, dt) {
  if (t < dt) { const x = t / dt; return x + x - x * x - 1; }
  if (t > 1 - dt) { const x = (t - 1) / dt; return x * x + x + x + 1; }
  return 0;
}

// Zero-delay-feedback state-variable filter (stable when the cutoff moves every sample)
class SVF {
  constructor() { this.a = 0; this.b = 0; this.fc = -1; this.q = -1; this.k = 1; this.a1 = 0; this.a2 = 0; this.a3 = 0; }
  set(fc, q, sr) {
    fc = fc < 16 ? 16 : fc > sr * 0.45 ? sr * 0.45 : fc; q = q < 0.5 ? 0.5 : q;
    if (fc === this.fc && q === this.q) return;
    this.fc = fc; this.q = q;
    const g = Math.tan(Math.PI * fc / sr);
    this.k = 1 / q; this.a1 = 1 / (1 + g * (g + this.k)); this.a2 = g * this.a1; this.a3 = g * this.a2;
  }
  lp(x) { const v3 = x - this.b, v1 = this.a1 * this.a + this.a2 * v3, v2 = this.b + this.a2 * this.a + this.a3 * v3; this.a = 2 * v1 - this.a; this.b = 2 * v2 - this.b; return v2; }
  hp(x) { const v3 = x - this.b, v1 = this.a1 * this.a + this.a2 * v3, v2 = this.b + this.a2 * this.a + this.a3 * v3; this.a = 2 * v1 - this.a; this.b = 2 * v2 - this.b; return x - this.k * v1 - v2; }
  bp(x) { const v3 = x - this.b, v1 = this.a1 * this.a + this.a2 * v3, v2 = this.b + this.a2 * this.a + this.a3 * v3; this.a = 2 * v1 - this.a; this.b = 2 * v2 - this.b; return this.k * v1; }   // unity gain at the centre
}

// RBJ peaking / shelving biquad for the fixed equalisers
class Biquad {
  constructor(type, f, q, gainDb, sr) {
    const A = 10 ** (gainDb / 40), w = TAU * f / sr, c = Math.cos(w), s = Math.sin(w), al = s / (2 * q);
    let b0, b1, b2, a0, a1, a2;
    if (type === 'peak') { b0 = 1 + al * A; b1 = -2 * c; b2 = 1 - al * A; a0 = 1 + al / A; a1 = -2 * c; a2 = 1 - al / A; }
    else if (type === 'loshelf') { const r = 2 * Math.sqrt(A) * al; b0 = A * (A + 1 - (A - 1) * c + r); b1 = 2 * A * (A - 1 - (A + 1) * c); b2 = A * (A + 1 - (A - 1) * c - r); a0 = A + 1 + (A - 1) * c + r; a1 = -2 * (A - 1 + (A + 1) * c); a2 = A + 1 + (A - 1) * c - r; }
    else { const r = 2 * Math.sqrt(A) * al; b0 = A * (A + 1 + (A - 1) * c + r); b1 = -2 * A * (A - 1 + (A + 1) * c); b2 = A * (A + 1 + (A - 1) * c - r); a0 = A + 1 - (A - 1) * c + r; a1 = 2 * (A - 1 - (A + 1) * c); a2 = A + 1 - (A - 1) * c - r; }
    this.b0 = b0 / a0; this.b1 = b1 / a0; this.b2 = b2 / a0; this.a1 = a1 / a0; this.a2 = a2 / a0; this.x1 = 0; this.x2 = 0; this.y1 = 0; this.y2 = 0;
  }
  run(x) { const y = this.b0 * x + this.b1 * this.x1 + this.b2 * this.x2 - this.a1 * this.y1 - this.a2 * this.y2; this.x2 = this.x1; this.x1 = x; this.y2 = this.y1; this.y1 = y; return y; }
}

function adsr(age, gate, a, d, s, r) {
  if (age < gate) return age < a ? age / a : s + (1 - s) * Math.exp(-(age - a) / d);
  const lv = gate < a ? gate / a : s + (1 - s) * Math.exp(-(gate - a) / d);
  return lv * Math.exp(-(age - gate) / r);
}
const panGains = pan => [Math.cos((pan + 1) * Math.PI / 4) * Math.SQRT2, Math.sin((pan + 1) * Math.PI / 4) * Math.SQRT2];   // 1, 1 in the centre

// ---------- voices with an envelope: one oscillator per note, or one per slurred phrase ----------
// A voice is { init, note?, tick }. tick leaves a stereo sample in st.l / st.r; the envelope, the velocity, legato,
// glides, slides, vibrato and the buzzing arpeggio of a chord are handled here, the same for every voice.

const VOICE = {};

VOICE.pulse = {   // the chip lead and its relatives: duty cycle, duty sweep, pulse-width modulation, a detuned twin, a sub-octave
  init(ch) { return { p: 0, p2: 0.37, ps: 0, pw: ch.pw ?? 0.5, det: ch.detune ? 2 ** (ch.detune / 1200) : 0, l: 0, r: 0 }; },
  note(st, ch, ev) { st.pw = ch.pwByBar ? ch.pwByBar(ev.bar) : (ch.pw ?? 0.5); },
  tick(st, ch, f, dt, nAge, t) {
    let pw = st.pw;
    if (ch.pwm) pw += ch.pwm.depth * Math.sin(TAU * ch.pwm.rate * t);
    if (ch.pwEnv) pw += (ch.pwEnv.from - st.pw) * Math.exp(-nAge / ch.pwEnv.time);
    pw = pw < 0.04 ? 0.04 : pw > 0.96 ? 0.96 : pw;
    st.p += dt; if (st.p >= 1) st.p -= 1;
    let q = st.p - pw; if (q < 0) q += 1;
    let v = (st.p < pw ? 1 : -1) + polyBlep(st.p, dt) - polyBlep(q, dt) - (2 * pw - 1);
    if (ch.sub) { st.ps += dt * 0.5; if (st.ps >= 1) st.ps -= 1; v += (st.ps < 0.5 ? 4 * st.ps - 1 : 3 - 4 * st.ps) * ch.sub; }
    if (st.det) {
      const d2 = dt * st.det; st.p2 += d2; if (st.p2 >= 1) st.p2 -= 1;
      let q2 = st.p2 - pw; if (q2 < 0) q2 += 1;
      const v2 = (st.p2 < pw ? 1 : -1) + polyBlep(st.p2, d2) - polyBlep(q2, d2) - (2 * pw - 1), w = ch.width ?? 0.6;
      st.l = (v * (1 + w) + v2 * (1 - w)) * 0.5; st.r = (v * (1 - w) + v2 * (1 + w)) * 0.5;
    } else st.l = st.r = v;
  },
};

VOICE.tri = {   // a triangle; `oct` adds a glassy octave that fades (the music-box hook of the menu)
  init() { return { p: 0, p2: 0, l: 0, r: 0 }; },
  tick(st, ch, f, dt, nAge) {
    st.p += dt; if (st.p >= 1) st.p -= 1;
    let v = st.p < 0.5 ? 4 * st.p - 1 : 3 - 4 * st.p;
    if (ch.steps) v = Math.round(v * ch.steps) / ch.steps;
    if (ch.oct) { st.p2 += dt * 2.003; if (st.p2 >= 1) st.p2 -= 1; v = v * 0.75 + Math.sin(TAU * st.p2) * ch.oct * (0.4 + 0.6 * Math.exp(-nAge / 0.18)); }
    st.l = st.r = v;
  },
};

VOICE.fm = {   // two operators, the sound of an AdLib card under a text-mode game: bells, organs, plucked basses, reedy leads
  init(ch) { return { pc: 0, pm: 0, pc2: 0.31, pm2: 0.17, fb: 0, fb2: 0, det: ch.detune ? 2 ** (ch.detune / 1200) : 0, l: 0, r: 0 }; },
  tick(st, ch, f, dt, nAge, t, vel) {
    const sus = ch.indexSustain ?? 0.3, ratio = ch.ratio ?? 1, car = ch.carrier ?? 1, fbk = ch.feedback ?? 0;
    const key = f > (ch.keyScale ?? 700) ? ((ch.keyScale ?? 700) / f) ** 0.7 : 1;   // high notes are modulated less, so nothing folds back from above the top
    const idx = (ch.index ?? 2) * key * (ch.indexVel === false ? 1 : 0.45 + 0.55 * vel) * (sus + (1 - sus) * Math.exp(-nAge / (ch.indexDecay ?? 0.15)));
    st.pm += dt * ratio; if (st.pm >= 1) st.pm -= Math.floor(st.pm);
    const m = Math.sin(TAU * st.pm + fbk * st.fb);
    st.fb = 0.5 * (st.fb + m);
    st.pc += dt * car; if (st.pc >= 1) st.pc -= Math.floor(st.pc);
    const v = Math.sin(TAU * st.pc + idx * m);
    if (st.det) {
      const d2 = dt * st.det;
      st.pm2 += d2 * ratio; if (st.pm2 >= 1) st.pm2 -= Math.floor(st.pm2);
      const m2 = Math.sin(TAU * st.pm2 + fbk * st.fb2);
      st.fb2 = 0.5 * (st.fb2 + m2);
      st.pc2 += d2 * car; if (st.pc2 >= 1) st.pc2 -= Math.floor(st.pc2);
      const v2 = Math.sin(TAU * st.pc2 + idx * m2), w = ch.width ?? 0.7;
      st.l = (v * (1 + w) + v2 * (1 - w)) * 0.5; st.r = (v * (1 - w) + v2 * (1 + w)) * 0.5;
    } else st.l = st.r = v;
  },
};

VOICE.bass = {   // the menu's bass: a pulse with a sine under it, through a resonant filter that snaps shut on every note
  init(ch, rnd, ctx) { return { p: 0, f: new SVF(), fc: 400, c: 0, sr: ctx.sr, l: 0, r: 0 }; },
  note(st) { st.c = 0; },
  tick(st, ch, f, dt, nAge, t, vel) {
    st.p += dt; if (st.p >= 1) st.p -= 1;
    const pw = ch.pw ?? 0.4;
    let q = st.p - pw; if (q < 0) q += 1;
    const v = (st.p < pw ? 1 : -1) + polyBlep(st.p, dt) - polyBlep(q, dt) - (2 * pw - 1);
    if ((st.c++ & 7) === 0) { st.fc = (ch.lpf ?? 380) + (ch.lpEnv ?? 1350) * vel * Math.exp(-nAge / (ch.lpDecay ?? 0.14)); st.f.set(st.fc, ch.lpQ ?? 4.5, st.sr); }
    let y = st.f.lp(v * 0.86 + Math.sin(TAU * st.p) * (ch.subSine ?? 0.24));
    if (ch.drive) y = Math.tanh(y * ch.drive) / Math.tanh(ch.drive);
    st.l = st.r = y;
  },
};

VOICE.strings = {   // a string section: several detuned saws spread left to right, each with its own slow vibrato, a filter that opens with the bow
  init(ch, rnd, ctx) {
    const U = ch.unison ?? 5, det = ch.detune ?? 13, w = ch.width ?? 0.85;
    const st = { U, ph: new Float64Array(U), rat: new Float64Array(U), gl: new Float64Array(U), gr: new Float64Array(U), lf: new Float64Array(U), lr: new Float64Array(U), fl: new SVF(), fr: new SVF(), c: 0, sr: ctx.sr, norm: 1 / Math.sqrt(U), l: 0, r: 0 };
    for (let u = 0; u < U; u++) {
      const x = U === 1 ? 0 : (u / (U - 1)) * 2 - 1;
      st.ph[u] = rnd(); st.rat[u] = 2 ** ((x * det + (rnd() - 0.5) * 2.5) / 1200);
      const [gl, gr] = panGains((u % 2 ? x : -x) * w); st.gl[u] = gl / Math.SQRT2; st.gr[u] = gr / Math.SQRT2;
      st.lf[u] = rnd() * TAU; st.lr[u] = 4.7 + rnd() * 1.5;
    }
    return st;
  },
  tick(st, ch, f, dt, nAge, t, vel, e) {
    let l = 0, r = 0;
    const vd = (ch.sectionVib ?? 0.0020) * (nAge < 0.25 ? nAge / 0.25 : 1);
    for (let u = 0; u < st.U; u++) {
      const d = dt * st.rat[u] * (1 + vd * Math.sin(st.lf[u] + TAU * st.lr[u] * nAge));
      let p = st.ph[u] + d; if (p >= 1) p -= 1; st.ph[u] = p;
      const v = 2 * p - 1 - polyBlep(p, d);
      l += v * st.gl[u]; r += v * st.gr[u];
    }
    if ((st.c++ & 15) === 0) {
      const b = e * vel, fc = Math.min(15000, (ch.lpf ?? 3000) * (0.3 + 0.7 * (b > 1 ? 1 : b)) + f * (ch.keytrack ?? 1.2));
      st.fl.set(fc, ch.lpQ ?? 0.7, st.sr); st.fr.set(fc, ch.lpQ ?? 0.7, st.sr);
    }
    st.l = st.fl.lp(l * st.norm); st.r = st.fr.lp(r * st.norm);
  },
};

VOICE.brass = {   // two saws through a filter that opens as the note swells and closes as it fades: horns when dark, trumpets when bright
  init(ch, rnd, ctx) { return { p: rnd(), p2: rnd(), det: 2 ** ((ch.detune ?? 7) / 1200), f1: new SVF(), f2: new SVF(), c: 0, sr: ctx.sr, l: 0, r: 0 }; },
  tick(st, ch, f, dt, nAge, t, vel, e) {
    st.p += dt; if (st.p >= 1) st.p -= 1;
    const d2 = dt * st.det; st.p2 += d2; if (st.p2 >= 1) st.p2 -= 1;
    if ((st.c++ & 15) === 0) {
      const b = Math.min(1, e * vel), fc = Math.min(14000, f * 1.3 + (ch.lpf ?? 2600) * (0.1 + 0.9 * b * b));
      st.f1.set(fc, ch.lpQ ?? 1.0, st.sr); st.f2.set(fc, ch.lpQ ?? 1.0, st.sr);
    }
    const x = st.f1.lp(2 * st.p - 1 - polyBlep(st.p, dt)), y = st.f2.lp(2 * st.p2 - 1 - polyBlep(st.p2, d2)), w = ch.width ?? 0.5;
    st.l = (x * (1 + w) + y * (1 - w)) * 0.5; st.r = (x * (1 - w) + y * (1 + w)) * 0.5;
  },
};

VOICE.flute = {   // a sine with two soft harmonics and the player's breath: noise around the second harmonic, strongest as the note speaks
  init(ch, rnd, ctx) { const st = { p: 0, f: new SVF(), rnd, c: 0, sr: ctx.sr, l: 0, r: 0 }; return st; },
  tick(st, ch, f, dt, nAge) {
    st.p += dt; if (st.p >= 1) st.p -= 1;
    const x = TAU * st.p;
    if ((st.c++ & 31) === 0) st.f.set(Math.min(7000, f * 2.3), 1.3, st.sr);
    const breath = st.f.bp(st.rnd() * 2 - 1) * (ch.breath ?? 0.3) * (1 + 3 * Math.exp(-nAge / 0.045));
    st.l = st.r = Math.sin(x) + (ch.h2 ?? 0.26) * Math.sin(2 * x) + (ch.h3 ?? 0.08) * Math.sin(3 * x) + breath;
  },
};

VOICE.choir = {   // the singers: a few saws per note, each drifting and wavering on its own. The vowel is added to the whole section afterwards
  init(ch, rnd) {
    const U = ch.unison ?? 4, w = ch.width ?? 0.9;
    const st = { U, ph: new Float64Array(U), rat: new Float64Array(U), gl: new Float64Array(U), gr: new Float64Array(U), dp: new Float64Array(U), dr: new Float64Array(U), vp: new Float64Array(U), vr: new Float64Array(U), norm: 1 / Math.sqrt(U), l: 0, r: 0 };
    for (let u = 0; u < U; u++) {
      st.ph[u] = rnd(); st.rat[u] = 2 ** (((rnd() - 0.5) * 2 * (ch.detune ?? 11)) / 1200);
      const [gl, gr] = panGains((rnd() * 2 - 1) * w); st.gl[u] = gl / Math.SQRT2; st.gr[u] = gr / Math.SQRT2;
      st.dp[u] = rnd() * TAU; st.dr[u] = 0.25 + rnd() * 0.6; st.vp[u] = rnd() * TAU; st.vr[u] = 4.9 + rnd() * 1.2;
    }
    return st;
  },
  tick(st, ch, f, dt, nAge) {
    let l = 0, r = 0;
    const vd = 0.0045 * (nAge < 0.35 ? nAge / 0.35 : 1);
    for (let u = 0; u < st.U; u++) {
      const d = dt * st.rat[u] * (1 + 0.003 * Math.sin(st.dp[u] + TAU * st.dr[u] * nAge) + vd * Math.sin(st.vp[u] + TAU * st.vr[u] * nAge));
      let p = st.ph[u] + d; if (p >= 1) p -= 1; st.ph[u] = p;
      const v = 2 * p - 1 - polyBlep(p, d);
      l += v * st.gl[u]; r += v * st.gr[u];
    }
    st.l = l * st.norm; st.r = r * st.norm;
  },
};

function renderVoices(ch, evs, ctx, V) {
  const { sr, n } = ctx, L = new Float32Array(n), R = new Float32Array(n);
  const a = ch.attack ?? 0.005, d = ch.decay ?? 0.12, s = ch.sustain ?? 0.75, r = ch.release ?? 0.06;
  const vibRate = ch.vibRate ?? 5.5, vibDepth = ch.vibDepth ?? 0, vibDelay = ch.vibDelay ?? 0.15, vibRamp = ch.vibRamp ?? 0.2;
  const glideTau = (ch.glide ?? 0.03) / 3, slideTime = ch.slideTime ?? 0.05, scoop = ch.scoop ?? 0, scoopTau = ch.scoopTime ?? 0.03;
  const transpose = ch.transpose ?? 0, tune = 2 ** ((ch.cents ?? 0) / 1200), spread = ch.spread ?? 0, arpRate = ch.arpRate ?? 0;
  const phrases = [];
  let cur = null;
  for (const ev of evs) {
    const mono = ev.midis.length === 1 || arpRate > 0;
    if (mono && cur && ch.legato && ev.contig && !ev.artic && !cur.notes[cur.notes.length - 1].stac) cur.notes.push(ev);
    else if (mono) { cur = { notes: [ev], pan: 0, k: 0 }; phrases.push(cur); }
    else { cur = null; ev.midis.forEach((m, k) => phrases.push({ notes: [{ ...ev, midis: [m] }], pan: (k / (ev.midis.length - 1) - 0.5) * 2 * spread, k: k + 1 })); }
  }
  for (const ph of phrases) {
    const first = ph.notes[0], last = ph.notes[ph.notes.length - 1];
    const t0 = first.t, gate = last.t + last.gate - t0;
    const i0 = Math.max(0, Math.round(t0 * sr)), i1 = Math.min(n, Math.round((t0 + gate + r * 7) * sr));
    if (i1 <= i0) continue;
    const rnd = mulberry(ctx.seed(ch.id, first.idx * 13 + ph.k));
    const st = V.init(ch, rnd, ctx), [gL, gR] = panGains(ph.pan), vibPhase = ch.vibRandom ? rnd() * TAU : 0;
    let ni = 0, note = first, nStart = first.t, pitch = first.midis[0] + transpose, from = pitch, vel = first.vel, lastPm = NaN, f = 0;
    if (V.note) V.note(st, ch, note, ctx);
    for (let i = i0; i < i1; i++) {
      const t = i / sr, age = t - t0;
      if (ni + 1 < ph.notes.length && t >= ph.notes[ni + 1].t) { ni++; note = ph.notes[ni]; nStart = note.t; from = pitch; if (V.note) V.note(st, ch, note, ctx); }
      const nAge = t - nStart, many = note.midis.length > 1;
      const target = (many ? note.midis[Math.floor(nAge * arpRate) % note.midis.length] : note.midis[0]) + transpose;
      let pm = target;
      if (ni > 0 && !many) pm += (from - target) * Math.exp(-nAge / glideTau);
      pitch = pm;
      if (note.slideFrom !== null && nAge < slideTime) { const u = 1 - nAge / slideTime; pm += (note.slideFrom + transpose - target) * u * u; }
      if (scoop && ni === 0) pm -= scoop * Math.exp(-nAge / scoopTau);
      if (vibDepth > 0 && nAge > vibDelay) { const k = (nAge - vibDelay) / vibRamp; pm += Math.sin(TAU * vibRate * age + vibPhase) * vibDepth * (k < 1 ? k : 1); }
      if (pm !== lastPm) { f = 440 * 2 ** ((pm - 69) / 12) * tune; lastPm = pm; }
      let e = adsr(age, gate, a, d, s, r);
      if (e < 2e-5 && age > gate) break;
      if (ni > 0 && nAge < 0.014) e *= 0.78 + 0.22 * (nAge / 0.014);   // a slurred note still speaks
      vel += (note.vel - vel) * 0.003;
      V.tick(st, ch, f, f / sr, nAge, t, vel, e);
      const g = e * vel;
      L[i] += st.l * g * gL; R[i] += st.r * g * gR;
    }
  }
  return { L, R };
}

// ---------- voices that ring by themselves ----------

// A plucked string (Karplus-Strong): a burst of noise goes round a delay line one period long; a filter in the loop
// makes the high harmonics die first. `blend` is how dark the loop is, `bright` how hard it is plucked, `pick` where.
// `oct4` adds a string an octave up (a harpsichord's 4' register), `pair` a second string a few cents off (a lute).
function renderPluck(ch, evs, ctx) {
  const { sr, n } = ctx, L = new Float32Array(n), R = new Float32Array(n);
  const blend = ch.blend ?? 0.5, t60 = ch.t60 ?? 2.2, bright = ch.bright ?? 0.6, pick = ch.pick ?? 0.18, relT = ch.damp ?? 0.09, ring = !!ch.ring;
  const strings = [[1, 1, 0]];
  if (ch.oct4) strings.push([2, ch.oct4, 3]);
  if (ch.pair) strings.push([1, 0.8, ch.pair]);
  for (const ev of evs) for (let k = 0; k < ev.midis.length; k++) {
    const midi = ev.midis[k] + (ch.transpose ?? 0), i0 = Math.max(0, Math.round(ev.t * sr));
    const [gL, gR] = panGains(clamp(((midi - (ch.panCenter ?? 62)) / 24) * (ch.spread ?? 0), -1, 1));
    for (let si = 0; si < strings.length; si++) {
      const [ratio, level, cents] = strings[si], f = midiToFreq(midi) * ratio * 2 ** (cents / 1200);
      if (f > sr * 0.2) continue;
      const rnd = mulberry(ctx.seed(ch.id, ev.idx * 31 + k * 7 + si));
      const N = sr / f, len = Math.floor(N - blend - 0.15), frac = N - blend - len, C = (1 - frac) / (1 + frac);   // an all-pass tunes the fraction of a sample
      const T = clamp(t60 * (196 / f) ** (ch.t60Key ?? 0.4), 0.12, 9), rho = 10 ** (-3 / (f * T)), rhoRel = 10 ** (-3 / (f * relT));
      const buf = new Float32Array(len), tmp = new Float32Array(len);
      const cut = clamp(0.06 + bright * ev.vel ** 0.8, 0.03, 1);
      let lp = 0;
      for (let pass = 0; pass < 2; pass++) for (let j = 0; j < len; j++) { lp += cut * ((pass ? tmp[j] : rnd() * 2 - 1) - lp); if (pass) buf[j] = lp; else tmp[j] = lp; }
      tmp.set(buf);
      const pk = Math.max(1, Math.round(pick * len));
      let mean = 0, peak = 1e-9;
      for (let j = 0; j < len; j++) { buf[j] = tmp[j] - 0.9 * tmp[(j - pk + len) % len]; mean += buf[j]; }
      mean /= len;
      for (let j = 0; j < len; j++) { buf[j] -= mean; if (Math.abs(buf[j]) > peak) peak = Math.abs(buf[j]); }
      const amp = level * ev.vel / peak, gateEnd = ring ? Infinity : ev.gate;
      const end = Math.min(n, i0 + Math.ceil((ring ? T * 1.15 : ev.gate + relT * 2.5) * sr));
      let idx = 0, prev = 0, apX = 0, apY = 0;
      for (let i = i0; i < end; i++) {
        const out = buf[idx], fl = (1 - blend) * out + blend * prev;
        prev = out;
        const y = C * fl + apX - C * apY;
        apX = fl; apY = y;
        buf[idx] = y * ((i - i0) / sr < gateEnd ? rho : rhoRel);
        if (++idx >= len) idx = 0;
        L[i] += out * amp * gL; R[i] += out * amp * gR;
      }
    }
  }
  return { L, R };
}

// Struck metal, as a handful of partials that each die at their own speed.
// r: frequency ratios, a: levels, d: how long each rings relative to the first, t60: seconds for the first at C5.
const BELLS = {
  glock:    { r: [1, 2.756, 5.404, 8.933], a: [1, 0.45, 0.2, 0.07], d: [1, 0.42, 0.22, 0.12], t60: 1.7 },
  celesta:  { r: [1, 2, 2.756, 5.404], a: [1, 0.14, 0.3, 0.08], d: [1, 0.6, 0.2, 0.09], t60: 1.4 },
  musicbox: { r: [1, 2.01, 6.27, 12.2], a: [1, 0.2, 0.24, 0.05], d: [1, 0.5, 0.2, 0.1], t60: 1.2 },
  // a church bell: hum, prime, the minor-third tierce that makes it sound grave, quint, nominal and up
  tubular:  { r: [0.5, 1, 1.189, 1.498, 2, 2.515, 2.997, 4.0], a: [0.5, 1, 0.65, 0.3, 0.75, 0.25, 0.3, 0.15], d: [1.6, 1, 0.8, 0.6, 0.7, 0.4, 0.45, 0.3], t60: 4.2 },
};
function renderBell(ch, evs, ctx) {
  const { sr, n } = ctx, L = new Float32Array(n), R = new Float32Array(n), B = BELLS[ch.bell ?? 'glock'], P = B.r.length;
  const ph = new Float64Array(P), w = new Float64Array(P), am = new Float64Array(P), dk = new Float64Array(P);
  for (const ev of evs) for (let k = 0; k < ev.midis.length; k++) {
    const midi = ev.midis[k] + (ch.transpose ?? 0), f = midiToFreq(midi), i0 = Math.max(0, Math.round(ev.t * sr));
    const [gL, gR] = panGains(clamp(((midi - (ch.panCenter ?? 72)) / 24) * (ch.spread ?? 0), -1, 1));
    const T = (ch.t60 ?? B.t60) * (523.25 / f) ** 0.5;
    let longest = 0;
    for (let p = 0; p < P; p++) {
      const fp = f * B.r[p];
      ph[p] = 0; w[p] = fp / sr;
      am[p] = fp < sr * 0.45 ? B.a[p] * ev.vel * (0.35 + 0.65 * Math.min(1, ev.vel)) ** p : 0;
      const tp = T * B.d[p]; dk[p] = Math.exp(-6.908 / (tp * sr)); if (tp > longest) longest = tp;
    }
    const gateEnd = ch.ring === false ? Math.round(ev.gate * sr) : Infinity, rel = Math.exp(-1 / (0.07 * sr));
    const end = Math.min(n, i0 + Math.ceil(longest * 1.1 * sr));
    let relG = 1;
    for (let i = i0; i < end; i++) {
      let s = 0;
      for (let p = 0; p < P; p++) { s += Math.sin(TAU * ph[p]) * am[p]; ph[p] += w[p]; if (ph[p] >= 1) ph[p] -= 1; am[p] *= dk[p]; }
      if (i - i0 > gateEnd) { relG *= rel; if (relG < 1e-4) break; }
      s *= relG;
      L[i] += s * gL; R[i] += s * gR;
    }
  }
  return { L, R };
}

// Timpani: the nearly harmonic modes of a kettledrum (1 : 1.5 : 2 : 2.44 : 2.9), a thud under them, the slap of the stick
function renderTimp(ch, evs, ctx) {
  const { sr, n } = ctx, L = new Float32Array(n), R = new Float32Array(n);
  const RAT = [1, 1.504, 1.98, 2.44, 2.9], AMP = [1, 0.55, 0.3, 0.16, 0.08], DEC = [1.5, 1.05, 0.7, 0.45, 0.3], ph = new Float64Array(6);
  for (const ev of evs) for (const m of ev.midis) {
    const f = midiToFreq(m + (ch.transpose ?? 0)), i0 = Math.max(0, Math.round(ev.t * sr)), rnd = mulberry(ctx.seed(ch.id, ev.idx)), lp = new SVF();
    lp.set(850 + 900 * ev.vel, 0.7, sr);
    const hard = 0.4 + 0.6 * Math.min(1, ev.vel), T = ch.t60 ?? 1, end = Math.min(n, i0 + Math.ceil(DEC[0] * T * 1.2 * sr));
    ph.fill(0);
    for (let i = i0; i < end; i++) {
      const age = (i - i0) / sr, bend = 1 + 0.028 * Math.exp(-age / 0.05);
      let s = 0;
      for (let p = 0; p < 5; p++) { ph[p] += f * RAT[p] * bend / sr; if (ph[p] >= 1) ph[p] -= 1; s += Math.sin(TAU * ph[p]) * AMP[p] * hard ** p * Math.exp(-6.908 * age / (DEC[p] * T)); }
      ph[5] += f * 0.63 / sr; if (ph[5] >= 1) ph[5] -= 1;
      s += Math.sin(TAU * ph[5]) * 0.5 * Math.exp(-age / 0.03) + lp.lp(rnd() * 2 - 1) * 0.9 * Math.exp(-age / 0.014);
      s *= ev.vel * Math.min(1, age / 0.0015);
      L[i] += s; R[i] += s;
    }
  }
  return { L, R };
}

const INSTRUMENT = {
  pulse: (ch, evs, ctx) => renderVoices(ch, evs, ctx, VOICE.pulse),
  fm: (ch, evs, ctx) => renderVoices(ch, evs, ctx, VOICE.fm),
  tri: (ch, evs, ctx) => renderVoices(ch, evs, ctx, VOICE.tri),
  bass: (ch, evs, ctx) => renderVoices(ch, evs, ctx, VOICE.bass),
  strings: (ch, evs, ctx) => renderVoices(ch, evs, ctx, VOICE.strings),
  brass: (ch, evs, ctx) => renderVoices(ch, evs, ctx, VOICE.brass),
  flute: (ch, evs, ctx) => renderVoices(ch, evs, ctx, VOICE.flute),
  choir: (ch, evs, ctx) => renderVoices(ch, evs, ctx, VOICE.choir),
  pluck: renderPluck, bell: renderBell, timp: renderTimp,
};

// ---------- what a channel goes through after its voice ----------

// a vowel: three resonances over whatever the singers sing
const VOWEL = { ah: [[700, 5, 1], [1150, 7, 0.5], [2800, 9, 0.2]], oh: [[450, 5, 1], [850, 7, 0.36], [2700, 9, 0.1]], oo: [[340, 5, 1], [780, 7, 0.22], [2500, 9, 0.05]] };
function formants(L, R, vowel, sr) {
  const F = VOWEL[vowel] ?? VOWEL.ah, fl = F.map(() => new SVF()), fr = F.map(() => new SVF());
  F.forEach(([f, q], k) => { fl[k].set(f, q, sr); fr[k].set(f, q, sr); });
  for (let i = 0; i < L.length; i++) {
    let l = 0, r = 0;
    for (let k = 0; k < F.length; k++) { l += fl[k].bp(L[i]) * F[k][2]; r += fr[k].bp(R[i]) * F[k][2]; }
    L[i] = l * 2.2; R[i] = r * 2.2;
  }
}

// a string-machine ensemble: three short delays wobbling a third of a cycle apart turn a few saws into a section
function ensemble(L, R, ctx, amount) {
  const { sr } = ctx, n = L.length, size = 2048, buf = new Float32Array(size);
  const slow = ctx.lfo(0.61), fast = ctx.lfo(5.7), base = 0.0105 * sr, dS = 0.0021 * sr, dF = 0.00023 * sr;
  let w = 0;
  const tap = d => { const p = w - d, i = Math.floor(p), fr = p - i; return buf[(i + size) & 2047] * (1 - fr) + buf[(i + 1 + size) & 2047] * fr; };
  for (let i = 0; i < n; i++) {
    const t = i / sr, a = TAU * slow * t, b = TAU * fast * t;
    buf[w] = (L[i] + R[i]) * 0.5;
    const t1 = tap(base + dS * Math.sin(a) + dF * Math.sin(b)), t2 = tap(base + dS * Math.sin(a + 2.094) + dF * Math.sin(b + 2.094)), t3 = tap(base + dS * Math.sin(a + 4.189) + dF * Math.sin(b + 4.189));
    L[i] = L[i] * (1 - 0.35 * amount) + (t1 + 0.55 * t2) * 0.62 * amount;
    R[i] = R[i] * (1 - 0.35 * amount) + (t3 + 0.55 * t2) * 0.62 * amount;
    w = (w + 1) & 2047;
  }
}

function channelFx(ch, L, R, ctx) {
  const { sr } = ctx, n = L.length;
  if (ch.vowel) formants(L, R, ch.vowel, sr);
  const chain = [];
  if (ch.hpf) { const a = new SVF(), b = new SVF(); a.set(ch.hpf, 0.707, sr); b.set(ch.hpf, 0.707, sr); chain.push([x => a.hp(x), x => b.hp(x)]); }
  if (ch.lpfOut) { const a = new SVF(), b = new SVF(); a.set(ch.lpfOut, ch.lpfOutQ ?? 0.707, sr); b.set(ch.lpfOut, ch.lpfOutQ ?? 0.707, sr); chain.push([x => a.lp(x), x => b.lp(x)]); }
  for (const [type, f, db, q] of ch.eq ?? []) { const a = new Biquad(type, f, q ?? 1, db, sr), b = new Biquad(type, f, q ?? 1, db, sr); chain.push([x => a.run(x), x => b.run(x)]); }
  if (ch.crush) { const k = ch.crush; chain.push([x => Math.round(x * k) / k, x => Math.round(x * k) / k]); }
  if (ch.sat) { const k = ch.sat, g = 1 / Math.tanh(k); chain.push([x => Math.tanh(x * k) * g, x => Math.tanh(x * k) * g]); }
  for (const [fl, fr] of chain) for (let i = 0; i < n; i++) { L[i] = fl(L[i]); R[i] = fr(R[i]); }
  if (ch.sweep) {   // a resonant low-pass that opens and closes over the bars: [[bar, hertz], ...], straight lines in pitch between them
    const pts = ch.sweep.map(([b, hz]) => [b, Math.log(hz)]), a = new SVF(), b = new SVF(), loopN = Math.round(ctx.loopSec * sr), q = ch.sweepQ ?? 1.2;
    const at = bar => { if (bar <= pts[0][0]) return pts[0][1]; for (let k = 1; k < pts.length; k++) if (bar <= pts[k][0]) return pts[k - 1][1] + (pts[k][1] - pts[k - 1][1]) * (bar - pts[k - 1][0]) / (pts[k][0] - pts[k - 1][0]); return pts[pts.length - 1][1]; };
    for (let i = 0; i < n; i++) {
      if ((i & 31) === 0) { const fc = Math.exp(at(1 + ((i % loopN) / loopN) * ctx.bars)); a.set(fc, q, sr); b.set(fc, q, sr); }
      L[i] = a.lp(L[i]); R[i] = b.lp(R[i]);
    }
  }
  if (ch.ensemble) ensemble(L, R, ctx, ch.ensemble);
}

// ---------- the kit ----------

const DRUM_GROUP = { K: 'kick', H: 'kick', b: 'kick', q: 'quill', p: 'air', S: 'snare', g: 'snare', M: 'snare', m: 'snare', G: 'snare', h: 'hat', o: 'hat', s: 'hat', d: 'ride', C: 'crash',
  t1: 'toms', t2: 'toms', t3: 'toms', t4: 'toms', B: 'big', X: 'big', r: 'perc', w: 'perc', k: 'keys', D: 'ding', R: 'fx' };
// how much of each group goes to the hall
const DRUM_SEND = { kick: 0, snare: 0.13, hat: 0.03, ride: 0.2, crash: 0.3, toms: 0.16, big: 0.45, perc: 0.2, keys: 0.12, ding: 0.5, quill: 0.22, air: 0.35, fx: 0.4 };

function renderDrumGroup(group, hits, ctx, opts) {
  const { sr, n } = ctx, L = new Float32Array(n), R = new Float32Array(n), kickHz = opts.kickHz ?? 55;
  const toms = opts.toms ?? [147, 110, 87, 73];
  for (const hit of hits) {
    if (DRUM_GROUP[hit.code] !== group) continue;
    const i0 = Math.round(hit.t * sr), code = hit.code, vel = hit.vel, rnd = mulberry(ctx.seed('drum:' + code, hit.idx)), nz = () => rnd() * 2 - 1;
    if (i0 >= n || i0 < 0) continue;
    const loop = (dur, fn) => { const end = Math.min(n, i0 + Math.ceil(dur * sr)); for (let i = i0; i < end; i++) fn(i, (i - i0) / sr); };
    if (code === 'K' || code === 'H') {   // a triangle falling two and a half octaves, as in the menu
      const heavy = code === 'H', fEnd = heavy ? kickHz * 0.92 : kickHz, fStart = fEnd * 2 ** 2.45, pd = heavy ? 0.055 : 0.048, amp = (heavy ? 1.1 : 0.96) * vel, hp = new SVF();
      hp.set(3500, 0.7, sr);
      let p = 0;
      loop(heavy ? 0.26 : 0.21, (i, age) => {
        p += (fEnd + (fStart - fEnd) * Math.exp(-age / pd)) / sr; if (p >= 1) p -= 1;
        const body = (p < 0.5 ? 4 * p - 1 : 3 - 4 * p) * 0.72 + Math.sin(TAU * p) * 0.28;
        const s = Math.tanh(body * Math.exp(-age / (heavy ? 0.085 : 0.07)) * Math.min(1, age / 0.0012) * 1.35) * amp + hp.hp(nz()) * 0.22 * vel * Math.exp(-age / 0.003);
        L[i] += s; R[i] += s;
      });
    } else if (code === 'S' || code === 'g') {   // white noise and a pop
      const ghost = code === 'g', amp = (ghost ? 0.34 : 0.8) * vel, hp = new SVF(), lp = new SVF();
      hp.set(850, 0.85, sr); lp.set(11500, 0.75, sr);
      let p = 0;
      loop(ghost ? 0.11 : 0.24, (i, age) => {
        p += (175 + 110 * Math.exp(-age / 0.015)) / sr; if (p >= 1) p -= 1;
        const s = Math.tanh((Math.sin(TAU * p) * Math.exp(-age / 0.035) * 0.3 + lp.lp(hp.hp(nz())) * 0.92 * Math.exp(-age / (ghost ? 0.038 : 0.075))) * 1.18) * amp;
        L[i] += s; R[i] += s;
      });
    } else if (code === 'G') {   // the big snare of an eighties drum machine: the room behind it rings, then a gate shuts it
      const hp = new SVF(), lp = new SVF(), rl = new SVF(), rr2 = new SVF(), rr = mulberry(ctx.seed('drum:G2', hit.idx));
      hp.set(700, 0.85, sr); lp.set(9500, 0.75, sr); rl.set(2600, 0.8, sr); rr2.set(3100, 0.8, sr);
      let p = 0;
      loop(0.3, (i, age) => {
        p += (165 + 130 * Math.exp(-age / 0.018)) / sr; if (p >= 1) p -= 1;
        const hitS = Math.tanh((Math.sin(TAU * p) * Math.exp(-age / 0.045) * 0.45 + lp.lp(hp.hp(nz())) * Math.exp(-age / 0.07)) * 1.3) * 0.85 * vel;
        const gate = age < 0.2 ? 1 : Math.max(0, 1 - (age - 0.2) / 0.02), room = Math.min(1, age / 0.012) * Math.exp(-age / 0.5) * 0.5 * vel * gate;
        L[i] += hitS + rl.bp(nz()) * room * 2; R[i] += hitS + rr2.bp(rr() * 2 - 1) * room * 2;
      });
    } else if (code === 'b') {   // a heartbeat: a round thump with no click in it
      let p = 0;
      loop(0.26, (i, age) => {
        p += (44 + 62 * Math.exp(-age / 0.028)) / sr; if (p >= 1) p -= 1;
        const s = Math.tanh(Math.sin(TAU * p) * Math.exp(-age / 0.075) * Math.min(1, age / 0.002) * 1.6) * 0.9 * vel;
        L[i] += s; R[i] += s;
      });
    } else if (code === 'q') {   // a quill on parchment: a stroke of scratchy noise, the nib chattering, never the same length or direction twice
      const bp = new SVF(), dur = 0.045 + rnd() * 0.07, up = rnd() < 0.5, f0 = 2300 + rnd() * 1200, chatter = 60 + rnd() * 50, [gL, gR] = panGains((rnd() * 2 - 1) * 0.6);
      let c = 0;
      loop(dur + 0.02, (i, age) => {
        const u = Math.min(1, age / dur);
        if ((c++ & 15) === 0) bp.set(f0 * (up ? 1 + 1.2 * u : 2.2 - 1.2 * u), 2.2, sr);
        const env = Math.min(1, age / 0.004) * (age < dur ? 1 : Math.exp(-(age - dur) / 0.006)) * (0.55 + 0.45 * Math.sin(TAU * chatter * age));
        const s = bp.bp(nz()) * env * 1.4 * vel;
        L[i] += s * gL * 0.707; R[i] += s * gR * 0.707;
      });
    } else if (code === 'p') {   // a whisper: breath above almost everything else in the mix, so it comes forward when the game opens its filter
      const hl = new SVF(), hr = new SVF(), pl = new SVF(), pr = new SVF(), rr = mulberry(ctx.seed('drum:p2', hit.idx)), hold = Math.max(0.05, hit.dur - 0.05), f = 9000 + rnd() * 2500;
      hl.set(7600, 0.8, sr); hr.set(7900, 0.8, sr); pl.set(f, 1.4, sr); pr.set(f * 1.08, 1.4, sr);
      loop(hold + 0.25, (i, age) => {
        const env = Math.min(1, age / 0.035) * (age < hold ? 1 : Math.exp(-(age - hold) / 0.07)) * 0.5 * vel;
        const a = hl.hp(nz()), b = hr.hp(rr() * 2 - 1);
        L[i] += (a + pl.bp(a) * 1.5) * env; R[i] += (b + pr.bp(b) * 1.5) * env;
      });
    } else if (code === 'k') {   // a key of a mechanical keyboard going down: a click and the thock of the case, never quite the same twice
      const hp = new SVF(), body = 150 + rnd() * 90, tone = 2300 + rnd() * 1500, [gL, gR] = panGains((rnd() * 2 - 1) * 0.5);
      hp.set(2200 + rnd() * 900, 0.8, sr);
      let p = 0, q = 0;
      loop(0.07, (i, age) => {
        p += body / sr; if (p >= 1) p -= 1; q += tone / sr; if (q >= 1) q -= 1;
        const s = (hp.hp(nz()) * Math.exp(-age / 0.0035) + Math.sin(TAU * p) * 0.6 * Math.exp(-age / 0.014) + Math.sin(TAU * q) * 0.25 * Math.exp(-age / 0.006)) * 0.6 * vel;
        L[i] += s * gL * 0.707; R[i] += s * gR * 0.707;
      });
    } else if (code === 'D') {   // the bell at the end of a typewriter's line
      const fs = [2093, 5651, 10510], am = [1, 0.4, 0.12], dc = [0.32, 0.12, 0.05], ps = [0, 0, 0];
      loop(1.4, (i, age) => {
        let s = 0;
        for (let j = 0; j < 3; j++) { ps[j] += fs[j] / sr; if (ps[j] >= 1) ps[j] -= 1; s += Math.sin(TAU * ps[j]) * am[j] * Math.exp(-age / dc[j]); }
        s *= 0.5 * vel * Math.min(1, age / 0.0008);
        L[i] += s * 0.8; R[i] += s * 0.6;
      });
    } else if (code === 'M' || code === 'm') {   // a field drum: two modes of the head and the rattle of the snares
      const soft = code === 'm', amp = (soft ? 0.42 : 0.85) * vel, bp = new SVF(), hp = new SVF();
      bp.set(3600, 0.6, sr); hp.set(1100, 0.7, sr);
      let p = 0, q = 0;
      loop(soft ? 0.13 : 0.22, (i, age) => {
        p += 186 / sr; if (p >= 1) p -= 1; q += 331 / sr; if (q >= 1) q -= 1;
        const head = (Math.sin(TAU * p) * 0.5 + Math.sin(TAU * q) * 0.28) * Math.exp(-age / 0.04);
        const s = Math.tanh((head + hp.hp(bp.bp(nz())) * 2.4 * Math.exp(-age / (soft ? 0.045 : 0.085))) * 1.1) * amp * Math.min(1, age / 0.0008);
        L[i] += s; R[i] += s;
      });
    } else if (code === 'h' || code === 'o' || code === 's') {
      const open = code === 'o', shaker = code === 's', amp = (open ? 0.3 : 0.26) * vel, hp = new SVF(), [gL, gR] = panGains(shaker ? -0.3 : 0.22);
      hp.set(shaker ? 6500 : 8800, 0.85, sr);
      loop(open ? 0.22 : shaker ? 0.09 : 0.05, (i, age) => {
        const s = hp.hp(nz()) * (shaker ? Math.min(1, age / 0.009) * Math.exp(-age / 0.022) : Math.exp(-age / (open ? 0.07 : 0.015))) * amp;
        L[i] += s * gL * 0.707; R[i] += s * gR * 0.707;
      });
    } else if (code === 'd') {   // a ride: a ping of clashing partials over a wash
      const hp = new SVF(), [gL, gR] = panGains(-0.28), fs = [3120, 4170, 5310, 6630], ps = [0, 0, 0, 0];
      hp.set(6200, 0.85, sr);
      loop(0.4, (i, age) => {
        let ping = 0;
        for (let k = 0; k < 4; k++) { ps[k] += fs[k] / sr; if (ps[k] >= 1) ps[k] -= 1; ping += ps[k] < 0.5 ? 1 : -1; }
        const s = (hp.hp(nz()) * Math.exp(-age / 0.11) + ping * 0.09 * Math.exp(-age / 0.16)) * 0.24 * vel;
        L[i] += s * gL * 0.707; R[i] += s * gR * 0.707;
      });
    } else if (code === 'C') {
      const hl = new SVF(), hr = new SVF(), rr = mulberry(ctx.seed('drum:C2', hit.idx));
      hl.set(5600, 0.8, sr); hr.set(5800, 0.8, sr);
      loop(1.7, (i, age) => { const e = Math.exp(-age / 0.45) * Math.min(1, age / 0.005) * 0.32 * vel; L[i] += hl.hp(nz()) * e; R[i] += hr.hp(rr() * 2 - 1) * e; });
    } else if (code[0] === 't') {
      const k = +code[1] - 1, fEnd = toms[k], fStart = fEnd * 2 ** (14 / 12), [gL, gR] = panGains([-0.25, -0.08, 0.1, 0.26][k]);
      let p = 0;
      loop(0.24, (i, age) => {
        p += (fEnd + (fStart - fEnd) * Math.exp(-age / 0.065)) / sr; if (p >= 1) p -= 1;
        const s = (p < 0.5 ? 4 * p - 1 : 3 - 4 * p) * Math.exp(-age / 0.085) * 0.72 * vel;
        L[i] += s * gL * 0.707; R[i] += s * gR * 0.707;
      });
    } else if (code === 'B' || code === 'X') {   // a gran cassa; X adds a falling sub and a dark wash for the downbeat of a new section
      const impact = code === 'X', lp = new SVF(), wl = new SVF(), wr = new SVF(), rr = mulberry(ctx.seed('drum:X2', hit.idx));
      lp.set(900, 0.7, sr); wl.set(2400, 0.7, sr); wr.set(2700, 0.7, sr);
      let p = 0, q = 0, u = 0;
      loop(impact ? 1.5 : 0.9, (i, age) => {
        const f = 41 + 46 * Math.exp(-age / 0.045);
        p += f / sr; if (p >= 1) p -= 1; q += f * 1.59 / sr; if (q >= 1) q -= 1;
        let s = Math.tanh((Math.sin(TAU * p) + Math.sin(TAU * q) * 0.25 * Math.exp(-age / 0.09)) * Math.exp(-age / 0.3) * 1.5) * 0.9 + lp.lp(nz()) * 1.1 * Math.exp(-age / 0.02);
        s *= vel * Math.min(1, age / 0.0015);
        let l = s, r = s;
        if (impact) {
          u += (30 + 42 * Math.exp(-age / 0.28)) / sr; if (u >= 1) u -= 1;
          const sub = Math.sin(TAU * u) * 0.75 * Math.exp(-age / 0.5) * vel, e = Math.exp(-age / 0.42) * 0.5 * vel;
          l += sub + wl.lp(nz()) * e; r += sub + wr.lp(rr() * 2 - 1) * e;
        }
        L[i] += l; R[i] += r;
      });
    } else if (code === 'r' || code === 'w') {   // a rim tick / a wood block: the wards' clockwork
      const [f1, f2, dec] = code === 'r' ? [1760, 2637, 0.011] : [880, 1320, 0.024], [gL, gR] = panGains(code === 'r' ? 0.3 : -0.3), hp = new SVF();
      hp.set(4000, 0.7, sr);
      let p = 0, q = 0;
      loop(0.12, (i, age) => {
        p += f1 / sr; if (p >= 1) p -= 1; q += f2 / sr; if (q >= 1) q -= 1;
        const s = ((Math.sin(TAU * p) + Math.sin(TAU * q) * 0.6) * Math.exp(-age / dec) + hp.hp(nz()) * 0.5 * Math.exp(-age / 0.002)) * 0.5 * vel;
        L[i] += s * gL * 0.707; R[i] += s * gR * 0.707;
      });
    } else if (code === 'R') {   // a riser: noise that swells into the step where it ends
      const dur = hit.dur, hl = new SVF(), hr = new SVF(), rr = mulberry(ctx.seed('drum:R2', hit.idx));
      let c = 0;
      loop(dur, (i, age) => {
        const u = age / dur;
        if ((c++ & 31) === 0) { const fc = 700 * 9 ** u; hl.set(fc, 1.6, sr); hr.set(fc * 1.07, 1.6, sr); }
        const e = u ** 2.4 * Math.min(1, (dur - age) / 0.012) * 0.5 * vel;
        L[i] += hl.hp(nz()) * e; R[i] += hr.hp(rr() * 2 - 1) * e;
      });
    }
  }
  return { L, R };
}

// ---------- the room ----------

function pingPong(sL, sR, dL, dR, fb, sr) {
  const n = sL.length, oL = new Float32Array(n), oR = new Float32Array(n);
  const a = Math.max(1, Math.round(dL * sr)), b = Math.max(1, Math.round(dR * sr)), bl = new Float32Array(a), br = new Float32Array(b);
  const l1 = new SVF(), l2 = new SVF(), h1 = new SVF(), h2 = new SVF();
  l1.set(4800, 0.75, sr); l2.set(4500, 0.75, sr); h1.set(260, 0.707, sr); h2.set(260, 0.707, sr);
  let i1 = 0, i2 = 0;
  for (let i = 0; i < n; i++) {
    const tl = bl[i1], tr = br[i2];
    oL[i] = tl; oR[i] = tr;
    bl[i1] = h1.hp(l1.lp(sL[i] + tr * fb)); br[i2] = h2.hp(l2.lp(sR[i] + tl * fb));
    if (++i1 >= a) i1 = 0; if (++i2 >= b) i2 = 0;
  }
  return { L: oL, R: oR };
}

// A hall: the send is high-passed, delayed, smeared by four all-passes a side, and fed to sixteen delay lines that feed
// each other through a Hadamard matrix. Each line loses its highs a little on every trip; a few of them breathe.
function hall(inL, inR, ctx, o = {}) {
  const { sr } = ctx, n = inL.length, t60 = o.t60 ?? 2.3, size = o.size ?? 1, N = 16, PAD = 16;
  const D = [1021, 1249, 1429, 1657, 1877, 2099, 2311, 2543, 2749, 2971, 3191, 3407, 3631, 3847, 4073, 4297].map(d => Math.round(d * size * sr / 48000));
  const bufs = D.map(d => new Float32Array(d + PAD)), wp = new Int32Array(N), g = D.map(d => 10 ** (-3 * d / (sr * t60))), lp = new Float64Array(N), x = new Float64Array(N);
  const damp = 1 - Math.exp(-TAU * (o.damp ?? 5200) / sr), pre = Math.max(1, Math.round((o.predelay ?? 0.018) * sr));
  const pL = new Float32Array(pre), pR = new Float32Array(pre), hpL = new SVF(), hpR = new SVF(), oHL = new SVF(), oHR = new SVF();
  hpL.set(o.lowcut ?? 190, 0.707, sr); hpR.set(o.lowcut ?? 190, 0.707, sr); oHL.set(120, 0.707, sr); oHR.set(120, 0.707, sr);
  const apD = [[229, 172, 613, 449], [241, 163, 599, 461]].map(a => a.map(d => Math.round(d * sr / 48000))), apG = [0.72, 0.72, 0.6, 0.6];
  const apB = apD.map(a => a.map(d => new Float32Array(d))), apI = [[0, 0, 0, 0], [0, 0, 0, 0]];
  const diffuse = (v, side) => { for (let k = 0; k < 4; k++) { const b = apB[side][k], i = apI[side][k], d = b[i], w = v + apG[k] * d; b[i] = w; v = d - apG[k] * w; apI[side][k] = i + 1 >= b.length ? 0 : i + 1; } return v; };
  const modRate = [ctx.lfo(0.53), ctx.lfo(0.71), ctx.lfo(0.37), ctx.lfo(0.89)], outL = new Float32Array(n), outR = new Float32Array(n);
  let pi = 0;
  for (let i = 0; i < n; i++) {
    const dl = pL[pi], dr = pR[pi];
    pL[pi] = hpL.hp(inL[i]); pR[pi] = hpR.hp(inR[i]);
    if (++pi >= pre) pi = 0;
    const a = diffuse(dl, 0) * 0.5, b = diffuse(dr, 1) * 0.5, t = i / sr;
    for (let k = 0; k < N; k++) {
      const buf = bufs[k], len = buf.length;
      let v;
      if ((k & 3) === 0) {   // every fourth line is read at a slowly moving point
        const pos = wp[k] - D[k] - 5 * (1 + Math.sin(TAU * modRate[k >> 2] * t + k)), j = Math.floor(pos), fr = pos - j;
        v = buf[((j % len) + len) % len] * (1 - fr) + buf[(((j + 1) % len) + len) % len] * fr;
      } else { let j = wp[k] - D[k]; if (j < 0) j += len; v = buf[j]; }
      lp[k] += damp * (v - lp[k]);
      x[k] = lp[k] * g[k];
    }
    outL[i] = oHL.hp((x[0] - x[2] + x[4] - x[6] + x[8] - x[10] + x[12] - x[14]) * 0.36);
    outR[i] = oHR.hp((x[1] - x[3] + x[5] - x[7] + x[9] - x[11] + x[13] - x[15]) * 0.36);
    for (let h = 1; h < N; h <<= 1) for (let j = 0; j < N; j += h << 1) for (let k = j; k < j + h; k++) { const u = x[k], v = x[k + h]; x[k] = u + v; x[k + h] = u - v; }
    for (let k = 0; k < N; k++) { const buf = bufs[k]; buf[wp[k]] = x[k] * 0.25 + (k & 1 ? b : a); if (++wp[k] >= buf.length) wp[k] = 0; }
  }
  return { L: outL, R: outR };
}

function duckCurve(kickTimes, n, sr, attack = 0.0025, release = 0.085) {
  const curve = new Float32Array(n).fill(1), att = Math.max(1, Math.round(attack * sr)), rel = Math.round(release * sr);
  for (const k of kickTimes) for (let i = Math.max(0, k), end = Math.min(n, k + att + rel * 3); i < end; i++) {
    const d = i - k, v = 1 - (d < att ? d / att : Math.exp(-(d - att) / (rel * 0.42)));
    if (v < curve[i]) curve[i] = v;
  }
  return curve;
}

// a brick wall that sees the peak coming: the gain starts down a millisecond and a half before it and recovers slowly
function limit(L, R, sr, ceiling = 0.891) {
  const n = L.length, g = new Float32Array(n), rel = Math.exp(-1 / (0.06 * sr)), att = Math.exp(-1 / (0.0015 * sr));
  let e = 1;
  for (let i = 0; i < n; i++) { const pk = Math.max(Math.abs(L[i]), Math.abs(R[i])), need = pk > ceiling ? ceiling / pk : 1; e = need < e ? need : Math.min(1, e * rel + (1 - rel)); g[i] = e; }
  for (let pass = 0; pass < 2; pass++) { e = g[n - 1]; for (let i = n - 1; i >= 0; i--) { e = g[i] < e ? g[i] : e * att + g[i] * (1 - att); g[i] = e; } }   // twice: the loop is seamless, so wrap the look-ahead
  let reduced = 0;
  for (let i = 0; i < n; i++) { L[i] *= g[i]; R[i] *= g[i]; if (g[i] < 0.999) reduced++; }
  return reduced / n;
}

// ---------- levels ----------

// role -> [what to measure over the layer's loudest four bars, target in dBFS]: peak for hits, rms for what sustains.
// The chip roles are the ones music/tools/mix.mjs balances the Strudel sketches to.
export const ROLE = {
  kick: ['peak', -6], snare: ['peak', -7.5], hat: ['peak', -15], ride: ['peak', -17], toms: ['peak', -8], crash: ['peak', -13], big: ['peak', -5], perc: ['peak', -14], keys: ['peak', -13], ding: ['peak', -14], quill: ['peak', -14], air: ['peak', -21], fx: ['peak', -15],
  bass: ['rms', -18.5], lead: ['rms', -19.5], second: ['rms', -23], arp: ['rms', -27], stabs: ['rms', -24.5], hook: ['rms', -22],
  pad: ['rms', -25.5], choir: ['rms', -26], brass: ['rms', -21], ostinato: ['rms', -24], continuo: ['rms', -25.5], harp: ['rms', -25],
  bell: ['peak', -13], toll: ['peak', -9], timp: ['peak', -8], solo: ['rms', -21],
};

function loudest(L, R, from, to, win, hop) {   // the window of `win` samples with the highest mono rms, and the peak inside it
  let best = { rms: 0, peak: 0 };
  for (let a = from; ; a += hop) {
    if (a + win > to) a = Math.max(from, to - win);   // the last window ends exactly where the loop does, so the final bar is never left out
    const end = Math.min(to, a + win);
    let sum = 0, peak = 0;
    for (let i = a; i < end; i++) { const m = 0.5 * (L[i] + R[i]); sum += m * m; const p = Math.max(Math.abs(L[i]), Math.abs(R[i])); if (p > peak) peak = p; }
    const rms = Math.sqrt(sum / (end - a));
    if (rms > best.rms) best = { rms, peak };
    if (end >= to) break;
  }
  return best;
}

// ---------- a whole track ----------

export function renderTrack(track, options = {}) {
  const sr = options.sampleRate ?? 48000, passes = options.passes ?? 2, target = options.targetLoudDb ?? track.targetLoudDb ?? -17;
  const only = options.only ? new Set(options.only) : null, mute = new Set(options.mute ?? []);
  const beatsPerBar = track.beatsPerBar ?? 4, barSec = beatsPerBar * 60 / track.bpm, loopSec = track.bars * barSec;
  const loopN = Math.round(loopSec * sr), n = loopN * passes, fourBars = Math.round(4 * barSec * sr), barN = Math.round(barSec * sr);
  const ctx = { sr, n, barSec, loopSec, bars: track.bars,
    seed: (id, k) => (hashStr(String(id)) ^ Math.imul(k + 1, 2654435761)) >>> 0,
    lfo: hz => Math.max(1, Math.round(hz * loopSec)) / loopSec };   // every free-running wobble fits the loop a whole number of times
  const mixL = new Float32Array(n), mixR = new Float32Array(n), drumL = new Float32Array(n), drumR = new Float32Array(n);
  const dlyL = new Float32Array(n), dlyR = new Float32Array(n), revL = new Float32Array(n), revR = new Float32Array(n);
  const from = n - loopN, levels = [];
  const balance = (name, role, L, R, trim = 0) => {
    const spec = ROLE[role];
    if (!spec) throw new Error(`${name}: unknown role "${role}"`);
    const m = loudest(L, R, from, n, fourBars, barN), now = spec[0] === 'peak' ? m.peak : m.rms;
    if (now < 1e-7) { levels.push({ name, role, silent: true }); return 0; }
    const g = fromDb(spec[1] + trim) / now;
    levels.push({ name, role, measure: spec[0], was: +toDb(now).toFixed(1), target: spec[1] + trim, gainDb: +toDb(g).toFixed(1) });
    return g;
  };

  // drums: one group at a time, each to the level of its role; the kicks also make everything else duck
  let kickTimes = [];
  if (track.drums && !mute.has('drums') && (!only || only.has('drums'))) {
    const spb = track.drums.stepsPerBar ?? track.stepsPerBar ?? 16, stepSec = barSec / spb, base = parseDrums(track.drums.lanes, spb), hits = [];
    for (let p = 0; p < passes; p++) base.forEach((h, idx) => hits.push({ ...h, idx, t: (h.step + p * track.bars * spb) * stepSec, dur: h.durSteps * stepSec }));
    kickTimes = hits.filter(h => DRUM_GROUP[h.code] === 'kick').map(h => Math.round(h.t * sr));
    for (const group of [...new Set(base.map(h => DRUM_GROUP[h.code]))]) {
      const { L, R } = renderDrumGroup(group, hits, ctx, track.drums), g = balance('drums:' + group, group, L, R, track.drums.trim?.[group] ?? 0) * (track.drums.gain ?? 1), send = (track.drums.send?.[group] ?? DRUM_SEND[group]);
      for (let i = 0; i < n; i++) { const l = L[i] * g, r = R[i] * g; drumL[i] += l; drumR[i] += r; revL[i] += l * send; revR[i] += r * send; }
    }
  }
  const duck = duckCurve(kickTimes, n, sr, track.duckAttack, track.duckRelease);

  for (const ch of track.channels) {
    if (mute.has(ch.id) || (only && !only.has(ch.id))) continue;
    const render = INSTRUMENT[ch.inst];
    if (!render) throw new Error(`${ch.id}: unknown instrument "${ch.inst}"`);
    const spb = ch.stepsPerBar ?? track.stepsPerBar ?? 16, stepSec = barSec / spb, base = parseBars(ch.bars, spb, ch.id);
    if (ch.bars.length !== track.bars) throw new Error(`${ch.id}: ${ch.bars.length} bars, the track has ${track.bars}`);
    const cfg = { ...ch };
    if (ch.pwm) cfg.pwm = { ...ch.pwm, rate: ctx.lfo(ch.pwm.rate) };
    const gate = ch.gate ?? 0.92, human = ch.human ?? {}, accent = ch.accent, evs = [];
    for (let p = 0; p < passes; p++) base.forEach((e, idx) => {
      const rnd = mulberry(ctx.seed(ch.id + ':h', idx)), dur = e.durSteps * stepSec;
      const vel = e.vel * (accent ? accent[Math.floor(e.step) % accent.length] : 1) * (1 + (rnd() * 2 - 1) * (human.v ?? 0));
      evs.push({ ...e, idx, vel, bar: Math.floor(e.step / spb), t: (e.step + p * track.bars * spb) * stepSec + rnd() * (human.t ?? 0), dur, gate: dur * (e.stac ? Math.min(gate, 0.45) : gate) });
    });
    const { L, R } = render(cfg, evs, ctx);
    channelFx(cfg, L, R, ctx);
    if (ch.dyn) {   // crescendos and diminuendos: [[bar, level], ...], straight lines between them
      const pts = ch.dyn, at = bar => { if (bar <= pts[0][0]) return pts[0][1]; for (let k = 1; k < pts.length; k++) if (bar <= pts[k][0]) { const [b0, v0] = pts[k - 1], [b1, v1] = pts[k]; return v0 + (v1 - v0) * (bar - b0) / (b1 - b0); } return pts[pts.length - 1][1]; };
      for (let i = 0; i < n; i++) { const v = at(1 + ((i % loopN) / loopN) * track.bars); L[i] *= v; R[i] *= v; }
    }
    const g = ch.role ? balance(ch.id, ch.role, L, R, ch.trim ?? 0) : (ch.gain ?? 0.5);
    const [pl, pr] = panGains(ch.pan ?? 0), dk = ch.duck ?? 0, ds = ch.delay ?? 0, rs = ch.reverb ?? 0;
    for (let i = 0; i < n; i++) {
      const k = g * (dk ? 1 - dk * (1 - duck[i]) : 1), l = L[i] * k * pl, r = R[i] * k * pr;
      mixL[i] += l; mixR[i] += r;
      if (ds) { dlyL[i] += l * ds; dlyR[i] += r * ds; }
      if (rs) { revL[i] += l * rs; revR[i] += r * rs; }
    }
  }

  const fx = track.fx ?? {}, stepSec = barSec / (track.stepsPerBar ?? 16);
  const echo = pingPong(dlyL, dlyR, (fx.delayL ?? 3) * stepSec, (fx.delayR ?? fx.delayL ?? 3) * stepSec, fx.feedback ?? 0.38, sr);
  for (let i = 0; i < n; i++) { revL[i] += echo.L[i] * (fx.echoToHall ?? 0.25); revR[i] += echo.R[i] * (fx.echoToHall ?? 0.25); }
  const room = hall(revL, revR, ctx, fx.hall), wet = fx.wet ?? 1;

  // the second pass is the loop: the tails of the first are already in its opening bars
  const L = new Float32Array(loopN), R = new Float32Array(loopN), dc1 = new SVF(), dc2 = new SVF();
  dc1.set(22, 0.707, sr); dc2.set(22, 0.707, sr);
  for (let i = 0; i < n; i++) {
    const l = dc1.hp(mixL[i] + echo.L[i] + room.L[i] * wet + drumL[i]), r = dc2.hp(mixR[i] + echo.R[i] + room.R[i] * wet + drumR[i]);
    if (i >= from) { L[i - from] = l; R[i - from] = r; }
  }
  const sections = [];
  let loud = 1e-9;
  for (let a = 0; a + fourBars <= loopN; a += fourBars) { let sum = 0; for (let i = a; i < a + fourBars; i++) { const m = 0.5 * (L[i] + R[i]); sum += m * m; } const v = Math.sqrt(sum / fourBars); sections.push(v); if (v > loud) loud = v; }
  const master = options.noNormalize ? 1 : fromDb(target) / loud;
  for (let i = 0; i < loopN; i++) { L[i] *= master; R[i] *= master; }
  const limited = options.noLimit ? 0 : limit(L, R, sr);
  let peak = 0, sum = 0, lr = 0, ll = 0, rr = 0;
  for (let i = 0; i < loopN; i++) { const m = 0.5 * (L[i] + R[i]); sum += m * m; peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i])); lr += L[i] * R[i]; ll += L[i] * L[i]; rr += R[i] * R[i]; }
  return { L, R, sampleRate: sr, duration: loopN / sr, levels,
    stats: { peakDb: toDb(peak), meanDb: toDb(Math.sqrt(sum / loopN)), sectionRmsDb: sections.map(v => +(toDb(v * master)).toFixed(1)), masterDb: +toDb(master).toFixed(1), limitedPct: +(limited * 100).toFixed(2), correlation: +(lr / Math.sqrt(ll * rr || 1)).toFixed(2), seam: +Math.max(Math.abs(L[0] - L[loopN - 1]), Math.abs(R[0] - R[loopN - 1])).toFixed(4) } };
}

export function encodeWav(L, R, sampleRate = 48000) {
  const n = L.length, buf = new ArrayBuffer(44 + n * 4), v = new DataView(buf), str = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
  str(0, 'RIFF'); v.setUint32(4, 36 + n * 4, true); str(8, 'WAVE'); str(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 2, true);
  v.setUint32(24, sampleRate, true); v.setUint32(28, sampleRate * 4, true); v.setUint16(32, 4, true); v.setUint16(34, 16, true); str(36, 'data'); v.setUint32(40, n * 4, true);
  for (let i = 0, o = 44; i < n; i++, o += 4) { v.setInt16(o, Math.round(clamp(L[i], -1, 1) * 32767), true); v.setInt16(o + 2, Math.round(clamp(R[i], -1, 1) * 32767), true); }
  return new Uint8Array(buf);
}
