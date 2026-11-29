// ===== input, camera, states, HUD, loop =====
const IN = { u: false, d: false, l: false, r: false, mvx: 0, mvy: 0, shift: false, sk: new Set(), down: new Set(), fresh: false, struck: false, shAt: 0, fire: false, fireP: false, rollP: false, mx: innerWidth / 2, my: innerHeight / 2, wx: 0, wy: 0, touch: false };
const KEYMAP = { KeyW: 'u', ArrowUp: 'u', KeyS: 'd', ArrowDown: 'd', KeyA: 'l', ArrowLeft: 'l', KeyD: 'r', ArrowRight: 'r' };
const SHIFTKEYS = new Set(['ShiftLeft', 'ShiftRight', 'KeyQ']);
const QUIPS = ['you have been backspaced.', 'a lowercase mistake.', 'a typo in the prophecy.', 'ctrl+z is R.', 'mind the kerning.', 'the bards will misspell your name.', 'autocorrect could not save you.'];

addEventListener('keydown', e => {
  const c = e.code, tg = e.target; if (G.state === 'play' && G.titleT > 0.5 && G.lt > 0.8 && !e.repeat) G.titleT = 0.5;   // any key closes the chapter card
  if (G.state !== 'play' && tg && (tg.tagName === 'INPUT' || tg.tagName === 'BUTTON') && ['Enter', 'Space', 'Tab', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(c)) return;   // a focused menu control handles its own keys
  if (!AU.on || !MUS.on) wake();
  IN.down.add(c); if (!SHIFTKEYS.has(c)) IN.shTitle = false;   // another key joined ⇧ (Shift+Tab): not a start
  if (c === 'Tab' && G.state !== 'play') return;   // Tab walks the menus
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab', 'Backspace'].includes(c)) e.preventDefault();
  const play = G.state === 'play';
  if (play && G.inc && c === 'Escape') { incCancel(); return; }   // the pen is up: Esc puts it down
  if (play && IN.shift && P.upper && !G.capsOn && c === 'Escape' && !IN.struck) { IN.struck = true; burst(P.x, P.y - 1.4, 'stand down', 0.45, [0.7, 0.7, 0.8, 1], WHT, { dy: 0.3 }); SFX.shiftOff(); return; }   // holding ⇧: Esc lets go without unleashing
  if (SHIFTKEYS.has(c)) {
    const was = IN.sk.size > 0; IN.sk.add(c);
    if (!was && !e.repeat) shiftPress();
    return;
  }
  if (KEYMAP[c]) IN[KEYMAP[c]] = true;
  if (IN.touch) { IN.touch = false; padShow(); }
  if (e.repeat) return;
  if (c === 'Space') IN.rollP = true;
  onKey(c);
});
addEventListener('keyup', e => {
  const c = e.code; IN.down.delete(c); if (KEYMAP[c]) IN[KEYMAP[c]] = false;
  if (SHIFTKEYS.has(c)) { IN.sk.delete(c); if (!IN.sk.size) shiftRelease(); }   // letting go unleashes it
});
addEventListener('blur', () => { if (G.inc) incCancel(); IN.sk.clear(); IN.down.clear(); IN.fresh = false; IN.shift = IN.fire = IN.u = IN.d = IN.l = IN.r = false; IN.mvx = IN.mvy = 0; padReset(); if (G.state === 'play') pause(true); });
addEventListener('mousemove', e => { IN.mx = e.clientX; IN.my = e.clientY; if (G.char === 'c' && G.state === 'play' && !IN.touch) { const w = spellHit(e.clientX, e.clientY); for (const sp of $('hSpell').querySelectorAll('.sp')) sp.classList.toggle('hov', sp.dataset.w === w); } if (IN.touch && e.movementX | e.movementY) { IN.touch = false; padShow(); } });
// browsers only start audio after a gesture: the first click or key anywhere wakes it and the menu tune
function wake() { auInit(); if (['title', 'select', 'issues'].includes(G.state) && (!MUS.on || MUS.cfg !== MENU_MUSIC)) musPlay(MENU_MUSIC); }
addEventListener('pointerdown', () => { if (!AU.on || !MUS.on) wake(); }, true);
addEventListener('mouseup', e => { if (e.button === 0) IN.fire = false; });
addEventListener('contextmenu', e => e.preventDefault());
const hudFit = () => { $('hud').style.zoom = IN.touch ? 1 : clamp(Math.min(innerWidth / 1280, innerHeight / 720), 0.72, 2); };   // a phone's HUD stays at full size
addEventListener('resize', () => { if (R.gl) glResize(); hudFit(); }); hudFit();

function onShiftPress() {
  if (G.state === 'title') startGame();
  else if (G.state === 'intro') beginPlay();
  else if (G.state === 'results' && G.time - G.resAt > 0.9) nextIssue();
}
function onKey(c) {
  switch (G.state) {
    case 'title': if (c === 'Enter' || c === 'Space') startGame(); else if (c === 'KeyC') { auInit(); SFX.ui(); toIssues(); } break;
    case 'select': if (c === 'KeyA' || c === 'Digit1') choose('a'); else if (c === 'KeyB' || c === 'Digit2') choose('b'); else if (c === 'KeyC' || c === 'Digit3') choose('c'); else if (c === 'Escape') toTitle(); break;
    case 'issues': if (c === 'Enter' || c === 'Space') playNext(); else if (/^Digit\d$/.test(c)) { const n = +c.slice(5); toIntro(n === 0 ? 9 : n - 1); } else if (c === 'Escape') toTitle(); break;
    case 'intro': if (c === 'Enter' || c === 'Space') beginPlay(); else if (c === 'Escape') toIssues(); break;
    case 'play': if (c === 'KeyR') restart(); else if (c === 'Escape' || c === 'KeyP') pause(true); else if (G.char === 'c' && /^(Digit|Numpad)[1-5]$/.test(c)) { const s = bookNow()[+c.slice(-1) - 1]; if (s) spellPick(s.w); } break;
    case 'dead': if (c === 'KeyR' || c === 'Enter' || c === 'Space') restart(); else if (c === 'Escape') toIssues(); break;
    case 'results': if (G.time - G.resAt < 0.9) break; if (c === 'Enter' || c === 'Space') nextIssue(); else if (c === 'KeyR') restart(); else if (c === 'Escape') toIssues(); break;
    case 'paused': if (c === 'Escape' || c === 'KeyP') pause(false); else if (c === 'KeyR') { pause(false); restart(); } break;
    case 'ending': if (c === 'Enter' || c === 'Space' || c === 'Escape') toIssues(); break;
  }
}
let wheelAcc = 0, wheelLast = 0, wheelDone = false, wheelNotch = 0;
addEventListener('wheel', e => {   // the wheel turns her book, both ways: a mouse notch is one word; a trackpad swipe (momentum and all) is one word
  if (G.state !== 'play' || G.char !== 'c' || G.capsOn) return;
  const mode = e.deltaMode, now = performance.now(), d = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX, wd = e.wheelDeltaY || e.wheelDeltaX || 0;   // deltaMode first: reading deltaY first switches Firefox to pixels   // ⇧ held turns the wheel sideways in most browsers
  if (now - wheelLast > 160) { wheelAcc = 0; wheelDone = false; } wheelLast = now;
  if (mode > 0 || (wd && Math.abs(wd) % 120 === 0 && Math.abs(Math.abs(wd) - 3 * Math.abs(d)) > 1)) { if (now - wheelNotch > 30) { wheelNotch = now; spellStep(Math.sign(d)); } wheelDone = true; return; }   // a mouse notch (any size of delta); a trackpad's wheelDelta is 3x its delta
  if (wheelDone || Math.abs(d) < 4) return; wheelAcc += d; if (Math.abs(wheelAcc) >= 36) { wheelDone = true; spellStep(Math.sign(wheelAcc)); }
}, { passive: true });
$('gl').addEventListener('mousedown', e => {
  if (G.state !== 'play') return; if (G.titleT > 0.5 && G.lt > 0.8) G.titleT = 0.5;
  if (e.button === 0) { const w = spellHit(e.clientX, e.clientY); if (w) { spellPick(w); return; } }   // a click on a word in the list picks it
  if (G.inc) { if (e.button === 0) IN.fireP = true; else if (e.button === 2) incCancel(); return; }
  if (e.button === 0) { IN.fire = true; IN.fireP = true; } else if (e.button === 2) IN.rollP = true;
});
$('mPlay').onclick = e => { e.stopPropagation(); startGame(); };
$('title').addEventListener('click', e => { const q = document.querySelector('#title .menu').getBoundingClientRect(); if (e.target.closest('.corner, .menu') || (e.clientX > q.left - 28 && e.clientX < q.right + 28 && e.clientY > q.top - 16 && e.clientY < q.bottom + 32)) return; startGame(); });   // the whole splash is the play button (the menu's own controls aside)
$('mChapters').onclick = e => { e.stopPropagation(); auInit(); SFX.ui(); toIssues(); };
$('bMenu').onclick = () => { SFX.ui(); toTitle(); };
$('sBack').onclick = () => { SFX.ui(); toTitle(); };
$('dead').addEventListener('click', () => { if (G.time - G.deadAt > 0.35) restart(); });
$('results').addEventListener('click', () => { if (G.time - G.resAt > 0.7) nextIssue(); });
document.querySelectorAll('.char').forEach(el => { el.addEventListener('click', () => choose(el.dataset.c)); el.addEventListener('pointerenter', () => { if (G.state === 'select' && lim('hov', 60)) SFX.key(); }); });
$('bChar').onclick = () => { SFX.ui(); toSelect(); };
$('bPlay').onclick = () => playNext();
$('rIssues').onclick = e => { e.stopPropagation(); toIssues(); }; $('rRetry').onclick = e => { e.stopPropagation(); restart(); }; $('rNext').onclick = e => { e.stopPropagation(); nextIssue(); };
$('dIssues').onclick = e => { e.stopPropagation(); toIssues(); };
// the splash has one sound switch: loud, quiet, silent (the sliders are in the pause menu)
$('pResume').onclick = () => pause(false); $('pRestart').onclick = () => { pause(false); restart(); }; $('pIssues').onclick = () => { pause(false); toIssues(); };
$('pMenu').onclick = () => { pause(false); toTitle(); };
// flashes: full or low (and low by default for prefers-reduced-motion): screen flashes, negatives and colour fringes
const FXQ = { k: store.get('fxLow', matchMedia('(prefers-reduced-motion: reduce)').matches) ? 0.3 : 1 };
function fxSync() { $('pFx').textContent = 'flashes · ' + (FXQ.k < 1 ? 'low' : 'full'); }
$('pFx').onclick = () => { FXQ.k = FXQ.k < 1 ? 1 : 0.3; store.set('fxLow', FXQ.k < 1); fxSync(); SFX.ui(); }; fxSync();
// music + sounds sliders (main menu and pause share them)
function volSync() { document.querySelectorAll('input[data-vol]').forEach(el => { const v = AU.vol[el.dataset.vol]; el.value = v; el.style.setProperty('--p', v + '%'); el.nextElementSibling.textContent = v; }); }
document.querySelectorAll('input[data-vol]').forEach(el => { el.addEventListener('input', () => {
  const k = el.dataset.vol; auInit(); auVol(k, +el.value); volSync();
  if (k === 'sfx' && lim('volp', 80)) SFX.ui();
}); el.addEventListener('click', e => e.stopPropagation()); });
volSync();
$('eIssues').onclick = () => toIssues();
$('ending').addEventListener('click', e => { if (IN.touch && G.time - (G.endAt || 0) > 1.5 && !e.target.closest('button')) toIssues(); });

// --- screens
const SCREENS = ['boot', 'title', 'select', 'issues', 'intro', 'dead', 'results', 'pause', 'ending'];
function show(id) {
  for (const s of SCREENS) $(s).classList.toggle('on', s === id);
  const inPlay = ['play', 'dead', 'paused'].includes(G.state);
  $('hud').classList.toggle('on', inPlay);
  $('ui').classList.toggle('playing', inPlay);
  if (!id && document.activeElement && document.activeElement !== document.body) document.activeElement.blur();   // a menu button must not keep the keyboard during play
  if (G.state !== 'play') { document.body.classList.remove('cardOn'); $('hTitle').classList.remove('on'); delete HUD.title; }   // a chapter card never outlives play
  padShow();
}
// the splash: SHIFT & SORCERY drops in letter by letter, then a wave of ⇧ runs through it now and then (lowercase <-> CAPITAL)
const LOGO = { el: null, t: 0, i: -1 };
function logoBuild() {
  const el = $('logo'); if (el.childNodes.length) return; LOGO.el = el;
  const line = (cls, txt, d0) => { const s = document.createElement('span'); s.className = 'ln ' + cls; [...txt].forEach((ch, i) => { const c = document.createElement('span'); c.className = ch === '&' ? 'lc amp' : 'lc'; c.textContent = ch; c.style.animationDelay = (d0 + i * 0.06) + 's'; s.append(c); }); el.append(s); };
  line('ln1', 'SHIFT&', 0.05); line('ln2', 'sorcery', 0.45);
}
function logoTick(rdt) {
  if (G.state !== 'title' || !LOGO.el) return;
  LOGO.t -= rdt; if (LOGO.t > 0) return;
  LOGO.t = 2.2; LOGO.i = (LOGO.i + 1) & 1;
  const line = LOGO.el.querySelectorAll('.ln')[LOGO.i]; if (!line) return;
  for (const c of line.querySelectorAll('.lc:not(.amp)')) { const up = c.textContent === c.textContent.toUpperCase(); c.textContent = up ? c.textContent.toLowerCase() : c.textContent.toUpperCase(); c.classList.toggle('up', !up); }
  if (AU.on) SFX.key();
}
function toTitle() {   // the main menu, over a drifting view of chapter I
  document.body.classList.remove('paused'); G.state = 'title'; G.paused = false; G.inc = null; loadLevel(0); logoBuild(); LOGO.t = 1.6; LOGO.i = -1;
  show('title'); volSync(); if (AU.on && (!MUS.on || MUS.cfg !== MENU_MUSIC)) musPlay(MENU_MUSIC);
}
function goFull() { if (!IN.touch || document.fullscreenElement) return; try { const p = document.documentElement.requestFullscreen({ navigationUI: 'hide' }); if (p && p.then) p.then(() => { try { screen.orientation.lock('landscape').catch(() => { }); } catch (e) { } }).catch(() => { }); } catch (e) { } }
function startGame() { if (G.state !== 'title') return; goFull(); auInit(); if (!MUS.on || MUS.cfg !== MENU_MUSIC) musPlay(MENU_MUSIC); SFX.shiftOn(); flash(0.25, [1, 0.85, 0.5]); toSelect(); }   // the tune is usually playing already (the first click anywhere wakes it): do not start it over
function toSelect() { G.state = 'select'; musPreload(LEVELS[Math.max(0, LEVELS.findIndex((_, k) => !G.done[k]))].music); show('select'); document.querySelectorAll('.char').forEach(el => el.classList.toggle('sel', el.dataset.c === G.char)); }
function choose(c) { G.char = c; store.set('char', c); auInit(); SFX.shiftOn(); playNext(); }
function toIssues() {
  document.body.classList.remove('paused', 'dead'); G.state = 'issues'; G.paused = false;
  if (!MUS.on || (MUS.cfg !== MENU_MUSIC)) musPlay(MENU_MUSIC);
  const g = $('issueGrid'); g.textContent = '';
  LEVELS.forEach((L, i) => {
    const el = document.createElement('button'); el.className = 'ch'; el.style.animationDelay = (i * 0.03) + 's';
    const mk = (c, t) => { const x = document.createElement('span'); x.className = c; x.textContent = t; return x; };
    const d = G.done[i];
    el.append(mk('n', L.num), mk('t', L.name.toLowerCase()), mk('m', L.mech.toLowerCase()), mk('g' + (d ? '' : ' no'), d ? d.g : '')); if (d) el.lastChild.style.color = GRADECOL[d.g] || '';
    el.onclick = () => { auInit(); SFX.ui(); toIntro(i); };
    g.append(el);
  });
  $('bChar').textContent = 'letter ' + G.char;
  show('issues');
}
function playNext() { let i = LEVELS.findIndex((_, k) => !G.done[k]); if (i < 0) i = 0; toIntro(i); }
function toIntro(i) {   // no briefing card: load the chapter and play; its name slams in over the action for a moment
  G.ck = null; loadLevel(i); G.state = 'play'; G.paused = false; show(null); auInit(); musPlay(G.L.music); SFX.ui(); IN.fire = false; P.upCd = 0.4; G.titleT = G.L.boss ? 0 : G.char === 'c' && bookNew().length ? 5.5 : 4.5;   // X: his landing names him, the CAPS line under his bar teaches the rule
  flash(0.35, G.L.P.c.Acc); shake(0.25); punch(-0.12);
  if (LEVELS[i + 1]) musPreload(LEVELS[i + 1].music);
}
function beginPlay() { }
function restart() { if (!['play', 'dead', 'results', 'paused'].includes(G.state)) return; document.body.classList.remove('dead'); document.body.classList.remove('paused'); loadLevel(G.lvl); G.state = 'play'; G.paused = false; show(null); IN.fire = false; if (!MUS.on || MUS.cfg !== G.L.music) musPlay(G.L.music); punch(-0.08); flash(0.15, [1, 1, 1]); }
function pause(on) {
  if (on && G.state === 'play') { if (G.inc) incCancel(); padReset(); G.state = 'paused'; G.paused = true; show('pause'); volSync(); document.body.classList.add('paused'); }
  else if (!on && G.state === 'paused') { G.state = 'play'; G.paused = false; show(null); document.body.classList.remove('paused'); }
}
const escH = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function tombHTML() { return 'slain by <b>' + escH(G.killer || 'a typo') + '</b>' + (G.L.boss && G.char === 'c' && /letter/.test(G.killer || '') ? '<br><i style="opacity:.7;font-style:normal;font-size:.8em">ICE shatters his letters</i>' : ''); }
function toDead() { document.body.classList.add('dead'); G.state = 'dead'; G.deadAt = G.time; G.msgT = 0; G.inc = null; padReset(); $('tomb').innerHTML = tombHTML(); show('dead'); }
function openExit() {
  const D_ = P.dash, HX = D_ ? P.x + D_.dx * (D_.L - D_.done) : P.x, HY = D_ ? P.y + D_.dy * (D_.L - D_.done) : P.y;   // mid-blink, she is where she will land
  { const [tx, ty] = camTarget(HX, HY), dx = tx - G.cam.x, dy = ty - G.cam.y; for (const f of G.fxs) if (f.lcx !== undefined) { f.lcx += dx; f.lcy += dy; } G.cam.x = tx; G.cam.y = ty; }   // CLEAR cuts the camera (under the flash) to where it will rest with her landed: what is laid out now stays put
  const CX = G.cam.x, CY = G.cam.y, ZL = Math.max(G.cam.zoom || 60, (G.cam.zbase || G.cam.zoom || 60) * 1.15);   // laid out for the zoom CLEAR settles to
  const hh0 = R.H / 2 / ZL; G.exitOpen = true; figBurst(CX, CY + (P.y < CY ? (IN.touch ? 0.15 : 1) : -1) * hh0 * 0.42, 'CLEAR', 0.34, [1, 1, 0.75], [1, 0.6, 0.1], 1.8, 3); { const C = G.fxs[G.fxs.length - 1], cw = 29 * 0.34 * 0.4, chh = 0.34 * 3.6 + 0.35, tp = ZL * innerHeight / Math.max(1, R.H), lo = CY - hh0 + chh + (IN.touch ? 90 : 70) / tp, hi = CY + hh0 - chh - (IN.touch ? 130 : 30) / tp;   // CLEAR steps away from the last kill's score, toward the free edge
    for (const f of G.fxs) if (f.k === 'pop' && !f.nd && Math.abs(f.x - C.x) < cw + f.hw * bigOf(f) + 1) { f.y -= f.t / f.life * 1.2; f.nd = 1; }   // scores near it stop drifting into it
    const hit = f => f.k === 'pop' && Math.abs(f.x - C.x) < cw + f.hw * bigOf(f) && Math.abs(f.y - C.y) < chh + f.hh * bigOf(f) + 0.1;
    for (const f of G.fxs) if (hit(f)) C.y = C.y < P.y ? Math.max(lo, f.y - f.hh * bigOf(f) - chh - 0.15) : Math.min(hi, f.y + f.hh * bigOf(f) + chh + 0.15);
    if (Math.abs(C.x - P.x) < cw + 1 && Math.abs(C.y - P.y) < chh + 1) { const s = P.y < CY ? 1 : -1; C.y = clamp(P.y + s * (chh + 1.1), lo, hi); if (Math.abs(C.y - P.y) < chh + 1) C.y = clamp(P.y - s * (chh + 1.1), lo, hi); }   // never on the hero
    const gch = 0.34 * 2 + 0.25, onH = (x, y, w, h) => Math.abs(x - HX) < w + 0.6 && Math.abs(y - HY) < h + 0.6;   // the glyphs' own box (half-height ≈ 2 cells), plus her half-size
    if (onH(C.x, C.y, cw, gch)) { const s = HY < CY ? 1 : -1; for (const y of [HY + s * (gch + 0.7), HY - s * (gch + 0.7)]) { const yy = clamp(y, lo, hi); if (!onH(C.x, yy, cw, gch)) { C.y = yy; break; } } }
    for (const f of G.fxs) if (f.k === 'fig' && f !== C && f.life - f.t > 0.1 && /^(DOUBLE|TRIPLE|QUAD|PENTA|×\d+)$/.test(f.txt)) {   // the multi-kill callout: its spot, above or below CLEAR, else side by side (or either side of her), never on her; then smaller; else it bows out
      let done = false; const c0 = f.cell;
      for (const sc of [1, 0.72]) { f.cell = c0 * sc;
        const gfh = f.cell * 2 + 0.25, fw = ([...f.txt].length * 6 - 1) * f.cell * 0.4, flo = CY - hh0 + gfh + (IN.touch ? 70 : 50) / tp, fhi = CY + hh0 - gfh - (IN.touch ? 2.2 : 0.6), d = gch + gfh + 0.15, half = R.W / 2 / ZL, W = 2 * fw + 2 * cw + 0.3;
        const offC = (x, y) => Math.abs(y - C.y) >= gch + gfh || Math.abs(x - C.x) >= cw + fw + 0.15, ok = (x, y) => y >= flo && y <= fhi && offC(x, y) && !onH(x, y, fw, gfh);
        const s = f.y < C.y ? -1 : 1, fx = clamp(f.x, CX - half + fw + 0.3, CX + half - fw - 0.3);
        for (const [x, y] of [[f.x, f.y], [fx, C.y + s * d], [fx, C.y - s * d]]) if (ok(x, y)) { f.x = x; f.y = y; done = true; break; }
        if (!done && W < 2 * half - 0.6) { const prs = []; for (const l0 of [CX - W / 2, HX + 1, HX - 1 - W]) { const l = clamp(l0, CX - half + 0.3, CX + half - 0.3 - W); prs.push([l + fw, l + 2 * fw + 0.3 + cw], [l + 2 * cw + 0.3 + fw, l + cw]); } prs.push([HX - 1 - fw, HX + 1 + cw], [HX + 1 + fw, HX - 1 - cw]);
          const inS = (x, w) => Math.abs(x - CX) <= half - w - 0.3;
          for (const yy of [C.y, HY - (gch + 0.8), HY + (gch + 0.8)]) { const cy = clamp(yy, lo, hi); for (const [x, cx] of prs) if (inS(x, fw) && inS(cx, cw) && Math.abs(x - cx) >= fw + cw + 0.15 && !onH(x, cy, fw, gfh) && !onH(cx, cy, cw, gch)) { f.x = x; f.y = cy; C.x = cx; C.y = cy; C.pair = W / 2; done = true; break; } if (done) break; } }
        if (done) break; }
      if (!done) { f.cell = c0; f.life = Math.min(f.life, f.t + 0.3); }
    }
    for (const Mf of G.fxs) if (Mf.k === 'fig' && Mf !== C && /^(DOUBLE|TRIPLE|QUAD|PENTA|×\d+)$/.test(Mf.txt)) { const mw = (Mf.txt.length * 6 - 1) * Mf.cell * 0.4, mh = Mf.cell * 3.6 + 0.35;   // sound words under it bow out, the strike's score steps to its far side
      for (const f of G.fxs) { if (f === Mf || Math.abs(f.x - Mf.x) > mw + (f.hw || 0.5) || Math.abs(f.y - Mf.y) > mh + (f.hh || 0.3)) continue; if (f.k === 'burst') f.life = Math.min(f.life, f.t + 0.12); else if (f.k === 'pop') f.y = Mf.y + (Mf.y < C.y ? -1 : 1) * (mh + f.hh + 0.2); } }
    const pTop = CY - hh0 + 1.5; for (const f of G.fxs) if (hit(f)) { let y = C.y + (f.y < C.y ? -1 : 1) * (chh + f.hh * bigOf(f) + 0.15); if (y < pTop) y = C.y + chh + f.hh * bigOf(f) + 0.15; f.y = y; }
    for (const f of G.fxs) if (f.k === 'pop' && f.y < pTop) f.y = pTop;   // never off the top edge
    if (C.pair) for (const f of G.fxs) if (f.k === 'pop' && Math.abs(f.x - CX) < C.pair + f.hw && Math.abs(f.y - C.y) < chh + f.hh * bigOf(f) + 0.6) { f.y = C.y + chh + f.hh * bigOf(f) + 0.2; f.nd = 1; }   // side by side: the score sits under the pair
    for (const f of G.fxs) if ((f.k === 'fig' && f !== C && !/^(DOUBLE|TRIPLE|QUAD|PENTA|×\d+)$/.test(f.txt)) || (f.k === 'burst' && Math.abs(f.x - C.x) < cw + f.hw && Math.abs(f.y - C.y) < chh + f.hh)) f.life = Math.min(f.life, f.t + (f.k === 'fig' ? 0.04 : 0.12));   // the cast word, the shout and any sound-word under it bow out: CLEAR is the moment
    for (const f of G.fxs) if ((f.k === 'pop' && f.t < f.life) || (f.k === 'fig' && (f.lcx !== undefined || f.pinWait))) { if (f.k === 'pop') f.nd = 1; f.lcx = CX; f.lcy = CY; f.pinWait = 0; }   // the scores CLEAR laid out ride with it
    if (G.msgT > 0 && /^\d+x /.test(G.msg)) G.msgT = Math.min(G.msgT, 0.12); } SFX.clear(); G.slowT = Math.max(G.slowT, 1.1); flash(0.12, [1, 1, 0.8]); G.inv = 0.4;
  punch(0.16); shake(0.5); aberr(8); ripple(P.x, P.y, 0.04); speedLines(P.x, P.y, 26, G.L.P.c.Acc, 5); later(1.0, () => banner('the way out is open', G.L.P.c.Acc.concat(1), 1.8));
  if (G.inc) incClose(false);
  if (P.upper && P.dash) P.lowerAfter = true; else if (P.upper) { goLower(false); G.linger = 0; IN.fresh = false; G.clrDown = true; }   // mid-blink: CAPITAL ends when she lands, never over the lava
  P.inv = Math.max(P.inv, ...G.barrels.filter(b => b.alive && b.fuse >= 0).map(b => b.fuse + 0.1));   // a keg her last kill lit cannot kill her after CLEAR
}
function levelComplete() {
  G.state = 'results'; G.inc = null; G.resAt = G.time; padReset();
  // par: 10 s plus 2.4 s a foe; every second under par is worth 40, every second over costs 40. Combos are where the points are.
  const par = (10 + G.total * 2.4) * ({ a: 1, b: 1.35, c: 1.05 }[G.char] || 1) * ((G.L.parK || {})[G.char] || 1), tb = Math.round((par - G.lt) * 40), final = Math.max(Math.round(G.score * 0.4), G.score + tb);   // a slow first clear keeps some of its score
  const ratio = final / Math.max(1, G.total * 300);
  const gk = (G.L.gk || 1) * ((G.L.gkK || {})[G.char] || 1) * ({ a: 1.03, b: 0.84, c: 1.2 }[G.char] || 1), grade = ratio >= 2.6 * gk ? 'S' : ratio >= 2.0 * gk ? 'A' : ratio >= 1.2 * gk ? 'B' : ratio >= 0.7 * gk ? 'C' : 'D';   // gk: how many combos a chapter allows
  $('rTitle').textContent = G.L.num + ' · ' + G.L.name.toLowerCase();
  G.resCount = { to: final, t: 0, txt: ` pts  ·  ${G.lt.toFixed(1)} s  ·  ×${G.maxCombo} combo` }; $('rStats').textContent = '0' + G.resCount.txt;   // the score counts up under the grade
  $('rGrade').textContent = grade; $('rGrade').style.color = GRADECOL[grade];
  const prev = G.done[G.lvl], best = !prev || final > prev.s; if (best) { G.done[G.lvl] = { g: grade, s: final }; store.set('done', G.done); }
  $('rBest').textContent = best && prev ? '★ best' : prev && !best ? 'best ' + fmtInt(prev.s) + ' · ' + prev.g : '';
  show('results'); SFX.clear(); if (P.upper) goLower(false);
  later(0.05, () => SFX.pound());
}
function nextIssue() { if (G.state !== 'results') return; if (G.lvl < LEVELS.length - 1) toIntro(G.lvl + 1); else toIssues(); }
function toEnding() {
  G.state = 'ending'; G.done[G.lvl] = { g: 'S', s: Math.max(G.score, (G.done[G.lvl] || {}).s || 0) }; store.set('done', G.done); padReset();   // a later, lower win never lowers the best
  $('eStats').textContent = `Deleted by the ${CH[G.char].name.toLowerCase()} ${G.char.toUpperCase()}${G.lt > 0.5 ? ', the last fight in ' + G.lt.toFixed(1) + 's' : ''}. Deaths along the way: ${G.deaths}.`;
  $('eGrades').innerHTML = LEVELS.map((L, i) => { const g = (G.done[i] || {}).g; return `<span><i>${escH(L.num)}</i><b style="color:${GRADECOL[g] || 'var(--faint)'}">${escH(g || '·')}</b></span>`; }).join('');   // the run at a glance
  G.endAt = G.time; show('ending'); musPlay(MENU_MUSIC);
}

// --- level setup
function loadLevel(i) {
  G.lvl = i; G.L = LEVELS[i]; IN.fresh = false; IN.shift = false;   // a ⇧ still held from the menu does not count until it is pressed again
  const info = parseLevel(i); G.info = info;
  glLevel(WD.w, WD.h);
  Object.assign(G, { hsF: false, hsR: false, sight: 0, clrDown: false, sqPend: [], sqHint: 0, comboFloor: 0, comboSaved: false, enemies: [], bullets: [], parts: [], fxs: [], dyn: [], delayed: [], shocks: [], rips: [], runes: [], spells: [], inc: null, freeCaps: 0, lastWord: '', killer: '', casts: 0, runeCd: 0, linger: 0, stopT: 0, castT: 0, lamps: info.lamps, boss: null, capsOn: false, cleared: false, exitOpen: false, score: 0, combo: 0, comboT: 0, maxCombo: 0, kills: 0, lt: 0, ups: 0, slowT: 0, hitstop: 0, endT: 0, flowDirty: true, ts: 1, deadT: 0, msgT: 0 });
  for (const s of info.spawns) { if (s.k === 'boss') bossInit(s.x, s.y); else spawnEnemy(s.k, s.x, s.y); }
  if (G.boss && G.ck && G.ck.lvl === i) { const b = G.boss; b.hp = b.maxhp / 2; b.phase = 2; b.capsT = 5.5; b.ckCaps = true; G.titleT = 0; }   // dying in phase 2 starts you in phase 2
  G.total = G.enemies.filter(e => e.kind !== 'boss').length;
  for (const e of G.enemies) if (e.kind !== 'boss' && dist(e.x, e.y, info.start.x, info.start.y) < 9) { e.ang = Math.atan2(e.y - info.start.y, e.x - info.start.x); e.tang = e.ang; if (e.kind !== 'watch') e.pat = 'idle'; }   // foes near the start look away and stay put
  doorsInit(info.doors); barrelsInit(info.barrels);
  G.beltEdge = []; for (let y = 1; y < WD.h - 1; y++) for (let x = 1; x < WD.w - 1; x++) if (WD.t[y * WD.w + x] === T.CONV && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => WD.t[(y + dy) * WD.w + x + dx] === T.SHRED)) G.beltEdge.push([x, y]);
  playerReset(info.start.x, info.start.y);
  G.cam.x = info.start.x; G.cam.y = info.start.y; G.cam.trauma = 0; G.cam.punch = 0; G.camSnap = true;
  glUpload(R.mapTex, WD.w, WD.h, WD.u8); glUpload(R.decalTex, WD.dW, WD.dH, WD.dec); WD.mapDirty = WD.decDirty = false;
  if (G.L.boss) G.total = 0;
  const learnt = G.char === 'c' ? bookNew() : [];   // the Conjurer learns a spell in some chapters: it is announced with the chapter's name, and picked
  if (learnt.length && G.char === 'c' && G.autoPick !== G.lvl) { G.autoPick = G.lvl; spellPick(G.lvl === 0 ? 'ZAP' : learnt[learnt.length - 1].w, true); } else if (G.char === 'c' && !bookWord(G.selW)) G.selW = bookNow()[0].w;   // the word a chapter teaches is picked only the first time in: a restart keeps her pick
  $('hTitle').innerHTML = `<span class="n">${escH(G.L.num)}</span><span class="t">${escH(G.L.name.toLowerCase())}</span><span class="m">${escH(G.L.teach)}</span>` + learnt.map(s => `<span class="ns">▸ ${s.w} · ${escH(s.tag)}</span>`).join('');
  G.titleT = 0; for (const k in HUD) delete HUD[k];
}
function playerLit() {
  if (!G.L.blind) return 1;
  let L = 0;
  for (const l of G.lamps) { const d = dist(l.x, l.y, P.x, P.y); if (d < 7.5 && los(l.x, l.y, P.x, P.y)) L += (1 - d / 7.5) ** 2 * 1.4; }
  for (const d of G.dyn) { const dd = dist(d.x, d.y, P.x, P.y); if (dd < d.rad) L += (1 - dd / d.rad) * d.int * (1 - d.t / d.life); }
  for (const e of G.enemies) if (!e.dead && e.kind === 'watch' && e.state !== 'stun') { const dx = P.x - e.x, dy = P.y - e.y, d = Math.hypot(dx, dy); if (d < LANTERN.r && Math.abs(angN(Math.atan2(dy, dx) - e.ang)) < LANTERN.a && los(e.x, e.y, P.x, P.y)) L += 1.2; }
  if (P.upper) L += 1.5;
  return L;
}

// --- update
function gameUpdate(rdt) {
  if (G.hitstop > 0) { G.hitstop -= rdt; P.upCd -= rdt; P.cd -= rdt; waveUpdate(rdt); G.hsF = G.hsF || IN.fireP; G.hsR = G.hsR || IN.rollP; return; }   // the ⇧ cooldown keeps running through a freeze, and a click or roll pressed in it is kept for the first frame after
  if (G.hsF) { IN.fireP = true; G.hsF = false; } if (G.hsR) { IN.rollP = true; G.hsR = false; }
  G.lt += G.inc && !G.inc.dry && !G.inc.idle && !(G.inc.aimless > 0) ? rdt * 0.15 : rdt;   // the clock follows the world: the Conjurer's held pen barely counts
  let ts = 1, ps = 1;
  if (P.alive && P.upper && G.char === 'a' && !G.capsOn) { ts = 0.3; ps = 0.92; }   // CAPS LOCK's forced capitals get no slow-motion
  else if (P.alive && P.upper && G.char === 'c' && !G.capsOn && (G.linger > 0 || (G.inc && !G.inc.dry && !G.inc.idle))) { ts = 0.6; ps = 0.92; }   // slow-motion only while a word is in hand or landing: a dry, idle or cancelled pen gets none
  if (G.L.timeMech && P.alive && !P.upper) {
    const sp = Math.hypot(P.vx, P.vy) / CH[G.char].speed, act = G.castT > 0 ? 1 : (P.cd > 0 || P.dash || P.roll > 0 || P.bite || (P.boom && P.boom.out)) ? 0.6 : 0;
    ts *= clamp(0.05 + Math.max(sp, act), 0.05, 1);
  }
  if (G.slowT > 0) { G.slowT -= rdt; ts *= 0.3; }
  if (G.inc && !incCan()) { if (G.capsOn) incClose(false); else incCancel(); }   // CAPS LOCK takes the pen away: no fee
  if (G.stopT > 0) { G.stopT -= rdt; ts = Math.min(ts, 0.04); }   // STOP: the world waits, you do not
  if (G.inc && !G.inc.dry && !G.inc.idle) { ts = Math.min(ts, CHARGE_TS); ps = CHARGE_PS; if (G.inc.t >= G.inc.max) { const S = chargeSpell(); if (S && spellTargets(S)) { incCast(); if (IN.shift && !G.cleared && G.enemies.some(e => !e.dead && (e.kind !== 'boss' || foeLive(e)))) IN.fresh = true; } else { G.inc.idle = true; fizzle('no target'); buzz(30); } } }   // the pen is up: the world all but stops, she can still walk
  if (G.freeCaps > 0) G.freeCaps -= rdt;
  G.ts = ts; G.pScale = ps;
  const wdt = rdt * ts;
  waveUpdate(rdt);
  P.lit = playerLit();
  playerUpdate(rdt);
  if (G.sqPend.length) { const held = IN.shift ? G.time - IN.shAt >= 0.2 - 1e-6 : (IN.relAt || 0) - IN.shAt >= 0.2 - 1e-6; if (held || !IN.shift) { if (held) for (const q of G.sqPend) { G.score += q.v; popup(q.x, q.y - 0.7, '+' + q.v); } else if (!G.sqHint) { G.sqHint = 1; const q = G.sqPend[0]; popup(q.x, q.y - 0.7, '+' + q.v + ' · hold ⇧', [0.6, 0.6, 0.66]); } G.sqPend.length = 0; } }   // the held ⇧ pays the squish bonus it was owed
  G.flowT -= rdt; const ftx = Math.floor(P.x), fty = Math.floor(P.y);
  if (G.flowDirty || G.flowT <= 0 || ftx !== G.ftx || fty !== G.fty) { flowBuild(P.x, P.y); G.flowDirty = false; G.flowT = 0.5; G.ftx = ftx; G.fty = fty; }
  enemiesUpdate(wdt); bulletsUpdate(wdt); doorsUpdate(wdt); barrelsUpdate(wdt); shocksUpdate(wdt); delayedUpdate(wdt); partsUpdate(wdt); runesUpdate(rdt); worldTimers(wdt);
  G.comboT -= rdt; if (G.comboT <= 0 && G.combo > 0) { G.comboFloor = G.comboSaved || G.combo < 4 || G.exitOpen || (G.boss && G.boss.state !== 'fight') || (!G.L.boss && !G.enemies.some(o => !o.dead && o.kind !== 'boss')) ? 0 : Math.floor(G.combo / 2); G.comboSaved = G.comboSaved || G.comboFloor > 0; if (G.comboFloor > 0 && P.alive) { burst(P.x, P.y - 2.2, 'CHAIN KEPT ×' + G.comboFloor, 0.7, [1, 0.82, 0.3, 1], WHT, { now: true, life: 1.1, star: false }); SFX.combo(G.comboFloor); } G.combo = 0; }   // the first broken chain of 4+ in a chapter keeps half its count for the next one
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
// where the camera wants to be (with her at px, py)
function camTarget(px = P.x, py = P.y) {
  const ox = P.x, oy = P.y; P.x = px; P.y = py;   // the rules below read her position
  const c = G.cam, live = ['play', 'dead', 'paused', 'results'].includes(G.state);
  let tx, ty;
  if (live || G.state === 'intro') {
    tx = P.x; ty = P.y;
    if (G.state === 'play' && P.alive) { tx += clamp(IN.wx - P.x, -14, 14) * 0.28; ty += clamp(IN.wy - P.y, -9, 9) * 0.28; }
    if (G.state === 'play' && P.alive && IN.touch && IN.shift && G.time - (AIM.pvT || -9) < 0.1) { tx = P.x + (AIM.bex - P.x) * 0.55; ty = P.y + (AIM.bey - P.y) * 0.55; }   // a phone shows where the blink lands
    const B = G.boss; if (B && !B.dead && B.state !== 'dying' && P.alive && live) { const dx = B.x - P.x, dy = B.y - P.y; if (dx * dx + dy * dy < 22 * 22) { const hh0 = R.H / 2 / (c.zoom || 60), k = innerHeight < 520 || Math.abs(dy) > hh0 * 0.7 ? 0.5 : 0.3; tx += clamp(dx, -10, 10) * k; ty += clamp(dy, -10, 10) * k; } }
  } else { tx = WD.w / 2 + Math.sin(G.time * 0.11) * WD.w * 0.28; ty = WD.h / 2 + Math.sin(G.time * 0.07 + 1) * WD.h * 0.22; }
  { const hw = R.W / 2 / (c.zoom || 60), hh = R.H / 2 / (c.zoom || 60), m = 2.2;
    tx = WD.w + 2 * m < hw * 2 ? WD.w / 2 : clamp(tx, hw - m, WD.w - hw + m);
    if (IN.touch && G.state === 'play' && P.alive && G.boss && !G.boss.dead && innerHeight > innerWidth) { const B = G.boss; if (B.w < 2 * hw - 0.8) tx = clamp(tx, B.x + B.w / 2 + 0.4 - hw, B.x - B.w / 2 - 0.4 + hw); }   // portrait: his whole body in the picture
    if (IN.touch && G.state === 'play' && P.alive) tx = G.L.boss ? clamp(tx, P.x - 0.7 * hw, P.x + 0.7 * hw) : clamp(tx, P.x - 0.46 * hw, P.x + 0.6 * hw);
    ty = WD.h + 2 * m < hh * 2 ? WD.h / 2 : clamp(ty, hh - m, WD.h - hh + m);
    if (!IN.touch && G.state === 'play' && P.alive && G.boss && !G.boss.dead) { const tpp = (c.zoom || 60) * innerHeight / R.H; ty = Math.min(ty, P.y + hh - 110 / tpp); ty = Math.max(ty, P.y - hh + Math.max(80 / tpp, P.upper ? 2 : 1.2)); }   // and never cut off at the bottom (a CAPITAL hero is big)
    if (IN.touch && G.state === 'play' && P.alive) {   // phones: the hero stays above the thumbs and below the HUD strip (and the CAPS LORD stays in the picture)
      const tpp = (c.zoom || 60) * innerHeight / R.H, top = (innerHeight > innerWidth ? 120 : 64) / tpp, bot = Math.min(hh * 0.6, innerHeight * 0.27 / tpp);
      let lo = P.y - hh + bot, hi = P.y + hh - top - 1;
      const B = G.boss; if (B && !B.dead && B.state !== 'dying') { const bhi = B.y - 2.4 + hh - top; if (bhi < lo) lo = Math.max(P.y - hh + 90 / tpp, bhi); hi = Math.max(lo, Math.min(hi, bhi)); }
      ty = clamp(ty, lo, hi);
    } }
  P.x = ox; P.y = oy; return [tx, ty];
}
function camUpdate(rdt) {
  const c = G.cam, live = ['play', 'dead', 'paused', 'results'].includes(G.state);
  const [tx, ty] = camTarget();
  c.tx = tx; c.ty = ty;   // where the camera is going (CLEAR lays out against it)
  if (G.camSnap) { c.x = tx; c.y = ty; G.camSnap = false; }
  c.x = smooth(c.x, tx, live ? 7 : 1.2, rdt); c.y = smooth(c.y, ty, live ? 7 : 1.2, rdt);
  c.trauma = Math.max(0, c.trauma - rdt * 1.5); const s = c.trauma * c.trauma;
  c.sx = vnoise(G.time * 28) * s * 0.7; c.sy = vnoise(G.time * 28 + 50) * s * 0.7; const sr = vnoise(G.time * 22 + 90) * s * 0.06;
  c.kx = smooth(c.kx, 0, 10, rdt); c.ky = smooth(c.ky, 0, 10, rdt); c.punch = smooth(c.punch, 0, 7, rdt);
  const rows = innerHeight < 520 ? (G.L.boss ? (innerHeight < 300 ? 20 : innerHeight < 400 ? 24 : 18) : 14) : 16.5, fit = Math.min(R.H / rows, R.W / 13);   // at least 13 tiles across in portrait
  let fitT = fit; { const B = G.boss; if (IN.touch && B && !B.dead && B.state !== 'dying' && G.state === 'play' && P.alive) { const tpp = (c.zoom || 60) * innerHeight / R.H, need = Math.abs(B.y - P.y) + 2.6 + ((innerHeight > innerWidth ? 120 : 64) + innerHeight * 0.27) / tpp; const needX = Math.abs(B.x - P.x) + 4; fitT = Math.max(0.72 * fit, Math.min(fit, R.H / need, R.W / needX)); } }
  const base = fitT * (P.upper && G.char === 'b' ? 0.85 : 1) * (live ? 1 : 0.88) * (G.inc ? 0.9 : 1) * (G.slowT > 0 && G.cleared ? 1.15 : 1) * (!P.alive && live ? 1.18 : 1);
  c.zb = smooth(c.zb || base, base, 4, rdt); c.zoom = c.zb * (1 + c.punch); c.zbase = base;
  c.rotT = smooth(c.rotT, (G.state === 'play' ? clamp(-P.vx * 0.0035, -0.025, 0.025) : 0) + Math.sin(G.time * 0.5) * 0.008, 2.5, rdt);
  c.rot = c.rotT + sr; c.vx = c.x + c.sx + c.kx; c.vy = c.y + c.sy + c.ky;
  if (IN.lock) { IN.wx = IN.lock[0]; IN.wy = IN.lock[1]; return; }
  if (IN.touch) { padAim(); return; }   // on a phone the sticks aim (11_touch.js)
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
const GRADECOL = { S: '#e8b84e', A: '#9fb86a', B: '#ece3cf', C: '#c8603f', D: '#8a8378' };   // the codex inks
const ELCOL = { fire: '#e4853a', ice: '#7ec4b0', storm: '#9aa8dc', stone: '#d4be8c', arcane: '#be92d8' };
// the banner takes the first slot that clears the CAPS LORD's whole body (his crown is the fight's state), the hero, the thumb buttons and the move thumb;
// then the same without the move thumb; then the boss and buttons farthest from the hero; then boss and hero; then the boss alone
function placeMsg(force) {
  const el = $('hMsg'); if (!el.textContent) return;
  const tpp = (G.cam.zoom || 60) * innerHeight / Math.max(1, R.H), hy = (1 - worldToUV(P.x, P.y)[1]) * innerHeight, B = G.boss && !G.boss.dead && !G.boss.gone ? G.boss : null;
  const m = clamp(1.7 * tpp, 26, 60), bx = B ? worldToUV(B.x, B.y)[0] * innerWidth : 0, bw = B ? ((B.w / 2 + 0.8) * (1 + B.z * 0.05)) * tpp : 0, by0 = B ? (1 - worldToUV(B.x, B.y - B.z * 0.55)[1]) * innerHeight : 0, bh0 = B ? ((B.h / 2 + 0.7) * (1 + B.z * 0.05) + 0.1) * tpp : 0, sl = B && B.z > 0.5 && B.atk && B.atk.k === 'slam' ? B.atk : B && B.state === 'intro' && !B.landed ? { tx: B.x, ty: B.y } : null, byL = sl ? (1 - worldToUV(sl.tx, sl.ty)[1]) * innerHeight : 0, bhL = B ? (B.h / 2 + 0.5) * tpp : 0, bTop = sl ? Math.min(by0 - bh0, byL - bhL) : by0 - bh0, bBot = sl ? Math.max(by0 + bh0, byL + bhL) : by0 + bh0, by = (bTop + bBot) / 2, bh = (bBot - bTop) / 2;   // mid-slam: from where he is to where he lands
  const box = () => { const r = el.getBoundingClientRect(), c = (r.top + r.bottom) / 2, h = el.offsetHeight / 2, cx = (r.left + r.right) / 2, w = el.offsetWidth / 2; return { top: c - h, bottom: c + h, c, left: cx - w, right: cx + w }; };   // the layout box: the slam-in scale does not count
  const T = [...(IN.touch ? ['tShift', 'tRoll'] : []), ...(G.capsOn ? ['hCaps'] : [])].map(id => $(id).getBoundingClientRect()).filter(q => q.width), U = [];   // hard: the thumb buttons; soft: the move thumb, the word list
  if (IN.touch) {   // the move thumb and the Conjurer's word list are in the way too
    const sr = STICK_R(), mv = PAD.move; if (mv) U.push({ left: mv.x0 - sr, right: mv.x0 + sr, top: mv.y0 - sr, bottom: mv.y0 + sr, width: 1 }); else if (innerWidth > innerHeight) U.push({ left: 0, right: innerWidth * 0.36, top: innerHeight * 0.6, bottom: innerHeight, width: 1 }); else U.push({ left: 0, right: innerWidth * 0.5, top: innerHeight * 0.55, bottom: innerHeight, width: 1 });
    const sp = $('hSpell'); if (sp.classList.contains('on') && +getComputedStyle(sp).opacity > 0.05) { const q = sp.getBoundingClientRect(); if (q.width) U.push(q); }
  }
  const okH = (r, g) => !P.alive || hy < r.top - m + g || hy > r.bottom + m - g, BX = !B ? [] : sl ? [[bx, by0, bw, bh0], [worldToUV(sl.tx, sl.ty)[0] * innerWidth, byL, bw, bhL]] : [[bx, by, bw, bh]], clr = (r, q) => q[1] + q[3] < r.top || q[1] - q[3] > r.bottom || q[0] + q[2] < r.left || q[0] - q[2] > r.right, okB = r => BX.every(q => clr(r, q)), okAir = r => !B || clr(r, BX[0]), free = (r, L, g = 4) => L.every(q => r.bottom < q.top - g || r.top > q.bottom + g || r.right < q.left - g || r.left > q.right + g), okT = r => free(r, T, 8), okU = r => free(r, U);
  const cur = el.style.top, curL = el.style.left, S = innerHeight < 420 ? ['', '62%', '38%', '72%', '28%', '50%', '80%'] : ['', '62%', '38%', '80%', '28%', '50%', '72%'];
  const measure = () => {
    const M = []; el.style.left = ''; for (const s of S) { el.style.top = s; M.push({ s, dx: 0, r: box() }); }
    for (const o of M.slice()) for (const L of [[...T, ...U], T, U]) { const Q = L.filter(q => !free(o.r, [q])); if (!Q.length) continue; for (const dx of [Math.min(...Q.map(q => q.left)) - 10 - o.r.right, Math.max(...Q.map(q => q.right)) + 10 - o.r.left]) if (o.r.left + dx >= 8 && o.r.right + dx <= innerWidth - 8) M.push({ s: o.s, dx, r: { ...o.r, left: o.r.left + dx, right: o.r.right + dx } }); }   // or slide sideways, off whatever is in the way (or off the buttons alone)
    el.style.top = cur; el.style.left = curL; return M;
  };
  let M = measure();
  const pick = f => M.find(o => f(o.r)), far = f => { let best = null, bd = -1; for (const o of M) if (f(o.r) && Math.abs(o.r.c - hy) > bd) { bd = Math.abs(o.r.c - hy); best = o; } return best; };
  const all = r => okH(r, 0) && okB(r) && okT(r) && okU(r);
  if (!force) { const r = box(), th = pick(r => okH(r, 0) && okB(r) && okT(r)); if (okH(r, 6) && okB(r) && (okT(r) || !th)) return; }   // placed: only the hero, the boss or a button moves it, never a thumb landing; a little slack so a hero walking along the edge does not make it hop
  if (IN.touch && !pick(all) && el.textContent.length >= 16 && el.textContent.includes(' ') && !el.textContent.includes('\n')) {   // a long one-liner fits nowhere clear of the thumbs: try it as two lines
    const t0 = el.textContent, w0 = el.style.width; let i = t0.indexOf(' · '), k = 3; if (i < 0) { k = 1; const mid = (t0.length - 1) / 2; for (let j = t0.indexOf(' '); j >= 0; j = t0.indexOf(' ', j + 1)) if (i < 0 || Math.abs(j - mid) <= Math.abs(i - mid)) i = j; } const l1 = i, l2 = t0.length - i - k; if (/^\d+x /.test(t0) || Math.min(l1, l2) < 0.4 * Math.max(l1, l2)) i = -1; if (i >= 0) { el.style.width = ''; el.textContent = t0.slice(0, i) + '\n' + t0.slice(i + k); }
    const rg = document.createRange(); rg.selectNodeContents(el); const sc = el.getBoundingClientRect().width / Math.max(1, el.offsetWidth) || 1, w = Math.max(...[...rg.getClientRects()].map(q => q.width)); if (w > 0) el.style.width = Math.ceil(w / sc + 2) + 'px';
    if (i >= 0) { M = measure(); if (!pick(all) && !pick(r => okH(r, 0) && okB(r) && okT(r))) { el.textContent = t0; el.style.width = w0; M = measure(); } }
  }
  const ov = (r, q) => Math.max(0, Math.min(r.right, q[0] + q[2]) - Math.max(r.left, q[0] - q[2])) * Math.max(0, Math.min(r.bottom, q[1] + q[3]) - Math.max(r.top, q[1] - q[3]));
  const cost = r => BX.reduce((a, q, i) => a + ov(r, q) * (i ? 1 : 3), 0) + (okH(r, 0) ? 0 : 2e4) + (okT(r) ? 0 : 1.5e4);   // nothing is clear: the least of evils — his body worst, then the hero, the buttons, his landing spot
  const least = () => { let best = null, bc = 1e18; for (const o of M) { const c = cost(o.r); if (c < bc) { bc = c; best = o; } } return best; };
  const slim = B && sl ? [[bx, by0, (B.w / 2 + 0.3) * tpp, ((B.h / 2 + 0.3) * (1 + B.z * 0.05)) * tpp], BX[1]] : null, okS = r => !slim || slim.every(q => clr(r, q));
  const o = pick(all) || pick(r => okH(r, 0) && okB(r) && okT(r)) || (B && far(r => okB(r) && okT(r))) || (slim && pick(r => okH(r, 0) && okS(r) && okT(r))) || pick(r => okH(r, 0) && okB(r)) || (B && least());
  if (o) { el.style.top = o.s; el.style.left = o.dx ? `calc(50% + ${Math.round(o.dx)}px)` : ''; } else el.style.top = cur || '';
}
function hudUpdate(rdt) {
  if (!['play', 'dead', 'paused'].includes(G.state)) return;
  hset('score', Math.round(G.score), v => $('hScore').textContent = fmtInt(v));
  const gold = G.time < (G.goldT || 0); hset('combo', G.boss && G.boss.state === 'dying' ? 0 : G.combo >= 2 && G.comboT > 0 ? G.combo + (gold ? 0.5 : 0) : G.comboFloor > 0 && !G.exitOpen ? -G.comboFloor : 0, v => { const el = $('hCombo'), g = v % 1 !== 0; v = Math.floor(v); el.classList.toggle('kept', v < 0); if (v < 0) { el.textContent = `x${-v} kept`; el.style.color = ''; return; } const same = el.textContent === `x${v}`; el.textContent = v ? `x${v}` : ''; if (!same) el.classList.remove('pop'); if (v) { if (!same) { void el.offsetWidth; el.classList.add('pop'); } el.style.color = g ? '#ffcf5a' : v >= 10 ? '#ff4a5a' : v >= 5 ? '#ff9a3a' : ''; } });
  const ch = CH[G.char], hexc = '#' + ch.col.map(x => Math.round(x * 255).toString(16).padStart(2, '0')).join('');
  hset('mana', Math.round(P.meter) + (P.upper ? 'U' : 'l'), () => {
    const el = $('hMana'), v = P.meter; el.firstChild.style.width = v + '%'; el.classList.toggle('up', P.upper); el.classList.toggle('low', v < upMin() && !P.upper);
    if (v > (HUD.mv || 0) + 6) { el.classList.remove('gain'); void el.offsetWidth; el.classList.add('gain'); } HUD.mv = v;
    if (!el.querySelector('.tk')) { const t = document.createElement('b'); t.className = 'tk'; el.append(t); }
    el.querySelector('.tk').style.left = upMin() + '%';
  });
  hset('letter', G.char + (P.upper ? '1' : '0'), () => { const el = $('hLetter'); el.textContent = P.upper ? G.char.toUpperCase() : G.char; el.style.fontFamily = P.upper && G.char === 'c' ? 'var(--serif)' : ''; el.style.color = hexc; el.style.transform = P.upper ? 'scale(1.25) rotate(-4deg)' : ''; });
  if (!IN.touch && G.titleT > 0.5 && G.lt > 0.8 && (IN.u || IN.d || IN.l || IN.r)) G.titleT = 0.5;   // walking closes the card
  G.titleT -= rdt; hset('title', G.titleT > 0 && G.state === 'play', v => { const el = $('hTitle'); el.classList.toggle('on', v); document.body.classList.toggle('cardOn', v); if (v && !IN.touch) { el.style.top = G.L.boss ? '74%' : ''; const rc = el.getBoundingClientRect(), hy = (1 - worldToUV(P.x, P.y)[1]) * innerHeight; if (!G.L.boss && hy > rc.top - 40 && hy < rc.bottom + 40) el.style.top = '58%'; } if (v && IN.touch) { const uv = worldToUV(P.x, P.y); const port = innerHeight > innerWidth, hy = (1 - uv[1]) * innerHeight, tpp = (G.cam.zoom || 60) * innerHeight / Math.max(1, R.H); el.style.top = el.style.left = el.style.width = ''; const rc = el.getBoundingClientRect(), high = hy > rc.top - tpp * 1.2 && hy < rc.bottom + tpp * 1.2; el.style.top = port && high ? '56%' : ''; if (!port && high) { const hx = uv[0] * innerWidth, L = hx < innerWidth / 2, e0 = L ? hx + 1.5 * tpp : hx - 1.5 * tpp, w = Math.min(innerWidth * 0.56, L ? innerWidth - 16 - e0 : e0 - 16); if (w >= 260) { el.style.width = w + 'px'; el.style.left = (L ? e0 + w / 2 : e0 - w / 2) + 'px'; } else el.style.top = hy > innerHeight / 2 ? '10%' : '58%'; } } });
  if (IN.touch && G.state === 'play') { const uv = worldToUV(P.x, P.y), hx = uv[0] * innerWidth, hy = (1 - uv[1]) * innerHeight, tp1 = (G.cam.zoom || 60) * innerHeight / Math.max(1, R.H), r = (innerHeight > innerWidth ? 0.8 : 0.9) * tp1;
    const fs = G.enemies.filter(e => !e.dead && !e.gone && !(e.kind === 'ghost' && !e.vis)).map(e => { const u = worldToUV(e.x, e.y); return [u[0] * innerWidth, (1 - u[1]) * innerHeight, (e.kind === 'boss' ? 3 : 0.45) * tp1]; });
    for (const sp of $('hSpell').querySelectorAll('.sp')) { const q = sp.getBoundingClientRect(), under = (x, y, rr) => x + rr > q.left - 2 && x - rr < q.right + 2 && y + rr > q.top - 2 && y - rr < q.bottom + 2, v = !!q.width && (under(hx, hy, r) || fs.some(f => under(...f))); if (sp._u !== v) { sp._u = v; sp.classList.toggle('under', v); } }   // a word fades on its own when the hero or a foe is under it (the others stay lit)
    for (const id of ['tShift', 'tRoll']) { const b = $(id).getBoundingClientRect(), hit = G.enemies.some(e => !e.dead && !e.gone && !(e.kind === 'ghost' && !e.vis) && (() => { const u = worldToUV(e.x, e.y), x = u[0] * innerWidth, y = (1 - u[1]) * innerHeight; return x > b.left - 8 && x < b.right + 8 && y > b.top - 8 && y < b.bottom + 8; })()); hset('thin' + id, hit, v => $(id).classList.toggle('thin', v)); } }   // a foe under ⇧ or » shows through   // the list fades when the hero or a foe is under it   // the list steps aside only when it would cover the hero
  if (G.state === 'play' && IN.touch) { const mb = $('hMsg').getBoundingClientRect(); const ov = G.msgT > 0 && !!mb.width && G.enemies.some(e => !e.dead && !e.gone && !(e.kind === 'ghost' && !e.vis) && (() => { const u = worldToUV(e.x, e.y), x = u[0] * innerWidth, y = (1 - u[1]) * innerHeight; return x > mb.left - 8 && x < mb.right + 8 && y > mb.top - 8 && y < mb.bottom + 8; })()); if (ov) G.msgOvT = G.time; hset('msgOver', G.time - (G.msgOvT || -9) < 0.25, v => $('hMsg').classList.toggle('over', v)); }   // the banner steps back over a foe
  if (G.state === 'play') { const hb = $('hHint').getBoundingClientRect(), on = (x, y) => x > hb.left - 12 && x < hb.right + 12 && y > hb.top - 12 && y < hb.bottom + 12, sc = (x, y) => { const u = worldToUV(x, y); return [u[0] * innerWidth, (1 - u[1]) * innerHeight]; };
    hset('hintOver', !!hb.width && (on(...sc(P.x, P.y)) || G.enemies.some(e => !e.dead && !e.gone && !(e.kind === 'ghost' && !e.vis) && on(...sc(e.x, e.y)))), v => $('hHint').classList.toggle('over', v)); }   // a hint over a foe or the hero steps back
  // the Conjurer's words: the ones she knows and can pay for are lit; while the pen is up, the armed one is big
  const I = G.inc, book = G.char === 'c' && !G.capsOn && G.state === 'play' && P.alive ? bookNow() : [];
  const selS = book.length ? selSpell() : null;
  hset('spell', book.map(s => s.w + (P.meter >= s.cost ? 1 : 0) + (s === selS ? '*' : '') + (I && s === selS && !I.poor && !I.done ? I.li : '') + (I && I.done && I.loud && s === selS && G.time - I.wt < 0.25 ? 'F' : '')).join(',') + (I ? 'o' : '') + innerHeight + (IN.touch ? 't' : 'm'), v => {
    const el = $('hSpell'); el.classList.toggle('on', !!book.length); el.classList.toggle('open', !!I); if (!book.length) return;
    let two = false;
    if (IN.touch) { const q = $('tShift').getBoundingClientRect(), top = $('hScoreBox').getBoundingClientRect().bottom + 8; if (q.height) { el.style.bottom = Math.round(innerHeight - q.top + 14) + 'px'; el.style.right = Math.round(innerWidth - (q.left + q.width / 2 + 31)) + 'px'; } const bot = q.height ? q.top - 14 : el.getBoundingClientRect().bottom; two = book.length >= 4 || (book.length > 2 && (bot - top) / book.length - 6 < 40); const three = two && book.length >= 5 && (bot - top) / Math.ceil(book.length / 2) - 6 < 40, rows = Math.ceil(book.length / (three ? 3 : two ? 2 : 1)); el.classList.toggle('two', two); el.classList.toggle('three', three); el.style.setProperty('--row', clamp((bot - top) / rows - 6, 26, 44) + 'px'); } else { el.style.bottom = el.style.right = ''; el.classList.remove('two', 'three'); }   // a hybrid device back on the mouse gets the desktop bar   // anchored 14 px above ⇧ whatever the layout, so the choice of one or two columns never flips on a rebuild; thumb-sized rows
    el.innerHTML = (IN.touch && !two ? book.slice().reverse() : book).map(s => {   // on a phone the first word sits nearest the thumb
      const ok = P.meter >= s.cost, sel = s === selS, wr = I && sel && !I.poor && !I.done ? I.li : 0;
      const w = wr ? `${s.w.slice(0, wr)}<u>${s.w.slice(wr)}</u>` : s.w;
      return `<span class="sp${ok ? ' ok' : ''}${sel ? ' sel' : ''}${sel && I ? ' arm' : ''}${sel && I && I.done && I.loud && G.time - I.wt < 0.25 ? ' full' : ''}" data-w="${s.w}" style="color:${s.hc || ELCOL[s.el]}"><b class="n">${book.indexOf(s) + 1}</b>${w}<i>${s.cost}</i></span>`;
    }).join('');
    { const e = el.querySelector('.sel'), a = G.time - G.selT; if (e && a < 0.28) { e.classList.add('pick'); e.style.animationDelay = -a + 's'; } }   // a rebuild mid-kick keeps the kick going
  });
  hset('selT', G.selT, () => { const el = $('hSpell').querySelector('.sel'); if (el && G.time - G.selT < 0.3) { el.classList.remove('pick'); void el.offsetWidth; el.classList.add('pick'); } });   // a fresh pick kicks
  const live = G.enemies.filter(e => !e.dead && e.kind !== 'boss');
  hset('left', G.L.boss || G.cleared ? '' : live.map(e => e.g).sort().join(''), v => {
    $('hLeft').innerHTML = [...v].slice(0, 28).map(g => { const D = Object.values(EDEF).find(d => d.g === g); const c = D ? '#' + D.col.map(x => Math.round(x * 255).toString(16).padStart(2, '0')).join('') : '#e8dec4'; return `<span style="color:${c}">${escH(g)}</span>`; }).join('');
  });
  const b = G.boss;
  hset('boss', b && !b.gone && b.state !== 'intro' ? Math.round(Math.max(0, b.hp) / b.maxhp * 200) : -1, v => { const el = $('hBoss'); el.style.display = v >= 0 ? 'block' : 'none'; if (v >= 0) el.firstChild.style.width = (v / 2) + '%'; });
  hset('bossHi', !!(b && !b.dead && b.z > 2 && (() => { const bar = $('hBoss').getBoundingClientRect(), cy = (1 - worldToUV(b.x, b.y - b.z * 0.55 - (b.h / 2 + 0.7) * (1 + b.z * 0.05))[1]) * innerHeight; return cy < bar.bottom + 8; })()), v => { $('hBoss').style.opacity = v ? 0.35 : ''; });   // only when his crown actually passes under the bar
  hset('caps', G.L.boss && G.capsOn ? (innerWidth < 600 ? 2 : 1) : 0, v => { const el = $('hCaps'); el.style.display = v ? 'block' : 'none'; el.textContent = IN.touch ? (innerWidth < 600 ? 'CAPS LOCK · hold ⇧ = small' : 'CAPS LOCK · hold ⇧ to be small') : 'CAPS LOCK · hold ⇧ to be small and hurt it'; el.style.marginLeft = ''; if (v && IN.touch) { const r = el.getBoundingClientRect(), b = $('tRoll').getBoundingClientRect(); if (b.width && r.right > b.left - 12 && r.bottom > b.top - 4 && r.top < b.bottom + 4) el.style.marginLeft = -Math.round(r.right - b.left + 12) + 'px'; } });
  G.msgT = (G.msgT || 0) - rdt; if (G.msgT > 0 && lim('placeMsg', G.boss && G.boss.atk ? 80 : 150)) placeMsg(false);   // faster while the CAPS LORD is on the move
  hset('msg', G.msgT > 0 ? G.msg : '', v => { const el = $('hMsg'); if (v) { const hy = (1 - worldToUV(P.x, P.y)[1]) * innerHeight; el.style.top = el.style.left = el.style.width = ''; el.textContent = v; if (IN.touch) { const lh = parseFloat(getComputedStyle(el).fontSize) * 1.25; if (el.offsetHeight > lh * 1.5 && v.includes(' · ')) { let bi = -1; for (let i = v.indexOf(' · '); i >= 0; i = v.indexOf(' · ', i + 1)) if (bi < 0 || Math.abs(i - v.length / 2) < Math.abs(bi - v.length / 2)) bi = i; el.textContent = v.slice(0, bi) + '\n' + v.slice(bi + 3); } if (el.offsetHeight > lh * 1.5) { const rg = document.createRange(); rg.selectNodeContents(el); const sc = el.getBoundingClientRect().width / Math.max(1, el.offsetWidth) || 1, w = Math.max(...[...rg.getClientRects()].map(q => q.width)); if (w > 0) el.style.width = Math.ceil(w / sc + 2) + 'px'; } }   /* a wrapped banner breaks at its '·' and is as wide as its widest line */ const rc = el.getBoundingClientRect(); placeMsg(true); { const r = el.getBoundingClientRect(), c0 = (r.top + r.bottom) / 2, h = el.offsetHeight / 2 + 12, cx = (r.left + r.right) / 2, w = el.offsetWidth / 2 + 12, tp = (G.cam.zoom || 60) * innerHeight / Math.max(1, R.H); for (const f of G.fxs) if (f.k === 'burst') { const uv = worldToUV(f.x, f.y), sx = uv[0] * innerWidth, sy = (1 - uv[1]) * innerHeight; if (Math.abs(sy - c0) < h + (f.hh || 0.4) * tp && Math.abs(sx - cx) < w + (f.hw || 1) * tp) f.life = Math.min(f.life, f.t + 0.12); } }   /* the banner does not print over a sound-word */ const c = G.msgCol || YEL; el.style.color = `rgb(${c[0] * 255},${c[1] * 255},${c[2] * 255})`; } el.classList.toggle('on', !!v); });
  let hint = '';   // the whole tutorial: two prompts, gone for good once you have let go of ⇧ once; and roll, the first time arrows fly
  if (G.state === 'play' && P.alive && !G.tutRoll && G.bullets.some(b => b.own === 'e' && dist(b.x, b.y, P.x, P.y) < 4)) G.rollHint = G.time;
  if (P.roll > 0 && G.rollHint) { G.tutRoll = true; store.set('tutRoll', true); }
  if (G.state === 'play' && P.alive && G.rollHint && !G.tutRoll && G.time - G.rollHint < 3) hint = IN.touch ? '» rolls through arrows' : 'space · roll through arrows';
  else if (G.state === 'play' && P.alive && !G.inc && !P.upper) {
    const done = G.char === 'c' ? G.castN >= 6 || (G.castN >= 1 && (G.tutSel || bookNow().length < 2)) : G.tutUp;
    if (!done) hint = G.lvl === 0 && G.kills === 0 && G.lt < 8 ? (IN.touch ? (innerWidth <= 360 ? 'left: move\nright: strike' : 'left: move · right: strike') : 'WASD · click') : IN.touch ? (G.char === 'c' ? (innerWidth <= 400 ? 'hold a spell\ndrag · let go' : 'hold a spell · drag · let go') : innerWidth <= 360 ? '⇧ hold · drag\nlet go' : 'hold ⇧ · drag to aim · let go') : G.char === 'c' ? (G.castN >= 1 ? 'wheel / 1–5: change spell' : 'hold ⇧ · let go to cast') : 'hold ⇧ · let go';
  }
  if (G.state === 'play' && P.alive && G.char === 'c' && G.inc && G.inc.done && G.castN < 6) hint = (IN.touch ? 'let go = ' : 'let go ⇧ = ') + G.inc.done.w + (G.tutSel || bookNow().length < 2 ? '' : IN.touch ? '' : ' · wheel: change');   // while the pen is up: what letting go will do
  if (G.capsOn || (G.titleT > 0 && IN.touch) || G.msgT > 0 || (G.boss && !G.boss.dead) || G.fxs.some(f => f.k === 'fig' && f.txt === 'CLEAR')) hint = '';   // one thing at a time
  hset('clr', G.cleared || G.fxs.some(f => f.k === 'fig' && f.txt === 'CLEAR'), v => $('hSpell').classList.toggle('clr', v));
  hset('hint', hint, v => { $('hHint').textContent = v; $('hSpell').classList.toggle('teach', /change spell|hold a spell/.test(v)); });   // the hint about the list makes the list glow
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
  if (G.state !== 'play' || !P.alive || (IN.touch && !PAD.sh && !PAD.aim && !PAD.target && !G.inc)) { AIM.live = false; return; }
  const ch = CH[G.char], up = P.upper, sp = 0.42 + (P.cd > 0 ? 0.18 : 0) + P.up * 0.1, dt = G.fdt || 1 / 60;
  const cc = mix3(ch.col, [0.96, 0.92, 0.8], 0.45 + 0.2 * Math.sin(G.time * 7)), dk = [0.02, 0.02, 0.02];
  const foe = IN.touch && !PAD.sh && PAD.target && PAD.target.kind ? PAD.target : aimFoe(); let lx, ly, rx, ry, s, sx = 1, rot;   // on a phone the brackets hold the lock (a led foe too)
  if (foe) {
    const boss = foe.kind === 'boss', fy = boss ? foe.y - foe.z * 0.55 : foe.y, hw = boss ? foe.w / 2 + 0.6 : foe.size * 0.38 + 0.34;
    const breathe = 0.07 * Math.sin(G.time * 9);
    lx = foe.x - hw - breathe; rx = foe.x + hw + breathe; ly = ry = fy; s = boss ? foe.h : foe.size * 0.94; sx = Math.min(1, 2.3 / s); rot = 0;
  } else { rot = G.time * (up ? 2.8 : 1.1); lx = IN.wx - Math.cos(rot) * sp; ly = IN.wy - Math.sin(rot) * sp; rx = IN.wx + Math.cos(rot) * sp; ry = IN.wy + Math.sin(rot) * sp; s = 1.1; }
  if (!AIM.live) Object.assign(AIM, { lx, ly, rx, ry, s, sx, rot, live: true });
  if (AIM.kick) { AIM.kick = 0; AIM.s *= 1.15; }   // a touch acknowledges at once, brackets new or not
  const k = foe ? 26 : 18;
  AIM.lx = smooth(AIM.lx, lx, k, dt); AIM.ly = smooth(AIM.ly, ly, k, dt); AIM.rx = smooth(AIM.rx, rx, k, dt); AIM.ry = smooth(AIM.ry, ry, k, dt);
  AIM.s = smooth(AIM.s, s, k, dt); AIM.sx = smooth(AIM.sx, sx, k, dt); AIM.rot += angN(rot - AIM.rot) * (1 - Math.exp(-k * dt));
  const glow = foe ? 0.45 : 1.3, bc = foe ? mix3(ch.col, [1, 1, 1], 0.3 + 0.15 * Math.sin(G.time * 9)) : cc;   // big brackets glow less, or the bloom melts them
  const onHero = (bx, by) => P.alive && Math.abs(P.x - bx) < 1.2 && Math.abs(P.y - by) < AIM.s / 2 + 0.5, hl = onHero(AIM.lx, AIM.ly), hr = onHero(AIM.rx, AIM.ry);   // a bracket never covers the hero
  const mem = IN.touch && !PAD.sh && !PAD.aim && PAD.target ? 0.7 * (PAD.target === PAD.lock ? clamp((2.5 - (G.time - (PAD.lockT || -9))) / 0.5, 0, 1) : 1) : 1;   // a remembered lock (no thumb down) reads as memory and fades out
  const pv = G.char === 'a' && up && IN.shift && !(G.linger > 0) && !P.dash && !G.capsOn && !IN.struck, pa = pv ? 0.4 : 1;   // the blink's preview is up: the lock brackets step back for its marks
  gspr(hl ? 1 : 2, sAct(up ? '{' : '['), AIM.lx, AIM.ly, AIM.s, AIM.rot, bc, (hl ? 0.35 : 1) * mem * pa, dk, (hl ? 0.3 : 1) * mem * pa, glow, 0, AIM.sx, 1);
  gspr(hr ? 1 : 2, sAct(up ? '}' : ']'), AIM.rx, AIM.ry, AIM.s, AIM.rot, bc, (hr ? 0.35 : 1) * mem * pa, dk, (hr ? 0.3 : 1) * mem * pa, glow, 0, AIM.sx, 1);
  spr(2, IN.touch && foe ? foe.x : IN.wx, IN.touch && foe ? foe.y : IN.wy, 0.6, 0.6, 0, sAct(up ? '+' : '·'), [1, 1, 1], 1, dk, 1, 0.6);
  if (pv) {   // the blink's line while ⇧ is held: where she lands, who dies on it (one pair of brackets per cluster), ×N for a multi-kill
    G.vault = true; const ba = blinkA(), bl = blinkLen(ba), L = Math.min(bl, rayLen(P.x, P.y, ba, bl)); G.vault = false;   // she vaults tables, so does the preview
    const ex = P.x + Math.cos(ba) * L, ey = P.y + Math.sin(ba) * L, gold = [1, 0.85, 0.35], grey = [0.55, 0.55, 0.6], k = IN.touch ? 1.4 : 1, live = strikeWorth(), die = []; AIM.bex = ex; AIM.bey = ey; AIM.pvT = G.time;
    if (live) for (const e of G.enemies) if (foeLive(e) && e.kind !== 'boss' && segDist(e.x, e.y, P.x, P.y, ex, ey) < e.r + 0.55) {
      const o = e.size * 0.42 + 0.25; if (e.hp <= 2 || e.state === 'stun') { die.push(e); continue; }
      spr(2, e.x - o, e.y, 0.8 * k, 0.8 * k, 0, sAct('('), grey, 0.9, dk, 0.8, 0); spr(2, e.x + o, e.y, 0.8 * k, 0.8 * k, 0, sAct(')'), grey, 0.9, dk, 0.8, 0);   // grey ( ) on a foe she hits but does not kill
    }
    const gs = []; for (const e of die) { const g = gs.find(g => g.some(f => dist(f.x, f.y, e.x, e.y) < (f.size + e.size) * 0.42 + 0.5 + 0.8 * k)); if (g) g.push(e); else gs.push([e]); }   // foes close together share one pair of brackets
    for (const g of gs) { let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const e of g) { const o = e.size * 0.42 + 0.25; x0 = Math.min(x0, e.x - o); x1 = Math.max(x1, e.x + o); y0 = Math.min(y0, e.y); y1 = Math.max(y1, e.y); } const h = Math.max(0.8 * k, y1 - y0 + 0.8 * k), cy = (y0 + y1) / 2;
      spr(2, x0, cy, 0.8 * k, h, 0, sAct('['), gold, 0.95, dk, 0.8, 0.9); spr(2, x1, cy, 0.8 * k, h, 0, sAct(']'), gold, 0.95, dk, 0.8, 0.9); }
    const n = die.length; if (n > (AIM.lineMax || 0)) { if (G.time - (AIM.lineT || -9) > 0.12) { SFX.tick(); buzz(8); } AIM.lineT = G.time; AIM.lineMax = n; }   // a tick when the line gains a kill (once per new best in this hold)
    if (!live || !n) { glyphLine(2, P.x + Math.cos(ba) * 1.2, P.y + Math.sin(ba) * 1.2, ex, ey, grey, 0.45, 0.5 * k, 'line', 0, 0); spr(2, ex, ey, 0.9 * k, 0.9 * k, 0, SLOT.RING, grey, 0.55, dk, 0, 0); }   // letting go would kill nobody: grey
    else {
      glyphLine(2, P.x + Math.cos(ba) * 1.2, P.y + Math.sin(ba) * 1.2, ex, ey, mix3(CH.a.col, gold, 0.5), 0.8, 0.6 * k, 'line', 0, 0.9);
      const keg = G.barrels.find(b => (b.alive || b.fuse >= 0) && dist(b.x, b.y, ex, ey) < 2.9), pu = 0.5 + 0.5 * Math.sin(G.time * 50);
      spr(2, ex, ey, 1.1 * k, 1.1 * k, 0, SLOT.RING, keg ? [1, 0.55 + 0.15 * pu, 0.2] : CH.a.col, keg ? 0.6 + 0.4 * pu : 0.8, dk, 0, 0.9);   // a keg at the landing: orange, she rides its blast out
      if (keg) dotRing(keg.x, keg.y, 2.7, [1, 0.6, 0.25], 0.55 + 0.3 * pu, '·', 0.6, 2, 0.8);
      if (n >= 2) { const pk = clamp(1 - (G.time - (AIM.lineT || -9)) / 0.15, 0, 1); text(2, '×' + n, (() => { const hw = R.W / 2 / (G.cam.zoom || 60); return clamp(ex, G.cam.x - hw + 0.9 * k, G.cam.x + hw - 0.9 * k); })(), ey - 0.9 * k - 0.5, (1 + 0.3 * pk) * k, 0, 'act', gold, 1, dk, 1, { glow: 0.9 }); }
    }
  } else AIM.lineMax = 0;
  if (G.char === 'b' && up && IN.shift && !G.capsOn && !IN.struck) {   // the quake's reach while B is held: small for a tap, full once held 0.2 s; gold when someone is in it
    const r = quakeR(), ok = quakeWorth(r), gold = [1, 0.85, 0.35]; if (AIM.qr && r > AIM.qr + 0.5) { SFX.tick(); buzz(6); P.pop = Math.max(P.pop, 0.3); AIM.qrT = G.time; } AIM.qr = r;
    const fl = clamp(1 - (G.time - (AIM.qrT || -9)) / 0.12, 0, 1);   // the ring flashes as it grows to full
    dotRing(P.x, P.y, r, ok ? gold : [0.6, 0.6, 0.66], ok ? 0.85 + 0.15 * fl : 0.45, '·', 0.6, 2, (0.8 + 0.3 * fl) * (IN.touch ? 1.2 : 1));
    if (ok) for (const e of G.enemies) if (foeLive(e) && e.kind !== 'boss' && dist(e.x, e.y, P.x, P.y) < r + e.r - 0.1) { if (e.kind === 'heavy' && e.hp > 2 && e.state !== 'stun') { const o = e.size * 0.42 + 0.25, g = [0.55, 0.55, 0.6]; spr(2, e.x - o, e.y, 0.8, 0.8, 0, sAct('('), g, 0.9, dk, 0.8, 0); spr(2, e.x + o, e.y, 0.8, 0.8, 0, sAct(')'), g, 0.9, dk, 0.8, 0); continue; } if (!e.qIn || G.time - e.qIn > 0.1) e.qIn0 = G.time; e.qIn = G.time; const pk = clamp(1 - (G.time - e.qIn0) / 0.12, 0, 1), sz = (IN.touch ? 1.4 : 1.1) * (1 + 0.4 * pk); spr(2, e.x, e.y + e.size * 0.45, sz, sz, G.time * 3, sAct('✦'), [1, 0.97, 0.8], 1, dk, 0.9, 1.4); }   // who the quake takes: a white star over each, popping in
  } else AIM.qr = 0;
  if (G.char === 'c' && !G.inc && !G.capsOn && !IN.touch && bookNow().length) { const s = selSpell(), ok = P.meter >= s.cost, pk = clamp(1 - (G.time - G.selT) / 0.3, 0, 1); text(2, s.w, IN.wx, IN.wy + (foe ? AIM.s / 2 + 0.75 : 1.15), 0.5 * (1 + pk * 0.5), 0, 'act', ok ? ELEMDEF[s.el].col2 : [0.55, 0.55, 0.6], (ok ? 0.65 : 0.4) + pk * 0.35, dk, 0.5, { glow: 0.5 }); }
  if (up && !G.inc && !IN.touch && G.char !== 'a') for (let i = 0; i < 4; i++) { const an = G.time * 2 + i * PI / 2; spr(2, IN.wx + Math.cos(an) * 1.1, IN.wy + Math.sin(an) * 1.1, 0.4, 0.4, 0, sRune(i * 5 + Math.floor(G.time * 3)), G.L.P.c.Sh, 0.7, [0, 0, 0], 0.5, 1); }
}
function exitArrowDraw() {
  if (!G.cleared || G.L.boss || !P.alive || G.state !== 'play' || !G.info.exits.length) return;
  let best = null, bd = 1e9; for (const x of G.info.exits) { const d = dist(x.x, x.y, P.x, P.y); if (d < bd) { bd = d; best = x; } }
  if (bd < 1.5) return; const a = Math.atan2(best.y - P.y, best.x - P.x), k = 1.65 + Math.sin(G.time * 7) * 0.2;
  gspr(2, sAct('»'), P.x + Math.cos(a) * k, P.y + Math.sin(a) * k, 1.25, a, G.L.P.c.Acc, 1, [0.02, 0.02, 0.02], 1, 1.0);
}
// the last belt tile before a grinder, when it is running into it: a pulsing red arrow
function beltWarnDraw() { for (const [x, y] of G.beltEdge || []) { const d = convDir(x + 0.5, y + 0.5); if (tt(x + 0.5 + d[0], y + 0.5 + d[1]) !== T.SHRED) continue; spr(0, x + 0.5, y + 0.5, 1.35, 1.35, Math.atan2(d[1], d[0]), sAct('>'), [1, 0.25, 0.15], 0.8 + 0.2 * Math.sin(G.time * 12), [0, 0, 0], 0.7, 1.5); } }
function crackDraw() { if (G.L.mech !== 'CHASMS' || !P.alive) return; const x = Math.floor(P.x), y = Math.floor(P.y), s = WD.s[y * WD.w + x];
  for (let ty = y - 2; ty <= y + 2; ty++) for (let tx = x - 2; tx <= x + 2; tx++) { if ((tx === x && ty === y) || tx < 0 || ty < 0 || tx >= WD.w || ty >= WD.h) continue; const j = ty * WD.w + tx; if (WD.t[j] === T.CRACK && WD.s[j] > 0.35) spr(1, tx + 0.5, ty + 0.5, 0.85, 0.85, 0, SLOT.RING, WD.s[j] > 0.7 ? [1, 0.35, 0.2] : [1, 0.75, 0.2], Math.min(0.55, 0.2 + 0.45 * WD.s[j]) * (WD.s[j] > 0.85 ? 0.6 + 0.4 * Math.abs(Math.sin(G.time * 12.6)) : 1), [0, 0, 0], 0, 0.8); }   // a crack you just left still remembers you
  if (WD.t[y * WD.w + x] !== T.CRACK || s < 0.05) return; spr(0, x + 0.5, y + 0.5, 1.6, 1.3, 0, SLOT.SOFT, [1, 0.2, 0.1], Math.min(0.8, s * 0.9), [0, 0, 0], 0, 1.2); const bl = s > 0.7 && Math.floor(G.time * 14) % 2 === 0; const big = P.upper && G.char === 'b' ? 5 : 1.25; spr(2, big > 2 ? P.x : x + 0.5, big > 2 ? P.y : y + 0.5, big, big, 0, SLOT.RING, bl ? [1, 1, 1] : big > 2 ? [1, 0.85, 0.2] : [1, 0.2, 0.1], big > 2 ? 0.7 + 0.3 * s : 0.5 + 0.5 * s, [0, 0, 0], 0, 1.2); if (big > 2 && s > 0.4) text(2, '!', P.x, (() => { const zz = G.cam.zoom || 60, tp = zz * innerHeight / Math.max(1, R.H), top = G.cam.y - R.H / 2 / zz + (IN.touch ? 90 : 64) / tp; return P.y - 4.6 < top ? P.y + 2.8 : P.y - 3.4; })(), 2.4, 0, 'act', bl ? [1, 1, 1] : [1, 0.9, 0.3], 1, [0, 0, 0], 0.9); }   // it is giving way under you
function render() {
  SBn[0] = SBn[1] = SBn[2] = 0; FBn[0] = FBn[1] = 0;
  beltWarnDraw(); crackDraw(); doorsDraw(); lampsDraw(); runesDraw(); barrelsDraw(); enemiesDraw();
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
    wave: [WAVE.x, WAVE.y, WAVE.r, WAVE.state, WAVE.prev], fr: (() => { const a = new Float32Array(20); WAVE.fr.slice(-5).reverse().forEach((f, i) => a.set([f.x, f.y, f.r, f.s], i * 4)); return a; })(), amb: G.L.amb, pal: G.L.P, sky: G.sky, air: G.L.air || 0.026,
    post: { ab: (0.25 + Math.min(G.ab, 8)) * FXQ.k, flash: G.flash * FXQ.k, flashCol: G.flashCol, inv: G.inv > 0.3 && FXQ.k > 0.5 ? 1 : 0,   /* a crisp negative for a few frames, never a grey fade */ speed: G.speed, fx: f[0], fy: f[1], desat: G.desat, vig: G.vig, bloom: 0.9, thr: 0.46, scan: 0.09 }
  });
}
let last = performance.now(), errs = 0;
// dynamic resolution: if frames keep running long (a phone, an old laptop), render fewer pixels; the glyphs stay crisp enough
const PERF = { ema: 1 / 60, t: 0, fixed: /fixedres/.test(location.search) };
function perfTick(dt) {
  if (PERF.fixed || G.state !== 'play' || dt > 0.25) return;
  PERF.ema = lerp(PERF.ema, dt, 0.05); PERF.t += dt; if (PERF.t < 2) return; PERF.t = 0;
  const s = R.scale || 1;
  if (PERF.ema > 1 / 42 && s > 0.5) { R.scale = Math.max(0.5, s * 0.85); glResize(); }
  else if (PERF.ema < 1 / 58 && s < 1) { R.scale = Math.min(1, s * 1.08); glResize(); }
}
function loop(now) {
  requestAnimationFrame(loop);
  let rdt = (now - last) / 1000; last = now;
  perfTick(rdt); rdt = clamp(rdt, 0, 1 / 20);
  try {
    G.time += rdt; musTick(); MUS.beat *= Math.exp(-rdt * 7);
    padUpdate(rdt); logoTick(rdt);
    if (G.state === 'play') { if (!G.frozen) gameUpdate(rdt); }
    else if (['title', 'select', 'issues', 'intro'].includes(G.state)) demoUpdate(rdt);
    else if (G.state === 'dead' || G.state === 'results') { partsUpdate(rdt * 0.3); waveUpdate(rdt); }
    if (G.state === 'results' && G.resCount && G.resCount.t < 1) { const C = G.resCount; C.t = Math.min(1, C.t + rdt / 0.7); $('rStats').textContent = fmtInt(C.to * outCubic(C.t)) + C.txt; if (C.t < 1 && lim('cnt', 45)) SFX.key(); }
    camUpdate(rdt); fxUpdate(rdt);
    G.ab = smooth(G.ab, 0, 5, rdt); G.flash = Math.max(0, G.flash - rdt * 2.6); G.inv = Math.max(0, G.inv - rdt * 3);
    G.speed = smooth(G.speed, G.state === 'play' && P.alive ? (P.dash || P.bite ? 0.9 : P.upper ? 0.5 : 0) : 0, 8, rdt);
    const inc = !!G.inc && G.state === 'play';
    const still = G.L.timeMech && G.state === 'play' && P.alive && !P.upper ? clamp(1 - G.ts, 0, 1) * 0.55 : 0;   // the Temple: frozen time drains the colour and ticks
    if (still > 0.4 && lim('tick', 520)) SFX.tick();
    G.desat = smooth(G.desat, !P.alive && G.state !== 'title' ? 0.6 : inc ? 0.5 : ['title', 'select', 'issues'].includes(G.state) ? 0.45 : still, inc ? 14 : 4, rdt); G.vig = smooth(G.vig, inc ? 1.75 : 1.15, 10, rdt);
    { const a = G.L.amb, la = (a[0] + a[1] + a[2]) / 3, up = P.up || 0, lc = G.L.P.c.LampC, sh = G.L.P.c.Sh, k = 0.13 + 0.5 * la; for (let i = 0; i < 3; i++) G.sky[i] = lerp(k * (0.6 + 0.4 * lc[i]), sh[i] * 0.45, up * 0.6); }
    musMix(P.upper && P.alive && G.state === 'play', G.ts, G.state === 'paused', !P.alive && ['play', 'dead'].includes(G.state));   // the Conjurer's raised pen is not a pause for the music: her CAPITAL sounds like the others'
    hudUpdate(rdt); padDraw();
    G.fdt = rdt; render();
  } catch (e) { if (errs++ < 5) console.error(e); }
  if (!G.frozen) { IN.fireP = false; IN.rollP = false; }   // a frozen harness clears them in sim()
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
  shiftKey(on) { if (on) shiftPress(); else shiftRelease(); },   // the bot's ⇧
  freeze(v = true) { G.frozen = v; },   // stop the page's own loop from updating the game (the harness drives it with sim)
  chargeWord() { return G.inc && G.inc.done ? G.inc.done.w : ''; },
  pick(w) { spellPick(w, true); },
  capital(sec = 99) { G.linger = sec; },
  state() { return { state: G.state, lvl: G.lvl, char: G.char, alive: P.alive, upper: P.upper, mana: Math.round(P.meter), x: +P.x.toFixed(2), y: +P.y.toFixed(2), inc: G.inc ? (G.inc.done ? G.inc.done.w : '') + '|' + chargeWriting() : null, score: Math.round(G.score), kills: G.kills, total: G.total, cleared: G.cleared, lt: +G.lt.toFixed(1), casts: G.casts, lastWord: G.lastWord, killer: G.killer, boss: G.boss ? { hp: G.boss.hp, state: G.boss.state, caps: G.capsOn } : null, foes: G.enemies.filter(e => !e.dead && !e.gone).map(e => ({ k: e.kind, g: e.g, x: +e.x.toFixed(1), y: +e.y.toFixed(1), st: e.state, hp: e.hp })) }; },
  BOOK, bookNow, LEVELS, AIM, aimFoe, incOpen, incCast, incCancel, toSelect, toIssues, toTitle, toEnding, pause, restart
};
