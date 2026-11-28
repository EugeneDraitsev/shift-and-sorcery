// SHIFT & SORCERY - X - THE CAPS LORD - take B - "A THOUSAND YEARS"
// dark synth with a chip's voices, slow and enormous, then small and fast, then enormous again: D minor, 140 bpm
//
// The lich toggles CAPS LOCK, so the music has two states and switches between them the way the fight does.
// CAPS: half time, a full square with saws under it, a gated snare. The theme is the menu's hook (d up to a, b-flat, a)
// said three times on three minor chords a major third apart: D minor, B-flat minor, F-sharp minor. No key holds those
// three chords, which is why they sound undead; each statement ends a semitone below where the next begins.
// lowercase: the same three chords twice as fast, a thin crushed voice running, rim ticks, somebody typing.
// The second strain is the tragic one: the subdominant, the Neapolitan E-flat, a diminished chord, home, and the
// tune climbing to its top note over the diminished chord.
//
// who plays: `caps` and `shout` on the theme, `small`, a crushed arpeggio, an FM organ, a bell with a minor third in it,
//            the pulse bass rolling in sixteenths, a half-time kit, a keyboard
// form (36 bars, 61.7 s, then it loops):
//    1-4   the tower: a bell, a drone, the theme low and far away
//    5-12  CAPS: the theme (Dm, B-flat minor, F-sharp minor, A)
//   13-16  lowercase: the same chords a bar each
//   17-24  CAPS: the second strain (Gm, E-flat, C-sharp diminished, Dm, B-flat, A)
//   25-28  lowercase again, typing
//   29-36  CAPS: the theme with everything, cut off on the dominant; the loop's first bell is its answer

const bpm = 140, bars = 36;
const rest = n => new Array(n).fill('.');
const twice = s => `${s} | ${s}`;

const theme = [
  'D5 - - - | - - - - | A5 - - - | - - - -', 'Bb5 - - - | - - A5 - | - - - - | - - - -',
  'Bb4 - - - | - - - - | F5 - - - | - - - -', 'Gb5 - - - | - - F5 - | - - - - | - - - -',
  'F#5 - - - | - - - - | C#6 - - - | - - - -', 'D6 - - - | - - C#6 - | - - - - | - - - -',
];
const caps = [
  '.', '.', 'D4 - - - | - - - - | A4 - - - | - - - -', 'Bb4 - - - | - - A4 - | - - - - | C#5 - E5 -',
  ...theme, 'E6 - - - | - - - - | - - - - | C#6 - - -', 'A5 - - - | - - - - | G5 - - - | E5 - - -',
  ...rest(4),
  // 17-24: the second strain
  'D6 - - - | - - - - | Bb5 - - - | - - G5 -',
  'A5 - - - | - - G5 - | - - - - | - - Bb5 C6',
  'Eb6 - - - | - - - - | Bb5 - - - | - - G5 -',
  'F6 - - - | - - Eb6 - | - - - - | - - D6 E6',
  'G6 - - - | - - - - | E6 - - - | - - C#6 -',
  'D6 - - - | - - - - | F6 - - - | - - E6 D6',
  'D6 - - - | - - C6 - | Bb5 - - - | - - A5 -',
  'A5 - - - | - - - - | C#6 - - - | E6 - - -',
  ...rest(4),
  ...theme, 'E6 - - - | - - - - | - - - - | C#6 - - -', 'A5 - - - | - - - - | . . . . | . . . .',
];
const down = bar => bar.replace(/([A-G][#b]?)(\d)/g, (m, p, o) => p + (+o - 1));
const shout = caps.map((bar, i) => (i >= 4 && (i < 12 || (i >= 16 && i < 24) || i >= 28) ? down(bar) : '.'));

const small = [
  ...rest(12),
  // 13-16: the hook at the menu's speed on each of the three chords, then the dominant
  'D5 - A5 - | Bb5 - - A5 | F5 E5 D5 E5 | F5 A5 D6 -',
  'Bb4 - F5 - | Gb5 - - F5 | Db5 C5 Bb4 C5 | Db5 F5 Bb5 -',
  'F#5 - C#6 - | D6 - - C#6 | A5 G#5 F#5 G#5 | A5 C#6 F#6 -',
  'E5 - A5 - | C#6 - - A5 | G5 E5 C#5 E5 | G5 A5 C#6 E6',
  ...rest(8),
  // 25-28: typing the chords, the sigh on the third beat
  'D6 A5 F5 A5 | D6 A5 F5 A5 | Bb5 A5 F5 A5 | D6 A5 F5 D5',
  'Bb5 F5 Db5 F5 | Bb5 F5 Db5 F5 | Gb5 F5 Db5 F5 | Bb5 F5 Db5 Bb4',
  'C#6 A5 F#5 A5 | C#6 A5 F#5 A5 | D6 A5 F#5 A5 | C#6 A5 F#5 C#5',
  'C#6 A5 E5 A5 | C#6 A5 E5 A5 | G5 E5 C#5 E5 | A5 C#6 E6 -',
  // 29-36: the same typing around the theme, never on the theme's own note
  'F5 A5 D6 A5 | F5 A5 D6 A5 | F5 D6 F6 D6 | F5 D6 F6 D6',
  'D6 F6 D6 F6 | D6 F6 D6 F5 | D6 F5 D6 F5 | D6 F5 D5 F5',
  'Db5 F5 Bb5 F5 | Db5 F5 Bb5 F5 | Db5 Bb5 Db6 Bb5 | Db5 Bb5 Db6 Bb5',
  'Bb5 Db6 Bb5 Db6 | Bb5 Db6 Bb5 Db5 | Bb5 Db5 Bb5 Db5 | Bb5 Db5 Bb4 Db5',
  'A5 C#6 A5 C#6 | A5 C#6 A5 C#6 | A5 F#5 A5 F#6 | A5 F#5 A5 F#6',
  'F#5 A5 F#5 A5 | F#5 A5 F#5 A5 | F#5 A5 F#6 A5 | F#5 A5 F#5 A5',
  'A5 C#6 A5 C#6 | A5 C#6 A5 C#6 | A5 C#6 A5 C#6 | A5 E5 A5 E5',
  'E5 G5 C#6 G5 | E5 G5 C#6 G5 | . . . . | . . . .',
];

// --- the organ. Each chord keeps what it can from the one before: f stays from D minor to B-flat minor,
//     d-flat becomes c-sharp into F-sharp minor, a and c-sharp stay into A. Under each sigh the chord sighs too
const whole = c => `${c} - - - | - - - - | - - - - | - - - -`;
const sigh = (n, c) => `${n} - - - | - - ${c} - | - - - - | - - - -`;
const quickSigh = (n, c) => `${c} - - - | ${n} - - ${c} | - - - - | - - - -`;
const Dm = 'F3,A3,D4', Bbm = 'F3,Bb3,Db4', Fsm = 'F#3,A3,C#4', Am = 'E3,A3,C#4', A7 = 'E3,G3,A3,C#4';
const cycle = [whole(Dm), sigh('F3,Bb3,D4', Dm), whole(Bbm), sigh('Gb3,Bb3,Db4', Bbm), whole(Fsm), sigh('F#3,A3,D4', Fsm), whole(Am), whole(A7)];
const organ = [
  whole(Dm), whole(Dm), whole(Dm), `F3,Bb3,D4 - - - | - - ${Dm} - | ${A7} - - - | - - - -`,
  ...cycle,
  quickSigh('F3,Bb3,D4', Dm), quickSigh('Gb3,Bb3,Db4', Bbm), quickSigh('F#3,A3,D4', Fsm), whole(A7),
  whole('G3,Bb3,D4'), sigh('G3,A3,D4', 'G3,Bb3,D4'), whole('G3,Bb3,Eb4'), whole('G3,Bb3,Eb4'), whole('G3,Bb3,E4'), whole(Dm), whole('F3,Bb3,D4'), whole(Am),
  whole(Dm), whole(Bbm), whole(Fsm), whole(A7),
  ...cycle.slice(0, 7), `${A7} - - - | - - - - | . . . . | . . . .`,
];

const P = {
  Dm: 'D4 F4 A4 D5 | F5 D5 A4 F4', Bbm: 'Db4 F4 Bb4 Db5 | F5 Db5 Bb4 F4', Fsm: 'C#4 F#4 A4 C#5 | F#5 C#5 A4 F#4', A: 'C#4 E4 A4 C#5 | E5 C#5 A4 E4', A7: 'C#4 E4 G4 A4 | C#5 A4 G4 E4',
  Gm: 'D4 G4 Bb4 D5 | G5 D5 Bb4 G4', Eb: 'Eb4 G4 Bb4 Eb5 | G5 Eb5 Bb4 G4', dim: 'C#4 E4 G4 Bb4 | C#5 Bb4 G4 E4', Bb: 'D4 F4 Bb4 D5 | F5 D5 Bb4 F4',
};
const arp = [
  '.', twice(P.Dm), twice(P.Dm), `${P.Dm} | ${P.A7}`,
  twice(P.Dm), twice(P.Dm), twice(P.Bbm), twice(P.Bbm), twice(P.Fsm), twice(P.Fsm), twice(P.A), twice(P.A7),
  ...rest(4),
  twice(P.Gm), twice(P.Gm), twice(P.Eb), twice(P.Eb), twice(P.dim), twice(P.Dm), twice(P.Bb), twice(P.A),
  ...rest(4),
  twice(P.Dm), twice(P.Dm), twice(P.Bbm), twice(P.Bbm), twice(P.Fsm), twice(P.Fsm), twice(P.A), `${P.A7} | . . . . | . . . .`,
];

const toll = n => `${n} . . . | . . . . | . . . . | . . . .`;
const bell = [
  toll('D4'), '.', toll('D4'), '.',
  toll('D4'), '.', toll('Bb3'), '.', toll('F#3'), '.', '.', '.',
  ...rest(4),
  toll('G3'), '.', '.', '.', '.', toll('D4'), '.', '.',
  ...rest(4),
  toll('D4'), '.', toll('Bb3'), '.', toll('F#3'), '.', '.', '.',
];

const roll = (r, o) => `${r} ${r} ${o} ${r} | ${r} ${r} ${o} ${r} | ${r} ${r} ${o} ${r} | ${r} ${r} ${o} ${r}`;
const hop = (r, o) => `${r} . ${o} . | ${r} . ${o} . | ${r} . ${o} . | ${r} . ${o} ${r}`;
const bass = [
  'D2! - - - | - - - - | - - - - | - - - -', 'D2 - - - | - - - - | - - - - | - - - -', roll('D2', 'D3'), 'D2 D2 D3 D2 | D2 D2 D3 D2 | A1 A1 A2 A1 | A1 C#2 E2 A2',
  roll('D2', 'D3'), roll('D2', 'D3'), roll('Bb1', 'Bb2'), roll('Bb1', 'Bb2'), roll('F#2', 'F#3'), roll('F#2', 'F#3'), roll('A1', 'A2'), 'A1 A1 A2 A1 | A1 A1 A2 A1 | A1 A1 A2 A1 | A1 C#2 E2 A2',
  hop('D2', 'D3'), hop('Bb1', 'Bb2'), hop('F#2', 'F#3'), 'A1 . A2 . | A1 . A2 . | A1 . A2 . | A1 Bb1 B1 C#2',
  roll('G1', 'G2'), roll('G1', 'G2'), roll('Eb2', 'Eb3'), roll('Eb2', 'Eb3'), roll('C#2', 'C#3'), roll('D2', 'D3'), roll('Bb1', 'Bb2'), 'A1 A1 A2 A1 | A1 A1 A2 A1 | A1 A1 A2 A1 | A1 C#2 E2 A2',
  hop('D2', 'D3'), hop('Bb1', 'Bb2'), hop('F#2', 'F#3'), 'A1 . A2 . | A1 . A2 . | A1 A1 A2 A1 | A1 C#2 E2 A2',
  roll('D2', 'D3'), roll('D2', 'D3'), roll('Bb1', 'Bb2'), roll('Bb1', 'Bb2'), roll('F#2', 'F#3'), roll('F#2', 'F#3'), roll('A1', 'A2'), 'A1 A1 A2 A1 | A1 A1 A2 A1 | . . . . | . . . .',
];

// --- drums. H heavy kick, K kick, G the big gated snare, S snare, h/o hats, C crash, X the hit that opens a section,
//     R a riser, k a key going down, r a rim tick, t1-t4 toms
const slow = 'H . . . | . . K . | G . . . | . K . .';
const slow2 = 'H . . K | . . K . | G . . . | . K . K';
const quick = 'K . . . | r . K . | K . . . | r . K .';
const kit = [
  'H . . . | . . . . | . . . . | . . . .', '.', 'K . . . | . . . . | K . . . | . . . .', 'K . . . | K . . . | K . S_ . | S_ S S S!',
  slow, slow, slow, slow, slow, slow, slow, 'H . . . | . . K . | G . . . | S S S! S!',
  quick, quick, quick, 'K . . . | r . K . | K . S_ . | S_ S S S!',
  slow2, slow2, slow2, slow2, slow2, slow2, slow2, 'H . . K | . . K . | G . . S_ | S_ S S! S!',
  quick, quick, quick, 'K . . . | r . K . | S_ S_ S_ S_ | S S S! S!',
  slow2, slow2, slow2, slow2, slow2, slow2, slow2, 'H . . K | . . K . | . . . . | . . S! .',
];
const hat8 = 'h . h_ . | h . h_ . | h . h_ . | h . o .';
const hat16 = 'h h_ h h_ | h h_ h h_ | h h_ h h_ | h h_ o h_';
const hats = [
  '.', '.', 'h_ . h_ . | h_ . h_ . | h_ . h_ . | h_ . h_ .', 'h h_ h h_ | h h_ h h_ | h h h h | h h h h',
  ...new Array(8).fill(hat8), ...new Array(4).fill(hat16), ...new Array(8).fill(hat8), ...new Array(4).fill(hat16),
  ...new Array(7).fill(hat8), 'h . h_ . | h . h_ . | . . . . | . . . .',
];
const typing = 'k k_ k_ k | k_ k_ k k_ | k k_ k_ k | k_ k_ k k_';
const keys = ['k . . . | . . k . | . . . k | . k . .', 'k . k k | . . k . | k . . k | . k k .', ...rest(10), typing, typing, typing, typing, ...rest(8), typing, typing, typing, typing, ...rest(8)];
// the toggle: a riser into every change of state, and a hit on it
const hitX = 'X . . . | . . . . | . . . . | . . . .', into = '. . . . | . . . . | R - - - | - - - -';
const cymbals = [
  hitX, '.', '.', 'R - - - | - - - - | - - - - | - - - -',
  hitX, '.', '.', '.', 'C . . . | . . . . | . . . . | . . . .', '.', '.', into,
  'C . . . | . . . . | . . . . | . . . .', '.', '.', into,
  hitX, '.', '.', '.', 'C . . . | . . . . | . . . . | . . . .', '.', '.', into,
  'C . . . | . . . . | . . . . | . . . .', '.', '.', 'R - - - | - - - - | - - - - | - - - -',
  hitX, '.', 'C . . . | . . . . | . . . . | . . . .', '.', 'C . . . | . . . . | . . . . | . . . .', '.', 'C . . . | . . . . | . . . . | . . . .', '. . . . | . . . . | t1 t1 t2 t2 | t3 t4 R -',
];

const on = [[1, 0.6], [4.9, 0.8], [5, 1], [12.9, 1], [13, 0.5], [16.9, 0.5], [17, 1], [24.9, 1], [25, 0.5], [28.9, 0.5], [29, 1], [36.9, 1]];
export default {
  id: '10-caps-lord.b',
  title: 'X - THE CAPS LORD - take B - "A THOUSAND YEARS"',
  info: 'dark synth with a chip\'s voices, half time and enormous, switching to small and fast: D minor, 140 bpm',
  bpm, bars, duckRelease: 0.15,
  fx: { delayL: 3, delayR: 3, feedback: 0.38, hall: { t60: 2.8, damp: 4800 } },
  sections: [{ name: 'the tower', bar: 1 }, { name: 'CAPS', bar: 5 }, { name: 'lowercase', bar: 13 }, { name: 'CAPS, second strain', bar: 17 }, { name: 'lowercase', bar: 25 }, { name: 'CAPS, everything', bar: 29 }],
  drums: { kickHz: 55, toms: [147, 110, 87, 73], lanes: [kit, hats, keys, cymbals] },
  channels: [
    { id: 'caps', role: 'lead', inst: 'pulse', bars: caps, pw: 0.5, sub: 0.5, detune: 12, width: 0.6, pwm: { rate: 0.5, depth: 0.06 }, legato: true, glide: 0.07,
      attack: 0.01, decay: 0.25, sustain: 0.86, release: 0.14, gate: 0.97, vibRate: 5.2, vibDepth: 0.17, vibDelay: 0.3, vibRamp: 0.35,
      dyn: [[1, 0.5], [4.9, 0.6], [5, 1], [36.9, 1]], hpf: 110, pan: 0.04, delay: 0.26, reverb: 0.32 },
    { id: 'shout', role: 'brass', trim: -2, inst: 'strings', bars: shout, unison: 3, detune: 10, width: 0.8, lpf: 3400, keytrack: 1.6, lpQ: 0.9,
      attack: 0.02, decay: 0.25, sustain: 0.82, release: 0.12, gate: 0.97, hpf: 140, sat: 1.8, duck: 0.3, reverb: 0.25 },
    { id: 'small', role: 'second', trim: 2, inst: 'pulse', bars: small, pw: 0.125, crush: 14, attack: 0.003, decay: 0.09, sustain: 0.6, release: 0.05, gate: 0.86,
      vibDepth: 0.08, vibDelay: 0.2, accent: [1, 0.82, 0.92, 0.82], human: { t: 0.004, v: 0.05 },
      dyn: [[1, 1.1], [28.9, 1.1], [29, 0.7], [36.9, 0.7]], hpf: 240, pan: -0.24, delay: 0.3, reverb: 0.2 },
    { id: 'arp', role: 'arp', trim: 2, inst: 'pulse', bars: arp, pw: 0.25, crush: 10, attack: 0.002, decay: 0.07, sustain: 0.22, release: 0.04, gate: 0.75,
      accent: [1, 0.7, 0.85, 0.7], hpf: 260, pan: 0.4, delay: 0.34, reverb: 0.2, duck: 0.3,
      sweep: [[1, 380], [4.9, 4200], [5, 3000], [12.9, 5000], [17, 3000], [24.9, 5600], [29, 4000], [36.9, 6500]], sweepQ: 1.9 },
    { id: 'organ', role: 'pad', trim: 1, inst: 'fm', bars: organ, ratio: 2, index: 1.3, indexSustain: 1, feedback: 0.4, detune: 7, width: 0.85, spread: 0.7,
      attack: 0.03, decay: 0.3, sustain: 0.9, release: 0.2, gate: 1, dyn: on, hpf: 170, lpfOut: 4000, ensemble: 0.5, duck: 0.55, reverb: 0.45 },
    { id: 'bell', role: 'toll', inst: 'bell', bell: 'tubular', bars: bell, hpf: 90, pan: -0.1, reverb: 0.65 },
    { id: 'bass', role: 'bass', inst: 'bass', bars: bass, pw: 0.4, attack: 0.003, decay: 0.15, sustain: 0.55, release: 0.04, lpf: 340, lpEnv: 1600, lpDecay: 0.1, lpQ: 5.2, drive: 1.8, hpf: 34, duck: 0.5,
      accent: [1, 0.8, 0.95, 0.8] },
  ],
};
