// ===== audio: procedural SFX + music (WebAudio, no files) =====
const AU = { ctx: null, on: false, vol: { mus: store.get('volMus', 80), sfx: store.get('volSfx', 90) } };   // sliders, 0..100
const volGain = v => (v / 100) ** 2;   // a slider at half sounds about half as loud
const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
const SCALES = { min: [0, 2, 3, 5, 7, 8, 10], phr: [0, 1, 3, 5, 7, 8, 10], dor: [0, 2, 3, 5, 7, 9, 10], hm: [0, 2, 3, 5, 7, 8, 11], hira: [0, 2, 3, 7, 8], blues: [0, 3, 5, 6, 7, 10] };
const MUS = { on: false, seq: true, cfg: null, step: 0, next: 0, rate: 1, up: false, kickT: [], beat: 0, lpT: 0, drvT: -1 };

function auInit() {
  if (AU.ctx) { if (AU.ctx.state !== 'running') AU.ctx.resume().catch(() => { }); return; }
  try {
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    const ctx = new C(); AU.ctx = ctx;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14; comp.knee.value = 8; comp.ratio.value = 5; comp.attack.value = 0.002; comp.release.value = 0.18;
    AU.master = ctx.createGain(); AU.master.gain.value = 0.9;
    AU.master.connect(comp); comp.connect(ctx.destination);
    AU.sfx = ctx.createGain(); AU.sfx.gain.value = 0.85 * volGain(AU.vol.sfx); AU.sfx.connect(AU.master);
    AU.musVol = ctx.createGain(); AU.musVol.gain.value = volGain(AU.vol.mus); AU.musVol.connect(AU.master);
    AU.musIn = ctx.createGain();
    AU.cleanG = ctx.createGain(); AU.driveG = ctx.createGain(); AU.driveG.gain.value = 0;
    AU.drive = ctx.createWaveShaper();
    const n = 1024, cur = new Float32Array(n); for (let i = 0; i < n; i++) { const x = i / (n - 1) * 2 - 1; cur[i] = Math.tanh(x * 4) / Math.tanh(4); }
    AU.drive.curve = cur;
    AU.musLP = ctx.createBiquadFilter(); AU.musLP.type = 'lowpass'; AU.musLP.frequency.value = 2400; AU.musLP.Q.value = 0.9;
    AU.mus = ctx.createGain(); AU.mus.gain.value = 0.5;
    AU.musIn.connect(AU.cleanG); AU.cleanG.connect(AU.musLP);
    AU.musIn.connect(AU.drive); AU.drive.connect(AU.driveG); AU.driveG.connect(AU.musLP);
    AU.musLP.connect(AU.mus); AU.mus.connect(AU.musVol);
    AU.dly = ctx.createDelay(1.5); AU.dly.delayTime.value = 0.36;
    AU.fb = ctx.createGain(); AU.fb.gain.value = 0.35;
    AU.dlyLP = ctx.createBiquadFilter(); AU.dlyLP.type = 'lowpass'; AU.dlyLP.frequency.value = 2400;
    AU.dly.connect(AU.dlyLP); AU.dlyLP.connect(AU.fb); AU.fb.connect(AU.dly); AU.dlyLP.connect(AU.musIn);
    const nb = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate); const d = nb.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    AU.noise = nb;
    AU.on = true;
  } catch (e) { console.warn('audio off', e); AU.on = false; }
}
function auVol(kind, v) {
  AU.vol[kind] = v; store.set(kind === 'mus' ? 'volMus' : 'volSfx', v);
  if (AU.on) (kind === 'mus' ? AU.musVol : AU.sfx).gain.setTargetAtTime((kind === 'mus' ? 1 : 0.85) * volGain(v), AU.ctx.currentTime, 0.03);
}

// --- primitives
function envG(t, a, peak, d) {
  const g = AU.ctx.createGain(); g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), t + a);
  g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); return g;
}
function osc(type, f0, f1, dur, vol, o = {}) {
  if (!AU.on) return; const c = AU.ctx, t = (o.at || c.currentTime) + (o.t || 0), att = o.att || 0.002;
  const v = c.createOscillator(); v.type = type; v.frequency.setValueAtTime(f0, t);
  if (f1 && f1 !== f0) v.frequency.exponentialRampToValueAtTime(Math.max(5, f1), t + att + dur);
  if (o.det) v.detune.value = o.det;
  const g = envG(t, att, vol, dur); v.connect(g); g.connect(o.dest || AU.sfx); v.start(t); v.stop(t + att + dur + 0.05);
}
function nz(dur, vol, o = {}) {
  if (!AU.on) return; const c = AU.ctx, t = (o.at || c.currentTime) + (o.t || 0), att = o.att || 0.002;
  const s = c.createBufferSource(); s.buffer = AU.noise; s.playbackRate.value = o.rate || 1;
  const f = c.createBiquadFilter(); f.type = o.type || 'bandpass'; f.frequency.setValueAtTime(o.f0 || 1000, t);
  if (o.f1) f.frequency.exponentialRampToValueAtTime(Math.max(20, o.f1), t + att + dur); f.Q.value = o.q || 0.8;
  const g = envG(t, att, vol, dur); s.connect(f); f.connect(g); g.connect(o.dest || AU.sfx);
  s.start(t, Math.random() * 1.4); s.stop(t + att + dur + 0.05);
}
const _lim = {};
function lim(k, ms) { const n = performance.now(); if (_lim[k] && n - _lim[k] < ms) return false; _lim[k] = n; return true; }

const SFX = {
  slash() { if (!lim('sl', 30)) return; nz(0.11, 0.55, { f0: 3500, f1: 900, q: 1.3 }); osc('sawtooth', 1100, 220, 0.06, 0.07); },
  hit() { if (!lim('hit', 22)) return; osc('sine', 190, 38, 0.2, 1.0); nz(0.05, 0.7, { type: 'highpass', f0: 2500 }); osc('square', 130, 55, 0.08, 0.22); },
  gore() { if (!lim('gore', 30)) return; nz(0.28, 0.6, { type: 'lowpass', f0: 2200, f1: 180, q: 1 }); osc('triangle', 260, 50, 0.18, 0.35); },
  gun() { if (!lim('gun', 25)) return; nz(0.13, 0.75, { type: 'highpass', f0: 1400, f1: 300 }); osc('square', 220, 55, 0.08, 0.3); },
  shotgun() { nz(0.36, 1.0, { type: 'lowpass', f0: 6000, f1: 260 }); osc('sine', 150, 32, 0.32, 1.0); nz(0.06, 0.7, { type: 'highpass', f0: 3500 }); },
  boom() { if (!lim('boom', 40)) return; nz(1.0, 1.0, { type: 'lowpass', f0: 2600, f1: 50, q: 0.6 }); osc('sine', 95, 22, 0.9, 1.0); nz(0.18, 0.8, { type: 'highpass', f0: 1800, f1: 300 }); },
  glass() { if (!lim('gl', 40)) return; for (let i = 0; i < 7; i++) osc('sine', rnd(2600, 6500), rnd(2000, 5200), rnd(0.05, 0.25), 0.05, { t: i * 0.012 }); nz(0.3, 0.45, { type: 'highpass', f0: 4500, f1: 2000 }); },
  door() { if (!lim('door', 70)) return; osc('triangle', 120, 70, 0.12, 0.45); nz(0.07, 0.35, { f0: 700, q: 2 }); },
  bonk() { if (!lim('bonk', 60)) return; osc('square', 460, 170, 0.13, 0.22); osc('sine', 240, 80, 0.16, 0.5); },
  shiftOn() { osc('sawtooth', 110, 1200, 0.3, 0.2); osc('square', 220, 2000, 0.26, 0.09, { t: 0.02 }); nz(0.36, 0.4, { f0: 400, f1: 7000, q: 2 }); [0, 7, 12, 16].forEach((i, k) => osc('sawtooth', mtof(57 + i), 0, 0.42, 0.06, { t: 0.04 + k * 0.012 })); osc('sine', 60, 40, 0.4, 0.8); },
  shiftOff() { osc('sawtooth', 900, 120, 0.22, 0.12); nz(0.24, 0.25, { f0: 6000, f1: 400, q: 2 }); },
  alert() { if (!lim('al', 80)) return; osc('square', 900, 0, 0.045, 0.1); osc('square', 1350, 0, 0.06, 0.1, { t: 0.06 }); },
  susp() { if (!lim('su', 300)) return; osc('triangle', 500, 700, 0.15, 0.08); },
  dash() { nz(0.18, 0.65, { f0: 700, f1: 5000, q: 3 }); osc('sawtooth', 260, 1500, 0.12, 0.14); },
  pound() { osc('sine', 75, 22, 0.75, 1.0); nz(0.7, 1.0, { type: 'lowpass', f0: 1100, f1: 50 }); nz(0.12, 0.6, { type: 'highpass', f0: 2000 }); },
  thud() { if (!lim('th', 50)) return; osc('sine', 95, 38, 0.16, 0.6); nz(0.06, 0.3, { type: 'lowpass', f0: 800 }); },
  smash() { if (!lim('sm', 60)) return; nz(0.45, 0.9, { type: 'lowpass', f0: 3500, f1: 150 }); osc('square', 95, 38, 0.25, 0.35); for (let i = 0; i < 4; i++) nz(0.05, 0.4, { f0: rnd(400, 1500), q: 3, t: 0.05 + i * 0.05 }); },
  throw() { nz(0.22, 0.3, { f0: 1200, f1: 3500, q: 5 }); },
  whirr() { if (!lim('wh', 110)) return; nz(0.09, 0.12, { f0: 2200, q: 6 }); },
  catch() { osc('triangle', 900, 1400, 0.07, 0.18); },
  chomp() { if (!lim('ch', 50)) return; osc('square', 320, 80, 0.1, 0.35); nz(0.08, 0.5, { type: 'lowpass', f0: 1400 }); },
  suck() { if (!lim('sk', 45)) return; osc('sine', 500, 1600, 0.07, 0.07); },
  spit() { nz(0.3, 0.8, { f0: 500, f1: 3000, q: 1 }); osc('sawtooth', 520, 120, 0.22, 0.3); osc('sine', 120, 50, 0.25, 0.7); },
  ping() { if (!lim('pi', 35)) return; osc('sine', 2500, 2300, 0.14, 0.14); osc('sine', 3700, 3500, 0.08, 0.07); },
  clang() { if (!lim('cl', 45)) return; osc('square', 820, 780, 0.2, 0.15); osc('square', 1230, 1190, 0.16, 0.08); nz(0.05, 0.3, { type: 'highpass', f0: 3000 }); },
  beep() { if (!lim('bp', 70)) return; osc('square', 1700, 0, 0.04, 0.1); },
  roll() { nz(0.16, 0.25, { f0: 650, f1: 260 }); },
  fall() { osc('sine', 900, 70, 1.1, 0.25); osc('square', 450, 35, 1.1, 0.05); },
  shred() { if (!lim('shr', 60)) return; nz(0.5, 0.85, { f0: 280, f1: 1600, q: 3 }); osc('sawtooth', 55, 140, 0.5, 0.45); },
  squish() { osc('sine', 340, 55, 0.22, 0.55); nz(0.16, 0.45, { type: 'lowpass', f0: 900 }); },
  crumble() { if (!lim('cr', 80)) return; nz(0.55, 0.5, { type: 'lowpass', f0: 700, f1: 90 }); },
  ghost(v = 1) { if (!lim('gh', 450)) return; osc('sine', 300, 470, 0.7, 0.07 * v); osc('sine', 305, 465, 0.7, 0.06 * v, { t: 0.05 }); nz(0.5, 0.05 * v, { f0: 2400, q: 8 }); },
  tick() { osc('square', 2600, 0, 0.015, 0.04); },
  combo(n) { osc('square', mtof(72 + Math.min(n, 14)), 0, 0.09, 0.08); osc('square', mtof(79 + Math.min(n, 14)), 0, 0.09, 0.05, { t: 0.05 }); },
  death() { osc('sawtooth', 420, 35, 1.0, 0.4); nz(0.7, 0.7, { type: 'lowpass', f0: 3200, f1: 90 }); osc('sine', 120, 30, 0.8, 0.8); },
  clear() { [0, 4, 7, 12, 16, 19].forEach((i, k) => osc('square', mtof(64 + i), 0, 0.18, 0.09, { t: k * 0.06 })); },
  ui() { osc('square', 660, 990, 0.05, 0.09); },
  pop() { osc('sine', 600, 1200, 0.06, 0.15); },
  caps(on) { osc('square', on ? 300 : 900, on ? 1200 : 200, 0.35, 0.18); osc('sine', 80, 40, 0.5, 0.8); nz(0.4, 0.5, { f0: on ? 500 : 5000, f1: on ? 5000 : 400, q: 2 }); },
  key() { if (!lim('ky', 40)) return; osc('square', rnd(1800, 2600), 0, 0.02, 0.06); nz(0.03, 0.25, { type: 'highpass', f0: 3000 }); },
  hurl() { nz(0.2, 0.45, { f0: 900, f1: 2800, q: 2 }); osc('triangle', 300, 120, 0.12, 0.25); },
  arrow() { if (!lim('ar', 40)) return; nz(0.09, 0.35, { f0: 2200, f1: 700, q: 4 }); osc('sine', 900, 400, 0.05, 0.08); },
  ice() { if (!lim('ice', 60)) return; for (let i = 0; i < 5; i++) osc('sine', rnd(2800, 5200), rnd(2400, 4800), rnd(0.08, 0.3), 0.05, { t: i * 0.02 }); nz(0.25, 0.35, { type: 'highpass', f0: 5000, f1: 2500 }); },
  fizzle() { osc('square', 400, 90, 0.18, 0.08); nz(0.15, 0.15, { f0: 1200, f1: 300 }); },
  type(n) { const f = mtof(57 + Math.min(n, 12) * 2); osc('square', f * 2, f, 0.05, 0.1); nz(0.035, 0.5, { type: 'highpass', f0: 2500 }); osc('sine', 120, 55, 0.08, 0.5); },
  inhale() { nz(0.45, 0.3, { f0: 300, f1: 2600, q: 1.2, att: 0.2 }); osc('sine', 220, 440, 0.4, 0.1, { att: 0.15 }); },
  cast(n) { nz(0.35, 0.7, { type: 'lowpass', f0: 6000, f1: 200, q: 0.7 }); osc('sawtooth', 110, 55, 0.4, 0.3); for (let i = 0; i < Math.min(n, 8); i++) osc('square', mtof(64 + i * 3), 0, 0.08, 0.07, { t: i * 0.035 }); },
  power(big) { const base = big ? 60 : 72; [0, 7, 12, 16, 19, 24].slice(0, big ? 6 : 3).forEach((i, k) => { osc('triangle', mtof(base + i), 0, 0.5, 0.14, { t: k * 0.045 }); osc('square', mtof(base + i + 12), 0, 0.2, 0.04, { t: k * 0.045 }); }); if (big) osc('sine', 60, 30, 0.8, 0.8); },
  rune(el) {
    if (el === 'fire') { nz(0.6, 0.8, { type: 'lowpass', f0: 300, f1: 4000, q: 0.8 }); osc('sawtooth', 80, 160, 0.4, 0.3); }
    else if (el === 'ice') { SFX.ice(); osc('sine', 1600, 2400, 0.4, 0.08); }
    else if (el === 'storm') { for (let i = 0; i < 4; i++) nz(0.06, 0.7, { type: 'highpass', f0: 2500, t: i * 0.05 }); osc('square', 60, 40, 0.3, 0.35); osc('sawtooth', 1200, 90, 0.2, 0.12); }
    else if (el === 'stone') { nz(0.7, 0.9, { type: 'lowpass', f0: 500, f1: 60 }); osc('sine', 55, 30, 0.6, 0.9); }
    else { [0, 4, 7, 11, 14].forEach((k, i) => osc('sine', mtof(72 + k), 0, 0.35, 0.07, { t: i * 0.035 })); osc('sine', 110, 55, 0.4, 0.5); }
  },
};

// --- music
function deg(sc, d) { const s = SCALES[sc] || SCALES.min, n = s.length, o = Math.floor(d / n); return s[((d % n) + n) % n] + 12 * o; }
// The soundtrack is rendered audio: a chapter's cfg.file (music/*.ogg, written as code in music/strudel) is looped through
// the same filter, drive and volume as the step sequencer below. The sequencer is the fallback: it plays cfg's patterns
// when the file cannot be loaded (opened from file://, offline, a browser without Ogg Vorbis).
const TRK = { bufs: new Map(), src: null, g: null, t: 0, phase: 0, rate: 1 };
function trkLoad(url) {
  if (!TRK.bufs.has(url)) {
    TRK.bufs.set(url, fetch(url).then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.arrayBuffer(); })
      .then(b => AU.ctx.decodeAudioData(b)).catch(e => { console.warn('music: ' + url + ' not loaded, playing the synthesized fallback', e); TRK.bufs.delete(url); return null; }));
  }
  return TRK.bufs.get(url);
}
// a decoded track is tens of megabytes: keep the menu's, the current one and the next one, drop the rest
function musPreload(cfg) {
  if (!AU.on || !cfg || !cfg.file) return;
  trkLoad(cfg.file);
  for (const url of [...TRK.bufs.keys()]) { if (TRK.bufs.size <= 3) break; if (url !== cfg.file && url !== MENU_MUSIC.file && !(MUS.cfg && url === MUS.cfg.file)) TRK.bufs.delete(url); }
}
function trkStop() {
  if (!TRK.src) return; const s = TRK.src, t = AU.ctx.currentTime;
  TRK.g.gain.cancelScheduledValues(t); TRK.g.gain.setTargetAtTime(0.0001, t, 0.08); try { s.stop(t + 0.6); } catch (e) { }
  TRK.src = TRK.g = null;
}
function trkStart(cfg, buf) {
  const c = AU.ctx, s = c.createBufferSource(), g = c.createGain(); s.buffer = buf; s.loop = true; s.playbackRate.value = TRK.rate = MUS.rate;
  g.gain.setValueAtTime(0.0001, c.currentTime); g.gain.setTargetAtTime(cfg.fvol || 0.8, c.currentTime, 0.12);
  s.connect(g); g.connect(AU.musIn); s.start(); TRK.src = s; TRK.g = g; TRK.t = c.currentTime; TRK.phase = 0; MUS.lpT = 0; MUS.drvT = -1;
}
function musPlay(cfg) {
  if (!AU.on || !cfg) return;
  trkStop();
  MUS.cfg = cfg; MUS.on = true; MUS.step = 0; MUS.next = AU.ctx.currentTime + 0.08; MUS.kickT.length = 0;
  AU.dly.delayTime.setValueAtTime((60 / cfg.bpm) * 0.75, AU.ctx.currentTime);
  AU.mus.gain.cancelScheduledValues(AU.ctx.currentTime); AU.mus.gain.setTargetAtTime(cfg.file ? 0.9 : cfg.vol || 0.5, AU.ctx.currentTime, 0.1);
  MUS.lpT = 0; MUS.drvT = -1;
  MUS.seq = !cfg.file;   // silence while the file loads, the sequencer only if it fails
  if (cfg.file) trkLoad(cfg.file).then(buf => {
    if (!MUS.on || MUS.cfg !== cfg || TRK.src) return;
    if (buf) trkStart(cfg, buf);
    else { MUS.seq = true; MUS.next = AU.ctx.currentTime + 0.08; AU.mus.gain.setTargetAtTime(cfg.vol || 0.5, AU.ctx.currentTime, 0.1); }
  });
}
function musStop() { MUS.on = false; trkStop(); if (AU.on) AU.mus.gain.setTargetAtTime(0.0001, AU.ctx.currentTime, 0.25); }
function musTick() {
  if (!AU.on || !MUS.on || !MUS.cfg) return;
  if (TRK.src) {   // a rendered track: wind down like a tape on death, pulse the beat from its tempo
    const now = AU.ctx.currentTime, dt = now - TRK.t; TRK.t = now;
    if (Math.abs(MUS.rate - TRK.rate) > 0.01) { TRK.rate = MUS.rate; TRK.src.playbackRate.setTargetAtTime(MUS.rate, now, 0.05); }
    const ph = TRK.phase + dt * TRK.rate * (MUS.cfg.fbpm || 100) / 60; if (Math.floor(ph) !== Math.floor(TRK.phase)) MUS.beat = 1; TRK.phase = ph;
    return;
  }
  if (!MUS.seq) return;
  const c = AU.ctx; let g = 0;
  if (MUS.next < c.currentTime - 0.3) MUS.next = c.currentTime + 0.03;
  while (MUS.next < c.currentTime + 0.14 && g++ < 12) {
    musStep(MUS.step, MUS.next);
    MUS.next += 60 / (MUS.cfg.bpm * MUS.rate) / 4; MUS.step++;
  }
  while (MUS.kickT.length && MUS.kickT[0] <= c.currentTime) { MUS.kickT.shift(); MUS.beat = 1; }
}
// per-frame mix targets
function musMix(up, ts, paused, dead) {
  if (!AU.on || !MUS.cfg) return;
  const file = !!TRK.src, base = file ? 6500 : MUS.cfg.lp || 2600;   // a rendered track is already mixed dark: muffle it less
  let lp = up ? 16000 : base; if (ts < 0.7) lp = up ? lp * 0.55 : Math.min(lp, 700 + 2600 * ts / 0.7); if (paused) lp = 380; if (dead) lp = 260;   // slowed time never slows the music: a CAPITAL stays open, a little duller (the same for every letter); in lowercase it goes behind a wall, duller the slower time runs
  const t = AU.ctx.currentTime;
  if (Math.abs(lp - MUS.lpT) / Math.max(lp, 1) > 0.04) { AU.musLP.frequency.setTargetAtTime(lp, t, 0.06); MUS.lpT = lp; }
  const dv = up && !paused ? (file ? 0.12 : 0.3) : 0; if (dv !== MUS.drvT) { AU.driveG.gain.setTargetAtTime(dv, t, 0.05); AU.cleanG.gain.setTargetAtTime(up ? 0.85 : 1, t, 0.05); MUS.drvT = dv; }
  MUS.up = up; MUS.rate = clamp(lerp(MUS.rate, dead ? 0.6 : 1, 0.08), 0.5, 1);   // only death winds the tape down
}
function musStep(step, t) {
  const C = MUS.cfg, s = step % 16, bar = Math.floor(step / 16), up = MUS.up;
  const chord = C.prog[Math.floor(bar / (C.bpc || 1)) % C.prog.length];
  const root = C.root + (up ? 5 : 0);
  const spb = 60 / (C.bpm * MUS.rate) / 4;
  if (C.kick[s] === 'x') mKick(t, up);
  if (C.snare[s] === 'x') mSnare(t);
  const hs = C.hat[s];
  if (hs === 'x' || hs === 'o') mHat(t, hs === 'o'); else if (up && (s & 1)) mHat(t, false);
  const bs = C.bass[s];
  if (bs !== '.') mBass(t, root + deg(C.sc, chord) - 24 + (bs === 'O' ? 12 : 0), spb * (bs === '-' ? 3.6 : 0.85), C.bassLP || 1200);
  const as = C.arp[s];
  if (as !== '.') mArp(t, root + deg(C.sc, chord + (+as) * 2) + (C.ao || 0), spb * 0.85, C.wave || 'square');
  if (s === 0 && bar % (C.bpc || 1) === 0) mPad(t, root, chord, C, spb * 16 * (C.bpc || 1));
}
function mKick(t, up) {
  const c = AU.ctx, o = c.createOscillator(), g = c.createGain();
  o.type = 'sine'; o.frequency.setValueAtTime(up ? 150 : 115, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.18);
  g.gain.setValueAtTime(1.0, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.42);
  o.connect(g); g.connect(AU.musIn); o.start(t); o.stop(t + 0.32); MUS.kickT.push(t);
}
function mSnare(t) { nz(0.2, 0.4, { at: t, f0: 950, q: 0.9, dest: AU.musIn }); osc('triangle', 180, 110, 0.12, 0.32, { at: t, dest: AU.musIn }); }
function mHat(t, open) { nz(open ? 0.14 : 0.045, open ? 0.13 : 0.1, { at: t, type: 'bandpass', f0: 6200, q: 1.4, dest: AU.musIn }); }
function mBass(t, m, len, lpf) {
  const c = AU.ctx, o = c.createOscillator(), o2 = c.createOscillator(), f = c.createBiquadFilter();
  o.type = 'sawtooth'; o2.type = 'square'; o.frequency.value = mtof(m); o2.frequency.value = mtof(m - 12) ; o2.detune.value = 6;
  f.type = 'lowpass'; f.Q.value = 7; f.frequency.setValueAtTime(160, t); f.frequency.exponentialRampToValueAtTime(lpf, t + 0.02); f.frequency.exponentialRampToValueAtTime(220, t + len);
  const g = envG(t, 0.004, 0.26, len);
  o.connect(f); o2.connect(f); f.connect(g); g.connect(AU.musIn); o.start(t); o2.start(t); o.stop(t + len + 0.05); o2.stop(t + len + 0.05);
}
function mArp(t, m, len, wave) {
  const c = AU.ctx, o = c.createOscillator(), f = c.createBiquadFilter();
  o.type = wave; o.frequency.value = mtof(m); f.type = 'lowpass'; f.frequency.value = 3400;
  const g = envG(t, 0.002, wave === 'triangle' ? 0.09 : 0.055, wave === 'triangle' ? len * 2.6 : len); o.connect(f); f.connect(g); g.connect(AU.musIn);
  const s = c.createGain(); s.gain.value = 0.5; g.connect(s); s.connect(AU.dly);
  o.start(t); o.stop(t + len + 0.05);
}
function mPad(t, root, chord, C, len) {
  const c = AU.ctx, f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = C.padLP || 900; f.Q.value = 0.5;
  const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(C.pad || 0.022, t + 0.35);
  g.gain.setValueAtTime(C.pad || 0.022, t + len * 0.85); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  f.connect(g); g.connect(AU.musIn);
  for (let i = 0; i < 3; i++) {
    const m = root + deg(C.sc, chord + i * 2) - 12;
    for (const dt of [-9, 9]) { const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = mtof(m); o.detune.value = dt; o.connect(f); o.start(t); o.stop(t + len + 0.05); }
  }
}
