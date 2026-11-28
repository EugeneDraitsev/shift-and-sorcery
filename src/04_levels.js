// ===== chapters (maps live in MAPS from 03_maps.js) =====
const M_ = (bpm, root, sc, prog, kick, snare, hat, bass, arp, o = {}) => Object.assign({ bpm, root, sc, prog, kick, snare, hat, bass, arp, ao: 12, lp: 2400, wave: 'triangle' }, o);
const LEVELS = [
  { name: 'the lowercase hamlet', num: 'I', mech: 'DOORS', style: 0, void: 0, gkK: { a: 0.91, b: 1.05, c: 1.04 }, gk: 0.62, amb: [0.22, 0.30, 0.20], runes: true,
    pal: { paper: '#090c08', ink: '#040504', fa: '#9cb078', fb: '#4a6242', wall: '#1b2b1d', wallInk: '#7ea674', acc: '#e0a944', acc2: '#8e5d38', sh: '#d65264', va: '#173e22', vb: '#3d7a42', lamp: '#e6a83a', door: '#9c4c30' },
    narr: 'Once upon a lowercase time, the Symbol Horde marched out of the CAPS LORD\'s tower and took the hamlet. Tonight one small letter has had enough.',
    teach: 'burst through a door: it knocks goblins flat',
    music: M_(112, 50, 'dor', [0, 3, 0, 4], 'x.......x.......', '....x.......x...', '..x...x...x...x.', 'x...x...x...x.x.', '0.2.1.2.0.2.1.3.', { lp: 2000, pad: 0.03 }) },
  { name: 'THE CRYSTAL SPIRE', num: 'II', mech: 'CRYSTAL', style: 1, void: 1, gkK: { a: 0.68, b: 0.96, c: 0.75 }, parK: { b: 1.3 }, amb: [0.20, 0.25, 0.30], runes: true,
    pal: { paper: '#080a0e', ink: '#030406', fa: '#9cb4be', fb: '#4d6078', wall: '#161f2e', wallInk: '#8ab8a8', acc: '#8ac7b5', acc2: '#7a74a8', sh: '#e0a94c', va: '#3c4c78', vb: '#dad2b4', lamp: '#d8c488', door: '#6b6894' },
    narr: 'The Crystal Spire hums with stolen starlight. Skeleton archers line its glass halls, and somewhere up there the old runes still answer to CAPITALS.',
    teach: 'crystal shatters · archers draw a red line, then loose',
    music: M_(104, 57, 'min', [0, 5, 2, 6], 'x.......x.......', '............x...', '..x...x...x...x.', 'x.......x.......', '0.1.2.3.2.1.2.4.', { lp: 2600, pad: 0.035 }) },
  { name: 'THE NIGHT WATCH', num: 'III', mech: 'DARKNESS', style: 2, void: 2, gkK: { a: 0.84, b: 1.02, c: 0.87 }, amb: [0.06, 0.09, 0.07], flare: true, blind: true, runes: true,
    pal: { paper: '#040705', ink: '#010201', fa: '#7d927c', fb: '#39483b', wall: '#0c150f', wallInk: '#6f9a7a', acc: '#e2ae42', acc2: '#7a5234', sh: '#ebc45a', va: '#1a2a1e', vb: '#070b08', lamp: '#e8a836', door: '#6b3e2e' },
    narr: 'No moon. No stars. Only the swinging lanterns of the hobgoblin watch, and you, small enough to hide between two cobbles.',
    teach: 'lanterns see in a cone · going CAPITAL flares and blinds them',
    music: M_(84, 50, 'phr', [0, 1, 0, 6], 'x.........x.....', '............x...', '....x.......x...', '-.......-.......', '0.......2...1...', { lp: 1400, pad: 0.035 }) },
  { name: 'THE DWARVEN FORGE', num: 'IV', mech: 'RUNE-BELTS', style: 3, void: 3, gk: 1.05, gkK: { a: 0.81, b: 1.12, c: 0.99 }, amb: [0.28, 0.21, 0.16], runes: true,
    pal: { paper: '#0c0806', ink: '#030201', fa: '#a49078', fb: '#5a4a3c', wall: '#201612', wallInk: '#9c6844', acc: '#d8a24e', acc2: '#8a5d3b', sh: '#de6232', va: '#de8232', vb: '#681c0d', lamp: '#e88e3a', door: '#7c452b' },
    narr: 'Under the mountain the dwarves forged runes. The horde took the forge and now it forges jellies.',
    teach: '⇧ reverses every belt: feed them to the grinders',
    music: M_(124, 52, 'min', [0, 0, 5, 6], 'x..x..x.x..x..x.', '....x.......x..x', 'x.x.x.x.x.x.x.x.', 'x..x..x.x..x..xO', '0.0.2.0.1.0.2.3.', { lp: 1900, wave: 'square' }) },
  { name: 'THE ARCANE WARDS', num: 'V', mech: 'CASE WARDS', style: 4, void: 4, gkK: { a: 0.93, b: 0.98, c: 0.985 }, parK: { b: 1.6 }, amb: [0.22, 0.22, 0.29], runes: true,
    pal: { paper: '#0a090e', ink: '#030205', fa: '#9c92bc', fb: '#524b72', wall: '#191626', wallInk: '#8f84bf', acc: '#947cc4', acc2: '#74b898', sh: '#7cc4a0', va: '#6e609c', vb: '#2e274c', lamp: '#d8c28c', door: '#635482' },
    narr: 'The archmage built wards that answer to case: lowercase stones and UPPERCASE stones. Never both. The archmage is no longer with us.',
    teach: 'hold ⇧: [abc] turns to air, [ABC] to stone · a ward squishes what stands in it',
    music: M_(118, 59, 'dor', [0, 2, 3, 1], 'x...x...x...x...', '....x.......x...', 'x.x.x.x.x.x.x.x.', 'x.O.x.O.x.O.x.O.', '0123012301230123', { lp: 2300, wave: 'sawtooth' }) },
  { name: 'THE ALCHEMIST\'S CELLAR', num: 'VI', mech: 'POWDER KEGS', style: 5, void: 5, gkK: { a: 0.76, b: 1.145, c: 0.87 }, gk: 0.84, parK: { c: 1.15 }, amb: [0.25, 0.24, 0.16], runes: true,
    pal: { paper: '#0a0b07', ink: '#030302', fa: '#a89060', fb: '#5a4c32', wall: '#1e1c11', wallInk: '#94784a', acc: '#e0a944', acc2: '#8a522c', sh: '#d65e32', va: '#383d24', vb: '#10120a', lamp: '#e29e3d', door: '#8a442a' },
    narr: 'Powder kegs, potion racks and a nest of fire imps. *Footnote: everything down here explodes.',
    teach: 'kegs chain-explode · an imp you strike down bursts on its friends; one that reaches you bursts on you',
    music: M_(132, 55, 'hm', [0, 6, 5, 4], 'x...x...x...x.x.', '....x.......x...', '..x...x...x...xx', 'xxOxxxOxxxOxxxOx', '0...2...1...3...', { lp: 2400 }) },
  { name: 'THE TEMPLE OF HOURS', num: 'VII', mech: 'TIME FOLLOWS YOU', style: 6, void: 6, gkK: { a: 0.84, b: 1.205, c: 0.9 }, gk: 1.15, parK: { b: 1.3 }, amb: [0.34, 0.31, 0.26], timeMech: true, runes: true,
    pal: { paper: '#0e0a09', ink: '#040202', fa: '#c8bc9e', fb: '#7d7158', wall: '#381614', wallInk: '#c45242', acc: '#d45242', acc2: '#855838', sh: '#cc4438', va: '#5b6b6e', vb: '#b8c4bc', lamp: '#ebd498', door: '#7a3224' },
    narr: 'In the Temple of Hours, high above the clouds, time only moves when you do. The wolves have learned to wait.',
    teach: 'stand still and time stops · move, strike or cast and it flows',
    music: M_(96, 52, 'hira', [0, 1, 3, 2], 'x.......x.......', '............x...', '..x...x...x...x.', '-...............', '0..2..1..3..2...', { lp: 1900 }) },
  { name: 'THE CRUMBLING MINES', num: 'VIII', mech: 'CHASMS', style: 7, void: 5, comboWin: 3.5, gkK: { a: 1.295, b: 1.73, c: 1.31 }, gk: 1.08, parK: { c: 1.15 }, amb: [0.20, 0.22, 0.17], runes: true,
    pal: { paper: '#080907', ink: '#020201', fa: '#9c8c6a', fb: '#524938', wall: '#1a1a12', wallInk: '#7a7554', acc: '#6cb89c', acc2: '#75543a', sh: '#d67e38', va: '#2b3022', vb: '#0a0c08', lamp: '#e2ab54', door: '#754c32' },
    narr: 'The ogres dug too deep and too greedy. Now the mine floor is giving up, one cracked stone at a time.',
    teach: 'cracks give way under you · an ogre takes 3 hits, or one chasm',
    music: M_(106, 48, 'hm', [0, 5, 1, 4], 'x...x..xx...x...', '....x.......x...', '..x...x...x...x.', 'x..xx..xx..xx..x', '0...1...2...3...', { lp: 1800 }) },
  { name: 'THE HAUNTED SCRIPTORIUM', num: 'IX', mech: 'WRAITHS', style: 8, void: 2, comboWin: 3.5, comboWinK: { b: 2.4 }, gk: 0.9, gkK: { a: 0.86, b: 1.435, c: 0.96 }, parK: { b: 1.9, c: 1.4 }, amb: [0.14, 0.13, 0.12], runes: true,
    pal: { paper: '#090707', ink: '#030202', fa: '#7a2c30', fb: '#c99c46', wall: '#3a2416', wallInk: '#d6aa54', acc: '#9c8ad4', acc2: '#7c4e2c', sh: '#9a86d2', va: '#1c1512', vb: '#070505', lamp: '#e4b264', door: '#703d24' },
    narr: 'In the old scriptorium the quills move by themselves. The wraiths are writing. You can guess whose name.',
    teach: 'wraiths show only while you are CAPITAL · listen for them',
    music: M_(84, 53, 'min', [0, 5, 6, 4], 'x..........x....', '........x.......', '..x.......x.....', '-.......-.......', '0.2.1.3.2.0.1.3.', { wave: 'sine', lp: 1500, pad: 0.04 }) },
  { name: 'THE CAPS LORD', num: 'X', mech: 'BOSS', style: 9, void: 3, amb: [0.28, 0.25, 0.22], boss: true, runes: true,
    pal: { paper: '#0a0808', ink: '#030202', fa: '#b8ae96', fb: '#4a453c', wall: '#1c1212', wallInk: '#a84038', acc: '#68b86a', acc2: '#63584b', sh: '#d43c38', va: '#c44a22', vb: '#3d0e0a', lamp: '#e6b86a', door: '#63483c' },
    narr: 'At the top of the tower sits the CAPS LORD, the lich who has not let go of the key in a thousand years.',
    teach: 'CAPS LOCK makes you big · hold ⇧ to be small and hurt it',
    music: M_(140, 57, 'hm', [0, 5, 3, 4], 'x...x...x...x...', '....x.......x...', 'x.xxx.xxx.xxx.xx', 'xOxOxOxOxOxOxOxO', '0123210301232103', { wave: 'sawtooth', lp: 2700 }) },
];
const MENU_MUSIC = M_(92, 50, 'dor', [0, 5, 3, 4], 'x.......x.......', '............x...', '....x.......x...', 'x.......x.......', '0.2.1.2.0.3.1.2.', { lp: 1500, vol: 0.45, pad: 0.04 });
// the rendered soundtrack: music/strudel/NN-name.js or music/chip/NN-name.mjs -> music/audio/NN-name.ogg -> dist/music/. fbpm is the track's tempo (it pulses
// the picture); the patterns in M_(...) above are only the fallback for when a file cannot be loaded
const TRACKS = [['01-hamlet', 120], ['02-crystal-spire', 132], ['03-night-watch', 104], ['04-forge', 124], ['05-arcane-wards', 136],
  ['06-alchemist', 144], ['07-temple-of-hours', 108], ['08-mines', 116], ['09-scriptorium', 104], ['10-caps-lord', 152]];
// another take on a chapter's track, to compare in the game itself: ?ost=b plays music/NN-name.b.ogg where there is one
const TAKES = { b: { '05-arcane-wards': 124, '10-caps-lord': 140 } }, TAKE = (/[?&]ost=(\w+)/.exec(location.search) || [])[1];
LEVELS.forEach((L, i) => { const [name, bpm] = TRACKS[i], alt = TAKES[TAKE] && TAKES[TAKE][name]; L.music.file = 'music/' + name + (alt ? '.' + TAKE : '') + '.ogg'; L.music.fbpm = alt || bpm; });
MENU_MUSIC.file = 'music/00-menu.ogg'; MENU_MUSIC.fbpm = 96;
const ENEMY_BY_DIGIT = { 1: 'thug', 2: 'gunner', 3: 'watch', 4: 'split', 5: 'shield', 6: 'bomber', 7: 'dasher', 8: 'heavy', 9: 'ghost' };
for (const L of LEVELS) {
  const c = {}; const p = L.pal;
  for (const [k, v] of Object.entries({ Paper: p.paper, Ink: p.ink, FA: p.fa, FB: p.fb, Wall: p.wall, WallInk: p.wallInk, Acc: p.acc, Acc2: p.acc2, Sh: p.sh, VA: p.va, VB: p.vb, LampC: p.lamp })) c[k] = hex(v);
  L.dark = true;
  L.P = { c, style: L.style, void: L.void, dark: true, gut: hex('#000000'), door: hex(p.door), lamp: hex(p.lamp) };
}
