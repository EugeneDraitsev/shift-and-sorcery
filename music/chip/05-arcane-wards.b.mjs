// SHIFT & SORCERY - V - THE ARCANE WARDS - take B - "never both"
// dark synth with a chip's voices, a slow tune over a fast floor: A minor, 124 bpm
//
// "Lowercase stones and UPPERCASE stones. Never both." So the tune is passed between a small voice (a thin, crushed
// pulse, dry) and a big one (a full square with an octave under it, wide): one stops where the other begins.
// The tune is three sighs, each reached by a leap and each a brighter colour than the last: f down to e over A minor
// (the menu's hook: a up to e, f, e), b down to a over F (a Lydian fourth), e down to d over D minor (a ninth); then
// a suspended fourth that resolves. Under it the bass rolls in sixteenths and everything breathes with the kick.
//
// who plays: the two voices, a crushed arpeggio, a pulse-width pad that ducks under the kick, an FM bell, the pulse bass,
//            a four-on-the-floor kit with a gated snare, a keyboard
// form (32 bars, 61.9 s, then it loops):
//    1-4   the wards wake: the pad and the arpeggio open up, the kick arrives
//    5-12  the tune: two sighs small, two sighs BIG
//   13-20  the second strain, BIG: Fmaj7 G6 Em7 Am9 | Dm7, a B-flat Lydian chord a semitone above home, E
//   21-24  the floor drops out: the hook, small, answered by the bell; somebody types
//   25-32  the tune again, all BIG, the small voice answering in the gaps and singing a third above at the top

const bpm = 124, bars = 32;
const rest = n => new Array(n).fill('.');
const twice = s => `${s} | ${s}`;

const big = [
  ...rest(8),
  'F5 - - - | D6 - - - | - - - - | - - C6 D6',
  'E6 - - - | - - D6 - | - - C6 - | A5 - - -',
  'B5 - - - | - - A5 - | - - - - | - - - -',
  "G#5 - - - | - - - - | B5' - - - | E5' - - -",
  // 13-20
  "E6' - - D6 | - - C6 - | - - A5 - | C6 - - -",
  "D6' - - B5 | - - A5 - | - - G5 - | B5 - - -",
  "G5' - - B5 | - - D6 - | - - E6 - | - - D6 B5",
  'C6 - - - | - - B5 - | - - - - | A5 - E5 -',
  "F5' - - A5 | - - C6 - | - - D6 - | - - F6 -",
  'E6 - - - | - - D6 - | - - Bb5 - | - - A5 -',
  'B5 - - - | - - - - | A5 - - - | - - - -',
  'G#5 - - - | - - - - | - - - - | . . . .',
  ...rest(4),
  // 25-32: the whole tune
  'A4 - - - | E5 - - - | - - - - | - - D5 E5',
  'F5 - - - | - - E5 - | - - - - | - - . .',
  'C5 - - - | A5 - - - | - - - - | - - G5 A5',
  'B5 - - - | - - A5 - | - - - - | - - E5 -',
  'F5 - - - | D6 - - - | - - - - | - - C6 D6',
  'E6 - - - | - - D6 - | - - C6 - | A5 - - -',
  'B5 - - - | - - A5 - | - - - - | - - - -',
  "G#5 - - - | - - - - | B5' - - - | E5' - - -",
];

const small = [
  ...rest(4),
  'A4 - - - | E5 - - - | - - - - | - - D5 E5',
  'F5 - - - | - - E5 - | - - - - | - - . .',
  'C5 - - - | A5 - - - | - - - - | - - G5 A5',
  'B5 - - - | - - A5 - | - - - - | - - E5 -',
  ...rest(12),
  // 21-24: the menu's hook on a and on d
  'A4 - E5 - | F5 - - E5 | - - - - | . . . .', '.',
  'D5 - A5 - | B5 - - A5 | - - - - | . . . .', '.',
  // 25-32: answers under and over the big voice, a third above it at the top of the tune
  '. . . . | . . . . | A5 - G5 - | A5 - . .',
  '. . . . | . . . . | A5 - B5 - | A5 - G5 -',
  '. . . . | . . . . | E5 - D5 - | C5 - . .',
  '. . . . | . . . . | E6 - D6 - | C6 - A5 -',
  '. . . . | . . . . | A5 - G5 - | F5 - . .',
  '. . . . | . . F6 - | - - E6 - | C6 - - -',
  '. . . . | . . . . | E6 - D6 - | B5 - D6 -',
  'B5 - - - | - - - - | D6 - - - | . . . .',
];

// --- chords. One voicing serves two chords wherever it can: f a c e is Fmaj7 over f and D minor 9 over d
const Am9 = 'A3,C4,E4,B4', F7 = 'F3,A3,C4,E4', Es = 'E3,A3,B3,D4', E7 = 'E3,G#3,B3,D4', G6 = 'G3,B3,D4,E4', Dm7 = 'F3,A3,C4,D4', Bb = 'F3,A3,D4,E4', Es4 = 'E3,A3,B3,E4', E = 'E3,G#3,B3,E4';
const whole = c => `${c} - - - | - - - - | - - - - | - - - -`;
const halves = (a, b) => `${a} - - - | - - - - | ${b} - - - | - - - -`;
const Dm = 'A3,C4,D4,F4', lean = 'A3,C4,F4 - - - | - - A3,C4,E4,B4 - | - - - - | - - - -';   // under the first sigh the chord sighs too
const pad = [
  whole(Am9), whole(F7), whole(F7), halves(Es, E7),
  whole(Am9), lean, whole(F7), whole(F7), whole(Dm), whole(Dm), whole(Es), whole(E7),
  whole(F7), whole(G6), whole(G6), halves('A3,C4,E4,G4', Am9), whole(Dm7), halves(Bb, 'F3,Bb3,D4'), whole(Es4), whole(E),
  'A3,C4,E4,B4 - - - | A3,C4,F4 - - A3,C4,E4,B4 | - - - - | - - - -', whole(F7), whole(F7), halves(Es, E7),
  whole(Am9), lean, whole(F7), whole(F7), whole(Dm), whole(Dm), whole(Es), whole(E7),
];
const A = {
  Am9: 'A3 E4 B4 C5 | E5 C5 B4 E4', F7: 'F3 C4 E4 A4 | C5 A4 E4 C4', Dm9: 'D4 F4 A4 C5 | E5 C5 A4 F4', Es: 'E4 A4 B4 D5 | E5 D5 B4 A4', E7: 'E4 G#4 B4 D5 | E5 D5 B4 G#4',
  G6: 'G3 D4 E4 B4 | D5 B4 E4 D4', Em7: 'E4 G4 B4 D5 | E5 D5 B4 G4', Dm7: 'D4 F4 A4 C5 | D5 C5 A4 F4', Bb: 'Bb3 F4 A4 D5 | E5 D5 A4 F4',
};
const arp = [
  twice(A.Am9), twice(A.F7), twice(A.Dm9), `${A.Es} | ${A.E7}`,
  twice(A.Am9), twice(A.Am9), twice(A.F7), twice(A.F7), twice(A.Dm9), twice(A.Dm9), twice(A.Es), twice(A.E7),
  twice(A.F7), twice(A.G6), twice(A.Em7), twice(A.Am9), twice(A.Dm7), twice(A.Bb), twice(A.Es), twice(A.E7),
  twice(A.Am9), twice(A.F7), twice(A.Dm9), `${A.Es} | ${A.E7}`,
  twice(A.Am9), twice(A.Am9), twice(A.F7), twice(A.F7), twice(A.Dm9), twice(A.Dm9), twice(A.Es), twice(A.E7),
];

// the bell: the top of each chord as it arrives; in the break it answers the small voice's hook an octave up
const ring = n => `${n} . . . | . . . . | . . . . | . . . .`;
const bell = [
  ring('B5'), ring('E6'), ring('E6'), ring('D6'),
  ...rest(4), ring('E6'), '.', ring('D6'), '.',
  'E6 . . . | . . . . | C6 . . . | . . . .', 'D6 . . . | . . . . | B5 . . . | . . . .', ring('E6'), ring('B6'), ring('F6'), ring('E6'), ring('E6'), ring('G#6'),
  '.', 'A5 . E6 . | F6 . . E6 | . . . . | . . . .', '.', 'E5 . B5 . | C6 . . B5 | . . . . | . . . .',
  ring('E6'), '.', ring('A6'), '.', ring('D6'), '.', ring('E6'), '.',
];

// --- the bass rolls in sixteenths; while the small voice has the tune it leaves gaps
const roll = (r, o) => `${r} ${r} ${o} ${r} | ${r} ${r} ${o} ${r} | ${r} ${r} ${o} ${r} | ${r} ${r} ${o} ${r}`;
const gaps = (r, o) => `${r} . ${r} ${r} | . ${r} ${r} . | ${r} . ${r} ${r} | . ${r} ${o} .`;
const long = r => `${r} - - - | - - - - | - - - - | - - - -`;
const bass = [
  long('A1'), long('F2'), roll('D2', 'D3'), 'E2 E2 E3 E2 | E2 E2 E3 E2 | E2 E2 E3 E2 | E2 G#2 B2 E3',
  gaps('A1', 'A2'), gaps('A1', 'A2'), gaps('F2', 'F3'), gaps('F2', 'F3'), roll('D2', 'D3'), roll('D2', 'D3'), roll('E2', 'E3'), 'E2 E2 E3 E2 | E2 E2 E3 E2 | E2 E2 E3 E2 | E2 G#2 B2 E3',
  roll('F2', 'F3'), roll('G2', 'G3'), roll('E2', 'E3'), roll('A1', 'A2'), roll('D2', 'D3'), roll('Bb1', 'Bb2'), roll('E2', 'E3'), 'E2 E2 E3 E2 | E2 E2 E3 E2 | E2 E2 E3 E2 | E2 . . .',
  long('A1'), long('F2'), long('D2'), 'E2 - - - | - - - - | E2 . E2 . | E2 E2 E2 E2',
  roll('A1', 'A2'), roll('A1', 'A2'), roll('F2', 'F3'), roll('F2', 'F3'), roll('D2', 'D3'), roll('D2', 'D3'), roll('E2', 'E3'), 'E2 E2 E3 E2 | E2 E2 E3 E2 | E2 G#2 B2 E3 | D3 B2 G#2 E2',
];

// --- drums. K kick, G the big gated snare, S snare, h/o hats, C crash, X the hit that opens a section, R a riser,
//     k a key going down, r a rim tick, t1-t4 toms
const four = 'K . . . | K . . . | K . . . | K . . .';
const kick = [
  '.', '.', four, four,
  ...new Array(8).fill(four),
  ...new Array(7).fill(four), 'K . . . | K . . . | K . . . | K . K K',
  '.', '.', four, four,
  ...new Array(7).fill(four), 'K . . . | K . . . | K . . . | K . . .',
];
const gated = '. . . . | G . . . | . . . . | G . . .';
const tick = '. . . . | r . . . | . . . . | r . . .';
const snare = [
  '.', '.', '.', '. . . . | . . . . | . . S_ . | S_ S S S!',
  '.', '.', '.', '. . . . | . . . . | . . . . | S_ . S S', gated, gated, gated, '. . . . | G . . . | . . . . | G . S S',
  gated, gated, gated, '. . . . | G . . . | . . . G | . G . .', gated, gated, gated, '. . . . | G . . . | . . S . | S S S S!',
  '.', '.', '.', '. . . . | . . . . | S_ S_ S_ S_ | S S S! S!',
  gated, gated, gated, gated, gated, gated, gated, '. . . . | G . . . | t1 t1 t2 t2 | t3 t4 G .',
];
const rims = [...rest(4), tick, tick, tick, '. . . . | r . . . | . . . . | . . . .', ...rest(12), '.', '.', tick, tick, ...rest(8)];
const soft = 'h_ h_ h h_ | h_ h_ h h_ | h_ h_ h h_ | h_ h_ h h_';
const open = 'h h_ o h_ | h h_ o h_ | h h_ o h_ | h h_ o h_';
const hats = [
  '.', 'h_ . h_ . | h_ . h_ . | h_ . h_ . | h_ . h_ .', soft, 'h h_ h h_ | h h_ h h_ | h h h h | h h h h',
  soft, soft, soft, soft, open, open, open, open,
  open, open, open, open, open, open, open, 'h h_ o h_ | h h_ o h_ | h h h h | h h h h',
  soft, soft, soft, 'h h_ h h_ | h h_ h h_ | h h h h | h h h h',
  open, open, open, open, open, open, open, 'h h_ o h_ | h h_ o h_ | . . . . | . . . .',
];
const typing = 'k_ k_ k k_ | k_ . k k_ | k_ k_ k . | k k_ k_ k_';
const keys = ['k . . k | . . k . | . k . . | k . k .', typing, ...rest(18), typing, typing, typing, 'k k_ k k_ | k k_ k . | . . . . | . . . .', ...rest(8)];
const cymbals = [
  'X . . . | . . . . | . . . . | . . . .', '.', '.', 'R - - - | - - - - | - - - - | - - - -',
  'C . . . | . . . . | . . . . | . . . .', '.', '.', '. . . . | . . . . | R - - - | - - - -', 'X . . . | . . . . | . . . . | . . . .', '.', '.', '. . . . | . . . . | R - - - | - - - -',
  'X . . . | . . . . | . . . . | . . . .', '.', '.', '.', 'C . . . | . . . . | . . . . | . . . .', '.', '.', '.',
  'X . . . | . . . . | . . . . | . . . .', '.', 'R - - - | - - - - | - - - - | - - - -', '- - - - | - - - - | - - - - | - - - -',
  'X . . . | . . . . | . . . . | . . . .', '.', '.', '.', 'C . . . | . . . . | . . . . | . . . .', '.', '.', '. . . . | . . . . | . . . . | R - - -',
];
const crashes = [...rest(8), 'C . . . | . . . . | . . . . | . . . .', ...rest(3), 'C . . . | . . . . | . . . . | . . . .', ...rest(11), 'C . . . | . . . . | . . . . | . . . .', ...rest(7)];

export default {
  id: '05-arcane-wards.b',
  title: 'V - THE ARCANE WARDS - take B - "never both"',
  info: 'dark synth with a chip\'s voices, a slow tune passed between a small voice and a big one: A minor, 124 bpm',
  bpm, bars, duckRelease: 0.16,
  fx: { delayL: 3, delayR: 3, feedback: 0.4, hall: { t60: 2.6, damp: 5200 } },
  sections: [{ name: 'the wards wake', bar: 1 }, { name: 'the tune: small, then BIG', bar: 5 }, { name: 'second strain', bar: 13 }, { name: 'the floor drops out', bar: 21 }, { name: 'the tune, all BIG', bar: 25 }],
  drums: { kickHz: 55, toms: [165, 131, 110, 82], lanes: [kick, snare, rims, hats, keys, cymbals, crashes] },
  channels: [
    { id: 'big', role: 'lead', inst: 'pulse', bars: big, pw: 0.5, sub: 0.4, detune: 11, width: 0.6, pwm: { rate: 0.55, depth: 0.06 }, legato: true, glide: 0.06,
      attack: 0.008, decay: 0.2, sustain: 0.85, release: 0.12, gate: 0.97, vibRate: 5.3, vibDepth: 0.16, vibDelay: 0.26, vibRamp: 0.3,
      hpf: 120, pan: 0.05, delay: 0.28, reverb: 0.3 },
    { id: 'small', role: 'second', trim: 2, inst: 'pulse', bars: small, pw: 0.125, crush: 14, attack: 0.004, decay: 0.12, sustain: 0.7, release: 0.07, gate: 0.94,
      vibDepth: 0.1, vibDelay: 0.24, human: { t: 0.004, v: 0.04 }, hpf: 220, pan: -0.25, delay: 0.3, reverb: 0.14 },
    { id: 'arp', role: 'arp', trim: 2.5, inst: 'pulse', bars: arp, pw: 0.25, crush: 10, attack: 0.002, decay: 0.07, sustain: 0.22, release: 0.04, gate: 0.75,
      accent: [1, 0.7, 0.85, 0.7], hpf: 260, pan: 0.4, delay: 0.36, reverb: 0.2, duck: 0.3,
      sweep: [[1, 420], [4.9, 5200], [5, 2600], [8.9, 2600], [9, 5200], [20.9, 6000], [21, 1500], [24.9, 6500], [25, 6000], [32.9, 6000]], sweepQ: 1.8,
      dyn: [[1, 0.8], [4.9, 1], [5, 0.75], [8.9, 0.75], [9, 0.9], [20.9, 0.9], [21, 1.15], [24.9, 1.15], [25, 0.9], [32.9, 0.9]] },
    { id: 'pad', role: 'pad', trim: 1, inst: 'pulse', bars: pad, pw: 0.5, pwm: { rate: 0.37, depth: 0.26 }, spread: 0.9, attack: 0.12, decay: 0.3, sustain: 0.88, release: 0.35, gate: 1,
      ensemble: 0.8, hpf: 190, duck: 0.6, reverb: 0.45,
      sweep: [[1, 380], [4.9, 2600], [5, 1700], [8.9, 1900], [9, 3400], [12.9, 3800], [13, 4400], [20.9, 4800], [21, 1100], [24.9, 3200], [25, 4400], [32.9, 4800]], sweepQ: 1.5,
      dyn: [[1, 0.7], [4.9, 0.9], [5, 0.7], [8.9, 0.75], [9, 1], [20.9, 1], [21, 0.6], [24.9, 0.9], [25, 1], [32.9, 1]] },
    { id: 'bell', role: 'bell', inst: 'fm', bars: bell, ratio: 3.5, index: 2.6, indexDecay: 0.25, indexSustain: 0.08, detune: 5, attack: 0.002, decay: 1.1, sustain: 0, release: 0.6, gate: 1,
      hpf: 500, pan: -0.3, delay: 0.4, reverb: 0.55 },
    { id: 'bass', role: 'bass', inst: 'bass', bars: bass, pw: 0.4, attack: 0.003, decay: 0.16, sustain: 0.55, release: 0.04, lpf: 340, lpEnv: 1500, lpDecay: 0.1, lpQ: 5, drive: 1.6, hpf: 34, duck: 0.5,
      accent: [1, 0.8, 0.95, 0.8] },
  ],
};
