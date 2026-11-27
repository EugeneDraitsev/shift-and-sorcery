// ===== player: a / b / c and their UPPERCASE forms =====
const CH = {
  a: { name: 'ASSASSIN', col: hex('#dc5572'), trim: hex('#8ec2ad'), speed: 7.4, upSpeed: 8.6, drain: 17, upSize: 3.0, r: 0.34 },
  b: { name: 'BARBARIAN', col: hex('#e5a344'), trim: hex('#c44638'), speed: 6.1, upSpeed: 5.7, drain: 13, upSize: 4.0, r: 0.38 },
  c: { name: 'CONJURER', col: hex('#7cd2b5'), trim: hex('#9282c8'), speed: 6.9, upSpeed: 6.4, drain: 15, upSize: 3.2, r: 0.34 }
};
const SHOUT = { a: ['AAAH', 'AHA!', 'ARGH'], b: ['BWOAH', 'BRAAH', 'BOOM'], c: ['CHAAA', 'COME!', 'CAST!'] };
const CONV_SPEED = 5.0;
const P = { x: 0, y: 0, vx: 0, vy: 0, r: 0.34, ang: 0, upper: false, up: 0, meter: 60, cd: 0, roll: 0, rollCd: 0, rdx: 1, rdy: 0, inv: 0, alive: true, dash: null, boom: null, mouth: 0, swing: 0, swingDir: 1, flash: 0, upCd: 0, lit: 1, bite: null, stepT: 0, fall: 0, pop: 0, deadT: 0 };

function playerReset(x, y) {
  Object.assign(P, { x, y, vx: 0, vy: 0, r: CH[G.char].r, ang: -PI / 2, upper: false, up: 0, meter: 60, cd: 0.05, roll: 0, rollCd: 0, inv: 0.5, alive: true, dash: null, boom: null, mouth: 0, swing: 0, flash: 0, upCd: 0, bite: null, fall: 0, pop: 0, deadT: 0 });
}
function convDir(x, y) {
  const i = Math.floor(y) * WD.w + Math.floor(x); let d = WD.p[i]; if (tileSh(x, y) === 1) d = (d + 2) % 4;
  return d === 0 ? [1, 0] : d === 1 ? [0, 1] : d === 2 ? [-1, 0] : [0, -1];
}
function playerUpdate(rdt) {
  if (!P.alive) { P.deadT += rdt; if (P.fall > 0) P.fall = Math.max(0, P.fall - rdt * 1.2); return; }
  const ch = CH[G.char], pdt = rdt * G.pScale;
  P.ang = Math.atan2(IN.wy - P.y, IN.wx - P.x);
  // Assassin and Barbarian: hold ⇧ = CAPITAL, plain and simple, it drains mana while held.
  // Conjurer: hold ⇧ = the spellbook opens and the world all but stops; type a spell's word, let go to cast it.
  // Holding the book is free, each spell costs its price; after a spell she stays CAPITAL for a moment while it lands.
  const free = G.capsOn || G.freeCaps > 0, mage = G.char === 'c'; let want;
  if (G.capsOn) want = !IN.shift;   // the CAPS LORD's rule: stuck CAPITAL, no spelling, ⇧ makes you small
  else if (!mage) want = IN.shift || G.linger > 0;
  else {
    if (G.inc && !IN.shift) incCast();
    want = (IN.shift && (IN.fresh || !!G.inc)) || G.linger > 0;
  }
  P.upCd -= rdt;
  if (want && !P.upper && P.upCd <= 0 && (P.meter >= upMin() || free)) goUpper();
  else if (P.upper && (!want || (P.meter <= 0 && !free && !mage))) { goLower(P.meter <= 0 && !free && !mage); G.linger = 0; IN.fresh = false; }
  if (mage && P.upper && !G.capsOn && IN.shift && IN.fresh && !G.inc && incOpen()) IN.fresh = false;
  if (G.linger > 0 && !G.inc) G.linger -= rdt;
  if (P.upper) { if (free) P.meter += 4 * rdt; else if (!mage) P.meter -= ch.drain * rdt; } else P.meter += (G.capsOn ? 7 : 3.2) * rdt;
  P.meter = clamp(P.meter, 0, 100);
  P.up = smooth(P.up, P.upper ? 1 : 0, 16, rdt); P.pop = Math.max(0, P.pop - rdt * 4);
  P.cd -= pdt; P.rollCd -= pdt; P.inv -= rdt; P.flash = Math.max(0, P.flash - rdt * 5); P.swing = Math.max(0, P.swing - rdt * 7);
  let ix = (IN.r ? 1 : 0) - (IN.l ? 1 : 0), iy = (IN.d ? 1 : 0) - (IN.u ? 1 : 0); if (G.inc) ix = iy = 0; const il = Math.hypot(ix, iy); if (il) { ix /= il; iy /= il; }
  if (IN.rollP && P.rollCd <= 0 && !P.dash && !P.bite && !G.inc) {
    P.roll = 0.24; P.rollCd = 0.5; const a = il ? Math.atan2(iy, ix) : P.ang; P.rdx = Math.cos(a); P.rdy = Math.sin(a); P.inv = Math.max(P.inv, 0.27); SFX.roll(); dust(P.x, P.y, 5);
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
  if (P.upper && G.char === 'a' && sp > 3 && chance(rdt * 30)) after(P.x, P.y, sAct('A'), ch.upSize, 0, ch.col, 0.2);
  if (!G.inc && (IN.fireP || (IN.fire && (G.char === 'a' || G.char === 'b') && !P.upper))) attack();
  if (P.upper && G.char === 'b') bCrush();
  if (P.upper && G.char === 'c' && G.capsOn) cInhale(pdt);
  if (P.boom) boomUpdate(pdt);
  playerHazards(pdt);
  if (G.L.boss && G.boss && !G.boss.dead && G.char === 'b' && P.upper) { const b = G.boss; if (Math.abs(P.x - b.x) < b.w / 2 + P.r && Math.abs(P.y - b.y) < b.h / 2 + P.r && b.z < 0.5 && lim('bcrush', 400)) hitEnemy(b, 1, 'crush', 0, 0); }
}
const upMin = () => G.char === 'c' ? bookMin() : 18;   // the Conjurer opens her book only when she can pay for a spell in it
function goUpper() {
  P.upper = true; P.pop = 1; G.ups++; if (!G.tutUp) { G.tutUp = true; store.set('tutUp', true); } startWave(P.x, P.y, 1); SFX.shiftOn(); musMix(true, G.ts, false, false);
  const sc = G.L.P.c.Sh;
  flash(0.3, sc); punch(-0.09); shake(0.28); aberr(9); hitstop(0.045);
  ring(P.x, P.y, 3.4, 0.32, [sc[0], sc[1], sc[2], 1], 0.42); ripple(P.x, P.y, 0.055); sparks(P.x, P.y, 10, mix3(sc, YEL, 0.5), 11);
  for (const e of G.enemies) {
    if (e.dead || e.kind === 'boss') continue;
    const d = dist(P.x, P.y, e.x, e.y); if (d > 2.9 || d < 0.01) continue;
    const nx = (e.x - P.x) / d, ny = (e.y - P.y) / d; e.vx += nx * 10; e.vy += ny * 10;
    if (e.kind !== 'heavy' && e.kind !== 'ghost') stun(e, 0.8);
  }
  for (const b of G.bullets) if (b.own === 'e' && dist(P.x, P.y, b.x, b.y) < 3.2) { b.dead = true; sparks(b.x, b.y, 3); }
  figBurst(P.x, P.y - 2.3, pick(SHOUT[G.char]), 0.21, [0.96, 0.92, 0.78], CH[G.char].col, 0.75);
  if (G.L.flare) flare();
}
function goLower(out) {
  P.upper = false; P.upCd = out ? 0.9 : 0.2; P.pop = 0.6; startWave(P.x, P.y, 0); SFX.shiftOff(); punch(0.04);
  if (G.char === 'c' && P.mouth > 0) cSpit();   // the CAPS LORD's fight only: spit back what the maw swallowed
  if (P.dash) P.dash = null;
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
    WD.s[i] += dt / ((G.char === 'b' && P.upper) ? 0.4 : 0.8);
    if (WD.s[i] >= 1) { crumble(x, y); } else if (lim('crk', 50)) { refreshMap(); if (chance(0.3)) debris(x, y, [',', '.'], 1, G.L.P.c.FB, 1); }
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
  if (c === 'a') { if (!up) aSlash(); else if (IN.fireP) aDash(); }
  else if (c === 'b') { if (!up) bShotgun(); else if (IN.fireP) bPound(); }
  else { if (!up || !G.capsOn) cThrow(); else if (IN.fireP) cBite(); }   // the maw bites only while CAPS LOCK holds her CAPITAL
}
// --- a
function aSlash() {
  if (P.cd > 0) return; P.cd = 0.23; P.swing = 1; P.swingDir *= -1;
  const a = P.ang, R_ = 1.5, ch = CH.a;
  slashFx(P.x, P.y, a, R_, ch.col, P.swingDir); SFX.slash(); kickCam(a, 0.14); P.vx += Math.cos(a) * 2.5; P.vy += Math.sin(a) * 2.5;
  for (const e of G.enemies) {
    if (e.dead) continue; const dx = e.x - P.x, dy = e.y - P.y, d = Math.hypot(dx, dy);
    if (e.kind === 'boss') { if (bossNear(e, P.x + Math.cos(a) * 1.1, P.y + Math.sin(a) * 1.1, 0.9)) hitEnemy(e, 1, 'slash', Math.cos(a), Math.sin(a)); continue; }
    if (d - e.r > R_) continue;
    if (Math.abs(angN(Math.atan2(dy, dx) - a)) > 1.1 && d > 0.6) continue;
    hitEnemy(e, 1, 'slash', dx / (d || 1), dy / (d || 1), { power: 5 });
  }
  for (const b of G.bullets) {
    if (b.own === 'p' || b.dead) continue; const dx = b.x - P.x, dy = b.y - P.y, d = Math.hypot(dx, dy);
    if (d > R_ + 0.4 || Math.abs(angN(Math.atan2(dy, dx) - a)) > 1.25) continue;
    reflect(b, a);
  }
  for (const br of G.barrels) if (br.alive && dist(br.x, br.y, P.x + Math.cos(a), P.y + Math.sin(a)) < 0.9) barrelBoom(br, 0.05);
  const gx = P.x + Math.cos(a) * 0.9, gy = P.y + Math.sin(a) * 0.9; if (tt(gx, gy) === T.GLASS) breakGlass(gx, gy);
}
function reflect(b, a) {
  const sp = Math.max(16, Math.hypot(b.vx, b.vy) * 1.4);
  b.own = 'p'; b.vx = Math.cos(a) * sp; b.vy = Math.sin(a) * sp; b.cause = 'reflect'; b.dmg = 1; b.t = 0; b.life = 1.2;
  sparks(b.x, b.y, 8, YEL); SFX.ping(); burst(b.x, b.y, 'PING!', 0.55, WHT, YEL); hitstop(0.035);
}
function aDash() {
  if (P.cd > 0 || P.dash || P.meter < 6) return;
  P.meter -= 9; P.cd = 0.12;
  const a = P.ang, L = clamp(Math.hypot(IN.wx - P.x, IN.wy - P.y) + 0.8, 2.5, 7);
  P.dash = { t: 0, dur: 0.11, dx: Math.cos(a), dy: Math.sin(a), L, done: 0, hit: new Set() };
  P.inv = Math.max(P.inv, 0.25); SFX.dash(); shake(0.14); kickCam(a, 0.32);
}
function dashUpdate(rdt) {
  const D = P.dash; D.t += rdt; const k = Math.min(1, D.t / D.dur), want = D.L * k, step = want - D.done; D.done = want;
  const x0 = P.x, y0 = P.y; P.vx = D.dx * 30; P.vy = D.dy * 30;
  const hit = moveE(P, D.dx * step, D.dy * step);
  for (const e of G.enemies) {
    if (e.dead || D.hit.has(e)) continue;
    if (e.kind === 'boss') { if (bossNear(e, P.x, P.y, 0.8)) { D.hit.add(e); hitEnemy(e, 2, 'dash', D.dx, D.dy); } continue; }
    if (segDist(e.x, e.y, x0, y0, P.x, P.y) < e.r + 0.55) { D.hit.add(e); if (hitEnemy(e, 2, 'dash', D.dx, D.dy, { power: 9 })) P.meter = Math.min(100, P.meter + 8); }
  }
  for (const b of G.bullets) if (b.own === 'e' && segDist(b.x, b.y, x0, y0, P.x, P.y) < 0.5) { b.dead = true; sparks(b.x, b.y, 4); }
  for (const br of G.barrels) if (br.alive && segDist(br.x, br.y, x0, y0, P.x, P.y) < 0.6) barrelBoom(br, 0.1);
  if (tt(P.x + D.dx * 0.5, P.y + D.dy * 0.5) === T.GLASS) breakGlass(P.x + D.dx * 0.5, P.y + D.dy * 0.5);
  after(P.x, P.y, sAct('A'), CH.a.upSize, 0, CH.a.col, 0.32);
  beam(x0, y0, P.x, P.y, 0.9, [0.98, 0.94, 0.82, 1], [...CH.a.col, 0.85], 0.2, 0.6);
  if (k >= 1 || hit) { P.dash = null; P.vx *= 0.25; P.vy *= 0.25; if (hit) { sparks(P.x, P.y, 8); shake(0.12); } }
}
// --- b
function bShotgun() {
  if (P.cd > 0) return; P.cd = 0.55; const a = P.ang;
  const mx = P.x + Math.cos(a) * 0.6, my = P.y + Math.sin(a) * 0.6;
  for (let i = 0; i < 5; i++) { const s = a + (i - 2) * 0.13 + rnd(-0.05, 0.05), v = rnd(17, 21); bullet({ x: mx, y: my, vx: Math.cos(s) * v, vy: Math.sin(s) * v, own: 'p', life: rnd(0.38, 0.46), r: 0.18, kind: 'pellet', dmg: 1, cause: 'shot', slot: HER.AXE }); }
  P.vx -= Math.cos(a) * 3; P.vy -= Math.sin(a) * 3;
  SFX.hurl(); kickCam(a, 0.28); shake(0.18); noise(P.x, P.y, 8); slashFx(P.x, P.y, a, 1.35, CH.b.col, P.swingDir *= -1, 0.15);
}
function bPound() {
  if (P.cd > 0 || P.meter < 15) return; P.cd = 0.8; P.meter -= 20; const R_ = 3.4;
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
  glassRadius(P.x, P.y, R_); crumbleRadius(P.x, P.y, R_ * 0.8);
  for (const d of G.doors) if (!d.broken && dist(d.hx, d.hy, P.x, P.y) < R_) d.w += rnd(-12, 12);
  ring(P.x, P.y, R_, 0.42, [...CH.b.col, 1], 0.48); ring(P.x, P.y, R_ * 0.6, 0.25, WHT, 0.32);
  burst(P.x, P.y - 0.6, 'KRA-THOOM!', 1.25, YEL, WHT); debris(P.x, P.y, ['.', ',', "'", '`'], 18, G.L.P.c.FB, 8);
  SFX.pound(); shake(0.8); hitstop(0.075); punch(0.14); aberr(12); ripple(P.x, P.y, 0.065); G.inv = Math.max(G.inv, 0.28); noise(P.x, P.y, 16);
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
  if (P.boom) { if (P.boom.out) { P.boom.out = false; P.boom.t = Math.max(P.boom.t, 0.3); SFX.ui(); } return; }
  if (P.cd > 0) return; P.cd = 0.12; const a = P.ang;
  P.boom = { x: P.x + Math.cos(a) * 0.5, y: P.y + Math.sin(a) * 0.5, vx: Math.cos(a) * 18, vy: Math.sin(a) * 18, out: true, t: 0, spin: 0, r: 0.32, hit: new Map() };
  SFX.throw(); kickCam(a, 0.1);
}
function boomUpdate(dt) {
  const b = P.boom; b.t += dt; b.spin += dt * 30; SFX.whirr();
  if (b.out) {
    const k = Math.exp(-dt * 1.8); b.vx *= k; b.vy *= k; const sp = Math.hypot(b.vx, b.vy), n = Math.ceil(sp * dt / 0.18) + 1;
    for (let i = 0; i < n; i++) {
      const ox = b.x, oy = b.y; b.x += b.vx * dt / n; b.y += b.vy * dt / n;
      const t = tt(b.x, b.y);
      if (t === T.GLASS) breakGlass(b.x, b.y);
      else if (solid(b.x, b.y)) { b.x = ox; b.y = oy; b.out = false; sparks(b.x, b.y, 5); SFX.clang(); break; }
    }
    if (b.t > 0.5 || sp < 6) b.out = false;
  } else {
    const dx = P.x - b.x, dy = P.y - b.y, d = Math.hypot(dx, dy) || 1, sp = Math.min(26, 12 + b.t * 12);
    b.vx = smooth(b.vx, dx / d * sp, 9, dt); b.vy = smooth(b.vy, dy / d * sp, 9, dt); b.x += b.vx * dt; b.y += b.vy * dt;
    if (d < 0.75 && P.alive) { P.boom = null; P.meter = Math.min(100, P.meter + 2); SFX.catch(); P.pop = 0.4; return; }
  }
  const vl = Math.hypot(b.vx, b.vy) || 1;
  for (const e of G.enemies) {
    if (e.dead) continue;
    const hitIt = e.kind === 'boss' ? bossNear(e, b.x, b.y, 0.4) : dist(b.x, b.y, e.x, e.y) < b.r + e.r;
    if (!hitIt) continue; const last = b.hit.get(e); if (last !== undefined && b.t - last < 0.3) continue;
    b.hit.set(e, b.t); hitEnemy(e, 1, 'boom', b.vx / vl, b.vy / vl, { power: 7 });
  }
  for (const bl of G.bullets) if (bl.own === 'e' && dist(bl.x, bl.y, b.x, b.y) < 0.45) { bl.dead = true; sparks(bl.x, bl.y, 3); SFX.ping(); }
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
  if (k >= 1 || hit) { P.bite = null; P.vx *= 0.3; P.vy *= 0.3; }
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
  if (!hazard && (P.inv > 0 || P.dash || P.bite)) return;
  if (!hazard && G.char === 'b' && P.upper) return;
  P.alive = false; P.deadT = 0; G.deaths++; G.slowT = 0.7;
  const named = { explode: 'an explosion', pit: 'the abyss', shred: 'molten lava', shock: 'a shockwave', boss: 'the CAPS LORD', shot: G.L.boss ? 'a flying letter' : G.L.blind ? 'a crossbow bolt' : 'an arrow' };
  let who = named[cause];
  if (!who) { let best = null, bd = 4; for (const e of G.enemies) { if (e.dead || e.kind === 'boss') continue; const d = dist(e.x, e.y, P.x, P.y); if (d < bd) { bd = d; best = e; } } const nm = best ? EDEF[best.kind].name : 'a typo'; who = best ? (/^[aeiou]/.test(nm) ? 'an ' : 'a ') + nm : nm; }
  G.killer = who;
  const ch = CH[G.char];
  if (cause !== 'pit') {
    gore(P.x, P.y, rnd(-1, 1), rnd(-1, 1), 26, ch.col, 1.3);
    debris(P.x, P.y, [G.char, G.char.toUpperCase(), '✦', ','], 10, ch.col, 7, { ol: 1 });
  } else { P.fall = 1; SFX.fall(); }
  figBurst(P.x, P.y - 2, pick(['DELETED', 'R.I.P.', 'TYPO']), 0.2, [0.92, 0.34, 0.28], [0.55, 0.12, 0.14], 1.4);
  SFX.death(); flash(0.45, [0.85, 0.18, 0.16]); shake(0.85); hitstop(0.1); aberr(14); ripple(P.x, P.y, 0.07);
  P.upper = false; startWave(P.x, P.y, 0);
}
function playerDraw() {
  const ch = CH[G.char], dk = [0.02, 0.02, 0.02];
  if (!P.alive && !(P.fall > 0)) return;
  const fallS = P.alive ? 1 : P.fall;
  const letter = P.upper ? G.char.toUpperCase() : G.char, slot = sAct(letter);
  const size = lerp(2.15, ch.upSize, P.up) * (1 + P.pop * 0.25) * fallS;
  const bob = Math.abs(Math.sin(P.stepT * 2.2)), sp = Math.hypot(P.vx, P.vy);
  if (P.alive) spr(0, P.x + 0.1, P.y + size * 0.24, size * 0.68, size * 0.34, 0, SLOT.SOFT, dk, 0.72, dk, 0, 0);
  const sx = 1 + bob * 0.06 * Math.min(1, sp / 3), sy = 1 - bob * 0.08 * Math.min(1, sp / 3);
  let rot = clamp(P.vx * 0.032, -0.28, 0.28) + (G.char === 'a' ? P.swing * P.swingDir * 0.45 : 0);
  if (P.roll > 0) rot += (1 - P.roll / 0.24) * TAU * (P.rdx >= 0 ? 1 : -1);
  if (!P.alive) rot += P.deadT * 8;
  const blink = P.inv > 0 && P.roll <= 0 && !P.dash && Math.floor(G.time * 20) % 2 === 0 ? 0.45 : 1;
  // Illuminated manuscript medallion / sunburst mandorla behind the letter!
  if (P.alive) {
    const sc = G.L.P.c.Sh;
    if (P.up > 0.08) {
      const msz = size * (0.95 + P.up * 0.26);
      spr(1, P.x, P.y, msz, msz, G.time * 1.15, HER.CREST_HI, mix3(ch.trim, sc, 0.45), P.up * 0.78 * blink, dk, P.up * 0.9 * blink, 0.75 * P.up);
    }
    const csz = size * lerp(0.78, 0.66, P.up);
    spr(1, P.x, P.y + 0.02, csz * sx, csz * sy, rot * 0.4, HER.CREST_LO, mix3(ch.col, [0.12, 0.14, 0.12], 0.56), 0.94 * blink, dk, 0.98 * blink, 0.24);
  }
  if (P.upper && P.alive) { // orbiting Elder Futhark runes
    const sc = G.L.P.c.Sh, n = 8, R_ = 1.05 + P.up * 0.55;
    for (let i = 0; i < n; i++) { const an = G.time * 2.2 + i / n * TAU; spr(1, P.x + Math.cos(an) * R_, P.y + Math.sin(an) * R_ * 0.85, 0.56, 0.56, 0, sRune(i * 3 + Math.floor(G.time * 2)), mix3(sc, [0.95, 0.9, 0.72], 0.35), 0.9, dk, 0.8, 0.95); }
  }
  // The Illuminated Drop-Cap Hero Letter (Blankenburg blackletter!)
  gspr(1, slot, P.x, P.y, size, rot, mix3(ch.col, [0.98, 0.94, 0.82], P.up * 0.18), blink, dk, blink, 0.55 + P.up * 0.65, P.flash, sx, sy);
  if (!P.alive) return;
  const a = P.ang, wr = 0.72 + P.up * 0.48, wx = P.x + Math.cos(a) * wr, wy = P.y + Math.sin(a) * wr;
  if (G.char === 'a' && !P.upper) spr(1, wx, wy, 1.05, 1.05, a + PI / 2 + P.swing * P.swingDir * 1.25, HER.DAGGER, [0.84, 0.88, 0.84], 1, dk, 1, 0.4);
  else if (G.char === 'b' && !P.upper && P.cd < 0.25) spr(1, wx, wy, 1.15, 1.15, a + PI / 2, HER.AXE, [0.88, 0.78, 0.6], 1, dk, 1, 0.3);
  else if (G.char === 'c' && !(P.upper && G.capsOn) && !P.boom) spr(1, wx, wy, 1.08, 1.08, a, HER.MOON, ch.col, 1, dk, 1, 0.75);
  else if (G.char === 'c' && P.upper && G.capsOn) { spr(1, P.x + Math.cos(a) * 1.18, P.y + Math.sin(a) * 1.18, 1.25, 1.25, a, HER.MAW, ch.col, 0.95, dk, 0.95, 0.9); if (P.mouth > 0) text(2, '' + P.mouth, P.x, P.y - 1.65, 0.64, 0, 'act', YEL, 1, dk, 1, { glow: 0.55 }); }
  if (P.boom) { const b = P.boom; spr(1, b.x, b.y, 1.25, 1.25, b.spin, HER.MOON, ch.col, 1, dk, 1, 1.0); after(b.x, b.y, HER.MOON, 1.12, b.spin - 0.6, ch.col, 0.14); }
}
