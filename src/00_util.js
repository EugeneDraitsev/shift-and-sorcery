// ===== util =====
const TAU = Math.PI * 2, PI = Math.PI;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const rnd = (a, b) => a + Math.random() * (b - a);
const rndi = (a, b) => Math.floor(a + Math.random() * (b - a + 1));
const pick = a => a[(Math.random() * a.length) | 0];
const chance = p => Math.random() < p;
const angN = a => { a = (a + PI) % TAU; if (a < 0) a += TAU; return a - PI; };
const angTo = (a, b, s) => { const d = angN(b - a); return Math.abs(d) <= s ? b : a + Math.sign(d) * s; };
const dist = (ax, ay, bx, by) => Math.hypot(bx - ax, by - ay);
const hex = h => { const n = parseInt(h.replace('#', ''), 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };
const mix3 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const smooth = (c, t, k, dt) => c + (t - c) * (1 - Math.exp(-k * dt));
const outBack = t => { const s = 2.2; t -= 1; return 1 + (s + 1) * t * t * t + s * t * t; };
const outCubic = t => 1 - Math.pow(1 - t, 3);
const outElastic = t => t <= 0 ? 0 : t >= 1 ? 1 : Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * TAU / 3) + 1;
const $ = id => document.getElementById(id);
function segDist(px, py, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy;
  let t = l > 0 ? ((px - ax) * dx + (py - ay) * dy) / l : 0; t = clamp(t, 0, 1);
  return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
}
// smooth 1d value noise for camera shake
function vnoise(x) { const i = Math.floor(x), f = x - i; const h = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }; const u = f * f * (3 - 2 * f); return lerp(h(i), h(i + 1), u) * 2 - 1; }
function fmtInt(n) { return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
const INK = hex('#141010'), WHITE = [1, 1, 1], PAPERW = hex('#fff8e8');
const store = {
  get(k, d) { try { const v = localStorage.getItem('shifthappens.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('shifthappens.' + k, JSON.stringify(v)); } catch (e) { } }
};
// 5x7 bitmap font: rune shapes, big ASCII text, the title logo
const FIG = (() => {
  const D = {
    A: '.###.#...##...#######...##...##...#', B: '####.#...##...#####.#...##...#####.', C: '.###.#...##....#....#....#...#.###.', D: '####.#...##...##...##...##...#####.',
    E: '######....#....####.#....#....#####', F: '######....#....####.#....#....#....', G: '.###.#...##....#.####...##...#.###.', H: '#...##...##...#######...##...##...#',
    I: '.###...#....#....#....#....#...###.', J: '..###...#....#....#....##..#..##...', K: '#...##..#.#.#..##...#.#..#..#.#...#', L: '#....#....#....#....#....#....#####',
    M: '#...###.###.#.##.#.##...##...##...#', N: '#...##...###..##.#.##..###...##...#', O: '.###.#...##...##...##...##...#.###.', P: '####.#...##...#####.#....#....#....',
    Q: '.###.#...##...##...##.#.##..#..##.#', R: '####.#...##...#####.#.#..#..#.#...#', S: '.#####....#.....###.....#....#####.', T: '#####..#....#....#....#....#....#..',
    U: '#...##...##...##...##...##...#.###.', V: '#...##...##...##...##...#.#.#...#..', W: '#...##...##...##.#.##.#.##.#.#.#.#.', X: '#...##...#.#.#...#...#.#.#...##...#',
    Y: '#...##...#.#.#...#....#....#....#..', Z: '#####....#...#...#...#...#....#####',
    0: '.###.#...##..###.#.###..##...#.###.', 1: '..#...##....#....#....#....#...###.', 2: '.###.#...#....#...#...#...#...#####', 3: '####.....#....#.###.....#....#####.',
    4: '...#...##..#.#.#..#.#####...#....#.', 5: '######....####.....#....##...#.###.', 6: '.###.#....#....####.#...##...#.###.', 7: '#####....#...#...#...#....#....#...',
    8: '.###.#...##...#.###.#...##...#.###.', 9: '.###.#...##...#.####....#....#.###.',
    '!': '..#....#....#....#....#.........#..', '?': '.###.#...#....#...#...#.........#..', '-': '...............#####...............', '+': '.......#....#..#####..#....#.......',
    '.': '................................#..', "'": '..#....#...........................', '&': '.##..#..#.#.#...#...#.#.##..#..##.#', ':': '.......#..............#............',
    ' ': '...................................', 'x': '.....#...#.#.#...#...#.#.#...#.....'
  };
  const out = {}; for (const k in D) { const s = D[k], rows = []; for (let r = 0; r < 7; r++) rows.push(s.slice(r * 5, r * 5 + 5)); out[k] = rows; } return out;
})();
function figCells(ch) { const g = FIG[ch] || FIG[ch.toUpperCase()] || FIG['?']; const c = []; for (let r = 0; r < 7; r++) for (let k = 0; k < 5; k++) if (g[r][k] === '#') c.push([k, r]); return c; }
function figLines(str, on = '█', shadow = '░') {
  const W = str.length * 6, H = 8, grid = []; for (let r = 0; r < H; r++) grid.push(new Array(W + 1).fill(' '));
  [...str].forEach((ch, i) => { for (const [k, r] of figCells(ch)) grid[r][i * 6 + k] = on; });
  if (shadow) for (let r = H - 2; r >= 0; r--) for (let k = W - 1; k >= 0; k--) if (grid[r][k] === on && grid[r + 1][k + 1] === ' ') grid[r + 1][k + 1] = shadow;
  return grid.map(r => r.join('').replace(/\s+$/, ''));
}
