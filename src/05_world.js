// ===== world: tiles, collision, LOS, flow field, decals =====
const T = { VOID: 0, FLOOR: 1, WALL: 2, GLASS: 3, GLASSB: 4, TABLE: 5, CONV: 6, SHRED: 7, PLO: 8, PUP: 9, CRACK: 10, PIT: 11, EXIT: 12, DOORW: 13, LAMP: 14, STONE: 15 };
const WD = { w: 0, h: 0, t: null, p: null, s: null, brk: null, u8: null, dec: null, dW: 0, dH: 0, flow: null, q: null, mapDirty: false, decDirty: false, stone: new Map(), burn: new Map() };
const WAVE = { x: 0, y: 0, r: 999, state: 0, prev: 0, speed: 85, fr: [], q: null };

function parseLevel(idx) {
  const rows = MAPS[idx], H = rows.length, W = Math.max(...rows.map(r => r.length));
  WD.w = W; WD.h = H; WD.t = new Uint8Array(W * H); WD.p = new Uint8Array(W * H); WD.s = new Float32Array(W * H); WD.brk = new Uint8Array(W * H);
  const info = { start: { x: 2.5, y: 2.5 }, spawns: [], lamps: [], doors: [], barrels: [], exits: [] };
  const under = (x, y) => { // spawns inherit the tile they stand on (conveyor, crack, case block...)
    const cnt = {}; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const c = (rows[y + dy] || '')[x + dx]; if (c && '><^v,[]'.includes(c)) cnt[c] = (cnt[c] || 0) + 1; }
    let best = null, bn = 1; for (const k in cnt) if (cnt[k] > bn) { bn = cnt[k]; best = k; } return best;
  };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    let ch = rows[y][x] || ' '; let t = T.FLOOR, p = 0;
    if ('123456789PO'.includes(ch)) { const u = under(x, y); if (u) { if (ch === 'P') ch = u; else { WD._u = u; } } }
    switch (ch) {
      case ' ': t = T.VOID; break; case '#': t = T.WALL; break; case '.': break;
      case '"': t = T.GLASS; break; case 'T': t = T.TABLE; break;
      case '>': t = T.CONV; p = 0; break; case 'v': t = T.CONV; p = 1; break; case '<': t = T.CONV; p = 2; break; case '^': t = T.CONV; p = 3; break;
      case 'K': t = T.SHRED; break; case '[': t = T.PLO; break; case ']': t = T.PUP; break;
      case ',': t = T.CRACK; break; case '_': t = T.PIT; break; case 'X': t = T.EXIT; info.exits.push({ x: x + 0.5, y: y + 0.5 }); break;
      case '+': t = T.DOORW; info.doors.push({ x, y }); break; case 'L': t = T.LAMP; info.lamps.push({ x: x + 0.5, y: y + 0.5 }); break;
      case 'O': info.barrels.push({ x: x + 0.5, y: y + 0.5 }); break;
      case 'P': info.start = { x: x + 0.5, y: y + 0.5 }; break;
      case 'B': info.spawns.push({ k: 'boss', x: x + 0.5, y: y + 0.5 }); break;
      default: if (ENEMY_BY_DIGIT[ch]) info.spawns.push({ k: ENEMY_BY_DIGIT[ch], x: x + 0.5, y: y + 0.5 });
    }
    if (WD._u) { const u = WD._u; WD._u = null; if (u === '>') { t = T.CONV; p = 0; } else if (u === 'v') { t = T.CONV; p = 1; } else if (u === '<') { t = T.CONV; p = 2; } else if (u === '^') { t = T.CONV; p = 3; } else if (u === ',') t = T.CRACK; else if (u === '[') t = T.PLO; else if (u === ']') t = T.PUP; }
    WD.t[y * W + x] = t; WD.p[y * W + x] = p;
  }
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
    if (WD.t[y * W + x] !== T.WALL) continue;
    let ok = true;
    for (let dy = -1; dy <= 1 && ok; dy++) for (let dx = -1; dx <= 1; dx++) if (WD.t[(y + dy) * W + x + dx] === T.VOID) { ok = false; break; }
    WD.brk[y * W + x] = ok ? 1 : 0;
  }
  WD.u8 = new Uint8Array(W * H * 4);
  WD.dW = W * CPTX; WD.dH = H * CPTY; WD.dec = new Uint8Array(WD.dW * WD.dH * 4);
  WD.flow = new Int16Array(W * H); WD.q = new Int32Array(W * H); WD.stone = new Map(); WD.burn = new Map();
  WAVE.r = 999; WAVE.state = 0; WAVE.prev = 0; WAVE.fr = []; WAVE.q = null;
  refreshMap(); WD.decDirty = true;
  return info;
}
function refreshMap() {
  const n = WD.w * WD.h, u = WD.u8;
  for (let i = 0; i < n; i++) { const t = WD.t[i]; u[i * 4] = t; u[i * 4 + 1] = WD.p[i]; u[i * 4 + 2] = Math.round(clamp(WD.s[i], 0, 1) * 255); u[i * 4 + 3] = (t === T.WALL || t === T.VOID || t === T.STONE) ? 255 : 0; }
  WD.mapDirty = true;
}
const tt = (x, y) => { x = Math.floor(x); y = Math.floor(y); return (x < 0 || y < 0 || x >= WD.w || y >= WD.h) ? T.VOID : WD.t[y * WD.w + x]; };
function setT(x, y, t) { x = Math.floor(x); y = Math.floor(y); if (x < 0 || y < 0 || x >= WD.w || y >= WD.h) return; WD.t[y * WD.w + x] = t; refreshMap(); G.flowDirty = true; }
// The ⇧ wave: the newest ring (WAVE.x/y/r/state) over up to WAVE_N older rings still travelling (WAVE.fr, oldest first) over the settled world (WAVE.prev).
// A ring cut short keeps travelling: tiles flip only when a ring passes them, never at once (no strobe sight, no far ward flips). Full: the next state waits.
const WAVE_N = 5, waveVR = f => { const z = Math.min(G.cam.zoom || 60, G.cam.zbase || 999) * 0.9; return Math.min(150, Math.hypot(f.x - G.cam.x, f.y - G.cam.y) + Math.hypot(R.W / 2 / z, R.H / 2 / z) + 3); };   // a ring past every tile on screen has done its work
function waveAt(px, py) { if (Math.hypot(px - WAVE.x, py - WAVE.y) < WAVE.r) return WAVE.state; for (let i = WAVE.fr.length - 1; i >= 0; i--) { const f = WAVE.fr[i]; if (Math.hypot(px - f.x, py - f.y) < f.r) return f.s; } return WAVE.prev; }
function tileSh(x, y) { return waveAt(Math.floor(x) + 0.5, Math.floor(y) + 0.5); }
function startWave(x, y, state) {
  if (WAVE.r >= 999) { WAVE.prev = WAVE.state; WAVE.fr.length = 0; }
  else if (WAVE.fr.length >= WAVE_N) { WAVE.q = state === WAVE.state ? null : { x, y, state }; WAVE.fr[0].b = 5; return; }   // every ring is busy: this state starts when the oldest lands (sped up)
  else WAVE.fr.push({ x: WAVE.x, y: WAVE.y, r: WAVE.r, s: WAVE.state, b: WAVE.boost || 1 });
  WAVE.x = x; WAVE.y = y; WAVE.r = 0; WAVE.state = state; WAVE.boost = 1; WAVE.q = null;
}
function waveUpdate(dt) {
  if (WAVE.r >= 999) return;
  WAVE.r += WAVE.speed * (WAVE.boost || 1) * dt;
  for (const f of WAVE.fr) f.r += WAVE.speed * f.b * dt;
  while (WAVE.fr.length && WAVE.fr[0].r > waveVR(WAVE.fr[0])) WAVE.prev = WAVE.fr.shift().s;   // the oldest ring has crossed the map: the world settles
  for (let i = WAVE.fr.length - 1; i >= 0; i--) { const f = WAVE.fr[i]; if ([WAVE, ...WAVE.fr.slice(i + 1)].some(n => (n === WAVE ? WAVE.r : n.r) > f.r + Math.hypot(n.x - f.x, n.y - f.y))) WAVE.fr.splice(i, 1); }   // a ring a newer one swallowed is gone
  if (WAVE.r > waveVR(WAVE)) { WAVE.r = 999; WAVE.prev = WAVE.state; WAVE.fr.length = 0; }
  if (WAVE.q && WAVE.fr.length < WAVE_N) { const q = WAVE.q; WAVE.q = null; startWave(q.x, q.y, q.state); }
}
function solidT(t, x, y) {
  if (t === T.TABLE) return !G.vault;   // the Assassin's blink vaults furniture
  if (t === T.VOID || t === T.WALL || t === T.GLASS || t === T.STONE) return true;
  if (t === T.PLO) return tileSh(x, y) === 0;
  if (t === T.PUP) return tileSh(x, y) === 1;
  return false;
}
const solid = (x, y) => solidT(tt(x, y), x, y);
const opaque = (x, y) => { const t = tt(x, y); return t === T.WALL || t === T.VOID || t === T.STONE; };
const walkAI = (x, y) => { const t = tt(x, y); return !solidT(t, x, y) && t !== T.PIT && t !== T.SHRED; };
const floorLike = t => t === T.FLOOR || t === T.GLASSB || t === T.CRACK || t === T.EXIT || t === T.DOORW || t === T.LAMP || t === T.CONV;
// temporary stone (rune T/L/H/U) and burning ground (fire runes)
function raiseStone(tx, ty, life) {
  tx = Math.floor(tx); ty = Math.floor(ty); if (tx < 1 || ty < 1 || tx >= WD.w - 1 || ty >= WD.h - 1) return false;
  const i = ty * WD.w + tx, t0 = WD.t[i]; if (t0 !== T.FLOOR && t0 !== T.GLASSB && t0 !== T.CRACK) return false;
  WD.stone.set(i, { orig: t0, t: life, life }); WD.t[i] = T.STONE; WD.s[i] = 1; return true;
}
function worldTimers(dt) {
  let dirty = false;
  for (const [i, st] of WD.stone) { st.t -= dt; WD.s[i] = clamp(st.t / st.life, 0, 1); if (st.t <= 0) { WD.t[i] = st.orig; WD.s[i] = 0; WD.stone.delete(i); dirty = true; debris(i % WD.w + 0.5, Math.floor(i / WD.w) + 0.5, ['.', ',', ':', '%'], 4, [0.6, 0.55, 0.45], 3); } }
  if (WD.stone.size) { let young = false; for (const st of WD.stone.values()) if (st.life - st.t < 0.35 || st.t < 0.45) { young = true; break; } if (young || lim('stoneRef', 120)) dirty = true; }
  for (const [i, b] of WD.burn) { b.t -= dt; if (b.t <= 0) WD.burn.delete(i); }
  if (G.L.mech === 'CHASMS') { const pi = Math.floor(P.y) * WD.w + Math.floor(P.x); let ch = false; for (let i = 0; i < WD.s.length; i++) if (WD.t[i] === T.CRACK && WD.s[i] > 0 && i !== pi) { WD.s[i] = Math.max(0, WD.s[i] - 1.0 * dt); ch = true; } if (ch && lim('crkfade', 100)) dirty = true; }   // stress fades on game time, 1.0/s once you are off the tile
  if (dirty) { refreshMap(); G.flowDirty = true; }
}
const burning = (x, y) => { x = Math.floor(x); y = Math.floor(y); return WD.burn.has(y * WD.w + x); };

function los(x0, y0, x1, y1) {
  const dx = x1 - x0, dy = y1 - y0, n = Math.ceil(Math.hypot(dx, dy) * 3);
  for (let i = 1; i < n; i++) { const t = i / n; if (opaque(x0 + dx * t, y0 + dy * t)) return false; }
  return true;
}
// distance a ray travels before a wall (for telegraph beams)
function rayLen(x, y, a, max) { const c = Math.cos(a), s = Math.sin(a); for (let d = 0.2; d < max; d += 0.2) if (solid(x + c * d, y + s * d)) return d; return max; }

// circle vs tiles
function collide(e) {
  let hit = null;
  for (let it = 0; it < 2; it++) {
    const x0 = Math.floor(e.x - e.r), x1 = Math.floor(e.x + e.r), y0 = Math.floor(e.y - e.r), y1 = Math.floor(e.y + e.r);
    for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) {
      if (!solid(tx, ty)) continue;
      const qx = clamp(e.x, tx, tx + 1), qy = clamp(e.y, ty, ty + 1); let dx = e.x - qx, dy = e.y - qy; const d2 = dx * dx + dy * dy;
      if (d2 >= e.r * e.r) continue;
      let d = Math.sqrt(d2), nx, ny;
      if (d < 1e-5) {
        const l = e.x - tx, r = tx + 1 - e.x, u = e.y - ty, b = ty + 1 - e.y, m = Math.min(l, r, u, b);
        if (m === l) { nx = -1; ny = 0; d = -l; } else if (m === r) { nx = 1; ny = 0; d = -r; } else if (m === u) { nx = 0; ny = -1; d = -u; } else { nx = 0; ny = 1; d = -b; }
      } else { nx = dx / d; ny = dy / d; }
      const pen = e.r - d; e.x += nx * pen; e.y += ny * pen;
      const vn = e.vx * nx + e.vy * ny;
      if (vn < 0) { const k = 1 + (e.bounce || 0); e.vx -= vn * nx * k; e.vy -= vn * ny * k; }
      hit = { tx, ty, nx, ny, vn };
    }
  }
  return hit;
}
function moveE(e, dx, dy) {
  const L = Math.hypot(dx, dy), n = Math.max(1, Math.ceil(L / 0.22)); let hit = null;
  for (let i = 0; i < n; i++) { e.x += dx / n; e.y += dy / n; const h = collide(e); if (h) hit = h; }
  e.x = clamp(e.x, 0.3, WD.w - 0.3); e.y = clamp(e.y, 0.3, WD.h - 0.3);
  return hit;
}
// BFS flow field toward a tile
const DIRS8 = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
function flowBuild(tx, ty) {
  const W = WD.w, H = WD.h, f = WD.flow, q = WD.q; f.fill(-1);
  tx = clamp(Math.floor(tx), 0, W - 1); ty = clamp(Math.floor(ty), 0, H - 1);
  let qh = 0, qt = 0; f[ty * W + tx] = 0; q[qt++] = ty * W + tx;
  while (qh < qt) {
    const i = q[qh++], x = i % W, y = (i / W) | 0, d = f[i];
    for (const [dx, dy] of DIRS8) {
      const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
      const j = ny * W + nx; if (f[j] >= 0 || !walkAI(nx, ny)) continue;
      if (dx && dy && (!walkAI(x + dx, y) || !walkAI(x, y + dy))) continue;
      f[j] = d + 1; q[qt++] = j;
    }
  }
}
function flowDir(e) {
  const W = WD.w, x = Math.floor(e.x), y = Math.floor(e.y); if (x < 0 || y < 0 || x >= W || y >= WD.h) return null;
  const f = WD.flow, cur = f[y * W + x]; if (cur < 0) return null;
  let best = cur, bx = 0, by = 0;
  for (const [dx, dy] of DIRS8) {
    const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= W || ny >= WD.h) continue;
    const v = f[ny * W + nx]; if (v < 0 || v >= best) continue;
    if (dx && dy && (!walkAI(x + dx, y) || !walkAI(x, y + dy))) continue;
    best = v; bx = dx; by = dy;
  }
  if (!bx && !by) return null;
  const tx = x + bx + 0.5 - e.x, ty = y + by + 0.5 - e.y, l = Math.hypot(tx, ty) || 1;
  return [tx / l, ty / l];
}
// decals: painted per ASCII cell
function stamp(x, y, rad, col, a) {
  const cx = x * CPTX, cy = y * CPTY, rx = rad * CPTX, ry = rad * CPTY, W = WD.dW, H = WD.dH, d = WD.dec;
  const x0 = Math.max(0, Math.floor(cx - rx)), x1 = Math.min(W - 1, Math.ceil(cx + rx)), y0 = Math.max(0, Math.floor(cy - ry)), y1 = Math.min(H - 1, Math.ceil(cy + ry));
  for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) {
    const u = (i + 0.5 - cx) / rx, v = (j + 0.5 - cy) / ry, r = u * u + v * v; if (r > 1) continue;
    const t = WD.t[Math.floor(j / CPTY) * WD.w + Math.floor(i / CPTX)]; if (!floorLike(t)) continue;
    const k = a * (1 - r) * (0.6 + Math.random() * 0.6); if (k <= 0.01) continue;
    const o = (j * W + i) * 4, oa = d[o + 3] / 255, na = Math.min(1, oa + k);
    const m = k / Math.max(na, 0.001);
    d[o] = lerp(d[o], col[0] * 255, m); d[o + 1] = lerp(d[o + 1], col[1] * 255, m); d[o + 2] = lerp(d[o + 2], col[2] * 255, m); d[o + 3] = na * 255;
  }
  WD.decDirty = true;
}
function splat(x, y, dx, dy, n, col, spread = 1) { for (let i = 0; i < n; i++) { const t = Math.random(); stamp(x + dx * t * 2.2 * spread + rnd(-0.4, 0.4), y + dy * t * 2.2 * spread + rnd(-0.4, 0.4), rnd(0.18, 0.5), col, rnd(0.4, 0.9)); } }

// tile mutations
function breakGlass(tx, ty) {
  tx = Math.floor(tx); ty = Math.floor(ty); if (tt(tx, ty) !== T.GLASS) return false;
  WD.t[ty * WD.w + tx] = T.GLASSB; refreshMap(); G.flowDirty = true;
  for (let i = 0; i < 12; i++) part({ x: tx + rnd(0.1, 0.9), y: ty + rnd(0.1, 0.9), z: rnd(0.2, 0.8), vx: rnd(-5.5, 5.5), vy: rnd(-5.5, 5.5), vz: rnd(1.5, 4.5), sz: rnd(0.32, 0.6), slot: sAct(pick(['/', '\\', '*', '✦', '+'])), c: i & 1 ? [0.64, 0.86, 0.78] : [0.92, 0.9, 0.8], life: rnd(1.4, 2.8), k: 'deb', vr: rnd(-14, 14), ol: 1, glow: 0.45 });
  SFX.glass(); noise(tx + 0.5, ty + 0.5, 8);
  if (chance(0.5) && lim('glassW', 350)) burst(tx + 0.5, ty + 0.5, pick(['KSSH!', 'SMASH!', 'TSSK!']), 0.72, CYN, WHT);
  return true;
}
function smashWall(tx, ty, dx, dy) {
  tx = Math.floor(tx); ty = Math.floor(ty); const i = ty * WD.w + tx, t0 = tt(tx, ty);
  if (t0 === T.STONE) { const st = WD.stone.get(i); WD.t[i] = st ? st.orig : T.FLOOR; WD.stone.delete(i); }
  else if (t0 !== T.WALL || !WD.brk[i]) return false;
  else WD.t[i] = T.FLOOR;
  refreshMap(); G.flowDirty = true;
  for (let i = 0; i < 18; i++) part({ x: tx + rnd(0, 1), y: ty + rnd(0, 1), z: rnd(0.2, 1), vx: dx * rnd(3, 9.5) + rnd(-3.5, 3.5), vy: dy * rnd(3, 9.5) + rnd(-3.5, 3.5), vz: rnd(2, 6.5), sz: rnd(0.38, 0.7), slot: i < 14 ? sAct(pick(['#', '▓', '%', '=', '+', '.'])) : sRune(i), c: i & 1 ? G.L.P.c.WallInk : G.L.P.c.FA, life: rnd(1.8, 3.6), k: 'deb', vr: rnd(-11, 11), ol: 1 });
  stamp(tx + 0.5, ty + 0.5, 0.9, [0.1, 0.09, 0.08], 0.55);
  SFX.smash(); shake(0.38); noise(tx, ty, 12);
  return true;
}
function crumble(tx, ty) {
  tx = Math.floor(tx); ty = Math.floor(ty); if (tt(tx, ty) !== T.CRACK) return false;
  WD.t[ty * WD.w + tx] = T.PIT; WD.s[ty * WD.w + tx] = 0; refreshMap(); G.flowDirty = true;
  for (let i = 0; i < 9; i++) part({ x: tx + rnd(0, 1), y: ty + rnd(0, 1), z: 0.3, vx: rnd(-1.5, 1.5), vy: rnd(-1.5, 1.5), vz: rnd(0.5, 2), sz: rnd(0.32, 0.56), slot: sMono(pick(['#', '.', ',', ':', ';'])), c: G.L.P.c.FB, life: rnd(0.6, 1.2), k: 'fall', vr: rnd(-7, 7), ol: 1 });
  SFX.crumble(); shake(0.14);
  return true;
}
function crumbleRadius(x, y, r, self = false) { let n = 0; for (let ty = Math.floor(y - r); ty <= y + r; ty++) for (let tx = Math.floor(x - r); tx <= x + r; tx++) if (Math.hypot(tx + 0.5 - x, ty + 0.5 - y) < r) { if (self && P.alive && Math.hypot(tx + 0.5 - P.x, ty + 0.5 - P.y) < 2.2 && WD.t[ty * WD.w + tx] === T.CRACK) { const own = tx === Math.floor(P.x) && ty === Math.floor(P.y); WD.s[ty * WD.w + tx] = Math.max(WD.s[ty * WD.w + tx], own ? 0.5 : 0.3); continue; } if (crumble(tx, ty)) n++; } return n; }   // self: the tile under you groans instead, a roll or a step away saves you
function glassRadius(x, y, r) { for (let ty = Math.floor(y - r); ty <= y + r; ty++) for (let tx = Math.floor(x - r); tx <= x + r; tx++) if (Math.hypot(tx + 0.5 - x, ty + 0.5 - y) < r) breakGlass(tx, ty); }
