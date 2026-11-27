// ===== player: a / b / c and their UPPERCASE forms =====
const CH = {
  a: { name: 'ASSASSIN', col: hex('#dc5572'), trim: hex('#8ec2ad'), speed: 7.4, upSpeed: 8.6, drain: 17, upSize: 3.0, r: 0.34 },
  b: { name: 'BARBARIAN', col: hex('#e5a344'), trim: hex('#c44638'), speed: 6.1, upSpeed: 5.7, drain: 13, upSize: 4.0, r: 0.38 },
  c: { name: 'CONJURER', col: hex('#7cd2b5'), trim: hex('#9282c8'), speed: 6.9, upSpeed: 6.4, drain: 15, upSize: 3.2, r: 0.34 }
};
const SHOUT = { a: ['AAAH', 'AHA!', 'HAH!'], b: ['BWOAH', 'BRAAH', 'RAAGH'], c: ['CHAAA', 'COME!', 'HAAA'] };
const CONV_SPEED = 5.0, convSpeed = () => CONV_SPEED / Math.max(0.3, G.ts);   // belts (and what rides them) keep real time
const P = { x: 0, y: 0, vx: 0, vy: 0, r: 0.34, ang: 0, upper: false, up: 0, meter: 60, cd: 0, roll: 0, rollCd: 0, rdx: 1, rdy: 0, inv: 0, alive: true, dash: null, boom: null, mouth: 0, swing: 0, swingDir: 1, flash: 0, upCd: 0, lit: 1, bite: null, stepT: 0, fall: 0, pop: 0, deadT: 0 };

function playerReset(x, y) {
  Object.assign(P, { x, y, vx: 0, vy: 0, r: CH[G.char].r, ang: -PI / 2, upper: false, up: 0, meter: 60, cd: 0.05, roll: 0, rollCd: 0, inv: 0.5, alive: true, dash: null, boom: null, mouth: 0, swing: 0, flash: 0, upCd: 0, bite: null, fall: 0, pop: 0, deadT: 0 }); Object.assign(P, { tapQ: 0, ride: null, edgeHold: null, lowerAfter: false, dashEnd: -9 });   // nothing queued crosses a retry
}
function convDir(x, y) {
  const i = Math.floor(y) * WD.w + Math.floor(x); let d = WD.p[i]; if (tileSh(x, y) === 1) d = (d + 2) % 4;
  return d === 0 ? [1, 0] : d === 1 ? [0, 1] : d === 2 ? [-1, 0] : [0, -1];
}
function playerUpdate(rdt) {
  if (!P.alive) { P.deadT += rdt; if (P.fall > 0) P.fall = Math.max(0, P.fall - rdt * 1.2); return; }
  const ch = CH[G.char], pdt = rdt * G.pScale;
  P.ang = Math.atan2(IN.wy - P.y, IN.wx - P.x);
  // One rule for all three letters: hold ⇧ to be CAPITAL, let go to unleash it (see shiftPress / shiftRelease below).
  // a, b: CAPITAL drains mana while held. c: holding ⇧ holds her pen up; the spell costs its price when it is cast.
  const free = G.capsOn || G.freeCaps > 0, mage = G.char === 'c'; let want;
  P.upCd -= rdt;
  if (IN.fresh && IN.shift && !G.capsOn) shiftTry();   // ⇧ was pressed (or is still held) during the cooldown: transform the moment it ends
  if (G.capsOn) want = !IN.shift;   // the CAPS LORD's rule: stuck CAPITAL, no spells, ⇧ makes you small
  else if (!mage) { want = (IN.shift && !G.clrDown) || G.linger > 0;
    if (P.tapQ && !IN.shift && P.upCd <= 0 && !P.upper) { const q = G.time - P.tapQ < 0.4; P.tapQ = 0; if (q && (P.meter >= upMin() || G.freeCaps > 0)) { goUpper(); if (G.char === 'a') { if (strikeWorth() && aDash(true)) G.linger = Math.max(G.linger, 0.2); else standDown(); } else if (quakeWorth(QUAKE_TAP)) bPound(true, true); else standDown(); } } }
  else {
    if (G.inc && !IN.shift) incCast();
    want = !!G.inc || G.linger > 0 || G.sight > 0 || (IN.shift && P.upper && IN.fresh);   // still holding ⇧ between two pens: stay CAPITAL (a cancelled pen lets her down)
    if (P.tapQ && !IN.shift && !G.inc && P.upCd <= 0) { const q = G.time - P.tapQ < 0.4; P.tapQ = 0; if (q && incCan()) { if (!P.upper) goUpper(); if (incOpen()) incCast(); } }   // a tap let go during the cooldown is cast the moment it ends
  }
  if (want && !P.upper && P.upCd <= 0 && (P.meter >= upMin() || free) && (!mage || G.capsOn)) goUpper();
  else if (P.upper && !P.dash && (!want || (P.meter <= 0 && !free && !mage))) { goLower(P.meter <= 0 && !free && !mage); G.linger = 0; }
  if (G.linger > 0 && (!G.inc || G.inc.idle)) G.linger -= rdt; if (G.sight > 0 && !G.inc) G.sight -= rdt;   // an idle pen (re-opened after a cast) never freezes the after-cast slow-motion
  if (G.inc) chargeTick(rdt);
  if (mage && P.upper && !free && (!G.inc || G.inc.idle === 're') && G.linger <= 0 && G.time - (G.castAt || -9) > 0.4) P.meter = Math.max(0, P.meter - CH.c.drain * rdt * (alone() ? 0.35 : 1));   // CAPITAL with no pen and no fresh cast costs her what it costs a and b
  if (P.upper) { if (free) P.meter += 4 * rdt; else if (!mage) { const fl = G.char === 'b' && IN.shift && !IN.struck && P.meter >= 20 && quakeWorth() ? 20 : 0; P.meter = Math.max(Math.min(P.meter, fl), P.meter - ch.drain * rdt * (alone() ? 0.35 : 1)); } } else P.meter += (G.capsOn ? 7 : 3.2) * rdt;   // CAPITAL with nobody near (a ward, a belt, a wraith hunt) costs a third
  if (P.upper && !free && !mage && P.meter < 20 && lim('lowmana', 180)) { SFX.tick(); P.pop = Math.max(P.pop, 0.3); }
  if (G.char === 'b' && P.upper && !free && IN.shift && !IN.struck && P.meter <= 20.5 && P.meter + ch.drain * rdt > 20.5 && quakeWorth()) { P.meter = 20; if (bPound(true)) { IN.struck = true; G.linger = 0; IN.shift = false; } }   // the rage runs out in a quake
  P.meter = clamp(P.meter, 0, 100);
  P.up = smooth(P.up, P.upper ? 1 : 0, 16, rdt); P.pop = Math.max(0, P.pop - rdt * 4);
  P.cd -= pdt; P.rollCd -= pdt; P.inv -= rdt; if (P.ride) { if (P.ride.alive && P.alive) P.inv = Math.max(P.inv, 0.1); else P.ride = null; } P.flash = Math.max(0, P.flash - rdt * 5); P.swing = Math.max(0, P.swing - rdt * 7);   // riding out a keg her blink lit: safe until it goes off
  let ix = (IN.r ? 1 : 0) - (IN.l ? 1 : 0), iy = (IN.d ? 1 : 0) - (IN.u ? 1 : 0);
  if (IN.mvx || IN.mvy) { ix = IN.mvx; iy = IN.mvy; }   // the touch stick is analog
  let il = Math.hypot(ix, iy); if (il > 1) { ix /= il; iy /= il; il = 1; }
  if (P.edgeHold && (il < 0.1 || (ix * P.edgeHold[0] + iy * P.edgeHold[1]) / (il || 1) < 0.9)) P.edgeHold = null;   // let go or turned: the guard ends
  if (il > 0 && (G.time - (P.dashEnd || -9) < 0.35 || P.edgeHold)) { const t = tt(P.x + ix / il * 0.45, P.y + iy / il * 0.45); if (t === T.PIT || t === T.SHRED) { ix = iy = 0; il = 0; if (lim('teeter', 450)) { SFX.tick(); dust(P.x, P.y, 2); P.pop = Math.max(P.pop, 0.2); } } }   // just landed at an edge: the held key does not walk her in
  if (IN.rollP && P.rollCd <= 0 && !P.dash && !P.bite) {
    P.roll = 0.24; P.rollCd = G.shocks.length ? 0.34 : 0.5;   // a ring is out: the roll is back as soon as its i-frames end
    const a = il > 0.1 ? Math.atan2(iy, ix) : P.ang; P.rdx = Math.cos(a); P.rdy = Math.sin(a); P.inv = Math.max(P.inv, G.shocks.length ? 0.42 : 0.27); SFX.roll(); dust(P.x, P.y, 5);   // i-frames outlast the 0.34 s cooldown while a ring is out: chained rolls leave no gap
    after(P.x, P.y, sGoth(P.upper ? G.char.toUpperCase() : G.char), lerp(2.3, ch.upSize, P.up), 0, ch.col, 0.22);
  }
  P.r = (G.char === 'b' && P.upper) ? 0.62 : ch.r;
  let hit = null;
  if (P.dash) dashUpdate(rdt);
  else if (P.bite) biteUpdate(rdt);
  else {
    if (P.roll > 0) { P.roll -= pdt; P.vx = P.rdx * 14; P.vy = P.rdy * 14; }
    else { const sp = P.upper ? ch.upSpeed : ch.speed; P.vx = smooth(P.vx, ix * sp, 20, pdt); P.vy = smooth(P.vy, iy * sp, 20, pdt); }
    let ex = 0, ey = 0;
    if (tt(P.x, P.y) === T.CONV && P.roll <= 0) { const d = convDir(P.x, P.y); ex = d[0] * CONV_SPEED; ey = d[1] * CONV_SPEED; }
    const pvx = P.vx, pvy = P.vy;
    hit = moveE(P, (P.vx + ex) * pdt, (P.vy + ey) * pdt);
    if (hit && G.char === 'b' && P.upper) {
      const imp = -(pvx * hit.nx + pvy * hit.ny);
      if (imp > 2.2 && smashWall(hit.tx, hit.ty, -hit.nx, -hit.ny)) { burst(hit.tx + 0.5, hit.ty + 0.5, pick(['KRASH!', 'KA-CRUNCH!', 'BLAMBO!']), 0.9, YEL, WHT); hitstop(0.035); P.vx = pvx; P.vy = pvy; }
    }
  }
  const sp = Math.hypot(P.vx, P.vy); P.stepT += sp * pdt;
  if (sp > 2 && chance(pdt * (P.upper && G.char === 'b' ? 14 : 4))) dust(P.x, P.y + 0.2, 1);
  if (P.upper && G.char === 'a' && sp > 3 && chance(rdt * 30)) after(P.x, P.y, sGoth('A'), ch.upSize, 0, ch.col, 0.2);
  if (G.inc) { if (IN.fireP) { const S = chargeSpell(); if (S && !spellTargets(S)) { if (lim('notgt', 300)) fizzle('no target'); } else if (incCast() && IN.shift && !G.cleared && G.enemies.some(e => !e.dead && (e.kind !== 'boss' || foeLive(e)))) IN.fresh = true; } }   // a click while the pen is up casts at once (and, ⇧ still held, the pen comes back)
  else { if (IN.fireP) P.fBuf = 0.12; else P.fBuf = Math.max(0, (P.fBuf || 0) - rdt);   // a tap during the swing is kept for a beat: mashing never eats a slash
    const buf = P.fBuf > 0 && P.cd <= 0 && (G.char === 'a' || G.char === 'b') && !P.upper && !IN.fireP, cd0 = P.cd; if (buf) { P.fBuf = 0; IN.fireP = true; }
    if (IN.fireP || (IN.fire && (G.char === 'a' || G.char === 'b') && !P.upper) || (IN.fire && G.char === 'c' && !P.boom && !(P.upper && G.capsOn))) attack();
    if (cd0 <= 0) P.fBuf = 0; if (buf) IN.fireP = false; }
  if (P.upper && G.char === 'b') bCrush();
  if (P.upper && G.char === 'c' && G.capsOn) cInhale(pdt);
  if (P.boom) boomUpdate(pdt);
  playerHazards(rdt * G.ts);
  if (G.L.boss && G.boss && !G.boss.dead && G.char === 'b' && P.upper) { const b = G.boss; if (Math.abs(P.x - b.x) < b.w / 2 + P.r && Math.abs(P.y - b.y) < b.h / 2 + P.r && b.z < 0.5 && (G.crushCd || 0) <= 0) { G.crushCd = 0.4; hitEnemy(b, 1, 'crush', 0, 0); } }
  G.crushCd = (G.crushCd || 0) - rdt * G.ts;   // berserk B tramples the CAPS LORD on game time
}
const upMin = () => G.char === 'c' ? bookMin() : G.char === 'b' ? 20 : 18;   // the Conjurer lifts her pen only when she can pay for a spell
function noMana() { if (lim('nomana', 500)) { burst(P.x, P.y - 1.6, 'NO MANA', 0.5, [0.6, 0.6, 0.7, 1], WHT, { dy: 0.4 }); SFX.fizzle(); } }
// ⇧ went down: from the keyboard, the touch button or a bot
function shiftPress() {
  if (IN.shift) return; IN.shift = true; IN.fresh = true; IN.struck = false; IN.shAt = G.time; G.clrDown = false;
  if (G.state !== 'play') { IN.fresh = false; if (G.state === 'title') { IN.shTitle = true; return; } return onShiftPress(); }
  if (!P.alive || G.capsOn) { IN.fresh = false; return; }
  if (P.upCd > 0 && !P.upper) return;   // shiftTry() runs again when the cooldown is over
  shiftTry(true);
}
function shiftTry(pressed) {
  if (!P.alive || G.capsOn || G.state !== 'play') { IN.fresh = false; return; }
  if (P.upCd > 0 && (!P.upper || G.char === 'c')) return;
  IN.fresh = false;
  if (G.char === 'c') { if (G.L.mech === 'WRAITHS' && P.meter < 18 && P.meter < selSpell().cost) { if (pressed) noMana(); return; } if (!P.upper) goUpper(); incOpen(); }   // among wraiths an empty pen is no free sight
  else if (!P.upper) { if (P.meter < upMin() && G.freeCaps <= 0) { if (pressed) noMana(); return; } goUpper(); }
}
// ⇧ came up: let go = unleash. a blinks through the aim, b slams the ground, c casts the word on the page.
function shiftRelease() {
  if (!IN.shift) return; IN.shift = false; IN.fresh = false; IN.relAt = G.time;
  if (G.state === 'title' && IN.shTitle) { IN.shTitle = false; return onShiftPress(); }   // ⇧ alone starts the game on release
  if (G.state !== 'play' || !P.alive || G.capsOn) return;
  if (G.char === 'c') { if (G.inc) { if (G.inc.re) { incClose(false); standDown(); } else incCast(); } else if (IN.shAt > (G.castAt || -9)) P.tapQ = G.time; return; }   // the pen a held ⇧ re-opened after a click-cast goes down quietly
  if (!P.upper && P.upCd > 0 && G.time - IN.shAt < 0.25) { P.tapQ = G.time; return; }   // a tap let go during the cooldown: unleashed the moment it ends
  if (!P.upper || IN.struck) return;   // already struck while holding (a click): letting go just lets go
  // only when there is someone to strike: ⇧ held just to pass a ward, turn a belt or see a wraith lets go quietly
  if (G.char === 'a') { if (strikeWorth() && aDash(true)) { G.linger = Math.max(G.linger, 0.2); if (G.shoutFx) G.shoutFx.life = Math.min(G.shoutFx.life, G.shoutFx.t + 0.1); } else standDown(); }
  else if (G.char === 'b') { if (quakeWorth(quakeR())) bPound(true); else standDown(); }
}
const foeLive = e => !e.dead && !e.gone && !(e.kind === 'ghost' && !e.vis) && !(e.kind === 'boss' && e.state !== 'fight');
function strikeWorth() {   // the same path and widths dashUpdate() strikes with: releasing never spends mana on a guaranteed miss
  const a = blinkA(), bl = blinkLen(a), gv = G.vault; G.vault = true; const L = Math.min(bl, rayLen(P.x, P.y, a, bl)); G.vault = gv;
  const ca = Math.cos(a), sa = Math.sin(a), ex = P.x + ca * L, ey = P.y + sa * L;
  const onBoss = e => { for (let t = 0; t <= L + 0.01; t += 0.25) if (bossNear(e, P.x + ca * Math.min(t, L), P.y + sa * Math.min(t, L), 0.8)) return true; return false; };
  return G.enemies.some(e => foeLive(e) && (e.kind === 'boss' ? onBoss(e) : segDist(e.x, e.y, P.x, P.y, ex, ey) < e.r + 0.55)) || G.barrels.some(b => b.alive && segDist(b.x, b.y, P.x, P.y, ex, ey) < 0.6);
}
const QUAKE_R = 3.9, QUAKE_TAP = 2.6, quakeR = () => G.time - IN.shAt < 0.2 - 1e-6 ? QUAKE_TAP : QUAKE_R, quakeWorth = (r = QUAKE_R) => G.enemies.some(e => foeLive(e) && (e.kind === 'boss' ? bossNear(e, P.x, P.y, r) : dist(e.x, e.y, P.x, P.y) < r + e.r - 0.1)) || G.barrels.some(b => b.alive && dist(b.x, b.y, P.x, P.y) < r);   // a tap (< 0.2 s) quakes small, a hold full
function goUpper() {
  P.upper = true; P.pop = 1; G.ups++; if (!G.tutUp) { G.tutUp = true; store.set('tutUp', true); } startWave(P.x, P.y, 1); SFX.shiftOn(); musMix(true, G.ts, false, false);
  const sc = G.L.P.c.Sh;
  flash(0.12, sc); punch(-0.09); shake(0.25); aberr(7); if (G.char !== 'c') hitstop(0.045);   // the pen's timing starts at once
  ring(P.x, P.y, G.char === 'b' ? QUAKE_TAP : 3.2, 0.3, [sc[0], sc[1], sc[2], 1], 0.4); ripple(P.x, P.y, 0.03); sparks(P.x, P.y, 10, mix3(sc, YEL, 0.5), 11);
  if (G.char !== 'c') shoveNova();   // the Conjurer's nova goes off when she casts, not when she lifts the pen
  if (G.char !== 'c' && !G.capsOn && G.time - (G.shoutT || -9) > 1.5) { G.shoutT = G.time; { const sx = P.x - Math.cos(P.ang) * 1.5, lo = Math.sin(P.ang) < -0.45 || shoutLow(), busy = (x, y) => G.enemies.some(e => foeLive(e) && Math.abs(e.x - x) < 2.4 && Math.abs(e.y - y) < 1.8); let x = sx, y = lo ? P.y + 2.3 : P.y - 2.7;   // the shout never sits on a foe
    if (busy(x, y)) { const y2 = lo ? P.y - 2.7 : P.y + 2.3; if (!busy(x, y2)) y = y2; else { const sd = Math.cos(P.ang) > 0 ? -3.4 : 3.4; const c = [[P.x + sd, P.y], [P.x - sd, P.y], [P.x, P.y - 3.6]].find(([cx, cy]) => !busy(cx, cy)); [x, y] = c || [P.x, P.y - 3.6]; } }
    figBurst(x, y, pick(SHOUT[G.char]), 0.21, [1, 1, 1], CH[G.char].col, 0.75); delete G.fxs[G.fxs.length - 1].lcx; } G.shoutFx = G.fxs[G.fxs.length - 1]; }
  speedLines(P.x, P.y, 16, mix3(sc, [1, 1, 1], 0.4), 3); impact(P.x, P.y, sGoth(G.char.toUpperCase()), CH[G.char].upSize * 0.7, CH[G.char].col);
  if (G.L.flare) flare();
}
// going CAPITAL shoves and dazes whoever is right next to you, and swats the arrows out of the air
function shoveNova() {
  for (const e of G.enemies) {
    if (e.dead || e.kind === 'boss') continue;
    const d = dist(P.x, P.y, e.x, e.y); if (d > 2.9 || d < 0.01) continue;
    const nx = (e.x - P.x) / d, ny = (e.y - P.y) / d; e.vx += nx * 10; e.vy += ny * 10;
    if (e.kind !== 'heavy' && e.kind !== 'ghost') stun(e, 0.8);
  }
  for (const b of G.bullets) if (b.own === 'e' && dist(P.x, P.y, b.x, b.y) < 3.2) { b.dead = true; sparks(b.x, b.y, 3); }
}
// a quake's score goes on the other side of the Barbarian from his shout (below him near the top edge)
function quakeAt() { const sh = G.shoutFx && G.shoutFx.t < G.shoutFx.life && G.fxs.includes(G.shoutFx) ? G.shoutFx : null, x = P.x - Math.cos(P.ang) * 1.5; if (!sh || sh.y < P.y) return [x, P.y + 2.4]; return shoutLow() ? [P.x + (Math.cos(P.ang) > 0 ? -3.4 : 3.4), P.y] : [x, P.y - 2.4]; }   // KRA-THOOM takes the top
// near the top edge (under the HUD strip) the shout goes below the hero
function shoutLow() { const tpp = (G.cam.zoom || 60) * innerHeight / Math.max(1, R.H), camTop = G.cam.y - R.H / 2 / (G.cam.zoom || 60), hudT = (IN.touch ? (innerHeight > innerWidth ? 150 : 90) : 70) / tpp; return P.y - 3.7 < camTop + hudT; }
function goLower(out) {
  P.upper = false; P.upCd = out ? 0.9 : G.char === 'c' && !G.capsOn ? Math.max(P.upCd, 0) : 0.2; P.pop = 0.6; startWave(P.x, P.y, 0); if (G.castT > 0) WAVE.boost = 3;   /* right after a cast the world turns back to lowercase in a quick ripple (the wards' change is seen) */ if (P.quiet) P.quiet = 0; else SFX.shiftOff(); punch(0.04);
  if (G.char === 'c' && P.mouth > 0) cSpit();   // the CAPS LORD's fight only: spit back what the maw swallowed
  if (P.dash) { const D = P.dash; P.dash = null; throughBoss(D.dx, D.dy); P.inv = Math.max(P.inv, 0.3); }
  if (out) burst(P.x, P.y - 1.1, 'OUT OF CAPS!', 0.55, WHT, WHT, { tc: [0.1, 0.1, 0.1] });
}
function flare() {
  flash(0.55, [0.98, 0.92, 0.72]); dyn(P.x, P.y, 12, [0.96, 0.88, 0.64], 3, 0.6);
  for (const e of G.enemies) {
    if (e.dead || e.kind === 'ghost' || e.kind === 'boss') continue;
    const d = dist(P.x, P.y, e.x, e.y); if (d > 9 || !los(e.x, e.y, P.x, P.y)) continue;
    const da = Math.abs(angN(Math.atan2(P.y - e.y, P.x - e.x) - e.ang));
    if (da < 1.4) { stun(e, 2.6); bubble(e, '?!', YEL, 1.2); } else alertE(e);
  }
}
function playerHazards(dt) {
  if (P.dash) return;
  const x = P.x, y = P.y, t = tt(x, y);
  if (t === T.PIT && P.roll <= 0) { P.fall = 1; killPlayer('pit'); return; }
  if (t === T.SHRED) { killPlayer('shred'); return; }
  if ((t === T.PLO || t === T.PUP) && solid(x, y)) pushOut(P);
  if (t === T.CRACK) {
    const i = Math.floor(y) * WD.w + Math.floor(x);
    WD.s[i] += dt / ((G.char === 'b' && P.upper) ? 0.65 : 0.8);
    if (WD.s[i] >= 1) { crumble(x, y); } else if (lim('crk', 50)) { refreshMap(); if (chance(0.3 + WD.s[i])) debris(x, y, [',', '.'], 1 + (WD.s[i] > 0.5 ? 2 : 0), G.L.P.c.FB, 1 + WD.s[i] * 2); if (WD.s[i] > 0.4 && lim('creak', 260)) { SFX.crumble(); shake(0.06); if (!(G.char === 'b' && P.upper)) bubble(P, '!', [1, 0.6, 0.3, 1], 0.35); } if (!G.tutLeap && WD.s[i] > 0.15) { G.tutLeap = true; banner(IN.touch ? 'it gives way · » a roll leaps a gap' : 'it gives way · space: a roll leaps a gap', [1, 0.8, 0.5, 1], 2.4); } }   // it groans before it goes
  }
  if (t === T.EXIT && G.cleared && G.state === 'play') levelComplete();
}
function pushOut(e) {
  for (let r = 1; r <= 4; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
    const nx = Math.floor(e.x) + dx, ny = Math.floor(e.y) + dy;
    if (!solid(nx, ny) && tt(nx, ny) !== T.PIT && tt(nx, ny) !== T.SHRED) { e.x = nx + 0.5; e.y = ny + 0.5; burst(e.x, e.y, 'SHOVE!', 0.5, WHT, WHT, { tc: [0.1, 0.1, 0.1] }); return; }
  }
}
function attack() {
  const c = G.char, up = P.upper;
  if (c === 'a') { if (!up) aSlash(); else if (IN.fireP && !(G.capsOn && G.L.boss)) aDash(false); else if (IN.fireP && lim('capsHint', 600)) { for (const id of ['hCaps', 'tShift']) { const el = $(id); if (el) { el.classList.remove('ping'); void el.offsetWidth; el.classList.add('ping'); } } if ($('hCaps').style.display === 'none') banner('hold ⇧, then slash', [0.35, 1, 0.55, 1], 1.2); SFX.tick(); burst(P.x, P.y - 2.2, '⇧', 1.4, [0.35, 1, 0.55, 1], WHT, { dy: 0.4, now: true, star: false, life: 0.8, tc: [0.05, 0.05, 0.05] }); } }   // the CAPS line itself pings: no copy of it
  else if (c === 'b') { if (!up) bShotgun(); else if (IN.fireP) { if (quakeWorth(quakeR())) bPound(false); else if (lim('qwhiff', 300)) { ring(P.x, P.y, quakeR(), 0.1, [0.6, 0.6, 0.7, 1], 0.25, { chars: ['·'] }); SFX.tick(); } } }
  else { if (!up || !G.capsOn) cThrow(); else if (IN.fireP) cBite(); }   // the maw bites only while CAPS LOCK holds her CAPITAL
}
// --- a
function aSlash() {
  if (P.cd > 0) return; P.cd = 0.23; P.swing = 1; P.swingDir *= -1;
  const a = P.ang, R_ = 1.5, ch = CH.a;
  if (G.L.boss) slashFx(P.x, P.y, a, R_ * 1.5, ch.col, P.swingDir, 0.2, 1.7); else slashFx(P.x, P.y, a, R_, ch.col, P.swingDir); SFX.slash(); kickCam(a, 0.12); { const Bz = G.boss && !G.boss.dead && G.boss.state === 'fight' ? G.boss : null; if (!(Bz && bossNear(Bz, P.x + Math.cos(a) * 1.4, P.y + Math.sin(a) * 1.4, P.r + 0.4))) { P.vx += Math.cos(a) * 2.5; P.vy += Math.sin(a) * 2.5; } }   // no lunge into the CAPS LORD; in his hall the arc drawn is the arc that cuts his letters
  for (const e of G.enemies) {
    if (e.dead) continue; const dx = e.x - P.x, dy = e.y - P.y, d = Math.hypot(dx, dy);
    if (e.kind === 'boss') { if (bossNear(e, P.x + Math.cos(a) * 1.5, P.y + Math.sin(a) * 1.5, 1.6) && hitEnemy(e, 1.6, 'slash', Math.cos(a), Math.sin(a))) { const nx = clamp(P.x, e.x - e.w / 2, e.x + e.w / 2), ny = clamp(P.y, e.y - e.h / 2, e.y + e.h / 2); sparks(nx, ny, 14, ch.col); sparks(nx, ny, 5, [1, 1, 1]); part({ x: nx, y: ny, vx: 0, vy: 0, sz: 0.9, slot: sMono('*'), c: [1, 0.95, 0.5], life: 0.16, k: 'ink', glow: 1, vr: 9 }); beam(P.x + Math.cos(a) * 1.2, P.y + Math.sin(a) * 1.2, nx, ny, 0.5, [...ch.col, 1], [1, 1, 1, 1], 0.12, 1, 'dot'); P.vx -= Math.cos(a) * 1.5; P.vy -= Math.sin(a) * 1.5; } continue; }   // the cut lands on him where you can see it, and you bounce off
    if (d - e.r > R_) continue;
    if (Math.abs(angN(Math.atan2(dy, dx) - a)) > 1.1 && d > 0.6) continue;
    hitEnemy(e, 1, 'slash', dx / (d || 1), dy / (d || 1), { power: 5 });
  }
  for (const b of G.bullets) {
    if (b.own === 'p' || b.dead) continue; const dx = b.x - P.x, dy = b.y - P.y, d = Math.hypot(dx, dy);
    const wide = b.kind === 'glyph' && G.L.boss; if (d > R_ + (wide ? 0.9 : 0.4) || Math.abs(angN(Math.atan2(dy, dx) - a)) > (wide ? 2.0 : 1.25)) continue;   // her cut sweeps his letters wide
    reflect(b, a);
  }
  for (const br of G.barrels) if (br.alive && dist(br.x, br.y, P.x + Math.cos(a), P.y + Math.sin(a)) < 0.9) barrelBoom(br, 0.05);
  const gx = P.x + Math.cos(a) * 0.9, gy = P.y + Math.sin(a) * 0.9; if (tt(gx, gy) === T.GLASS) breakGlass(gx, gy);
}
// a strike that would end inside the CAPS LORD carries on out of the far side of him
function throughBoss(dx, dy) {
  const b = G.boss; if (!b || b.dead || b.z > 1.2) return;
  for (let i = 0; i < 40 && bossNear(b, P.x, P.y, P.r + 0.1); i++) { const nx = P.x + dx * 0.2, ny = P.y + dy * 0.2; if (solid(nx, ny)) break; P.x = nx; P.y = ny; }
  if (bossNear(b, P.x, P.y, P.r + 0.1)) { const ax = P.x - b.x, ay = P.y - b.y, sx = Math.sign(ax || 1), sy = Math.sign(ay || 1), ox = b.w / 2 + P.r + 0.2, oy = b.h / 2 + P.r + 0.2;
    const free = (x, y) => ![[0, 0], [P.r, 0], [-P.r, 0], [0, P.r], [0, -P.r]].some(([u, v]) => solid(x + u, y + v)) && !bossNear(b, x, y, P.r + 0.1);   // never into a wall beside him
    const side = Math.abs(ax) / b.w > Math.abs(ay) / b.h, cs = side ? [[b.x + sx * ox, P.y], [b.x - sx * ox, P.y], [P.x, b.y + sy * oy], [P.x, b.y - sy * oy]] : [[P.x, b.y + sy * oy], [P.x, b.y - sy * oy], [b.x + sx * ox, P.y], [b.x - sx * ox, P.y]];
    const c = cs.find(([x, y]) => free(x, y)); if (c) { P.x = c[0]; P.y = c[1]; } else pushOut(P); }
}
function reflect(b, a) {
  const sp = Math.max(16, Math.hypot(b.vx, b.vy) * 1.4);
  b.own = 'p'; b.vx = Math.cos(a) * sp; b.vy = Math.sin(a) * sp; b.cause = 'reflect'; b.dmg = 1; b.t = 0; b.life = 1.2;
  sparks(b.x, b.y, 8, YEL); SFX.ping(); burst(b.x, b.y, 'PING!', 0.55, WHT, YEL); hitstop(0.035);
}
// how far a blink toward angle a goes: the aim (2.5-7 tiles), and beyond the blast of any live keg on the line
const blinkTo = () => { if (!IN.touch) { const f = aimFoe(); if (f && f.kind !== 'boss' && foeLive(f)) return [f.x, f.y, f.r + 0.1]; } return [IN.wx, IN.wy, 0]; };   // the bracketed foe, else the aim point
const blinkA = () => { const [tx, ty] = blinkTo(); return Math.atan2(ty - P.y, tx - P.x); };
function blinkLen(a) {
  const [tx, ty, ex] = blinkTo(); let L = clamp(Math.hypot(tx - P.x, ty - P.y) + 0.8 + ex, 2.5, 7);
  if (IN.touch) { const r = PAD.sh ? PAD.reach : PAD.relReach; if (r) L = Math.max(L, Math.min(7, r)); }   // on a phone the ⇧ drag's length stretches the blink past the locked foe
  for (const b of G.barrels) { if (!b.alive) continue; const dk = (b.x - P.x) * Math.cos(a) + (b.y - P.y) * Math.sin(a); if (dk > 0 && dk < L && segDist(b.x, b.y, P.x, P.y, P.x + Math.cos(a) * L, P.y + Math.sin(a) * L) < 0.9) L = Math.max(L, Math.min(10, dk + 2.9)); }
  const ca = Math.cos(a), sa = Math.sin(a), hz = l => { const t = tt(P.x + ca * l, P.y + sa * l); return t === T.SHRED || t === T.PIT; }, bad = l => { for (let k = -0.1; k <= 0.61; k += 0.1) if (hz(l + k)) return true; return false; }, wall = l => { const gv = G.vault; G.vault = true; const w = solid(P.x + ca * l, P.y + sa * l); G.vault = gv; return w; };   // never land in a grinder or a chasm, nor skid into one
  if (bad(L)) { let l2 = L; while (bad(l2) && l2 < L + 2.6) l2 += 0.2; const gv = G.vault; G.vault = true; const ry = Math.min(...[-1, 0, 1].map(o => rayLen(P.x - sa * o * (P.r + 0.05), P.y + ca * o * (P.r + 0.05), a, l2 + 0.8))); G.vault = gv;
    if (!bad(l2) && !wall(l2) && !wall(l2 + 0.2 + P.r + 0.1) && ry >= l2 + 0.6) L = l2 + 0.2; else { l2 = L; while (bad(l2) && l2 > 0.3) l2 -= 0.2; L = bad(l2) ? 0.1 : l2; } }   // over it if she can get there, else short of it
  return L;
}
// nobody threatens her: no foe within 6, no archer or lantern in sight within 12, no arrow within 5 (CAPITAL then costs a third)
const alone = () => !G.L.boss && !G.enemies.some(e => (e.kind === 'ghost' && !e.dead && !e.gone && dist(e.x, e.y, P.x, P.y) < 6) || foeLive(e) && (dist(e.x, e.y, P.x, P.y) < 6 || ((e.kind === 'gunner' || e.kind === 'watch') && dist(e.x, e.y, P.x, P.y) < 12 && los(e.x, e.y, P.x, P.y)))) && !G.bullets.some(o => o.own === 'e' && !o.dead && dist(o.x, o.y, P.x, P.y) < 5);
function aDash(release) {
  if ((P.cd > 0 && !release) || P.dash || P.meter < 12) { if (P.meter < 12 && !P.dash) noMana(); return false; }
  P.meter -= 12; P.cd = 0.12; IN.struck = !release; newStrike('blink'); P.blinkGap = G.time - (P.blinkAt || -9); P.blinkAt = G.time;
  const a = blinkA(), L = blinkLen(a); P.ang = a;
  P.dash = { t: 0, dur: 0.11, dx: Math.cos(a), dy: Math.sin(a), L, done: 0, hit: new Set() };
  P.inv = Math.max(P.inv, 0.25); SFX.dash(); shake(0.15); kickCam(a, 0.35); punch(0.04); speedLines(P.x, P.y, 10, CH.a.col, 2.5, a + PI, 0.5);
  return true;
}
function dashUpdate(rdt) {
  const D = P.dash; D.t += rdt; const k = Math.min(1, D.t / D.dur), want = D.L * k, step = want - D.done; D.done = want;
  const x0 = P.x, y0 = P.y; P.vx = D.dx * 30; P.vy = D.dy * 30;
  G.vault = true; const hit = moveE(P, D.dx * step, D.dy * step); G.vault = false;   // tables are vaulted, walls are not
  if (!D.stops) D.stops = { n: 0, t: 0 }; G.stopHeld = D.stops;
  for (const e of G.enemies) {
    if (e.dead || D.hit.has(e)) continue;
    if (e.kind === 'boss') { if (bossNear(e, P.x, P.y, 0.8)) { D.hit.add(e); hitEnemy(e, 2, 'dash', D.dx, D.dy); } continue; }
    if (segDist(e.x, e.y, x0, y0, P.x, P.y) < e.r + 0.55) { D.hit.add(e); hitEnemy(e, 2, 'dash', D.dx, D.dy, { power: 9 }); }
  }
  for (const b of G.bullets) if (b.own === 'e' && segDist(b.x, b.y, x0, y0, P.x, P.y) < 0.5) { b.dead = true; sparks(b.x, b.y, 4); }
  for (const br of G.barrels) if (br.alive && segDist(br.x, br.y, x0, y0, P.x, P.y) < 0.6) barrelBoom(br, 0.1);
  if (tt(P.x + D.dx * 0.5, P.y + D.dy * 0.5) === T.GLASS) breakGlass(P.x + D.dx * 0.5, P.y + D.dy * 0.5);
  after(P.x, P.y, sGoth('A'), CH.a.upSize, 0, CH.a.col, 0.16);
  beam(x0, y0, P.x, P.y, 0.5, [1, 1, 1, D.hit.size ? 0.3 : 1], [...CH.a.col, D.hit.size ? 0.45 : 0.8], 0.18, D.hit.size ? 0.3 : 0.6);   // through a kill the streak thins, so the strike reads
  G.stopHeld = null;
  const head = hit && hit.nx * D.dx + hit.ny * D.dy < -0.7;   // a wall it only grazes, it slides along
  if ((k >= 1 || head) && tt(P.x, P.y) === T.TABLE) { for (let i = 0; i < 12 && tt(P.x, P.y) === T.TABLE; i++) { const nx = P.x + D.dx * 0.25, ny = P.y + D.dy * 0.25; if (tt(nx, ny) !== T.TABLE && solid(nx, ny)) break; P.x = nx; P.y = ny; } if (solid(P.x, P.y)) pushOut(P); }   // landed on a table: carry on to the floor beyond
  if (k >= 1 || head) { for (let i = 0; i < 16; i++) { const t = tt(P.x, P.y); if (t !== T.PIT && t !== T.SHRED) break; P.x -= D.dx * 0.1; P.y -= D.dy * 0.1; }   // never left standing on a chasm or a grinder
    for (const br of G.barrels) if (br.alive && br.fuse >= 0 && dist(br.x, br.y, P.x, P.y) < 2.9) P.ride = br;   /* a wall stopped her inside a keg's blast: she rides it out */ P.dash = null; P.dashEnd = G.time; P.vx *= 0.25; P.vy *= 0.25; { const mx = IN.mvx || ((IN.r ? 1 : 0) - (IN.l ? 1 : 0)), my = IN.mvy || ((IN.d ? 1 : 0) - (IN.u ? 1 : 0)), ml = Math.hypot(mx, my); P.edgeHold = ml > 0.1 ? [mx / ml, my / ml] : null; } for (const k of [0.4, 0.6, 0.8, 1.0]) { const t = tt(P.x + D.dx * k, P.y + D.dy * k); if (t === T.PIT || t === T.SHRED) { P.vx = P.vy = 0; break; } } if (P.lowerAfter) { P.lowerAfter = false; G.linger = 0; IN.fresh = false; G.clrDown = true; if (P.upper) goLower(false); } if (head) { sparks(P.x, P.y, 6); shake(0.1); if (D.done < 1.2 && !D.hit.size) { P.meter = Math.min(100, P.meter + 9); burst(P.x, P.y - 1, 'TINK', 0.5, WHT, WHT, { tc: [0.1, 0.1, 0.1] }); SFX.clang(); } } throughBoss(D.dx, D.dy); P.inv = Math.max(P.inv, 0.3); if (D.stops.n) hitstop(Math.min(0.18, 0.09 + 0.03 * (D.stops.n - 1))); }
}
// --- b
function bShotgun() {
  if (P.cd > 0) return; P.cd = 0.55; const a = P.ang;
  const mx = P.x + Math.cos(a) * 0.9, my = P.y + Math.sin(a) * 0.9;
  const vol = G.vol = (G.vol || 0) + 1; for (let i = 0; i < 5; i++) { const s = a + (i - 2) * 0.26 + rnd(-0.04, 0.04), v = rnd(17, 21), off = (i - 2) * 0.3, fw = Math.abs(i - 2) * 0.1; bullet({ x: mx - Math.sin(a) * off + Math.cos(a) * fw, y: my + Math.cos(a) * off + Math.sin(a) * fw, vx: Math.cos(s) * v, vy: Math.sin(s) * v, own: 'p', life: rnd(0.36, 0.41), r: 0.18, kind: 'pellet', dmg: 1, cause: 'shot', slot: sAct(i === 2 ? '¶' : pick(['†', '×'])), vol }); }
  P.vx -= Math.cos(a) * 3; P.vy -= Math.sin(a) * 3;
  SFX.hurl(); kickCam(a, 0.28); shake(0.18); noise(P.x, P.y, 8); slashFx(P.x, P.y, a, 1.35, CH.b.col, P.swingDir *= -1, 0.15);
}
function bPound(release, tap) {
  if ((P.cd > 0 && !release) || P.meter < 20) { if (release || P.cd <= 0) noMana(); return false; } P.cd = 0.8; P.meter -= 20; IN.struck = !release; newStrike('pound'); G.strike.tap = tap !== undefined ? tap : G.time - IN.shAt < 0.2; G.reveal = { x: P.x, y: P.y, t: G.time + 1.5 }; const R_ = G.strike.tap ? QUAKE_TAP : QUAKE_R;
  for (const e of G.enemies) {
    if (e.dead) continue;
    if (e.kind === 'boss') { if (bossNear(e, P.x, P.y, R_)) hitEnemy(e, 3, 'pound', 0, 0); continue; }
    const d = dist(P.x, P.y, e.x, e.y); if (d > R_ + e.r) continue;
    const nx = (e.x - P.x) / (d || 1), ny = (e.y - P.y) / (d || 1);
    if (e.kind === 'heavy') { hitEnemy(e, 2, 'pound', nx, ny); e.vx += nx * 8; e.vy += ny * 8; stun(e, 0.6); }
    else hitEnemy(e, 9, 'pound', nx, ny, { power: 11 });
  }
  for (const br of G.barrels) if (br.alive && dist(br.x, br.y, P.x, P.y) < R_) barrelBoom(br, 0.15);
  for (const b of G.bullets) if (b.own === 'e' && dist(b.x, b.y, P.x, P.y) < R_) b.dead = true;
  glassRadius(P.x, P.y, R_); crumbleRadius(P.x, P.y, R_ * 0.8, true);
  for (const d of G.doors) if (!d.broken && dist(d.hx, d.hy, P.x, P.y) < R_) d.w += rnd(-12, 12);
  ring(P.x, P.y, R_, 0.4, [...CH.b.col, 1], 0.45); ring(P.x, P.y, R_ * 0.6, 0.25, [1, 1, 1, 1], 0.3);
  burst(P.x, P.y - 0.6, 'KRA-THOOM!', 1.25, CYN, WHT); debris(P.x, P.y, ['.', ',', "'", '`'], 18, G.L.P.c.FB, 8);
  SFX.pound(); shake(0.8); hitstop(0.08); punch(0.14); aberr(12); ripple(P.x, P.y, 0.035); noise(P.x, P.y, 16); flash(0.08, [1, 0.8, 0.5]);
  speedLines(P.x, P.y, 22, CH.b.col, 4.2); stamp(P.x, P.y, 2.2, [0.06, 0.05, 0.05], 0.55); dyn(P.x, P.y, 9, CH.b.col, 0.6, 0.4);
  return true;
}
function bCrush() {
  const sp = Math.hypot(P.vx, P.vy);
  for (const e of G.enemies) {
    if (e.dead || e.kind === 'boss' || (e.kind === 'ghost' && !e.vis)) continue;
    const d = dist(P.x, P.y, e.x, e.y);
    if (d < P.r + e.r + 0.05 && sp > 0.8) hitEnemy(e, 99, 'crush', (e.x - P.x) / (d || 1), (e.y - P.y) / (d || 1), { power: 13 });
  }
}
// --- c
function cThrow() {
  if (P.boom) { if (!P.boom.again) { P.boom.again = true; P.boom.againT = G.time; SFX.ui(); P.pop = Math.max(P.pop, 0.15); } else if (!IN.touch && P.boom.out && P.boom.t >= 0.25 && G.time - P.boom.againT >= 0.18 && Math.hypot(IN.wx - P.x, IN.wy - P.y) < Math.hypot(P.boom.x - P.x, P.boom.y - P.y)) { P.boom.out = false; P.boom.t = Math.max(P.boom.t, 0.3); SFX.ui(); } return; }   // a click while it flies: throw again on the catch; a second one (desktop) calls it back   // a click / tap while it flies out throws again the moment it is caught; a later one calls it back
  if (P.cd > 0) return; P.cd = 0.12; const a = P.ang;
  P.boom = { x: P.x + Math.cos(a) * 0.5, y: P.y + Math.sin(a) * 0.5, vx: Math.cos(a) * 21, vy: Math.sin(a) * 21, out: true, t: 0, spin: 0, r: 0.32, hit: new Map() };
  SFX.throw(); kickCam(a, 0.1);
}
function boomUpdate(dt) {
  const b = P.boom; b.t += dt; b.spin += dt * 30; SFX.whirr();
  if (b.out) {
    const k = Math.exp(-dt * 1.2); b.vx *= k; b.vy *= k; const sp = Math.hypot(b.vx, b.vy), n = Math.ceil(sp * dt / 0.18) + 1;
    for (let i = 0; i < n; i++) {
      const ox = b.x, oy = b.y; b.x += b.vx * dt / n; b.y += b.vy * dt / n;
      const t = tt(b.x, b.y);
      if (t === T.GLASS) breakGlass(b.x, b.y);
      else if (solid(b.x, b.y)) { b.x = ox; b.y = oy; b.out = false; sparks(b.x, b.y, 5); SFX.clang(); break; }
    }
    if (b.t > 0.4 || sp < 6) b.out = false;
  } else {
    const dx = P.x - b.x, dy = P.y - b.y, d = Math.hypot(dx, dy) || 1, sp = Math.min(32, 22 + b.t * 16);
    b.vx = smooth(b.vx, dx / d * sp, 9, dt); b.vy = smooth(b.vy, dy / d * sp, 9, dt); b.x += b.vx * dt; b.y += b.vy * dt;
    if (d < 0.75 && P.alive) { const again = b.again; P.boom = null; P.meter = Math.min(100, P.meter + 2); SFX.catch(); P.pop = 0.4; if (again) { P.boomQ = -9; P.cd = 0; cThrow(); } return; }
  }
  for (const o of G.bullets) if (o.own === 'e' && !o.dead && Math.abs(o.x - b.x) < 0.5 && Math.abs(o.y - b.y) < 0.5) { o.dead = true; sparks(o.x, o.y, 6, CH.c.col); if (lim('bcut', 120)) SFX.clang(); }   // the moon-blade cuts what it passes: arrows, the CAPS LORD's letters
  const vl = Math.hypot(b.vx, b.vy) || 1;
  for (const e of G.enemies) {
    if (e.dead) continue;
    const hitIt = e.kind === 'boss' ? bossNear(e, b.x, b.y, 0.4) : dist(b.x, b.y, e.x, e.y) < b.r + e.r;
    if (!hitIt) continue; const last = b.hit.get(e); if (last !== undefined && b.t - last < 0.3) continue;
    b.hit.set(e, b.t); hitEnemy(e, e.kind === 'boss' ? 2 : 1, 'boom', b.vx / vl, b.vy / vl, { power: 7 });   // the moon-blade bites the CAPS LORD a little harder
  }
  for (const bl of G.bullets) if (bl.own === 'e' && (bl.kind !== 'glyph' || G.capsOn) && dist(bl.x, bl.y, b.x, b.y) < (bl.kind === 'glyph' ? 0.65 : 0.45)) { bl.dead = true; sparks(bl.x, bl.y, 3); SFX.ping(); }
  for (const br of G.barrels) if (br.alive && dist(br.x, br.y, b.x, b.y) < 0.6) barrelBoom(br, 0.05);
}
function cInhale(dt) {
  const a = P.ang, mx = P.x + Math.cos(a) * 0.7, my = P.y + Math.sin(a) * 0.7;
  const inCone = (x, y, R_) => { const dx = x - P.x, dy = y - P.y, d = Math.hypot(dx, dy); return d < R_ && Math.abs(angN(Math.atan2(dy, dx) - a)) < 0.7; };
  for (const b of G.bullets) {
    if (b.own !== 'e' || b.dead || !inCone(b.x, b.y, 8)) continue;
    const dx = mx - b.x, dy = my - b.y, d = Math.hypot(dx, dy) || 1, sp = 14;
    b.vx = smooth(b.vx, dx / d * sp, 9, dt); b.vy = smooth(b.vy, dy / d * sp, 9, dt);
    if (d < 0.75) { b.dead = true; P.mouth = Math.min(40, P.mouth + 1); SFX.suck(); P.pop = 0.25; }
  }
  for (const e of G.enemies) {
    if (e.dead || e.kind === 'boss') continue;
    if ((e.kind === 'roller' || (e.kind === 'ghost' && e.vis)) && inCone(e.x, e.y, 5)) {
      const dx = mx - e.x, dy = my - e.y, d = Math.hypot(dx, dy) || 1; e.vx += dx / d * 30 * dt; e.vy += dy / d * 30 * dt;
      if (d < 0.9) { hitEnemy(e, 9, 'chomp', dx / d, dy / d); P.mouth += 2; }
    }
  }
  for (const p of G.parts) if ((p.k === 'deb' || p.k === 'shell') && inCone(p.x, p.y, 5)) { const dx = mx - p.x, dy = my - p.y, d = Math.hypot(dx, dy) || 1; p.vx += dx / d * 25 * dt; p.vy += dy / d * 25 * dt; p.z = Math.max(p.z, 0.05); p.vz = Math.max(p.vz, 0.5); if (d < 0.6) p.t = p.life; }
  if (chance(dt * 40)) { const s = a + rnd(-0.65, 0.65), r = rnd(3, 7); part({ x: P.x + Math.cos(s) * r, y: P.y + Math.sin(s) * r, vx: -Math.cos(s) * 14, vy: -Math.sin(s) * 14, sz: rnd(0.22, 0.36), slot: sRune(rndi(0, 23)), c: CH.c.col, life: r / 14, k: 'ink', drag: 0, rot: s, glow: 0.45 }); }
}
function cBite() {
  if (P.cd > 0 || P.bite) return; P.cd = 0.35; P.meter -= 5;
  const a = P.ang; P.bite = { t: 0, dur: 0.12, dx: Math.cos(a), dy: Math.sin(a), L: 2.4, done: 0, hit: new Set() }; P.inv = Math.max(P.inv, 0.15); SFX.chomp(); kickCam(a, 0.2);
}
function biteUpdate(rdt) {
  const D = P.bite; D.t += rdt; const k = Math.min(1, D.t / D.dur), want = D.L * k, step = want - D.done; D.done = want;
  const hit = moveE(P, D.dx * step, D.dy * step); P.vx = D.dx * 10; P.vy = D.dy * 10;
  const fx_ = P.x + D.dx * 0.6, fy = P.y + D.dy * 0.6;
  for (const e of G.enemies) {
    if (e.dead || D.hit.has(e)) continue;
    if (e.kind === 'boss') { if (bossNear(e, fx_, fy, 0.7)) { D.hit.add(e); hitEnemy(e, 2, 'bite', D.dx, D.dy); } continue; }
    if (dist(fx_, fy, e.x, e.y) < e.r + 0.85) { D.hit.add(e); if (e.kind === 'heavy') hitEnemy(e, 2, 'bite', D.dx, D.dy); else hitEnemy(e, 9, 'chomp', D.dx, D.dy, { power: 8 }); P.mouth += 1; }
  }
  if (k >= 1 || hit) { P.bite = null; P.vx *= 0.3; P.vy *= 0.3; throughBoss(D.dx, D.dy); P.inv = Math.max(P.inv, 0.3); }
}
function cSpit() {
  const n = Math.min(26, P.mouth + 5), a = P.ang;
  for (let i = 0; i < n; i++) { const s = a + rnd(-0.38, 0.38), v = rnd(20, 30); bullet({ x: P.x + Math.cos(a) * 0.7, y: P.y + Math.sin(a) * 0.7, vx: Math.cos(s) * v, vy: Math.sin(s) * v, own: 'p', life: 0.6, r: 0.16, kind: 'spit', dmg: 1, cause: 'spit', pierce: true, slot: sAct(pick(['a', 'e', 'o', 's', 'x', 'A', 'E', 'O'])) }); }
  P.vx -= Math.cos(a) * 6; P.vy -= Math.sin(a) * 6;
  burst(P.x + Math.cos(a) * 1.2, P.y + Math.sin(a) * 1.2, P.mouth > 6 ? 'PTOOOEY!' : 'PTOO!', 0.75 + Math.min(0.6, P.mouth * 0.03), YEL, WHT);
  SFX.spit(); shake(0.3 + Math.min(0.3, P.mouth * 0.02)); kickCam(a + PI, 0.3); aberr(6); P.mouth = 0;
}
function killPlayer(cause) {
  if (!P.alive || G.god || G.state !== 'play' || G.endT > 0 || (G.boss && (G.boss.state === 'dying' || G.boss.dead))) return;
  const hazard = cause === 'pit' || cause === 'shred';
  if (!hazard && (P.inv > 0 || P.dash || P.bite || P.roll > 0 || (G.cleared && !G.L.boss))) return;   // after CLEAR only her own step (a pit, a grinder) can kill her
  if (!hazard && G.char === 'b' && P.upper && !['explode', 'shock', 'boss', 'slam'].includes(cause)) return;   // berserk shrugs off arrows and blades, not blasts
  P.alive = false; P.deadT = 0; G.deaths++; G.slowT = 0.7;
  const named = { explode: G.blastBy || 'an explosion', pit: 'the abyss', shred: 'molten lava', shock: 'a shockwave', boss: 'the CAPS LORD', shot: G.L.blind ? 'a crossbow bolt' : 'an arrow', glyph: 'a flying letter' };
  let who = named[cause];
  if (!who) { let best = null, bd = 4; for (const e of G.enemies) { if (e.dead || e.kind === 'boss') continue; const d = dist(e.x, e.y, P.x, P.y); if (d < bd) { bd = d; best = e; } } const nm = best ? EDEF[best.kind].name : 'a typo'; who = best ? (/^[aeiou]/.test(nm) ? 'an ' : 'a ') + nm : nm; }
  G.killer = who;
  const ch = CH[G.char];
  if (cause !== 'pit') {
    gore(P.x, P.y, rnd(-1, 1), rnd(-1, 1), 26, ch.col, 1.3);
    debris(P.x, P.y, [G.char, G.char.toUpperCase(), '✦', ','], 10, ch.col, 7, { ol: 1 });
  } else { P.fall = 1; SFX.fall(); }
  figBurst(P.x, P.y - 2, pick(['DELETED', 'R.I.P.', 'TYPO']), 0.2, [1, 0.4, 0.4], [0.6, 0, 0.1], 1.4);
  SFX.death(); flash(0.5, [1, 0.15, 0.2]); shake(0.9); hitstop(0.14); aberr(16); ripple(P.x, P.y, 0.045); buzz(70); punch(0.18);
  speedLines(P.x, P.y, 24, [1, 0.3, 0.35], 4); impact(P.x, P.y, sGoth(P.upper ? G.char.toUpperCase() : G.char), 2.6, ch.col);
  P.upper = false; startWave(P.x, P.y, 0);
}
function playerDraw() {
  const ch = CH[G.char], dk = [0.02, 0.02, 0.02];
  if (!P.alive && !(P.fall > 0)) return;
  const fallS = P.alive ? 1 : P.fall;
  const letter = P.upper ? G.char.toUpperCase() : G.char, slot = sGoth(letter);
  const size = lerp(2.45, ch.upSize, P.up) * (1 + P.pop * 0.25) * fallS;
  const bob = Math.abs(Math.sin(P.stepT * 2.2)), sp = Math.hypot(P.vx, P.vy);
  if (P.alive) spr(0, P.x + 0.1, P.y + size * 0.24, size * 0.68, size * 0.34, 0, SLOT.SOFT, dk, 0.72, dk, 0, 0);
  const sx = 1 + bob * 0.06 * Math.min(1, sp / 3), sy = 1 - bob * 0.08 * Math.min(1, sp / 3);
  let rot = clamp(P.vx * 0.032, -0.28, 0.28) + (G.char === 'a' ? P.swing * P.swingDir * 0.45 : 0);
  if (P.roll > 0) rot += (1 - P.roll / 0.24) * TAU * (P.rdx >= 0 ? 1 : -1);
  if (!P.alive) rot += P.deadT * 8;
  const blink = P.inv > 0 && P.roll <= 0 && !P.dash && Math.floor(G.time * 20) % 2 === 0 ? 0.45 : 1;
  // ASCII aura when ascending into illuminated MAJUSCULE (CAPITAL form!)
  if (P.upper && P.alive) {
    const sc = G.L.P.c.Sh, n = 8, R_ = 1.05 + P.up * 0.55;
    for (let i = 0; i < n; i++) {
      const an = G.time * 2.2 + i / n * TAU;
      spr(1, P.x + Math.cos(an) * R_, P.y + Math.sin(an) * R_ * 0.85, 0.56, 0.56, 0, i % 4 === 0 ? sAct('✦') : sRune(i * 3 + Math.floor(G.time * 2)), mix3(sc, [0.95, 0.9, 0.72], 0.35), 0.92 * blink, dk, 0.85 * blink, 0.95);
    }
  }
  { const lay = P.dash || G.time - (P.dashEnd || -9) < 0.15 ? 2 : 1; gspr(lay, slot, P.x, P.y, size * 1.08, rot, ch.trim, 0, ch.trim, 0.35 * blink, 0); gspr(lay, slot, P.x, P.y, size, rot, mix3(ch.col, [0.98, 0.94, 0.82], P.up * 0.18), blink, mix3(ch.trim, dk, 0.88), blink, 0.55 + P.up * 0.65, P.flash, sx, sy); }   /* a thin trim halo under a dark-edged letter */   // the illuminated drop-cap: a blackletter hero
  if (!P.alive) return;
  const a = P.ang, wr = 0.72 + P.up * 0.48, wx = P.x + Math.cos(a) * wr, wy = P.y + Math.sin(a) * wr;
  if (G.char === 'a' && !P.upper) gspr(1, sAct('†'), wx, wy, 1.05, a + PI / 2 + P.swing * P.swingDir * 1.25, [0.88, 0.9, 0.86], 1, dk, 1, 0.45);
  else if (G.char === 'b' && !P.upper && P.cd < 0.25) gspr(1, sAct('¶'), wx, wy, 1.05, a + PI / 2, [0.9, 0.78, 0.58], 1, dk, 1, 0.35);
  else if (G.char === 'c' && !(P.upper && G.capsOn) && !P.boom) gspr(1, sAct(')'), wx, wy, 0.95, a, ch.col, 1, dk, 1, 0.8);
  else if (G.char === 'c' && P.upper && G.capsOn) { gspr(1, sAct('<'), P.x + Math.cos(a) * 1.15, P.y + Math.sin(a) * 1.15, 1.1, a + PI, ch.col, 0.9, dk, 0.8, 1); if (P.mouth > 0) text(2, '' + P.mouth, P.x, P.y - 1.6, 0.6, 0, 'act', YEL, 1, dk, 1, { glow: 0.6 }); }
  if (P.boom) { const b = P.boom; if (b.again) gspr(1, SLOT.SOFT, b.x, b.y, 2.4 + 0.25 * Math.sin(G.time * 25), 0, [1, 1, 0.8], 0.4, dk, 0, 1);   /* a throw is queued: it glows */ gspr(1, sAct(')'), b.x, b.y, 1.4, b.spin, ch.col, 1, dk, 1, 1.1); after(b.x, b.y, sAct(')'), 1.2, b.spin - 0.6, ch.col, 0.12); }
}
