// ===== spelling: the Conjurer's spellbook. Hold ⇧, type a spell's word, let go. =====
const ELEMDEF = {
  fire: { col: [0.92, 0.44, 0.18], col2: [0.98, 0.84, 0.44] },
  ice: { col: [0.56, 0.84, 0.78], col2: [0.92, 0.96, 0.90] },
  storm: { col: [0.58, 0.68, 0.94], col2: [0.96, 0.94, 0.86] },
  stone: { col: [0.76, 0.64, 0.44], col2: [0.94, 0.85, 0.66] },
  arcane: { col: [0.76, 0.50, 0.88], col2: [0.94, 0.84, 0.96] }
};
// The whole book. A spell is learnt in its chapter (ch is the 0-based chapter index) and stays learnt after it.
// Only these words can be typed: a letter that leads to no spell is refused, so there is no such thing as a typo.
const BOOK = [
  { w: 'FIRE', fx: 'inferno', el: 'fire', cost: 25, ch: 0, tag: 'ring of fire around you' },
  { w: 'ZAP', fx: 'bolt', el: 'storm', cost: 25, ch: 0, tag: 'lightning, foe to foe' },
  { w: 'ICE', fx: 'frost', el: 'ice', cost: 35, ch: 1, tag: 'freeze every foe in sight' },
  { w: 'WARP', fx: 'blink', el: 'arcane', cost: 15, ch: 2, tag: 'teleport to the cursor' },
  { w: 'WALL', fx: 'wall', el: 'stone', cost: 20, ch: 3, tag: 'stone cage at the cursor' },
  { w: 'BOOM', fx: 'meteor', el: 'fire', cost: 40, ch: 4, tag: 'a falling star at the cursor' },
  { w: 'STOP', fx: 'stop', el: 'ice', cost: 45, ch: 6, tag: 'the world stops, you do not' },
  { w: 'VOID', fx: 'vortex', el: 'arcane', cost: 45, ch: 7, tag: 'black hole at the cursor' }
];
const INC_MAX = 6, INC_BREATH = 4, INC_TS = 0.07, SPELL_N = 4, AFTERCAST = 0.8;
const bookNow = () => BOOK.filter(s => s.ch <= G.lvl);
const bookNew = () => BOOK.filter(s => s.ch === G.lvl);
const bookMin = () => Math.min(...bookNow().map(s => s.cost));
const bookFor = typed => bookNow().filter(s => s.w.startsWith(typed));   // the spells still possible
const bookWord = typed => bookNow().find(s => s.w === typed) || null;

// --- incantation (typing)
const incWord = () => G.inc ? G.inc.typed : '';
function incCan() { return G.char === 'c' && G.state === 'play' && P.alive && P.upper && !G.capsOn && !P.dash && !P.bite; }   // only the Conjurer spells
function incOpen() {
  if (G.inc || !incCan()) return false;
  G.inc = { typed: '', t: 0, max: INC_BREATH, bad: -9, badL: '' };
  SFX.inhale(); punch(-0.05); aberr(5); ripple(P.x, P.y, 0.035);
  return true;
}
function incType(L) {
  const I = G.inc; if (!I || !/^[A-Z]$/.test(L)) return;
  const next = I.typed + L;
  if (I.typed.length >= INC_MAX || !bookFor(next).length) {   // no spell goes that way: the letter is refused, it costs nothing
    I.bad = G.time; I.badL = L; shake(0.06); if (lim('ibad', 120)) SFX.fizzle(); return;
  }
  I.typed = next; I.t = Math.max(0, I.t - 0.4);   // every letter buys a little breath
  SFX.type(next.length); punch(0.02); shake(0.07); P.pop = 0.5;
  if (bookWord(next)) { SFX.power(0); flash(0.12, [1, 0.9, 0.5]); aberr(6); }
}
function incBack() { const I = G.inc; if (!I || !I.typed) return; I.typed = I.typed.slice(0, -1); SFX.key(); }
function incClose(cast) {
  G.inc = null;
  if (P.upper && !G.capsOn) G.linger = cast ? AFTERCAST : 0;   // after a spell you stay CAPITAL for a moment while it lands
  for (const k of IN.down) if (KEYMAP[k]) IN[KEYMAP[k]] = true;
}
function incCancel() { if (!G.inc) return; const had = !!G.inc.typed; incClose(false); if (had) SFX.fizzle(); }
function fizzle(txt) { burst(P.x, P.y - 1.8, txt, 0.55, [0.7, 0.7, 0.8, 1], WHT, { dy: 0.4 }); SFX.fizzle(); }
function incCast() {
  const I = G.inc; if (!I) return false;
  const word = I.typed, S = bookWord(word);
  if (!word) { incClose(false); return false; }   // a tap of ⇧ with nothing typed: nothing happens, nothing is spent
  if (!S) { incClose(false); fizzle(word + '…?'); return false; }   // an unfinished word fizzles for free
  if (P.meter < S.cost) { incClose(false); fizzle('NO MANA'); return false; }
  incClose(true);
  P.meter -= S.cost;
  const D = ELEMDEF[S.el], ang = Math.atan2(IN.wy - P.y, IN.wx - P.x), col = CH[G.char].col;
  G.casts++; G.lastWord = word; G.castT = 1.4; if (!G.tutCast) { G.tutCast = true; store.set('tutCast', true); }
  hitstop(0.05); shake(0.35); aberr(8); punch(0.06); kickCam(ang + PI, 0.25); flash(0.3, D.col2); ripple(P.x, P.y, 0.05);
  ring(P.x, P.y, 2.4, 0.25, [...D.col, 1], 0.35, { chars: [word[0], '·', '*', '·'] });
  if (!['inferno', 'frost', 'stop'].includes(S.fx)) beam(P.x, P.y, IN.wx, IN.wy, 0.45, [...D.col2, 1], [...D.col, 1], 0.25, 1, 'dot');
  figBurst(P.x, P.y - 3.2, word, 0.3, [1, 1, 0.8], D.col, 1.4, 4);
  SFX.cast(word.length); SFX.power(1); noise(P.x, P.y, 9);
  if (!G.grim[word]) { G.grim[word] = 1; store.set('grim', G.grim); G.score += 500; popup(P.x, P.y + 1.8, '+500', [1, 0.9, 0.5]); }
  SPELL_FX[S.fx]({ x: IN.wx, y: IN.wy, ang, n: SPELL_N, col });
  return true;
}

// --- the spells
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
// who a ZAP will hit: the foe nearest the cursor, then hop by hop to whoever is close and in sight
function boltChain(x, y, hops) {
  const out = [], seen = new Set(); let sx = P.x, sy = P.y;
  for (let k = 0; k < hops; k++) {
    let best = null, bd = k === 0 ? 9 : 6; const ox = k === 0 ? x : sx, oy = k === 0 ? y : sy;
    for (const e of G.enemies) { if (e.dead || e.gone || seen.has(e) || (e.kind === 'ghost' && !e.vis)) continue; const d = dist(e.x, e.y, ox, oy); if (d < bd && (k === 0 || e.kind === 'boss' || los(sx, sy, e.x, e.y))) { bd = d; best = e; } }
    if (!best) break; seen.add(best); out.push(best); sx = best.x; sy = best.y;
  }
  return out;
}
const blinkSpot = () => { const dx = IN.wx - P.x, dy = IN.wy - P.y, d = Math.hypot(dx, dy) || 1, m = Math.min(d, 13); return freeSpot(P.x + dx / d * m, P.y + dy / d * m); };
const INFERNO_R = n => 1.7 + (3 + n) * 0.65, METEOR_R = n => 2.8 + 0.3 * n, VORTEX_R = n => 2 + 0.2 * n, FROST_R = 16;
const SPELL_FX = {
  bolt(c) {
    const D = ELEMDEF.storm, chain = boltChain(c.x, c.y, 1 + c.n);
    if (!chain.length) { beam(P.x, P.y, c.x, c.y, 0.9, [1, 1, 1, 1], [...D.col2, 1], 0.3, 1, 'zap'); SFX.rune('storm'); return; }
    let sx = P.x, sy = P.y;
    chain.forEach((e, k) => later(k * 0.06, () => {
      if (e.dead || e.gone) return;
      beam(sx, sy, e.x, e.y, 1, [1, 1, 1, 1], [...D.col2, 1], 0.32, 1, 'zap');
      dyn(e.x, e.y, 10, D.col, 3.2, 0.3); flash(0.1, [0.8, 0.85, 1]); shake(0.2); aberr(5); SFX.rune('storm');
      sx = e.x; sy = e.y; hitEnemy(e, e.kind === 'boss' ? 4 : 3, 'zap', 0, 0, { power: 5 });
      if (k === 0) burst(sx, sy - 2, 'KRA-KRZZT', 1, [...D.col2, 1], WHT);
    }));
  },
  meteor(c) {
    const sp = freeSpot(c.x, c.y) || [c.x, c.y];
    G.spells.push({ k: 'meteor', x: sp[0], y: sp[1], r: METEOR_R(c.n), t: 0, life: 0.62, end(o) { explode(o.x, o.y, o.r, true); for (let i = 0; i < 26; i++) { const a = rnd(0, TAU), r = rnd(0, o.r * 0.8), x = o.x + Math.cos(a) * r, y = o.y + Math.sin(a) * r; if (floorLike(tt(x, y))) WD.burn.set(Math.floor(y) * WD.w + Math.floor(x), { t: rnd(1.5, 3) }); } shake(0.5); flash(0.4, [1, 0.8, 0.4]); G.inv = 0.5; } });
    SFX.fall();
  },
  frost(c) {
    flash(0.4, [0.7, 0.9, 1]); shake(0.4); ring(P.x, P.y, FROST_R, 0.4, [0.6, 0.9, 1, 1], 0.7, { chars: ['*', '+', '·', 'x'] }); SFX.rune('ice');
    for (const e of G.enemies) {
      if (e.dead || e.gone || dist(e.x, e.y, P.x, P.y) > FROST_R) continue;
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
      for (const br of G.barrels) if (br.alive && Math.abs(dist(br.x, br.y, x0, y0) - r) < 0.75) barrelBoom(br, 0.1);
      if (s === 0) { burst(x0, y0 - 3.8, 'FWOOOOSH', 1.1, [1, 0.5, 0.12, 1], YEL); shake(0.5); dyn(x0, y0, 13, [1, 0.5, 0.15], 3, 0.9); SFX.rune('fire'); }
    });
  },
  wall(c) { const sp = freeSpot(c.x, c.y) || [c.x, c.y]; stoneRing(Math.floor(sp[0]), Math.floor(sp[1]), 2, 7); for (const e of foesNear(sp[0], sp[1], 2.2)) if (e.kind !== 'boss') { stun(e, 1.2); bubble(e, '?!', YEL, 1); } },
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
        for (const e of foesNear(o.x, o.y, VORTEX_R(o.n))) { const d = dist(e.x, e.y, o.x, o.y) || 1; hitEnemy(e, 4, 'arcane', (e.x - o.x) / d, (e.y - o.y) / d, { power: 14 }); }
        for (const b of G.bullets) if (dist(b.x, b.y, o.x, o.y) < 3.5) b.dead = true;
        for (const br of G.barrels) if (br.alive && dist(br.x, br.y, o.x, o.y) < 2.6) barrelBoom(br, 0.05);
        flash(0.4, D.col2); shake(0.8); hitstop(0.07); aberr(14); punch(0.09); ripple(o.x, o.y, 0.08); G.inv = 0.6; SFX.boom();
        ring(o.x, o.y, 7, 0.4, [...D.col, 1], 0.5, { chars: ['@', '·', '*', 'O'] }); burst(o.x, o.y - 1, 'FWOMP', 1.3, [...D.col, 1], WHT);
      }
    });
    dyn(sp[0], sp[1], 11, D.col, 2.6, 1.1); SFX.suck();
  },
  blink(c) {
    const sp = blinkSpot(); if (!sp) return;
    const ch = CH[G.char]; after(P.x, P.y, sAct('C'), ch.upSize, 0, ch.col, 0.5); beam(P.x, P.y, sp[0], sp[1], 0.7, [1, 1, 1, 1], [...ch.col, 1], 0.25, 1, 'dot');
    P.x = sp[0]; P.y = sp[1]; P.vx = P.vy = 0; P.inv = Math.max(P.inv, 0.7); G.flowDirty = true;
    ring(P.x, P.y, 3, 0.3, [...ch.col, 1], 0.4); ripple(P.x, P.y, 0.06); SFX.dash(); shake(0.3);
    for (const e of foesNear(P.x, P.y, 2.8)) { if (e.kind === 'boss') continue; const dd = dist(e.x, e.y, P.x, P.y) || 1; e.vx += (e.x - P.x) / dd * 11; e.vy += (e.y - P.y) / dd * 11; stun(e, 1.1); }
  },
  stop(c) { G.stopT = 2 + 0.4 * c.n; G.inv = 0.7; flash(0.35, [0.8, 0.95, 1]); shake(0.3); SFX.caps(false); ring(P.x, P.y, 16, 0.4, [0.8, 0.95, 1, 1], 0.6, { chars: ['|', '·', ':', '·'] }); burst(P.x, P.y - 3.8, 'S T O P', 1.1, [0.8, 0.95, 1, 1], WHT); }
};

function runesUpdate(dt) {
  G.castT -= dt;
  for (const o of G.spells) { o.t += dt; if (o.tick && !o.done) o.tick(o, dt); if (o.t >= o.life && !o.done) { o.done = true; if (o.end) o.end(o); } }
  if (G.spells.length) G.spells = G.spells.filter(o => !o.done);
  for (const br of G.barrels) if (br.alive && burning(br.x, br.y)) barrelBoom(br, 0.15);
}
// a dotted circle on the floor: where a spell will land
function dotRing(x, y, r, col, a, ch = '·', gap = 0.75) {
  const n = clamp(Math.round(TAU * r / gap), 10, 120), dk = [0, 0, 0], sp = G.time * 0.6;
  for (let i = 0; i < n; i++) { const an = i / n * TAU + sp / Math.max(1, r); spr(0, x + Math.cos(an) * r, y + Math.sin(an) * r, 0.62, 0.62, 0, sAct(ch), col, a, dk, a * 0.6, 1); }
}
// while you spell: show exactly what the spell will do before you let go
function spellPreview() {
  const I = G.inc; if (!I || !P.alive || !I.typed) return;
  const cand = bookFor(I.typed); if (cand.length !== 1) return;
  const S = cand[0], done = S.w === I.typed, D = ELEMDEF[S.el], dk = [0.02, 0.02, 0.02];
  const a = done ? 0.6 + 0.35 * Math.sin(G.time * 10) : 0.38, col = done ? D.col2 : D.col, n = SPELL_N;
  const aimLine = (x, y) => glyphLine(0, P.x, P.y, x, y, D.col, a * 0.8, 0.42, 'dot', 0, 0.6);
  const mark = e => { const s = e.kind === 'boss' ? 4 : e.size; gspr(2, sAct('✦'), e.x, e.y - s * 0.55, 0.92, G.time * 3, col, a + 0.25, dk, 0.9, 1.15); };
  if (S.fx === 'inferno') { dotRing(P.x, P.y, INFERNO_R(n), col, a, '✦'); dotRing(P.x, P.y, 1.7, col, a * 0.6, '*'); }
  else if (S.fx === 'frost') { for (const e of G.enemies) if (!e.dead && !e.gone && !(e.kind === 'ghost' && !e.vis) && dist(e.x, e.y, P.x, P.y) <= FROST_R) mark(e); dotRing(P.x, P.y, 2.2, col, a, '*'); }
  else if (S.fx === 'stop') { dotRing(P.x, P.y, 2.2, col, a, ':'); for (const e of G.enemies) if (!e.dead && !e.gone && !(e.kind === 'ghost' && !e.vis) && dist(e.x, e.y, P.x, P.y) < 16) mark(e); }
  else if (S.fx === 'bolt') {
    const ch = boltChain(IN.wx, IN.wy, 1 + n); let px = P.x, py = P.y;
    if (!ch.length) aimLine(IN.wx, IN.wy);
    for (const e of ch) { glyphLine(0, px, py, e.x, e.y, D.col2, a, 0.45, 'dot', 0, 1); mark(e); px = e.x; py = e.y; }
    dotRing(IN.wx, IN.wy, 9, D.col, a * 0.35, '·', 1.6);
  }
  else if (S.fx === 'blink') { const sp = blinkSpot(); if (sp) { aimLine(sp[0], sp[1]); gspr(1, sAct('C'), sp[0], sp[1], CH.c.upSize, 0, CH.c.col, a * 0.85, dk, a * 0.6, 0.8); } }
  else if (S.fx === 'wall') {
    const sp = freeSpot(IN.wx, IN.wy) || [IN.wx, IN.wy], cx = Math.floor(sp[0]), cy = Math.floor(sp[1]); aimLine(cx + 0.5, cy + 0.5);
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (Math.max(Math.abs(dx), Math.abs(dy)) === 2) gspr(0, sAct('#'), cx + dx + 0.5, cy + dy + 0.5, 0.92, 0, col, a, dk, a * 0.75, 0.8);
  }
  else if (S.fx === 'meteor') { const sp = freeSpot(IN.wx, IN.wy) || [IN.wx, IN.wy]; aimLine(sp[0], sp[1]); dotRing(sp[0], sp[1], METEOR_R(n), col, a, '*'); for (const e of foesNear(sp[0], sp[1], METEOR_R(n))) mark(e); }
  else if (S.fx === 'vortex') { const sp = freeSpot(IN.wx, IN.wy) || [IN.wx, IN.wy]; aimLine(sp[0], sp[1]); dotRing(sp[0], sp[1], VORTEX_R(n), col, a, '✦'); dotRing(sp[0], sp[1], 10, D.col, a * 0.3, '·', 1.6); }
}
function runesDraw() {
  const dk = [0.02, 0.02, 0.02];
  // spells in flight
  for (const o of G.spells) {
    const k = clamp(o.t / o.life, 0, 1);
    if (o.k === 'meteor') {
      const z = (1 - k) * (1 - k) * 16, mx = o.x + z * 0.45, my = o.y - z * 0.95, s = 2.4 + z * 0.22;
      spr(0, o.x, o.y, o.r * 2 * (0.3 + 0.7 * k), o.r * 1.6 * (0.3 + 0.7 * k), 0, SLOT.SOFT, dk, 0.78 * k, dk, 0, 0);
      const n = Math.round(o.r * 7); for (let i = 0; i < n; i++) { const a = i / n * TAU + G.time * 2; spr(0, o.x + Math.cos(a) * o.r * (1.15 - 0.15 * k), o.y + Math.sin(a) * o.r * (1.15 - 0.15 * k), 0.58, 0.58, a, i & 1 ? sAct('×') : sRune(i), [0.94, 0.46, 0.18], 0.5 + 0.5 * k, dk, 0.7, 0.95); }
      for (let i = 0; i < 6; i++) { const q = i / 6; spr(2, mx + z * 0.07 * i + rnd(-0.2, 0.2), my - z * 0.15 * i + rnd(-0.2, 0.2), s * (1 - q * 0.65), s * (1 - q * 0.65), G.time * 9 + i, sAct(i ? pick(['*', '#', '^', '&']) : '@'), mix3([0.98, 0.93, 0.66], [0.88, 0.3, 0.12], q), 1 - q * 0.8, dk, 0.9 - q * 0.8, 1.4); }
    } else if (o.k === 'vortex') {
      const D = ELEMDEF.arcane, R0 = 7 * (1 - k * 0.75);
      spr(0, o.x, o.y, 3 + k * 3.5, 3 + k * 3.5, 0, SLOT.SOFT, dk, 0.92, dk, 0, 0);
      for (let i = 0; i < 48; i++) { const q = i / 48, a = q * 19 + G.time * (7 + k * 12), r = 0.4 + q * R0; spr(1, o.x + Math.cos(a) * r, o.y + Math.sin(a) * r * 0.86, 0.54 + 0.42 * (1 - q), 0.54 + 0.42 * (1 - q), a, i % 5 === 0 ? sAct('✦') : sRune(i), mix3(D.col2, D.col, q), 0.95 - q * 0.6, dk, 0.65, 1.25); }
    }
  }
  // the spellbook is open: runes circle the Conjurer, the chosen spell shows where it lands
  const I = G.inc;
  if (I && P.alive) {
    const S = bookWord(I.typed), col = S ? ELEMDEF[S.el].col2 : CH[G.char].col;
    for (let i = 0; i < 10; i++) { const a = G.time * 2.5 + i / 10 * TAU; spr(2, P.x + Math.cos(a) * 1.95, P.y + Math.sin(a) * 1.95, 0.56, 0.56, 0, i % 5 === 0 ? sAct('✦') : sRune(i * 2 + Math.floor(G.time * 4)), col, 0.92, dk, 0.75, 1.1); }
    spellPreview();
  }
  let nb = 0;
  for (const [i, b] of WD.burn) {
    if (nb++ > 240) break; const x = i % WD.w + 0.5, y = Math.floor(i / WD.w) + 0.5, a = Math.min(1, b.t * 1.5);
    const ch = ['^', '*', '&', '~'][Math.floor(G.time * 10 + i) & 3];
    gspr(1, sAct(ch), x + Math.sin(G.time * 9 + i) * 0.14, y - 0.1, 0.9, 0, mix3([0.96, 0.8, 0.34], [0.86, 0.3, 0.12], (i * 0.37) % 1), a, dk, 0.65 * a, 1.2);
  }
}
