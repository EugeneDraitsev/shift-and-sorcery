// ===== chapters (maps live in MAPS from 03_maps.js) =====
const M_ = (bpm, root, sc, prog, kick, snare, hat, bass, arp, o = {}) => Object.assign({ bpm, root, sc, prog, kick, snare, hat, bass, arp, ao: 12, lp: 2400, wave: 'triangle' }, o);
const LEVELS = [
  { name: 'the lowercase hamlet', num: 'I', mech: 'DOORS', style: 0, void: 0, amb: [0.22, 0.30, 0.20], runes: true,
    pal: { paper: '#090c08', ink: '#040504', fa: '#9cb078', fb: '#4a6242', wall: '#1b2b1d', wallInk: '#7ea674', acc: '#e0a944', acc2: '#8e5d38', sh: '#d65264', va: '#173e22', vb: '#3d7a42', lamp: '#e6a83a', door: '#9c4c30' },
    narr: 'Once upon a lowercase time, the Symbol Horde marched out of the CAPS LORD\'s tower and took the hamlet. Tonight one small letter has had enough.',
    tips: [['NEW', 'Doors swing. Burst through and they knock goblins flat — then finish them on the floor.'], ['⇧', 'Hold SHIFT: time stops and you become a CAPITAL. TYPE a word — FIRE, ICE, ZAP, WALL — and let go: it is cast where you point.'], ['A', 'After a word (or a quick tap of ⇧) you stay CAPITAL for a couple of seconds: bigger, meaner, with a new click attack. It all runs on mana; kills refill it.'], ['g', 'Goblins g rush you. One hit kills anything — you included. R restarts instantly.']],
    music: M_(112, 50, 'dor', [0, 3, 0, 4], 'x.......x.......', '....x.......x...', '..x...x...x...x.', 'x...x...x...x.x.', '0.2.1.2.0.2.1.3.', { lp: 2000, pad: 0.03 }) },
  { name: 'THE CRYSTAL SPIRE', num: 'II', mech: 'CRYSTAL', style: 1, void: 1, amb: [0.20, 0.25, 0.30], runes: true,
    pal: { paper: '#080a0e', ink: '#030406', fa: '#9cb4be', fb: '#4d6078', wall: '#161f2e', wallInk: '#8ab8a8', acc: '#8ac7b5', acc2: '#7a74a8', sh: '#e0a94c', va: '#3c4c78', vb: '#dad2b4', lamp: '#d8c488', door: '#6b6894' },
    narr: 'The Crystal Spire hums with stolen starlight. Skeleton archers line its glass halls, and somewhere up there the old runes still answer to CAPITALS.',
    tips: [['RUNES', 'Any letters work: each one is an element. E F R X fire · C I J S ice · M N V W Z storm · D H L T U stone · the rest arcane. Longer words hit harder.'], ['???', 'Real spell words are WORDS OF POWER: BOOM, COLD, CUT, VOID… The scroll shows how long the ones you have not found are. Words that start with YOUR letter are stronger.'], ['s', 'Skeleton archers s draw a red line before they loose. Crystal walls shatter.']],
    music: M_(104, 57, 'min', [0, 5, 2, 6], 'x.......x.......', '............x...', '..x...x...x...x.', 'x.......x.......', '0.1.2.3.2.1.2.4.', { lp: 2600, pad: 0.035 }) },
  { name: 'THE NIGHT WATCH', num: 'III', mech: 'DARKNESS', style: 2, void: 2, amb: [0.06, 0.09, 0.07], flare: true, blind: true, runes: true,
    pal: { paper: '#040705', ink: '#010201', fa: '#7d927c', fb: '#39483b', wall: '#0c150f', wallInk: '#4e7255', acc: '#e2ae42', acc2: '#7a5234', sh: '#ebc45a', va: '#1a2a1e', vb: '#070b08', lamp: '#e8a836', door: '#6b3e2e' },
    narr: 'No moon. No stars. Only the swinging lanterns of the hobgoblin watch, and you, small enough to hide between two cobbles.',
    tips: [['NEW', 'Darkness. Hobgoblins h only see what their lanterns touch.'], ['⇧', 'Going CAPITAL flares: it blinds whoever is looking at you — and shows you to everyone else.'], ['TIP', 'Storm letters (M N V W Z) light the dark for a heartbeat.']],
    music: M_(84, 50, 'phr', [0, 1, 0, 6], 'x.........x.....', '............x...', '....x.......x...', '-.......-.......', '0.......2...1...', { lp: 1400, pad: 0.035 }) },
  { name: 'THE DWARVEN FORGE', num: 'IV', mech: 'RUNE-BELTS', style: 3, void: 3, amb: [0.28, 0.21, 0.16], runes: true,
    pal: { paper: '#0c0806', ink: '#030201', fa: '#a49078', fb: '#5a4a3c', wall: '#201612', wallInk: '#9c6844', acc: '#7ab599', acc2: '#8a5d3b', sh: '#de6232', va: '#de8232', vb: '#681c0d', lamp: '#e88e3a', door: '#7c452b' },
    narr: 'Under the mountain the dwarves forged runes. The horde took the forge and now it forges jellies.',
    tips: [['NEW', 'Rune-belts carry everything standing on them. ⇧ reverses every belt — straight into the lava grinders.'], ['J', 'Jellies J split into two little j when slain. Lava leaves no leftovers.'], ['TIP', 'Ice letters (C I J S) freeze things in place, even on a moving belt.']],
    music: M_(124, 52, 'min', [0, 0, 5, 6], 'x..x..x.x..x..x.', '....x.......x..x', 'x.x.x.x.x.x.x.x.', 'x..x..x.x..x..xO', '0.0.2.0.1.0.2.3.', { lp: 1900, wave: 'square' }) },
  { name: 'THE ARCANE WARDS', num: 'V', mech: 'CASE WARDS', style: 4, void: 4, amb: [0.22, 0.22, 0.29], runes: true,
    pal: { paper: '#0a090e', ink: '#030205', fa: '#9c92bc', fb: '#524b72', wall: '#191626', wallInk: '#8f84bf', acc: '#947cc4', acc2: '#74b898', sh: '#7cc4a0', va: '#6e609c', vb: '#2e274c', lamp: '#d8c28c', door: '#635482' },
    narr: 'The archmage built wards that answer to case: lowercase stones and UPPERCASE stones. Never both. The archmage is no longer with us.',
    tips: [['NEW', 'lowercase wards [abc] are solid now. Hold ⇧ and the UPPERCASE wards [ABC] solidify instead.'], ['!!', 'Whatever stands where a ward materialises gets SQUISHED.'], ['K', 'Knights K block everything from the front — except magic, and getting squished.']],
    music: M_(118, 59, 'dor', [0, 2, 3, 1], 'x...x...x...x...', '....x.......x...', 'x.x.x.x.x.x.x.x.', 'x.O.x.O.x.O.x.O.', '0123012301230123', { lp: 2300, wave: 'sawtooth' }) },
  { name: 'THE ALCHEMIST\'S CELLAR', num: 'VI', mech: 'POWDER KEGS', style: 5, void: 5, amb: [0.25, 0.24, 0.16], runes: true,
    pal: { paper: '#0a0b07', ink: '#030302', fa: '#a89060', fb: '#5a4c32', wall: '#1e1c11', wallInk: '#94784a', acc: '#e0a944', acc2: '#8a522c', sh: '#d65e32', va: '#383d24', vb: '#10120a', lamp: '#e29e3d', door: '#8a442a' },
    narr: 'Powder kegs, potion racks and a nest of fire imps. *Footnote: everything down here explodes.',
    tips: [['NEW', 'Powder kegs O blow up when hit and chain into each other.'], ['i', 'Fire imps i sprint at you and burst. Kill them early — or next to their friends.'], ['TIP', 'Fire letters (E F R X) light kegs from a safe distance. B in CAPITALS shrugs off blasts.']],
    music: M_(132, 55, 'hm', [0, 6, 5, 4], 'x...x...x...x.x.', '....x.......x...', '..x...x...x...xx', 'xxOxxxOxxxOxxxOx', '0...2...1...3...', { lp: 2400 }) },
  { name: 'THE TEMPLE OF HOURS', num: 'VII', mech: 'TIME FOLLOWS YOU', style: 6, void: 6, amb: [0.34, 0.31, 0.26], timeMech: true, runes: true,
    pal: { paper: '#0e0a09', ink: '#040202', fa: '#c8bc9e', fb: '#7d7158', wall: '#381614', wallInk: '#c45242', acc: '#d45242', acc2: '#855838', sh: '#cc4438', va: '#5b6b6e', vb: '#b8c4bc', lamp: '#ebd498', door: '#7a3224' },
    narr: 'In the Temple of Hours, high above the clouds, time only moves when you do. The wolves have learned to wait.',
    tips: [['NEW', 'Stand still and time nearly stops. Move, strike or cast and it flows.'], ['⇧', 'CAPITALS run in real time — rage, not patience.'], ['d', 'Dire wolves d mark a red line, then pounce along it.']],
    music: M_(96, 52, 'hira', [0, 1, 3, 2], 'x.......x.......', '............x...', '..x...x...x...x.', '-...............', '0..2..1..3..2...', { lp: 1900 }) },
  { name: 'THE CRUMBLING MINES', num: 'VIII', mech: 'CHASMS', style: 7, void: 5, amb: [0.20, 0.22, 0.17], runes: true,
    pal: { paper: '#080907', ink: '#020201', fa: '#9c8c6a', fb: '#524938', wall: '#1a1a12', wallInk: '#7a7554', acc: '#6cb89c', acc2: '#75543a', sh: '#d67e38', va: '#2b3022', vb: '#0a0c08', lamp: '#e2ab54', door: '#754c32' },
    narr: 'The ogres dug too deep and too greedy. Now the mine floor is giving up, one cracked stone at a time.',
    tips: [['NEW', 'Cracked floor crumbles if you stand on it. Keep moving. Chasms are forever.'], ['O', 'Ogres O take 3 hits — or one angry step onto a crack.'], ['TIP', 'Arcane letters (A B G K O P Q Y) shove everything outward. Shove things into holes.']],
    music: M_(106, 48, 'hm', [0, 5, 1, 4], 'x...x..xx...x...', '....x.......x...', '..x...x...x...x.', 'x..xx..xx..xx..x', '0...1...2...3...', { lp: 1800 }) },
  { name: 'THE HAUNTED SCRIPTORIUM', num: 'IX', mech: 'WRAITHS', style: 8, void: 2, amb: [0.14, 0.13, 0.12], runes: true,
    pal: { paper: '#090707', ink: '#030202', fa: '#8a3236', fb: '#c99c46', wall: '#24160e', wallInk: '#ba9242', acc: '#9c8ad4', acc2: '#7c4e2c', sh: '#9a86d2', va: '#1c1512', vb: '#070505', lamp: '#e4b264', door: '#703d24' },
    narr: 'In the old scriptorium the quills move by themselves. The wraiths are writing. You can guess whose name.',
    tips: [['NEW', 'Wraiths W are invisible in lowercase and drift through shelves.'], ['⇧', 'CAPITALS reveal them. Only CAPITALS can touch them — and they can always touch you.'], ['TIP', 'Listen for the whispers. Budget your mana.']],
    music: M_(84, 53, 'min', [0, 5, 6, 4], 'x..........x....', '........x.......', '..x.......x.....', '-.......-.......', '0.2.1.3.2.0.1.3.', { wave: 'sine', lp: 1500, pad: 0.04 }) },
  { name: 'THE CAPS LORD', num: 'X', mech: 'BOSS', style: 9, void: 3, amb: [0.28, 0.25, 0.22], boss: true, runes: true,
    pal: { paper: '#0a0808', ink: '#030202', fa: '#b8ae96', fb: '#4a453c', wall: '#1c1212', wallInk: '#a84038', acc: '#68b86a', acc2: '#63584b', sh: '#d43c38', va: '#c44a22', vb: '#3d0e0a', lamp: '#e6b86a', door: '#63483c' },
    narr: 'At the top of the tower sits the CAPS LORD, the lich who has not let go of the key in a thousand years.',
    tips: [['BOSS', 'The CAPS LORD toggles CAPS LOCK. While it is ON you are CAPITAL for free — and CAPS LOCK jams your spelling.'], ['!!', 'While CAPS LOCK is ON it is immune to shouting: hold ⇧ to drop to lowercase and hurt it.'], ['TIP', 'When it leaps, it lands where you were standing.']],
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
