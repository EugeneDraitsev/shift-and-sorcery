// ===== enemies (the symbol mob), bullets, doors, barrels, explosions, boss =====
const EDEF = {
  thug: { g: 'g', name: 'goblin', col: hex('#7eb86c'), r: 0.36, spd: 4.7, hp: 1, size: 2.35, score: 100 },
  gunner: { g: 's', name: 'skeleton archer', col: hex('#dcd1b4'), r: 0.37, spd: 3.3, hp: 1, size: 2.35, score: 150 },
  watch: { g: 'h', name: 'hobgoblin', col: hex('#d86c34'), r: 0.37, spd: 3.0, hp: 1, size: 2.45, score: 150 },
  split: { g: 'J', name: 'jelly', col: hex('#9bc264'), r: 0.38, spd: 4.1, hp: 1, size: 2.5, score: 150 },
  roller: { g: 'j', name: 'jellyling', col: hex('#c4d88c'), r: 0.27, spd: 8, hp: 1, size: 1.95, score: 60 },
  shield: { g: 'K', name: 'knight', col: hex('#90a4cc'), r: 0.42, spd: 3.0, hp: 1, size: 2.65, score: 200 },
  bomber: { g: 'i', name: 'fire imp', col: hex('#e26030'), r: 0.35, spd: 6.2, hp: 1, size: 2.45, score: 150 },
  dasher: { g: 'd', name: 'dire wolf', col: hex('#c49d72'), r: 0.37, spd: 2.4, hp: 1, size: 2.55, score: 200 },
  heavy: { g: 'O', name: 'ogre', col: hex('#b48a5a'), r: 0.52, spd: 2.9, hp: 3, size: 3.2, score: 400 },
  ghost: { g: 'W', name: 'wraith', col: hex('#a694d8'), r: 0.4, spd: 2.5, hp: 1, size: 2.8, score: 250 },
  boss: { g: 'L', name: 'the CAPS LORD', col: hex('#e8dec4'), r: 1.5, spd: 0, hp: 40, size: 1, score: 5000 }
};
const LANTERN = { r: 9.5, a: 0.6 };   // a hobgoblin sees exactly what its lantern lights
const NOSPLIT = new Set(['shred', 'squish', 'pit', 'explode', 'crush', 'chomp', 'pound', 'dash']);
const PIERCE = new Set(['dash', 'crush', 'pound', 'spit', 'explode', 'shred', 'squish', 'pit', 'chomp', 'bite', 'teamkill', 'fire', 'ice', 'zap', 'arcane', 'stone', 'shatter']);
const AI = {};

function spawnEnemy(k, x, y) {
  const d = EDEF[k];
  const e = { kind: k, x, y, vx: 0, vy: 0, r: d.r, hp: d.hp, spd: d.spd, g: d.g, size: d.size, ang: rnd(-PI, PI), state: 'idle', t: 0, cd: rnd(0.2, 0.8), wind: 0, stun: 0, dead: false, flash: 0, seeP: false, lastSeen: 99, lkx: x, lky: y, react: 0.3, aim: 0, burst: 0, bt: 0, susp: 0, fuse: 0, arm: 0, dashT: 0, dashA: 0, aimT: 0, recover: 0, vis: false, pat: chance(0.5) ? 'walk' : 'idle', pdir: pick([0, PI / 2, PI, -PI / 2]), patT: rnd(2, 5), lookT: rnd(1, 3), tang: 0, bob: rnd(0, TAU), fall: 0, deadT: 0, rotD: 0, pool: false, gone: false, stagger: 0, spin: 0, id: G.eid++ };
  e.tang = e.ang;
  if (k === 'watch') e.pat = 'walk';
  if (k === 'dasher' || k === 'heavy') e.pat = 'idle';
  if (k === 'roller') { e.state = 'chase'; e.life = 9; e.bounce = 0.6; }
  G.enemies.push(e); return e;
}
// is a foe inside the picture? (shooters and wolves only start aiming at you when it is)
function onScreen(e, m = 0) { const c = G.cam, z = c.zoom || 60, hw = R.W / 2 / z - m, hh = R.H / 2 / z - m; return Math.abs(e.x - c.x) < hw && Math.abs(e.y - c.y) < hh; }
function setState(e, s) { e.state = s; e.t = 0; e.wind = 0; e.aim = 0; }
function alertE(e, called) {
  if (e.dead || e.state === 'alert' || e.state === 'chase' || e.state === 'stun') return;
  setState(e, 'alert'); e.called = !!called; e.react = rnd(0.24, 0.42) * (e.kind === 'gunner' || e.kind === 'watch' ? 1.35 : 1) * (e.kind === 'bomber' ? 0.5 : 1);
  bubble(e, called ? '?' : '!', called ? YEL : RED4, 0.8); SFX.alert(); if (e.kind === 'bomber') e.fuse = 3.4;
  if (e.kind === 'watch' && !called) { burst(e.x, e.y - 1.2, 'THERE!', 0.6, RED4, WHT); SFX.alert(); }
  if (e.kind === 'watch') for (const o of G.enemies) if (o !== e && o.kind === 'watch' && !o.dead && (o.state === 'idle' || o.state === 'search') && dist(o.x, o.y, e.x, e.y) < 11 && !called) { o.lkx = P.x; o.lky = P.y; later(rnd(0.25, 0.6), () => alertE(o, true)); }   // the spotter calls the watch (the called do not call on)
}
function stun(e, t, ice = false) {
  if (e.dead || e.kind === 'boss' || e.kind === 'ghost' || (e.kind === 'roller' && !ice)) return;
  e.state = 'stun'; e.stun = Math.max(e.stun, t); e.wind = 0; e.aim = 0; e.burst = 0; e.dashT = 0; e.aimT = 0; e.ice = ice || (e.ice && e.stun > 0);
}
function canSee(e) {
  if (!P.alive) return false;
  const dx = P.x - e.x, dy = P.y - e.y, d = Math.hypot(dx, dy);
  const range = e.kind === 'watch' ? LANTERN.r : (G.L.blind ? 9 : 12.5); if (d > range) return false;
  const close = d < 2.2;
  if (!close && Math.abs(angN(Math.atan2(dy, dx) - e.ang)) > (e.kind === 'watch' ? LANTERN.a : 1.2)) return false;
  if (G.L.blind && !close && e.kind !== 'watch' && P.lit < 0.4) return false;
  return los(e.x, e.y, P.x, P.y);
}
function sense(e, dt) {
  if (e.state === 'stun' || e.dead) return;
  e.seeP = canSee(e);
  if (e.kind === 'watch' && (e.state === 'idle' || e.state === 'search')) {
    const d = dist(e.x, e.y, P.x, P.y);
    if (e.seeP) { e.susp += dt * (1.8 + 5 / Math.max(1, d)); e.tang = Math.atan2(P.y - e.y, P.x - e.x); e.vx *= 0.9; e.vy *= 0.9; e.ang = angTo(e.ang, e.tang, dt * 2.5); }
    else e.susp = Math.max(0, e.susp - dt * 0.3);
    if (e.susp > 1) alertE(e); else if (e.susp > 0.25 && !e.qs) { e.qs = true; bubble(e, '?', YEL, 0.9); SFX.susp(); }
    if (e.susp < 0.05) e.qs = false;
  } else if (e.seeP && (e.state === 'idle' || e.state === 'search')) alertE(e);
  if (e.seeP) { e.lastSeen = 0; e.lkx = P.x; e.lky = P.y; } else e.lastSeen += dt;
  if (e.state === 'chase' && e.lastSeen > 5 && !G.L.boss) setState(e, 'search');
}
function noise(x, y, r) {
  for (const e of G.enemies) {
    if (e.dead || e.kind === 'boss' || e.kind === 'ghost' || e.kind === 'roller') continue;
    if (e.state !== 'idle' && e.state !== 'search') continue;
    const d = dist(x, y, e.x, e.y); if (d > r) continue;
    e.lkx = x; e.lky = y;
    if (d < r * 0.4 && los(e.x, e.y, x, y)) alertE(e); else { setState(e, 'search'); e.tang = Math.atan2(y - e.y, x - e.x); if (!e.qs) { bubble(e, '?', YEL, 0.7); e.qs = true; } }
  }
}
function clearLine(x0, y0, x1, y1) { const dx = x1 - x0, dy = y1 - y0, n = Math.ceil(Math.hypot(dx, dy) * 3); for (let i = 1; i < n; i++) { const t = i / n; if (!walkAI(x0 + dx * t, y0 + dy * t)) return false; } return true; }
function chase(e, sp, dt) {
  const dx = P.x - e.x, dy = P.y - e.y, d = Math.hypot(dx, dy) || 1;
  let mx = dx / d, my = dy / d;
  if (!(e.seeP && d < 12 && clearLine(e.x, e.y, P.x, P.y))) { const f = flowDir(e); if (f) { mx = f[0]; my = f[1]; } }
  e.vx = smooth(e.vx, mx * sp, 8, dt); e.vy = smooth(e.vy, my * sp, 8, dt);
}
function faceP(e, rate, dt) { e.ang = angTo(e.ang, Math.atan2(P.y - e.y, P.x - e.x), rate * dt); }
function faceMove(e, rate, dt) { if (Math.hypot(e.vx, e.vy) > 0.4) e.ang = angTo(e.ang, Math.atan2(e.vy, e.vx), rate * dt); }
function wander(e, dt) {
  if (e.pat === 'walk') {
    const sp = e.kind === 'watch' ? 1.7 : 1.4;
    e.vx = smooth(e.vx, Math.cos(e.pdir) * sp, 6, dt); e.vy = smooth(e.vy, Math.sin(e.pdir) * sp, 6, dt);
    e.ang = angTo(e.ang, e.pdir, dt * 3.5); e.patT -= dt;
    const ax = e.x + Math.cos(e.pdir) * (e.r + 0.5), ay = e.y + Math.sin(e.pdir) * (e.r + 0.5);
    if (!walkAI(ax, ay) || tt(ax, ay) === T.CONV || e.patT <= 0) { e.pdir += pick([PI / 2, -PI / 2, PI]); e.patT = rnd(2, 5); }
  } else {
    const k = Math.exp(-dt * 8); e.vx *= k; e.vy *= k; e.lookT -= dt;
    if (e.lookT <= 0) { e.lookT = rnd(1.2, 3.2); e.tang = e.ang + rnd(-1.8, 1.8); }
    e.ang = angTo(e.ang, e.tang, dt * 2.2);
  }
}
function search(e, dt) {
  const dx = e.lkx - e.x, dy = e.lky - e.y, d = Math.hypot(dx, dy);
  if (d > 0.8 && e.t < 4) { e.vx = smooth(e.vx, dx / d * e.spd * 0.6, 6, dt); e.vy = smooth(e.vy, dy / d * e.spd * 0.6, 6, dt); faceMove(e, 6, dt); }
  else { wander(e, dt); if (e.t > 7) setState(e, 'idle'); }
}
function alertTick(e, dt) { const k = Math.exp(-dt * 8); e.vx *= k; e.vy *= k; faceP(e, 9, dt); if (e.t > e.react * (e.kind === 'watch' && !e.called ? 0.5 : 1)) { setState(e, 'chase'); if (e.kind === 'watch') e.cd = e.called ? 1.2 : 0; } }   // the spotter shoots at once, the called aim first   // a hobgoblin's suspicion was its reaction time
// --- AI per type
AI.thug = AI.split = (e, dt) => {
  sense(e, dt);
  if (e.state === 'idle') return wander(e, dt);
  if (e.state === 'alert') return alertTick(e, dt);
  if (e.state === 'search') return search(e, dt);
  const d = dist(e.x, e.y, P.x, P.y);
  if (e.wind > 0) {
    e.wind -= dt; const k = Math.exp(-dt * 10); e.vx *= k; e.vy *= k;
    if (e.wind <= 0) {
      const a = e.ang; e.vx = Math.cos(a) * 7; e.vy = Math.sin(a) * 7; slashFx(e.x, e.y, a, 1.25, [0.12, 0.1, 0.1], 1, 0.15); SFX.slash();
      if (d < 1.5 && (d < 0.75 || Math.abs(angN(Math.atan2(P.y - e.y, P.x - e.x) - a)) < 1.25)) killPlayer('melee');
      e.cd = 0.75;
    }
    return;
  }
  chase(e, e.spd, dt); faceP(e, 10, dt);
  if (d < 1.25 && e.cd <= 0 && P.alive) { e.wind = 0.28; e.flash = 0.28; }
};
AI.gunner = AI.watch = (e, dt) => {
  sense(e, dt);
  if (e.state === 'idle') return wander(e, dt);
  if (e.state === 'alert') return alertTick(e, dt);
  if (e.state === 'search') return search(e, dt);
  const d = dist(e.x, e.y, P.x, P.y);
  if (e.seeP && P.alive) {
    faceP(e, 7, dt);
    const mv = d > 8 ? 1 : d < 3 ? -1 : 0, dx = (P.x - e.x) / d, dy = (P.y - e.y) / d;
    e.vx = smooth(e.vx, dx * mv * e.spd, 6, dt); e.vy = smooth(e.vy, dy * mv * e.spd, 6, dt);
    if (e.burst > 0) { e.bt -= dt; if (e.bt <= 0) { enemyShoot(e, 0.06, 13); e.burst--; e.bt = 0.11; if (!e.burst) e.cd = rnd(1.0, 1.5) * (e.kind === 'watch' ? 1.3 : 1); } }
    else if (e.cd <= 0 && onScreen(e, 0.6)) { e.aim += dt; if (e.aim > (e.kind === 'watch' ? 0.36 : 0.55)) { e.burst = e.kind === 'watch' ? 2 : 3; e.bt = 0; e.aim = 0; } }   // nobody shoots you from off-screen
  } else { e.aim = Math.max(0, e.aim - dt); chase(e, e.spd * 1.25, dt); faceMove(e, 6, dt); }
};
AI.shield = (e, dt) => {
  sense(e, dt);
  if (e.state === 'idle') return wander(e, dt);
  if (e.state === 'alert') { const k = Math.exp(-dt * 8); e.vx *= k; e.vy *= k; faceP(e, 2.4, dt); if (e.t > e.react) setState(e, 'chase'); return; }
  if (e.state === 'search') return search(e, dt);
  const d = dist(e.x, e.y, P.x, P.y);
  if (e.dashT > 0) { e.dashT -= dt; e.vx = Math.cos(e.ang) * 9; e.vy = Math.sin(e.ang) * 9; if (P.alive && d < e.r + P.r + 0.2) killPlayer('bash'); return; }
  if (e.wind > 0) { e.wind -= dt; const k = Math.exp(-dt * 10); e.vx *= k; e.vy *= k; if (e.wind <= 0) { e.dashT = 0.22; e.cd = 1.2; SFX.dash(); } return; }
  faceP(e, 2.2, dt);
  const facing = Math.abs(angN(Math.atan2(P.y - e.y, P.x - e.x) - e.ang)) < 0.7;
  chase(e, facing ? e.spd : e.spd * 0.4, dt);
  if (d < 1.9 && facing && e.cd <= 0 && P.alive) { e.wind = 0.45; e.flash = 0.45; }
};
AI.bomber = (e, dt) => {
  sense(e, dt);
  if (e.arm > 0) { e.arm -= dt; const k = Math.exp(-dt * 6); e.vx *= k; e.vy *= k; if (lim('bp' + e.id, 85)) SFX.beep(); if (e.arm <= 0) killEnemy(e, 'self'); return; }
  if (e.state === 'idle') return wander(e, dt);
  if (e.state === 'alert') return alertTick(e, dt);
  if (e.state === 'search') return search(e, dt);
  chase(e, e.spd, dt); faceMove(e, 10, dt); e.fuse -= dt;
  if ((dist(e.x, e.y, P.x, P.y) < 1.6 && P.alive) || e.fuse <= 0) { e.arm = 0.5; bubble(e, '!!', RED4, 0.6); tele(e.x, e.y, 2.5, 0.5, [1, 0.45, 0.1, 1]); }
};
AI.dasher = (e, dt) => {
  sense(e, dt);
  if (e.dashT > 0) {
    e.dashT -= dt; e.vx = Math.cos(e.dashA) * 26; e.vy = Math.sin(e.dashA) * 26; e.ang = e.dashA;
    if (P.alive && dist(e.x, e.y, P.x, P.y) < e.r + P.r + 0.15) killPlayer('dash');
    for (const o of G.enemies) if (o !== e && !o.dead && o.kind !== 'boss' && o.kind !== 'ghost' && dist(e.x, e.y, o.x, o.y) < e.r + o.r) hitEnemy(o, 9, 'teamkill', Math.cos(e.dashA), Math.sin(e.dashA), { power: 10 });
    if (chance(0.7)) after(e.x, e.y, sAct('>'), e.size, e.ang, [0.1, 0.1, 0.1], 0.18);
    if (e.dashT <= 0) e.recover = 0.9;
    return;
  }
  if (e.recover > 0) { e.recover -= dt; const k = Math.exp(-dt * 8); e.vx *= k; e.vy *= k; e.ang += dt * 9; return; }
  if (e.state === 'idle') return wander(e, dt);
  if (e.state === 'alert') return alertTick(e, dt);
  if (e.state === 'search') return search(e, dt);
  const d = dist(e.x, e.y, P.x, P.y);
  if (e.aimT > 0) {
    e.aimT -= dt; const k = Math.exp(-dt * 10); e.vx *= k; e.vy *= k;
    if (e.aimT > 0.24) e.dashA = angTo(e.dashA, Math.atan2(P.y - e.y, P.x - e.x), dt * 4);
    e.ang = e.dashA;
    if (e.aimT <= 0) { e.dashT = Math.min(0.42, rayLen(e.x, e.y, e.dashA, 12) / 26 + 0.03); SFX.dash(); }
  } else if (e.seeP && e.cd <= 0 && d < 11 && P.alive && onScreen(e, 0.6)) { e.aimT = 0.72; e.dashA = Math.atan2(P.y - e.y, P.x - e.x); e.cd = 1.7; SFX.alert(); }
  else { chase(e, e.spd, dt); faceP(e, 6, dt); }
};
AI.heavy = (e, dt) => {
  sense(e, dt);
  if (e.stagger > 0) { e.stagger -= dt; const k = Math.exp(-dt * 4); e.vx *= k; e.vy *= k; return; }
  if (e.state === 'idle') return wander(e, dt);
  if (e.state === 'alert') return alertTick(e, dt);
  if (e.state === 'search') return search(e, dt);
  const d = dist(e.x, e.y, P.x, P.y);
  if (e.wind > 0) {
    e.wind -= dt; const k = Math.exp(-dt * 10); e.vx *= k; e.vy *= k;
    if (e.wind <= 0) {
      ring(e.x, e.y, 2.0, 0.3, [0.15, 0.15, 0.15, 1], 0.35); SFX.pound(); shake(0.35); crumbleRadius(e.x, e.y, 1.7); debris(e.x, e.y, ['.', ','], 8, G.L.P.c.FB, 5);
      burst(e.x, e.y - 0.5, 'WHUMP!', 0.8, WHT, WHT, { tc: [0.1, 0.1, 0.1] });
      if (P.alive && d < 2.0) killPlayer('slam'); e.cd = 1.4;
    }
    return;
  }
  chase(e, e.spd, dt); faceP(e, 4, dt);
  if (d < 1.75 && e.cd <= 0 && P.alive) { e.wind = 0.6; tele(e.x, e.y, 2.0, 0.6); }
};
AI.ghost = (e, dt) => {
  e.vis = tileSh(e.x, e.y) === 1 || !!(G.reveal && G.time < G.reveal.t && dist(e.x, e.y, G.reveal.x, G.reveal.y) < QUAKE_R * 2) || (G.char === 'b' && P.alive && dist(e.x, e.y, P.x, P.y) < 2.8);   // the Barbarian feels a wraith at arm's length   // CAPITAL shows them; so does a quake, for a breath
  if (e.vis) e.seenT = G.time;
  const d = dist(e.x, e.y, P.x, P.y);
  if (P.alive && d < (e.vis ? 14 : 9)) {
    const sp = e.spd * (e.vis ? 1.15 : 0.72), dx = (P.x - e.x) / (d || 1), dy = (P.y - e.y) / (d || 1);
    e.vx = smooth(e.vx, dx * sp + Math.sin(G.time * 2 + e.id) * 0.9, 3, dt); e.vy = smooth(e.vy, dy * sp + Math.cos(G.time * 1.7 + e.id) * 0.9, 3, dt);
  } else { e.vx = smooth(e.vx, Math.sin(G.time * 0.7 + e.id) * 1.2, 1, dt); e.vy = smooth(e.vy, Math.cos(G.time * 0.6 + e.id * 3) * 1.2, 1, dt); }
  e.x = clamp(e.x + e.vx * dt, 1, WD.w - 1); e.y = clamp(e.y + e.vy * dt, 1, WD.h - 1); e.ang = Math.atan2(e.vy, e.vx);
  if (P.alive && d < e.r + P.r) killPlayer('ghost');
  if (!e.vis && d < 9 && P.alive && lim('wh' + e.id, 1400 + d * 200)) SFX.ghost(clamp(1 - d / 9, 0.15, 1));   // a whisper that gets louder as it nears
};
AI.roller = (e, dt) => {
  if (e.state === 'stun') return;
  e.life -= dt; if (e.life <= 0) { killEnemy(e, 'pop'); return; }
  if (!P.alive) return;
  const dx = P.x - e.x, dy = P.y - e.y, d = Math.hypot(dx, dy) || 1;
  e.vx += dx / d * 16 * dt; e.vy += dy / d * 16 * dt; const sp = Math.hypot(e.vx, e.vy); if (sp > 8.5) { e.vx *= 8.5 / sp; e.vy *= 8.5 / sp; }
  e.spin += sp * dt * 3;
  if (d < e.r + P.r) killPlayer('roller');
};
AI.boss = () => { };

function enemiesUpdate(dt) {
  for (const e of G.enemies) enemyUpdate(e, dt);
  const live = G.enemies.filter(e => !e.dead && e.kind !== 'ghost' && e.kind !== 'boss');
  for (let i = 0; i < live.length; i++) for (let j = i + 1; j < live.length; j++) {
    const a = live[i], b = live[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy), m = a.r + b.r;
    if (d < m && d > 0.001) { const p = (m - d) * 0.5, nx = dx / d, ny = dy / d; a.x -= nx * p; a.y -= ny * p; b.x += nx * p; b.y += ny * p; }
  }
  if (G.enemies.some(e => e.gone)) G.enemies = G.enemies.filter(e => !e.gone);
}
function enemyUpdate(e, dt) {
  if (e.kind === 'boss') return bossUpdate(e, dt);
  if (e.dead) return corpseUpdate(e, dt);
  e.t += dt; e.cd -= dt; e.flash = Math.max(0, e.flash - dt * 3); e.bob += dt * 6;
  const t = tt(e.x, e.y);
  if (e.kind !== 'ghost') {
    if (t === T.PIT && e.dashT <= 0) { killEnemy(e, 'pit'); return; }
    if (t === T.SHRED) { killEnemy(e, 'shred'); return; }
    if ((t === T.PLO || t === T.PUP) && solid(e.x, e.y)) { killEnemy(e, 'squish'); return; }
    if (t === T.CRACK && e.kind === 'heavy' && (e.state === 'chase' || e.state === 'search') && crumble(e.x, e.y)) burst(e.x, e.y - 0.4, 'KRRK!', 0.6, WHT, WHT, { tc: [0.1, 0.1, 0.1] });
  }
  if (burning(e.x, e.y) && e.kind !== 'ghost') { e.burnT = (e.burnT || 0) + dt; if (chance(dt * 12)) flames(e.x, e.y - 0.2, 1, 0.3); if (e.burnT > (e.kind === 'heavy' ? 1.2 : 0.35)) { e.burnT = 0; hitEnemy(e, 1, 'fire', 0, 0); if (e.dead) return; } }
  if (e.state === 'stun') {
    e.stun -= dt; const k = Math.exp(-dt * 5); e.vx *= k; e.vy *= k;
    if (e.stun <= 0) { e.stun = 0; if (e.ice) { e.ice = false; debris(e.x, e.y, ['*', '+', '.'], 6, [0.6, 0.9, 1], 3); SFX.ice(); } setState(e, P.alive ? 'chase' : 'idle'); e.lastSeen = 0; if (e.kind === 'roller') e.state = 'chase'; }
  } else AI[e.kind](e, dt);
  if (e.dead || e.kind === 'ghost') return;
  let ex = 0, ey = 0; if (tt(e.x, e.y) === T.CONV) { const d = convDir(e.x, e.y), cs = convSpeed(); ex = d[0] * cs; ey = d[1] * cs; }
  const hit = moveE(e, (e.vx + ex) * dt, (e.vy + ey) * dt);
  if (hit && e.kind === 'dasher' && e.dashT > 0) { e.dashT = 0; e.recover = 1.1; sparks(e.x, e.y, 6); SFX.thud(); burst(e.x, e.y, 'THUD!', 0.55, WHT, WHT, { tc: [0.1, 0.1, 0.1] }); }
  if (hit && e.kind === 'shield' && e.dashT > 0) e.dashT = 0;
  for (const br of G.barrels) if (br.alive) { const d = dist(e.x, e.y, br.x, br.y), m = e.r + br.r; if (d < m && d > 0.001) { e.x += (e.x - br.x) / d * (m - d); e.y += (e.y - br.y) / d * (m - d); } }
}
function corpseUpdate(e, dt) {
  e.deadT += dt;
  if (e.gone) return;
  if (e.fall > 0) { e.fall -= dt * 1.1; if (e.fall <= 0) e.gone = true; return; }
  const k = Math.exp(-dt * 4); e.vx *= k; e.vy *= k;
  let ex = 0, ey = 0; if (tt(e.x, e.y) === T.CONV) { const d = convDir(e.x, e.y), cs = convSpeed(); ex = d[0] * cs; ey = d[1] * cs; }
  if (Math.abs(e.vx) + Math.abs(e.vy) + Math.abs(ex) + Math.abs(ey) > 0.05) { const r0 = e.r; e.r = 0.26; moveE(e, (e.vx + ex) * dt, (e.vy + ey) * dt); e.r = r0; }
  const t = tt(e.x, e.y);
  if (t === T.PIT) { e.fall = 1; return; }
  if (t === T.SHRED) { gore(e.x, e.y, 0, 0, 18, blood(), 1.2); SFX.shred(); burst(e.x, e.y, pick(WORDS.shred), 0.8, RED4, YEL); e.gone = true; G.score += 50; popup(e.x, e.y, '+50'); return; }
  if ((t === T.PLO || t === T.PUP) && solid(e.x, e.y)) { stamp(e.x, e.y, 0.5, blood(), 0.6); e.gone = true; return; }
  if (e.pool && e.deadT < 1.6 && lim('pool' + e.id, 100)) stamp(e.x, e.y, 0.22 + e.deadT * 0.3, blood(), 0.22);
}
function addKill(e, cause) {
  G.kills++; if (G.comboT <= 0) { G.chainBase = G.comboFloor || 0; G.resumeT = G.chainBase ? G.time : -9; if (G.chainBase) G.goldT = G.time + 0.45; } G.combo = G.comboT > 0 ? G.combo + 1 : (G.comboFloor || 0) + 1; G.comboFloor = 0; G.comboT = (G.L.comboWin || 2.8) * ((G.L.comboWinK || {})[G.char] || 1); G.maxCombo = Math.max(G.maxCombo, G.combo);   // wide chapters (VIII's chasms, IX's hidden wraiths) give the chain longer to breathe
  if (cause === 'shred') { P.meter = 100; burst(P.x, P.y - 1.6, 'MANA FULL', 0.85, [1, 0.6, 0.2, 1], WHT, { life: 1.1 }); }   // feed the grinder, it feeds you
  let bonus = { door: 200, shred: 250, squish: 250, pit: 250, explode: 150, reflect: 300, crush: 100, dash: 100, chomp: 150, spit: 100, teamkill: 300, pound: 100, fire: 80, shatter: 200, zap: 80, arcane: 100, stone: 250, slash: 20 }[cause] || 0;
  if (cause === 'dash') { const k = G.strike && G.strike.kind === 'blink' ? (G.strike.kills = (G.strike.kills || 0) + 1) : 1; bonus = k === 1 ? 0 : 150; if (k >= 2) { const S = G.strike, D_ = P.dash, LX = D_ ? P.x + D_.dx * (D_.L - D_.done) : P.x, LY = D_ ? P.y + D_.dy * (D_.L - D_.done) : P.y, vert = D_ && Math.abs(D_.dy) > 0.5, nm = k === 2 ? 6 : k === 3 ? 6 : 4, fw0 = (nm * 6 - 1) * (k <= 3 ? (k === 2 ? 0.18 : 0.22) : 0.26) * 0.4, fx = S.fig ? S.fig.x : vert ? LX + (LX < G.cam.x ? 1 : -1) * (fw0 + 1.2) : LX, fy = S.fig ? S.fig.y : vert ? LY : LY - 2.8; if (S.fig) S.fig.life = S.fig.t; figBurst(fx, fy, k === 2 ? 'DOUBLE' : k === 3 ? 'TRIPLE' : k === 4 ? 'QUAD' : k === 5 ? 'PENTA' : '×' + k, k === 2 ? 0.18 : k <= 3 ? 0.22 : 0.26, [1, 0.88, 0.4], [1, 0.45, 0.1], 0.9); S.fig = G.fxs[G.fxs.length - 1]; delete S.fig.lcx; S.fig.pinWait = 1; const mw = (S.fig.txt.length * 6 - 1) * S.fig.cell * 0.4, mh = S.fig.cell * 3.6 + 0.35; for (const f of G.fxs) if ((f.k === 'burst' || f.k === 'pop') && Math.abs(f.x - S.fig.x) < mw + (f.hw || 0.5) && Math.abs(f.y - S.fig.y) < S.fig.cell * 2 + (f.hh || 0.3) + 0.3) { if (f.k === 'burst') f.life = Math.min(f.life, f.t + 0.12); else { f.y = S.fig.y + S.fig.cell * 2 + f.hh + 0.3; f.nd = 1; } } } }   // each bigger word replaces the last, in place   // a blink pays per strike: one kill barely, every further foe on the line handsomely
  let sqDefer = 0; if (cause === 'squish') { if (IN.shift && G.time - IN.shAt < 0.2 - 1e-6) { sqDefer = bonus; bonus = 0; } else if (!IN.shift && (IN.relAt || 0) - IN.shAt < 0.2 - 1e-6) bonus = 0; }   // a ward pays its squish bonus to a held ⇧ (≥ 0.2 s), as the quake and ZAP do
  if ((cause === 'zap' || cause === 'pound') && G.strike && G.strike.tap) bonus = cause === 'zap' ? 40 : 0;   // a tapped ZAP or a tapped quake pays little: the written spell, the held quake pay
  const pts = Math.round((EDEF[e.kind].score + bonus) * (1 + (G.combo - 1) * 0.5));
  if (sqDefer) G.sqPend.push({ x: e.x, y: e.y, v: Math.round(sqDefer * (1 + (G.combo - 1) * 0.5)) });
  G.score += pts; { const sid = G.strike && G.time - G.strike.t < 0.9 ? G.strike.id : -1, m = G.fxs.find(f => f.k === 'pop' && f.sum && ((sid >= 0 && f.sid === sid && f.t < 0.7) || (f.t < 0.15 && dist(f.x, f.y, e.x, e.y) < 7))); if (m) { m.sum += pts; m.n++; m.txt = '+' + m.sum + ' ×' + m.n; m.t = Math.min(m.t, 0.05); m.life = Math.max(m.life, m.t + 0.9); m.mt = G.time; if (G.strike && G.strike.id === m.sid && (G.strike.kind === 'blink' || G.strike.kind === 'pound')) { if (G.strike.kind === 'blink') { const a = P.ang + PI / 2, sd = Math.sin(a) > 0 ? -1 : 1; m.x = P.x + Math.cos(a) * 1.9 * sd; m.y = offHero(m.x, P.y + Math.sin(a) * 1.9 * sd - 0.5, m.hw || 1, 0.3); } else { [m.x, m.y] = quakeAt(); } m.y = unstack(m.x, m.y, m.hw || 1, m); m.x += UNX; } } else { const atHero = G.strike && G.strike.kind === 'pound' && sid === G.strike.id; const qa = atHero ? quakeAt() : null; popup(atHero ? qa[0] : e.x, atHero ? qa[1] : e.y - 0.7, '+' + pts); const f = G.fxs[G.fxs.length - 1]; f.sum = pts; f.n = 1; f.sid = sid; } }   // one popup per strike
  const spell = cause === 'fire' || cause === 'zap' || cause === 'arcane' || cause === 'stone' || cause === 'shatter' || cause === 'ice';
  P.meter = Math.min(100, P.meter + (cause === 'zap' ? (() => { const r = Math.max(0, Math.min(5 + Math.min(3, G.combo), (G.strike && G.strike.tap ? 6 : 10) - (G.zapRef || 0))); G.zapRef = (G.zapRef || 0) + r; return r; })() : spell ? (() => { const r = Math.max(0, Math.min(10 + Math.min(8, G.combo * 2), 14 - (G.zapRef || 0))); G.zapRef = (G.zapRef || 0) + r; return r; })() : cause === 'crush' ? 6 : cause === 'dash' ? (() => { const k = (G.strike && G.strike.kills) || 1, r = Math.max(0, Math.min(k === 1 ? 12 : 9, 24 - (G.zapRef || 0))); G.zapRef = (G.zapRef || 0) + r; return r; })() : cause === 'pound' && G.strike && G.strike.tap ? (() => { const r = Math.max(0, Math.min(12 + Math.min(10, G.combo * 2), 12 - (G.zapRef || 0))); G.zapRef = (G.zapRef || 0) + r; return r; })() : 12 + Math.min(10, G.combo * 2)));   // steel refills the mana best; trampling and words less
  if (G.combo >= 2) SFX.combo(G.combo);
}
function killEnemy(e, cause, dx = 0, dy = 0, power = 6) {
  if (e.dead) return;
  e.dead = true; e.state = 'dead'; e.deadT = 0; e.rotD = (chance(0.5) ? 1 : -1) * PI / 2 + rnd(-0.6, 0.6); e.vx = dx * power; e.vy = dy * power; e.pool = true; e.flash = 0.25;
  const B = blood();
  if (cause !== 'self' && cause !== 'pop') addKill(e, cause);
  if (cause === 'shatter') { debris(e.x, e.y, ['*', '+', '#', '.', '/'], 14, [0.65, 0.92, 1], 7, { glow: 0.6 }); stamp(e.x, e.y, 0.6, [0.4, 0.75, 1], 0.6); SFX.ice(); e.gone = true; }
  else if (cause === 'fire') { flames(e.x, e.y, 10, 0.4); stamp(e.x, e.y, 0.5, [0.05, 0.04, 0.04], 0.7); }
  else if (cause === 'zap') sparks(e.x, e.y, 10, [0.7, 0.85, 1], 10);
  if (cause === 'pit') { e.fall = 1; e.pool = false; burst(e.x, e.y - 0.6, 'AAAaaa...', 0.55, WHT, WHT, { star: false, tc: WHT }); SFX.fall(); }
  else if (cause === 'shred') { gore(e.x, e.y, 0, 0, 26, B, 1.3); e.gone = true; SFX.shred(); }
  else if (cause === 'chomp') { e.gone = true; SFX.chomp(); debris(e.x, e.y, [e.g, '.', ','], 4, G.L.P.c.Ink, 4); }
  else if (cause === 'squish') { gore(e.x, e.y, 0, 0, 12, B, 0.8); e.squish = true; e.vx = e.vy = 0; SFX.squish(); }
  else if (cause !== 'pop' && cause !== 'shatter') { gore(e.x, e.y, dx, dy, e.kind === 'heavy' ? 22 : 14, e.kind === 'split' || e.kind === 'roller' ? hex('#7acc30') : e.kind === 'gunner' ? hex('#d8d0b8') : B, 1); debris(e.x, e.y, ['.', "'", ',', '`', e.g], 4, EDEF[e.kind].col, 5); }
  if (e.kind === 'ghost') { e.gone = true; for (let i = 0; i < 18; i++) { const a = rnd(0, TAU), s = rnd(1, 6); part({ x: e.x, y: e.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, sz: rnd(0.3, 0.6), slot: sMono(pick(['~', '≈', '-', '·'])), c: hex('#b388ff'), life: rnd(0.5, 1.2), k: 'ink', drag: 2, glow: 1 }); } }
  if (e.kind === 'roller') { e.gone = true; debris(e.x, e.y, ['o', '.', '°'], 5, G.L.P.c.Ink, 4); }
  if (e.kind === 'bomber' && cause !== 'pit' && cause !== 'shred') { e.gone = true; const x = e.x, y = e.y, dl = cause === 'explode' ? 0.12 : cause === 'self' ? 0.04 : 0.42, br = cause === 'self' || cause === 'explode' ? 2.5 : 1.9; if (dl > 0.3) tele(x, y, br, dl, [1, 0.45, 0.1, 1]); const yours = cause !== 'self' && cause !== 'explode'; later(dl, () => { G.blastBy = 'a fire imp'; explode(x, y, br, yours); G.blastBy = ''; }); }   // struck down, an imp still bursts a beat later (its ring drawn): it takes its friends with it, not you
  if (e.kind === 'split' && !NOSPLIT.has(cause)) {
    for (const s of [-1, 1]) { G.total++; const r = spawnEnemy('roller', e.x, e.y), a = Math.atan2(dy, dx) + s * PI / 2 + rnd(-0.3, 0.3); r.vx = Math.cos(a) * 7; r.vy = Math.sin(a) * 7; }
    burst(e.x, e.y - 0.4, 'SPLIT!', 0.65, WHT, WHT, { tc: [0.1, 0.1, 0.1] }); e.gone = true;
  }
  SFX.hit(); if (cause !== 'chomp' && cause !== 'pop') SFX.gore();
  G.multi = G.time - (G.multiT || -9) < 0.12 ? (G.multi || 0) + 1 : 0; G.multiT = G.time;
  hitstop(Math.min(0.16, (cause === 'dash' ? 0.09 : cause === 'pound' ? 0.08 : 0.055) + G.multi * 0.03 + (G.combo >= 5 ? 0.02 : 0))); shake(0.26); punch(0.04); aberr(5); if (G.time - (G.castAt || -9) > 0.3) buzz(14);
  if (cause !== 'pop') { impact(e.x, e.y, sSerif(e.g), e.size, EDEF[e.kind].col); speedLines(e.x, e.y, 7 + Math.min(8, G.combo), mix3(EDEF[e.kind].col, [1, 1, 1], 0.5), 1.6, (dx || dy) ? Math.atan2(dy, dx) : null, (dx || dy) ? 0.9 : PI); dyn(e.x, e.y, 4, mix3(EDEF[e.kind].col, [1, 0.3, 0.3], 0.5), 1.4, 0.25); }
  if (!G.L.boss && !G.enemies.some(o => !o.dead && o !== e && o.kind !== 'boss')) { G.slowT = Math.max(G.slowT, 0.9); hitstop(0.12); punch(0.14); flash(0.12, [1, 1, 1]); }   // the last one: freeze-frame and slow-mo
  const special = ['door', 'shred', 'squish', 'pit', 'reflect', 'explode', 'teamkill', 'pound'].includes(cause);
  if (WORDS[cause] && cause !== 'pit' && cause !== 'pound' && cause !== 'explode' && !(cause === 'dash' && G.strike && G.strike.word) && !(G.combo >= 5 && G.combo % 5 === 0) && !(IN.touch && G.fxs.filter(f => f.k === 'burst' && f.t < 0.5).length >= 2) && (chance(0.55) || G.combo >= 3 || special)) { burst(e.x, e.y - 0.3, pick(WORDS[cause]), 0.75 + Math.min(0.45, G.combo * 0.05), pick([YEL, RED4, CYN, MAG]), WHT); if (cause === 'dash' && G.strike) G.strike.word = true; }
  if (G.combo >= 5 && G.combo % 5 === 0 && !(G.boss && G.boss.state !== 'fight') && G.combo - (G.chainBase || 0) >= 2 && G.time - (G.resumeT || -9) > 0.15 && !G.exitOpen && (G.L.boss || G.enemies.some(o => !o.dead && o !== e && o.kind !== 'boss'))) { G.inv = 0.38; hitstop(0.1); shake(0.45); punch(0.12); speedLines(P.x, P.y, 30, YEL, 5); banner(G.combo + 'x ' + pick(['RAMPAGE!', 'TYPHOON!', 'ALL CAPS!', 'UNSTOPPABLE!', 'MASSACRE!']), YEL, 1.2); }
}
function hitEnemy(e, dmg, cause, dx, dy, o = {}) {
  if (e.dead) return false;
  if (e.kind === 'boss') return bossHit(e, dmg, cause);
  if (e.kind === 'ghost' && !e.vis && G.time - (e.seenT || -9) > 0.3) return false;   // a wraith just seen can still be hit for a moment
  if (e.kind === 'shield' && !PIERCE.has(cause) && e.state !== 'stun') {
    const fx_ = Math.cos(e.ang), fy = Math.sin(e.ang), l = Math.hypot(dx, dy) || 1;
    if (-(dx * fx_ + dy * fy) / l > 0.3) {
      sparks(e.x + fx_ * 0.4, e.y + fy * 0.4, 5); SFX.clang(); e.vx -= fx_ * 1.5; e.vy -= fy * 1.5; e.flash = 0.1;
      if (lim('tink', 220)) burst(e.x + fx_ * 0.5, e.y + fy * 0.5, pick(['TINK!', 'CLANG!']), 0.5, WHT, WHT, { tc: [0.1, 0.1, 0.1] });
      if (e.state === 'idle') alertE(e); return false;
    }
  }
  if (e.state === 'stun') { dmg = 99; if (e.ice) cause = 'shatter'; }
  if (e.kind === 'heavy' && !['explode', 'shred', 'squish', 'pit', 'crush', 'shatter', 'stone'].includes(cause)) {
    e.hp -= dmg;
    if (e.hp > 0) { e.flash = 0.2; e.vx += dx * 5; e.vy += dy * 5; e.stagger = 0.25; SFX.thud(); buzz(8); impact(e.x, e.y, sSerif(e.g), e.size, EDEF[e.kind].col); burst(e.x, e.y - 0.5, pick(['THUNK', 'BONK', 'OOF']), 0.55, WHT, WHT); hitstop(0.025); shake(0.1); gore(e.x, e.y, dx, dy, 4, blood(), 0.6); if (e.state === 'idle' || e.state === 'search') alertE(e); return true; }
  }
  killEnemy(e, cause, dx, dy, o.power || 6);
  return true;
}
// --- bullets
function bullet(o) { G.bullets.push(Object.assign({ dead: false, t: 0, pierce: false, hits: null }, o)); }
function enemyShoot(e, spread = 0.06, sp = 13) {
  const a = e.ang + rnd(-spread, spread), mx = e.x + Math.cos(a) * 0.6, my = e.y + Math.sin(a) * 0.6;
  if (solid(mx, my)) return;
  bullet({ x: mx, y: my, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, own: 'e', life: 2.4, r: 0.13, kind: 'bullet', dmg: 1, cause: 'shot', bolt: e.kind === 'watch' });
  SFX.arrow(); noise(e.x, e.y, 7);
}
function bulletsUpdate(dt) {
  for (const b of G.bullets) {
    if (b.dead) continue; b.t += dt; if (b.t > b.life) { b.dead = true; continue; }
    const sp = Math.hypot(b.vx, b.vy) || 1, n = Math.max(1, Math.ceil(sp * dt / 0.2));
    for (let s = 0; s < n && !b.dead; s++) {
      b.x += b.vx * dt / n; b.y += b.vy * dt / n;
      if (b.own === 'p' && b.vol) for (const o of G.bullets) if (o.own === 'e' && !o.dead && Math.abs(o.x - b.x) < (o.kind === 'glyph' ? 0.3 : 0.55) && Math.abs(o.y - b.y) < (o.kind === 'glyph' ? 0.3 : 0.55)) { o.dead = true; sparks(o.x, o.y, 8); const ux = o.vx / (Math.hypot(o.vx, o.vy) || 1), uy = o.vy / (Math.hypot(o.vx, o.vy) || 1); for (const [g, s] of [['-', 1], ['<', -1]]) part({ x: o.x, y: o.y, vx: -uy * s * 5 + ux * 2, vy: ux * s * 5 + uy * 2, sz: 0.7, slot: sMono(g), c: [0.95, 0.9, 0.78], life: 0.5, k: 'ink', drag: 3, vr: s * 14 }); if (lim('axeCut', 120)) { SFX.ping(); hitstop(0.02); } if (lim('axeCutW', 250)) burst(o.x + ux * 0.6, o.y - 1.0, 'TNK!', 0.6, WHT, WHT, { tc: [0.15, 0.15, 0.15] }); }   // an axe cuts an arrow out of the air: you see it, hear it, feel it
      const t = tt(b.x, b.y);
      if (t === T.GLASS) { breakGlass(b.x, b.y); if (b.kind === 'pellet') { b.vx *= 0.8; b.vy *= 0.8; } }
      else if (t === T.WALL || t === T.VOID || t === T.STONE || ((t === T.PLO || t === T.PUP) && solid(b.x, b.y))) { sparks(b.x - b.vx / sp * 0.15, b.y - b.vy / sp * 0.15, 3); b.dead = true; if (b.kind === 'pellet' && chance(0.3)) stamp(b.x - b.vx / sp * 0.2, b.y - b.vy / sp * 0.2, 0.2, [0.1, 0.1, 0.1], 0.5); break; }
      if (b.own === 'e') {
        if (P.alive && dist(b.x, b.y, P.x, P.y) < b.r + P.r) {
          if (G.char === 'b' && P.upper) { b.own = 'x'; b.vx = -b.vx * 0.7 + rnd(-5, 5); b.vy = -b.vy * 0.7 + rnd(-5, 5); b.life = b.t + 0.35; sparks(b.x, b.y, 5); SFX.ping(); if (lim('pingb', 200)) burst(b.x, b.y, 'PING!', 0.5, WHT, WHT, { tc: [0.1, 0.1, 0.1] }); }
          else if (P.inv <= 0 && !P.dash && !P.bite) { killPlayer(b.kind === 'glyph' ? 'glyph' : 'shot'); b.dead = true; }
        }
      } else if (b.own === 'p') {
        for (const e of G.enemies) {
          if (e.dead || (b.hits && b.hits.has(e))) continue;
          const hitIt = e.kind === 'boss' ? bossNear(e, b.x, b.y, b.r) : dist(b.x, b.y, e.x, e.y) < b.r + e.r;
          if (!hitIt) continue;
          if (b.vol && e.immVol === b.vol) { b.own = 'x'; b.vx = -b.vx * 0.5 + rnd(-6, 6); b.vy = -b.vy * 0.5 + rnd(-6, 6); b.life = b.t + 0.3; break; }   // the volley that staggered him cannot also kill him
          let dmg = b.dmg; if (e.kind === 'heavy' && b.vol) { if (e.vol === b.vol) { b.dead = true; break; } e.vol = b.vol; }   // a volley of axes is one hit on an ogre
          if (e.kind === 'boss') dmg = b.kind === 'pellet' ? 0.5 : b.kind === 'spit' ? 0.6 : 1;
          const ok = hitEnemy(e, dmg, b.cause, b.vx / sp, b.vy / sp, { power: b.kind === 'pellet' ? 9 : 7 });
          if (!ok && e.kind === 'shield' && b.vol) { if (e.bvol === b.vol && ++e.bn >= 2 && e.state !== 'stun') { stun(e, 0.7); e.immVol = b.vol; burst(e.x, e.y - 0.6, 'STAGGER', 0.5, YEL, WHT); } else if (e.bvol !== b.vol) { e.bvol = b.vol; e.bn = 1; } }   // two axes of one volley on a shield stagger the knight
          if (!ok && e.kind === 'shield') { b.own = 'x'; b.vx = -b.vx * 0.5 + rnd(-6, 6); b.vy = -b.vy * 0.5 + rnd(-6, 6); b.life = b.t + 0.3; break; }
          if (!b.pierce) { b.dead = true; break; } (b.hits || (b.hits = new Set())).add(e);
        }
      }
      if (b.dead) break;
      for (const br of G.barrels) if (br.alive && dist(b.x, b.y, br.x, br.y) < b.r + br.r) { barrelBoom(br, 0.06); if (!b.pierce) b.dead = true; }
    }
  }
  if (G.bullets.length) G.bullets = G.bullets.filter(b => !b.dead);
}
function bulletsDraw() {
  const dk = [0.02, 0.02, 0.02];
  for (const b of G.bullets) {
    const sp = Math.hypot(b.vx, b.vy) || 1, ux = b.vx / sp, uy = b.vy / sp, a = Math.atan2(uy, ux);
    if (b.kind === 'glyph') { gspr(1, b.slot, b.x, b.y, 1.15, Math.sin(b.t * 6) * 0.3, G.capsOn ? [0.4, 1, 0.55] : [1, 0.35, 0.4], 1, dk, 1, 1); continue; }
    if (b.kind === 'spit') { gspr(1, b.slot, b.x, b.y, 1.0, b.t * 12, CH.c.col, 1, dk, 1, 1.2); spr(1, b.x - ux * 0.5, b.y - uy * 0.5, 0.5, 0.5, 0, sAct('·'), CH.c.col, 0.6, dk, 0, 1); continue; }
    if (b.kind === 'pellet') { const c = b.own === 'x' ? [0.6, 0.6, 0.6] : [1, 0.78, 0.45]; gspr(1, b.slot || sAct('*'), b.x - ux * 0.7, b.y - uy * 0.7, 1.3, b.t * 22 - 1.2, c, 0.25, dk, 0.15, 0.3); gspr(1, b.slot || sAct('*'), b.x - ux * 0.35, b.y - uy * 0.35, 1.6, b.t * 22 - 0.6, c, 0.5, dk, 0.3, 0.4); gspr(1, b.slot || sAct('*'), b.x, b.y, 1.95, b.t * 22, c, 1, dk, 1, 0.8); continue; }   // a spinning axe with an after-image
    const col = b.own === 'e' ? (b.bolt ? [1, 0.75, 0.35] : [0.95, 0.9, 0.78]) : b.own === 'p' ? [0.6, 1, 1] : [0.55, 0.55, 0.55];
    spr(1, b.x - ux * 0.28, b.y - uy * 0.28, 0.75, 0.75, a, sAct(b.bolt ? '=' : '-'), col, 1, dk, 1, b.own === 'p' ? 1 : 0.35);
    spr(1, b.x + ux * 0.05, b.y + uy * 0.05, 0.75, 0.75, a, sAct('>'), b.own === 'e' ? [1, 0.45, 0.35] : col, 1, dk, 1, 0.6);
  }
}
// --- doors
function doorsInit(list) {
  G.doors = list.map(({ x, y }) => (solid(x - 1, y) && solid(x + 1, y))
    ? { hx: x, hy: y + 0.5, base: 0, ang: 0, w: 0, len: 1, broken: false }
    : { hx: x + 0.5, hy: y, base: PI / 2, ang: PI / 2, w: 0, len: 1, broken: false });
}
function doorsUpdate(dt) {
  const actors = [];
  if (P.alive) actors.push(P);
  for (const e of G.enemies) if (e.kind !== 'ghost' && e.kind !== 'boss' && !e.gone && !(e.fall > 0)) actors.push(e);
  for (const d of G.doors) {
    if (d.broken) continue;
    d.ang += d.w * dt; d.w *= Math.exp(-dt * 2.4);
    const off = angN(d.ang - d.base); if (off > 1.75) { d.ang = d.base + 1.75; if (Math.abs(d.w) > 3) SFX.door(); d.w *= -0.3; } else if (off < -1.75) { d.ang = d.base - 1.75; if (Math.abs(d.w) > 3) SFX.door(); d.w *= -0.3; }
    const ex = Math.cos(d.ang), ey = Math.sin(d.ang), px = -ey, py = ex;
    for (const a of actors) {
      const ax = a.x - d.hx, ay = a.y - d.hy, proj = clamp(ax * ex + ay * ey, 0, d.len);
      if (proj < 0.06) continue;
      const qx = d.hx + ex * proj, qy = d.hy + ey * proj; let nx = a.x - qx, ny = a.y - qy; const dd = Math.hypot(nx, ny), rr = (a === P ? P.r : a.dead ? 0.25 : a.r) + 0.07;
      if (dd >= rr) continue; nx /= dd || 1; ny /= dd || 1;
      if (a === P && G.char === 'b' && P.upper) { d.broken = true; for (let i = 0; i < 8; i++) part({ x: qx, y: qy, z: 0.5, vx: P.vx * 1.2 + rnd(-3, 3), vy: P.vy * 1.2 + rnd(-3, 3), vz: rnd(2, 5), sz: rnd(0.36, 0.6), slot: sAct(pick(['=', '-', '/', '\\', '+'])), c: G.L.P.door, life: 3, k: 'deb', vr: rnd(-12, 12), ol: 1 }); burst(qx, qy, 'KRAK!', 0.8, YEL, WHT); SFX.smash(); shake(0.28); break; }
      const s = Math.sign(nx * px + ny * py) || 1, vDoor = d.w * proj, vAct = a.vx * px + a.vy * py;
      if (a !== P && !a.dead && vDoor * s > 3.2 && a.state !== 'stun' && a.kind !== 'heavy' && a.kind !== 'roller') {
        stun(a, 2.4); a.vx += px * vDoor * 0.6; a.vy += py * vDoor * 0.6; d.w *= -0.25;
        burst(a.x, a.y - 0.3, pick(WORDS.door), 0.75, YEL, WHT); SFX.bonk(); hitstop(0.04); shake(0.18); G.score += 50; popup(a.x, a.y - 0.8, 'DOOR +50');
      }
      if (vAct * s < 0) { const want = vAct * 1.4; if (Math.abs(want) > Math.abs(vDoor) || Math.sign(want) !== Math.sign(vDoor)) { d.w = want / proj; if (a === P && Math.abs(want) > 4) SFX.door(); } }
      const pen = rr - dd; d.ang -= s * pen / proj * 0.8; a.x += nx * pen * 0.3; a.y += ny * pen * 0.3;
    }
  }
}
function doorsDraw() {
  const dc = G.L.P.door, dk = [0.02, 0.02, 0.02];
  for (const d of G.doors) {
    if (d.broken) continue; const ex = Math.cos(d.ang), ey = Math.sin(d.ang);
    const lit = mix3(dc, [1, 0.85, 0.55], 0.45), sw = Math.min(1, Math.abs(d.w) / 6);
    for (let i = 0; i < 3; i++) { const u = 0.18 + i * 0.32; spr(0, d.hx + ex * u, d.hy + ey * u, 0.7, 0.7, d.ang, sAct('='), mix3(lit, [1, 1, 1], sw * 0.5), 1, dk, 1, 0.2 + sw); }
    spr(0, d.hx, d.hy, 0.46, 0.46, 0, sAct('o'), [0.78, 0.68, 0.52], 1, dk, 1, 0.12);
  }
}
// --- barrels
function barrelsInit(list) { G.barrels = list.map(b => ({ x: b.x, y: b.y, vx: 0, vy: 0, r: 0.4, alive: true, fuse: -1, fall: 0 })); }
function barrelBoom(br, delay = 0.1) { if (!br.alive || br.fuse >= 0) return; if (P.alive && dist(P.x, P.y, br.x, br.y) < 3.4) delay = Math.max(delay, 0.5); br.fuse = delay; br.lit = delay; SFX.fizzle(); }   // a keg lit beside you gives you half a second
function barrelsUpdate(dt) {
  for (const br of G.barrels) {
    if (!br.alive) continue;
    if (br.fall > 0) { br.fall -= dt; if (br.fall <= 0) br.alive = false; continue; }
    if (br.fuse >= 0) { br.fuse -= dt; if (br.fuse < 0) { br.alive = false; G.blastBy = 'a powder keg'; explode(br.x, br.y, 2.7); G.blastBy = ''; } continue; }
    if (P.alive) { const d = dist(P.x, P.y, br.x, br.y), m = P.r + br.r; if (d < m && d > 0.001) { const nx = (br.x - P.x) / d, ny = (br.y - P.y) / d; if (G.char === 'b' && P.upper) { br.vx += nx * 9; br.vy += ny * 9; } else { P.x -= nx * (m - d); P.y -= ny * (m - d); } } }
    let ex = 0, ey = 0; if (tt(br.x, br.y) === T.CONV) { const d = convDir(br.x, br.y), cs = convSpeed(); ex = d[0] * cs; ey = d[1] * cs; }
    const k = Math.exp(-dt * 3); br.vx *= k; br.vy *= k;
    if (Math.abs(br.vx) + Math.abs(br.vy) + Math.abs(ex) + Math.abs(ey) > 0.02) moveE(br, (br.vx + ex) * dt, (br.vy + ey) * dt);
    const t = tt(br.x, br.y); if (t === T.SHRED) barrelBoom(br, 0.02); else if (t === T.PIT) br.fall = 0.8;
  }
}
function barrelsDraw() {
  const dk = [0.02, 0.02, 0.02];
  for (const br of G.barrels) {
    if (!br.alive) continue; const sc = br.fall > 0 ? br.fall / 0.8 : 1, fl = br.fuse >= 0 && Math.floor(G.time * 30) % 2 === 0 ? 1 : 0;
    const near = P.alive && dist(P.x, P.y, br.x, br.y) < 4.2; if (br.fuse >= 0) dotRing(br.x, br.y, 2.7, [1, 0.5, 0.2], 0.6 + 0.4 * Math.sin(G.time * 40), '×', 0.7); else if (near && sc === 1) dotRing(br.x, br.y, 2.7, [1, 0.35, 0.2], 0.22 + 0.12 * Math.sin(G.time * 8), '·', 0.9);
    spr(0, br.x + 0.08, br.y + 0.34, 1.0 * sc, 0.45 * sc, 0, SLOT.SOFT, dk, 0.62, dk, 0, 0);
    gspr(1, sAct('O'), br.x, br.y, 1.95 * sc, 0, [0.76, 0.36, 0.24], 1, dk, 1, 0.2, fl);
    gspr(1, sAct('='), br.x, br.y, 1.25 * sc, 0, [0.34, 0.2, 0.14], 1, dk, 0.7, 0);
    gspr(1, sAct('*'), br.x + 0.18, br.y - 0.56, 0.72 * sc, G.time * 4, [0.98, 0.8, 0.34], 0.85 + 0.15 * Math.sin(G.time * 20 + br.x), dk, 0.75, 1.25);
  }
}
function explode(x, y, R_ = 2.6, mine = false) {
  disc(x, y, R_ * 0.9, [1, 0.85, 0.15], [1, 0.3, 0.08, 1], 0.42); ring(x, y, R_ * 1.25, 0.35, [1, 0.45, 0.1, 1], 0.45);
  burst(x, y - 0.4, pick(WORDS.explode), 1.25, [1, 0.6, 0.2, 1], YEL); smokeAt(x, y, 10); sparks(x, y, 16, [1, 0.8, 0.3], 12); flames(x, y, 14, R_ * 0.5);
  debris(x, y, ['#', '*', '%', '&', '@'], 10, [1, 0.5, 0.1], 9, { extra: { glow: 0.6 } });
  stamp(x, y, R_ * 0.75, [0.05, 0.04, 0.04], 0.85); dyn(x, y, 9, [1, 0.6, 0.25], 3.5, 0.5);
  SFX.boom(); shake(0.7); hitstop(0.07); aberr(12); punch(0.1); ripple(x, y, 0.03); flash(0.12, [1, 0.7, 0.3]); noise(x, y, 10); buzz(40); speedLines(x, y, 18, [1, 0.7, 0.3], R_ * 1.3);
  for (const e of G.enemies) {
    if (e.dead) { if (!e.gone) { const d = dist(x, y, e.x, e.y); if (d < R_ * 1.5) { e.vx += (e.x - x) / (d || 1) * 10; e.vy += (e.y - y) / (d || 1) * 10; } } continue; }
    if (e.kind === 'boss') { if (bossNear(e, x, y, R_)) hitEnemy(e, 3, mine ? 'fire' : 'explode', 0, 0); continue; }
    const d = dist(x, y, e.x, e.y); if (d < R_ + e.r) hitEnemy(e, 9, mine ? 'fire' : 'explode', (e.x - x) / (d || 1), (e.y - y) / (d || 1), { power: 12 });
  }
  if (!mine && P.alive && dist(x, y, P.x, P.y) < R_ + P.r * 0.4) killPlayer('explode');
  for (const br of G.barrels) if (br.alive && dist(x, y, br.x, br.y) < R_ + 0.4) barrelBoom(br, rnd(0.1, 0.2));
  for (const b of G.bullets) if (dist(b.x, b.y, x, y) < R_) b.dead = true;
  for (const d of G.doors) if (!d.broken && dist(x, y, d.hx, d.hy) < R_ + 1) d.w += rnd(-14, 14);
  glassRadius(x, y, R_); crumbleRadius(x, y, R_ * 0.8, mine);
}
function later(t, fn) { G.delayed.push({ t, fn }); }
function delayedUpdate(dt) { if (!G.delayed.length) return; const run = []; for (const d of G.delayed) { d.t -= dt; if (d.t <= 0) run.push(d); } if (run.length) { G.delayed = G.delayed.filter(d => d.t > 0); for (const d of run) d.fn(); } }

// --- boss: THE CAPS LORD (Vermis Crowned Iron-Mask Sovereign!)
function bossInit(x, y) {
  const b = spawnEnemy('boss', x, y);
  Object.assign(b, { hp: 64, maxhp: 64, w: 4.4, h: 3.8, z: 9, state: 'intro', t: 0, capsT: 2.5, atkT: 2.4, phase: 1, atk: null, r: 1.5, landed: false });
  G.boss = b; G.capsOn = false; return b;
}
// touching the CAPS LORD kills: his body is the ellipse you see, not the box around it
function bossBody(b, x, y, r) { if (b.dead || b.state === 'dying' || b.z >= 0.6) return false; const dx = (x - b.x) / (b.w / 2 + r), dy = (y - b.y) / (b.h / 2 + r); return dx * dx + dy * dy < 1; }
function bossNear(b, x, y, r) { return !b.dead && b.state !== 'dying' && Math.abs(x - b.x) < b.w / 2 + r && Math.abs(y - b.y) < b.h / 2 + r && b.z < 1.2; }
function bossHit(b, dmg, cause) {
  if (b.state !== 'fight') return false;
  const word = cause === 'fire' || cause === 'zap' || cause === 'arcane' || cause === 'stone' || cause === 'ice';   // it is deaf to shouting, not to spelling
  if (G.char === 'b' && !word) dmg *= 1.65; else if (G.char === 'c' && !word) dmg *= 1.15;   // axes and quakes bite deeper: the Barbarian's fight should not run twice as long as the others'
  if (G.capsOn && P.upper && !word) { if (lim('immune', 700)) { burst(b.x, b.y - 2, 'NO SHOUTING!', 0.85, RED4, WHT); banner('hold ⇧ to be small and hurt it', [0.35, 1, 0.55, 1], 1.6); SFX.clang(); } return false; }
  b.hp -= dmg; b.flash = 0.15; SFX.thud(); shake(0.12); hitstop(0.02); popup(b.x + rnd(-1, 1), b.y - b.h / 2 - 0.6, '-' + (Math.round(dmg * 10) / 10));
  G.score += Math.round(dmg * 60);
  if (b.hp <= 0) bossDie(b);
  return true;
}
function bossDie(b) {
  b.state = 'dying'; b.t = 0; b.atk = null; G.capsOn = false; G.slowT = 1.2; G.shocks = []; G.inc = null; P.inv = Math.max(P.inv, 9);   // the fight is won: nothing may kill you now
  { const mc = G.maxCombo; G.combo = G.comboT = G.comboFloor = 0; for (const e of G.enemies) if (!e.dead && e !== b) killEnemy(e, 'arcane', 0, 0, 0); G.combo = G.comboT = G.comboFloor = 0; G.maxCombo = mc; }   // the victory sweep is not a chain
  for (const bl of G.bullets) bl.dead = true;
  SFX.boom(); flash(0.6, [1, 1, 1]); shake(1); G.score += 5000; popup(b.x, b.y - 2, '+5000'); G.slowT = 2.0; hitstop(0.25); G.inv = 0.38; figBurst(b.x, b.y - 4.6, 'DELETED', 0.34, [1, 1, 0.8], [1, 0.2, 0.2], 2.6, 3); speedLines(b.x, b.y, 40, [1, 0.9, 0.6], 9);
  if (P.upper) goLower(false);
}
function bossWordY(b, up) { const zz = G.cam.zoom || 60, tpp = zz * innerHeight / Math.max(1, R.H), camTop = G.cam.y - R.H / 2 / zz; let y = up - 1 < camTop + (IN.touch ? 90 : 120) / tpp || (P.alive && P.y < b.y - b.h / 2) ? b.y + b.h / 2 + 2.2 : up; if (P.alive && Math.abs(P.y - y) < 3.4 && Math.abs(P.x - b.x) < 5) y = y > b.y ? Math.max(y, P.y + 3.4) : Math.min(y, P.y - 3.4); return y; }   // never on the hero
function bossUpdate(b, dt) {
  b.t += dt; b.flash = Math.max(0, b.flash - dt * 4);
  if (b.reshove && b.state === 'fight') { if (P.inv <= 0) b.reshove = 0; else if (P.inv < 0.12 && bossBody(b, P.x, P.y, P.r * 0.5 + 0.15)) { b.reshove = 0; const ax = P.x - b.x, ay = (P.y - b.y) || 0.01, l = Math.max(Math.abs(ax) / (b.w / 2 + P.r + 0.6), Math.abs(ay) / Math.max(b.h / 2 + P.r + 0.6, 3.7)) || 1, nx = b.x + ax / l, ny = b.y + ay / l; if (!solid(nx, ny)) { P.x = nx; P.y = ny; } P.vx = P.vy = 0; P.inv = Math.max(P.inv, 0.5); shake(0.2); b.flash = 0.2; { const dx = P.x - b.x, dy = P.y - b.y, dl = Math.hypot(dx, dy) || 1; burst(P.x + dx / dl * 1.5, P.y + dy / dl * 1.5, 'MOVE!', 0.9, WHT, RED4, { tc: WHT, now: true }); } } }   // MOVE!'s grace: still in him as it runs out? one more shove
  if (b.state === 'intro') {
    b.z = Math.max(0, 9 - b.t * 9);
    if (b.z <= 0 && !b.landed) { b.landed = true; shake(0.85); SFX.pound(); ring(b.x, b.y, 6, 0.5, RED4, 0.6); figBurst(b.x, IN.touch ? b.y + 3.4 : bossWordY(b, b.y - 3.6), 'CAPS LORD', IN.touch && innerHeight > innerWidth ? 0.16 : 0.22, [1, 0.9, 0.5], [1, 0.2, 0.2], 1.6); hitstop(0.08); debris(b.x, b.y, ['A', 'B', 'C', 'Q', 'W', 'E'], 10, G.L.P.c.Ink, 8); }
    if (b.landed && P.alive && bossBody(b, P.x, P.y, P.r + 0.1)) {   // landed, he is solid: you are shoved out, never killed by walking into him before the fight
      const ax = P.x - b.x, ay = (P.y - b.y) || 0.01, l = Math.max(Math.abs(ax) / (b.w / 2 + P.r + 0.4), Math.abs(ay) / Math.max(b.h / 2 + P.r + 0.4, 3.6)) || 1, nx = b.x + ax / l, ny = b.y + ay / l;
      if (!solid(nx, ny)) { P.x = nx; P.y = ny; } P.vx = P.vy = 0; P.inv = Math.max(P.inv, 0.5); b.shoveT = G.time;
    }
    if (b.t > 2.4) { b.state = 'fight'; b.t = 0; if (b.ckCaps) { b.ckCaps = false; G.capsOn = true; b.capsT = 5.5; SFX.caps(true); flash(0.25, [0.2, 1, 0.5]); banner('from the checkpoint · ALL CAPS', RED4, 1.6); }   /* from the checkpoint: ALL CAPS, as the banner says */ if (bossBody(b, P.x, P.y, P.r + 0.5) || G.time - (b.shoveT || -9) < 0.25) { const ax = P.x - b.x, ay = (P.y - b.y) || 0.01, l = Math.max(Math.abs(ax) / (b.w / 2 + P.r + 0.6), Math.abs(ay) / Math.max(b.h / 2 + P.r + 0.6, 3.7)) || 1, nx = b.x + ax / l, ny = b.y + ay / l; if (!solid(nx, ny)) { P.x = nx; P.y = ny; } P.vx = P.vy = 0; P.inv = Math.max(P.inv, 0.9); b.reshove = 1; b.flash = 0.3; { const dx = P.x - b.x, dy = P.y - b.y, dl = Math.hypot(dx, dy) || 1; burst(P.x + dx / dl * 1.7, P.y + dy / dl * 1.7, 'MOVE!', 1.3, WHT, RED4, { tc: WHT, now: true }); } } }   // from now on his touch kills: say so
    return;
  }
  if (b.state === 'dying') {
    b.z = 0;
    if (b.t < 2.4 && lim('bdie', 170)) { const x = b.x + rnd(-2, 2), y = b.y + rnd(-1.4, 1.4); disc(x, y, rnd(1, 2), [0.96, 0.78, 0.3], [0.86, 0.28, 0.14, 1], 0.4); burst(x, y, pick(['KA-BOOM!', 'DEL!', 'BKSP!', 'ESC!']), rnd(0.8, 1.3), pick([RED4, YEL, CYN, MAG]), WHT); SFX.boom(); shake(0.4); debris(x, y, 'QWERTYUIOPASDFGHJKL'.split(''), 6, [0.85, 0.8, 0.66], 9, { ol: 1, exact: true }); }
    if (b.t > 2.6 && !b.gone) { b.gone = true; b.dead = true; disc(b.x, b.y, 5, [0.98, 0.95, 0.84], [0.94, 0.74, 0.28, 1], 0.7); ring(b.x, b.y, 12, 0.6, RED4, 0.8); flash(0.8, [0.98, 0.94, 0.82]); shake(1); G.cleared = true; G.endT = 0.01; }
    return;
  }
  b.capsT -= dt;
  if (b.capsT <= 0) {
    G.capsOn = !G.capsOn; b.capsT = G.capsOn ? (b.phase === 2 ? 5.5 : 6.5) : (b.phase === 2 ? 5 : 7);
    SFX.caps(G.capsOn); if (!G.capsOn) banner('caps lock: off', YEL); flash(0.25, G.capsOn ? [0.2, 1, 0.5] : [1, 1, 1]); shake(0.3);   // ON is said by the caps line under the bar
  }
  if (b.phase === 1 && b.hp <= b.maxhp / 2) { b.phase = 2; later(1.3, () => banner('checkpoint', RED4, 1.4)); G.ck = { lvl: G.lvl }; b.atk = null; b.z = 0; b.atkT = 1.6; hitstop(0.2); shake(0.9); punch(0.18); G.inv = 0.38; SFX.pound(); SFX.caps(true); G.capsOn = true; b.capsT = 5.5; ring(b.x, b.y, 9, 0.5, RED4, 0.6); speedLines(b.x, b.y, 30, [1, 0.3, 0.3], 7); figBurst(b.x, bossWordY(b, b.y - 4.2), 'ALL CAPS', 0.26, [1, 0.9, 0.5], [1, 0.2, 0.2], 1.4); for (const bl of G.bullets) if (bl.own === 'e') bl.dead = true; }   // phase 2 lands like a new act
  if (!b.atk) {
    b.atkT -= dt * (b.phase === 1 && G.capsOn ? 0.6 : 1);   // phase 1 under CAPS LOCK is the calmer place to learn the rule
    if (b.phase === 2 && P.alive) { const dx = P.x - b.x, dy = P.y - b.y, d = Math.hypot(dx, dy) || 1; b.x = clamp(b.x + dx / d * 1.3 * dt, 3, WD.w - 3); b.y = clamp(b.y + dy / d * 1.3 * dt, 3, WD.h - 3); }
    if (b.atkT <= 0) {
      const alive = G.enemies.filter(e => !e.dead && e.kind !== 'boss').length, r = Math.random();
      const first = b.phase === 1 && !b.opened; b.opened = true;   // he never opens with a slam: the first beat of the fight is for learning CAPS LOCK
      if (!first && r < (b.phase === 2 ? 0.38 : 0.3)) b.atk = { k: 'slam', t: 0, tx: P.x, ty: P.y };
      else if (r < 0.74 || alive >= 4) b.atk = { k: 'spiral', t: 0, et: 0, base: rnd(0, TAU), first };
      else b.atk = { k: 'summon', t: 0 };
    }
  } else {
    const A = b.atk; A.t += dt;
    if (A.k === 'slam') {
      if (A.t < 0.55) { b.z = outCubic(A.t / 0.55) * 5; if (A.t < 0.4) { A.tx = clamp(P.x, 3, WD.w - 3); A.ty = clamp(P.y, 3, WD.h - 3); } else if (!A.locked) { A.locked = true; SFX.tick(); SFX.alert(); if (A.tl) A.tl.col = [1, 1, 1, 1]; } if (!A.tl) { A.tl = tele(A.tx, A.ty, 2.3, 1.1); A.tl.w = b.w / 2 + 0.35; A.tl.h = b.h / 2 + 0.35; } A.tl.x = A.tx; A.tl.y = A.ty; }
      else if (A.t < 0.92) { const k = (A.t - 0.55) / 0.37; b.x = lerp(b.x, A.tx, k * 0.4); b.y = lerp(b.y, A.ty, k * 0.4); b.z = 5; }
      else if (A.t < 1.06) b.z = 5 * (1 - (A.t - 0.92) / 0.14);
      else {
        b.z = 0; shake(0.75); SFX.pound(); hitstop(0.06); punch(0.08); ripple(b.x, b.y, 0.06);
        G.shocks.push({ x: b.x, y: b.y, r: Math.max(b.w, b.h) / 2 + 0.3, speed: b.phase === 2 ? 8.8 : 7, th: 0.35, max: 13 }); b.landT = G.time; if (P.rollCd > 0.2) P.rollCd = Math.min(P.rollCd, Math.max(0, P.inv));   // a roll spent just before he lands (in the last ~0.3 s) is back for his ring
        if (!G.tutShock) { G.tutShock = true; banner(IN.touch ? 'roll » INTO the wave' : 'roll (space) INTO the wave', [1, 0.5, 0.4, 1], 2.2); }
        burst(b.x, b.y + b.h / 2 + 1.8, 'KA-CHUNK!', 1.2, YEL, WHT); debris(b.x, b.y, ['.', ',', "'"], 14, G.L.P.c.FB, 8);
        if (P.alive && bossBody(b, P.x, P.y, P.r + 0.3)) killPlayer('boss');
        b.atk = null; b.atkT = b.phase === 2 ? 1.0 : 1.6;
      }
    } else if (A.k === 'spiral') {
      const arms = A.arms || (A.arms = b.phase === 2 ? 4 : (G.capsOn || A.first ? 2 : 3)), wu = b.phase === 2 ? 0.3 : 0.38;
      A.wu = wu; if (A.t < wu) { if (lim('wind', 70)) SFX.key(); }   // the wind-up (drawn in bossDraw)
      else A.et -= dt;
      if (A.t >= wu && A.et <= 0) {
        A.et = b.phase === 2 ? 0.095 : 0.105;
        for (let i = 0; i < arms; i++) {
          const a = A.base + (A.t - wu) * 1.9 * (b.phase === 2 ? -1.25 : 1) + i * TAU / arms, sp = b.phase === 2 ? 7.4 : 6.2;
          const ch = G.capsOn ? String.fromCharCode(65 + rndi(0, 25)) : String.fromCharCode(97 + rndi(0, 25));
          bullet({ x: b.x + Math.cos(a) * 1.7, y: b.y + Math.sin(a) * 1.3, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, own: 'e', life: 4, r: 0.2, kind: 'glyph', slot: sAct(ch), dmg: 1, cause: 'shot' });
        }
        SFX.key();
      }
      if (A.t > 2.4 + wu) { b.atk = null; b.atkT = b.phase === 2 ? 0.9 : 1.4; }
    } else if (A.k === 'summon') {
      if (!A.done) {
        A.done = true; const kinds = b.phase === 2 ? ['thug', 'gunner', 'bomber', 'dasher'] : ['thug', 'gunner', 'bomber'];
        for (let i = 0, tries = 0; i < 3 && tries < 80; tries++) {
          const sx = rndi(2, WD.w - 3) + 0.5, sy = rndi(2, WD.h - 3) + 0.5;
          if (!walkAI(sx, sy) || dist(sx, sy, P.x, P.y) < 5.5 || bossNear(b, sx, sy, 1) || (tries < 60 && !onScreen({ x: sx, y: sy }, 1))) continue;
          const e = spawnEnemy(pick(kinds), sx, sy); e.lastSeen = 0; e.ang = Math.atan2(P.y - sy, P.x - sx); stun(e, 0.7); ring(sx, sy, 1.6, 0.2, YEL, 0.35);
          burst(sx, sy, 'POP!', 0.6, YEL, WHT); i++;
        }
        SFX.pop(); banner('summoned symbols', WHT, 1.0);
      }
      if (A.t > 0.8) { b.atk = null; b.atkT = 1.3; }
    }
  }
  if (P.alive && bossBody(b, P.x, P.y, P.r * 0.5)) { const grace = G.time - (b.landT || -9) < 0.5 || P.dash || P.bite || P.roll > 0 || (b.graceT > 0 && b.graceT < 0.3); if (grace || P.inv > 0 && !b.touched) { if (!b.touched) b.graceT = 0.001; b.touched = true; const dx = P.x - b.x, dy = P.y - b.y, d = Math.hypot(dx / b.w, dy / b.h) || 1; moveE(P, dx / d * 9 * dt, dy / d * 9 * dt); } else killPlayer('boss'); } else if (b.touched && (b.untouch = (b.untouch || 0) + dt) > 1) { b.touched = false; b.untouch = 0; b.graceT = 0; }
  if (b.graceT > 0) b.graceT += dt;   // one short grace per touch: a roll into him is forgiven, hugging him is not   // just after he lands, he shoves you out instead
}
function shocksUpdate(dt) {
  for (const s of G.shocks) {
    const prev = s.r; s.r += s.speed * dt; s.speed = Math.max(4, s.speed - 5 * dt);   // the wave slows as it spreads: far away you can step back from it
    s.age = (s.age || 0) + dt;
    if (P.alive && s.age > 0.12) { const d = dist(s.x, s.y, P.x, P.y); if (d > prev - 0.05 && d < s.r + 0.05) killPlayer('shock'); }   // a newborn wave can't kill: you get to see it first
  }
  if (G.shocks.length) G.shocks = G.shocks.filter(s => s.r < s.max);
}
const LICH = ['  ^ ^ ^ ^  ', ' [CAPSLOCK]', ' /|o   o|\\ ', ' \\|  ^  |/ ', '  \\==#==/  ', ' _/|###|\\_ ', '/  |#+#|  \\', '\\__|___|__/'];
function bossDraw(b) {
  const z = b.z, oy = -z * 0.55, s = 1 + z * 0.05, dk = [0, 0, 0], cw = 0.46 * s, rh = 0.6 * s;
  for (const sh of G.shocks) { const n = clamp(Math.round(TAU * sh.r / 0.5), 10, 120), al = (sh.age || 0) < 0.12 ? 0.35 : 0.95; for (let i = 0; i < n; i++) { const an = i / n * TAU; spr(0, sh.x + Math.cos(an) * sh.r, sh.y + Math.sin(an) * sh.r, 0.7, 0.7, an, sAct(i & 1 ? '#' : '%'), [1, 0.3, 0.25], al, dk, 0.6 * al, 1); } const r2 = sh.r + sh.speed * 0.25; if (r2 < sh.max) { const pu = 0.5 + 0.5 * Math.sin(G.time * 24); dotRing(sh.x, sh.y, r2, mix3([1, 1, 1], [1, 0.3, 0.25], pu), 0.75, '-', 0.3); } }   // a faint ring where the wave will be in a quarter second: when to roll
  if (b.gone) return;
  const A = b.atk; if (A && A.k === 'spiral' && A.wu && A.t < A.wu) { const arms = A.arms || (b.phase === 2 ? 4 : (G.capsOn || A.first ? 2 : 3)); for (let i = 0; i < arms; i++) { const a = A.base + i * TAU / arms; glyphLine(0, b.x + Math.cos(a) * 1.8, b.y + Math.sin(a) * 1.4, b.x + Math.cos(a) * 9, b.y + Math.sin(a) * 9, [1, 0.3, 0.3], 0.35 + 0.6 * A.t / A.wu, 0.55, 'dot', 0, 1); } }   // the spiral's wind-up: where its arms start
  { const ex = Math.max(0, Math.abs(P.x - b.x) - b.w / 2), ey = Math.max(0, Math.abs(P.y - b.y) - b.h / 2); if (P.alive && b.state === 'fight' && b.z < 0.6 && Math.hypot(ex, ey) < 1.5) { const n = 40; for (let i = 0; i < n; i++) { const an = i / n * TAU; spr(0, b.x + Math.cos(an) * (b.w / 2 + 0.2), b.y + Math.sin(an) * (b.h / 2 + 0.2), 0.8, 0.8, 0, sAct('·'), [1, 0.35, 0.3], 0.9, dk, 0.5, 0.8); } } }   // his body, when you are close enough to touch it
  const hit = b.flash > 0, caps = G.capsOn, x0 = b.x - 5 * cw, y0 = b.y + oy - 3.5 * rh;
  spr(0, b.x, b.y + 1.4, 4.4, 1.9, 0, SLOT.SOFT, dk, 0.76, dk, 0, 0);
  for (let i = 0; i < 8; i++) {   // cursed runes orbit the sovereign
    const an = G.time * (caps ? 1.8 : 0.9) + i / 8 * TAU;
    spr(1, b.x + Math.cos(an) * 2.75 * s, b.y + oy + Math.sin(an) * 2.1 * s, 0.62 * s, 0.62 * s, 0, sRune(i * 3), caps ? [0.46, 0.88, 0.5] : [0.86, 0.4, 0.32], 0.85, dk, 0.85, 0.9);
  }
  for (let r = 0; r < LICH.length; r++) for (let c = 0; c < LICH[r].length; c++) {
    const ch = LICH[r][c]; if (ch === ' ') continue;
    let col = r === 0 ? [0.9, 0.72, 0.32] : r < 5 ? [0.84, 0.79, 0.68] : (caps ? [0.36, 0.58, 0.42] : [0.58, 0.26, 0.36]), glow = 0.28;
    if (r === 1 && c > 0) { col = caps ? [0.46, 0.94, 0.52] : [0.68, 0.62, 0.48]; glow = caps ? 1.35 : 0.22; }
    if (r === 2 && ch === 'o') { col = caps ? [0.48, 0.96, 0.52] : [0.96, 0.3, 0.22]; glow = 1.55; }
    if (r === 6 && ch === '+') { col = [0.92, 0.74, 0.34]; glow = 0.95; }
    if (r === 0) glow = 0.85;
    const sway = r >= 5 ? Math.sin(G.time * 3 + r * 0.8) * 0.08 : 0;
    const bob = r < 2 ? Math.sin(G.time * 4) * 0.05 : 0;
    const jx = hit ? rnd(-0.08, 0.08) : 0;
    gspr(r < 3 && !(P.alive && dist(P.x, P.y, b.x, b.y) < 3.8) ? 2 : 1, sAct(ch), x0 + c * cw + sway + jx, y0 + r * rh + bob, 0.95 * s, 0, hit ? [1, 1, 1] : col, 1, dk, 1, glow);
  }
  if (b.state === 'dying') for (let i = 0; i < 3; i++) spr(2, b.x + rnd(-2.5, 2.5), b.y + rnd(-2, 2), 0.85, 0.85, rnd(0, TAU), sAct(pick(['#', '%', '@', '*', '✦'])), [0.96, rnd(0.32, 0.82), 0.24], 1, dk, 0.7, 1.05);
}
function enemiesDraw() {
  const dk = [0.02, 0.02, 0.02];
  for (const e of G.enemies) {
    if (e.kind === 'boss') { bossDraw(e); continue; }
    if (e.gone) continue;
    const D = EDEF[e.kind], slot = sSerif(e.g);   // foes are set in book serif, heroes in blackletter
    if (e.dead) {
      const sc = e.size * 0.8 * (e.fall > 0 ? e.fall : 1), col = mix3(D.col, [0.2, 0.08, 0.09], 0.55);
      gspr(0, sAct('%'), e.x, e.y, sc, e.rotD * 0.2, col, 1, dk, 0.95, 0, e.flash > 0 ? 0.6 : 0, e.squish ? 1.7 : 1, e.squish ? 0.4 : 1);
      continue;
    }
    if (e.kind !== 'ghost') spr(0, e.x + 0.1, e.y + e.size * 0.22, e.size * 0.62, e.size * 0.3, 0, SLOT.SOFT, dk, 0.66, dk, 0, 0);
    if (e.kind === 'ghost') {
      if (e.vis) gspr(1, slot, e.x, e.y, e.size * (1 + 0.06 * Math.sin(G.time * 5 + e.id)), Math.sin(G.time * 2 + e.id) * 0.25, D.col, 1, dk, 1, 1.3);
      else { const a = 0.1 + 0.06 * Math.sin(G.time * 9 + e.id), near = clamp(1 - dist(e.x, e.y, P.x, P.y) / 10, 0, 1); gspr(1, slot, e.x + Math.sin(G.time * 13 + e.id) * 0.06, e.y, e.size * (1 + 0.05 * Math.sin(G.time * 5 + e.id)), Math.sin(G.time * 2 + e.id) * 0.25, D.col, a * (0.6 + near), dk, 0, 0.3); for (let i = 0; i < 4; i++) spr(1, e.x + Math.sin(G.time * 3 + i * 2 + e.id) * 0.55, e.y + Math.cos(G.time * 2.4 + i * 3) * 0.4, 0.7, 0.7, 0, sAct(['~', '·', '\'', '`'][(i + Math.floor(G.time * 6)) & 3]), D.col, 0.12 + 0.25 * near, dk, 0, 0.8); }   // a shimmer: you can just make it out
      continue;
    }
    const alerted = e.state === 'chase' || e.state === 'alert';
    let col = alerted ? mix3(D.col, [1, 1, 1], 0.15) : D.col;
    let rot = clamp(e.vx * 0.04, -0.3, 0.3), size = e.size;
    const bob = Math.abs(Math.sin(e.bob)) * Math.min(1, Math.hypot(e.vx, e.vy) / 2); let sx = 1 + bob * 0.05, sy = 1 - bob * 0.07;
    if (e.kind === 'roller') rot = Math.sin(e.spin) * 0.4;
    if (e.wind > 0) size *= 1 + 0.18 * Math.sin(e.wind * 40);
    if (e.kind === 'dasher' && e.aimT > 0 && e.aimT < 0.3) { col = mix3(col, [1, 0.3, 0.25], 0.6); sx *= 1.25; sy *= 0.72; }   // the crouch: it is about to go
    if (e.state === 'stun' && !e.ice) { rot = PI / 2 + Math.sin(G.time * 8) * 0.15; for (let i = 0; i < 3; i++) { const a = G.time * 5 + i * TAU / 3; spr(2, e.x + Math.cos(a) * 0.55, e.y - 0.7 + Math.sin(a) * 0.2, 0.5, 0.5, a, sAct('*'), YEL, 1, dk, 1, 1); } }
    if (e.ice) { col = [0.6, 0.9, 1]; rot = 0; gspr(1, sAct('['), e.x - 0.5, e.y, size * 0.9, 0, [0.7, 0.95, 1], 0.9, dk, 0.8, 1); gspr(1, sAct(']'), e.x + 0.5, e.y, size * 0.9, 0, [0.7, 0.95, 1], 0.9, dk, 0.8, 1); }
    if (e.burnT > 0) col = mix3(col, [1, 0.5, 0.1], 0.5 + 0.5 * Math.sin(G.time * 30));
    if (e.kind === 'shield' && e.wind > 0) col = mix3(col, [1, 0.2, 0.2], 0.78 + 0.2 * Math.sin(G.time * 40));
    const fl = e.flash > 0 && Math.floor(G.time * 30) % 2 === 0 ? 0.8 : (e.arm > 0 && Math.floor(G.time * 20) % 2 === 0 ? 1 : 0);
    gspr(1, slot, e.x, e.y, size, rot, col, 1, dk, 1, alerted ? 0.5 : 0.25, fl, sx, sy);
    const a = e.ang, wx = e.x + Math.cos(a) * 0.58, wy = e.y + Math.sin(a) * 0.58;
    if (e.state !== 'stun') {
      if (e.kind === 'thug' || e.kind === 'split') gspr(1, sAct('/'), wx, wy, 0.85, a + PI / 2 + (e.wind > 0 ? -0.8 : 0), [0.6, 0.45, 0.3], 1, dk, 1);
      else if (e.kind === 'gunner') gspr(1, sAct(')'), e.x + Math.cos(a) * 0.6, e.y + Math.sin(a) * 0.6, 0.95, a, [0.75, 0.6, 0.4], 1, dk, 1);
      else if (e.kind === 'watch') { gspr(1, sAct('¥'), e.x + Math.cos(a + 0.6) * 0.6, e.y + Math.sin(a + 0.6) * 0.6, 0.7, 0, [1, 0.85, 0.4], 1, dk, 0.8, 1.4); }
      else if (e.kind === 'shield') gspr(1, sAct('['), e.x + Math.cos(a) * 0.62, e.y + Math.sin(a) * 0.62, 1.4, a, [0.75, 0.8, 0.9], 1, dk, 1, 0.3);
      else if (e.kind === 'heavy') gspr(1, sAct('|'), e.x + Math.cos(a + 0.5) * 0.85, e.y + Math.sin(a + 0.5) * 0.85, 1.2, a + PI / 2 + (e.wind > 0 ? -1 : 0), [0.55, 0.4, 0.25], 1, dk, 1);
      else if (e.kind === 'bomber') { spr(1, e.x + rnd(-0.06, 0.06), e.y - 0.55, 0.6, 0.6, 0, sAct(pick(['^', '*', '\''])), [1, 0.8, 0.3], 1, dk, 0.5, 1.4); }
      if ((e.kind === 'gunner' || e.kind === 'watch') && e.aim > 0) { const L = rayLen(e.x, e.y, a, 14), k = e.aim / (e.kind === 'watch' ? 0.36 : 0.55); glyphLine(0, e.x + Math.cos(a) * 0.8, e.y + Math.sin(a) * 0.8, e.x + Math.cos(a) * L, e.y + Math.sin(a) * L, [1, 0.25, 0.25], 0.35 + 0.6 * k, IN.touch ? 0.6 : 0.45, 'dot', 0, 0.8); }
      if (e.kind === 'shield' && e.wind > 0) { gspr(2, sAct('!'), e.x, e.y - e.size * 0.7, 1.45, 0, [1, 0.3, 0.25], 1, dk, 1, 1.4); glyphLine(0, e.x + Math.cos(a) * 0.7, e.y + Math.sin(a) * 0.7, e.x + Math.cos(a) * 1.3, e.y + Math.sin(a) * 1.3, [1, 0.25, 0.25], 0.5 + 0.5 * Math.sin(G.time * 30), 0.55, 'dash', 0, 1); }   // the bash is coming
      if (e.kind === 'dasher' && e.aimT > 0) { const L = rayLen(e.x, e.y, e.dashA, 12), bl = Math.floor(G.time * 16) % 2 ? 1 : 0.5; glyphLine(0, e.x, e.y, e.x + Math.cos(e.dashA) * L, e.y + Math.sin(e.dashA) * L, [1, 0.2, 0.25], bl, 0.6, 'dash', 0, 1); }
    }
  }
}
