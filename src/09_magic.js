// ===== spelling: you are the CAPITAL that starts the word. Hold ⇧, type the rest, let go. =====
const ELEM = {};
for (const c of 'EFRX') ELEM[c] = 'fire';
for (const c of 'CIJS') ELEM[c] = 'ice';
for (const c of 'MNVWZ') ELEM[c] = 'storm';
for (const c of 'DHLTU') ELEM[c] = 'stone';
for (const c of 'ABGKOPQY') ELEM[c] = 'arcane';
const ELEMDEF = {
  fire: { col: [1, 0.5, 0.12], col2: [1, 0.92, 0.45], chars: ['#', '@', '%', '^', '*'], name: 'FIRE', life: 1.4 },
  ice: { col: [0.45, 0.85, 1], col2: [0.92, 1, 1], chars: ['*', '+', '#', 'x', '*'], name: 'ICE', life: 1.1 },
  storm: { col: [0.55, 0.65, 1], col2: [1, 1, 1], chars: ['/', '\\', '|', '-', '~', '+'], name: 'STORM', life: 0.55 },
  stone: { col: [0.72, 0.62, 0.46], col2: [0.95, 0.86, 0.66], chars: ['#', '%', '#', ':'], name: 'STONE', life: 0.6 },
  arcane: { col: [0.85, 0.42, 1], col2: [1, 0.82, 1], chars: null, name: 'ARCANE', life: 0.9 }
};
const ELEM_LETTERS = {}; for (const L of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ') (ELEM_LETTERS[ELEM[L]] = ELEM_LETTERS[ELEM[L]] || []).push(L);
const INC_MAX = 10, INC_BREATH = 3.2, INC_TS = 0.07, RUNE_CELL = 0.52, RUNE_RANGE = 9;
const lcost = n => n === 0 ? 8 : 5;   // the first typed letter costs 8 mana, every further one 5: long words are the bargain
const LCOST = 8;
// 3x5 block font: stone letters are built out of real wall tiles
const FIG3 = {
  A: '010101111101101', B: '110101110101110', C: '011100100100011', D: '110101101101110', E: '111100110100111', F: '111100110100100', G: '011100101101011',
  H: '101101111101101', I: '111010010010111', J: '001001001101010', K: '101101110101101', L: '100100100100111', M: '101111111101101', N: '111101101101101',
  O: '111101101101111', P: '110101110100100', Q: '010101101111011', R: '110101110101101', S: '011100010001110', T: '111010010010010', U: '101101101101111',
  V: '101101101101010', W: '101101111111101', X: '101101010101101', Y: '101101010010010', Z: '111001010100111'
};
// words of power: (your letter + what you type) -> a real spell
const SPELLS = {
  bolt: { el: 'storm', cost: 20, tag: 'chain lightning' }, meteor: { el: 'fire', cost: 22, tag: 'a falling star' }, frost: { el: 'ice', cost: 18, tag: 'everything freezes' },
  inferno: { el: 'fire', cost: 14, tag: 'ring of fire' }, wall: { el: 'stone', cost: 4, tag: 'stone cage' }, aegis: { el: 'stone', cost: 4, tag: 'a keep around you' },
  vortex: { el: 'arcane', cost: 22, tag: 'black hole' }, blades: { el: 'arcane', cost: 16, tag: 'cut them all' }, blink: { el: 'arcane', cost: 6, tag: 'teleport' },
  erase: { el: 'arcane', cost: 16, tag: 'delete, delete, delete' }, caps: { el: 'arcane', cost: 10, tag: 'free CAPITALS' }, stop: { el: 'ice', cost: 24, tag: 'time stops for them' }, all: { el: 'arcane', cost: 0, tag: 'the works' }
};
// short, real words. A word that starts with your own letter is stronger and its surcharge is halved.
const POWER = {
  FIRE: 'inferno', BURN: 'inferno', ASH: 'inferno', ICE: 'frost', COLD: 'frost', BRR: 'frost', ZAP: 'bolt', BOLT: 'bolt', ARC: 'bolt',
  BOOM: 'meteor', COMET: 'meteor', NOVA: 'meteor', WALL: 'wall', CAGE: 'wall', BLOCK: 'wall', FORT: 'aegis', VOID: 'vortex', HOLE: 'vortex', ABYSS: 'vortex',
  CUT: 'blades', AXE: 'blades', SLASH: 'blades', WARP: 'blink', BLINK: 'blink', ALT: 'blink', STOP: 'stop', HALT: 'stop', DEL: 'erase', BACKSPACE: 'erase',
  CAPS: 'caps', CAPSLOCK: 'caps', ABRACADABRA: 'all'
};
const LINGER = 2.5;   // seconds you stay CAPITAL (real time) after a word
const grimOf = c => Object.keys(POWER).filter(w => w[0] === c.toUpperCase()).sort((a, b) => a.length - b.length || (a < b ? -1 : 1));

// --- incantation (typing)
const incOwn = () => G.char.toUpperCase();
const incWord = () => G.inc ? G.inc.typed : '';
function incCan() { return G.char === 'c' && G.state === 'play' && P.alive && P.upper && !G.capsOn && !P.dash && !P.bite; }   // only the Conjurer spells
function incOpen() {
  if (G.inc || !incCan()) return false;
  G.inc = { typed: '', times: [], t: 0, max: INC_BREATH, born: G.time, top: 0 };
  SFX.inhale(); punch(-0.05); aberr(5); ripple(P.x, P.y, 0.035);
  return true;
}
function incType(L) {
  const I = G.inc; if (!I || !ELEM[L]) return;
  if (I.typed.length >= INC_MAX) { if (lim('imax', 300)) SFX.fizzle(); return; }
  const cost = lcost(I.typed.length);
  if (P.meter < cost) { if (lim('rmana', 400)) { burst(P.x, P.y - 1.6, 'NO MANA', 0.5, [0.6, 0.6, 0.7, 1], WHT, { dy: 0.4 }); SFX.fizzle(); } return; }
  P.meter -= cost; I.typed += L; I.times.push(G.time); if (I.typed.length > I.top) { I.top = I.typed.length; I.t = Math.max(0, I.t - 0.4); }   // only a longer word buys more breath
  SFX.type(I.typed.length); punch(0.02); shake(0.07); P.pop = 0.5;
  if (POWER[incWord()]) { SFX.power(0); flash(0.14, [1, 0.9, 0.5]); aberr(6); }
}
function incBack() { const I = G.inc; if (!I || !I.typed) return; I.typed = I.typed.slice(0, -1); I.times.pop(); P.meter = Math.min(100, P.meter + lcost(I.typed.length)); SFX.key(); }
function incClose() { G.inc = null; if (P.upper && !G.capsOn) G.linger = Math.max(G.linger, LINGER); for (const k of IN.down) if (KEYMAP[k]) IN[KEYMAP[k]] = true; }
function incCancel() { const I = G.inc; if (!I) return; for (let i = 0; i < I.typed.length; i++) P.meter = Math.min(100, P.meter + lcost(i)); incClose(); if (I.typed) SFX.fizzle(); }
function incLayout(n) {
  let dx = IN.wx - P.x, dy = IN.wy - P.y; const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d;
  const sp = n > 1 ? Math.min(2.95 + 1.15 * Math.abs(dy), 12 / (n - 1)) : 0, span = (n - 1) * sp;
  const mid = Math.max(clamp(d, 3, 14), 2.8 + span / 2), out = [];   // centred on the cursor, but never on top of you
  for (let i = 0; i < n; i++) out.push([P.x + dx * (mid - span / 2 + i * sp), P.y + dy * (mid - span / 2 + i * sp)]);
  if (dx < -0.35 || (Math.abs(dx) <= 0.35 && dy < 0)) out.reverse();   // so the word always reads left-to-right / top-to-bottom
  return out;
}
function runeCells(L, el, x, y) {
  if (el === 'stone') { const ox = Math.floor(x), oy = Math.floor(y), g = FIG3[L] || FIG3.O, c = []; for (let r = 0; r < 5; r++) for (let k = 0; k < 3; k++) if (g[r * 3 + k] === '1') c.push([ox + k - 0.5, oy + r - 1.5]); return { cells: c, cs: 1 }; }
  return { cells: figCells(L).map(([k, r]) => [x + (k - 2) * RUNE_CELL, y + (r - 3) * RUNE_CELL]), cs: RUNE_CELL };
}
function spawnRune(L, el, x, y, delay, pw, fin) {
  const D = ELEMDEF[el], rc = runeCells(L, el, x, y);
  G.runes.push({ L, el, D, cells: rc.cells, cs: rc.cs, x, y, t: -delay, erupt: 0.06, life: D.life + 0.1, done: false, pw, fin, seed: Math.random() * 100 });
}
function incCast() {
  const I = G.inc; if (!I) return false;
  if (!I.typed) { incClose(); return false; }
  const word = I.typed, n = word.length, pos = incLayout(n), ang = Math.atan2(IN.wy - P.y, IN.wx - P.x), own = word[0] === incOwn();
  incClose();
  const sk = POWER[word], cost = sk ? Math.round(SPELLS[sk].cost * (own ? 0.5 : 1)) : 0, poor = sk && P.meter < cost, S = sk && !poor ? SPELLS[sk] : null;
  const pw = 1 + 0.12 * (n - 1) + (S ? 0.3 : 0) + (own ? 0.2 : 0), col = CH[G.char].col;
  if (poor && lim('rmana', 400)) { burst(P.x, P.y - 1.6, 'NO MANA', 0.5, [0.6, 0.6, 0.7, 1], WHT, { dy: 0.4 }); SFX.fizzle(); }
  const order = pos.map((p, i) => i).sort((a, b) => dist(pos[a][0], pos[a][1], P.x, P.y) - dist(pos[b][0], pos[b][1], P.x, P.y)), rank = []; order.forEach((i, k) => rank[i] = k);
  G.casts++; G.lastWord = word; G.castT = 1.4; if (!G.tutCast) { G.tutCast = true; store.set('tutCast', true); }
  let cx = 0, cy = 0;
  for (let i = 0; i < n; i++) { spawnRune(word[i], S ? S.el : ELEM[word[i]], pos[i][0], pos[i][1], 0.1 + rank[i] * 0.085, pw, rank[i] === n - 1); cx += pos[i][0] / n; cy += pos[i][1] / n; }
  G.linger = Math.max(G.linger, LINGER + n * 0.085);
  hitstop(0.05); shake(0.3 + n * 0.04); aberr(6 + n); punch(0.06); kickCam(ang + PI, 0.25); flash(S ? 0.35 : 0.18, S ? [1, 0.9, 0.55] : col); ripple(P.x, P.y, 0.05);
  ring(P.x, P.y, 2.4, 0.25, [...col, 1], 0.35, { chars: [word[0], '·', '*', '·'] });
  let px = P.x, py = P.y;
  order.forEach((i, k) => { const [x, y] = pos[i], D = ELEMDEF[S ? S.el : ELEM[word[i]]]; beam(px, py, x, y, 0.45, [...D.col2, 1], [...D.col, 1], 0.2 + k * 0.04, 1, 'dot'); px = x; py = y; });
  figBurst(P.x, P.y - 3.2, word, S ? 0.3 : 0.2 + Math.min(0.07, n * 0.012), S ? [1, 1, 0.75] : [1, 1, 1], S ? [1, 0.5, 0.1] : col, S ? 1.6 : 1, 4);
  SFX.cast(n); noise(P.x, P.y, 9);
  if (S) {
    P.meter = Math.max(0, P.meter - cost);
    const first = !G.grim[word]; if (first) { G.grim[word] = 1; store.set('grim', G.grim); G.score += 500; popup(P.x, P.y + 1.8, '+500', [1, 0.9, 0.5]); }
    SFX.power(1);
    SPELL_FX[sk]({ x: cx, y: cy, ang, pw, word, n: n + (own ? 2 : 0) });
  }
  return true;
}

// --- plain letters: each one erupts in its own element
function runeHits(R_, pad) {
  const hit = [];
  for (const e of G.enemies) {
    if (e.dead || e.gone || (e.kind === 'ghost' && !e.vis)) continue;
    if (e.kind === 'boss') { if (R_.cells.some(([x, y]) => bossNear(e, x, y, 0.35))) hit.push(e); continue; }
    if (R_.cells.some(([x, y]) => Math.hypot(e.x - x, e.y - y) < pad + e.r)) hit.push(e);
  }
  return hit;
}
function eruptRune(R_) {
  const D = R_.D, el = R_.el, pw = R_.pw, pad = R_.cs * 0.62 * (0.9 + 0.1 * pw), hits = runeHits(R_, pad), big = pw >= 1.45;
  const dirOf = e => { const dx = e.x - R_.x, dy = e.y - R_.y, l = Math.hypot(dx, dy) || 1; return [dx / l, dy / l]; };
  const word = t => { if (R_.fin) burst(R_.x, R_.y - 2.6, t, 0.8, [...D.col, 1], WHT); };
  shake(el === 'stone' ? 0.22 : 0.14); aberr(3); punch(0.015); if (lim('rs' + el, 70)) SFX.rune(el);
  dyn(R_.x, R_.y, el === 'storm' ? 11 : 7, D.col, el === 'storm' ? 3 : 2, el === 'fire' ? 0.8 : 0.4);
  for (const [x, y] of R_.cells) {
    if (el === 'fire') { flames(x, y, 1, 0.3); breakGlass(x, y); if (floorLike(tt(x, y))) WD.burn.set(Math.floor(y) * WD.w + Math.floor(x), { t: 2.2 * pw }); }
    else if (el === 'ice') { if (chance(0.4)) part({ x, y, vx: rnd(-1, 1), vy: rnd(-1, 1), sz: rnd(0.25, 0.45), slot: sAct(pick(['*', '+', '.'])), c: D.col2, life: rnd(0.5, 1), k: 'spark', drag: 3, glow: 1 }); stamp(x, y, 0.3, [0.35, 0.65, 0.95], 0.35); }
    else if (el === 'stone') debris(x, y, [':', '.', '%', '#'], 2, D.col, 4);
    else if (el === 'arcane' && chance(0.6)) part({ x, y, vx: rnd(-2, 2), vy: rnd(-2, 2), sz: 0.4, slot: sRune(rndi(0, 23)), c: D.col2, life: 0.6, k: 'spark', drag: 3, glow: 1.2 });
  }
  for (const br of G.barrels) if (br.alive && R_.cells.some(([x, y]) => Math.hypot(br.x - x, br.y - y) < pad + br.r)) { if (el === 'fire' || el === 'storm') barrelBoom(br, 0.08); else if (el === 'arcane') { const [nx, ny] = dirOf(br); br.vx += nx * 10; br.vy += ny * 10; } }
  for (const b of G.bullets) if (b.own === 'e' && R_.cells.some(([x, y]) => Math.hypot(b.x - x, b.y - y) < pad + 0.2)) { b.dead = true; sparks(b.x, b.y, 3, D.col2); }
  if (el === 'fire') { for (const e of hits) hitEnemy(e, big ? 3 : 2, 'fire', ...dirOf(e), { power: 4 }); word('FWOOSH'); }
  else if (el === 'ice') { for (const e of hits) { if (e.kind === 'boss') hitEnemy(e, 2, 'ice', 0, 0); else stun(e, (e.kind === 'heavy' ? 2.2 : 4.5) * pw, true); } word('KRSSH'); }
  else if (el === 'storm') {
    const done = new Set(hits), hops = 2 + Math.floor((pw - 1) * 4);
    for (const e of hits) { beam(R_.x, R_.y, e.x, e.y, 0.6, [1, 1, 1, 1], [...D.col2, 1], 0.22, 1, 'zap'); hitEnemy(e, big ? 3 : 2, 'zap', ...dirOf(e), { power: 5 }); }
    for (const src of hits) {
      let n = 0;
      for (const o of G.enemies.filter(o => !o.dead && !o.gone && !done.has(o) && o.kind !== 'boss' && !(o.kind === 'ghost' && !o.vis)).sort((a, b) => dist(a.x, a.y, src.x, src.y) - dist(b.x, b.y, src.x, src.y))) {
        if (n >= hops || dist(o.x, o.y, src.x, src.y) > 5.5) break; done.add(o); n++;
        beam(src.x, src.y, o.x, o.y, 0.6, [1, 1, 1, 1], [...D.col2, 1], 0.25, 1, 'zap'); hitEnemy(o, 2, 'zap', 0, 0, { power: 4 });
      }
    }
    flash(0.08, [0.8, 0.85, 1]); word('KRZZT');
  }
  else if (el === 'stone') {
    let raised = 0;
    for (const [x, y] of R_.cells) { if (P.alive && Math.floor(P.x) === Math.floor(x) && Math.floor(P.y) === Math.floor(y)) continue; if (raiseStone(x, y, 5 * pw)) raised++; }
    refreshMap(); G.flowDirty = true;
    for (const e of G.enemies) if (!e.dead && e.kind !== 'boss' && e.kind !== 'ghost' && tt(e.x, e.y) === T.STONE) killEnemy(e, 'stone', 0, 0, 0);
    for (const e of hits) if (e.kind === 'boss') hitEnemy(e, 2, 'stone', 0, 0);
    if (raised) word('KRUNCH');
  }
  else {
    for (const e of hits) hitEnemy(e, big ? 3 : 2, 'arcane', ...dirOf(e), { power: 12 });
    for (const e of G.enemies) { if (e.kind === 'boss' || e.kind === 'ghost' || e.gone) continue; const d = dist(e.x, e.y, R_.x, R_.y); if (d < 3.6) { const [nx, ny] = dirOf(e); e.vx += nx * 8 * pw; e.vy += ny * 8 * pw; } }
    for (const d of G.doors) if (!d.broken && dist(d.hx, d.hy, R_.x, R_.y) < 3.2) d.w += rnd(-10, 10);
    ring(R_.x, R_.y, 3.2, 0.2, [...D.col, 1], 0.4, { chars: [R_.L, '·', '*', '·'] }); word('WHOMP');
  }
  noise(R_.x, R_.y, 9);
}

// --- words of power
const foesNear = (x, y, r) => G.enemies.filter(e => !e.dead && !e.gone && !(e.kind === 'ghost' && !e.vis) && dist(e.x, e.y, x, y) < r);
function freeSpot(x, y) {
  const ok = (a, b) => !solid(a, b) && tt(a, b) !== T.PIT && tt(a, b) !== T.SHRED && tt(a, b) !== T.VOID && tt(a, b) !== T.CONV;
  if (ok(x, y)) return [x, y];
  for (let r = 1; r <= 5; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { const tx = Math.floor(x) + dx + 0.5, ty = Math.floor(y) + dy + 0.5; if (ok(tx, ty)) return [tx, ty]; }
  return null;
}
function stoneRing(cx, cy, R_, life) {
  let n = 0;
  for (let dy = -R_; dy <= R_; dy++) for (let dx = -R_; dx <= R_; dx++) {
    if (Math.max(Math.abs(dx), Math.abs(dy)) !== R_) continue; const tx = cx + dx, ty = cy + dy;
    if (Math.floor(P.x) === tx && Math.floor(P.y) === ty) continue;
    if (raiseStone(tx, ty, life)) { n++; debris(tx + 0.5, ty + 0.5, [':', '.', '%', '#'], 3, ELEMDEF.stone.col, 4); }
  }
  refreshMap(); G.flowDirty = true;
  for (const e of G.enemies) if (!e.dead && e.kind !== 'boss' && e.kind !== 'ghost' && tt(e.x, e.y) === T.STONE) killEnemy(e, 'stone', 0, 0, 0);
  shake(0.5); hitstop(0.04); burst(cx + 0.5, cy - R_ - 1.2, 'KRA-KOOM', 1, [...ELEMDEF.stone.col2, 1], WHT); SFX.rune('stone');
  return n;
}
const SPELL_FX = {
  bolt(c) {
    const D = ELEMDEF.storm, seen = new Set(), hops = 1 + c.n; let sx = P.x, sy = P.y, k = 0;
    const hop = () => {
      let best = null, bd = k === 0 ? 9 : 6; const ox = k === 0 ? c.x : sx, oy = k === 0 ? c.y : sy;
      for (const e of G.enemies) { if (e.dead || e.gone || seen.has(e) || (e.kind === 'ghost' && !e.vis)) continue; const d = dist(e.x, e.y, ox, oy); if (d < bd && (k === 0 || e.kind === 'boss' || los(sx, sy, e.x, e.y))) { bd = d; best = e; } }
      if (!best) { if (k === 0) beam(sx, sy, c.x, c.y, 0.9, [1, 1, 1, 1], [...D.col2, 1], 0.3, 1, 'zap'); return; }
      seen.add(best); beam(sx, sy, best.x, best.y, 1, [1, 1, 1, 1], [...D.col2, 1], 0.32, 1, 'zap');
      dyn(best.x, best.y, 10, D.col, 3.2, 0.3); flash(0.1, [0.8, 0.85, 1]); shake(0.2); aberr(5); SFX.rune('storm');
      sx = best.x; sy = best.y; hitEnemy(best, best.kind === 'boss' ? 4 : 3, 'zap', 0, 0, { power: 5 });
      if (k === 0) burst(sx, sy - 2, 'KRA-KRZZT', 1, [...D.col2, 1], WHT);
      if (++k < hops) later(0.06, hop);
    };
    hop();
  },
  meteor(c) {
    const sp = freeSpot(c.x, c.y) || [c.x, c.y];
    G.spells.push({ k: 'meteor', x: sp[0], y: sp[1], r: 2.8 + 0.3 * c.n, t: 0, life: 0.62, end(o) { explode(o.x, o.y, o.r, true); for (let i = 0; i < 26; i++) { const a = rnd(0, TAU), r = rnd(0, o.r * 0.8), x = o.x + Math.cos(a) * r, y = o.y + Math.sin(a) * r; if (floorLike(tt(x, y))) WD.burn.set(Math.floor(y) * WD.w + Math.floor(x), { t: rnd(1.5, 3) }); } shake(0.5); flash(0.4, [1, 0.8, 0.4]); G.inv = 0.5; } });
    SFX.fall();
  },
  frost(c) {
    flash(0.4, [0.7, 0.9, 1]); shake(0.4); ring(P.x, P.y, 15, 0.4, [0.6, 0.9, 1, 1], 0.7, { chars: ['*', '+', '·', 'x'] }); SFX.rune('ice');
    for (const e of G.enemies) {
      if (e.dead || e.gone || dist(e.x, e.y, P.x, P.y) > 16) continue;
      if (e.kind === 'boss') hitEnemy(e, 3, 'ice', 0, 0); else if (e.kind === 'ghost') { if (e.vis) hitEnemy(e, 2, 'ice', 0, 0); }
      else { stun(e, (e.kind === 'heavy' ? 0.6 : 1) * (2.5 + 0.7 * c.n), true); stamp(e.x, e.y, 0.9, [0.35, 0.65, 0.95], 0.5); }
    }
    for (const b of G.bullets) if (b.own === 'e') { b.dead = true; sparks(b.x, b.y, 3, [0.8, 1, 1]); }
    for (let i = 0; i < 80; i++) part({ x: P.x + rnd(-15, 15), y: P.y + rnd(-9, 9), vx: rnd(-1, 1), vy: rnd(0.5, 2.5), sz: rnd(0.25, 0.5), slot: sAct(pick(['*', '+', '.', '·'])), c: [0.85, 0.97, 1], life: rnd(0.8, 1.8), k: 'spark', drag: 1, glow: 1 });
    burst(P.x, P.y - 3.8, 'BRRRRR', 1.1, [0.6, 0.9, 1, 1], WHT);
  },
  inferno(c) {
    const seen = new Set(), x0 = P.x, y0 = P.y;
    for (let s = 0; s < 4 + c.n; s++) later(s * 0.05, () => {
      const r = 1.7 + s * 0.65, n = Math.round(r * 5);
      for (let i = 0; i < n; i++) {
        const a = i / n * TAU + s * 0.3, x = x0 + Math.cos(a) * r, y = y0 + Math.sin(a) * r; if (!floorLike(tt(x, y)) || !los(x0, y0, x, y)) continue;
        flames(x, y, 1, 0.25); WD.burn.set(Math.floor(y) * WD.w + Math.floor(x), { t: 2.2 }); breakGlass(x, y);
      }
      for (const e of G.enemies) {
        if (e.dead || e.gone || seen.has(e) || (e.kind === 'ghost' && !e.vis)) continue; const d = dist(e.x, e.y, x0, y0);
        if (Math.abs(d - r) < 0.75 && (e.kind === 'boss' || los(x0, y0, e.x, e.y))) { seen.add(e); hitEnemy(e, 3, 'fire', (e.x - x0) / (d || 1), (e.y - y0) / (d || 1), { power: 6 }); }
      }
      if (s === 0) { burst(x0, y0 - 3.8, 'FWOOOOSH', 1.1, [1, 0.5, 0.12, 1], YEL); shake(0.5); dyn(x0, y0, 13, [1, 0.5, 0.15], 3, 0.9); SFX.rune('fire'); }
    });
  },
  wall(c) { const sp = freeSpot(c.x, c.y) || [c.x, c.y]; stoneRing(Math.floor(sp[0]), Math.floor(sp[1]), 2, 7); for (const e of foesNear(sp[0], sp[1], 2.2)) if (e.kind !== 'boss') { stun(e, 1.2); bubble(e, '?!', YEL, 1); } },
  aegis(c) { stoneRing(Math.floor(P.x), Math.floor(P.y), 2, 5.5); P.inv = Math.max(P.inv, 0.6); },
  vortex(c) {
    const sp = freeSpot(c.x, c.y) || [c.x, c.y], D = ELEMDEF.arcane;
    G.spells.push({
      k: 'vortex', x: sp[0], y: sp[1], n: c.n, t: 0, life: 1,
      tick(o, dt) {
        for (const e of G.enemies) { if (e.dead || e.gone || e.kind === 'boss' || e.kind === 'ghost') continue; const dx = o.x - e.x, dy = o.y - e.y, d = Math.hypot(dx, dy); if (d < 10 && d > 0.25) { e.vx += dx / d * 95 * dt; e.vy += dy / d * 95 * dt; if (e.kind !== 'heavy' && e.state !== 'stun') stun(e, 0.35); } }
        for (const b of G.bullets) if (b.own === 'e' && dist(b.x, b.y, o.x, o.y) < 9) { b.vx += (o.x - b.x) * 30 * dt; b.vy += (o.y - b.y) * 30 * dt; }
        for (const br of G.barrels) if (br.alive) { const d = dist(br.x, br.y, o.x, o.y); if (d < 8 && d > 0.3) { br.vx += (o.x - br.x) / d * 40 * dt; br.vy += (o.y - br.y) / d * 40 * dt; } }
      },
      end(o) {
        for (const e of foesNear(o.x, o.y, 2 + 0.2 * o.n)) { const d = dist(e.x, e.y, o.x, o.y) || 1; hitEnemy(e, 4, 'arcane', (e.x - o.x) / d, (e.y - o.y) / d, { power: 14 }); }
        for (const b of G.bullets) if (dist(b.x, b.y, o.x, o.y) < 3.5) b.dead = true;
        for (const br of G.barrels) if (br.alive && dist(br.x, br.y, o.x, o.y) < 2.6) barrelBoom(br, 0.05);
        flash(0.4, D.col2); shake(0.8); hitstop(0.07); aberr(14); punch(0.09); ripple(o.x, o.y, 0.08); G.inv = 0.6; SFX.boom();
        ring(o.x, o.y, 7, 0.4, [...D.col, 1], 0.5, { chars: ['@', '·', '*', 'O'] }); burst(o.x, o.y - 1, 'FWOMP', 1.3, [...D.col, 1], WHT);
      }
    });
    dyn(sp[0], sp[1], 11, D.col, 2.6, 1.1); SFX.suck();
  },
  blades(c) {
    const col = CH[G.char].col, foes = foesNear(P.x, P.y, 11).sort((a, b) => dist(a.x, a.y, P.x, P.y) - dist(b.x, b.y, P.x, P.y)).slice(0, 1 + c.n);
    foes.forEach((e, i) => later(i * 0.07, () => {
      if (e.dead) return; const a = rnd(0, TAU);
      slashFx(e.x, e.y, a, 2.3, [1, 1, 1, 1], 1, 0.2); slashFx(e.x, e.y, a + PI / 2, 2.3, [...col, 1], -1, 0.24); beam(P.x, P.y, e.x, e.y, 0.3, [1, 1, 1, 1], [...col, 1], 0.1, 1, 'line');
      SFX.slash(); shake(0.16); hitEnemy(e, 3, 'arcane', Math.cos(a), Math.sin(a), { power: 8 });
    }));
    if (!foes.length) burst(P.x, P.y - 2, 'swish', 0.6, WHT, WHT);
  },
  blink(c) {
    let dx = IN.wx - P.x, dy = IN.wy - P.y; const d = Math.hypot(dx, dy) || 1, m = Math.min(d, 13);
    const sp = freeSpot(P.x + dx / d * m, P.y + dy / d * m); if (!sp) return;
    const ch = CH[G.char]; after(P.x, P.y, sAct(incOwn()), ch.upSize, 0, ch.col, 0.5); beam(P.x, P.y, sp[0], sp[1], 0.7, [1, 1, 1, 1], [...ch.col, 1], 0.25, 1, 'dot');
    P.x = sp[0]; P.y = sp[1]; P.vx = P.vy = 0; P.inv = Math.max(P.inv, 0.7); G.flowDirty = true;
    ring(P.x, P.y, 3, 0.3, [...ch.col, 1], 0.4); ripple(P.x, P.y, 0.06); SFX.dash(); shake(0.3);
    for (const e of foesNear(P.x, P.y, 2.8)) { if (e.kind === 'boss') continue; const dd = dist(e.x, e.y, P.x, P.y) || 1; e.vx += (e.x - P.x) / dd * 11; e.vy += (e.y - P.y) / dd * 11; stun(e, 1.1); }
  },
  erase(c) {
    for (const b of G.bullets) if (b.own === 'e') { b.dead = true; sparks(b.x, b.y, 3); }
    const foes = foesNear(c.x, c.y, 14).sort((a, b) => dist(a.x, a.y, c.x, c.y) - dist(b.x, b.y, c.x, c.y)).slice(0, 1 + Math.floor(c.n / 3));
    foes.forEach((e, i) => later(i * 0.13, () => {
      if (e.dead) return; burst(e.x + 0.6, e.y - 0.8, '<=', 0.9, WHT, WHT, { tc: [0.1, 0.1, 0.1] }); SFX.key(); SFX.thud(); shake(0.2); G.inv = 0.25;
      hitEnemy(e, e.kind === 'boss' ? 4 : 9, 'arcane', -1, 0, { power: 15 });
    }));
  },
  caps(c) { G.freeCaps = 7; SFX.caps(true); flash(0.4, [0.4, 1, 0.6]); G.inv = 0.6; shake(0.4); P.meter = Math.min(100, P.meter + 30); burst(P.x, P.y - 3.8, 'CAPS LOCK!', 1.1, [0.4, 1, 0.6, 1], WHT); },
  stop(c) { G.stopT = 2 + 0.4 * c.n; G.inv = 0.7; flash(0.35, [0.8, 0.95, 1]); shake(0.3); SFX.caps(false); ring(P.x, P.y, 16, 0.4, [0.8, 0.95, 1, 1], 0.6, { chars: ['|', '·', ':', '·'] }); burst(P.x, P.y - 3.8, 'S T O P', 1.1, [0.8, 0.95, 1, 1], WHT); },
  all(c) { c = { ...c, n: 5 }; SPELL_FX.frost(c); later(0.35, () => SPELL_FX.bolt(c)); later(0.8, () => SPELL_FX.meteor(c)); later(1.2, () => SPELL_FX.blades(c)); }
};

function runesUpdate(dt) {
  G.runeCd -= dt; G.castT -= dt;
  for (const R_ of G.runes) { R_.t += dt; if (!R_.done && R_.t >= R_.erupt) { R_.done = true; eruptRune(R_); } }
  if (G.runes.length) G.runes = G.runes.filter(R_ => R_.t < R_.life);
  for (const o of G.spells) { o.t += dt; if (o.tick && !o.done) o.tick(o, dt); if (o.t >= o.life && !o.done) { o.done = true; if (o.end) o.end(o); } }
  if (G.spells.length) G.spells = G.spells.filter(o => !o.done);
  for (const br of G.barrels) if (br.alive && burning(br.x, br.y)) barrelBoom(br, 0.15);
}
function runesDraw() {
  const dk = [0, 0, 0];
  for (const R_ of G.runes) {
    const D = R_.D, pre = R_.t < R_.erupt, k = clamp((R_.t - R_.erupt) / (R_.life - R_.erupt), 0, 1), cs = R_.cs;
    R_.cells.forEach(([x, y], i) => {
      if (pre) { spr(0, x, y, cs * 0.9, cs * 0.9, 0, sAct(R_.L), D.col2, 0.5 + 0.3 * Math.sin(G.time * 30 + i), dk, 0.4, 0.8); return; }
      const since = R_.t - R_.erupt;
      if (since < 0.16) { const q = 1 - since / 0.16; spr(1, x, y, cs * 1.4, cs * 1.4, 0, sAct('█'), mix3(D.col2, [1, 1, 1], q), 0.85 * q + 0.15, dk, 0, 1.6); }
      if (R_.el === 'stone') return;
      const fl = Math.floor(G.time * 14 + i * 3);
      const ch = R_.el === 'arcane' ? R_.L : D.chars[(fl + i) % D.chars.length];
      const a = R_.el === 'fire' ? (k < 0.6 ? 1 : (1 - k) / 0.4) * (0.75 + 0.25 * Math.sin(G.time * 30 + i)) : 1 - k * k;
      const pop = since < 0.08 ? 1.6 : 1, col = mix3(D.col2, D.col, Math.min(1, k * 1.6 + (i % 3) * 0.12));
      const j = R_.el === 'storm' ? rnd(-0.08, 0.08) : 0, lift = R_.el === 'fire' ? -0.25 * Math.min(1, since * 3) : 0;
      spr(1, x + j, y + j + lift, cs * 1.5 * pop, cs * 1.5 * pop, R_.el === 'storm' ? rnd(-0.3, 0.3) : 0, sAct(ch), col, a, dk, a * 0.7, 1.3);
    });
  }
  // spells in flight
  for (const o of G.spells) {
    const k = clamp(o.t / o.life, 0, 1);
    if (o.k === 'meteor') {
      const z = (1 - k) * (1 - k) * 16, mx = o.x + z * 0.45, my = o.y - z * 0.95, s = 2.4 + z * 0.22;
      spr(0, o.x, o.y, o.r * 2 * (0.3 + 0.7 * k), o.r * 1.6 * (0.3 + 0.7 * k), 0, SLOT.SOFT, dk, 0.75 * k, dk, 0, 0);
      const n = Math.round(o.r * 9); for (let i = 0; i < n; i++) { const a = i / n * TAU + G.time * 2; spr(0, o.x + Math.cos(a) * o.r * (1.15 - 0.15 * k), o.y + Math.sin(a) * o.r * (1.15 - 0.15 * k), 0.55, 0.55, a, sAct(i & 1 ? '!' : '·'), [1, 0.45, 0.1], 0.5 + 0.5 * k, dk, 0.5, 1); }
      for (let i = 0; i < 6; i++) { const q = i / 6; spr(2, mx + z * 0.07 * i + rnd(-0.2, 0.2), my - z * 0.15 * i + rnd(-0.2, 0.2), s * (1 - q * 0.7), s * (1 - q * 0.7), G.time * 9 + i, sAct(i ? pick(['*', '#', '%', '^']) : '@'), mix3([1, 0.95, 0.6], [1, 0.3, 0.05], q), 1 - q * 0.8, dk, 0.9 - q * 0.8, 1.6); }
    } else if (o.k === 'vortex') {
      const D = ELEMDEF.arcane, R0 = 7 * (1 - k * 0.75);
      spr(0, o.x, o.y, 3 + k * 3.5, 3 + k * 3.5, 0, SLOT.SOFT, dk, 0.9, dk, 0, 0);
      for (let i = 0; i < 54; i++) { const q = i / 54, a = q * 19 + G.time * (7 + k * 12), r = 0.4 + q * R0; spr(1, o.x + Math.cos(a) * r, o.y + Math.sin(a) * r * 0.86, 0.5 + 0.4 * (1 - q), 0.5 + 0.4 * (1 - q), a, sRune(i), mix3(D.col2, D.col, q), 0.95 - q * 0.6, dk, 0.5, 1.4); }
    }
  }
  // the word being spelled: ghost letters on the floor
  const I = G.inc;
  if (I && P.alive) {
    const n = I.typed.length, pos = incLayout(Math.max(1, n)), S = SPELLS[POWER[incWord()]], col = CH[G.char].col, pulse = 0.5 + 0.5 * Math.sin(G.time * 9);
    for (let i = 0; i < 10; i++) { const a = G.time * 2.5 + i / 10 * TAU; spr(2, P.x + Math.cos(a) * 1.9, P.y + Math.sin(a) * 1.9, 0.5, 0.5, 0, sRune(i * 2 + Math.floor(G.time * 4)), S ? [1, 0.85, 0.4] : col, 0.9, dk, 0.6, 1.2); }
    let px = P.x, py = P.y;
    pos.forEach(([x, y], i) => {
      const L = I.typed[i], el = L ? (S ? S.el : ELEM[L]) : null, D = el ? ELEMDEF[el] : null, lc = D ? D.col2 : [1, 1, 1];
      glyphLine(0, px, py, x, y, D ? D.col : col, 0.55, 0.42, 'dot', i, 0.6); px = x; py = y;
      if (!L) { spr(1, x, y, 1.6, 1.6, 0, sAct('_'), [1, 1, 1], 0.4 + 0.5 * pulse, dk, 0.5, 0.8); return; }
      const age = G.time - I.times[i], slam = 1 + 1.8 * Math.max(0, 1 - age / 0.14), rc = runeCells(L, el, x, y);
      for (const [cx, cy] of rc.cells) spr(1, x + (cx - x) * slam, y + (cy - y) * slam, rc.cs * 1.35 * slam, rc.cs * 1.35 * slam, 0, sAct(el === 'stone' ? '#' : L), mix3(D.col, lc, 0.35 + 0.4 * pulse), 0.62 + 0.3 * pulse, dk, 0.55, S ? 1.3 : 0.7);
    });
  }
  let nb = 0;
  for (const [i, b] of WD.burn) {
    if (nb++ > 260) break; const x = i % WD.w + 0.5, y = Math.floor(i / WD.w) + 0.5, a = Math.min(1, b.t * 1.5);
    const ch = ['^', '*', '"', '^'][Math.floor(G.time * 11 + i) & 3];
    spr(1, x + Math.sin(G.time * 7 + i) * 0.12, y - 0.1, 0.75, 0.75, 0, sAct(ch), mix3([1, 0.9, 0.4], [1, 0.35, 0.08], (i * 0.37) % 1), a, dk, 0.4 * a, 1.3);
  }
}
