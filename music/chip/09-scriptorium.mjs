// SHIFT & SORCERY - IX - THE HAUNTED SCRIPTORIUM - "marginalia"
// chiptune, a fugue in three voices: F minor (f g a-flat b-flat c d-flat e-flat, e natural at the cadences), 132 bpm
//
// A scriptorium is where the learned style lives, so chapter IX is a fugue; and it is haunted, so the subject is the
// oldest spooky one there is: the menu's hook (f up to c, d-flat, c) and then a slither down by semitones, c b b-flat a
// a-flat g. The quill writes it alone, one scratch of the nib per note. A second hand answers it in the margin, high
// and thin, while the quill writes a countersubject under it. Then the bass takes the subject and the kit comes in.
// The same voices and the same manner as chapter V: nothing but pulse waves, a pulse bass and noise.
//
// who plays: `quill` (a pulse), `wraith` (a thinner pulse, high, with more echo), `bold` (a full square with an octave
//            under it, for the subject written large), buzzing chords, a pulse-width pad, the pulse bass, the kit, a quill
// form (36 bars, 65.5 s, then it loops):
//    1-8   exposition: the subject alone; the answer a fifth up over the countersubject; the subject in the bass; a link
//    9-16  the subject in A-flat major; its second bar handed up through D-flat and B-flat minor; the subject in the
//          bass in B-flat minor; a stop on the dominant
//   17-24  the subject twice as slow, written large: where it slithers, the whole band slides down in major chords
//          (G, G-flat, F, E) with the tune as their thirds; again from B-flat minor; the Neapolitan
//   25-30  stretto over a held c: the hook on f, a-flat, b-flat, c, the second hand half a bar behind; then both
//          hands slither down together, a minor third apart
//   31-36  the subject in every octave at once, a third above it in the margin; D-flat, the Neapolitan, the dominant, a stop

const bpm = 132, bars = 36;
const rest = n => new Array(n).fill('.');

const S1 = 'F5 - C6 - | Db6 - - C6 | B5 - Bb5 - | A5 - Ab5 -';
const S2 = 'G5 Ab5 Bb5 G5 | E5 - C6 - | Ab5 G5 F5 G5 | Ab5 - F5 -';

const quill = [
  S1, S2,
  // 3-4: the countersubject, under the answer
  'Eb5 D5 C5 Eb5 | F5 Eb5 D5 B4 | C5 - D5 - | G5 - - -',
  'B4 - - - | D5 - F5 - | Eb5 - - C5 | G4 - C5 -',
  // 5-6: a third line while the bass has the subject
  'C5 - - - | F5 - - G5 | D5 - - - | Eb5 - - -',
  'Bb4 - - - | C5 - E5 - | C5 - - - | Ab5 - - -',
  // 7-8: the slither handed between the hands, on the way to A-flat
  'C6 - B5 - | Bb5 - A5 - | Ab5 - - - | - - - -',
  'Bb5 - A5 - | Ab5 - G5 - | - - - - | - - - -',
  // 9-10: the subject in A-flat major
  'Ab5 - Eb6 - | F6 - - Eb6 | D6 - Db6 - | C6 - B5 -',
  'Bb5 C6 Db6 Bb5 | G5 - Eb6 - | C6 Bb5 Ab5 Bb5 | C6 - Ab5 -',
  // 11-12: the subject's second bar in D-flat; then a held seventh under the second hand
  'Eb5 F5 Gb5 Eb5 | C5 - Ab5 - | F5 Eb5 Db5 Eb5 | F5 - Db5 -',
  'Eb5 - - - | - - - - | Db5 - - - | - - - -',
  // 13-14: the third line again, a fourth higher
  'F5 - - - | Bb5 - - C6 | G5 - - - | Ab5 - - -',
  'Eb5 - - - | F5 - A5 - | F5 - - - | Db6 - - -',
  // 15-16: up the B-flat minor chord by the subject's turn, and a diminished chord thrown down
  'Db5 Eb5 F5 Db5 | F5 G5 Ab5 F5 | Bb5 C6 Db6 Bb5 | Db6 - Bb5 -',
  'E5 G5 Bb5 Db6 | E6 Db6 Bb5 G5 | E5 . . . | . . . .',
  ...rest(8),
  // 25-30: the hook, then thirds under the second hand's hook; the slither downwards; a run
  'F5 - C6 - | Db6 - - C6 | Ab5 - - - | Bb5 - - Ab5',
  'Ab5 - Eb6 - | F6 - - Eb6 | C6 - - - | Db6 - - C6',
  'Bb5 - F6 - | Gb6 - - F6 | Db6 - - - | Eb6 - - Db6',
  'C6 - G6 - | Ab6 - - G6 | E6 - - - | F6 - - E6',
  'G6 - Gb6 - | F6 - E6 - | Eb6 - D6 - | Db6 - C6 -',
  'C6 Bb5 Ab5 G5 | F5 E5 Db5 C5 | E5 G5 Bb5 Db6 | E6 . . .',
  // 31-36
  S1, S2,
  'F5 - - - | Ab5 - - - | Db6 - - - | Bb5 - - -',
  'Gb5 Bb5 Db6 Gb6 | Db6 Bb5 Gb5 Bb5 | Db6 Bb5 Gb5 Db5 | Gb5 Bb5 Db6 Gb6',
  'F5 - - - | - - - - | E5 - - - | G5 - - -',
  'C6 - . . | . . . . | . . . . | . . . .',
];

const wraith = [
  '.', '.',
  // 3-4: the answer, a fifth up
  'C6 - G6 - | Ab6 - - G6 | F#6 - F6 - | E6 - Eb6 -',
  'D6 Eb6 F6 D6 | B5 - G6 - | Eb6 D6 C6 D6 | Eb6 - C6 -',
  // 5-6: the countersubject, over the bass
  'Ab5 G5 F5 Ab5 | Bb5 Ab5 G5 E5 | F5 - G5 - | C6 - - -',
  'E5 - - - | G5 - Bb5 - | Ab5 - - F5 | C5 - F5 -',
  '. . . . | . . . . | F6 - E6 - | Eb6 - D6 -',
  '. . . . | . . . . | Eb6 - D6 - | Db6 - C6 -',
  // 9-10: the countersubject under the A-flat entry
  'C5 Bb4 Ab4 C5 | Db5 C5 Bb4 G4 | Ab4 - Bb4 - | Eb5 - - -',
  'G4 - - - | Bb4 - Db5 - | C5 - - Ab4 | Eb4 - Ab4 -',
  'Gb6 - - - | - - - - | F6 - - - | - - - -',
  'C6 Db6 Eb6 C6 | A5 - F6 - | Db6 C6 Bb5 C6 | Db6 - Bb5 -',
  // 13-14: the countersubject over the bass in B-flat minor
  'Db6 C6 Bb5 Db6 | Eb6 Db6 C6 A5 | Bb5 - C6 - | F6 - - -',
  'A5 - - - | C6 - Eb6 - | Db6 - - Bb5 | F5 - Bb5 -',
  'Bb5 - - - | Db6 - - - | F6 - - - | G6 - - -',
  'C6 - - - | - - - - | . . . . | . . . .',
  // 17-24: scribbling round the subject written large
  'Ab5 Bb5 C6 Ab5 | F5 G5 Ab5 F5 | F5 G5 Ab5 F5 | Db5 Eb5 F5 Ab5',
  'G5 D5 G4 D5 | Gb5 Db5 Gb4 Db5 | F5 C5 F4 C5 | E5 B4 E4 B4',
  'E6 C6 Bb5 C6 | E6 C6 Bb5 C6 | G5 Bb5 E6 Bb5 | G5 Bb5 E6 Bb5',
  'C6 F6 C6 F6 | C6 Eb6 C6 Eb6 | C6 F6 C6 F6 | C6 Ab5 C6 Ab5',
  'Db6 Eb6 F6 Db6 | Bb5 C6 Db6 Bb5 | Bb5 C6 Db6 Bb5 | Gb5 Ab5 Bb5 Db6',
  'C6 G5 C5 G5 | B5 F#5 B4 F#5 | Bb5 F5 Bb4 F5 | A5 E5 A4 E5',
  'Bb4 Db5 Gb5 Db5 | Bb4 Db5 Bb4 Db5 | Gb4 Bb4 Db5 Bb4 | Gb4 Bb4 Db5 Gb5',
  'E5 G5 Bb5 G5 | E5 G5 Bb5 G5 | . . . . | . . . .',
  // 25-30: half a bar behind the quill; the slither a minor third under the quill's; the run an octave under
  '. . . . | . . . . | F5 - C6 - | Db6 - - C6',
  'C6 - - - | Db6 - - C6 | Ab5 - Eb6 - | F6 - - Eb6',
  'Db6 - - - | Eb6 - - Db6 | Bb5 - F6 - | Gb6 - - F6',
  'E6 - - - | F6 - - E6 | C6 - G6 - | Ab6 - - G6',
  'E6 - Eb6 - | D6 - Db6 - | C6 - B5 - | Bb5 - A5 -',
  'C5 Bb4 Ab4 G4 | F4 E4 Db4 C4 | E4 G4 Bb4 Db5 | E5 . . .',
  // 31-36: a third above the subject
  'Ab5 - Eb6 - | F6 - - Eb6 | D6 - Db6 - | C6 - C6 -',
  'Bb5 C6 Db6 Bb5 | G5 - E6 - | C6 Bb5 Ab5 Bb5 | C6 - Ab5 -',
  'Ab5 - - - | Db6 - - - | F6 - - - | Db6 - - -',
  '.',
  'C6 - - - | - - - - | Bb5 - - - | - - - -',
  'E6 - . . | . . . . | . . . . | . . . .',
];

// --- the subject written large (every note twice as long), and at the end in the low octave with everybody
const bold = [
  ...rest(16),
  'F5 - - - | C6 - - - | Db6 - - - | - - C6 -',
  'B5 - - - | Bb5 - - - | A5 - - - | Ab5 - - -',
  'G5 - Ab5 - | Bb5 - G5 - | E5 - - - | C6 - - -',
  'Ab5 - G5 - | F5 - G5 - | Ab5 - - - | F5 - - -',
  'Bb5 - - - | F6 - - - | Gb6 - - - | - - F6 -',
  'E6 - - - | Eb6 - - - | D6 - - - | Db6 - - -',
  'Db6 - Bb5 - | Gb5 - Bb5 - | Db6 - - - | - - - -',
  'C6 - - - | - - - - | E5 - G5 - | Bb5 - C6 -',
  ...rest(6),
  'F4 - C5 - | Db5 - - C5 | B4 - Bb4 - | A4 - Ab4 -',
  'G4 Ab4 Bb4 G4 | E4 - C5 - | Ab4 G4 F4 G4 | Ab4 - F4 -',
  'F4 - - - | Ab4 - - - | Db5 - - - | Bb4 - - -',
  'Gb4 - - - | - - - - | Bb4 - - - | Db5 - - -',
  'F4 - - - | - - - - | E4 - - - | - - - -',
  'C5 - . . | . . . . | . . . . | . . . .',
];

// --- the menu's buzzing chords, where there is a groove to mark
const half = c => `${c} - . ${c} | - . ${c} .`;
const hit = (a, b = a) => `${half(a)} | ${half(b)}`;
const stabs = [
  ...rest(6),
  'F4,Ab4,C5 - . . | . . F4,A4,Eb5 - | F4,Ab4,D5 - . F4,Ab4,D5 | - . F4,Ab4,D5 .', hit('G4,Bb4,Db5'),
  `${half('Ab4,C5,Eb5')} | . . . . | . . . .`, `. . . . | . . . . | ${half('Ab4,C5,Eb5')}`, hit('Gb4,Ab4,C5', 'F4,Ab4,Db5'), hit('F4,A4,Eb5', 'F4,Bb4,Db5'),
  '.', '.', hit('F4,Bb4,Db5', 'F4,G4,Bb4,Db5'), 'E4,G4,Bb4,Db5 - - - | - - - - | . . . . | . . . .',
  ...rest(8),
  hit('F4,Ab4,C5'), hit('Eb4,Ab4,C5'), hit('F4,Bb4,Db5'), hit('E4,G4,C5'), '.', hit('E4,G4,Bb4,Db5'),
  '.', '.', hit('F4,Ab4,Db5', 'F4,Bb4,Db5'), hit('Gb4,Bb4,Db5'), hit('F4,G4,C5', 'E4,G4,Bb4'), 'E4,G4,Bb4,C5 - . . | . . . . | . . . . | . . . .',
];

const whole = c => `${c} - - - | - - - - | - - - - | - - - -`;
const slide = (a, b, c, d) => `${a} - - - | ${b} - - - | ${c} - - - | ${d} - - -`;
const pad = [
  ...rest(16),
  'Ab3,C4,F4 - - - | - - - - | Ab3,Db4,F4 - - - | - - Ab3,C4,F4 -', slide('G3,B3,D4', 'Gb3,Bb3,Db4', 'F3,A3,C4', 'E3,G#3,B3'), whole('Bb3,C4,E4'), whole('Ab3,C4,F4'),
  'Bb3,Db4,F4 - - - | - - - - | Bb3,Db4,Gb4 - - - | - - Bb3,Db4,F4 -', slide('G3,C4,E4', 'F#3,B3,D#4', 'F3,Bb3,D4', 'E3,A3,C#4'), whole('Gb3,Bb3,Db4'), whole('G3,Bb3,C4,E4'),
  ...rest(8),
  'Ab3,Db4,F4 - - - | - - - - | Bb3,Db4,F4 - - - | - - - -', whole('Gb3,Bb3,Db4'), 'G3,C4,F4 - - - | - - - - | G3,Bb3,C4,E4 - - - | - - - -', '.',
];

// --- the bass: the subject itself in 5-6, 13-14 and 31-32; a walking line between; one note for the stretto
const gal = (r, o) => `${r} ${r} ${o} ${r} | ${r} ${o} ${r} ${r} | ${r} ${r} ${o} ${r} | ${r} ${o} ${r} ${o}`;
const pedal = 'C2 C2 C3 C2 | C2 C3 C2 C2 | C2 C2 C3 C2 | C2 C3 C2 C3';
const subjectLow = ['F2 - C3 - | Db3 - - C3 | B2 - Bb2 - | A2 - Ab2 -', 'G2 Ab2 Bb2 G2 | E2 - C3 - | Ab2 G2 F2 G2 | Ab2 - F2 -'];
const bass = [
  '.', '.', '.', '.',
  ...subjectLow,
  'F2 . F2 F3 | . F2 A2 . | Bb2 . Bb2 Bb3 | . Bb2 D3 .',
  'Eb2 . Eb2 Eb3 | . Eb2 G2 . | Eb2 . Eb2 Eb3 | . Eb2 Db3 Bb2',
  'Ab2 . Ab2 Ab3 | . Ab2 C3 . | Eb2 . Eb2 Eb3 | . Eb2 G2 .',
  'Eb2 . Eb2 Eb3 | . Eb2 Db3 . | Ab2 . Ab2 Ab3 | . Ab2 Eb3 .',
  'Ab2 . Ab2 Ab3 | . Ab2 Gb2 . | Db2 . Db2 Db3 | . Db2 F2 .',
  'F2 . F2 F3 | . F2 A2 . | Bb1 . Bb1 Bb2 | . Bb1 Db2 F2',
  'Bb2 - F3 - | Gb3 - - F3 | E3 - Eb3 - | D3 - Db3 -',
  'C3 Db3 Eb3 C3 | A2 - F3 - | Db3 C3 Bb2 C3 | Db3 - Bb2 -',
  'Bb1 . Bb1 Bb2 | . Bb1 Db2 . | Bb1 . Bb1 Bb2 | G2 . G2 Bb2',
  'C2! - - - | - - - - | . . . . | . . . .',
  gal('F2', 'F3'), 'G2 G2 G3 G2 | Gb2 Gb2 Gb3 Gb2 | F2 F2 F3 F2 | E2 E2 E3 E2', 'E2 . E2 E3 | . E2 G2 . | C2 . C2 C3 | . C2 E2 G2', gal('F2', 'F3'),
  gal('Bb1', 'Bb2'), 'C2 C2 C3 C2 | B1 B1 B2 B1 | Bb1 Bb1 Bb2 Bb1 | A1 A1 A2 A1', 'Gb2 . Gb2 Gb3 | . Gb2 Db3 . | Gb2 . Gb2 Gb3 | . Gb2 Bb2 Db3', 'C2 . C2 C3 | . C2 G2 . | C2 . C2 C3 | . C2 E2 G2',
  pedal, pedal, pedal, pedal, pedal, 'C2 C2 C3 C2 | C2 C3 C2 C2 | C2 C3 C2 C3 | C3 . . .',
  ...subjectLow,
  'Db2 . Db2 Db3 | . Db2 F2 . | Bb1 . Bb1 Bb2 | . Bb1 Db2 F2',
  'Gb2 . Gb2 Gb3 | . Gb2 Db3 . | Gb2 . Gb2 Gb3 | . Gb2 Bb2 Db3',
  'C2 . C2 C3 | . C2 G2 . | C2 . C2 C3 | . C2 E2 G2',
  'C2 - . . | . . . . | . . . . | . . . .',
];

// --- drums and the quill. K kick, H heavy kick, S snare, g ghost, h/o hats, C crash, X the hit that opens a section,
//     R a riser, q the nib scratching, t1-t4 toms
const beatA = 'K . . g | S . . K | . g K . | S . . g';
const beatB = 'K . . . | S . . . | K . . K | S . . .';
const heavy = 'K . K . | S . . K | K . K . | S . . K';
const eights = 'K . K . | K . K . | K . K . | K . K .';
const last = 'K . . K | S . K . | K . K . | S . . K';
const kickSnare = [
  '.', '.', 'K . . . | . . . . | K . . . | . . . .', 'K . . . | K . . . | K . S_ . | S_ S S S!',
  beatA, beatA, beatA, 'K . . g | S . . K | . g K . | S . S S',
  beatA, beatA, beatA, 'K . . g | S . . K | . g K . | S S_ S S!',
  heavy, heavy, heavy, 'H! . . . | . . . . | . . . . | . . . .',
  beatB, beatB, beatB, 'K . . . | S . . . | K . S_ . | S_ S S S!', beatB, beatB, beatB, 'K . . . | S . . . | K . S . | S S S S!',
  eights, eights, eights, eights, 'K . K . | K . K . | K . K . | K K K K', 'K K K K | K K K K | K K K K | K . . .',
  last, last, last, last, last, 'H! . . . | . . . . | . . . . | . . . .',
];
const back = '. . . . | S . . . | . . . . | S . . .';
const snares = [...rest(24), back, back, back, back, '. . S . | S . S . | S . S . | S . S .', 'S_ S_ S_ S_ | S_ S_ S S | S S S S | S! . . .', ...rest(6)];
const hat8 = 'h . h_ . | h . h_ . | h . h_ . | h . h_ .';
const hat16 = 'h h_ h h_ | h h_ o h_ | h h_ h h_ | h h_ o h_';
const hatOff = 'h_ h_ o h_ | h_ h_ o h_ | h_ h_ o h_ | h_ h_ o h_';
const hats = [
  '.', '.', hat8, 'h h_ h h_ | h h_ h h_ | h h h h | h h h h',
  ...new Array(11).fill(hat16), '.',
  ...new Array(7).fill(hatOff), 'h_ h_ o h_ | h_ h_ o h_ | h h h h | h h h h',
  hat16, hat16, hat16, hat16, 'h h h h | h h h h | h h h h | h h h h', 'h h h h | h h h h | h h h h | h . . .',
  hat16, hat16, hat16, hat16, hat16, '.',
];
// one scratch of the nib per note while the subject is written; soft scribbling under the episodes; a flourish at each stop
const scribble = 'q_ q_ q q_ | q_ . q q_ | q_ q_ q . | q q_ q_ q_';
const flourish = '. . . . | . . . . | q+q q+q q q_ | q . . .';
const nib = [
  'q . q . | q . . q | q . q . | q . q .', 'q q q q | q . q . | q q q q | q . q .',
  ...rest(8), scribble, scribble, '.', '.', scribble, flourish,
  ...rest(19), flourish,
];
const cymbals = [
  '.', '.', '.', 'R - - - | - - - - | - - - - | - - - -',
  'X . . . | . . . . | . . . . | . . . .', '.', '.', '. . . . | . . . . | . . . . | t1 t2 t3 t4',
  'C . . . | . . . . | . . . . | . . . .', '.', '.', '.',
  'X . . . | . . . . | . . . . | . . . .', '.', '.', 'X . . . | . . . . | . . . . | R - - -',
  'X . . . | . . . . | . . . . | . . . .', '.', '.', '.', 'C . . . | . . . . | . . . . | . . . .', '.', '.', '. . . . | . . . . | . . . . | t1 t1 t2 t3',
  'C . . . | . . . . | . . . . | . . . .', '.', '.', '.', 'R - - - | - - - - | - - - - | - - - -', '- - - - | - - - - | - - - - | - - - .',
  'X . . . | . . . . | . . . . | . . . .', '.', 'C . . . | . . . . | . . . . | . . . .', '.', '.', 'X . . . | . . . . | . . . . | . . . .',
];
const crashes = [...rest(4), 'C . . . | . . . . | . . . . | . . . .', ...rest(7), 'C . . . | . . . . | . . . . | . . . .', ...rest(3), 'C . . . | . . . . | . . . . | . . . .', ...rest(13), 'C . . . | . . . . | . . . . | . . . .', ...rest(5)];

export default {
  id: '09-scriptorium',
  title: 'IX - THE HAUNTED SCRIPTORIUM - "marginalia"',
  info: 'chiptune, a fugue in three voices on a subject that slithers down by semitones: F minor, 132 bpm',
  bpm, bars,
  fx: { delayL: 3, delayR: 3, feedback: 0.36, hall: { t60: 2, damp: 5600 } },
  sections: [{ name: 'exposition', bar: 1 }, { name: 'middle entries', bar: 9 }, { name: 'the subject written large', bar: 17 }, { name: 'stretto', bar: 25 }, { name: 'every octave', bar: 31 }],
  drums: { kickHz: 43.65, toms: [175, 131, 104, 87], lanes: [kickSnare, snares, hats, nib, cymbals, crashes], trim: { quill: 1 } },
  channels: [
    { id: 'quill', role: 'lead', trim: -1, inst: 'pulse', bars: quill, pwByBar: b => (b < 2 ? 0.125 : 0.25), attack: 0.003, decay: 0.09, sustain: 0.64, release: 0.05, gate: 0.88,
      vibDepth: 0.09, vibDelay: 0.2, accent: [1, 0.84, 0.93, 0.84], human: { t: 0.004, v: 0.05 },
      dyn: [[1, 1.1], [2.9, 1.1], [3, 1], [16.9, 1], [25, 1], [30.9, 1.05], [31, 0.85], [36.9, 0.85]], hpf: 200, pan: -0.15, delay: 0.2, reverb: 0.2 },
    { id: 'wraith', role: 'second', trim: 0.5, inst: 'pulse', bars: wraith, pw: 0.125, attack: 0.005, decay: 0.1, sustain: 0.55, release: 0.07, gate: 0.86,
      vibRate: 6.2, vibDepth: 0.13, vibDelay: 0.12, accent: [1, 0.84, 0.93, 0.84], human: { t: 0.005, v: 0.05 },
      dyn: [[1, 1], [16.9, 1], [17, 0.75], [24.9, 0.8], [25, 1], [36.9, 1]], hpf: 260, lpfOut: 4600, pan: 0.32, delay: 0.38, reverb: 0.26 },
    { id: 'bold', role: 'lead', inst: 'pulse', bars: bold, pw: 0.5, sub: 0.42, detune: 9, width: 0.45, pwm: { rate: 0.7, depth: 0.05 },
      attack: 0.004, decay: 0.12, sustain: 0.8, release: 0.07, gate: 0.94, vibRate: 5.6, vibDepth: 0.13, vibDelay: 0.17,
      accent: [1, 0.86, 0.94, 0.86], hpf: 120, pan: 0.06, delay: 0.24, reverb: 0.22 },
    { id: 'stabs', role: 'stabs', inst: 'pulse', bars: stabs, pw: 0.5, arpRate: 38, attack: 0.003, decay: 0.1, sustain: 0.72, release: 0.03,
      dyn: [[1, 0.75], [24.9, 0.75], [25, 0.6], [30.9, 1], [36.9, 1]], hpf: 320, lpfOut: 6800, pan: 0.42, duck: 0.2, reverb: 0.12 },
    { id: 'pad', role: 'pad', inst: 'pulse', bars: pad, pw: 0.5, pwm: { rate: 0.43, depth: 0.24 }, spread: 0.8, attack: 0.06, decay: 0.3, sustain: 0.85, release: 0.25, gate: 1,
      ensemble: 0.7, hpf: 200, lpfOut: 3200, duck: 0.3, reverb: 0.4 },
    { id: 'bass', role: 'bass', inst: 'bass', bars: bass, pw: 0.4, attack: 0.003, decay: 0.2, sustain: 0.6, release: 0.04, lpf: 380, lpEnv: 1400, lpDecay: 0.13, lpQ: 4.6, hpf: 34, duck: 0.24 },
  ],
};
