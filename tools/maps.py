#!/usr/bin/env python3
"""Level builder for SHIFT HAPPENS. Emits src/03_maps.js with ASCII maps.
Legend:
  ' ' void   '#' wall   '.' floor   '+' door   '"' glass   'T' furniture
  '>' '<' '^' 'v' conveyors   'K' shredder   '[' lowercase-solid block   ']' UPPERCASE-solid block
  ',' cracked floor   '_' pit   'X' exit   'L' lamp   'O' barrel   'P' player   'B' boss
  enemies: 1 thug(!) 2 gunner(#) 3 watchman(?) 4 splitter(%) 5 shield(=) 6 bomber(*) 7 dasher(>) 8 heavy(@) 9 ghost(~)
"""
import json, sys
from collections import deque

class M:
    def __init__(s, w, h):
        s.W, s.H = w, h
        s.g = [[' '] * w for _ in range(h)]
    def put(s, x, y, ch):
        if 0 <= x < s.W and 0 <= y < s.H:
            s.g[y][x] = ch
    def fill(s, x0, y0, x1, y1, ch):
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1):
                s.put(x, y, ch)
    def box(s, x0, y0, x1, y1):
        s.fill(x0, y0, x1, y1, '#')
        s.fill(x0 + 1, y0 + 1, x1 - 1, y1 - 1, '.')
    def h(s, x0, x1, y, ch='#'): s.fill(x0, y, x1, y, ch)
    def v(s, x, y0, y1, ch='#'): s.fill(x, y0, x, y1, ch)
    def pts(s, pts, ch):
        for (x, y) in pts: s.put(x, y, ch)
    def rows(s): return [''.join(r) for r in s.g]

L = []

# 1 — lowercase: doors + thugs
m = M(48, 20); m.box(0, 0, 47, 19)
for x in (8, 19, 31): m.v(x, 0, 7)
m.h(0, 47, 7); m.h(0, 47, 11)
for x in (12, 25, 37): m.v(x, 11, 19)
m.pts([(8, 3), (19, 4), (31, 3), (4, 7), (14, 7), (39, 7), (6, 11), (31, 11), (43, 11), (12, 15), (25, 16), (37, 14)], '+')
m.pts([(25, 7), (18, 11)], '+')   # no open gaps: every room is entered through a door
for r in [(11, 2, 12, 2), (22, 2, 24, 3), (35, 4, 36, 5), (42, 2, 44, 2), (3, 14, 4, 15), (15, 16, 17, 16), (28, 13, 29, 14), (41, 16, 43, 17)]:
    m.fill(*r, 'T')
m.pts([(5, 2), (13, 5), (27, 2), (43, 5), (9, 9), (24, 9), (40, 9), (6, 17), (20, 13), (33, 17), (44, 13)], 'L')
m.fill(1, 1, 2, 2, 'X'); m.put(3, 4, 'P')
m.pts([(20, 4), (26, 5), (36, 2), (45, 3), (9, 3), (4, 8), (8, 15), (20, 17), (30, 16), (44, 15)], '1')   # (9,3) and (4,8) stand right behind the start room's doors: the lesson
L.append(m)

# 2 — GLASS HOUSE: glass + gunners
m = M(52, 22); m.box(0, 0, 51, 21)
m.h(14, 22, 0, '"'); m.h(29, 37, 0, '"'); m.h(10, 18, 21, '"'); m.h(33, 41, 21, '"')
m.v(12, 0, 21); m.h(0, 12, 10); m.put(6, 10, '+'); m.put(12, 4, '+'); m.put(12, 18, '+')
m.v(39, 0, 21); m.h(39, 51, 11); m.pts([(45, 11), (39, 5), (39, 17)], '+')
m.h(13, 38, 6, '"'); m.h(13, 38, 15, '"')
m.h(19, 20, 6, '.'); m.h(31, 32, 6, '.'); m.h(25, 26, 15, '.')
m.v(25, 0, 6); m.put(25, 3, '+'); m.put(25, 6, '"')
m.v(27, 16, 21); m.put(27, 18, '+'); m.put(27, 21, '#')
for r in [(17, 9, 18, 10), (33, 9, 34, 10), (24, 11, 27, 11), (31, 18, 32, 19), (36, 18, 37, 19), (4, 3, 6, 4), (5, 15, 7, 16), (44, 4, 46, 5), (43, 16, 44, 18)]:
    m.fill(*r, 'T')
m.h(14, 22, 17, 'T')
m.pts([(4, 7), (8, 18), (18, 2), (32, 2), (45, 2), (48, 8), (46, 19), (19, 12), (33, 12), (20, 19), (31, 20)], 'L')
m.put(3, 18, 'P'); m.fill(1, 19, 2, 20, 'X')
m.pts([(20, 3), (34, 3), (47, 6), (48, 19), (22, 19), (36, 16)], '2')
m.pts([(22, 9), (29, 12), (15, 13), (36, 8), (4, 8)], '1')
L.append(m)

# 3 — NIGHT SHIFT: darkness + watchmen
m = M(56, 28); m.box(0, 0, 55, 27)
for x in (10, 16, 22, 28):
    m.v(x, 4, 15); m.put(x, 9, '.'); m.put(x, 10, '.')
m.v(40, 0, 10); m.h(40, 55, 10); m.put(40, 6, '+'); m.put(48, 10, '+'); m.v(40, 2, 3, '"')
m.fill(44, 3, 46, 4, 'T'); m.fill(50, 6, 52, 7, 'T')
for r in [(6, 19, 8, 21), (16, 18, 18, 19), (16, 22, 17, 24), (26, 20, 29, 21), (34, 15, 36, 17), (44, 15, 46, 16), (48, 20, 50, 23), (36, 23, 38, 24)]:
    m.fill(*r, 'T')
m.pts([(13, 2), (25, 13), (47, 3), (52, 24), (32, 25), (4, 13), (16, 10), (28, 9), (36, 14), (33, 21)], 'L')
m.v(12, 19, 23); m.v(24, 17, 21); m.v(40, 18, 23); m.h(30, 37, 19); m.h(44, 50, 18)   # alleys in the south field
m.put(3, 25, 'P'); m.fill(1, 25, 2, 26, 'X')
m.pts([(13, 7), (19, 12), (25, 6), (30, 11), (9, 21), (32, 24), (45, 21), (52, 14), (20, 18), (35, 21), (18, 24), (26, 13)], '3')
m.pts([(44, 6), (51, 3)], '1')
L.append(m)

# 4 — GEAR SHIFT: conveyors (SHIFT reverses) + shredders + splitters
m = M(54, 26); m.box(0, 0, 53, 25)
m.fill(2, 4, 3, 5, 'K'); m.fill(4, 4, 22, 5, '>')
m.fill(31, 4, 49, 5, '<'); m.fill(50, 4, 51, 5, 'K')
m.fill(26, 12, 27, 13, 'K'); m.fill(12, 12, 24, 13, '<'); m.fill(29, 12, 41, 13, '>')   # a floor tile each side of the central grinder: the start lane is not a chute
m.fill(2, 20, 3, 21, 'K'); m.fill(4, 20, 22, 21, '>'); m.fill(31, 20, 49, 21, '<'); m.fill(50, 20, 51, 21, 'K')
for r in [(23, 3, 30, 6), (23, 19, 30, 22), (6, 9, 8, 10), (45, 9, 47, 10), (6, 15, 8, 16), (45, 15, 47, 16), (10, 12, 11, 13), (42, 12, 43, 13)]:
    m.fill(*r, 'T')
m.v(18, 8, 10); m.v(35, 15, 17)
m.pts([(12, 2), (41, 2), (26, 9), (26, 16), (12, 23), (41, 23), (5, 13), (49, 12)], 'L')
m.put(3, 12, 'P'); m.fill(1, 11, 2, 11, 'X'); m.put(1, 12, 'X')
m.pts([(9, 4), (40, 5), (17, 12), (36, 13), (10, 21), (44, 20)], '4')
m.pts([(26, 10), (13, 17), (40, 8)], '1')
m.pts([(50, 13), (38, 24)], '2')
L.append(m)

# 5 — PHASE SHIFT: case blocks + shields
m = M(50, 24); m.box(0, 0, 49, 23)
m.v(15, 0, 23); m.fill(15, 10, 15, 13, '[')
m.v(34, 0, 23); m.fill(34, 4, 34, 6, ']'); m.fill(34, 17, 34, 19, '[')
m.fill(19, 3, 22, 6, ']'); m.fill(27, 16, 30, 19, ']'); m.fill(19, 16, 21, 19, '['); m.fill(27, 3, 30, 6, '[')
m.fill(24, 10, 25, 13, '#')
m.h(34, 49, 11); m.put(41, 11, '+'); m.fill(44, 4, 45, 6, ']')
m.fill(4, 4, 7, 5, 'T'); m.fill(4, 17, 7, 18, 'T'); m.fill(38, 15, 40, 16, 'T'); m.fill(44, 17, 46, 18, 'T')
m.pts([(7, 2), (7, 21), (24, 2), (24, 21), (18, 11), (31, 11), (42, 2), (42, 21), (47, 9)], 'L')
m.put(3, 11, 'P'); m.fill(1, 11, 1, 12, 'X')
m.pts([(20, 4), (28, 17), (21, 8), (29, 9), (40, 7), (46, 15)], '5')
m.pts([(25, 21), (44, 2), (46, 20)], '2')
m.fill(9, 15, 11, 17, ']'); m.put(10, 16, '1')   # the lesson: hold SHIFT and the [ABC] stone squishes the goblin standing in it
L.append(m)

# 6 — BLAST RADIUS: barrels + bombers
m = M(52, 24); m.box(0, 0, 51, 23)
m.v(17, 0, 23); m.v(34, 0, 23)
m.fill(17, 5, 17, 6, '.'); m.fill(17, 16, 17, 17, '.'); m.fill(34, 8, 34, 9, '.'); m.fill(34, 18, 34, 19, '.')
m.put(17, 11, '+'); m.put(34, 13, '+')
m.h(0, 17, 12); m.put(8, 12, '+')
m.pts([(6, 3), (7, 3), (12, 8), (14, 2), (21, 3), (22, 3), (21, 4), (26, 11), (27, 11), (30, 18), (24, 20), (29, 7), (38, 3), (39, 3), (44, 8), (47, 14), (40, 19), (41, 19), (46, 21), (15, 21), (2, 14), (11, 14)], 'O')
for r in [(3, 5, 4, 7), (10, 3, 11, 4), (20, 13, 22, 14), (28, 14, 30, 15), (37, 11, 39, 12), (44, 4, 46, 5), (43, 17, 44, 19)]:
    m.fill(*r, 'T')
m.pts([(8, 2), (25, 2), (42, 2), (9, 21), (25, 22), (42, 22), (25, 12), (47, 11)], 'L')
m.put(3, 20, 'P'); m.fill(1, 21, 2, 22, 'X')
m.pts([(12, 6), (23, 8), (30, 4), (40, 7)], '6')
m.pts([(28, 10), (48, 4), (38, 21)], '2')
m.pts([(22, 17), (42, 13), (14, 15)], '1')
L.append(m)

# 7 — TIME SHIFT: time moves when you move + dashers
m = M(48, 24); m.box(0, 0, 47, 23)
m.h(8, 39, 5, '"'); m.h(8, 39, 18, '"'); m.v(8, 5, 18, '"'); m.v(39, 5, 18, '"')
m.fill(22, 5, 25, 5, '.'); m.fill(22, 18, 25, 18, '.'); m.fill(8, 11, 8, 12, '.'); m.fill(39, 11, 39, 12, '.')
m.pts([(14, 9), (14, 14), (23, 11), (24, 12), (33, 9), (33, 14)], '#')
m.fill(18, 8, 19, 8, 'T'); m.fill(29, 15, 30, 15, 'T')
m.fill(4, 0, 4, 2, '#'); m.fill(43, 21, 43, 23, '#'); m.fill(2, 13, 5, 13, 'T'); m.fill(42, 10, 45, 10, 'T')
m.pts([(16, 2), (32, 2), (16, 21), (32, 21), (3, 11), (44, 11), (23, 8), (23, 15)], 'L')
m.put(3, 3, 'P'); m.fill(1, 1, 2, 2, 'X')
m.pts([(22, 7), (35, 7), (20, 15), (30, 10), (17, 11), (28, 16), (36, 13)], '7')
m.pts([(24, 2), (44, 15), (24, 21), (5, 20), (38, 3)], '2')
m.pts([(10, 2), (40, 21)], '1')
L.append(m)

# 8 — TECTONIC SHIFT: crumbling floor + pits + heavies
m = M(54, 26); m.box(0, 0, 53, 25)
m.fill(1, 11, 52, 14, '_')
m.fill(9, 11, 10, 14, ','); m.fill(26, 11, 28, 14, ','); m.fill(42, 11, 44, 14, ','); m.fill(35, 11, 36, 14, '.')   # the two far crack bridges are 3 wide: berserk B is big
for r in [(15, 4, 20, 7), (33, 3, 38, 6), (9, 18, 13, 21), (30, 18, 36, 21), (45, 17, 49, 20), (20, 20, 24, 23)]:
    m.fill(*r, ',')
for x in range(6, 50, 8):
    m.put(x, 8, '#'); m.put(x, 17, '#')
m.v(46, 0, 10); m.put(46, 5, '+')
m.v(7, 15, 25); m.put(7, 22, '+')
m.fill(24, 5, 25, 6, '_'); m.fill(39, 20, 40, 21, '_')
m.pts([(4, 2), (20, 2), (36, 2), (50, 2), (12, 23), (28, 23), (44, 23), (4, 17), (34, 10), (37, 15)], 'L')   # lamps mark the solid bridge
m.put(3, 20, 'P'); m.fill(1, 23, 2, 24, 'X')
m.pts([(18, 5), (36, 4), (33, 19), (47, 18), (14, 21)], '8')
m.pts([(28, 8), (41, 8), (50, 7), (18, 22), (38, 17)], '1')
L.append(m)

# 9 — GHOSTWRITER: library + invisible ghosts
m = M(52, 26); m.box(0, 0, 51, 25)
for y in (4, 8, 12, 16, 20):
    m.h(3, 14, y); m.h(19, 32, y); m.h(37, 48, y)
m.fill(8, 8, 9, 8, '.'); m.fill(25, 12, 26, 12, '.'); m.fill(42, 16, 43, 16, '.'); m.fill(12, 20, 13, 20, '.')
m.fill(22, 6, 24, 6, 'T'); m.fill(40, 10, 42, 10, 'T'); m.fill(6, 14, 8, 14, 'T'); m.fill(27, 18, 29, 18, 'T')
m.pts([(16, 2), (34, 2), (16, 10), (34, 14), (16, 22), (34, 22), (5, 6), (46, 18), (9, 23), (42, 2)], 'L')
m.put(2, 23, 'P'); m.fill(1, 24, 2, 24, 'X')
m.pts([(9, 6), (26, 2), (44, 6), (14, 10), (45, 14)], '9')
m.pts([(30, 6), (46, 10)], '1')
m.put(20, 18, '3')
L.append(m)

# 10 — CAPS LOCK: boss arena
m = M(40, 28); m.box(0, 0, 39, 27)
for (x, y) in [(8, 7), (30, 7), (8, 19), (30, 19)]:
    m.fill(x, y, x + 1, y + 1, '#')
m.pts([(3, 3), (36, 3), (3, 24), (36, 24), (19, 2), (19, 25)], 'L')
m.put(19, 13, 'B'); m.put(19, 23, 'P')
L.append(m)

# ---------- validation ----------
SOLID = set('# "T[]')  # phase blocks treated as passable for reachability below
def check(i, m):
    rows = m.rows()
    W, H = m.W, m.H
    px = py = None
    for y, r in enumerate(rows):
        for x, c in enumerate(r):
            if c == 'P': px, py = x, y
    assert px is not None, f'L{i+1}: no P'
    def passable(x, y):
        if not (0 <= x < W and 0 <= y < H): return False
        c = rows[y][x]
        return c not in '# "T_K'
    seen = set([(px, py)]); q = deque([(px, py)])
    while q:
        x, y = q.popleft()
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            n = (x + dx, y + dy)
            if n not in seen and passable(*n):
                seen.add(n); q.append(n)
    probs = []
    for y, r in enumerate(rows):
        for x, c in enumerate(r):
            if c in '123456789BX' and (x, y) not in seen:
                if c == '9':
                    continue  # ghosts fly
                probs.append(f'{c}@{x},{y} unreachable')
            if c == '+':
                hz = rows[y][x - 1] in '#"' and rows[y][x + 1] in '#"'
                vt = rows[y - 1][x] in '#"' and rows[y + 1][x] in '#"'
                if not (hz or vt): probs.append(f'door@{x},{y} not in wall')
    # border closed
    for x in range(W):
        if rows[0][x] not in '#"' or rows[H - 1][x] not in '#"': probs.append(f'border open x={x}')
    for y in range(H):
        if rows[y][0] not in '#"' or rows[y][W - 1] not in '#"': probs.append(f'border open y={y}')
    cnt = sum(r.count(d) for r in rows for d in '123456789')
    return probs, cnt

ok = True
for i, m in enumerate(L):
    probs, cnt = check(i, m)
    print(f'--- L{i+1}  {m.W}x{m.H}  enemies={cnt}  {"OK" if not probs else probs}')
    if '-v' in sys.argv:
        for r in m.rows(): print(r)
    if probs: ok = False

out = 'const MAPS=' + json.dumps([m.rows() for m in L], indent=0).replace('\n', '') + ';\n'
import os
open(sys.argv[1] if len(sys.argv) > 1 and not sys.argv[1].startswith('-') else os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'src', '03_maps.js'), 'w').write(out)
print('written', 'OK' if ok else 'WITH PROBLEMS')
