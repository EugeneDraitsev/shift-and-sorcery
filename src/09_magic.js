// ===== the Conjurer's spells: pick a word (wheel, 1-5, or tap/click it in the list), hold ⇧ to aim it, let go to cast it. =====
// One rule for keyboard and touch: the picked word is what ⇧ casts; a tap of ⇧ casts it at once. While she holds the pen the
// world all but stops and the word writes itself over her head; she can still walk, aim, and change her mind both ways.
// A click casts at once, Esc (or dragging the thumb back) cancels.
const ELEMDEF = {
  fire: { col: [0.92, 0.44, 0.18], col2: [0.98, 0.84, 0.44] },
  ice: { col: [0.56, 0.84, 0.78], col2: [0.92, 0.96, 0.90] },
  storm: { col: [0.58, 0.68, 0.94], col2: [0.96, 0.94, 0.86] },
  stone: { col: [0.76, 0.64, 0.44], col2: [0.94, 0.85, 0.66] },
  arcane: { col: [0.76, 0.50, 0.88], col2: [0.94, 0.84, 0.96] }
};
// The whole book, in the order the pen writes it. A spell is learnt in its chapter (ch, 0-based) and stays learnt.
const BOOK = [
  { w: 'ZAP', fx: 'bolt', el: 'storm', cost: 15, ch: 0, tag: 'lightning, foe to foe' },
  { w: 'FIRE', fx: 'inferno', el: 'fire', cost: 26, ch: 0, tag: 'a ring of fire around you' },
  { w: 'ICE', fx: 'frost', el: 'ice', cost: 26, ch: 1, tag: 'freezes every foe in sight' },
  { w: 'BOOM', fx: 'meteor', el: 'fire', cost: 30, ch: 3, tag: 'a falling star at the aim', hc: '#ff5a3a' },
  { w: 'VOID', fx: 'vortex', el: 'arcane', cost: 38, ch: 7, tag: 'a black hole at the aim' }
];
const LETTER_T = 0.06, WORD_GAP = 0.2, CHARGE_MAX = 4.5, CHARGE_TS = 0.12, CHARGE_PS = 0.55, CHARGE_DRAIN = 5, SPELL_N = 4, AFTERCAST = 0.4;
const bookNow = () => BOOK.filter(s => s.ch <= G.lvl);
const bookNew = () => BOOK.filter(s => s.ch === G.lvl);
const bookMin = () => Math.min(...bookNow().map(s => s.cost));
const bookWord = w => bookNow().find(s => s.w === w) || null;

// --- the pen
function incCan() { return G.char === 'c' && G.state === 'play' && P.alive && !G.capsOn && !P.dash && !P.bite; }
function incOpen() {
  if (G.inc || !incCan()) return false;
  const s = selSpell(), dry = P.meter < s.cost;   // no mana for the picked word: she still goes CAPITAL (wards, wraiths), but nothing is written
  if (dry && G.L.mech === 'WRAITHS' && P.meter < 18) { if (lim('drysight', 400)) noMana(); return false; }   // among wraiths an empty pen is no free sight: CAPITAL needs what a needs
  G.inc = { t: 0, k: bookNow().indexOf(s), li: dry ? 0 : 1, lt: 0, done: null, poor: dry ? s : null, max: dry ? 99 : CHARGE_MAX, wt: -1, dry, re: IN.shift && (G.castAt || -9) > IN.shAt, aimless: Math.max(0, (G.aimCarry || 0) - 0.5 * (G.time - (G.aimClose || -9))) };   // a pen re-opened at once keeps its aimless clock: no free slow-motion by pulsing
  if (G.inc.re) { G.inc.idle = 're'; G.inc.max = 99; } else G.linger = 0;   // a fresh pen never replays the last cast's slow-motion   // a pen a held ⇧ re-opened after a cast: letting go of it is quiet (a click casts, as with a and b)   // the first letter is on the page at once
  SFX.inhale(); punch(-0.05); aberr(5); P.pop = 0.6;
  if (!dry) { SFX.type(1); chargeLetter(s, 1); } else { SFX.tick(); noMana(); }
  return true;
}
function chargeLetter(s, n) { const D = ELEMDEF[s.el]; ring(P.x, P.y, 1.6 + n * 0.25, 0.12, [...D.col, 1], 0.22, { chars: [s.w[n - 1]] }); }
function chargeTick(rdt) {   // real time: the pen writes the picked word a letter every LETTER_T; then it burns, armed, until she lets go
  const I = G.inc, s = selSpell(); I.t += rdt;
  if (!I.used && (I.t > 1.5 || G.L.flare || [[0, 0], [1.2, 0], [-1.2, 0], [0, 1.2], [0, -1.2]].some(([ox, oy]) => [T.PLO, T.PUP, T.CONV].includes(tt(Math.floor(P.x + ox), Math.floor(P.y + oy)))) || G.enemies.some(e => e.kind === 'ghost' && !e.dead && e.vis))) I.used = true;   // ⇧ held for the chapter's own trick (or long): letting go without a target stays quiet
  if (!I.dry) { const tg = spellTargets(s); I.aimless = tg ? 0 : (I.aimless || 0) + rdt; if (I.aimless > 0.6 && !I.idle) I.idle = 'aim'; else if (tg && I.idle === 'aim') I.idle = false; }   // aimed at nothing for a while: the world runs on and the hold costs
  if (I.aimless > 0 && !I.dry) P.meter = Math.max(Math.min(P.meter, s.cost), P.meter - CH.c.drain * (alone() ? 0.35 : 1) * rdt);   // a peek costs, but never the word itself   // an aimless pen is a peek: it costs what CAPITAL costs a and b
  const dry = P.meter < s.cost;
  if (dry !== I.dry) { I.dry = dry; I.poor = dry ? s : null; I.li = 0; I.lt = LETTER_T; I.done = null; if (dry) I.max = 99; else if (I.max > 90) I.max = I.t + CHARGE_MAX; }   // mana came in (or a dearer word was picked)
  if (I.dry && G.L.mech === 'WRAITHS') { P.meter = Math.max(0, P.meter - 4 * rdt); if (P.meter <= 0) { incClose(false); standDown(); return; } }   // among wraiths an empty pen's sight is not free
  if (I.dry || I.idle) return;
  if (P.meter > s.cost) P.meter = Math.max(s.cost, P.meter - 3 * rdt);   // holding the pen is not free: a little mana a second, never below the word's price
  if (I.max - I.t < 1.2 && lim('breath', 240)) { SFX.tick(); P.pop = Math.max(P.pop, 0.25); }   // out of breath soon: the pen casts by itself
  if (I.done) return;
  I.lt += rdt;
  const LT = 0.18 / Math.max(1, s.w.length - 1);
  while (I.lt >= LT && I.li < s.w.length) { I.lt -= LT; I.li++; SFX.type(I.li + I.k * 2); P.pop = 0.35; punch(0.012); chargeLetter(s, I.li); }
  if (I.li >= s.w.length && I.t >= 0.2) {   // the word is written and the tap window is over: armed means full: it burns over her head, armed
    I.done = s; I.wt = G.time; I.loud = !!spellTargets(s);
    if (I.loud) { buzz(10); const D = ELEMDEF[s.el]; SFX.power(0); flash(0.06, D.col2); aberr(6); shake(0.12); punch(0.04); P.pop = 0.8;
    ring(P.x, P.y, 2.6, 0.3, [...D.col2, 1], 0.32, { chars: [s.w[0], '·', '*', '·'] }); dyn(P.x, P.y, 7, D.col, 2, 0.35); } else P.pop = 0.3;   // armed at nothing: quietly, no promise
  }
}
// the picked word: kept between chapters; a word learnt in a chapter is picked when it opens
const selSpell = () => bookWord(G.selW) || bookNow()[0];
function spellPick(w, quiet) {
  const book = bookNow(), s = book.find(o => o.w === w); if (!s || G.char !== 'c') return;
  if (!G.tutSel && !quiet) { G.tutSel = true; store.set('tutSel', true); }
  if (s.w === G.selW && selSpell() === s) { if (!quiet) P.pop = Math.max(P.pop, 0.2); return; }
  G.selW = s.w; G.selT = G.time; if (quiet) return;
  const D = ELEMDEF[s.el]; SFX.ui(); buzz(8); P.pop = Math.max(P.pop, 0.45); ring(P.x, P.y, 2.2, 0.1, [...D.col, 1], 0.35, { chars: [...s.w] });
  const I = G.inc; if (I) { I.k = book.indexOf(s); I.li = 0; I.lt = LETTER_T; I.done = null; I.dry = P.meter < s.cost; I.poor = I.dry ? s : null; if (I.dry) { SFX.tick(); noMana(); } else if (I.max > 90) I.max = I.t + CHARGE_MAX; }   // mid-hold: the pen rubs out and writes the new word
}
function spellStep(d) {
  const book = bookNow(); if (book.length < 2) return; let i = book.indexOf(selSpell());
  for (let k = 0; k < book.length; k++) { i = (i + d + book.length) % book.length; if (!G.inc || P.meter >= book[i].cost || !book.some(o => P.meter >= o.cost)) break; }   // while the pen is up the wheel skips words she cannot pay for
  spellPick(book[i].w);
}
// a word in the HUD list under a finger or the mouse (the list is drawn over the canvas, which takes every touch)
function spellHit(x, y, exact) {
  const el = $('hSpell'); if (G.char !== 'c' || G.state !== 'play' || !el.classList.contains('on') || +getComputedStyle(el).opacity < 0.1) return null;
  if (!IN.touch && G.enemies.some(e => foeLive(e) && dist(e.x, e.y, IN.wx, IN.wy) < 1.2)) return null;   // a foe under the cursor: the click is a strike
  if (!IN.touch) { const r = el.getBoundingClientRect(); if (x < r.left - 4 || x > r.right + 4 || y < r.top - 6 || y > r.bottom + 6) return null; let best = null, bd = 1e9; for (const sp of el.querySelectorAll('.sp')) { const q = sp.getBoundingClientRect(), d = x < q.left ? q.left - x : x > q.right ? x - q.right : 0; if (d < bd) { bd = d; best = sp.dataset.w; } } return best; }
  let best = null, bd = 1e9;
  for (const sp of el.querySelectorAll('.sp')) { const r = sp.getBoundingClientRect(), py = exact ? 0 : 5; if (x < r.left - (exact ? 0 : 4) || x > r.right + (exact ? 0 : 12) || y < r.top - py || y > r.bottom + py) continue; const d = Math.abs(y - (r.top + r.bottom) / 2) + Math.abs(x - (r.left + r.right) / 2) * 0.2; if (d < bd) { bd = d; best = sp.dataset.w; } }
  return best;
}
// what a let-go would cast right now: the last word finished, or (a tap) the first word she can pay for
const chargeSpell = () => { if (!G.inc) return null; const s = selSpell(); return s && P.meter >= s.cost ? s : null; };
const chargeWriting = () => { const I = G.inc; if (!I) return ''; const s = selSpell(); return s && !I.poor ? s.w.slice(0, I.li) : ''; };
function incClose(cast) {
  const was = G.inc; G.aimCarry = was ? was.aimless || 0 : 0; G.aimClose = G.time; G.inc = null;
  if (P.upper && !G.capsOn) { G.linger = cast ? (G.L.mech === 'WRAITHS' ? 1.5 : AFTERCAST) : 0; G.sight = !cast && G.L.mech === 'WRAITHS' && was && !was.dry ? 0.6 : 0; }   // after a spell she stays CAPITAL (and slowed) while it lands; a pen put down among wraiths keeps her CAPITAL sight a moment, without the slow-motion
}
function incCancel() { if (!G.inc) return; const paid = !!G.inc.done && G.inc.t > 0.6; incClose(false); SFX.fizzle(); if (paid) P.meter = Math.max(0, P.meter - 5); P.upCd = 0.6; }   // putting the pen down costs a little once a word is written
function fizzle(txt) { const atAim = txt === 'no target'; burst(atAim ? IN.wx : P.x, atAim ? IN.wy - 1 : P.y - 1.8, txt, atAim ? 0.8 : 0.55, atAim ? [1, 0.45, 0.4, 1] : [0.7, 0.7, 0.8, 1], WHT, { dy: 0.4 }); if (atAim) G.fxs[G.fxs.length - 1].t = 0.1; SFX.fizzle(); }
function incCast() {
  const I = G.inc; if (!I) return false;
  if (I.dry && P.meter < bookMin()) { incClose(false); standDown(); return false; }   // a dry pen just goes down
  const S = chargeSpell();
  if (!S) { incClose(false); standDown(); if (!I.used && G.enemies.some(foeLive)) fizzle(selSpell().w + ' · no mana'); return false; }   // the picked word costs more than she has: says so, casts nothing
  const tap = I.t < 0.2;   // a tap: let go within 0.2 s, whatever the word
  if (!spellTargets(S, tap ? 2 : SPELL_N)) { const self = S.fx === 'inferno' || S.fx === 'frost'; incClose(false); standDown(); if (!I.used && G.enemies.some(foeLive)) fizzle(self ? S.w + ' · too far' : 'no target'); return false; }   // nothing the spell would touch: the pen goes down for free, and says why
  buzz(tap ? 10 : [12, 30, 20]); incClose(true); P.upCd = IN.shift ? 0.25 : tap ? 0.2 : 0.35; newStrike(); G.strike.tap = tap; G.castAt = G.time;
  P.meter -= S.cost;
  const D = ELEMDEF[S.el], word = S.w, ang = Math.atan2(IN.wy - P.y, IN.wx - P.x), col = CH[G.char].col;
  G.casts++; G.lastWord = word; G.castT = 1.4; if (!G.tutCast) { G.tutCast = true; store.set('tutCast', true); } if (G.castN < 9) store.set('castN', ++G.castN);
  const kk = clamp(S.cost / 30, 0.45, 1.4); hitstop(0.06 * kk); shake(0.4 * kk); aberr(10 * kk); punch(0.08 * kk); kickCam(ang + PI, 0.3 * kk); flash(0.08 * kk, D.col2); ripple(['inferno', 'frost'].includes(S.fx) ? P.x : IN.wx, ['inferno', 'frost'].includes(S.fx) ? P.y : IN.wy, 0.035); shoveNova();
  ring(P.x, P.y, 2.8, 0.3, [...D.col, 1], 0.35, { chars: [word[0], '·', '*', '·'] });
  if (!['inferno', 'frost'].includes(S.fx)) beam(P.x, P.y, IN.wx, IN.wy, 0.5, [...D.col2, 1], [...D.col, 1], 0.25, 1, 'dot');
  const camTop = G.cam.y - R.H / 2 / (G.cam.zoom || 60), tpp = (G.cam.zoom || 60) * innerHeight / Math.max(1, R.H), lowW = P.y - 5 < camTop + (IN.touch ? (innerHeight > innerWidth ? 150 : 90) : 70) / tpp;
  const narrowW = lowW && R.W / 2 / (G.cam.zoom || 60) < 2 * (word.length * 6 - 1) * (0.22 + 0.025 * S.cost / 5) * 0.4 + 1.2;   // no room beside her on a narrow screen: the word goes under her
  figBurst(narrowW ? P.x : lowW && Math.sin(ang) >= -0.5 ? P.x + roomSide(IN.wx < P.x ? 1 : -1, (word.length * 6 - 1) * (0.22 + 0.025 * S.cost / 5) * 0.4 + 1.1, (word.length * 6 - 1) * (0.22 + 0.025 * S.cost / 5) * 0.4) : P.x - Math.cos(ang) * 1.2, narrowW ? P.y + 2.6 : Math.sin(ang) < -0.5 ? P.y + 3.4 : lowW ? P.y : P.y - 3.2, word, 0.22 + 0.025 * S.cost / 5, [1, 1, 0.85], D.col, S.cost < 20 ? 0.6 : 1.2, 4);
  speedLines(P.x, P.y, 14, D.col2, 3.2);
  SFX.cast(word.length); SFX.power(1); noise(P.x, P.y, 9);
  if (!G.grim[word]) { G.grim[word] = 1; store.set('grim', G.grim); G.score += 500; { const away = Math.cos(ang) > 0 ? -1 : 1, beside = lowW && Math.sin(ang) >= -0.5; popup(P.x + roomSide(away, beside ? 3.4 : 2.7, 1.5), beside ? P.y + 2.2 : P.y - 0.2, word + ' +500', [1, 0.9, 0.5]); const q = G.fxs[G.fxs.length - 1]; q.lcx = G.cam.x; q.lcy = G.cam.y; q.nd = 1; } }   // the first-cast +500 beside her, away from the aim where her kills and their scores are
  SPELL_FX[S.fx]({ x: IN.wx, y: IN.wy, ang, n: tap ? 2 : SPELL_N, col, tap });
  return true;
}

// --- the spells
// does the spell have anything to touch? (a let-go with nothing marked costs nothing)
function spellTargets(S, n = SPELL_N) {
  const vis = e => !e.dead && !e.gone && !(e.kind === 'ghost' && !e.vis) && !(e.kind === 'boss' && e.state !== 'fight');
  if (S.fx === 'bolt') return boltChain(IN.wx, IN.wy, 1).length > 0;
  if (S.fx === 'inferno') return G.enemies.some(e => vis(e) && dist(e.x, e.y, P.x, P.y) < INFERNO_R(n) + 0.75 && (e.kind === 'boss' || los(P.x, P.y, e.x, e.y))) || G.barrels.some(b => b.alive && dist(b.x, b.y, P.x, P.y) < INFERNO_R(n) + 0.75);
  if (S.fx === 'frost') return G.enemies.some(e => vis(e) && dist(e.x, e.y, P.x, P.y) < FROST_R && (e.kind === 'boss' || los(P.x, P.y, e.x, e.y))) || G.bullets.some(b => b.own === 'e' && dist(b.x, b.y, P.x, P.y) < FROST_R);
  const sp = freeSpot(IN.wx, IN.wy) || [IN.wx, IN.wy], d = o => dist(o.x, o.y, sp[0], sp[1]);
  if (S.fx === 'meteor') { const R_ = METEOR_R(n); return G.enemies.some(e => vis(e) && (e.kind === 'boss' ? bossNear(e, sp[0], sp[1], R_) : d(e) < R_ + e.r)) || G.barrels.some(b => b.alive && d(b) < R_ + 0.4); }   // explode()'s own reach
  const VR = VORTEX_R(n); return G.enemies.some(e => vis(e) && (d(e) < VR || (e.kind !== 'boss' && e.kind !== 'ghost' && d(e) < 10))) || G.barrels.some(b => b.alive && d(b) < 8);   // what the vortex pulls (10, not the boss or wraiths) or its collapse hits (VORTEX_R)
}
const foesNear = (x, y, r) => G.enemies.filter(e => !e.dead && !e.gone && !(e.kind === 'ghost' && !e.vis) && dist(e.x, e.y, x, y) < r);
function freeSpot(x, y) {
  const ok = (a, b) => !solid(a, b) && tt(a, b) !== T.PIT && tt(a, b) !== T.SHRED && tt(a, b) !== T.VOID && tt(a, b) !== T.CONV;
  if (ok(x, y)) return [x, y];
  for (let r = 1; r <= 5; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { const tx = Math.floor(x) + dx + 0.5, ty = Math.floor(y) + dy + 0.5; if (ok(tx, ty)) return [tx, ty]; }
  return null;
}
// who a ZAP will hit: the foe nearest the cursor, then hop by hop to whoever is close and in sight
function boltChain(x, y, hops) {
  const out = [], seen = new Set(); let sx = P.x, sy = P.y;
  for (let k = 0; k < hops; k++) {
    let best = null, bd = k === 0 ? 4.5 : 4.2; const ox = k === 0 ? x : sx, oy = k === 0 ? y : sy, aa = Math.atan2(y - P.y, x - P.x), far = dist(x, y, P.x, P.y) > 1.5;
    for (const e of G.enemies) { if (e.dead || e.gone || seen.has(e) || (e.kind === 'ghost' && !e.vis)) continue; if (k === 0 && ((far && e.kind !== 'boss' && Math.abs(angN(Math.atan2(e.y - P.y, e.x - P.x) - aa)) > 1.05) || (e.kind !== 'boss' && dist(e.x, e.y, P.x, P.y) > 7.5))) continue; const d = dist(e.x, e.y, ox, oy); if (d < bd && (e.kind === 'boss' || los(sx, sy, e.x, e.y))) { bd = d; best = e; } }
    if (!best) break; seen.add(best); out.push(best); sx = best.x; sy = best.y;
  }
  return out;
}
const INFERNO_R = n => 1.7 + (2 + n) * 0.65, METEOR_R = n => 3.8 + 0.3 * n, VORTEX_R = n => 3.7 + 0.2 * n, FROST_R = 12;
const SPELL_FX = {
  bolt(c) {
    const D = ELEMDEF.storm, chain = boltChain(c.x, c.y, c.tap ? 1 : 3);   // a tapped ZAP strikes one foe; a written one hops
    if (!chain.length) { beam(P.x, P.y, c.x, c.y, 0.9, [1, 1, 1, 1], [...D.col2, 1], 0.3, 1, 'zap'); SFX.rune('storm'); return; }
    let sx = P.x, sy = P.y;
    chain.forEach((e, k) => later(k * 0.06, () => {
      if (e.dead || e.gone) return;
      beam(sx, sy, e.x, e.y, 1, [1, 1, 1, 1], [...D.col2, 1], 0.32, 1, 'zap');
      dyn(e.x, e.y, 10, D.col, 3.2, 0.3); flash(0.05, [0.8, 0.85, 1]); shake(c.tap ? 0.06 : 0.1); aberr(c.tap ? 2.5 : 4); SFX.rune('storm');
      sx = e.x; sy = e.y; hitEnemy(e, e.kind === 'boss' ? 3 : e.kind === 'heavy' ? 1 : 3, 'zap', 0, 0, { power: 5 });
      if (k === 0) { let bx = sx, by = sy > P.y + 0.5 ? sy + 1.3 : sy - 2; if (e.kind === 'boss') { by = Math.min(sy + e.h / 2 + 1.3, G.cam.y + R.H / 2 / (G.cam.zoom || 60) - 1.2); if (by < sy + e.h / 2 + 0.6) { by = sy; bx = sx + (P.x < sx ? 1 : -1) * (e.w / 2 + 3); } } burst(bx, by, 'KRA-KRZZT', 1, [...D.col2, 1], WHT); }   // never on her, never on the CAPS LORD's crown (that plate is the fight's state), never off screen
    }));
  },
  meteor(c) {
    const sp = freeSpot(c.x, c.y) || [c.x, c.y];
    G.spells.push({ k: 'meteor', x: sp[0], y: sp[1], r: METEOR_R(c.n), t: 0, life: 0.3, end(o) { explode(o.x, o.y, o.r, true); for (let i = 0; i < 26; i++) { const a = rnd(0, TAU), r = rnd(0, o.r * 0.8), x = o.x + Math.cos(a) * r, y = o.y + Math.sin(a) * r; if (floorLike(tt(x, y))) WD.burn.set(Math.floor(y) * WD.w + Math.floor(x), { t: rnd(1.5, 3) }); } shake(0.5); flash(0.12, [1, 0.8, 0.4]); G.inv = 0.4; } });
    SFX.fall();
  },
  frost(c) {
    flash(0.12, [0.7, 0.9, 1]); shake(0.08); G.inv = 0.35; ring(P.x, P.y, FROST_R, 0.4, [0.6, 0.9, 1, 1], 0.7, { chars: ['*', '+', '·', 'x'] }); SFX.rune('ice');
    for (const e of G.enemies) {
      if (e.dead || e.gone || dist(e.x, e.y, P.x, P.y) > FROST_R || (e.kind !== 'boss' && !los(P.x, P.y, e.x, e.y))) continue;   // only what she can see
      if (e.kind === 'boss') hitEnemy(e, 3, 'ice', 0, 0); else if (e.kind === 'ghost') { if (e.vis) hitEnemy(e, 2, 'ice', 0, 0); }
      else { stun(e, (e.kind === 'heavy' ? 0.6 : 1) * (2.5 + 0.7 * c.n), true); stamp(e.x, e.y, 0.9, [0.35, 0.65, 0.95], 0.5); }
    }
    for (const b of G.bullets) if (b.own === 'e' && dist(b.x, b.y, P.x, P.y) < FROST_R) { b.dead = true; sparks(b.x, b.y, 3, [0.8, 1, 1]); }
    for (let i = 0; i < 80; i++) part({ x: P.x + rnd(-15, 15), y: P.y + rnd(-9, 9), vx: rnd(-1, 1), vy: rnd(0.5, 2.5), sz: rnd(0.25, 0.5), slot: sAct(pick(['*', '+', '.', '·'])), c: [0.85, 0.97, 1], life: rnd(0.8, 1.8), k: 'spark', drag: 1, glow: 1 });
    burst(P.x, P.y - 3.8, 'BRRRRR', 1.1, [0.6, 0.9, 1, 1], WHT);
  },
  inferno(c) {
    const seen = new Set(), x0 = P.x, y0 = P.y;
    for (let s = 0; s < 3 + c.n; s++) later(s * 0.05, () => {   // 7 rings (5.6 tiles) in full, 5 from a tap
      const r = 1.7 + s * 0.65, n = Math.round(r * 5);
      for (let i = 0; i < n; i++) {
        const a = i / n * TAU + s * 0.3, x = x0 + Math.cos(a) * r, y = y0 + Math.sin(a) * r; if (!floorLike(tt(x, y)) || !los(x0, y0, x, y)) continue;
        flames(x, y, 1, 0.25); WD.burn.set(Math.floor(y) * WD.w + Math.floor(x), { t: 2.2 }); breakGlass(x, y);
      }
      for (const e of G.enemies) {
        if (e.dead || e.gone || seen.has(e) || (e.kind === 'ghost' && !e.vis)) continue; const d = dist(e.x, e.y, x0, y0);
        if ((s === 0 ? d < r + 0.75 : Math.abs(d - r) < 0.75) && (e.kind === 'boss' || los(x0, y0, e.x, e.y))) { seen.add(e); hitEnemy(e, e.kind === 'heavy' ? 2 : 3, 'fire', (e.x - x0) / (d || 1), (e.y - y0) / (d || 1), { power: 6 }); }
      }
      for (const br of G.barrels) { const d = br.alive ? dist(br.x, br.y, x0, y0) : 99; if (br.alive && (s === 0 ? d < r + 0.75 : Math.abs(d - r) < 0.75)) barrelBoom(br, 0.1); }
      if (s === 0) { burst(x0, y0 - 3.8, 'FWOOOOSH', 1.1, [1, 0.5, 0.12, 1], YEL); shake(0.5); dyn(x0, y0, 13, [1, 0.5, 0.15], 3, 0.9); SFX.rune('fire'); }
    });
  },
  vortex(c) {
    const sp = freeSpot(c.x, c.y) || [c.x, c.y], D = ELEMDEF.arcane;
    G.spells.push({
      k: 'vortex', x: sp[0], y: sp[1], n: c.n, t: 0, life: 1,
      tick(o, dt) {
        for (const e of G.enemies) { if (e.dead || e.gone || e.kind === 'boss' || e.kind === 'ghost') continue; const dx = o.x - e.x, dy = o.y - e.y, d = Math.hypot(dx, dy); if (d < 10 && d > 0.25) { e.vx += dx / d * 140 * dt; e.vy += dy / d * 140 * dt; if (e.kind !== 'heavy' && e.state !== 'stun') stun(e, 0.35); } }
        for (const b of G.bullets) if (b.own === 'e' && dist(b.x, b.y, o.x, o.y) < 9) { b.vx += (o.x - b.x) * 30 * dt; b.vy += (o.y - b.y) * 30 * dt; }
        for (const br of G.barrels) if (br.alive) { const d = dist(br.x, br.y, o.x, o.y); if (d < 8 && d > 0.3) { br.vx += (o.x - br.x) / d * 40 * dt; br.vy += (o.y - br.y) / d * 40 * dt; } }
      },
      end(o) {
        for (const e of foesNear(o.x, o.y, VORTEX_R(o.n))) { const d = dist(e.x, e.y, o.x, o.y) || 1; hitEnemy(e, e.kind === 'boss' ? 4 : 99, 'arcane', (e.x - o.x) / d, (e.y - o.y) / d, { power: 14 }); }
        for (const b of G.bullets) if (dist(b.x, b.y, o.x, o.y) < 3.5) b.dead = true;
        for (const br of G.barrels) if (br.alive && dist(br.x, br.y, o.x, o.y) < 2.6) barrelBoom(br, 0.05);
        flash(0.15, D.col2); shake(0.8); hitstop(0.07); aberr(10); punch(0.09); ripple(o.x, o.y, 0.04); G.inv = 0.4; SFX.boom();
        ring(o.x, o.y, 7, 0.4, [...D.col, 1], 0.5, { chars: ['@', '·', '*', 'O'] }); burst(o.x, o.y - 1, 'FWOMP', 1.3, [...D.col, 1], WHT);
      }
    });
    dyn(sp[0], sp[1], 11, D.col, 2.6, 1.1); SFX.suck();
  },
};

function runesUpdate(dt) {
  G.castT -= dt;
  for (const o of G.spells) { o.t += dt; if (o.tick && !o.done) o.tick(o, dt); if (o.t >= o.life && !o.done) { o.done = true; if (o.end) o.end(o); } }
  if (G.spells.length) G.spells = G.spells.filter(o => !o.done);
  for (const br of G.barrels) if (br.alive && burning(br.x, br.y)) barrelBoom(br, 0.15);
}
// a dotted circle on the floor: where a spell will land
function dotRing(x, y, r, col, a, ch = '·', gap = 0.75, layer = 0, sz = 0.62) {
  const n = clamp(Math.round(TAU * r / gap), 10, 120), dk = [0, 0, 0], sp = G.time * 0.6;
  for (let i = 0; i < n; i++) { const an = i / n * TAU + sp / Math.max(1, r); spr(layer, x + Math.cos(an) * r, y + Math.sin(an) * r, sz, sz, 0, sAct(ch), col, a, dk, a * 0.6, 1); }
}
// while she holds the pen: show exactly what a let-go would do
function spellPreview() {
  const I = G.inc; if (!I || !P.alive) return;
  const S = chargeSpell(); if (!S) return;
  const D = ELEMDEF[S.el], dk = [0, 0, 0], armed = !!I.done, fresh = armed && G.time - I.wt < 0.25;
  const a = armed ? 0.62 + 0.3 * Math.sin(G.time * 12) : 0.4, col = armed ? D.col2 : D.col, n = I.t >= 0.2 ? SPELL_N : 2;   // a let-go within 0.2 s casts the small one: the preview grows when it would cast in full
  const aimLine = (x, y) => glyphLine(0, P.x, P.y, x, y, D.col, a * 0.8, 0.4, 'dot', 0, 0.6);
  const mark = e => { const s = e.kind === 'boss' ? 4 : e.size; spr(2, e.x, e.y - s * 0.62, 0.9, 0.9, G.time * 3, sAct('✦'), col, Math.min(1, a + 0.25), dk, 0.8, 1.4); };
  const grow = fresh ? 1 + (1 - (G.time - I.wt) / 0.25) * 0.25 : 1;
  if (S.fx === 'inferno') { dotRing(P.x, P.y, INFERNO_R(n) * grow, col, a, '^'); dotRing(P.x, P.y, 1.7, col, a * 0.6, '^'); for (const e of foesNear(P.x, P.y, INFERNO_R(n) + 0.5)) if (e.kind === 'boss' || los(P.x, P.y, e.x, e.y)) mark(e); }
  else if (S.fx === 'frost') { for (const e of G.enemies) if (!e.dead && !e.gone && !(e.kind === 'ghost' && !e.vis) && dist(e.x, e.y, P.x, P.y) <= FROST_R && (e.kind === 'boss' || los(P.x, P.y, e.x, e.y))) mark(e); dotRing(P.x, P.y, 2.2 * grow, col, a, '*'); }
  else if (S.fx === 'bolt') {
    const ch = boltChain(IN.wx, IN.wy, I.t >= 0.2 ? 3 : 1); let px = P.x, py = P.y;
    if (!ch.length) aimLine(IN.wx, IN.wy);
    for (const e of ch) { glyphLine(0, px, py, e.x, e.y, D.col2, a, 0.45, 'dot', 0, 1); mark(e); px = e.x; py = e.y; }
  }
  else if (S.fx === 'meteor') { const sp = freeSpot(IN.wx, IN.wy) || [IN.wx, IN.wy]; aimLine(sp[0], sp[1]); dotRing(sp[0], sp[1], METEOR_R(n) * grow, col, a, '!'); for (const e of foesNear(sp[0], sp[1], METEOR_R(n))) mark(e); }
  else if (S.fx === 'vortex') { const sp = freeSpot(IN.wx, IN.wy) || [IN.wx, IN.wy]; aimLine(sp[0], sp[1]); dotRing(sp[0], sp[1], VORTEX_R(n) * grow, col, a, '@'); dotRing(sp[0], sp[1], 10, D.col, a * 0.3, '·', 1.6); }
}
// a word beside her goes to the side the aim is not on, unless the screen edge is there
function roomSide(pref, d, hw) { const zz = G.cam.zoom || 60, L = G.cam.x - R.W / 2 / zz + 0.4, Rr = G.cam.x + R.W / 2 / zz - 0.4; if (P.x + pref * d - hw < L || P.x + pref * d + hw > Rr) { const o = -pref; if (P.x + o * d - hw >= L && P.x + o * d + hw <= Rr) return o * d; return clamp(P.x + pref * d, L + hw, Rr - hw) - P.x; } return pref * d; }
// the pen over her head: the armed word big and burning, the next one being written beside it, ghost-letters still to come
function chargeDraw() {
  const I = G.inc, book = bookNow(), dk = [0, 0, 0], S = I.done, camTop = G.cam.y - R.H / 2 / (G.cam.zoom || 60), tpp = (G.cam.zoom || 60) * innerHeight / Math.max(1, R.H), hudT = (IN.touch ? (innerHeight > innerWidth ? 150 : 90) : 70) / tpp, low = P.y - 6 < camTop + hudT, y0 = low ? P.y + 3.4 : P.y - 3.8, aa = Math.atan2(IN.wy - P.y, IN.wx - P.x), side = low && Math.sin(aa) > 0.5 ? roomSide(-Math.sign(Math.cos(aa) || 1), 3, 2.6) : 0;
  const fresh = S ? clamp((G.time - I.wt) / 0.3, 0, 1) : 1;
  if (S && I.idle) { text(2, S.w, P.x + side, y0, 0.9, 0, 'act', [0.6, 0.6, 0.65], 0.4, dk, 0.3); return; }   // out of breath: the word greys out
  if (S) {
    const D = ELEMDEF[S.el], cell = 0.34 * (1 + (1 - outBack(fresh)) * 0.6 + 0.03 * Math.sin(G.time * 14));
    const over = Math.abs(IN.wx - P.x - side) < S.w.length * 0.85 + 0.6 && Math.abs(IN.wy - y0) < 1.9, wa = over ? 0.35 : 1;   // over the aim it fades: the target stays visible
    spr(2, P.x + side, y0, S.w.length * 1.6, 3, 0, SLOT.SOFT, dk, 0.6 * wa, dk, 0, 0);   // a dark plate, so the word reads over anything
    figText(2, S.w, P.x + side, y0, cell, Math.sin(G.time * 3) * 0.03, (r, i) => mix3(D.col2, D.col, r * 0.6), wa, { jit: 0.02, t: G.time, glow: 1.2, depth: 2 });
  }
  const s = I.done ? null : selSpell();
  if (s) {
    const D = ELEMDEF[s.el], poor = P.meter < s.cost, txt = s.w, x0 = P.x - (txt.length - 1) * 0.42 + side, yy = S ? (low ? y0 + 2 : y0 - 2) : y0;
    for (let i = 0; i < txt.length; i++) {
      const on = !poor && i < I.li, x = x0 + i * 0.84;
      if (on) gspr(2, sAct(txt[i]), x, yy + Math.sin(G.time * 20 + i) * 0.04, 1.5, 0, D.col2, 1, dk, 1, 1.4);
      else gspr(2, sAct(txt[i]), x, yy, 1.3, 0, poor ? [0.6, 0.32, 0.32] : [0.6, 0.6, 0.7], poor ? 0.65 : 0.55, dk, 0.6, 0);
    }
    if (poor) text(2, 'no mana', x0 + (txt.length - 0.5) * 0.84 + 2.3, yy, 0.6, 0, 'act', [1, 0.42, 0.42], 1, dk, 0.8);   // on the word's own row, readable
    if (!poor && I.li < txt.length) { const x = x0 + I.li * 0.84; gspr(2, sAct('_'), x, yy + 0.1, 0.9, 0, [1, 1, 1], 0.5 + 0.5 * Math.sin(G.time * 30), dk, 0.6, 1); }
  }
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
  // the pen is up: runes circle the Conjurer (they go dark as her breath runs out), the armed spell shows where it lands
  const I = G.inc;
  if (I && P.alive) {
    const S = I.done, col = I.idle ? [0.45, 0.45, 0.5] : S ? ELEMDEF[S.el].col2 : CH[G.char].col, R0 = 1.9 + (S ? 0.25 * Math.sin(G.time * 10) : 0), fill = clamp(I.t / I.max, 0, 1);
    for (let i = 0; i < 12; i++) { const a = G.time * (2.5 + I.k) + i / 12 * TAU, lit = i / 12 < 1 - fill; spr(2, P.x + Math.cos(a) * R0, P.y + Math.sin(a) * R0 * 0.9, 0.5, 0.5, 0, sRune(i * 2 + Math.floor(G.time * 4)), lit ? col : [0.3, 0.3, 0.35], lit ? 0.95 : 0.4, dk, 0.6, lit ? 1.2 : 0); }
    spellPreview(); chargeDraw();
  }
  let nb = 0;
  for (const [i, b] of WD.burn) {
    if (nb++ > 240) break; const x = i % WD.w + 0.5, y = Math.floor(i / WD.w) + 0.5, a = Math.min(1, b.t * 1.5);
    const ch = ['^', '*', '&', '~'][Math.floor(G.time * 10 + i) & 3];
    gspr(1, sAct(ch), x + Math.sin(G.time * 9 + i) * 0.14, y - 0.1, 0.9, 0, mix3([0.96, 0.8, 0.34], [0.86, 0.3, 0.12], (i * 0.37) % 1), a, dk, 0.65 * a, 1.2);
  }
}
