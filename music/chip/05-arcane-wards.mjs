// SHIFT & SORCERY - V - THE ARCANE WARDS - "two cases"
// chiptune, a two-part invention: C minor (c d e-flat f g a-flat b-flat, b natural at the cadences), 136 bpm
//
// The wards answer to case, so the piece is written for two voices that are the same letter in two cases:
// `lower` is a thin pulse high up, `upper` is a full square with an octave under it. What one says, the other
// repeats an octave away. The subject opens with the menu's hook (c up to g, a-flat, g) and runs down a diminished
// chord; the first time it is typed out alone, one key click per note, and the typewriter's bell ends the line.
//
// who plays: the two voices, an arpeggio and a pulse-width pad for the harmony, an FM bell (an AdLib card) doubling
//            the big tune, the menu's snapping pulse bass, a kit made of noise, a keyboard
// form (36 bars, 63.5 s, then it loops):
//    1-4   exposition: the subject in lowercase, alone; then in UPPERCASE under a countersubject
//    5-12  the theme, over a bass that walks down from c to g: UPPERCASE states, lowercase answers, then they sing in thirds
//   13-18  episode: the subject's tail handed back and forth while the bass climbs by leading notes; a stop
//   19-26  the broad tune in E-flat, a Neapolitan D-flat on the way home; lowercase runs under it and recalls the subject
//   27-32  stretto over a held g: the hook enters on c, e-flat, f, g, each case half a bar after the other
//   33-36  both cases at once, a cadence that lands on A-flat instead of home, a bell, and the line starts again

const bpm = 136, bars = 36;
const rest = n => new Array(n).fill('.');

// --- the subject (S1, S2) and the countersubject (CS1, CS2), as they are first heard
const S1 = 'C5 - G5 - | Ab5 - - G5 | F5 G5 Ab5 F5 | D5 - G5 -';
const S2 = 'Eb5 D5 C5 D5 | Eb5 - C5 - | Ab4 - F5 - | D5 - B4 -';
const S1low = 'C4 - G4 - | Ab4 - - G4 | F4 G4 Ab4 F4 | D4 - G4 -';
const S2low = 'Eb4 D4 C4 D4 | Eb4 - C4 - | Ab3 - F4 - | D4 - B3 -';

const lower = [
  S1, S2,
  'C5 D5 Eb5 C5 | F5 G5 F5 Eb5 | D5 - - - | B4 - D5 -',
  'G5 - - - | - - Eb5 - | F5 Eb5 D5 C5 | B4 C5 D5 F5',
  // 5-12: answers in the gaps of the theme, then a third above it
  'Eb5 . . . | . . . . | . . . . | . . . .',
  '. . . . | . . . . | G5 A5 Bb5 G5 | D6 - Bb5 -',
  '.',
  '. . . . | . . . . | G5 F5 Eb5 D5 | B4 D5 G5 -',
  '. . . . | . . Eb6 - | - - D6 C6 | Bb5 - G5 -',
  '. . . . | F6 - Eb6 D6 | - - C6 - | Ab5 - F5 -',
  'G5 Bb5 Eb6 G6 | - - F6 Eb6 | - - C6 - | Eb6 - D6 C6',
  'B5 - - - | D6 - F6 - | E6 - - G6 | - - E6 C6',
  // 13-18: a held note (the key held down) while the other case types, then its own turn
  '- - - - | - - . . | G5 - - - | - - - -',
  'F5 Eb5 D5 Eb5 | F5 - D5 - | Bb4 - Ab5 - | F5 - D5 -',
  'Eb5 - - - | - - - - | F5 - - - | - - - -',
  S2,
  'C5 - - - | - - - - | A5 - - - | - - - -',
  'G5 Ab5 B5 C6 | D6 Eb6 F6 G6 | Ab6+G6 F6+Eb6 D6+C6 B5+Ab5 | G5 . . .',
  // 19-26: running under the broad tune; bar 22 is the subject again
  'C6 Bb5 Ab5 G5 | Ab5 Bb5 G5 Eb5 | C5 D5 Eb5 C5 | G5 F5 Eb5 D5',
  'Bb4 C5 D5 Bb4 | F5 G5 Ab5 F5 | D5 Eb5 F5 D5 | Bb4 - D5 -',
  'Eb5 F5 G5 Eb5 | Bb4 C5 D5 Bb4 | G4 Ab4 Bb4 G4 | G5 - Bb5 -',
  S1,
  'C5 Eb5 F5 Eb5 | C5 D5 Eb5 C5 | Ab4 Bb4 C5 Ab4 | F5 - Ab5 -',
  'Db5 Eb5 F5 Db5 | Ab5 Bb5 C6 Ab5 | F5 G5 Ab5 F5 | Db5 - F5 -',
  'G5 F5 Eb5 D5 | C5 D5 Eb5 F5 | G5 Ab5 G5 F5 | Eb5 F5 G5 Ab5',
  'D6 - G5 - | F6 - D6 - | G5 F5 D5 B4 | G4 . . .',
  // 27-32: the hook, then sixths over the other case's entry; the last two bars run
  'C5 - G5 - | Ab5 - - G5 | Eb5 - - - | F5 - - Eb5',
  'Eb5 - Bb5 - | C6 - - Bb5 | G5 - - - | Ab5 - - G5',
  'F5 - C6 - | Db6 - - C6 | Ab5 - - - | Bb5 - - Ab5',
  'G5 - D6 - | Eb6 - - D6 | B5 - - - | C6 - - B5',
  'G5 Ab5 B5 G5 | Ab5 B5 C6 Ab5 | B5 C6 D6 B5 | C6 D6 Eb6 C6',
  'D6 Eb6 D6 C6 | B5 C6 D6 B5 | G5 Ab5 B5 C6 | D6 Eb6 F6 G6',
  // 33-36
  S1, S2,
  'Eb5 - - - | - - G5 - | F5 - - - | - - - -',
  'F5 - - - | D5 - - - | B4 - - - | . . . .',
];

const upper = [
  '.', '.',
  S1low, S2low,
  // 5-12: the theme. Two bars, the same two bars a third lower, then four that climb and close
  'C5 - Eb5 - | G5 - - Ab5 | - - G5 - | - - . .',
  'F5 - - Eb5 | - - D5 - | - - - - | . . Bb4 D5',
  'Ab4 - C5 - | Eb5 - - F5 | - - Eb5 - | - - . .',
  'D5 - - C5 | - - B4 - | - - - - | . . G4 B4',
  'C5 - Eb5 G5 | - - C6 - | - - Bb5 Ab5 | G5 - Eb5 -',
  'F5 - Bb5 D6 | - - C6 Bb5 | - - Ab5 - | F5 - D5 -',
  'Eb5 G5 Bb5 Eb6 | - - D6 C6 | - - Ab5 - | C6 - Bb5 Ab5',
  'G5 - - - | B5 - D6 - | C6 - - Bb5 | - - G5 -',
  // 13-18: the subject's second bar over each chord, the last three notes turned into the next chord's leading note
  'C5 Bb4 Ab4 Bb4 | C5 - Ab4 - | F4 - Eb5 - | C5 - A4 -',
  'Bb4 - - - | - - - - | D4 - - - | - - - -',
  'Bb4 Ab4 G4 Ab4 | Bb4 - G4 - | Eb4 - Db5 - | Bb4 - G4 -',
  'Ab4 - - - | - - - - | B3 - - - | - - - -',
  'G4 F4 Eb4 F4 | G4 - Eb4 - | C4 - C5 - | A4 - F#4 -',
  'G4 F4 Eb4 D4 | C4 B3 Ab3 G3 | . . . . | . . . .',
  // 19-26: the broad tune
  'Eb5 - - - | - - Eb5>Bb5 - | - - - - | - - C6 -',
  'D6 - - - | - - C6 Bb5 | - - - - | F5 - G5 Ab5',
  'Bb5 - - - | - - - G5 | - - Eb5 - | - - F5 G5',
  'Eb5 - - - | - - D5 C5 | - - - - | . . . .',
  'Ab5 - - - | - - Ab5>C6 - | - - - - | - - Eb6 -',
  'Eb6>F6 - - - | - - Eb6 Db6 | - - - - | Ab5 - Bb5 C6',
  'C6 - - - | - - - - | - - D6 - | Eb6 - D6 C6',
  'B5 - - - | - - - - | B5+C6 B5+C6 B5+C6 B5+C6 | B5 - . .',
  // 27-32: thirds under the other case's hook, then the hook itself half a bar late
  '. . . . | . . . . | C4 - G4 - | Ab4 - - G4',
  'G4 - - - | Ab4 - - G4 | Eb4 - Bb4 - | C5 - - Bb4',
  'Ab4 - - - | Bb4 - - Ab4 | F4 - C5 - | Db5 - - C5',
  'B4 - - - | C5 - - B4 | G4 - D5 - | Eb5 - - D5',
  'G4 F4 Eb4 G4 | F4 Eb4 D4 F4 | Eb4 D4 C4 Eb4 | D4 C4 B3 D4',
  'B3 C4 D4 B3 | G3 Ab3 B3 G3 | G4 Ab4 B4 C5 | D5 Eb5 F5 G5',
  // 33-36
  S1low, S2low,
  'C4 - - - | - - Eb4 - | D4 - - - | - - C4 -',
  'D4 - - - | B3 - - - | G3 - - - | . . . .',
];

// --- the harmony: broken chords under the theme (their inner note sighs g a-flat g with the tune), wide ones under the broad tune
const arp = [
  ...rest(4),
  'C4 G4 Eb4 G4 | C4 G4 Eb4 G4 | C4 Ab4 Eb4 Ab4 | C4 G4 Eb4 G4',
  'Bb3 G4 D4 G4 | Bb3 G4 D4 G4 | Bb3 G4 D4 G4 | Bb3 F4 D4 F4',
  'Ab3 Eb4 C4 Eb4 | Ab3 Eb4 C4 Eb4 | Ab3 F4 C4 F4 | Ab3 Eb4 C4 Eb4',
  'G3 D4 C4 D4 | G3 D4 B3 D4 | G3 D4 B3 D4 | G3 F4 B3 F4',
  'C4 G4 Eb4 G4 | C4 G4 Eb4 G4 | C4 G4 Eb4 G4 | C4 G4 Eb4 G4',
  'D4 Bb4 F4 Bb4 | D4 Bb4 F4 Bb4 | D4 Ab4 F4 Ab4 | D4 Ab4 F4 Ab4',
  'Eb4 Bb4 G4 Bb4 | Eb4 Bb4 G4 Bb4 | F4 C5 Ab4 C5 | F4 C5 Ab4 C5',
  'D4 B4 G4 B4 | D4 B4 G4 B4 | E4 Bb4 G4 Bb4 | E4 C5 G4 Bb4',
  ...rest(6),
  'Ab3 Eb4 Ab4 Bb4 | C5 Bb4 Ab4 Eb4 | Ab3 Eb4 Ab4 Bb4 | C5 Bb4 Ab4 Eb4',
  'Bb3 F4 Bb4 C5 | D5 C5 Bb4 F4 | Bb3 F4 Bb4 C5 | D5 C5 Bb4 F4',
  'G3 Eb4 G4 Bb4 | Eb5 Bb4 G4 Eb4 | G3 Eb4 G4 Bb4 | Eb5 Bb4 G4 Eb4',
  'C4 G4 C5 D5 | Eb5 D5 C5 G4 | C4 G4 C5 D5 | E5 C5 Bb4 G4',
  'F3 C4 F4 G4 | Ab4 G4 F4 C4 | F3 C4 F4 G4 | Ab4 G4 F4 C4',
  'F3 Db4 F4 Ab4 | Db5 Ab4 F4 Db4 | F3 Db4 F4 Ab4 | Db5 Ab4 F4 Db4',
  'G3 D4 G4 C5 | D5 C5 G4 D4 | G3 D4 G4 C5 | D5 C5 G4 D4',
  'G3 D4 G4 B4 | D5 B4 G4 D4 | G3 D4 F4 B4 | D5 B4 F4 D4',
  ...rest(6),
  'C4 G4 Eb4 G4 | C4 G4 Eb4 G4 | C4 Ab4 F4 Ab4 | B3 G4 D4 G4',
  'C4 G4 Eb4 G4 | C4 G4 Eb4 G4 | C4 Ab4 F4 Ab4 | B3 Ab4 F4 D4',
  'Ab3 Eb4 C4 Eb4 | Ab3 Eb4 C4 Eb4 | Ab3 F4 D4 F4 | Ab3 F4 D4 F4',
  'G3 D4 B3 D4 | G3 F4 D4 B3 | G3 . . . | . . . .',
];

// the menu's buzzing chords, for the stretto: three notes taking turns thirty-eight times a second
const hit = c => `${c} - . ${c} | - . ${c} . | ${c} - . ${c} | - . ${c} .`;
const stabs = [
  ...rest(26),
  hit('G4,C5,Eb5'), hit('G4,Bb4,Eb5'), hit('Ab4,C5,F5'), hit('G4,B4,D5'),
  hit('Ab4,B4,D5,F5'), 'Ab4,B4,D5,F5 - . Ab4,B4,D5,F5 | - . Ab4,B4,D5,F5 . | B4,D5,F5,Ab5 - B4,D5,F5,Ab5 - | B4,D5,F5,Ab5 B4,D5,F5,Ab5 B4,D5,F5,Ab5 .',
  ...rest(4),
];

const whole = c => `${c} - - - | - - - - | - - - - | - - - -`;
const halves = (a, b) => `${a} - - - | - - - - | ${b} - - - | - - - -`;
// under the hook the chord leans with it: one note goes up a step with the tune's sigh and comes back
const lean = (c, n) => `${c} - - - | ${n} - - ${c} | - - - - | ${n} - - ${c}`;
const pad = [
  ...rest(4),
  'G3,C4,Eb4 - - - | - - - Ab3,C4,Eb4 | - - G3,C4,Eb4 - | - - - -',
  'G3,Bb3,D4 - - G3,Bb3,Eb4 | - - G3,Bb3,D4 - | - - - - | - - - -',
  'Ab3,C4,Eb4 - - - | - - - Ab3,C4,F4 | - - Ab3,C4,Eb4 - | - - - -',
  'G3,C4,D4 - - - | - - G3,B3,D4 - | - - - - | - - - -',
  whole('G3,C4,Eb4'), halves('F3,Bb3,D4', 'F3,Ab3,D4'), halves('G3,Bb3,Eb4', 'Ab3,C4,F4'), halves('G3,B3,D4', 'G3,Bb3,E4'),
  // the episode: thirds and sevenths, each seventh falling a step into the next chord
  halves('Ab3,C4,Eb4', 'A3,C4,Eb4'), halves('Bb3,D4,F4', 'Ab3,D4,F4'), halves('G3,Bb3,Eb4', 'G3,Bb3,Db4'),
  halves('Ab3,C4,Eb4', 'Ab3,B3,D4,F4'), halves('G3,C4,Eb4', 'A3,C4,Eb4'), 'G3,B3,D4,F4 - - - | - - - - | . . . . | . . . .',
  whole('C4,Eb4,Bb4'), whole('D4,F4,C5'), whole('Eb4,G4,Bb4'), 'Eb4,G4,C5 - - - | Eb4,Ab4,C5 - - Eb4,G4,C5 | - - - - | E4,G4,Bb4 - - -',
  whole('F4,Ab4,C5'), whole('F4,Ab4,Db5'), 'G4,C5,D5 - - - | - - - - | - - - - | G4,C5,Eb5 - G4,C5,D5 -', halves('G4,B4,D5', 'F4,B4,D5'),
  lean('G3,C4,Eb4', 'Ab3,C4,F4'), lean('G3,Bb3,Eb4', 'Ab3,C4,Eb4'), lean('Ab3,C4,F4', 'Bb3,Db4,F4'), lean('G3,B3,D4', 'G3,C4,Eb4'),
  whole('Ab3,B3,D4,F4'), whole('Ab3,B3,D4,F4'),
  'G3,C4,Eb4 - - - | Ab3,C4,Eb4 - - G3,C4,Eb4 | Ab3,C4,F4 - - - | G3,B3,D4 - - -', 'G3,C4,Eb4 - - - | - - - - | Ab3,C4,F4 - - - | Ab3,B3,D4 - - -',
  halves('Ab3,C4,Eb4', 'Ab3,D4,F4'), 'G3,B3,D4,F4 - - - | - - - - | - - . . | . . . .',
];

// --- an FM bell an octave over the broad tune, and over the subject when both cases play it
const bell = [
  ...rest(18),
  'Eb6 . . . | . . Bb6 . | . . . . | . . C7 .',
  'D7 . . . | . . C7 Bb6 | . . . . | F6 . G6 Ab6',
  'Bb6 . . . | . . . G6 | . . Eb6 . | . . F6 G6',
  'Eb6 . . . | . . D6 C6 | . . . . | . . . .',
  'Ab6 . . . | . . C7 . | . . . . | . . Eb7 .',
  'F7 . . . | . . Eb7 Db7 | . . . . | Ab6 . Bb6 C7',
  'C7 . . . | . . . . | . . D7 . | Eb7 . D7 C7',
  'B6 . . . | . . . . | . . . . | . . . .',
  ...rest(6),
  'C6 . G6 . | Ab6 . . G6 | F6 . Ab6 . | D6 . G6 .',
  'Eb6 . C6 . | Eb6 . C6 . | Ab5 . F6 . | D6 . B5 .',
  'C6 . . . | . . . . | . . . . | . . . .',
  '.',
];

// --- the bass: the subject's outline, then a line that walks (down from c to g under the theme, up by leading notes in the episode)
const gallop = (r, o, end) => `${r} . ${r} ${o} | ${r} . ${r} ${o} | ${r} . ${r} ${o} | ${end}`;
const pedal = 'G1 G1 G2 G1 | G1 G2 G1 G1 | G1 G1 G2 G1 | G1 G2 G1 G2';
const bass = [
  '.', '.',
  'C2 - G2 - | Ab2 - - G2 | F2 - - - | D2 - G2 -',
  'Eb2 - - - | Eb2 - C2 - | Ab1 - F2 - | D2 - B1 -',
  'C2 . C2 C3 | . C2 G2 . | C2 . C2 C3 | . Eb2 D2 C2',
  'Bb1 . Bb1 Bb2 | . Bb1 D2 . | Bb1 . Bb1 Bb2 | . D2 C2 Bb1',
  'Ab1 . Ab1 Ab2 | . Ab1 Eb2 . | Ab1 . Ab1 Ab2 | . C2 Bb1 Ab1',
  'G1 . G1 G2 | . G1 D2 . | G1 . G1 G2 | . G1 A1 B1',
  'C2 . C2 C3 | . C2 G2 . | C2 . C2 C3 | . Eb2 C2 D2',
  'D2 . D2 D3 | . D2 F2 . | D2 . D2 D3 | . Bb1 D2 Eb2',
  'Eb2 . Eb2 Eb3 | . Eb2 G2 . | F2 . F2 F3 | . F2 Ab2 .',
  'G1 . G1 G2 | . G1 B1 D2 | E2 . E2 E3 | . E2 G2 Bb2',
  'F2 . F2 F3 | . F2 C2 . | A1 . A1 A2 | . A1 C2 Eb2',
  'Bb1 . Bb1 Bb2 | . Bb1 F2 . | D2 . D2 D3 | . D2 F2 D2',
  'Eb2 . Eb2 Eb3 | . Eb2 Bb1 . | G1 . G1 G2 | . G1 Bb1 G1',
  'Ab1 . Ab1 Ab2 | . Ab1 Eb2 . | B1 . B1 B2 | . B1 D2 B1',
  'C2 . C2 C3 | . C2 G2 . | F#2 . F#2 F#2 | . F#2 A2 F#2',
  'G1 - - - | - - - - | . . . . | . . . .',
  gallop('Ab1', 'Ab2', 'Ab1 . Ab2 A1'), gallop('Bb1', 'Bb2', 'Bb1 . D2 F2'), gallop('G1', 'G2', 'G1 . Bb1 B1'), gallop('C2', 'C3', 'E2 . E2 E3'),
  gallop('F2', 'F3', 'F2 . Eb2 F2'), gallop('F2', 'F3', 'F2 . F2 F#2'), gallop('G1', 'G2', 'G1 . G1 G2'), 'G1 . G1 G2 | G1 . G1 G2 | G1 G1 G2 G1 | G1 G2 G1 G2',
  pedal, pedal, pedal, pedal, pedal, 'G1 G1 G2 G1 | G1 G2 G1 G1 | G1 G2 G1 G2 | G2 A2 B2 .',
  'C2 . C2 C3 | . C2 C3 . | F2 . F2 F3 | G1 . G2 G1',
  'C2 . C2 C3 | . C2 Eb2 . | Ab1 . F2 . | D2 . B1 .',
  'Ab1 . Ab1 Ab2 | . Ab1 Eb2 . | F2 . F2 F3 | . F2 D2 .',
  'G1 . G1 G2 | G1 . G2 . | G1 . . . | . . . .',
];

// --- drums and the keyboard. K kick, S snare, g ghost, h/o hats, C crash, X the hit that opens a section, R a riser,
//     k a key going down, D the typewriter's bell, r a rim tick, t1-t4 toms
const beatA = 'K . . g | S . . K | . g K . | S . . g';
const beatB = 'K . . . | S . . . | K . . K | S . . .';
const four = 'K . . . | K . . . | K . . . | K . . .';
const eights = 'K . K . | K . K . | K . K . | K . K .';
const back = '. . . . | S . . . | . . . . | S . . .';
const kickSnare = [
  '.', '.', four, 'K . . . | K . . . | K . S_ . | S_ S S S!',
  beatA, beatA, beatA, 'K . . g | S . . K | . g K . | S . S S',
  beatA, beatA, beatA, 'K . . g | S . . K | . g K . | S S_ S S!',
  'K . . . | . . . . | K . . . | . . . .', 'K . . . | . . . . | K . . . | . . . .', 'K . . . | . . . K | K . . . | . . . .', 'K . . . | . . . K | K . . . | . . K .',
  'K . . . | . . K . | K . . . | g . g g', 'K! . . . | . . . . | . . . . | . . . .',
  four, four, four, 'K . . . | K . . . | K . . . | K . K K',
  four, four, four, 'K . . . | K . . . | K . S_ . | S_ S S S!',
  eights, eights, eights, eights, 'K . K . | K . K . | K . K . | K K K K', 'K K K K | K K K K | K K K K | K K K .',
  beatB, beatB, beatB, 'K . . . | S . . . | . . . . | . . . .',
];
const snares = [
  ...rest(18),
  back, back, back, '. . . . | S . . . | . . . . | S . . S', back, back, back, '.',
  back, back, back, back, '. . S . | S . S . | S . S . | S . S .', 'S_ S_ S_ S_ | S_ S_ S S | S S S S | S! S! S! .',
  ...rest(4),
];
const hat16 = 'h h_ h h_ | h h_ o h_ | h h_ h h_ | h h_ o h_';
const hatOff = 'h_ h_ o h_ | h_ h_ o h_ | h_ h_ o h_ | h_ h_ o h_';
const hat8 = 'h . h_ . | h . h_ . | h . h_ . | h . h_ .';
const hats = [
  '.', '.', hat8, 'h h_ h h_ | h h_ h h_ | h h h h | h h h h',
  hat16, hat16, hat16, hat16, hat16, hat16, hat16, hat16,
  '.', '.', hat8, hat8, 'h h_ h h_ | h h_ h h_ | h h_ h h_ | h h_ h h_', '.',
  hatOff, hatOff, hatOff, hatOff, hatOff, hatOff, hatOff, 'h_ h_ o h_ | h_ h_ o h_ | h h h h | h h h h',
  hat16, hat16, hat16, hat16, 'h h h h | h h h h | h h h h | h h h h', 'h h h h | h h h h | h h h h | h h h .',
  hat16, hat16, hat16, 'h h_ h h_ | h h_ o . | . . . . | . . . .',
];
// one click per note of the subject while it is typed; soft sixteenths (somebody typing) under the episode
const typing = 'k_ k_ k k_ | k_ k_ k k_ | k_ k_ k k_ | k_ k_ k k_';
const keys = [
  'k . k . | k . . k | k k k k | k . k .', 'k k k k | k . k . | k . k . | k . k .',
  'D . . . | . . . . | . . . . | . . . .', '.',
  ...rest(8),
  typing, typing, typing, typing, typing, 'k . . . | . . . . | k+k k+k k+k k+k | k . . .',
  ...rest(8),
  typing, typing, typing, typing, '.', '.',
  '.', '.', '.', '. . . . | . . . . | . . . . | D . . .',
];
const rims = [
  ...rest(12),
  '. . . . | r . . . | . . . . | r . . .', '. . . . | r . . . | . . . . | r . . .', '. . . . | r . . . | . . . . | r . . r', '. . . . | r . . . | . . . . | r . r .',
  '. . . . | r . . . | . . r . | r . . .', '.',
  ...rest(18),
];
const cymbals = [
  '.', '.', '.', 'R - - - | - - - - | - - - - | - - - -',
  'X . . . | . . . . | . . . . | . . . .', '.', '.', '. . . . | . . . . | . . . . | t1 t2 t3 t4',
  'C . . . | . . . . | . . . . | . . . .', '.', '.', '.',
  'C . . . | . . . . | . . . . | . . . .', '.', '.', '.', '.', 'X . . . | . . . . | . . . . | R - - -',
  'X . . . | . . . . | . . . . | . . . .', '.', '.', '. . . . | . . . . | . . . . | t1 t1 t2 t3',
  'C . . . | . . . . | . . . . | . . . .', '.', '.', '.',
  'C . . . | . . . . | . . . . | . . . .', '.', '.', '.', 'R - - - | - - - - | - - - - | - - - -', '- - - - | - - - - | - - - - | - - - .',
  'X . . . | . . . . | . . . . | . . . .', '.', 'C . . . | . . . . | . . . . | . . . .', '. . . . | . . . . | t1 t2 t3 t4 | . . . .',
];
const crashes = [
  ...rest(4), 'C . . . | . . . . | . . . . | . . . .', ...rest(13),
  'C . . . | . . . . | . . . . | . . . .', ...rest(13),
  'C . . . | . . . . | . . . . | . . . .', ...rest(3),
];

export default {
  id: '05-arcane-wards',
  title: 'V - THE ARCANE WARDS - "two cases"',
  info: 'chiptune, a two-part invention for lowercase and UPPERCASE: C minor, 136 bpm',
  bpm, bars,
  fx: { delayL: 3, delayR: 3, feedback: 0.34, hall: { t60: 1.9, damp: 5600 } },
  sections: [{ name: 'exposition', bar: 1 }, { name: 'theme', bar: 5 }, { name: 'episode', bar: 13 }, { name: 'broad tune', bar: 19 }, { name: 'stretto', bar: 27 }, { name: 'both cases', bar: 33 }],
  drums: { kickHz: 49, toms: [156, 131, 98, 78], lanes: [kickSnare, snares, hats, keys, rims, cymbals, crashes] },
  channels: [
    { id: 'lower', role: 'second', trim: 2.5, inst: 'pulse', bars: lower, pwByBar: b => (b < 4 ? 0.125 : 0.25),
      attack: 0.003, decay: 0.09, sustain: 0.62, release: 0.05, gate: 0.86, vibDepth: 0.09, vibDelay: 0.2, slideTime: 0.045,
      accent: [1, 0.84, 0.93, 0.84], human: { t: 0.004, v: 0.05 }, dyn: [[1, 1.1], [4.9, 1.1], [5, 0.9], [18.9, 0.95], [19, 0.74], [26.9, 0.8], [27, 1], [36.9, 1]],
      hpf: 220, pan: -0.2, delay: 0.2, reverb: 0.2 },
    { id: 'upper', role: 'lead', inst: 'pulse', bars: upper, pw: 0.5, sub: 0.42, detune: 9, width: 0.45, pwm: { rate: 0.7, depth: 0.05 },
      attack: 0.004, decay: 0.12, sustain: 0.8, release: 0.07, gate: 0.94, vibRate: 5.6, vibDepth: 0.13, vibDelay: 0.17, slideTime: 0.07,
      accent: [1, 0.86, 0.94, 0.86], human: { t: 0.003, v: 0.04 }, hpf: 120, pan: 0.08, delay: 0.24, reverb: 0.22 },
    { id: 'arp', role: 'arp', trim: 1.5, inst: 'pulse', bars: arp, pw: 0.125, attack: 0.002, decay: 0.07, sustain: 0.25, release: 0.04, gate: 0.8,
      accent: [1, 0.7, 0.86, 0.7], hpf: 250, pan: -0.42, delay: 0.3, reverb: 0.22 },
    { id: 'stabs', role: 'stabs', inst: 'pulse', bars: stabs, pw: 0.5, arpRate: 38, attack: 0.003, decay: 0.1, sustain: 0.72, release: 0.03,
      dyn: [[1, 0.6], [27, 0.6], [32.9, 1], [36.9, 1]], hpf: 320, lpfOut: 6800, pan: 0.42, duck: 0.2, reverb: 0.12 },
    { id: 'pad', role: 'pad', inst: 'pulse', bars: pad, pw: 0.5, pwm: { rate: 0.43, depth: 0.24 }, spread: 0.8, attack: 0.09, decay: 0.3, sustain: 0.85, release: 0.3, gate: 1,
      ensemble: 0.7, hpf: 200, sweep: [[1, 2400], [18.9, 2400], [19, 3400], [26.9, 3400], [27, 650], [32.9, 5200], [33, 3000], [36.9, 3000]], sweepQ: 1.6,
      dyn: [[1, 0.7], [18.9, 0.7], [19, 1], [26.9, 1], [27, 0.55], [32.9, 1], [36.9, 1]], duck: 0.3, reverb: 0.4 },
    { id: 'bell', role: 'bell', inst: 'fm', bars: bell, ratio: 3.5, index: 2.4, indexDecay: 0.22, indexSustain: 0.08, attack: 0.002, decay: 0.8, sustain: 0, release: 0.5, gate: 1,
      hpf: 500, pan: 0.3, delay: 0.3, reverb: 0.5 },
    { id: 'bass', role: 'bass', inst: 'bass', bars: bass, pw: 0.4, attack: 0.003, decay: 0.2, sustain: 0.6, release: 0.04, lpf: 380, lpEnv: 1400, lpDecay: 0.13, lpQ: 4.6, hpf: 34, duck: 0.24 },
  ],
};
