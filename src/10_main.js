// ===== input, camera, states, HUD, loop =====
const IN = { u: false, d: false, l: false, r: false, shift: false, sk: new Set(), down: new Set(), buf: [], fresh: false, castBuf: false, fire: false, fireP: false, rollP: false, mx: innerWidth / 2, my: innerHeight / 2, wx: 0, wy: 0 };
const KEYMAP = { KeyW: 'u', ArrowUp: 'u', KeyS: 'd', ArrowDown: 'd', KeyA: 'l', ArrowLeft: 'l', KeyD: 'r', ArrowRight: 'r' };
const SHIFTKEYS = new Set(['ShiftLeft', 'ShiftRight', 'KeyQ']);
const QUIPS = ['you have been backspaced.', 'a lowercase mistake.', 'a typo in the prophecy.', 'ctrl+z is R.', 'mind the kerning.', 'the bards will misspell your name.', 'autocorrect could not save you.'];

addEventListener('keydown', e => {
  const c = e.code, tg = e.target;
  if (G.state !== 'play' && tg && (tg.tagName === 'INPUT' || tg.tagName === 'BUTTON') && ['Enter', 'Space', 'Tab', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(c)) return;   // a focused menu control handles its own keys
  if (!AU.on || !MUS.on) wake();
  IN.down.add(c);
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab', 'Backspace'].includes(c)) e.preventDefault();
  const letter = /^[a-zA-Z]$/.test(e.key || '') ? e.key.toUpperCase() : /^Key[A-Z]$/.test(c) ? c.slice(3) : '';   // the typed letter follows the keyboard layout, movement follows key position
  const play = G.state === 'play';
  if (play && G.inc) {   // spell time: every key belongs to the word, W A S D included
    if (c === 'ShiftLeft' || c === 'ShiftRight') { IN.sk.add(c); IN.shift = true; return; }
    if (e.repeat && c !== 'Backspace') return;
    if (letter && !(c === 'KeyQ' && IN.sk.has('KeyQ'))) incType(letter);
    else if (c === 'Backspace') incBack(); else if (c === 'Enter' || c === 'Space' || c === 'Tab') incCast(); else if (c === 'Escape') incCancel();
    return;
  }
  if (SHIFTKEYS.has(c)) {
    const was = IN.sk.size > 0; IN.sk.add(c); IN.shift = true;
    if (!was && !e.repeat) {
      if (play && P.alive && !G.capsOn) { IN.fresh = G.char === 'c'; if (!P.upper && P.meter < upMin() && G.freeCaps <= 0 && lim('nomana', 600)) { burst(P.x, P.y - 1.6, 'NO MANA', 0.5, [0.6, 0.6, 0.7, 1], WHT, { dy: 0.4 }); SFX.fizzle(); } }
      onShiftPress();
    }
    return;
  }
  // ⇧ is down and the scroll is about to open (still turning CAPITAL): keep the letters, never drop or walk them
  if (play && P.alive && letter && IN.shift && IN.fresh && !G.capsOn) { if (!e.repeat) IN.buf.push([letter, G.time]); return; }
  if (KEYMAP[c]) IN[KEYMAP[c]] = true;
  if (e.repeat) return;
  if (c === 'Space') IN.rollP = true;
  onKey(c);
});
addEventListener('keyup', e => {
  const c = e.code; IN.down.delete(c); if (KEYMAP[c]) IN[KEYMAP[c]] = false;
  if (SHIFTKEYS.has(c)) {
    IN.sk.delete(c); IN.shift = IN.sk.size > 0;
    if (!IN.shift) {   // letting go casts the word right now and leaves you CAPITAL for a moment
      if (G.state === 'play' && !G.capsOn && P.alive) { if (G.inc) incCast(); else if (IN.fresh && IN.buf.length) { G.linger = 0.3; IN.castBuf = true; } }   // typed and let go before the book even opened: open it, cast
      IN.fresh = false;
    }
  }
});
addEventListener('blur', () => { if (G.inc) incCancel(); IN.sk.clear(); IN.down.clear(); IN.buf.length = 0; IN.fresh = IN.castBuf = false; IN.shift = IN.fire = IN.u = IN.d = IN.l = IN.r = false; if (G.state === 'play') pause(true); });
addEventListener('mousemove', e => { IN.mx = e.clientX; IN.my = e.clientY; });
// browsers only start audio after a gesture: the first click or key anywhere wakes it and the menu tune
function wake() { auInit(); if (['title', 'select', 'issues'].includes(G.state) && (!MUS.on || MUS.cfg !== MENU_MUSIC)) musPlay(MENU_MUSIC); }
addEventListener('pointerdown', () => { if (!AU.on || !MUS.on) wake(); }, true);
addEventListener('mouseup', e => { if (e.button === 0) IN.fire = false; });
addEventListener('contextmenu', e => e.preventDefault());
const hudFit = () => { $('hud').style.zoom = clamp(Math.min(innerWidth / 1280, innerHeight / 720), 0.72, 2); };
addEventListener('resize', () => { if (R.gl) glResize(); hudFit(); }); hudFit();

function onShiftPress() {
  if (G.state === 'title') startGame();
  else if (G.state === 'intro') beginPlay();
  else if (G.state === 'results' && G.time - G.resAt > 0.9) nextIssue();
}
function onKey(c) {
  switch (G.state) {
    case 'title': if (c === 'Enter' || c === 'Space') startGame(); break;
    case 'select': if (c === 'KeyA' || c === 'Digit1') choose('a'); else if (c === 'KeyB' || c === 'Digit2') choose('b'); else if (c === 'KeyC' || c === 'Digit3') choose('c'); else if (c === 'Escape') toTitle(); break;
    case 'issues': if (c === 'Enter' || c === 'Space') playNext(); else if (/^Digit\d$/.test(c)) { const n = +c.slice(5); toIntro(n === 0 ? 9 : n - 1); } else if (c === 'Escape') toTitle(); break;
    case 'intro': if (c === 'Enter' || c === 'Space') beginPlay(); else if (c === 'Escape') toIssues(); break;
    case 'play': if (c === 'KeyR') restart(); else if (c === 'Escape' || c === 'KeyP') pause(true); break;
    case 'dead': if (c === 'KeyR' || c === 'Enter' || c === 'Space') restart(); else if (c === 'Escape') toIssues(); break;
    case 'results': if (G.time - G.resAt < 0.9) break; if (c === 'Enter' || c === 'Space') nextIssue(); else if (c === 'KeyR') restart(); else if (c === 'Escape') toIssues(); break;
    case 'paused': if (c === 'Escape' || c === 'KeyP') pause(false); else if (c === 'KeyR') { pause(false); restart(); } break;
    case 'ending': if (c === 'Enter' || c === 'Space' || c === 'Escape') toIssues(); break;
  }
}
$('gl').addEventListener('mousedown', e => {
  if (G.state !== 'play') return;
  if (G.inc) { if (e.button === 0) incCast(); else if (e.button === 2) incCancel(); return; }
  if (e.button === 0) { IN.fire = true; IN.fireP = true; } else if (e.button === 2) IN.rollP = true;
});
$('mPlay').onclick = () => startGame();
$('mChapters').onclick = () => { auInit(); SFX.ui(); toIssues(); };
$('bMenu').onclick = () => { SFX.ui(); toTitle(); };
$('intro').addEventListener('click', () => beginPlay());
$('dead').addEventListener('click', () => restart());
$('results').addEventListener('click', () => { if (G.time - G.resAt > 0.9) nextIssue(); });
document.querySelectorAll('.char').forEach(el => el.addEventListener('click', () => choose(el.dataset.c)));
$('bChar').onclick = () => { SFX.ui(); toSelect(); };
$('bPlay').onclick = () => playNext();
$('rIssues').onclick = () => toIssues(); $('rRetry').onclick = () => restart(); $('rNext').onclick = () => nextIssue();
$('pResume').onclick = () => pause(false); $('pRestart').onclick = () => { pause(false); restart(); }; $('pIssues').onclick = () => { pause(false); toIssues(); };
$('pMenu').onclick = () => { pause(false); toTitle(); };
// music + sounds sliders (main menu and pause share them)
function volSync() { document.querySelectorAll('input[data-vol]').forEach(el => { const v = AU.vol[el.dataset.vol]; el.value = v; el.style.setProperty('--p', v + '%'); el.nextElementSibling.textContent = v; }); }
document.querySelectorAll('input[data-vol]').forEach(el => el.addEventListener('input', () => {
  const k = el.dataset.vol; auInit(); auVol(k, +el.value); volSync();
  if (k === 'sfx' && lim('volp', 80)) SFX.ui();
}));
volSync();
$('eIssues').onclick = () => toIssues();

// --- screens
const SCREENS = ['boot', 'title', 'select', 'issues', 'intro', 'dead', 'results', 'pause', 'ending'];
function show(id) {
  for (const s of SCREENS) $(s).classList.toggle('on', s === id);
  const inPlay = ['play', 'dead', 'paused'].includes(G.state);
  $('hud').classList.toggle('on', inPlay);
  $('ui').classList.toggle('playing', inPlay);
  if (!id && document.activeElement && document.activeElement !== document.body) document.activeElement.blur();   // a menu button must not keep the keyboard during play
}
function toTitle() {   // the main menu, over a drifting view of chapter I
  G.state = 'title'; G.paused = false; G.inc = null; loadLevel(0);
  show('title'); volSync(); if (AU.on && (!MUS.on || MUS.cfg !== MENU_MUSIC)) musPlay(MENU_MUSIC);
}
function startGame() { auInit(); musPlay(MENU_MUSIC); SFX.ui(); toSelect(); }
function toSelect() { G.state = 'select'; musPreload(LEVELS[Math.max(0, LEVELS.findIndex((_, k) => !G.done[k]))].music); show('select'); document.querySelectorAll('.char').forEach(el => el.classList.toggle('sel', el.dataset.c === G.char)); }
function choose(c) { G.char = c; store.set('char', c); auInit(); SFX.shiftOn(); playNext(); }
function toIssues() {
  G.state = 'issues'; G.paused = false;
  if (!MUS.on || (MUS.cfg !== MENU_MUSIC)) musPlay(MENU_MUSIC);
  const g = $('issueGrid'); g.textContent = '';
  LEVELS.forEach((L, i) => {
    const el = document.createElement('button'); el.className = 'ch';
    const mk = (c, t) => { const x = document.createElement('span'); x.className = c; x.textContent = t; return x; };
    const d = G.done[i];
    el.append(mk('n', L.num + '.'), mk('t', L.name), mk('dots', ''), mk('m', L.mech), mk('g', d ? d.g : '·'));
    el.onclick = () => { auInit(); SFX.ui(); toIntro(i); };
    g.append(el);
  });
  show('issues');
}
function playNext() { let i = LEVELS.findIndex((_, k) => !G.done[k]); if (i < 0) i = 0; toIntro(i); }
function toIntro(i) {   // no briefing card: load the chapter and play; its name flashes over the action for a moment
  loadLevel(i); G.state = 'play'; G.paused = false; show(null); auInit(); musPlay(G.L.music); SFX.ui(); IN.fire = false; P.upCd = 0.4; G.titleT = G.char === 'c' && bookNew().length ? 5.5 : 3.4;
  if (LEVELS[i + 1]) musPreload(LEVELS[i + 1].music);
}
function beginPlay() { }
function restart() { loadLevel(G.lvl); G.state = 'play'; G.paused = false; show(null); IN.fire = false; if (!MUS.on || MUS.cfg !== G.L.music) musPlay(G.L.music); }
function pause(on) {
  if (on && G.state === 'play') { if (G.inc) incCancel(); G.state = 'paused'; G.paused = true; show('pause'); volSync(); }
  else if (!on && G.state === 'paused') { G.state = 'play'; G.paused = false; show(null); }
}
const escH = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function tombHTML() { return 'slain by ' + escH(G.killer || 'a typo'); }
function toDead() { G.state = 'dead'; G.msgT = 0; G.inc = null; $('tomb').innerHTML = tombHTML(); show('dead'); }
function openExit() {
  G.exitOpen = true; figBurst(P.x, P.y - 2.6, 'CLEAR', 0.24, [1, 1, 0.7], [1, 0.6, 0.1], 1.4); SFX.clear(); G.slowT = Math.max(G.slowT, 0.8); flash(0.2, [1, 1, 0.8]);
  if (P.upper) goLower(false);
}
function levelComplete() {
  G.state = 'results'; G.inc = null; G.resAt = G.time;
  const par = 25 + G.total * 7, tb = Math.max(0, Math.round((par - G.lt) * 30)), final = G.score + tb;
  const ratio = final / Math.max(1, G.total * 260);
  const grade = ratio >= 1.7 ? 'A+' : ratio >= 1.25 ? 'A' : ratio >= 0.9 ? 'B' : ratio >= 0.6 ? 'C' : 'D';
  $('rStats').textContent = `${fmtInt(final)}  ·  ${G.lt.toFixed(1)}s`;
  $('rGrade').textContent = grade;
  const prev = G.done[G.lvl]; if (!prev || final > prev.s) { G.done[G.lvl] = { g: grade, s: final }; store.set('done', G.done); }
  show('results'); SFX.clear(); if (P.upper) goLower(false);
}
function nextIssue() { if (G.lvl < LEVELS.length - 1) toIntro(G.lvl + 1); else toIssues(); }
function toEnding() {
  G.state = 'ending'; G.done[G.lvl] = { g: 'A+', s: G.score }; store.set('done', G.done);
  $('eStats').textContent = `Deleted by ${CH[G.char].name} ${G.char.toUpperCase()} in ${G.lt.toFixed(1)}s, ${G.casts} words cast in the final fight. Deaths along the way: ${G.deaths}.`;
  show('ending'); musPlay(MENU_MUSIC);
}

// --- level setup
function loadLevel(i) {
  G.lvl = i; G.L = LEVELS[i]; IN.buf.length = 0; IN.fresh = IN.castBuf = false;
  const info = parseLevel(i); G.info = info;
  glLevel(WD.w, WD.h);
  Object.assign(G, { enemies: [], bullets: [], parts: [], fxs: [], dyn: [], delayed: [], shocks: [], rips: [], runes: [], spells: [], inc: null, freeCaps: 0, lastWord: '', killer: '', casts: 0, runeCd: 0, linger: 0, stopT: 0, castT: 0, lamps: info.lamps, boss: null, capsOn: false, cleared: false, exitOpen: false, score: 0, combo: 0, comboT: 0, maxCombo: 0, kills: 0, lt: 0, ups: 0, slowT: 0, hitstop: 0, endT: 0, flowDirty: true, ts: 1, deadT: 0, msgT: 0 });
  for (const s of info.spawns) { if (s.k === 'boss') bossInit(s.x, s.y); else spawnEnemy(s.k, s.x, s.y); }
  G.total = G.enemies.filter(e => e.kind !== 'boss').length;
  for (const e of G.enemies) if (e.kind !== 'boss' && dist(e.x, e.y, info.start.x, info.start.y) < 9) { e.ang = Math.atan2(e.y - info.start.y, e.x - info.start.x); e.tang = e.ang; }
  doorsInit(info.doors); barrelsInit(info.barrels);
  playerReset(info.start.x, info.start.y);
  G.cam.x = info.start.x; G.cam.y = info.start.y; G.cam.trauma = 0; G.cam.punch = 0; G.camSnap = true;
  glUpload(R.mapTex, WD.w, WD.h, WD.u8); glUpload(R.decalTex, WD.dW, WD.dH, WD.dec); WD.mapDirty = WD.decDirty = false;
  if (G.L.boss) G.total = 0;
  const learnt = G.char === 'c' ? bookNew() : [];   // the Conjurer learns a spell in some chapters: it is announced with the chapter's name
  $('hTitle').innerHTML = `${escH(G.L.num)} · ${escH(G.L.name)}<small>${escH(G.L.mech)}</small>` + learnt.map(s => `<small class="ns">new spell ▸ ${s.w} · ${escH(s.tag)}</small>`).join('');
  G.titleT = 0; for (const k in HUD) delete HUD[k];
}
function playerLit() {
  if (!G.L.blind) return 1;
  let L = 0;
  for (const l of G.lamps) { const d = dist(l.x, l.y, P.x, P.y); if (d < 7.5 && los(l.x, l.y, P.x, P.y)) L += (1 - d / 7.5) ** 2 * 1.4; }
  for (const d of G.dyn) { const dd = dist(d.x, d.y, P.x, P.y); if (dd < d.rad) L += (1 - dd / d.rad) * d.int * (1 - d.t / d.life); }
  for (const e of G.enemies) if (!e.dead && e.kind === 'watch' && e.state !== 'stun') { const dx = P.x - e.x, dy = P.y - e.y, d = Math.hypot(dx, dy); if (d < 9.5 && Math.abs(angN(Math.atan2(dy, dx) - e.ang)) < 0.42 && los(e.x, e.y, P.x, P.y)) L += 1.2; }
  if (P.upper) L += 1.5;
  return L;
}

// --- update
function gameUpdate(rdt) {
  if (G.hitstop > 0) { G.hitstop -= rdt; return; }
  G.lt += rdt;
  let ts = 1, ps = 1;
  if (P.alive && P.upper && G.char === 'a') { ts = 0.3; ps = 0.92; }
  else if (P.alive && P.upper && G.char === 'c') { ts = 0.6; ps = 0.92; }
  if (G.L.timeMech && P.alive && !P.upper) {
    const sp = Math.hypot(P.vx, P.vy) / CH[G.char].speed, act = G.castT > 0 ? 1 : (P.cd > 0 || P.dash || P.roll > 0 || P.bite || (P.boom && P.boom.out)) ? 0.6 : 0;
    ts *= clamp(0.05 + Math.max(sp, act), 0.05, 1);
  }
  if (G.slowT > 0) { G.slowT -= rdt; ts *= 0.3; }
  if (G.inc && !incCan()) incCancel();
  if (G.stopT > 0) { G.stopT -= rdt; ts = Math.min(ts, 0.04); }   // STOP: the world waits, you do not
  if (G.inc) { ts = Math.min(ts, INC_TS); ps = INC_TS; G.inc.t += rdt; if (G.inc.t >= G.inc.max) { incCast(); IN.fresh = false; } }
  if (G.freeCaps > 0) G.freeCaps -= rdt;
  G.ts = ts; G.pScale = ps;
  const wdt = rdt * ts;
  waveUpdate(rdt);
  P.lit = playerLit();
  playerUpdate(rdt);
  if (IN.buf.length) {   // letters typed a moment too early
    if (G.time - IN.buf[0][1] > 0.9 || !P.alive || G.capsOn) { IN.buf.length = 0; IN.castBuf = false; }
    else if (G.inc || (P.upper && incOpen())) { for (const [L] of IN.buf) incType(L); IN.buf.length = 0; if (IN.castBuf) { IN.castBuf = false; incCast(); } }
  }
  G.flowT -= rdt; const ftx = Math.floor(P.x), fty = Math.floor(P.y);
  if (G.flowDirty || G.flowT <= 0 || ftx !== G.ftx || fty !== G.fty) { flowBuild(P.x, P.y); G.flowDirty = false; G.flowT = 0.5; G.ftx = ftx; G.fty = fty; }
  enemiesUpdate(wdt); bulletsUpdate(wdt); doorsUpdate(wdt); barrelsUpdate(wdt); shocksUpdate(wdt); delayedUpdate(wdt); partsUpdate(wdt); runesUpdate(rdt); worldTimers(wdt);
  G.comboT -= rdt; if (G.comboT <= 0) G.combo = 0;
  if (!G.cleared && !G.L.boss && !G.enemies.some(e => !e.dead && e.kind !== 'boss')) { G.cleared = true; openExit(); }
  if (!P.alive) { G.deadT += rdt; if (G.deadT > 0.9 && G.state === 'play') toDead(); }
  if (G.endT > 0) { G.endT += rdt; if (G.endT > 2.4 && G.state === 'play') toEnding(); }
}
function demoUpdate(rdt) {
  G.demoT -= rdt;
  if (G.demoT <= 0 && G.state !== 'intro') { G.demoT = 2.6; startWave(G.cam.x + rnd(-6, 6), G.cam.y + rnd(-4, 4), WAVE.state ? 0 : 1); }
  waveUpdate(rdt);
  for (const e of G.enemies) { e.bob += rdt * 2; if (e.kind === 'ghost') e.vis = tileSh(e.x, e.y) === 1; }
  partsUpdate(rdt * 0.5);
}
function camUpdate(rdt) {
  const c = G.cam, live = ['play', 'dead', 'paused', 'results'].includes(G.state);
  let tx, ty;
  if (live || G.state === 'intro') {
    tx = P.x; ty = P.y;
    if (G.state === 'play' && P.alive) { tx += clamp(IN.wx - P.x, -14, 14) * 0.28; ty += clamp(IN.wy - P.y, -9, 9) * 0.28; }
    const B = G.boss; if (B && !B.dead && B.state !== 'dying' && P.alive && live) { const dx = B.x - P.x, dy = B.y - P.y; if (dx * dx + dy * dy < 22 * 22) { tx += clamp(dx, -10, 10) * 0.3; ty += clamp(dy, -8, 8) * 0.3; } }
  } else { tx = WD.w / 2 + Math.sin(G.time * 0.11) * WD.w * 0.28; ty = WD.h / 2 + Math.sin(G.time * 0.07 + 1) * WD.h * 0.22; }
  { const hw = R.W / 2 / (c.zoom || 60), hh = R.H / 2 / (c.zoom || 60), m = 2.2;
    tx = WD.w + 2 * m < hw * 2 ? WD.w / 2 : clamp(tx, hw - m, WD.w - hw + m);
    ty = WD.h + 2 * m < hh * 2 ? WD.h / 2 : clamp(ty, hh - m, WD.h - hh + m); }
  if (G.camSnap) { c.x = tx; c.y = ty; G.camSnap = false; }
  c.x = smooth(c.x, tx, live ? 7 : 1.2, rdt); c.y = smooth(c.y, ty, live ? 7 : 1.2, rdt);
  c.trauma = Math.max(0, c.trauma - rdt * 1.5); const s = c.trauma * c.trauma;
  c.sx = vnoise(G.time * 28) * s * 0.7; c.sy = vnoise(G.time * 28 + 50) * s * 0.7; const sr = vnoise(G.time * 22 + 90) * s * 0.06;
  c.kx = smooth(c.kx, 0, 10, rdt); c.ky = smooth(c.ky, 0, 10, rdt); c.punch = smooth(c.punch, 0, 7, rdt);
  const base = R.H / 16.5 * (P.upper && G.char === 'b' ? 0.85 : 1) * (live ? 1 : 0.88) * (G.inc ? 0.86 : 1);
  c.zb = smooth(c.zb || base, base, 4, rdt); c.zoom = c.zb * (1 + c.punch);
  c.rotT = smooth(c.rotT, (G.state === 'play' ? clamp(-P.vx * 0.0035, -0.025, 0.025) : 0) + Math.sin(G.time * 0.5) * 0.008, 2.5, rdt);
  c.rot = c.rotT + sr; c.vx = c.x + c.sx + c.kx; c.vy = c.y + c.sy + c.ky;
  if (IN.lock) { IN.wx = IN.lock[0]; IN.wy = IN.lock[1]; return; }
  const v = screenToWorld(IN.mx, IN.my); IN.wx = v[0]; IN.wy = v[1];
}
function screenToWorld(mx, my) {
  const c = G.cam, px = mx * R.W / innerWidth - R.W / 2, py = my * R.H / innerHeight - R.H / 2, co = Math.cos(c.rot), si = Math.sin(c.rot);
  return [c.vx + (co * px - si * py) / c.zoom, c.vy + (si * px + co * py) / c.zoom];
}
function worldToUV(x, y) {
  const c = G.cam, dx = (x - c.vx) * c.zoom, dy = (y - c.vy) * c.zoom, co = Math.cos(-c.rot), si = Math.sin(-c.rot);
  const px = co * dx - si * dy, py = si * dx + co * dy; return [(px + R.W / 2) / R.W, 1 - (py + R.H / 2) / R.H];
}

// --- HUD
const HUD = {};
function hset(k, v, fn) { if (HUD[k] !== v) { HUD[k] = v; fn(v); } }
const ELCOL = { fire: '#e4853a', ice: '#7ec4b0', storm: '#9aa8dc', stone: '#d4be8c', arcane: '#be92d8' };
function hudUpdate(rdt) {
  if (!['play', 'dead', 'paused'].includes(G.state)) return;
  hset('score', Math.round(G.score), v => $('hScore').textContent = fmtInt(v));
  hset('combo', G.combo >= 2 && G.comboT > 0 ? G.combo : 0, v => { $('hCombo').textContent = v ? `×${v} CHAIN` : ''; });
  const ch = CH[G.char], hexc = '#' + ch.col.map(x => Math.round(x * 255).toString(16).padStart(2, '0')).join('');
  hset('mana', Math.round(P.meter) + (P.upper ? 'U' : 'l'), () => {
    const pct = clamp(Math.round(P.meter), 0, 100), el = $('hMana');
    el.innerHTML = `<span class="mlab">${P.upper ? 'MAJUSCULE' : 'mana'}</span><span class="mbar"><i style="width:${pct}%"></i></span>`;
    el.classList.toggle('up', P.upper);
  });
  hset('letter', G.char + (P.upper ? '1' : '0'), () => {
    const el = $('hLetter'); el.textContent = P.upper ? G.char.toUpperCase() : G.char;
    el.style.color = hexc; el.classList.toggle('up', P.upper);
  });
  G.titleT -= rdt; hset('title', G.titleT > 0 && G.state === 'play', v => $('hTitle').classList.toggle('on', v));
  // the open spellbook: what you typed, every spell you know (the ones still possible lit), the breath left
  const I = G.inc, badL = I && G.time - I.bad < 0.4 ? I.badL : '';
  hset('spell', I ? [I.typed, Math.ceil((1 - I.t / I.max) * 16), badL, bookNow().map(s => P.meter >= s.cost ? 1 : 0).join('')].join('|') : null, v => {
    const el = $('hSpell'); el.classList.toggle('on', v !== null); if (v === null) return;
    const typed = I.typed, S = bookWord(typed), cand = bookFor(typed), n = clamp(Math.ceil((1 - I.t / I.max) * 16), 0, 16);
    const wcol = S ? ELCOL[S.el] : cand.length === 1 && typed ? ELCOL[cand[0].el] : '#e8dec4';
    let h = `<div class="w${S ? ' pow' : ''}" style="color:${wcol}">${escH(typed)}${badL ? `<span class="no">${escH(badL)}</span>` : ''}<span class="caret">_</span></div><div class="bk">`;
    for (const s of bookNow()) {
      const on = s.w.startsWith(typed), cls = !on ? ' off' : S === s ? ' done' : '', poor = P.meter < s.cost ? ' poor' : '';
      h += `<span class="nm${cls}" style="${on ? 'color:' + ELCOL[s.el] : ''}">${on && typed ? `<b>${typed}</b>` + s.w.slice(typed.length) : s.w}</span><span class="tg${cls}">${escH(s.tag)}</span><span class="c${cls}${poor}">${s.cost}</span>`;
    }
    h += `</div><div class="br"><i style="width:${Math.round(n / 16 * 100)}%"></i></div>`;
    h += S ? (P.meter < S.cost ? '<div class="say bad">not enough mana</div>' : '<div class="say go">release ⇧ to cast</div>')
      : badL ? `<div class="say bad">no incantation starts with ${escH(typed + badL)}</div>` : `<div class="say">${typed ? 'keep inscribing' : 'inscribe a spell'} · Backspace undoes · Esc closes</div>`;
    el.innerHTML = h;
  });
  // walking with the Conjurer: the spells she knows, lit when she can pay for them
  hset('book', G.char === 'c' && !I && !G.capsOn && G.state === 'play' && P.alive ? bookNow().map(s => s.w + (P.meter >= s.cost ? 1 : 0)).join(',') : '', v => {
    const el = $('hBook'); el.classList.toggle('on', !!v); if (!v) return;
    el.innerHTML = '<span class="k">hold ⇧ + type:</span>' + bookNow().map(s => { const off = P.meter >= s.cost ? '' : ' off'; return `<span class="sw${off}" style="color:${ELCOL[s.el]}">${s.w}</span><span class="sc${off}">${s.cost}</span>`; }).join('');
  });
  const live = G.enemies.filter(e => !e.dead && e.kind !== 'boss');
  hset('left', G.L.boss || G.cleared ? '' : live.map(e => e.g).sort().join(''), v => {
    $('hLeft').innerHTML = [...v].slice(0, 28).map(g => { const D = Object.values(EDEF).find(d => d.g === g); const c = D ? '#' + D.col.map(x => Math.round(x * 255).toString(16).padStart(2, '0')).join('') : '#e8dec4'; return `<span style="color:${c}">${escH(g)}</span>`; }).join('');
  });
  const b = G.boss;
  hset('boss', b && !b.gone ? Math.round(Math.max(0, b.hp) / b.maxhp * 100) : -1, v => {
    const el = $('hBoss'); el.style.display = v >= 0 ? 'flex' : 'none';
    if (v >= 0) el.innerHTML = `<span class="blab">THE CAPS LORD</span><span class="bbar"><i style="width:${v}%"></i></span>`;
  });
  hset('caps', G.L.boss && G.capsOn ? 1 : 0, v => { const el = $('hCaps'); el.style.display = v ? 'block' : 'none'; el.textContent = 'CAPS LOCK ACTIVE — hold ⇧ to whisper & strike'; el.style.color = '#74c876'; });
  G.msgT = (G.msgT || 0) - rdt;
  hset('msg', G.msgT > 0 ? G.msg : '', v => { const el = $('hMsg'); if (v) { el.textContent = v; const c = G.msgCol || YEL; el.style.color = `rgb(${c[0] * 255},${c[1] * 255},${c[2] * 255})`; } el.classList.toggle('on', !!v); });
  let hint = '';   // the whole tutorial: two prompts, gone for good after the first word
  if (G.state === 'play' && P.alive && !G.inc) {
    const done = G.char === 'c' ? G.tutCast : G.tutUp;
    if (!done) hint = G.lvl === 0 && G.kills === 0 && G.lt < 10 ? 'WASD + click' : G.char === 'c' ? 'hold SHIFT · type FIRE · release' : 'hold SHIFT';
  }
  hset('hint', hint, v => $('hHint').textContent = v);
}

// --- draw helpers
// the crosshair is a pair of brackets spinning round the aim point; over a foe they snap open and hold it: [ g ]
const AIM = { lx: 0, ly: 0, rx: 0, ry: 0, s: 1.15, sx: 1, rot: 0, live: false };
function aimFoe() {
  let best = null, bd = 1;
  for (const e of G.enemies) {
    if (e.dead || e.gone || (e.kind === 'ghost' && !e.vis)) continue;
    if (e.kind === 'boss') { if (e.state !== 'dying' && bossNear(e, IN.wx, IN.wy, 0.2)) return e; continue; }
    const dx = (IN.wx - e.x) / (e.size * 0.36 + 0.3), dy = (IN.wy - e.y) / (e.size * 0.42 + 0.3), d = dx * dx + dy * dy;
    if (d < bd) { bd = d; best = e; }
  }
  return best;
}
function cursorDraw() {
  if (G.state !== 'play' || !P.alive) { AIM.live = false; return; }
  const ch = CH[G.char], up = P.upper, sp = 0.42 + (P.cd > 0 ? 0.18 : 0) + P.up * 0.1, dt = G.fdt || 1 / 60;
  const cc = mix3(ch.col, [0.96, 0.92, 0.8], 0.45 + 0.2 * Math.sin(G.time * 7)), dk = [0.02, 0.02, 0.02];
  const foe = aimFoe(); let lx, ly, rx, ry, s, sx = 1, rot;
  if (foe) {
    const boss = foe.kind === 'boss', fy = boss ? foe.y - foe.z * 0.55 : foe.y, hw = boss ? foe.w / 2 + 0.6 : foe.size * 0.38 + 0.34;
    const breathe = 0.07 * Math.sin(G.time * 9);
    lx = foe.x - hw - breathe; rx = foe.x + hw + breathe; ly = ry = fy; s = boss ? foe.h : foe.size * 0.94; sx = Math.min(1, 2.3 / s); rot = 0;
  } else { rot = G.time * (up ? 2.8 : 1.1); lx = IN.wx - Math.cos(rot) * sp; ly = IN.wy - Math.sin(rot) * sp; rx = IN.wx + Math.cos(rot) * sp; ry = IN.wy + Math.sin(rot) * sp; s = 1.1; }
  if (!AIM.live) Object.assign(AIM, { lx, ly, rx, ry, s, sx, rot, live: true });
  const k = foe ? 26 : 18;
  AIM.lx = smooth(AIM.lx, lx, k, dt); AIM.ly = smooth(AIM.ly, ly, k, dt); AIM.rx = smooth(AIM.rx, rx, k, dt); AIM.ry = smooth(AIM.ry, ry, k, dt);
  AIM.s = smooth(AIM.s, s, k, dt); AIM.sx = smooth(AIM.sx, sx, k, dt); AIM.rot += angN(rot - AIM.rot) * (1 - Math.exp(-k * dt));
  const glow = foe ? 0.4 : 1.05, bc = foe ? mix3(ch.col, [0.96, 0.92, 0.78], 0.35 + 0.15 * Math.sin(G.time * 9)) : cc;
  gspr(2, sAct(up ? '{' : '['), AIM.lx, AIM.ly, AIM.s, AIM.rot, bc, 1, dk, 1, glow, 0, AIM.sx, 1);
  gspr(2, sAct(up ? '}' : ']'), AIM.rx, AIM.ry, AIM.s, AIM.rot, bc, 1, dk, 1, glow, 0, AIM.sx, 1);
  if (foe && foe.kind !== 'boss') {
    const D = EDEF[foe.kind];
    gspr(2, sAct(foe.g), foe.x, foe.y - foe.size * 0.48, 0.72, 0, D.col, 0.95, dk, 1, 0.45);
  }
  spr(2, IN.wx, IN.wy, 0.42, 0.42, G.time * 1.5, up ? HER.ROSETTE : sAct('✦'), [0.96, 0.92, 0.78], 1, dk, 1, 0.55);
  if (up && !G.inc) for (let i = 0; i < 4; i++) { const an = G.time * 2 + i * PI / 2; spr(2, IN.wx + Math.cos(an) * 1.1, IN.wy + Math.sin(an) * 1.1, 0.42, 0.42, 0, sRune(i * 5 + Math.floor(G.time * 3)), G.L.P.c.Sh, 0.75, dk, 0.7, 0.85); }
}
function exitArrowDraw() {
  if (!G.cleared || G.L.boss || !P.alive || G.state !== 'play' || !G.info.exits.length) return;
  let best = null, bd = 1e9; for (const x of G.info.exits) { const d = dist(x.x, x.y, P.x, P.y); if (d < bd) { bd = d; best = x; } }
  if (bd < 1.5) return; const a = Math.atan2(best.y - P.y, best.x - P.x), k = 1.65 + Math.sin(G.time * 7) * 0.2;
  spr(2, P.x + Math.cos(a) * k, P.y + Math.sin(a) * k, 1.05, 1.05, a, HER.KEY, G.L.P.c.Acc, 1, [0.02, 0.02, 0.02], 1, 0.9);
}
function render() {
  SBn[0] = SBn[1] = SBn[2] = 0; FBn[0] = FBn[1] = 0;
  doorsDraw(); lampsDraw(); runesDraw(); barrelsDraw(); enemiesDraw();
  if (['play', 'dead', 'paused', 'results', 'intro'].includes(G.state)) playerDraw();
  bulletsDraw(); partsDraw(); fxDraw(); cursorDraw(); exitArrowDraw();
  collectLights();
  if (WD.mapDirty) { glUpload(R.mapTex, WD.w, WD.h, WD.u8); WD.mapDirty = false; }
  if (WD.decDirty) { glUpload(R.decalTex, WD.dW, WD.dH, WD.dec); WD.decDirty = false; }
  RIP.fill(0);
  G.rips.forEach((r, i) => { const uv = worldToUV(r.x, r.y), k = r.t / 0.7; RIP[i * 4] = uv[0]; RIP[i * 4 + 1] = uv[1]; RIP[i * 4 + 2] = 0.02 + k * 0.55; RIP[i * 4 + 3] = r.s * (1 - k); });
  const c = G.cam, f = worldToUV(P.x, P.y);
  glFrame({
    cx: c.vx, cy: c.vy, zoom: c.zoom, rot: c.rot, time: G.time, beat: MUS.beat, exit: G.cleared && !G.L.boss ? 1 : 0,
    wave: [WAVE.x, WAVE.y, WAVE.r, WAVE.state, WAVE.prev], amb: G.L.amb, pal: G.L.P, sky: G.sky, air: G.L.air || 0.026,
    post: { ab: 0.18 + G.ab, flash: G.flash, flashCol: G.flashCol, inv: G.inv, speed: G.speed, fx: f[0], fy: f[1], desat: G.desat, vig: G.vig, bloom: 0.82, thr: 0.48, scan: 0.08 }
  });
}
let last = performance.now(), errs = 0;
function loop(now) {
  requestAnimationFrame(loop);
  let rdt = (now - last) / 1000; last = now; rdt = clamp(rdt, 0, 1 / 20);
  try {
    G.time += rdt; musTick(); MUS.beat *= Math.exp(-rdt * 7);
    if (G.state === 'play') gameUpdate(rdt);
    else if (['title', 'select', 'issues', 'intro'].includes(G.state)) demoUpdate(rdt);
    else if (G.state === 'dead' || G.state === 'results') { partsUpdate(rdt * 0.3); waveUpdate(rdt); }
    camUpdate(rdt); fxUpdate(rdt);
    G.ab = smooth(G.ab, 0, 5, rdt); G.flash = Math.max(0, G.flash - rdt * 2.6); G.inv = Math.max(0, G.inv - rdt * 3);
    G.speed = smooth(G.speed, G.state === 'play' && P.alive ? (P.dash || P.bite ? 0.9 : P.upper ? 0.5 : 0) : 0, 8, rdt);
    const inc = !!G.inc && G.state === 'play';
    G.desat = smooth(G.desat, !P.alive && G.state !== 'title' ? 0.6 : inc ? 0.5 : 0, inc ? 14 : 4, rdt); G.vig = smooth(G.vig, inc ? 1.75 : 1.15, 10, rdt);
    { const a = G.L.amb, la = (a[0] + a[1] + a[2]) / 3, up = P.up || 0, lc = G.L.P.c.LampC, sh = G.L.P.c.Sh, k = 0.14 + 0.48 * la; for (let i = 0; i < 3; i++) G.sky[i] = lerp(k * (0.55 + 0.45 * lc[i]), sh[i] * 0.42, up * 0.6); }
    musMix(P.upper && P.alive && G.state === 'play', G.ts, G.state === 'paused' || inc, !P.alive && ['play', 'dead'].includes(G.state));
    hudUpdate(rdt);
    G.fdt = rdt; render();
  } catch (e) { if (errs++ < 5) console.error(e); }
  IN.fireP = false; IN.rollP = false;
}
async function boot() {
  let ok = false;
  try { ok = glInit(); } catch (e) { console.error(e); }
  if (!ok) { $('bootSub').textContent = 'WebGL2 is required — try a recent Chrome, Firefox or Safari.'; return; }
  $('bootSub').textContent = 'illuminating manuscripts';
  try { await Promise.race([Promise.all(['600 66px "JetBrains Mono"', '800 68px "JetBrains Mono"', '66px "Noto Sans Runic"', '400 72px "Blankenburg"', '700 68px "EB Garamond"', 'italic 400 32px "EB Garamond"'].map(f => document.fonts.load(f, f.includes('Runic') ? 'ᚠᚢᚦ' : 'AaBbCc'))), new Promise(r => setTimeout(r, 3000))]); } catch (e) { }
  $('bootSub').textContent = 'carving heraldry'; await new Promise(r => setTimeout(r, 30));
  buildAtlas();
  toTitle();
  requestAnimationFrame(t => { last = t; loop(t); });
}
window.__SH = {
  G, P, IN, WD, WAVE, AU, MUS, TRK, musPlay,
  play(i, c) { if (c) G.char = c; loadLevel(i); G.state = 'play'; show(null); },
  god(v = true) { G.god = v; },
  killAll() { for (const e of G.enemies) if (!e.dead && e.kind !== 'boss') killEnemy(e, 'slash', 1, 0); },
  lock(x, y) { IN.lock = x === undefined ? null : [x, y]; if (IN.lock) { IN.wx = x; IN.wy = y; } },
  aim(x, y) { const c = G.cam, dx = (x - c.vx) * c.zoom, dy = (y - c.vy) * c.zoom, co = Math.cos(-c.rot), si = Math.sin(-c.rot); IN.mx = (co * dx - si * dy + R.W / 2) * innerWidth / R.W; IN.my = (si * dx + co * dy + R.H / 2) * innerHeight / R.H; },
  fire() { IN.fire = true; IN.fireP = true; setTimeout(() => IN.fire = false, 60); },
  sim(sec, dt = 1 / 60) { const n = Math.round(sec / dt); for (let i = 0; i < n; i++) { G.time += dt; if (G.state === 'play') gameUpdate(dt); camUpdate(dt); fxUpdate(dt); IN.fireP = false; IN.rollP = false; } },
  tp(x, y) { P.x = x; P.y = y; P.vx = P.vy = 0; G.camSnap = true; },
  // test helpers: spell('ZAP', x, y) opens the book, types the word and casts it at (x, y); state() is a summary for bots
  spell(word, x, y) { if (G.char !== 'c') return false; if (x !== undefined) this.lock(x, y); P.meter = 100; P.upCd = 0; if (!P.upper) { IN.shift = IN.fresh = true; this.sim(1 / 60); } if (!G.inc && !incOpen()) return false; for (const L of word.toUpperCase()) incType(L); IN.shift = IN.fresh = false; return incCast(); },
  capital(sec = 99) { G.linger = sec; },
  state() { return { state: G.state, lvl: G.lvl, char: G.char, alive: P.alive, upper: P.upper, mana: Math.round(P.meter), x: +P.x.toFixed(2), y: +P.y.toFixed(2), inc: G.inc ? incWord() : null, score: Math.round(G.score), kills: G.kills, total: G.total, cleared: G.cleared, lt: +G.lt.toFixed(1), casts: G.casts, lastWord: G.lastWord, killer: G.killer, boss: G.boss ? { hp: G.boss.hp, state: G.boss.state, caps: G.capsOn } : null, foes: G.enemies.filter(e => !e.dead && !e.gone).map(e => ({ k: e.kind, g: e.g, x: +e.x.toFixed(1), y: +e.y.toFixed(1), st: e.state, hp: e.hp })) }; },
  BOOK, bookNow, LEVELS, AIM, aimFoe, incOpen, incType, incCast, incCancel, INC_TS
};
boot();
