// ===== chapters (maps live in MAPS from 03_maps.js) =====
const M_ = (bpm, root, sc, prog, kick, snare, hat, bass, arp, o = {}) => Object.assign({ bpm, root, sc, prog, kick, snare, hat, bass, arp, ao: 12, lp: 2400, wave: 'triangle' }, o);
const LEVELS = [
  { name: 'the lowercase hamlet', num: 'I', mech: 'DOORS', style: 0, void: 0, gkK: { a: 0.9, b: 1.04, c: 1.09 }, gk: 0.62, amb: [0.3, 0.26, 0.22], runes: true,
    pal: { paper: '#0c0907', ink: '#040302', fa: '#d6a86e', fb: '#8a6440', wall: '#2a1d14', wallInk: '#b08a62', acc: '#ffcf5a', acc2: '#a8743e', sh: '#ff4fd8', va: '#1d4f26', vb: '#4f9a3a', lamp: '#ffb05a', door: '#9a6432' },
    narr: 'Once upon a lowercase time, the Symbol Horde marched out of the CAPS LORD\'s tower and took the hamlet. Tonight one small letter has had enough.',
    teach: 'burst through a door: it knocks goblins flat',
    music: M_(112, 50, 'dor', [0, 3, 0, 4], 'x.......x.......', '....x.......x...', '..x...x...x...x.', 'x...x...x...x.x.', '0.2.1.2.0.2.1.3.', { lp: 2000, pad: 0.03 }) },
  { name: 'THE CRYSTAL SPIRE', num: 'II', mech: 'CRYSTAL', style: 1, void: 1, gkK: { a: 1.02, b: 0.95, c: 0.77 }, parK: { b: 1.3 }, amb: [0.2, 0.22, 0.32], runes: true,
    pal: { paper: '#06070e', ink: '#020206', fa: '#c4ceee', fb: '#6a7aaa', wall: '#111a32', wallInk: '#86b2ff', acc: '#7ff0ff', acc2: '#7a6ab8', sh: '#ffd35a', va: '#4a5aa0', vb: '#f0f4ff', lamp: '#9ad8ff', door: '#6a7ab8' },
    narr: 'The Crystal Spire hums with stolen starlight. Skeleton archers line its glass halls, and somewhere up there the old runes still answer to CAPITALS.',
    teach: 'crystal shatters · archers draw a red line, then loose',
    music: M_(104, 57, 'min', [0, 5, 2, 6], 'x.......x.......', '............x...', '..x...x...x...x.', 'x.......x.......', '0.1.2.3.2.1.2.4.', { lp: 2600, pad: 0.035 }) },
  { name: 'THE NIGHT WATCH', num: 'III', mech: 'DARKNESS', style: 2, void: 2, gkK: { a: 1.3, b: 1.02, c: 0.89 }, amb: [0.06, 0.066, 0.1], flare: true, blind: true, runes: true,
    pal: { paper: '#030407', ink: '#010102', fa: '#9aa6b8', fb: '#4e586c', wall: '#0b0f18', wallInk: '#7a8cb0', acc: '#ffd84a', acc2: '#7a5a34', sh: '#ffe066', va: '#202838', vb: '#0a0c12', lamp: '#ffb04a', door: '#5a4a3a' },
    narr: 'No moon. No stars. Only the swinging lanterns of the hobgoblin watch, and you, small enough to hide between two cobbles.',
    teach: 'lanterns see in a cone · going CAPITAL flares and blinds them',
    music: M_(84, 50, 'phr', [0, 1, 0, 6], 'x.........x.....', '............x...', '....x.......x...', '-.......-.......', '0.......2...1...', { lp: 1400, pad: 0.035 }) },
  { name: 'THE DWARVEN FORGE', num: 'IV', mech: 'RUNE-BELTS', style: 3, void: 3, gk: 1.05, gkK: { a: 1.02, b: 1.12, c: 1.06 }, amb: [0.3, 0.2, 0.15], runes: true,
    pal: { paper: '#0c0605', ink: '#030101', fa: '#b0a090', fb: '#6a5a50', wall: '#1c120f', wallInk: '#9a6240', acc: '#ffb030', acc2: '#8a643a', sh: '#ff5a1a', va: '#ff9a2a', vb: '#7a1a05', lamp: '#ff8a3a', door: '#6a4a30' },
    narr: 'Under the mountain the dwarves forged runes. The horde took the forge and now it forges jellies.',
    teach: '⇧ reverses every belt: feed them to the grinders',
    music: M_(124, 52, 'min', [0, 0, 5, 6], 'x..x..x.x..x..x.', '....x.......x..x', 'x.x.x.x.x.x.x.x.', 'x..x..x.x..x..xO', '0.0.2.0.1.0.2.3.', { lp: 1900, wave: 'square' }) },
  { name: 'THE ARCANE WARDS', num: 'V', mech: 'CASE WARDS', style: 4, void: 4, gkK: { a: 1.22, b: 0.87, c: 0.96 }, parK: { b: 1.6 }, amb: [0.26, 0.22, 0.34], runes: true,
    pal: { paper: '#08060e', ink: '#020104', fa: '#a898d8', fb: '#5a4a8a', wall: '#140f24', wallInk: '#9a7ae8', acc: '#c86aff', acc2: '#5fe3a0', sh: '#5fe3a0', va: '#8a5ae8', vb: '#3a2a7a', lamp: '#c8a8ff', door: '#5a4a8a' },
    narr: 'The archmage built wards that answer to case: lowercase stones and UPPERCASE stones. Never both. The archmage is no longer with us.',
    teach: 'hold ⇧: [abc] turns to air, [ABC] to stone · a ward squishes what stands in it',
    music: M_(118, 59, 'dor', [0, 2, 3, 1], 'x...x...x...x...', '....x.......x...', 'x.x.x.x.x.x.x.x.', 'x.O.x.O.x.O.x.O.', '0123012301230123', { lp: 2300, wave: 'sawtooth' }) },
  { name: 'THE ALCHEMIST\'S CELLAR', num: 'VI', mech: 'POWDER KEGS', style: 5, void: 5, gkK: { a: 1.03, b: 1.12, c: 0.87 }, gk: 0.84, parK: { c: 1.15 }, amb: [0.26, 0.21, 0.16], runes: true,
    pal: { paper: '#0b0805', ink: '#030201', fa: '#b89062', fb: '#6a5034', wall: '#22160c', wallInk: '#9a6a44', acc: '#ffcf5a', acc2: '#8a5a2a', sh: '#ff6a2a', va: '#4a3826', vb: '#140e08', lamp: '#ffa84a', door: '#7a5030' },
    narr: 'Powder kegs, potion racks and a nest of fire imps. *Footnote: everything down here explodes.',
    teach: 'kegs chain-explode · an imp you strike down bursts on its friends; one that reaches you bursts on you',
    music: M_(132, 55, 'hm', [0, 6, 5, 4], 'x...x...x...x.x.', '....x.......x...', '..x...x...x...xx', 'xxOxxxOxxxOxxxOx', '0...2...1...3...', { lp: 2400 }) },
  { name: 'THE TEMPLE OF HOURS', num: 'VII', mech: 'TIME FOLLOWS YOU', style: 6, void: 6, gkK: { a: 1.2, b: 1.16, c: 0.9 }, gk: 1.15, parK: { b: 1.3 }, amb: [0.4, 0.36, 0.32], timeMech: true, runes: true,
    pal: { paper: '#0d0a0a', ink: '#030202', fa: '#9a8866', fb: '#6a5e44', wall: '#3a0e0e', wallInk: '#e85a44', acc: '#ff5a4a', acc2: '#7a4a2a', sh: '#ff3a3a', va: '#7a7a92', vb: '#e8e8f4', lamp: '#fff0c8', door: '#6a2a1a' },
    narr: 'In the Temple of Hours, high above the clouds, time only moves when you do. The wolves have learned to wait.',
    teach: 'stand still and time stops · move, strike or cast and it flows',
    music: M_(96, 52, 'hira', [0, 1, 3, 2], 'x.......x.......', '............x...', '..x...x...x...x.', '-...............', '0..2..1..3..2...', { lp: 1900 }) },
  { name: 'THE CRUMBLING MINES', num: 'VIII', mech: 'CHASMS', style: 7, void: 5, comboWin: 3.5, gkK: { a: 1.34, b: 1.73, c: 1.21 }, gk: 1.08, parK: { c: 1.15 }, amb: [0.22, 0.2, 0.18], runes: true,
    pal: { paper: '#090705', ink: '#020201', fa: '#b09872', fb: '#6a5a44', wall: '#1e1710', wallInk: '#86704e', acc: '#5fe3d0', acc2: '#6a5038', sh: '#ff8a3a', va: '#3a2e22', vb: '#0e0b08', lamp: '#ffc070', door: '#6a5038' },
    narr: 'The ogres dug too deep and too greedy. Now the mine floor is giving up, one cracked stone at a time.',
    teach: 'cracks give way under you · an ogre takes 3 hits, or one chasm',
    music: M_(106, 48, 'hm', [0, 5, 1, 4], 'x...x..xx...x...', '....x.......x...', '..x...x...x...x.', 'x..xx..xx..xx..x', '0...1...2...3...', { lp: 1800 }) },
  { name: 'THE HAUNTED SCRIPTORIUM', num: 'IX', mech: 'WRAITHS', style: 8, void: 2, comboWin: 3.5, comboWinK: { b: 1.6 }, gk: 0.9, gkK: { a: 1.11, b: 1.37, c: 0.93 }, parK: { b: 1.9, c: 1.4 }, amb: [0.1, 0.11, 0.1], runes: true,
    pal: { paper: '#070505', ink: '#020101', fa: '#9a3434', fb: '#e8c050', wall: '#2a180c', wallInk: '#c9a227', acc: '#b388ff', acc2: '#7a4a24', sh: '#b388ff', va: '#1a1410', vb: '#050403', lamp: '#ffcc80', door: '#6a4020' },
    narr: 'In the old scriptorium the quills move by themselves. The wraiths are writing. You can guess whose name.',
    teach: 'wraiths show only while you are CAPITAL · listen for them',
    music: M_(84, 53, 'min', [0, 5, 6, 4], 'x..........x....', '........x.......', '..x.......x.....', '-.......-.......', '0.2.1.3.2.0.1.3.', { wave: 'sine', lp: 1500, pad: 0.04 }) },
  { name: 'THE CAPS LORD', num: 'X', mech: 'BOSS', style: 9, void: 3, amb: [0.34, 0.28, 0.28], boss: true, runes: true,
    pal: { paper: '#0c0606', ink: '#030101', fa: '#d0c6b4', fb: '#4a4038', wall: '#140c0c', wallInk: '#b04040', acc: '#5aff8a', acc2: '#5a5048', sh: '#ff2a4a', va: '#ff5a1a', vb: '#5a0a05', lamp: '#ffd0a0', door: '#5a5048' },
    narr: 'At the top of the tower sits the CAPS LORD, the lich who has not let go of the key in a thousand years.',
    teach: 'CAPS LOCK makes you big · hold ⇧ to be small and hurt it',
    music: M_(140, 57, 'hm', [0, 5, 3, 4], 'x...x...x...x...', '....x.......x...', 'x.xxx.xxx.xxx.xx', 'xOxOxOxOxOxOxOxO', '0123210301232103', { wave: 'sawtooth', lp: 2700 }) },
];
const MENU_MUSIC = M_(92, 50, 'dor', [0, 5, 3, 4], 'x.......x.......', '............x...', '....x.......x...', 'x.......x.......', '0.2.1.2.0.3.1.2.', { lp: 1500, vol: 0.45, pad: 0.04 });
// the rendered soundtrack: music/strudel/NN-name.js -> music/audio/NN-name.ogg -> dist/music/. fbpm is the track's tempo (it pulses
// the picture); the patterns in M_(...) above are only the fallback for when a file cannot be loaded
const TRACKS = [['01-hamlet', 120], ['02-crystal-spire', 132], ['03-night-watch', 104], ['04-forge', 124], ['05-arcane-wards', 126],
  ['06-alchemist', 144], ['07-temple-of-hours', 108], ['08-mines', 116], ['09-scriptorium', 104], ['10-caps-lord', 136]];
LEVELS.forEach((L, i) => { L.music.file = 'music/' + TRACKS[i][0] + '.ogg'; L.music.fbpm = TRACKS[i][1]; });
MENU_MUSIC.file = 'music/00-menu.ogg'; MENU_MUSIC.fbpm = 96;
const ENEMY_BY_DIGIT = { 1: 'thug', 2: 'gunner', 3: 'watch', 4: 'split', 5: 'shield', 6: 'bomber', 7: 'dasher', 8: 'heavy', 9: 'ghost' };
for (const L of LEVELS) {
  const c = {}; const p = L.pal;
  for (const [k, v] of Object.entries({ Paper: p.paper, Ink: p.ink, FA: p.fa, FB: p.fb, Wall: p.wall, WallInk: p.wallInk, Acc: p.acc, Acc2: p.acc2, Sh: p.sh, VA: p.va, VB: p.vb, LampC: p.lamp })) c[k] = hex(v);
  L.dark = true;
  L.P = { c, style: L.style, void: L.void, dark: true, gut: hex('#000000'), door: hex(p.door), lamp: hex(p.lamp) };
}
