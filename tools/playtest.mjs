#!/usr/bin/env node
// Headless playtest harness: boots the built game (dist/) in Chromium (WebGL2 via SwiftShader), drives it through window.__SH,
// takes screenshots, lets a bot play every chapter with every letter and reports what happened.
//
//   node tools/playtest.mjs screens [--mobile]                      every menu screen (desktop, or a phone with touch)
//   node tools/playtest.mjs shots <level 0-9> <a|b|c> [--mobile]    the bot plays a chapter; a screenshot every --every seconds
//   node tools/playtest.mjs bot <levels|all> <chars|all> [--runs N] the bot plays (logic only, fast); JSON stats per chapter
//   node tools/playtest.mjs mech                                    mechanics checks, pass/fail
//   node tools/playtest.mjs touch                                   drives the touch controls on a phone and checks they work
//   node tools/playtest.mjs eval "<js>"                             run JS in the page (after boot), print the result
// options: --dist <dir> (default dist)  --out <dir> (default shots)  --every <s> (default 1.5)  --max <s> (per attempt, default 150)
import { createRequire } from 'module';
import fs from 'fs';
import path from 'path';
const require = createRequire(import.meta.url);
let pw; try { pw = require('playwright'); } catch (e) { pw = require('/opt/node-tools/node_modules/playwright'); }
const { chromium, devices } = pw;

const argv = process.argv.slice(2), opt = {}, pos = [];
for (let i = 0; i < argv.length; i++) { const a = argv[i]; if (a.startsWith('--')) { const k = a.slice(2), n = argv[i + 1]; if (n === undefined || n.startsWith('--')) opt[k] = true; else { opt[k] = n; i++; } } else pos.push(a); }
const cmd = pos[0] || 'screens';
const DIST = path.resolve(opt.dist || 'dist'), OUT = path.resolve(opt.out || 'shots');
fs.mkdirSync(OUT, { recursive: true });
const URL_ = 'file://' + path.join(DIST, 'index.html') + '?fixedres';

async function boot(mobile) {
  const exe = fs.existsSync('/opt/pw-browsers/chromium') ? undefined : undefined;
  const browser = await chromium.launch({ executablePath: exe, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
  const ctxOpt = mobile ? { ...devices['iPhone 13 landscape'], deviceScaleFactor: 1 } : { viewport: { width: 1280, height: 720 } };
  if (mobile && typeof mobile === 'object') Object.assign(ctxOpt, mobile);
  const ctx = await browser.newContext(ctxOpt);
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push('pageerror: ' + String(e).slice(0, 400)));
  page.on('console', m => { if (m.type() === 'error' && !/Fetch API cannot load|net::ERR_FILE_NOT_FOUND|GPU stall|music/i.test(m.text())) errors.push('console: ' + m.text().slice(0, 400)); });
  await page.goto(URL_);
  try { await page.waitForFunction(() => window.__SH && __SH.G.state === 'title', null, { timeout: 60000 }); }
  catch (e) { console.log('BOOT FAILED', errors.join('\n')); await browser.close(); process.exit(3); }
  await page.evaluate(BOT_SRC);
  await page.waitForTimeout(600);
  return { browser, page, errors, ctx };
}
const shot = async (page, name) => { const f = path.join(OUT, name + '.png'); await page.screenshot({ path: f }); console.log('shot', f); };

// ---------------- the bot (runs inside the page) ----------------
const BOT_SRC = String.raw`
window.BOT = (() => {
  const S = __SH, G = S.G, P = S.P, IN = S.IN, WD = S.WD;
  const T = { VOID: 0, FLOOR: 1, WALL: 2, GLASS: 3, GLASSB: 4, TABLE: 5, CONV: 6, SHRED: 7, PLO: 8, PUP: 9, CRACK: 10, PIT: 11, EXIT: 12, DOORW: 13, LAMP: 14, STONE: 15 };
  const tt = (x, y) => { x = Math.floor(x); y = Math.floor(y); return (x < 0 || y < 0 || x >= WD.w || y >= WD.h) ? 0 : WD.t[y * WD.w + x]; };
  const block = t => t === T.VOID || t === T.WALL || t === T.GLASS || t === T.TABLE || t === T.STONE || t === T.SHRED || t === T.PIT;
  const opaque = (x, y) => { const t = tt(x, y); return t === T.WALL || t === T.VOID || t === T.STONE; };
  const los = (x0, y0, x1, y1) => { const dx = x1 - x0, dy = y1 - y0, n = Math.ceil(Math.hypot(dx, dy) * 3); for (let i = 1; i < n; i++) { const t = i / n; const q = tt(x0 + dx * t, y0 + dy * t); if (q === T.WALL || q === T.VOID || q === T.STONE || q === T.TABLE || q === T.GLASS) return false; } return true; };
  const D = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  let B = null;
  function bfs(tx, ty) {
    const W = WD.w, H = WD.h, sx = Math.floor(P.x), sy = Math.floor(P.y), gx = Math.floor(tx), gy = Math.floor(ty);
    const prev = new Int32Array(W * H).fill(-1), q = new Int32Array(W * H); let qh = 0, qt = 0; const s = sy * W + sx; prev[s] = s; q[qt++] = s;
    const DIR = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]; let found = -1;
    while (qh < qt) {
      const i = q[qh++], x = i % W, y = (i / W) | 0; if (x === gx && y === gy) { found = i; break; }
      for (const [dx, dy] of DIR) { const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue; const j = ny * W + nx; if (prev[j] >= 0 || block(WD.t[j])) continue; if (dx && dy && (block(tt(x + dx, y)) || block(tt(x, y + dy)))) continue; prev[j] = i; q[qt++] = j; }
    }
    if (found < 0) return null;
    const out = []; let c = found; while (c !== s) { out.push(c); c = prev[c]; } out.reverse();
    return out.map(i => [i % W + 0.5, ((i / W) | 0) + 0.5]);
  }
  const clearIn = () => { IN.u = IN.d = IN.l = IN.r = false; IN.fire = IN.fireP = IN.rollP = false; if (IN.mvx !== undefined) { IN.mvx = IN.mvy = 0; } };
  const newApi = () => typeof S.shiftKey === 'function';
  function shift(on) {
    if (on === B.sh) return; B.sh = on; B.shT = 0;
    if (newApi()) { if (on && G.char === 'c') { IN.fire = IN.fireP = false; } S.shiftKey(on); return; }   // no click racing the pen open (it would cast at once, as a tap)
    if (on) { IN.sk.add('ShiftLeft'); IN.shift = true; IN.fresh = G.char === 'c'; } else { IN.sk.clear(); IN.shift = false; IN.fresh = false; if (G.inc) S.incCast(); }
  }
  function moveTo(x, y) {
    const dx = x - P.x, dy = y - P.y, l = Math.hypot(dx, dy) || 1; let ux = dx / l, uy = dy / l;
    if (B.mv && B.t - B.mv[2] < 0.25 && ux * B.mv[0] + uy * B.mv[1] < -0.5) { ux = B.mv[0]; uy = B.mv[1]; } else if (!B.mv || ux * B.mv[0] + uy * B.mv[1] < 0.9) B.mv = [ux, uy, B.t];   // no dithering back and forth
    { const t = tt(P.x + ux * 0.9, P.y + uy * 0.9); if (t === T.PIT || t === T.SHRED) { clearIn(); return; } }   // never walk into a hole
    if (IN.mvx !== undefined && newApi()) { IN.mvx = ux; IN.mvy = uy; IN.u = IN.d = IN.l = IN.r = false; return; }
    IN.r = ux > 0.38; IN.l = ux < -0.38; IN.d = uy > 0.38; IN.u = uy < -0.38;
  }
  function threat() {   // something about to hit me? returns the direction to get out of the way
    for (const b of G.bullets) {
      if (b.own !== 'e') continue; const rx = P.x - b.x, ry = P.y - b.y, v2 = b.vx * b.vx + b.vy * b.vy || 1, t = (rx * b.vx + ry * b.vy) / v2;
      if (t < 0 || t > 0.42) continue; const cx = b.x + b.vx * t - P.x, cy = b.y + b.vy * t - P.y;
      if (Math.hypot(cx, cy) < 0.75) { const v = Math.sqrt(v2); let px = -b.vy / v, py = b.vx / v; if (px * cx + py * cy > 0) { px = -px; py = -py; } return { x: px, y: py, k: 'bullet' }; }
    }
    for (const e of G.enemies) {
      if (e.dead || e.kind === 'boss') continue; const d = D(e, P), ax = (P.x - e.x) / (d || 1), ay = (P.y - e.y) / (d || 1);
      if (e.kind === 'heavy' && e.wind > 0 && d < 2.6) return { x: ax, y: ay, k: 'slam' };
      if (e.kind === 'bomber' && e.arm > 0 && d < 3.2) return { x: ax, y: ay, k: 'bomb' };
      if (e.kind === 'shield' && (e.wind > 0 || e.dashT > 0) && d < 3) return { x: -Math.sin(e.ang), y: Math.cos(e.ang), k: 'bash' };
      if (e.kind === 'dasher' && (e.aimT > 0 && e.aimT < 0.3 || e.dashT > 0) && d < 12) { const c = Math.cos(e.dashA), s = Math.sin(e.dashA), along = (P.x - e.x) * c + (P.y - e.y) * s, off = -(P.x - e.x) * s + (P.y - e.y) * c; if (along > 0 && Math.abs(off) < 1.1) return { x: -s * Math.sign(off || 1), y: c * Math.sign(off || 1), k: 'wolf' }; }
      if ((e.kind === 'thug' || e.kind === 'split') && e.wind > 0 && d < 1.7 && G.char !== 'a') return { x: ax, y: ay, k: 'melee' };
      if (e.kind === 'roller' && d < 1.4 && G.char === 'c') return { x: ax, y: ay, k: 'roller' };
    }
    for (const f of G.fxs) if (f.k === 'tele' && !f.w) { const d = Math.hypot(P.x - f.x, P.y - f.y); if (d < f.r + 0.8) return { x: (P.x - f.x) / (d || 1), y: (P.y - f.y) / (d || 1), k: 'blast' }; }   // a drawn blast ring: get out
    for (const br of G.barrels) if (br.alive && br.fuse >= 0) { const d = Math.hypot(P.x - br.x, P.y - br.y); if (d < 3.4) return { x: (P.x - br.x) / (d || 1), y: (P.y - br.y) / (d || 1), k: 'keg' }; }
    const b = G.boss;
    if (b && !b.dead && b.atk && b.atk.k === 'slam' && b.atk.t > 0.6 && Math.hypot(P.x - b.atk.tx, P.y - b.atk.ty) < 3) { const d = Math.hypot(P.x - b.atk.tx, P.y - b.atk.ty) || 1; return { x: (P.x - b.atk.tx) / d, y: (P.y - b.atk.ty) / d, k: 'boss' }; }
    for (const s of G.shocks) { const d = Math.hypot(P.x - s.x, P.y - s.y); if (d - s.r > 0 && d - s.r < 0.9) return { x: 0, y: 0, k: 'shock' }; }
    return null;
  }
  const visibleFoe = e => !e.dead && !e.gone && e.kind !== 'boss' && !(e.kind === 'ghost' && !e.vis && G.char !== 'b');
  function think(dt) {
    B.t += dt; B.shT += dt; B.repath -= dt; clearIn();
    if (!P.alive) { shift(false); return; }
    const ch = G.char, foes = G.enemies.filter(e => !e.dead && !e.gone && e.kind !== 'boss'), boss = G.boss && !G.boss.dead && G.boss.state === 'fight' ? G.boss : null;
    // where to go
    let goal = null, tgt = null;
    if (G.cleared && !G.L.boss) { let bd = 1e9; for (const x of G.info.exits) { const d = Math.hypot(x.x - P.x, x.y - P.y); if (d < bd) { bd = d; goal = x; } } }
    else {
      let bd = 1e9; for (const e of foes) { let d = D(e, P); if (!los(P.x, P.y, e.x, e.y)) d += 6; if (e.kind === 'ghost' && !e.vis) d += 3; if (d < bd) { bd = d; tgt = e; } }
      if (boss && (!tgt || D(tgt, P) > 6)) tgt = boss;
      goal = tgt;
    }
    let wp = null;
    if (goal) {
      if (B.repath <= 0 || !B.path || B.goal !== goal) { B.path = bfs(goal.x, goal.y); B.repath = 0.25; B.goal = goal; B.pi = 0; }
      if (B.path) { while (B.pi < B.path.length - 1 && Math.hypot(B.path[B.pi][0] - P.x, B.path[B.pi][1] - P.y) < 0.45) B.pi++; wp = B.path[B.pi]; }
    }
    // case wards: holding SHIFT turns [abc] to air, letting go turns [ABC] to air
    let needUp = false, needLow = false;
    if (B.path) for (let k = B.pi; k < Math.min(B.path.length, B.pi + 3); k++) { const t = tt(B.path[k][0], B.path[k][1]); if (t === T.PLO) needUp = true; if (t === T.PUP) needLow = true; }
    const tOn = tt(P.x, P.y); if (tOn === T.PLO && B.sh) needUp = true;
    const dT = tgt ? D(tgt, P) : 99, seeT = tgt ? (tgt === boss ? true : los(P.x, P.y, tgt.x, tgt.y)) : false;
    const near = r => foes.filter(e => visibleFoe(e) && D(e, P) < r && los(P.x, P.y, e.x, e.y)).length;
    const keep = ch === 'a' ? 0.6 : ch === 'b' ? 3.6 : 3.0;
    // move
    const th = threat();
    if (th) {
      if (th.k === 'shock') { IN.rollP = P.rollCd <= 0; if (boss) moveTo(P.x + (P.x - boss.x), P.y + (P.y - boss.y)); }
      else { moveTo(P.x + th.x * 3, P.y + th.y * 3); if (P.rollCd <= 0 && (th.k !== 'melee' || ch === 'c')) { IN.rollP = true; } }
    } else if (tgt === boss && boss) {   // the CAPS LORD: touching him kills, so keep to his edge
      const ex = Math.max(0, Math.abs(P.x - boss.x) - boss.w / 2), ey = Math.max(0, Math.abs(P.y - boss.y) - boss.h / 2), edge = Math.hypot(ex, ey);
      const want = ch === 'a' ? (boss && tgt === boss ? 2.2 : 0.9) : 3.5;
      if (edge < want - 0.2) moveTo(P.x + (P.x - boss.x), P.y + (P.y - boss.y)); else if (edge > want + 0.6) moveTo(boss.x, boss.y);
      else moveTo(P.x - (P.y - boss.y), P.y + (P.x - boss.x));   // circle him
    } else if (wp) {
      if (tgt && seeT && dT < keep && tgt !== boss) { moveTo(P.x - (tgt.x - P.x), P.y - (tgt.y - P.y)); }
      else if (tgt && seeT && dT < keep + 1.2 && ch !== 'a') { /* hold */ }
      else moveTo(wp[0], wp[1]);
      if (tOn === T.CRACK && !(IN.u || IN.d || IN.l || IN.r || (IN.mvx || IN.mvy))) moveTo(wp[0], wp[1]);
    }
    // stuck? jiggle
    B.st = Math.hypot(P.x - B.lx, P.y - B.ly) < 0.02 && (IN.u || IN.d || IN.l || IN.r || IN.mvx || IN.mvy) ? B.st + dt : 0; B.lx = P.x; B.ly = P.y;
    if (B.st > 0.6) { B.path = null; B.repath = 0; const a = Math.random() * 6.28; moveTo(P.x + Math.cos(a) * 3, P.y + Math.sin(a) * 3); }
    // aim + attack
    if (tgt) { const lead = tgt === boss ? 0 : 0.12; S.lock(tgt.x + (tgt.vx || 0) * lead, tgt.y + (tgt.vy || 0) * lead); }
    const ghostHidden = tgt && tgt.kind === 'ghost' && !tgt.vis;
    if (tgt && seeT && !ghostHidden) {
      const bEdge = tgt === boss ? Math.hypot(Math.max(0, Math.abs(P.x - boss.x) - boss.w / 2), Math.max(0, Math.abs(P.y - boss.y) - boss.h / 2)) : dT;
      if (ch === 'a' && bEdge < (tgt === boss ? 2.9 : 1.5)) { IN.fireP = true; IN.fire = true; }
      if (ch === 'b' && dT < 7.5) { IN.fireP = true; IN.fire = true; }
      if (ch === 'c' && dT < 7 && !G.inc) { IN.fire = true; if (!P.boom && P.cd <= 0) IN.fireP = true; }   // no click while the pen is up (a click casts at once, as a tap)   // hold the click like a person: a click while the moon-blade is out calls it back
    }
    // SHIFT
    const mana = P.meter, capsOn = G.capsOn;
    if (capsOn) {   // the CAPS LORD's fight: hold SHIFT to be lowercase and hurt it
      shift(!!boss && D(boss, P) < 9);
      return;
    }
    if (needLow) { shift(false); return; }
    if (B.sh) {
      const hold = B.plan;
      if (needUp && mana > 3) return;
      if (ch === 'a') { if (newApi()) { if (B.shT > 0.12) shift(false); } else { if (B.shT > 0.05 && B.shT < 0.1) { IN.fireP = true; } if (B.shT > 0.18) shift(false); } }
      else if (ch === 'b') { if ((near(3.2) >= 1 && B.shT > 0.25) || B.shT > 1.4 || mana < 18 || (boss && Math.hypot(P.x - boss.x, P.y - boss.y) < 4.2)) { if (!newApi()) IN.fireP = true; shift(false); } else if (tgt && tgt !== boss) moveTo(tgt.x, tgt.y); }
      else if (ch === 'c') {
        if (newApi()) { const w = S.chargeWord && S.chargeWord(), I = G.inc; if ((w === hold && I && I.t >= 0.25) || (I && I.t > 3.2) || (!I && B.shT > 1.5) || (hold === 'ZAP' && I && I.t > 0.5 && !w)) shift(false); }   // judge by the pen's own clock (it may open late, after a cooldown)
        else shift(false);
      }
      return;
    }
    if (needUp && (mana > 20 || ch === 'c')) { shift(true); return; }   // the Conjurer goes CAPITAL for a ward even with no mana (a dry pen)
    if (ghostHidden && dT < 3.5 && mana > 25 && ch !== 'c') { shift(true); B.plan = 'ghost'; return; }
    if (ch === 'a' && mana >= 35 && tgt && seeT && dT > 2 && dT < 6.5 && (near(8) >= 2 || tgt.kind === 'gunner' || tgt.kind === 'watch' || tgt === boss)) { S.lock(tgt.x + (tgt.x - P.x) / dT * 0.9, tgt.y + (tgt.y - P.y) / dT * 0.9); shift(true); }
    else if (ch === 'b' && mana >= 40 && (near(3.2) >= 2 || (th && th.k === 'bullet' && P.rollCd > 0))) shift(true);
    else if (ch === 'c' && tgt && seeT) {
      const best = (w, c) => { const book = S.bookNow ? S.bookNow() : []; return book.some(s => s.w === w) && mana >= c; };
      let plan = null;
      if (near(5) >= 3 && best('FIRE', 26)) plan = 'FIRE';
      else if (near(9) >= 3 && best('BOOM', 30) && mana >= 50) plan = 'BOOM';
      else if (near(9) >= 3 && best('ICE', 30)) plan = 'ICE';
      else if ((tgt.kind === 'gunner' || tgt.kind === 'watch' || tgt.kind === 'ghost' || tgt.kind === 'shield' || tgt === boss || near(7) >= 2 || (mana >= 45 && dT < 7.5)) && best('ZAP', 15)) plan = 'ZAP';
      if (plan && B.castCd <= 0) {
        B.castCd = 1.2;
        if (newApi()) { B.plan = plan; if (S.pick) S.pick(plan); shift(true); }
        else if (S.spell) S.spell(plan, tgt.x, tgt.y);
      }
    }
    B.castCd -= dt;
  }
  function attempt(level, ch, maxT) {
    S.play(level, ch); G.god = false; G.titleT = 0;
    B = { t: 0, sh: false, shT: 0, repath: 0, path: null, pi: 0, st: 0, lx: P.x, ly: P.y, castCd: 0, plan: null };
    const dt = 1 / 60; let res = 'timeout';
    for (let i = 0; i < maxT * 60; i++) {
      think(dt); S.sim(dt);
      if (G.state === 'dead' || (!P.alive && G.deadT > 0.85)) { res = 'dead'; break; }
      if (G.state === 'results' || G.state === 'ending' || (G.L.boss && G.endT > 0)) { res = 'clear'; break; }
    }
    shift(false); clearIn(); S.lock();
    const grade = res === 'clear' && document.getElementById('rGrade') ? document.getElementById('rGrade').textContent : '';
    return { res, t: +G.lt.toFixed(1), kills: G.kills, total: G.total, killer: G.killer, score: Math.round(G.score), grade, casts: G.casts, ups: G.ups };
  }
  function run(level, ch, runs, maxT) {
    const out = { level, ch, name: G.L ? S.LEVELS[level].name : '', attempts: [] };
    for (let r = 0; r < runs; r++) {
      const a = attempt(level, ch, maxT); out.attempts.push(a);
      if (a.res === 'clear') break;
    }
    const cl = out.attempts.find(a => a.res === 'clear');
    out.cleared = !!cl; out.tries = out.attempts.length; out.deaths = out.attempts.filter(a => a.res === 'dead').map(a => a.killer);
    out.time = cl ? cl.t : null; out.grade = cl ? cl.grade : null;
    S.play(level, ch); G.state = 'title';
    return out;
  }
  // step(): one bot frame, for the real-time screenshot mode
  function begin(level, ch) { S.play(level, ch); G.god = false; G.titleT = 1; B = { t: 0, sh: false, shT: 0, repath: 0, path: null, pi: 0, st: 0, lx: P.x, ly: P.y, castCd: 0, plan: null }; }
  return { run, attempt, think, begin, bfs, threat, get B() { return B; } };
})();
`;

// ---------------- commands ----------------
async function screens() {
  const mobile = !!opt.mobile, tag = mobile ? 'm_' : '';
  const { browser, page, errors } = await boot(mobile);
  await shot(page, tag + 'title');
  const go = async (js, name, wait = 500) => { await page.evaluate(js); await page.waitForTimeout(wait); await shot(page, tag + name); };
  await go(`(()=>{ const b=document.getElementById('mPlay'); if(b) b.click(); else if(__SH.toSelect) __SH.toSelect(); })()`, 'select');
  await go(`(()=>{ if(__SH.toIssues) __SH.toIssues(); else document.getElementById('mChapters').click(); })()`, 'chapters');
  await go(`(()=>{ __SH.play(0,'a'); __SH.G.titleT=3; })()`, 'hud_start', 900);
  await go(`(()=>{ __SH.pause ? __SH.pause(true) : null; })()`, 'pause');
  await go(`(()=>{ __SH.pause && __SH.pause(false); __SH.play(1,'b'); __SH.G.god=false; const e=__SH.G.enemies.find(e=>!e.dead); __SH.tp(e.x-1.2,e.y); e.state='chase'; e.ang=Math.PI; __SH.sim(2.2); })()`, 'dead', 900);
  await go(`(()=>{ __SH.play(0,'c'); __SH.god(); __SH.killAll(); __SH.sim(1.2); __SH.tp(1.5,1.5); __SH.sim(0.2); })()`, 'results', 1400);
  await go(`(()=>{ if(__SH.toEnding){ __SH.play(9,'a'); __SH.toEnding(); } })()`, 'ending', 900);
  console.log(JSON.stringify({ errors }, null, 1));
  await browser.close();
}
async function shots() {
  const level = +(pos[1] || 0), ch = pos[2] || 'a', every = +(opt.every || 1.5), maxT = +(opt.max || 60), mobile = !!opt.mobile;
  const { browser, page, errors } = await boot(mobile);
  await page.evaluate(([l, c]) => { BOT.begin(l, c); if (__SH.freeze) __SH.freeze(true); }, [level, ch]);
  let t = 0, n = 0, res = null;
  while (t < maxT) {
    res = await page.evaluate(([every]) => { const dt = 1 / 60; for (let i = 0; i < every * 60; i++) { BOT.think(dt); __SH.sim(dt); if (__SH.G.state !== 'play') break; } return __SH.state(); }, [every]);
    t += every; await page.waitForTimeout(120); await shot(page, `L${level}_${ch}_${String(n++).padStart(2, '0')}`);
    if (res.state !== 'play') break;
  }
  console.log(JSON.stringify({ final: { state: res.state, alive: res.alive, kills: res.kills, total: res.total, lt: res.lt, killer: res.killer }, errors }, null, 1));
  await browser.close();
}
async function bot() {
  const lv = !pos[1] || pos[1] === 'all' ? [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] : pos[1].split(',').map(Number);
  const chs = !pos[2] || pos[2] === 'all' ? ['a', 'b', 'c'] : pos[2].split(',');
  const runs = +(opt.runs || 6), maxT = +(opt.max || 150);
  const { browser, page, errors } = await boot(false);
  if (await page.evaluate(() => !!__SH.freeze)) await page.evaluate(() => __SH.freeze(true));
  const all = [];
  for (const c of chs) for (const l of lv) {
    const r = await page.evaluate(([l, c, runs, maxT]) => BOT.run(l, c, runs, maxT), [l, c, runs, maxT]);
    all.push(r);
    console.log(`L${l} ${c}  ${r.cleared ? 'CLEAR' : 'FAIL '} tries=${r.tries} time=${r.time} grade=${r.grade}  deaths: ${r.deaths.join(' | ')}`);
  }
  fs.writeFileSync(path.join(OUT, 'bot.json'), JSON.stringify(all, null, 1));
  console.log(JSON.stringify({ errors: errors.slice(0, 10) }));
  await browser.close();
}
async function evalCmd() {
  const { browser, page, errors } = await boot(!!opt.mobile);
  try { console.log(JSON.stringify(await page.evaluate('(()=>{' + pos[1] + '})()'), null, 1)); } catch (e) { console.log('EVAL ERROR', String(e).slice(0, 800)); }
  if (opt.shot) { await page.waitForTimeout(+opt.wait || 400); await shot(page, opt.shot); }
  console.log(JSON.stringify({ errors }));
  await browser.close();
}
const MECH = {
  slash_kills: `__SH.play(0,'a');__SH.god();const e=__SH.G.enemies.find(e=>e.kind==='thug');e.state='idle';e.spd=0;__SH.tp(e.x-1,e.y);__SH.sim(0.05);__SH.lock(e.x,e.y);__SH.IN.fireP=true;__SH.sim(0.3);return e.dead;`,
  thug_kills_player: `__SH.play(0,'a');__SH.G.god=false;const e=__SH.G.enemies.find(e=>e.kind==='thug');__SH.tp(e.x-1.4,e.y);e.ang=Math.PI;e.state='chase';__SH.sim(3);return !__SH.P.alive;`,
  door_stun: `__SH.play(0,'a');__SH.god();const d=__SH.G.doors.find(d=>d.base!==0);const e=__SH.G.enemies.find(e=>e.kind==='thug');e.x=d.hx+0.9;e.y=d.hy+0.55;e.ang=0;e.tang=0;e.state='idle';e.pat='idle';e.spd=0;__SH.tp(d.hx-2.2,d.hy+0.5);__SH.IN.r=true;let st=false;for(let i=0;i<14;i++){__SH.sim(0.05);st=st||e.state==='stun'||e.dead;}__SH.IN.r=false;return st;`,
  b_axes_kill: `__SH.play(1,'b');__SH.god();const e=__SH.G.enemies.find(e=>e.kind==='gunner');e.state='idle';e.spd=0;__SH.tp(e.x-2.5,e.y);__SH.sim(0.05);__SH.lock(e.x,e.y);__SH.IN.fireP=true;__SH.sim(0.5);return e.dead;`,
  c_blade_kill: `__SH.play(0,'c');__SH.god();const e=__SH.G.enemies.find(e=>e.kind==='thug');e.state='idle';e.spd=0;__SH.tp(e.x-3.5,e.y);__SH.sim(0.05);__SH.lock(e.x,e.y);__SH.IN.fireP=true;__SH.sim(1.2);return e.dead;`,
  conveyor_shift: `__SH.play(3,'b');__SH.god();const e=__SH.G.enemies.find(e=>e.kind==='split'&&e.y<6&&e.x<22);e.state='idle';e.pat='idle';e.spd=0;__SH.tp(12,9.5);__SH.sim(0.3);const x0=e.x;__SH.sim(0.5);return e.x>x0+1;`,
  wards_squish: `__SH.play(4,'a');__SH.god();const e=__SH.G.enemies.find(e=>e.kind==='shield'&&Math.abs(e.x-20.5)<1&&Math.abs(e.y-4.5)<1);e.spd=0;__SH.tp(12,8);__SH.sim(0.05);__SH.P.meter=100;if(__SH.shiftKey){__SH.shiftKey(true);__SH.sim(0.6);__SH.lock(__SH.P.x,__SH.P.y);__SH.shiftKey(false);}else{__SH.capital(99);__SH.sim(0.6);__SH.capital(0);}__SH.sim(0.3);return e.dead;`,
  barrel_chain: `__SH.play(5,'a');__SH.god();const n0=__SH.G.barrels.filter(b=>b.alive).length;const b=__SH.G.barrels.find(b=>Math.abs(b.x-6.5)<0.1&&Math.abs(b.y-3.5)<0.1);__SH.tp(b.x-1.2,b.y);__SH.sim(0.05);__SH.lock(b.x,b.y);__SH.IN.fireP=true;__SH.sim(2.0);return __SH.G.barrels.filter(b=>b.alive).length<n0-1;`,
  time_mech: `__SH.play(6,'a');__SH.god();__SH.sim(0.5);const still=__SH.G.ts;__SH.IN.d=true;__SH.sim(0.5);const moving=__SH.G.ts;__SH.IN.d=false;return still<0.3&&moving>0.6;`,
  crack_crumbles: `__SH.play(7,'a');__SH.god();__SH.tp(16.5,5.5);__SH.sim(1.2);return __SH.WD.t[5*__SH.WD.w+16]===11;`,
  ghost_needs_caps: `__SH.play(8,'a');__SH.god();const e=__SH.G.enemies.find(e=>e.kind==='ghost');e.spd=0;__SH.tp(e.x-1.2,e.y);__SH.sim(0.05);return !e.vis;`,
  boss_fight_starts: `__SH.play(9,'a');__SH.god();__SH.sim(3);return __SH.G.boss.state==='fight';`,
  clear_exit: `__SH.play(0,'a');__SH.god();__SH.killAll();__SH.sim(1.5);const cl=__SH.G.cleared;__SH.tp(1.5,1.5);__SH.sim(0.3);return cl&&__SH.G.state==='results';`,
};
async function mech() {
  const { browser, page, errors } = await boot(false);
  if (await page.evaluate(() => !!__SH.freeze)) await page.evaluate(() => __SH.freeze(true));
  let fail = 0;
  for (const [k, js] of Object.entries(MECH)) {
    let r; try { r = await page.evaluate('(()=>{' + js + '})()'); } catch (e) { r = 'ERR ' + String(e).slice(0, 300); }
    if (r !== true) fail++;
    console.log((r === true ? 'PASS ' : 'FAIL ') + k + (r === true ? '' : '  -> ' + JSON.stringify(r)));
  }
  console.log(JSON.stringify({ fail, errors }));
  await browser.close();
  if (fail) process.exitCode = 1;
}
// touch: emulate a phone, press the on-screen sticks through CDP touch events
async function touch() {
  const { browser, page, errors } = await boot(true);
  const cdp = await page.context().newCDPSession(page);
  const vp = page.viewportSize();
  const T = async (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map((p, i) => ({ x: p[0], y: p[1], id: p[2] ?? i })) });
  await T('touchStart', [[vp.width / 2, vp.height / 2]]); await T('touchEnd', []); await page.waitForTimeout(500);
  await shot(page, 'touch_0_after_tap');
  const st = await page.evaluate(() => __SH.G.state);
  if (st === 'select') { const r = await page.evaluate(() => { const el = document.querySelector('[data-c="b"]'); const b = el.getBoundingClientRect(); return [b.x + b.width / 2, b.y + b.height / 2]; }); await T('touchStart', [r]); await T('touchEnd', []); await page.waitForTimeout(800); }
  await shot(page, 'touch_1_play');
  await page.evaluate(() => { __SH.god(); if (__SH.freeze) __SH.freeze(false); });
  const p0 = await page.evaluate(() => [__SH.P.x, __SH.P.y]);
  // left stick: drag right
  const lx = vp.width * 0.18, ly = vp.height * 0.7;
  await T('touchStart', [[lx, ly, 1]]); for (let i = 1; i <= 6; i++) { await T('touchMove', [[lx + i * 10, ly, 1]]); await page.waitForTimeout(30); }
  await page.waitForTimeout(700); await shot(page, 'touch_2_move');
  const p1 = await page.evaluate(() => [__SH.P.x, __SH.P.y]);
  await T('touchEnd', []);
  // right stick: aim + fire
  const rx = vp.width * 0.72, ry = vp.height * 0.55;
  await T('touchStart', [[rx, ry, 2]]); for (let i = 1; i <= 5; i++) { await T('touchMove', [[rx - i * 9, ry - i * 3, 2]]); await page.waitForTimeout(30); }
  await page.waitForTimeout(500); await shot(page, 'touch_3_aim');
  const fired = await page.evaluate(() => ({ cd: __SH.P.cd, bullets: __SH.G.bullets.length, fire: __SH.IN.fire }));
  await T('touchEnd', []);
  // the SHIFT button
  const sb = await page.evaluate(() => { const el = document.getElementById('tShift'); if (!el) return null; const b = el.getBoundingClientRect(); return [b.x + b.width / 2, b.y + b.height / 2]; });
  let up = null;
  if (sb) { await page.evaluate(() => { __SH.P.meter = 100; }); await T('touchStart', [[sb[0], sb[1], 3]]); await page.waitForTimeout(400); up = await page.evaluate(() => __SH.P.upper); await shot(page, 'touch_4_shift'); await T('touchMove', [[sb[0] - 60, sb[1] - 30, 3]]); await page.waitForTimeout(200); await T('touchEnd', []); await page.waitForTimeout(400); await shot(page, 'touch_5_release'); }
  console.log(JSON.stringify({ state: st, moved: +(p1[0] - p0[0]).toFixed(2), fired, shiftButton: !!sb, upperWhileHeld: up, errors }, null, 1));
  await browser.close();
}
const CMDS = { screens, shots, bot, eval: evalCmd, mech, touch };
if (!CMDS[cmd]) { console.log('unknown command', cmd); process.exit(2); }
await CMDS[cmd]();
