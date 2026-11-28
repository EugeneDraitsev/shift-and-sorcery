// SHIFT & SORCERY - X - THE CAPS LORD - "THE KEY HELD DOWN"
// chiptune, a passacaglia: D minor (d e f g a b-flat c, c# at the cadence), the menu's key, 152 bpm
//
// The lich has not let go of the key in a thousand years. So one key is held down for the whole fight: a d, repeating
// in sixteenths the way a held key repeats (one press, a pause, then faster and faster). Under it the bass walks down
// the old lament, d c# c b b-flat a, again and again; each time round is a variation.
// The theme is the menu's hook at half speed, IN OCTAVES, three times, each a third higher (from d, from f, from a:
// the notes of the home chord), then a held d that only gives way to c# at the very end.
// CAPS LOCK on: the big voice and the stuck key. CAPS LOCK off: the stuck key stops and a small voice plays the same
// tune twice as fast.
//
// who plays: `caps` (a full square with an octave under it) and `shout` (saws) on the theme, `small` (a thin pulse),
//            the stuck key, an FM organ (an AdLib card), a bell with a minor third in it, the pulse bass, a kit made of noise, a keyboard
// form (40 bars, 63.2 s, then it loops):
//    1-4   the key goes down, waits, starts to repeat; the menu's hook, small
//    5-12  CAPS: the theme over the lament, a half-time stomp
//   13-20  lowercase: the key is quiet; the small voice plays the theme at the menu's speed and runs
//   21-28  CAPS: the theme an octave down with the bass, the small voice singing the lament upside-down above it
//   29-32  the key is let go: B-flat minor, F-sharp minor (the same shape a third lower each time), a bell; then it is pressed again
//   33-40  everything: the theme, the small voice typing chords, the key in two octaves; the cadence resolves on the first note of the loop

const bpm = 152, bars = 40;
const rest = n => new Array(n).fill('.');
const x16 = n => `${n} ${n} ${n} ${n} | ${n} ${n} ${n} ${n} | ${n} ${n} ${n} ${n} | ${n} ${n} ${n} ${n}`;

// --- the theme: d a b-flat a, then from f, then from a; a held d with a trill, and at last c#
const theme = oct => {
  const n = s => s.replace(/([A-G][#b]?)(\d)/g, (m, p, o) => p + (+o + oct));
  return [
    'D5 - - - | A5 - - - | Bb5 - - - | - - A5 -', '- - - - | - - - - | . . . . | D5 - E5 -',
    'F5 - - - | C6 - - - | D6 - - - | - - C6 -', '- - - - | - - - - | B5 - - - | F5 - G5 -',
    'A5 - - - | E6 - - - | F6 - - - | - - E6 -', '- - - - | - - - - | F6 - - - | E6 - - -',
  ].map(n);
};
const caps = [
  'D5! - - - | - - - - | . . . . | . . . .', '.', '.', '.',
  ...theme(0), 'D6 - - - | - - - - | - - - - | D6+E6 D6+E6 D6+E6 D6+E6', 'C#6 - - - | - - - - | E6 - - - | A5 - - -',
  '.', '.', '.', '.',
  'D5 - - - | - - - - | - - - - | - - - -', 'E5 - - - | - - - - | - - - - | - - - -', 'D5 - - - | - - - - | - - - - | - - - -', 'C#5 - - - | - - - - | - - - - | - - - -',
  ...theme(-1), 'D5 - - - | - - - - | - - - - | - - - -', 'C#5 - - - | - - - - | E5 - - - | A4 - - -',
  '.', '.', '.', '. . . . | . . . . | A4 - B4 - | C#5 - - -',
  ...theme(0), 'D6 - - - | - - - - | - - - - | D6+E6 D6+E6 D6+E6 D6+E6', 'C#6 - - - | - - - - | . . . . | . . . .',
];
// the same tune on saws an octave lower, for weight, whenever CAPS LOCK is on
const down = bar => bar.replace(/([A-G][#b]?)(\d)/g, (m, p, o) => p + (+o - 1)).replace(/\b[A-G][#b]?\d\+[A-G][#b]?\d/g, m => m.split('+')[0]);
const shout = caps.map((bar, i) => ((i >= 4 && i < 12) || (i >= 20 && i < 28) || i >= 32 ? down(bar) : '.'));

const small = [
  '.', '.', 'D5 - A5 - | Bb5 - - A5 | - - - - | . . . .', '.',
  '.', '. . . . | . . . . | E6 C#6 A5 C#6 | E6 . . .', '.', '.', '.', '.', '.', '.',
  // 13-20: the hook at the menu's speed on each chord of the lament, and a run after it
  'D5 - A5 - | Bb5 - - A5 | G5 F5 E5 F5 | G5 A5 F5 D5',
  'E5 - A5 - | C#6 - - A5 | G5 E5 C#5 E5 | G5 - E5 -',
  'F5 - C6 - | D6 - - C6 | A5 G5 F5 G5 | A5 C6 A5 F5',
  'G5 - D6 - | E6 - - D6 | B5 A5 G5 A5 | B5 D6 B5 G5',
  'A5 - E6 - | F6 - - E6 | D6 C6 Bb5 C6 | D6 F6 D6 Bb5',
  'G5 - D6 - | E6 - - D6 | Bb5 A5 G5 A5 | Bb5 D6 G6 -',
  'A5 - D6 - | E6 - - D6 | A5 G5 A5 D6 | E6 D6 A5 G5',
  'A5 - C#6 - | E6 - - C#6 | A5 G5 E5 G5 | A5 E5 G5 A5',
  // 21-28: a descant in long notes: f down to e, then the lament's four notes upside-down in the top voice (a g f e)
  'F6 - - - | - - - - | - - - - | - - E6 -',
  '- - - - | - - - - | C#6 - - - | A5 - G5 -',
  'A6 - - - | G6 - - - | F6 - - - | - - E6 -',
  '- - - - | - - - - | D6 - - - | D6 - E6 -',
  'F6 - - - | G6 - - - | A6 - - - | - - G6 -',
  '- - - - | - - - - | F6 - - - | E6 - - -',
  'D6 - - - | - - - - | F6 - - - | - - D6 -',
  'E6 - - - | - - - - | G6 - - - | A6 - - -',
  // 29-32: the hook in B-flat minor, in F-sharp minor, over the held dominant
  'Bb5 - F6 - | Gb6 - - F6 | - - - - | . . . .',
  'F#5 - C#6 - | D6 - - C#6 | - - - - | . . . .',
  'A5 - D6 - | E6 - - D6 | - - - - | - - - -',
  '- - - - | - - - - | . . . . | . . . .',
  // 33-40: typing chords under the theme
  'A4 F5 A4 F5 | A4 D5 F5 D5 | Bb4 D5 F5 D5 | A4 D5 F5 D5',
  'A4 C#5 E5 C#5 | A4 C#5 E5 C#5 | A4 C#5 E5 G5 | E5 C#5 A4 E4',
  'A4 C5 A4 C5 | A4 C5 F5 C5 | A4 D5 F5 D5 | A4 C5 F5 C5',
  'G4 C5 D5 C5 | G4 C5 D5 C5 | G4 B4 D5 B4 | G4 B4 D5 B4',
  'Bb4 D5 F5 D5 | Bb4 D5 F5 D5 | Bb4 D5 F5 D5 | Bb4 D5 E5 D5',
  'Bb4 D5 G5 D5 | Bb4 D5 G5 D5 | Bb4 E5 G5 E5 | Bb4 D5 G5 D5',
  'A4 D5 E5 D5 | A4 D5 G5 D5 | A4 D5 E5 D5 | A4 D5 G5 A5',
  'A4 C#5 E5 C#5 | A4 C#5 G5 E5 | A5 . . . | . . . .',
];

// --- the stuck key
const press = 'D4 . . . | D4 . . . | D4 . D4 . | D4 . D4 .';
const two = 'D5 D4 D4 D5 | D4 D4 D5 D4 | D5 D4 D4 D5 | D4 D4 D5 D4';
const repeat = [
  'D4! . . . | . . . . | D4 . . . | D4 . . .', 'D4 . D4 . | D4 . D4 . | D4 . D4 . | D4 . D4 .', x16('D4'), x16('D4'),
  ...new Array(8).fill(x16('D4')),
  ...rest(8),
  ...new Array(8).fill(x16('D5')),
  '.', '.', press, x16('D4'),
  two, two, two, two, two, two, two, 'D5 D4 D4 D5 | D4 D4 D5 D4 | . . . . | . . . .',
];

// --- the organ: the chords over the lament. Where the bass has c# or the chord has one, the organ leaves it out
//     (the stuck d would grind against it an inch away), so the dominant stays open until the tune resolves it
const whole = c => `${c} - - - | - - - - | - - - - | - - - -`;
const big = [   // under the theme: the chord leans with the tune's sigh, and the bass's b waits for the tune to resolve onto it
  'F3,A3,D4 - - - | - - - - | F3,Bb3,D4 - - - | - - F3,A3,D4 -', whole('E3,A3,E4'), whole('F3,A3,C4'), 'F3,A3,C4 - - - | - - - - | G3,B3,D4 - - - | - - - -',
  whole('F3,Bb3,D4'), 'G3,Bb3,E4 - - - | - - - - | G3,Bb3,D4 - - - | G3,Bb3,E4 - - -', whole('E3,G3,A3,D4'), whole('E3,G3,A3'),
];
const little = ['F3,A3,D4 - - - | F3,Bb3,D4 - - F3,A3,D4 | - - - - | - - - -', ...['E3,A3,E4', 'F3,A3,C4', 'G3,B3,D4', 'F3,Bb3,D4', 'G3,Bb3,E4', 'E3,G3,A3,D4', 'E3,G3,A3'].map(whole)];
const organ = [
  whole('F3,A3,D4'), '.', '. . . . | . . . . | F3,A3,D4 - - - | - - - -', whole('E3,G3,A3,D4'),
  ...big,
  ...little,
  'F3,A3,D4 - - - | - - - - | F3,Bb3,D4 - - - | - - E3,A3,E4 -',
  'E3,A3,E4 - - - | - - - - | - - - - | F3,A3,D4 - G3,Bb3,E4 -',
  'F3,A3,C4 - - - | E3,G3,C4 - - - | F3,Bb3,D4 - - - | - - E3,G3,C4 -',
  'E3,G3,Bb3,C4 - - - | - - - - | G3,B3,D4 - - - | F3,A3,D4 - G3,B3,E4 -',
  'F3,A3,C4 - - - | E3,G3,C4 - - - | F3,A3,C4 - - - | - - G3,Bb3,E4 -',
  'G3,Bb3,E4 - - - | - - - - | F3,A3,D4 - - - | G3,Bb3,E4 - - -',
  'G3,Bb3,D4 - - - | - - - - | F3,A3,D4 - - - | - - - -',
  whole('E3,G3,A3'),
  'F3,Bb3,Db4 - - - | Gb3,Bb3,Db4 - - F3,Bb3,Db4 | - - - - | - - - -', 'F#3,A3,C#4 - - - | F#3,A3,D4 - - F#3,A3,C#4 | - - - - | - - - -', whole('E3,G3,A3,D4'), whole('E3,G3,A3'),
  ...big.slice(0, 7), 'E3,G3,A3 - - - | - - - - | . . . . | . . . .',
];

// offbeat chords for the lowercase variation: three thin pulses at once, short
const off = c => `. . ${c} . | . . ${c} . | . . ${c} . | . . ${c} .`;
const pluck = [
  ...rest(12),
  off('A4,D5,F5'), off('A4,C#5,E5'), off('A4,C5,F5'), off('G4,B4,D5'), off('F4,Bb4,D5'), off('G4,Bb4,E5'), off('G4,A4,D5'), off('G4,A4,C#5'),
  ...rest(20),
];

// --- the bell: its third partial is a minor third, so it only tolls where the chord is minor (or has no third)
const toll = n => `${n} . . . | . . . . | . . . . | . . . .`;
const bell = [
  toll('D4'), '.', '.', '.',
  toll('D4'), '.', '.', '.', toll('D4'), '.', '.', '.',
  ...rest(8),
  toll('D4'), '.', '.', '.', '.', '.', toll('D4'), '.',
  toll('Bb3'), toll('F#3'), toll('A3'), '.',
  toll('D4'), '.', '.', '.', toll('D4'), '.', '.', '.',
];

// --- the bass: the lament, galloping when CAPS LOCK is on, plucked when it is off; in 21-28 it carries the theme
const gal = (r, o) => `${r} ${r} ${o} ${r} | ${r} ${o} ${r} ${r} | ${r} ${r} ${o} ${r} | ${r} ${o} ${r} ${o}`;
const plk = (r, o, f) => `${r} . . ${r} | . . ${o} . | ${r} . . ${r} | . . ${f} .`;
const bass = [
  'D2! - - - | - - - - | . . . . | . . . .', '.', 'D2 . . . | . . . . | D2 . . . | . . . .', 'D2 . D2 . | D2 . D2 . | D2 D2 D2 D2 | A1 A1 C#2 C#2',
  gal('D2', 'D3'), gal('C#2', 'C#3'), gal('C2', 'C3'), 'C2 C2 C3 C2 | C2 C3 C2 C2 | B1 B1 B2 B1 | B1 B2 B1 B2', gal('Bb1', 'Bb2'), gal('Bb1', 'Bb2'), gal('A1', 'A2'), 'A1 A1 A2 A1 | A1 A2 A1 A1 | A1 A1 A2 A1 | A1 C#2 E2 G2',
  plk('D2', 'D3', 'A2'), plk('C#2', 'C#3', 'A2'), plk('C2', 'C3', 'A2'), plk('B1', 'B2', 'D2'), plk('Bb1', 'Bb2', 'F2'), plk('Bb1', 'Bb2', 'G2'), plk('A1', 'A2', 'E2'), 'A1 . . A1 | . . A2 . | A1 . A1 . | A1 C#2 E2 A2',
  'D2 . D2 . | A1 . A2 . | Bb1 . Bb1 Bb2 | Bb1 . A1 .',
  'A1 . A1 A2 | A1 . A2 . | A1 . A1 A2 | D2 . E2 .',
  'F2 . F2 . | C2 . C3 . | D2 . D2 D3 | D2 . C2 .',
  'C2 . C2 C3 | C2 . C3 . | B1 . B1 B2 | F2 . G2 .',
  'A1 . A2 . | E2 . E2 . | F2 . F2 F3 | F2 . E2 .',
  'E2 . E2 E3 | E2 . E3 . | F2 . F2 F3 | E2 . E2 E3',
  gal('D2', 'D3'),
  'C#2 C#2 C#3 C#2 | C#2 C#3 C#2 C#2 | E2 . E2 E3 | A1 . A1 A2',
  'Bb1 - - - | - - - - | - - - - | - - - -', 'F#2 - - - | - - - - | - - - - | - - - -', 'A1 - - - | - - - - | A1 . A1 . | A1 . A1 .', 'A1 A1 A2 A1 | A1 A2 A1 A1 | A1 A1 A2 A1 | A1 A2 C#2 E2',
  gal('D2', 'D3'), gal('C#2', 'C#3'), gal('C2', 'C3'), 'C2 C2 C3 C2 | C2 C3 C2 C2 | B1 B1 B2 B1 | B1 B2 B1 B2', gal('Bb1', 'Bb2'), gal('Bb1', 'Bb2'), gal('A1', 'A2'), 'A1 A1 A2 A1 | A1 A2 A1 A1 | A1 . . . | . . . .',
];

// --- drums and the keyboard. H heavy kick, K kick, S snare, G the big gated snare, h/o hats, C crash, X the hit that
//     opens a section, R a riser, k a key going down, r a rim tick, t1-t4 toms
const stomp = 'H . . K | . . K . | G . . . | . . K .';
const light = 'K . . . | . . . . | . . K . | . . . .';
const drive = 'K . K . | S . K . | K . K . | S . K K';
const storm = 'K . K K | S . K . | K K K . | S . K K';
const kickSnare = [
  'H . . . | . . . . | . . . . | . . . .', '.', 'K . . . | . . . . | K . . . | . . . .', 'K . . . | K . . . | K . S_ . | S_ S S S!',
  stomp, stomp, stomp, 'H . . K | . . K . | G . . . | S . S S', stomp, stomp, stomp, 'H . . K | . . K . | G . . S_ | S_ S S S!',
  light, light, light, light, light, light, 'K . . . | . . K . | . . K . | . . K .', 'K . . . | K . . . | K . S_ . | S_ S S S!',
  drive, drive, drive, 'K . K . | S . K . | K . K . | S S K K', drive, drive, drive, 'K . K . | S . K . | K . S . | S S S S!',
  'H . . . | . . . . | . . H . | . . . .', 'H . . . | . . . . | . . H . | . . . .', 'K . . . | K . . . | K . . . | K . . .', 'K . K . | K . K . | S_ S_ S_ S_ | S S S! S!',
  storm, storm, storm, 'K . K K | S . K . | K K K . | S S K K', storm, storm, storm, 'K . K K | S . K . | . . . . | . . S! .',
];
const hat8 = 'h . h_ . | h . h_ . | h . h_ . | h . o .';
const hat16 = 'h h_ h h_ | h h_ o h_ | h h_ h h_ | h h_ o h_';
const soft16 = 'h_ h_ h_ h_ | h_ h_ h h_ | h_ h_ h_ h_ | h_ h_ h h_';
const hats = [
  '.', '.', soft16, 'h h_ h h_ | h h_ h h_ | h h h h | h h h h',
  hat8, hat8, hat8, hat8, hat8, hat8, hat8, hat8,
  soft16, soft16, soft16, soft16, soft16, soft16, soft16, soft16,
  hat16, hat16, hat16, hat16, hat16, hat16, hat16, hat16,
  '.', '.', hat8, 'h h_ h h_ | h h_ h h_ | h h h h | h h h h',
  hat16, hat16, hat16, hat16, hat16, hat16, hat16, 'h h_ h h_ | h h_ o . | . . . . | . . . .',
];
const typing = 'k k_ k_ k | k_ k_ k k_ | k k_ k_ k | k_ k_ k k_';
const keys = [
  'k . . . | . . . . | k . . . | k . . .', 'k . k . | k . k . | k . k . | k . k .', typing, typing,
  ...rest(8),
  typing, typing, typing, typing, typing, typing, typing, typing,
  ...rest(8),
  '.', '.', 'k . . . | k . . . | k . k . | k . k .', typing,
  ...rest(8),
];
const rims = [
  ...rest(12),
  ...new Array(7).fill('. . . . | r . . . | . . . . | r . . .'), '. . . . | r . . . | . . . . | . . . .',
  ...rest(20),
];
const cymbals = [
  'X . . . | . . . . | . . . . | . . . .', '.', '.', 'R - - - | - - - - | - - - - | - - - -',
  'X . . . | . . . . | . . . . | . . . .', '.', '.', '. . . . | . . . . | . . . . | t1 t2 t3 t4', 'C . . . | . . . . | . . . . | . . . .', '.', '.', '.',
  'C . . . | . . . . | . . . . | . . . .', '.', '.', '.', '.', '.', '.', 'R - - - | - - - - | - - - - | - - - -',
  'X . . . | . . . . | . . . . | . . . .', '.', '.', '.', 'C . . . | . . . . | . . . . | . . . .', '.', '.', '.',
  'X . . . | . . . . | . . . . | . . . .', '.', 'R - - - | - - - - | - - - - | - - - -', '- - - - | - - - - | - - - - | - - - -',
  'X . . . | . . . . | . . . . | . . . .', '.', 'C . . . | . . . . | . . . . | . . . .', '.', 'C . . . | . . . . | . . . . | . . . .', '.', 'C . . . | . . . . | . . . . | . . . .', '. . . . | . . . . | t1 t1 t2 t2 | t3 t4 . .',
];
const crashes = [
  ...rest(4), 'C . . . | . . . . | . . . . | . . . .', ...rest(15),
  'C . . . | . . . . | . . . . | . . . .', ...rest(11),
  'C . . . | . . . . | . . . . | . . . .', ...rest(6), '. . . . | . . . . | . . . . | R - - -',
];

const capsOn = [[1, 1], [4.9, 1], [5, 1], [12.9, 1], [13, 0.5], [20.9, 0.7], [21, 1], [40.9, 1]];
export default {
  id: '10-caps-lord',
  title: 'X - THE CAPS LORD - "THE KEY HELD DOWN"',
  info: 'chiptune, a passacaglia on a lament bass under a key that is never let go: D minor, 152 bpm',
  bpm, bars,
  fx: { delayL: 3, delayR: 3, feedback: 0.34, hall: { t60: 2.3, damp: 5000 } },
  sections: [{ name: 'the key goes down', bar: 1 }, { name: 'CAPS', bar: 5 }, { name: 'lowercase', bar: 13 }, { name: 'CAPS, theme in the bass', bar: 21 }, { name: 'the key is let go', bar: 29 }, { name: 'everything', bar: 33 }],
  drums: { kickHz: 55, toms: [147, 110, 87, 73], lanes: [kickSnare, hats, keys, rims, cymbals, crashes] },
  channels: [
    { id: 'caps', role: 'lead', inst: 'pulse', bars: caps, pw: 0.5, sub: 0.5, detune: 10, width: 0.5, pwm: { rate: 0.6, depth: 0.05 },
      attack: 0.005, decay: 0.14, sustain: 0.82, release: 0.08, gate: 0.96, vibRate: 5.4, vibDepth: 0.14, vibDelay: 0.22, dyn: capsOn,
      hpf: 110, pan: 0.05, delay: 0.2, reverb: 0.26 },
    { id: 'shout', role: 'brass', trim: -2.5, inst: 'strings', bars: shout, unison: 3, detune: 9, width: 0.7, lpf: 3600, keytrack: 1.6, lpQ: 0.9,
      attack: 0.012, decay: 0.2, sustain: 0.8, release: 0.09, gate: 0.96, hpf: 140, sat: 1.6, duck: 0.15, reverb: 0.22 },
    { id: 'small', role: 'second', trim: 1.5, inst: 'pulse', bars: small, pw: 0.125, attack: 0.003, decay: 0.09, sustain: 0.62, release: 0.06, gate: 0.88,
      vibDepth: 0.1, vibDelay: 0.2, accent: [1, 0.84, 0.93, 0.84], human: { t: 0.004, v: 0.05 },
      dyn: [[1, 0.8], [12.9, 0.8], [13, 1.1], [20.9, 1.1], [21, 1], [32.9, 1], [33, 0.78], [40.9, 0.78]], hpf: 240, pan: -0.22, delay: 0.26, reverb: 0.24 },
    { id: 'repeat', role: 'ostinato', inst: 'pulse', bars: repeat, pw: 0.25, attack: 0.002, decay: 0.05, sustain: 0.3, release: 0.03, gate: 0.6,
      accent: [1, 0.55, 0.62, 1, 0.55, 0.62, 1, 0.6, 1, 0.55, 0.62, 1, 0.55, 0.62, 1, 0.6],   // 3 + 3 + 2, twice a bar
      sweep: [[1, 900], [2.9, 1400], [4.9, 6000], [5, 3200], [12.9, 4200], [21, 4200], [28.9, 6000], [31, 700], [32.9, 6500], [33, 5200], [40.9, 6500]], sweepQ: 2.2,
      hpf: 180, pan: 0.3, delay: 0.14, reverb: 0.14 },
    { id: 'organ', role: 'pad', inst: 'fm', bars: organ, ratio: 2, index: 1.25, indexSustain: 1, feedback: 0.35, detune: 6, width: 0.8, spread: 0.6,
      attack: 0.02, decay: 0.3, sustain: 0.9, release: 0.14, gate: 1, dyn: [[1, 0.6], [4.9, 0.9], [5, 1], [12.9, 1], [13, 0.5], [20.9, 0.7], [21, 1], [28.9, 1], [29, 0.6], [32.9, 1], [40.9, 1]],
      hpf: 180, lpfOut: 4200, ensemble: 0.4, duck: 0.28, reverb: 0.4 },
    { id: 'pluck', role: 'stabs', trim: -1, inst: 'pulse', bars: pluck, pw: 0.125, spread: 0.7, attack: 0.002, decay: 0.06, sustain: 0.2, release: 0.05, gate: 0.6, hpf: 300, pan: 0.35, delay: 0.3, reverb: 0.25 },
    { id: 'bell', role: 'toll', inst: 'bell', bell: 'tubular', bars: bell, hpf: 90, pan: -0.1, reverb: 0.6 },
    { id: 'bass', role: 'bass', inst: 'bass', bars: bass, pw: 0.4, attack: 0.003, decay: 0.18, sustain: 0.62, release: 0.04, lpf: 380, lpEnv: 1500, lpDecay: 0.12, lpQ: 4.8, hpf: 34, duck: 0.26 },
  ],
};
