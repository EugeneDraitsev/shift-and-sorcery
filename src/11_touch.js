// ===== touch: a phone plays with two thumbs =====
// left half: a floating stick moves you. right half: a floating stick aims and strikes (a tap strikes the nearest foe).
// ⇧ (bottom right) is the same ⇧ as on a keyboard: hold it to be CAPITAL, drag it to aim, let go to unleash. » rolls, II pauses.
const PAD = { move: null, aim: null, sh: null, lock: null, lockT: -9, wx: 0, wy: 0, ox: 4, oy: 0, aimT: 0, target: null, rects: {}, dirty: true };
const STICK_R = () => clamp(Math.min(innerWidth, innerHeight) * 0.15, 46, 78);
function buzz(ms) { try { if (IN.touch && navigator.vibrate) navigator.vibrate(ms); } catch (e) { } }
function padShow() {
  document.body.classList.toggle('touch', IN.touch); hudFit();
  $('pad').classList.toggle('on', IN.touch && G.state === 'play');
  PAD.dirty = true; HUD.hint = undefined; HUD.caps = undefined;
}
function padReset() {
  if (PAD.sh) { PAD.sh = null; if (IN.shift && !IN.sk.size) { IN.shift = false; IN.fresh = false; } }
  PAD.move = PAD.aim = PAD.lock = null; IN.mvx = IN.mvy = 0; if (IN.touch) IN.fire = false;
}
function padRects() {
  if (!PAD.dirty) return PAD.rects; PAD.dirty = false;
  for (const id of ['tShift', 'tRoll', 'tPause']) { const r = $(id).getBoundingClientRect(); PAD.rects[id] = { x: r.left + r.width / 2, y: r.top + r.height / 2, r: r.width / 2 + 10 }; }
  return PAD.rects;
}
const padHit = (id, x, y) => { const r = padRects()[id]; return r && Math.hypot(x - r.x, y - r.y) < r.r; };
addEventListener('resize', () => { PAD.dirty = true; });
// the nearest foe worth aiming at: inside the cone around (dx, dy) when given, else anywhere in reach; in sight unless it is the boss
function padAssist(dx, dy, cone, reach) {
  let best = null, bs = 1e9;
  for (const e of G.enemies) {
    if (e.dead || e.gone || (e.kind === 'ghost' && !e.vis) || (e.kind === 'boss' && e.state !== 'fight')) continue;
    const ex = e.x - P.x, ey = e.y - P.y, d = Math.hypot(ex, ey); if (d > reach || d < 0.2) continue;
    let ang = 0; if (dx || dy) { ang = Math.acos(clamp((ex * dx + ey * dy) / d, -1, 1)); if (ang > cone) continue; }
    if (e.kind !== 'boss' && !los(P.x, P.y, e.x, e.y)) continue;
    const s = ang * 6 + d * 0.15; if (s < bs) { bs = s; best = e; }
  }
  if (dx || dy) for (const b of G.barrels) {   // a dragged aim can pick a keg too (never kept as a lock)
    if (!b.alive) continue; const ex = b.x - P.x, ey = b.y - P.y, d = Math.hypot(ex, ey); if (d > reach || d < 2.9) continue;   // never a keg inside its own blast
    const ang = Math.acos(clamp((ex * dx + ey * dy) / d, -1, 1)); if (ang > cone || !los(P.x, P.y, b.x, b.y)) continue;
    const s = ang * 6 + d * 0.15; if (s < bs) { bs = s; best = b; }
  }
  return best;
}
// where a moving foe will be when the axe or the blade arrives (b and c on the aim stick), at most 1.5 tiles ahead
const lead = e => { if (!e.kind || PAD.sh || (G.char !== 'b' && G.char !== 'c')) return [e.x, e.y]; const d = dist(e.x, e.y, P.x, P.y), t = Math.min(0.35, d / (G.char === 'c' ? 21 : 19)); let ox = (e.vx || 0) * t, oy = (e.vy || 0) * t; const l = Math.hypot(ox, oy); if (l > 1.5) { ox *= 1.5 / l; oy *= 1.5 / l; } return [e.x + ox, e.y + oy]; };
const cv_ = $('gl');
cv_.addEventListener('touchstart', e => { if (e.cancelable) e.preventDefault(); }, { passive: false });   // no emulated mouse clicks, no double-tap zoom
cv_.addEventListener('pointerdown', e => {
  if (e.pointerType !== 'touch') return;
  if (!IN.touch) { IN.touch = true; padShow(); }
  if (!AU.on || !MUS.on) wake();
  if (G.state !== 'play') return;
  try { cv_.setPointerCapture(e.pointerId); } catch (er) { }
  const x = e.clientX, y = e.clientY, id = e.pointerId, R = padRects();
  if (padHit('tPause', x, y)) { pause(true); return; }
  if (G.titleT > 0.5 && (padHit('tShift', x, y) || padHit('tRoll', x, y))) G.titleT = 0.5;   // a thumb on a button closes the chapter card, like one on a stick
  { const w = spellHit(x, y, true); if (w) { spellPick(w); if (!PAD.sh) { PAD.sh = { id, x0: x, y0: y, x, y, drag: false, max: 0, lock0: PAD.lock, t: G.time, word: w }; padAim(); buzz(12); shiftPress(); } return; } }   // squarely on a word: the word wins over ⇧'s touch margin
  if (PAD.sh && padHit('tShift', x, y)) return;   // ⇧ is already held (by a word): a second thumb on it does nothing
  if (!PAD.sh && padHit('tShift', x, y)) { PAD.sh = { id, x0: x, y0: y, x, y, drag: false, max: 0, lock0: PAD.lock, t: G.time }; padAim(); buzz(12); shiftPress(); return; }
  { const w = spellHit(x, y); if (w) { spellPick(w); if (!PAD.sh) { PAD.sh = { id, x0: x, y0: y, x, y, drag: false, max: 0, lock0: PAD.lock, t: G.time, word: w }; padAim(); buzz(12); shiftPress(); } return; } }   // each word is its own ⇧: press it, drag to aim, let go to cast (while ⇧ is already held, a word just swaps the spell)
  { const el = $('hSpell'); if (G.inc && el.classList.contains('far')) { const q = el.getBoundingClientRect(); if (x > q.left - 10 && x < q.right + 10 && y > q.top - 10 && y < q.bottom + 10) return; } }   // the list stepped aside: a tap where it was is never a cast
  if (padHit('tRoll', x, y)) { IN.rollP = true; buzz(8); $('tRoll').classList.add('on'); setTimeout(() => $('tRoll').classList.remove('on'), 120); return; }
  if (x < innerWidth * 0.45) { if (!PAD.move) PAD.move = { id, x0: x, y0: y, x, y }; }
  else if (!PAD.aim) { PAD.aim = { id, x0: x, y0: y, x, y, drag: false, t: G.time, lock0: PAD.lock, pend: true, pt: performance.now() }; padAim(); AIM.kick = 1; }   // the first strike waits for the thumb's intent: a flick, 70 ms, or the lift (a tap hits the nearest foe)
}, { passive: false });
cv_.addEventListener('pointermove', e => {
  if (e.pointerType !== 'touch') return;
  for (const k of ['move', 'aim', 'sh']) { const s = PAD[k]; if (s && s.id === e.pointerId) { s.x = e.clientX; s.y = e.clientY; s.max = Math.max(s.max || 0, Math.hypot(s.x - s.x0, s.y - s.y0)); if (G.titleT > 0.5 && k !== 'sh') G.titleT = 0.5; } }   // the first thumb on the glass closes the chapter card
});
function padUp(e) {
  if (e.pointerType !== 'touch') return;
  if (PAD.move && PAD.move.id === e.pointerId) { PAD.move = null; IN.mvx = IN.mvy = 0; }
  if (PAD.aim && PAD.aim.id === e.pointerId) { if (PAD.aim.pend) { padAim(); IN.fireP = true; } PAD.aim = null; IN.fire = false; }   // a quick tap strikes on lift
  if (PAD.sh && PAD.sh.id === e.pointerId) {
    const s = PAD.sh, back = s.max > STICK_R() * 0.7 && Math.hypot(s.x - s.x0, s.y - s.y0) < 14;   // dragged well out and brought back: cancel
    padAim(); PAD.relReach = s.drag && !s.word ? PAD.reach : 0; PAD.sh = null;
    if (back) { if (G.inc) incCancel(); else IN.struck = true; }
    const c0 = G.casts; shiftRelease(); PAD.relReach = 0; if (G.casts === c0) buzz(back ? 6 : G.char === 'b' ? 30 : 15);   // a cast has its own, stronger buzz: never overwrite it
  }
}
cv_.addEventListener('pointerup', padUp); cv_.addEventListener('pointercancel', padUp);

function padUpdate() {
  if (!IN.touch || G.state !== 'play') return;
  if (G.titleT > 0.5 && (PAD.move || PAD.aim)) G.titleT = 0.5;
  const R = STICK_R(), m = PAD.move;
  if (m) {   // the move stick: analog, and its base follows a thumb that slides too far
    let dx = m.x - m.x0, dy = m.y - m.y0, l = Math.hypot(dx, dy);
    if (l > R) { m.x0 = m.x - dx / l * R; m.y0 = m.y - dy / l * R; dx = m.x - m.x0; dy = m.y - m.y0; l = R; }
    const k = l < R * 0.14 ? 0 : Math.min(1, (l / R - 0.14) / 0.6); IN.mvx = l ? dx / l * k : 0; IN.mvy = l ? dy / l * k : 0;
  } else { IN.mvx = IN.mvy = 0; }
  padAim();
  if (PAD.aim && PAD.aim.pend && (PAD.aim.drag || Math.hypot(PAD.aim.x - PAD.aim.x0, PAD.aim.y - PAD.aim.y0) > 8 || performance.now() - PAD.aim.pt > (G.char === 'a' ? 50 : 65))) { PAD.aim.pend = false; IN.fire = true; IN.fireP = true; }
  if (PAD.aim && !PAD.aim.pend && !IN.fire) IN.fire = true;
}
// where the touch aim is: ⇧ while held (drag = direction and reach), else the right stick, else the last aim carried along with you
// a lock is sticky: thumb jitter never knocks it off, only a clear turn toward another foe (or losing it) does; with no thumb on the glass the aim keeps following it for a while
const lockOk = (e, reach) => e && G.enemies.includes(e) && !e.dead && !e.gone && !(e.kind === 'ghost' && !e.vis) && !(e.kind === 'boss' && e.state !== 'fight') && dist(e.x, e.y, P.x, P.y) < reach && (e.kind === 'boss' || los(P.x, P.y, e.x, e.y));
const lineReach = e => { const a = Math.atan2(e.y - P.y, e.x - P.x), ax = Math.cos(a), ay = Math.sin(a); let r = dist(e.x, e.y, P.x, P.y) + 0.3; for (const f of G.enemies) if (foeLive(f) && f.kind !== 'boss' && dist(f.x, f.y, P.x, P.y) < 6.2 && segDist(f.x, f.y, P.x, P.y, P.x + ax * 7, P.y + ay * 7) < f.r + 0.45 && los(P.x, P.y, f.x, f.y)) r = Math.max(r, dist(f.x, f.y, P.x, P.y) + 0.3); return r; };   // the blink at a locked foe reaches through every foe behind it
const angOf = (e, ux, uy) => { const ex = e.x - P.x, ey = e.y - P.y, d = Math.hypot(ex, ey) || 1; return Math.acos(clamp((ex * ux + ey * uy) / d, -1, 1)); };
function padAim() {
  const R = STICK_R(), s = PAD.sh || PAD.aim;
  let tx = P.x + PAD.ox, ty = P.y + PAD.oy; PAD.target = null;
  if (s) {
    const dx = s.x - s.x0, dy = s.y - s.y0, l = Math.hypot(dx, dy), dead = s === PAD.sh ? 18 : 12;
    const cap = s === PAD.sh && G.char === 'c' && selSpell().fx === 'bolt' ? 7.3 : 99;   // ZAP's assist never locks what ZAP cannot reach
    if (l > dead && !s.drag) { s.drag = true; PAD.lock = s.lock0 || null; }   // the drag starts from the lock held before the touch, not from the touch's own nearest pick
    if (l > dead) {
      const ux = dx / l, uy = dy / l, reach = s === PAD.sh ? lerp(2.2, 9, clamp((l - dead) / (R * 1.1), 0, 1)) : 6, far = Math.min(cap, s === PAD.sh ? reach + 2 : 11);
      if (s === PAD.sh) PAD.reach = reach;
      const best = padAssist(ux, uy, s === PAD.sh ? 0.5 : 0.55, far), L = PAD.lock;
      let e = best;
      if (lockOk(L, Math.min(cap, far + 1.5))) { const aL = angOf(L, ux, uy); if (aL < (s === PAD.sh ? 0.8 : 0.55) && !(best && best !== L && angOf(best, ux, uy) + Math.min(0.3, 0.5 * aL) < aL)) e = L; }   // keep the lock unless the stick turns nearer another foe (pointing straight at one always takes it)
      if (e && !e.kind) { tx = e.x; ty = e.y; }   // a keg: aimed at, never locked
      else if (e) { [tx, ty] = lead(e); PAD.target = e; if (e !== PAD.lock && PAD.lock && lim('lockTick', 150)) { buzz(8); SFX.tick(); AIM.s *= 1.25; } PAD.lock = e; PAD.lockT = G.time; } else { tx = P.x + ux * reach; ty = P.y + uy * reach; }   // a detent when the lock moves
      if (s === PAD.sh && G.char === 'a' && e && e.kind) PAD.reach = Math.max(PAD.reach, lineReach(e));   // the drag at a foe reaches through every foe on its line
    } else if (!s.drag) {   // a tap or a held ⇧ without a drag: the foe already locked, else the nearest in reach
      const far = s === PAD.sh ? Math.min(cap, 9) : 11, near = padAssist(0, 0, 0, far), L = lockOk(PAD.lock, far) && G.time - (PAD.lockT || -9) < 2.5 ? PAD.lock : null;
      const dN = near ? dist(near.x, near.y, P.x, P.y) : 99, dL = L ? dist(L.x, L.y, P.x, P.y) : 99;
      const e = L && !(near && near !== L && dN < 2.6) ? L : near;   // a tap keeps the lock, unless a foe is clearly closer (it strikes the one at her side)
      if (e) { [tx, ty] = lead(e); PAD.target = e; if (e !== PAD.lock) { PAD.lock = e; PAD.lockT = G.time; } }   // a tap never stretches an old lock's life
      if (s === PAD.sh) PAD.reach = G.char === 'a' && e && e.kind ? lineReach(e) : 0;   // ⇧ held without a drag: the blink still runs through the whole line
    }
    PAD.ox = tx - P.x; PAD.oy = ty - P.y; PAD.aimT = G.time;
  } else if ((PAD.side = (n => n && n !== PAD.lock ? n : null)(padAssist(0, 0, 0, PAD.side ? 3.0 : 2.6)))) {   // a little hysteresis: a foe circling at the edge does not flip the brackets   // a foe at her side: what a tap would strike, and the brackets show it
    tx = PAD.side.x; ty = PAD.side.y; PAD.target = PAD.side; PAD.ox = tx - P.x; PAD.oy = ty - P.y;
  } else if (lockOk(PAD.lock, 12) && G.time - (PAD.lockT || -9) < 2.5) {   // no thumb: the aim keeps following its lock
    tx = PAD.lock.x; ty = PAD.lock.y; PAD.target = PAD.lock; PAD.ox = tx - P.x; PAD.oy = ty - P.y;
  } else if (PAD.move && (IN.mvx || IN.mvy) && G.time - PAD.aimT > 0.6) {   // walking without aiming: face where you walk
    PAD.lock = null; const l = Math.hypot(IN.mvx, IN.mvy) || 1; PAD.ox = IN.mvx / l * 4; PAD.oy = IN.mvy / l * 4; tx = P.x + PAD.ox; ty = P.y + PAD.oy;
  }
  IN.wx = tx; IN.wy = ty;
}
const PADV = {};
function padDraw() {
  if (!IN.touch) return;
  const on = G.state === 'play'; $('pad').classList.toggle('on', on); if (!on) return;
  const st = (id, s) => {
    const el = $(id), k = !!s; if (PADV[id] !== k) { PADV[id] = k; el.classList.toggle('on', k); }
    if (s) { const R = STICK_R(), dx = s.x - s.x0, dy = s.y - s.y0, l = Math.hypot(dx, dy), q = l > R ? R / l : 1; el.style.transform = `translate(${s.x0}px,${s.y0}px)`; el.firstChild.style.transform = `translate(${dx * q}px,${dy * q}px)`; }
  };
  st('stL', PAD.move); st('stR', PAD.aim || (PAD.sh && PAD.sh.word ? PAD.sh : null));
  const sb = $('tShift'), mage = G.char === 'c', ready = P.meter >= upMin() || G.capsOn, m = Math.round(P.meter);
  if (PADV.m !== m) { PADV.m = m; sb.style.setProperty('--m', m); }
  const cls = (k, v) => { if (PADV[k] !== v) { PADV[k] = v; sb.classList.toggle(k, v); } };
  cls('ready', ready); cls('up', P.upper || !!G.inc); { const d = !!(PAD.sh && PAD.sh.drag); if (PADV.bd !== d) { PADV.bd = d; document.body.classList.toggle('shdrag', d); } } cls('drag', !!(PAD.sh && PAD.sh.drag && !PAD.sh.word)); cls('idle', !!(G.inc && G.inc.idle)); cls('full', !!(G.inc && G.inc.done && G.inc.loud && G.time - G.inc.wt < 0.25)); cls('teach', ready && !G.capsOn && !(mage ? G.tutCast : G.tutUp) && G.lt > 4);
  const R2 = Math.round(STICK_R() * 2); if (PADV.r2 !== R2) { PADV.r2 = R2; $('pad').style.setProperty('--sr2', R2 + 'px'); }
  if (PAD.sh && PAD.sh.drag && !PAD.sh.word) { const R = STICK_R(), dx = PAD.sh.x - PAD.sh.x0, dy = PAD.sh.y - PAD.sh.y0, l = Math.hypot(dx, dy), q = l > R ? R / l : 1; sb.lastChild.style.transform = `translate(${dx * q}px,${dy * q}px)`; }
  else sb.lastChild.style.transform = '';
  const lab = G.inc && G.inc.dry ? '·' : G.inc ? (G.inc.done || G.inc.idle ? selSpell().w : selSpell().w.slice(0, Math.max(1, G.inc.li))) : '⇧'; if (PADV.lab !== lab) { PADV.lab = lab; sb.firstChild.textContent = lab; sb.style.fontSize = lab === '·' ? '36px' : G.inc || lab.length > 1 ? '20px' : ''; }   // the word writes itself on ⇧ too
  { const S = G.char === 'c' && !G.inc && !G.capsOn && bookNow().length ? selSpell() : null, sub = S ? S.w + (P.meter >= S.cost ? '' : '·') : ''; if (PADV.sub !== sub) { PADV.sub = sub; const el = sb.children[1]; el.textContent = S ? S.w : ''; if (S) { el.style.color = S.hc || ELCOL[S.el]; el.style.opacity = P.meter >= S.cost ? '' : '.45'; } } }   // the big ⇧ names its spell in the spell's ink, dim when she cannot pay   // the big ⇧ names the spell it casts   // the armed word shows under the thumb
}

if (matchMedia('(pointer: coarse)').matches && !matchMedia('(pointer: fine)').matches) IN.touch = true;   // a phone or a tablet: start with the sticks
window.__SH.PAD = PAD;
boot();
