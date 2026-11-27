// ===== game state, particles, ASCII FX, lights =====
const G = {
  state: 'boot', lvl: 0, L: LEVELS[0], char: store.get('char', 'a'), time: 0, lt: 0, score: 0, combo: 0, comboT: 0, maxCombo: 0, kills: 0, total: 0,
  ts: 1, pScale: 1, hitstop: 0, slowT: 0,
  cam: { x: 0, y: 0, vx: 0, vy: 0, zoom: 60, punch: 0, rot: 0, rotT: 0, trauma: 0, kx: 0, ky: 0, sx: 0, sy: 0 },
  ab: 0, flash: 0, flashCol: [1, 1, 1], inv: 0, desat: 0, speed: 0,
  enemies: [], bullets: [], parts: [], fxs: [], doors: [], barrels: [], lamps: [], dyn: [], delayed: [], shocks: [], rips: [], runes: [],
  exitOpen: false, cleared: false, deadT: 0, boss: null, capsOn: false, flowDirty: true, flowT: 0, ftx: -1, fty: -1,
  paused: false, info: null, deaths: 0, ups: 0, casts: 0, eid: 1, done: store.get('done', {}), god: false, msgT: 0, demoT: 0, endT: 0, killer: '', runeCd: 0,
  inc: null, spells: [], grim: store.get('grim', {}), freeCaps: 0, lastWord: '', linger: 0, stopT: 0, castT: 0, resAt: 0, titleT: 0, tutCast: store.get('tutCast', false), castN: store.get('castN', 0), selW: 'ZAP', selT: -9, tutSel: store.get('tutSel', false), tutUp: store.get('tutUp', false), tutRoll: store.get('tutRoll', false), vig: 1.15, sky: [0.5, 0.5, 0.5]
};
const BLOOD = hex('#b0102a'), BLOOD_D = hex('#d01838');
const blood = () => BLOOD_D;
const lumOf = c => c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11;

function part(o) {
  if (G.parts.length > 1800) G.parts.splice(0, 300);
  o.z = o.z || 0; o.vz = o.vz || 0; o.vr = o.vr || 0; o.rot = o.rot === undefined ? rnd(0, TAU) : o.rot; o.t = 0;
  o.a = o.a === undefined ? 1 : o.a; o.drag = o.drag === undefined ? 2 : o.drag; o.g = o.g === undefined ? 16 : o.g; o.life = o.life || 1;
  G.parts.push(o); return o;
}
function partsUpdate(dt) {
  for (const p of G.parts) {
    p.t += dt;
    if (p.k === 'spark' || p.k === 'smoke' || p.k === 'glow' || p.k === 'ink' || p.k === 'fire') {
      p.x += p.vx * dt; p.y += p.vy * dt; const d = Math.exp(-p.drag * dt); p.vx *= d; p.vy *= d; p.rot += p.vr * dt;
      if (p.k === 'smoke') p.sz += dt * 0.6; if (p.k === 'fire') { p.vy -= dt * 2.5; p.sz *= Math.exp(-dt * 1.2); } continue;
    }
    if (p.k === 'fall') { p.sz *= Math.exp(-dt * 2.2); p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt; continue; }
    if (p.z > 0 || p.vz > 0) {
      p.vz -= p.g * dt; p.z += p.vz * dt; const ox = p.x, oy = p.y; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      if (opaque(p.x, p.y)) { if (opaque(p.x, oy)) { p.vx *= -0.4; p.x = ox; } if (opaque(p.x, p.y)) { p.vy *= -0.4; p.y = oy; } if (p.k === 'blood') { stamp(p.x, p.y, p.sz * 0.6, p.c, 0.6); p.t = p.life; } }
      if (p.z <= 0) {
        p.z = 0;
        if (p.k === 'blood') { stamp(p.x, p.y, p.sz * 0.75, p.c, 0.75); p.t = p.life; }
        else { p.vz = -p.vz * 0.35; if (p.vz < 0.8) p.vz = 0; p.vx *= 0.55; p.vy *= 0.55; p.vr *= 0.4; }
      }
    } else {
      const d = Math.exp(-p.drag * 3 * dt); p.vx *= d; p.vy *= d; p.x += p.vx * dt; p.y += p.vy * dt;
      if (tt(p.x, p.y) === T.PIT) { p.k = 'fall'; p.vx *= 0.2; p.vy *= 0.2; }
    }
  }
  if (G.parts.length) G.parts = G.parts.filter(p => p.t < p.life);
}
function partsDraw() {
  for (const p of G.parts) {
    const lf = 1 - p.t / p.life;
    const a = p.a * (p.k === 'deb' || p.k === 'shell' ? Math.min(1, lf * 5) : p.k === 'smoke' ? lf * 0.5 : lf);
    const s = p.sz * (1 + p.z * 0.22);
    spr(p.top ? 2 : 1, p.x, p.y, s, s, p.rot, p.slot, p.c, a, INK, p.ol ? a * 0.8 : 0, p.glow || 0);
  }
}
function gore(x, y, dx, dy, n, col, power = 1) {
  const gl = ['%', '&', ',', ';', '*', "'", '.', '%'];
  for (let i = 0; i < n; i++) {
    const s = rnd(2, 9) * power, a = Math.atan2(dy, dx) + rnd(-0.9, 0.9) * (dx || dy ? 1 : 3.5);
    part({ x, y, z: rnd(0.2, 0.7), vx: Math.cos(a) * s, vy: Math.sin(a) * s, vz: rnd(1, 5), sz: rnd(0.28, 0.55), slot: sMono(pick(gl)), c: col, life: 3, k: 'blood', vr: rnd(-10, 10) });
  }
  splat(x, y, dx, dy, 3 + (n >> 2), col, power);
}
function debris(x, y, chars, n, col, sp = 6, o = {}) {
  for (let i = 0; i < n; i++) {
    const a = rnd(0, TAU), s = rnd(1, sp);
    part(Object.assign({ x, y, z: rnd(0.2, 0.9), vx: Math.cos(a) * s + (o.vx || 0), vy: Math.sin(a) * s + (o.vy || 0), vz: rnd(1.5, 6), sz: rnd(0.25, 0.5), slot: sAct(pick(chars)), c: col, life: rnd(1.5, 3.5), k: 'deb', vr: rnd(-14, 14), ol: o.ol, glow: o.glow || 0 }, o.extra || {}));
  }
}
function sparks(x, y, n, col = [1, 0.85, 0.3], sp = 9) {
  for (let i = 0; i < n; i++) { const a = rnd(0, TAU), s = rnd(2, sp); part({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, sz: rnd(0.18, 0.34), slot: sMono(pick(['+', '*', '·', "'"])), c: col, life: rnd(0.15, 0.4), k: 'spark', drag: 6, glow: 1 }); }
}
function smokeAt(x, y, n, col = [0.32, 0.3, 0.3]) {
  for (let i = 0; i < n; i++) part({ x: x + rnd(-0.6, 0.6), y: y + rnd(-0.6, 0.6), vx: rnd(-1.2, 1.2), vy: rnd(-1.2, 1.2), sz: rnd(0.5, 1), slot: sMono(pick(['░', '▒', '%', '~'])), c: col, life: rnd(0.8, 1.6), k: 'smoke', drag: 1.5, vr: rnd(-1, 1) });
}
function flames(x, y, n, spread = 0.5, col1 = [1, 0.85, 0.3], col2 = [1, 0.3, 0.08]) {
  for (let i = 0; i < n; i++) part({ x: x + rnd(-spread, spread), y: y + rnd(-spread, spread), vx: rnd(-0.6, 0.6), vy: rnd(-1.8, -0.4), sz: rnd(0.3, 0.6), slot: sAct(pick(['^', '*', "'", '"', '^'])), c: mix3(col1, col2, Math.random()), life: rnd(0.35, 0.8), k: 'fire', drag: 1, glow: 1 });
}
function dust(x, y, n = 3) { for (let i = 0; i < n; i++) part({ x: x + rnd(-0.2, 0.2), y: y + rnd(-0.2, 0.2), vx: rnd(-1, 1), vy: rnd(-1, 1), sz: rnd(0.2, 0.35), slot: sMono(pick(['.', ',', "'", '`'])), c: mix3(G.L.P.c.FB, [0.6, 0.6, 0.6], 0.4), life: rnd(0.3, 0.6), k: 'smoke', drag: 4 }); }

const WORDS = {
  slash: ['SHNK', 'SLASH', 'FWIP', 'SKRT'], shot: ['THUNK', 'WHAM', 'KRAK'], boom: ['THWACK', 'WHAP', 'KLONK'], dash: ['ZWIP', 'VWOOP', 'SHHNK'],
  crush: ['CRUNCH', 'SPLUD', 'KRAK'], pound: ['KRA-THOOM'], explode: ['KA-BOOM', 'BOOOM', 'KRAKOOM'], shred: ['SIZZLE', 'HISSS'], squish: ['SQUISH', 'SPLORT'],
  pit: ['AAAaaa...'], chomp: ['CHOMP', 'GULP', 'NOM'], spit: ['PTOO', 'PTANG'], reflect: ['PING', 'RETURN TO SENDER'], door: ['BONK', 'WHAM'], pop: ['POP'], teamkill: ['OOPS'], bite: ['CHOMP', 'NOM'],
  fire: ['FWOOSH', 'SCORCH', 'BURN'], ice: ['KRSSH', 'FROZEN'], shatter: ['SHATTER', 'KRISH'], zap: ['KRZZT', 'ZZAP', 'BZZT'], arcane: ['WHOMP', 'FOOM', 'PWANG'], stone: ['KRUNCH', 'ENTOMBED']
};
const YEL = [1, 0.82, 0.3, 1], WHT = [1, 1, 1, 1], RED4 = [1, 0.25, 0.3, 1], CYN = [0.4, 0.9, 1, 1], MAG = [1, 0.35, 0.85, 1], GRN = [0.5, 1, 0.55, 1];
// text never sits on the hero and never on other text: boxes, not points
const heroR = () => P.upper && G.char === 'b' ? 1.7 : 0.9;
function offHero(x, y, hw, hh) { if (!P.alive) return y; const r = heroR(); if (Math.abs(x - P.x) < hw + r && Math.abs(y - P.y) < hh + r) y = P.y - r - hh - 0.25; return y; }
const bigOf = f => f && f.k === 'pop' ? Math.min(1.6, 1 + 0.15 * ((f.n || 1) - 1)) : 1;
let UNX = 0;   // the sideways step unstack() took, for the caller to add to x
function unstack(x, y, hw = 1.1, self = null) {
  const sb = bigOf(self), r = heroR(); UNX = 0;
  const hits = (xx, yy, f) => f !== self && ((((f.k === 'burst' && f.t < 0.5) || (f.k === 'pop' && f.t < f.life)) && Math.abs(f.x - xx) < (f.hw || 1.1) * bigOf(f) + hw * sb && Math.abs((f.k === 'pop' && !f.nd ? f.y - f.t / f.life * 1.2 : f.y) - yy) < 0.35 * (bigOf(f) + sb)) || (f.k === 'fig' && f.t < f.life - 0.15 && Math.abs(f.x - xx) < ([...f.txt].length * 6 - 1) * f.cell * 0.4 + hw && Math.abs(f.y - yy) < f.cell * 3.6 + 0.35));   // big words count too
  const clash = yy => G.fxs.some(f => hits(x, yy, f)), onHero = (xx, yy) => P.alive && Math.abs(xx - P.x) < hw + r && Math.abs(yy - P.y) < 0.3 + r;
  const y0 = y; for (let k = 0; k < 4 && clash(y); k++) y -= 0.8;
  if (clash(y)) { let yd = y0; for (let k = 0; k < 4 && (clash(yd) || onHero(x, yd)); k++) yd += 0.8; if (!clash(yd) && !onHero(x, yd)) y = yd; }   // no room above: try below
  if (clash(y)) {   // the column is full: step sideways, else the oldest words there make way for the newest
    y = y0; const d = hw * sb + 1.2;
    for (const s of [-1, 1]) if (!UNX && !onHero(x + s * d, y0) && !G.fxs.some(f => hits(x + s * d, y0, f))) UNX = s * d;
    if (!UNX) for (const f of G.fxs) if ((f.k === 'burst' || f.k === 'pop') && hits(x, y0, f)) f.life = Math.min(f.life, f.t + 0.1);
    x += UNX;
  }
  const zz = Math.max(G.cam.zoom || 60, G.cam.zbase || 0), tpp = zz * innerHeight / Math.max(1, R.H), camTop = G.cam.y - R.H / 2 / zz;   // the zoom the camera is settling to, not a pen's zoom-out
  const top = 0.7 + (IN.touch ? camTop + (innerHeight > innerWidth ? 150 : 90) / tpp : camTop + (G.msgT > 0 ? 125 : 70) / tpp);   // + the word's own drift up
  if (y < top) { y = top; for (let k = 0; k < 5 && clash(y); k++) y += 0.8; const r = heroR(); if (P.alive && Math.abs(x - P.x) < hw + r && Math.abs(y - P.y) < 0.5 + r) { y = P.y + r + 0.75; for (let k = 0; k < 5 && clash(y); k++) y += 0.8; } }   // pinned under the HUD strip (or the banner), later ones stack downward; never onto the hero
  return y;
}
function burst(x, y, txt, size = 1, c1 = YEL, c2 = WHT, o = {}) {
  const hw = (txt.length + 2) * 0.22 * Math.max(size * 0.72, minText(14)) + 0.3, hh = 0.45 * size;
  y = unstack(x, offHero(x, y, hw, hh), hw); x += UNX; { const zz = Math.max(G.cam.zoom || 60, G.cam.zbase || 0), half = R.W / 2 / zz, sl = G.cam.x - half + hw * 0.8, sr = G.cam.x + half - hw * 0.8; if (sl < sr) x = clamp(x, sl, sr); }   // never off the side of the screen
  const tc = o.tc && lumOf(o.tc) > 0.3 ? o.tc : c1;
  G.fxs.push({ k: 'burst', now: o.now, hw, hh, x: x + rnd(-0.25, 0.25), y: y + rnd(-0.12, 0.12), t: 0, life: o.life || 0.85, txt, size, rot: rnd(-0.12, 0.12), c1: tc, c2, seed: Math.random(), dy: o.dy === undefined ? 0.7 : o.dy, deco: o.star !== false });
}
function figBurst(x, y, txt, cell = 0.26, cA = YEL, cB = RED4, life = 1.1, depth = 2) { G.fxs.push({ k: 'fig', x, y, txt, cell, cA, cB, t: 0, life, depth }); }
function ring(x, y, r1, th, col, life = 0.4, o = {}) { G.fxs.push({ k: 'ring', x, y, t: 0, life, r1, th, col, chars: o.chars || ['o', '*', '·', '*'], low: o.low }); }
// a let-go that does nothing says so, quietly
function newStrike(kind) { G.strike = { id: (G.strike ? G.strike.id : 0) + 1, t: G.time, kind }; G.zapRef = 0; }
function standDown() { ring(P.x, P.y, 1.2, 0.1, [0.6, 0.6, 0.7, 1], 0.25, { chars: ['·'] }); SFX.tick(); P.quiet = 1; }
function popup(x, y, txt, col = [1, 0.85, 0.35]) { const hw = txt.length * 0.13 * Math.max(0.55, minText(12)) / 0.55 + 0.2; y = unstack(x, offHero(x, y, hw, 0.3), hw); x += UNX; { const zz = Math.max(G.cam.zoom || 60, G.cam.zbase || 0), half = R.W / 2 / zz, sl = G.cam.x - half + hw, sr = G.cam.x + half - hw; if (sl < sr) x = clamp(x, sl, sr); } G.fxs.push({ k: 'pop', hw, hh: 0.3, x, y, t: 0, life: 0.9, txt, col }); }   // never on top of the hero
function bubble(e, txt, col = WHT, life = 0.9) { G.fxs.push({ k: 'bub', e, x: e.x, y: e.y, t: 0, life, txt, col }); }
function slashFx(x, y, ang, r, col, dir, life = 0.17, span = 1.05) { G.fxs.push({ k: 'slash', x, y, ang, r, col, dir, t: 0, life, span }); }
function beam(x, y, x2, y2, w, c1, c2, life = 0.08, add = 1, style = 'line') { G.fxs.push({ k: 'beam', x, y, x2, y2, w, c1, c2, t: 0, life, add, style, seed: Math.random() }); }
function after(x, y, slot, size, rot, col, life = 0.25) { G.fxs.push({ k: 'aft', x, y, slot, size, rot, col, t: 0, life }); }
function disc(x, y, r, c1, c2, life = 0.35) { G.fxs.push({ k: 'disc', x, y, r, c1, c2, t: 0, life, seed: Math.random() * 100 }); }
function tele(x, y, r, life, col = RED4) { const f = { k: 'tele', x, y, r, t: 0, life, col }; G.fxs.push(f); return f; }
function banner(txt, col = YEL, life = 1.6) { G.msg = txt; G.msgT = life; G.msgCol = col; G.fxs = G.fxs.filter(f => f.k !== 'fig' || f.t > f.life * 0.6 || /CLEAR|DELETED|ALL CAPS|CAPS LORD/.test(f.txt)); }
// a burst of streaks flying out of a point (anime impact lines); ang + spread narrow it to a cone
function speedLines(x, y, n, col, len = 3, ang = null, spread = PI) { G.fxs.push({ k: 'lines', x, y, t: 0, life: 0.28, col, len, rays: Array.from({ length: n }, () => [ang === null ? rnd(0, TAU) : ang + rnd(-spread, spread), rnd(0.6, 1.2), rnd(0, 0.4)]) }); }
// one frame of a foe or the hero blown up in white: the impact frame every kill gets
function impact(x, y, slot, size, col) { G.fxs.push({ k: 'imp', x, y, t: 0, life: 0.09, slot, size, col }); }

function shake(a) { G.cam.trauma = Math.min(1, G.cam.trauma + a); }
function punch(z) { G.cam.punch = clamp(G.cam.punch + z, -0.25, 0.3); }
function kickCam(a, d) { G.cam.kx += Math.cos(a) * d; G.cam.ky += Math.sin(a) * d; }
function flash(a, col = [1, 1, 1]) { if (a >= G.flash) { G.flash = a; G.flashCol = col; } }
function hitstop(t) { if (G.stopHeld) { G.stopHeld.n++; G.stopHeld.t = Math.max(G.stopHeld.t, t); return; } G.hitstop = Math.max(G.hitstop, t); }   // during a blink the freezes are collected and land as one
function aberr(a) { G.ab = Math.max(G.ab, a); }
function ripple(x, y, s = 0.03) { G.rips.push({ x, y, t: 0, s }); if (G.rips.length > 4) G.rips.shift(); }
function dyn(x, y, rad, col, int, life) { G.dyn.push({ x, y, rad, col, int, life, t: 0 }); }

// a glyph size (in tiles) that is at least px CSS pixels tall on this screen: popups stay readable on a phone
const minText = px => px / Math.max(1, (G.cam.zoom || 60) * innerHeight / Math.max(1, R.H || innerHeight)) / 0.62;
function fxUpdate(dt) {
  for (const f of G.fxs) { f.t += dt; if (f.k === 'bub' && f.e) { f.x = f.e.x; f.y = f.e.y; } if ((f.k === 'burst' || f.k === 'pop') && P.alive) { const r = heroR(); if (Math.abs(f.x - P.x) < (f.hw || 1) + r && Math.abs(f.y - P.y) < (f.hh || 0.4) + r) f.y -= 6 * dt; } }   // a word the hero lands on drifts off him
  if (G.fxs.length) G.fxs = G.fxs.filter(f => f.t < f.life);
  for (const r of G.rips) r.t += dt; G.rips = G.rips.filter(r => r.t < 0.7);
  for (const d of G.dyn) d.t += dt; G.dyn = G.dyn.filter(d => d.t < d.life);
}
const dirChar = a => { const q = Math.round((((a % PI) + PI) % PI) / (PI / 4)) % 4; return q === 0 ? '-' : q === 1 ? '\\' : q === 2 ? '|' : '/'; };
function glyphLine(l, x, y, x2, y2, col, a, size, style, seed, glow = 0.8) {
  const dx = x2 - x, dy = y2 - y, L = Math.hypot(dx, dy); if (L < 0.05) return;
  const n = Math.max(1, Math.floor(L / (size * 0.55))), ang = Math.atan2(dy, dx), nx = -dy / L, ny = dx / L;
  for (let i = 0; i <= n; i++) {
    const u = i / n; let px = x + dx * u, py = y + dy * u, ch;
    if (style === 'zap') { const j = Math.sin(seed * 50 + i * 2.7 + G.time * 40) * 0.3 * Math.sin(u * PI); px += nx * j; py += ny * j; ch = pick(['/', '\\', '|', '-', '~', '+']); }
    else if (style === 'dot') ch = '·'; else if (style === 'dash') ch = (i & 1) ? '-' : '='; else ch = dirChar(ang);
    spr(l, px, py, size, size, 0, sAct(ch), col, a, INK, a * 0.5, glow);
  }
}
function fxDraw() {
  const ink = G.L.P.c.Ink;
  for (const f of G.fxs) if (f.k !== 'pop') fxDraw1(f, ink);
  for (const f of G.fxs) if (f.k === 'pop') fxDraw1(f, ink);   // score popups on top of everything
}
function fxDraw1(f, ink) {
  {
    const k = f.t / f.life;
    if (f.k === 'burst') {
      const sA = f.t < 0.08 ? outBack(f.t / 0.08) : k > 0.75 ? Math.max(0, 1 - (k - 0.75) / 0.25) : 1;
      const y = f.y - f.dy * outCubic(k), sz = Math.max(f.size * 0.72, minText(14)) * sA, txt = f.deco ? '*' + f.txt + '*' : f.txt;
      text(2, txt, f.x, y, sz, f.rot, 'act', f.c1, sA, [0, 0, 0], sA * 0.9, { pop: f.now ? 1 : f.t * Math.max(1, txt.length / 7), glow: 0.9 });   // a long word is fully typed by ~0.45 s
    } else if (f.k === 'fig') {
      const fa = k > 0.8 ? 1 - (k - 0.8) / 0.2 : 1;
      figText(2, f.txt, f.x, f.y - k * 0.5, f.cell, 0, (r, i) => mix3(f.cA, f.cB, r), fa, { pop: f.t, jit: 0.04, t: f.t, glow: 0.7, depth: f.depth });
    } else if (f.k === 'ring') {
      const r = Math.max(0.05, f.r1 * outCubic(k)), n = clamp(Math.round(TAU * r / 0.42), 8, 90), a = (1 - k) * (f.col[3] || 1);
      for (let i = 0; i < n; i++) { const an = i / n * TAU + f.t * 1.5; spr(f.low ? 0 : 1, f.x + Math.cos(an) * r, f.y + Math.sin(an) * r, 0.55 + f.th, 0.55 + f.th, an, sAct(f.chars[i % f.chars.length]), f.col, a, ink, a * 0.6, 0.9); }
    } else if (f.k === 'disc') {
      const R_ = f.r * (0.45 + 0.75 * outCubic(Math.min(1, k * 1.6))), a = 1 - k * k, N = 30;
      for (let i = 0; i < N; i++) {
        const h1 = Math.sin(f.seed + i * 12.9898) * 43758.5453, u = h1 - Math.floor(h1), h2 = Math.sin(f.seed + i * 78.233) * 12543.123, v = h2 - Math.floor(h2);
        const rr = Math.sqrt(u) * R_, an = v * TAU + f.t * (i & 1 ? 2 : -2), d = rr / Math.max(R_, 0.01);
        const col = mix3(mix3([1, 1, 0.85], f.c1, Math.min(1, d * 1.6)), f.c2, Math.max(0, d * 1.4 - 0.4));
        spr(1, f.x + Math.cos(an) * rr, f.y + Math.sin(an) * rr, 0.6 + (1 - d) * 0.5, 0.6 + (1 - d) * 0.5, an, sAct(['@', '#', '%', '*', '&', '#'][i % 6]), col, a, ink, a * 0.4, 1);
      }
    } else if (f.k === 'slash') {
      const span = f.span || 1.05, n = Math.round(9 * span / 1.05), sw = Math.min(1, k * 2.6), a = 1 - k;
      for (let i = 0; i < n; i++) {
        const u = i / (n - 1); if ((f.dir > 0 ? u : 1 - u) > sw) continue;
        const an = f.ang + (u - 0.5) * 2 * span, px = f.x + Math.cos(an) * f.r * 0.75, py = f.y + Math.sin(an) * f.r * 0.75;
        spr(1, px, py, 0.72, 0.72, 0, sAct(dirChar(an + PI / 2)), f.col, a, ink, a * 0.5, 1);
      }
    } else if (f.k === 'beam') {
      const a = 1 - k;
      if (f.add) { const dx = f.x2 - f.x, dy = f.y2 - f.y, L = Math.hypot(dx, dy); if (L > 0.01) fx(1, (f.x + f.x2) / 2, (f.y + f.y2) / 2, L, f.w * 1.6, Math.atan2(dy, dx), 4, f.t, 0, [f.c1[0], f.c1[1], f.c1[2], a * 0.35], [f.c2[0], f.c2[1], f.c2[2], a * 0.35], 40, 4, 0.9); }
      glyphLine(1, f.x, f.y, f.x2, f.y2, f.c2, a, Math.max(0.4, f.w * 0.6), f.style, f.seed);
    } else if (f.k === 'aft') {
      spr(1, f.x, f.y, f.size, f.size, f.rot, f.slot, f.col, (1 - k) * 0.5, ink, (1 - k) * 0.3, 0.6);
    } else if (f.k === 'pop') {
      const big = Math.min(1.6, 1 + 0.15 * ((f.n || 1) - 1)), fl = f.mt !== undefined && G.time - f.mt < 0.12, flc = G.flash > 0.15 ? [1, 0.25, 0.1] : [1, 1, 1]; text(2, f.txt, f.x, f.y - (f.nd ? 0 : k * 1.2), Math.max(0.55, minText(12)) * big, 0, 'act', fl ? flc : f.col, 1 - k * k, [0, 0, 0], 1 - k * k, { pop: f.n > 1 ? f.t * 2.5 : f.t, glow: fl ? 1.2 : 0.4 });
    } else if (f.k === 'bub') {
      const s = f.t < 0.12 ? outBack(f.t / 0.12) : k > 0.8 ? (1 - (k - 0.8) / 0.2) : 1, by = f.y - 1.05 - Math.abs(Math.sin(f.t * 10)) * 0.12;
      gspr(2, sAct(f.txt[0]), f.x, by, 1.25 * s, 0, f.col, 1, [0, 0, 0], 1, 1);
      if (f.txt.length > 1) gspr(2, sAct(f.txt[1]), f.x + 0.38, by, 1.25 * s, 0, f.col, 1, [0, 0, 0], 1, 1);
    } else if (f.k === 'lines') {
      const e = outCubic(k), a = 1 - k;
      for (const [an, sp, d0] of f.rays) {
        const r0 = (0.5 + d0 + e * f.len * 0.9 * sp), r1 = r0 + f.len * 0.55 * sp * (1 - k * 0.7), c = Math.cos(an), s = Math.sin(an);
        glyphLine(1, f.x + c * r0, f.y + s * r0, f.x + c * r1, f.y + s * r1, f.col, a, 0.5, 'line', 0, 1.1);
      }
    } else if (f.k === 'imp') {
      const s = f.size * (1.05 + k * 0.35); gspr(2, f.slot, f.x, f.y, s, 0, [1, 1, 1], 1 - k, f.col, 1 - k, 0.7, 1);
    } else if (f.k === 'tele') {
      const pu = 0.5 + 0.5 * Math.sin(G.time * 20), al = 0.4 + 0.6 * k * pu;
      if (f.w) { const nx = Math.round(f.w * 2 / 0.5), ny = Math.round(f.h * 2 / 0.5); for (let i = 0; i <= nx; i++) for (const sy of [-1, 1]) spr(0, f.x - f.w + i * f.w * 2 / nx, f.y + sy * f.h, 0.6, 0.6, 0, sAct('×'), f.col, al, ink, 0.5, 0.8); for (let i = 1; i < ny; i++) for (const sx of [-1, 1]) spr(0, f.x + sx * f.w, f.y - f.h + i * f.h * 2 / ny, 0.6, 0.6, 0, sAct('×'), f.col, al, ink, 0.5, 0.8); spr(0, f.x, f.y, f.w * 2, f.h * 2, 0, SLOT.SOLID, f.col, 0.08 + 0.12 * k, ink, 0, 0); }
      else { const n = clamp(Math.round(TAU * f.r / 0.5), 8, 60); for (let i = 0; i < n; i++) { const an = i / n * TAU; spr(0, f.x + Math.cos(an) * f.r, f.y + Math.sin(an) * f.r, 0.6, 0.6, 0, sAct('×'), f.col, al, ink, 0.5, 0.8); } }
    }
  }
}
// braziers / torches drawn as glyphs
function lampsDraw() {
  const lc = G.L.P.lamp;
  for (const l of G.lamps) {
    const fl = Math.sin(G.time * 13 + l.x * 7) * Math.sin(G.time * 7.3 + l.y);
    gspr(1, sAct('¥'), l.x, l.y + 0.12, 0.95, 0, [0.6, 0.5, 0.4], 1, [0, 0, 0], 0.9, 0.2);
    const ch = ['^', '*', '^', '&'][Math.floor(G.time * 9 + l.x) & 3];
    gspr(1, sAct(ch), l.x + fl * 0.05, l.y - 0.32, 0.85 + fl * 0.08, 0, mix3([1, 0.95, 0.6], lc, 0.5 + fl * 0.3), 1, [0, 0, 0], 0.5, 1.4);
    if (chance(0.03)) part({ x: l.x + rnd(-0.1, 0.1), y: l.y - 0.4, vx: rnd(-0.3, 0.3), vy: rnd(-1.4, -0.6), sz: 0.22, slot: sMono(pick(["'", '.', '*'])), c: lc, life: rnd(0.4, 0.9), k: 'spark', drag: 0.5, glow: 1 });
  }
}
function collectLights() {
  let n = 0; const P_ = LBUF.P, C_ = LBUF.C, D_ = LBUF.D;
  const add = (x, y, rad, c, i, dx = 0, dy = 0, cut = 0, cone = 0) => {
    if (n >= 48) return; const k = n * 4;
    P_[k] = x; P_[k + 1] = y; P_[k + 2] = rad; P_[k + 3] = 0; C_[k] = c[0]; C_[k + 1] = c[1]; C_[k + 2] = c[2]; C_[k + 3] = i; D_[k] = dx; D_[k + 1] = dy; D_[k + 2] = cut; D_[k + 3] = cone; n++;
  };
  const L = G.L, lc = L.P.lamp;
  for (const l of G.lamps) { const fl = 0.85 + 0.15 * Math.sin(G.time * 13 + l.x * 7) * Math.sin(G.time * 7.3 + l.y); add(l.x, l.y, 7.5, lc, 1.15 * fl); }
  if (['play', 'dead', 'paused', 'results', 'intro'].includes(G.state)) {
    const ch = CH[G.char];
    if (P.alive) add(P.x, P.y, P.upper ? 8 : 3, P.upper ? mix3(ch.col, L.P.c.Sh, 0.4) : ch.col, P.upper ? 1.4 : 0.5);
    for (const e of G.enemies) {
      if (e.dead) continue;
      if (e.kind === 'watch' && e.state !== 'stun') add(e.x, e.y, LANTERN.r, [1, 0.85, 0.55], 1.6, Math.cos(e.ang), Math.sin(e.ang), Math.cos(LANTERN.a), 1);
      else if (e.kind === 'ghost' && e.vis) add(e.x, e.y, 3.5, hex('#b388ff'), 0.9);
      else if (e.kind === 'bomber') add(e.x, e.y, e.arm > 0 ? 3.5 : 2.2, [1, 0.4, 0.1], e.arm > 0 ? 1.2 * (0.5 + 0.5 * Math.sin(G.time * 40)) : 0.6);
      else if (e.kind === 'boss') add(e.x, e.y, 11, G.capsOn ? hex('#5aff8a') : [1, 0.5, 0.4], G.capsOn ? 1.4 : 0.8);
    }
    if (G.cleared) for (const x of G.info.exits.slice(0, 2)) add(x.x, x.y, 6, L.P.c.Acc, 1.2 + 0.3 * Math.sin(G.time * 6));
    let b = 0; for (const [i] of WD.burn) { if (b++ > 10) break; add(i % WD.w + 0.5, Math.floor(i / WD.w) + 0.5, 3.2, [1, 0.5, 0.15], 0.6); }
  }
  for (const d of G.dyn) { const k = 1 - d.t / d.life; add(d.x, d.y, d.rad, d.col, d.int * k * k); }
  for (const s of G.shocks) add(s.x, s.y, s.r + 2, [1, 0.3, 0.2], 0.6);
  LBUF.n = n;
}
