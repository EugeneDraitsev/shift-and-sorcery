// SHIFT & SORCERY - V - THE ARCANE WARDS - "overstrike"
// C minor, 150 bpm. A key goes down in FM and comes back up as a wide pulse.
// The menu's fifth sits on a 3+3+2 rhythm. The bass keeps that accent when the melody changes case.

const quiet = ['.', '.', '.', '.'];
const latch = 'C4! - . G4* | . . Ab4 - | G4 - . . | . . . .';
const answer = '. . . . | . . . . | Eb5 - G5* . | . F5 Eb5 .';
const lower = [
  latch,
  'Ab3! - . Eb4* | . . F4 - | Eb4 - . . | . C4 . .',
  'F4! - . C5* | . . Db5 - | C5 - . . | . . Ab4 .',
  'G3! - . D4* | . . F4 - | D4 . . . | B3 . . .',
];
const replies = [
  '. . . . | . . . . | . . . . | . Eb4 D4 .',
  '. . . . | . . . . | . . C4 . | Eb4 . . .',
  '. . . . | . . . . | . . . . | Ab4 . F4 .',
  '. . . . | . . . . | G4* . F4* . | D4 . B3 .',
];
const wide = [
  'C5! - . G5* | . . Ab5 - | G5 - - - | - . . .',
  'Eb5 - . C5* | . . Eb5 - | F5 - Eb5 - | - . . .',
  'F5! - . C6* | . . Db6 - | C6 - - Ab5 | - . . .',
  'G5 - . D5* | . . F5 - | D5 - - - | . . . .',
];
const breakCall = [
  'C4 - . G4* | . . Ab4 - | G4 - - - | . . . .', '.',
  'F4 - . C5* | . . Db5 - | C5 - - - | . . . .',
  'D4 - . . | . . F4 . | D4 - . . | B3 . . .',
];
const chorus = [
  'Eb5>Ab5 - - - | - - . G5 | Eb5 - - C5 | - - . .',
  'F5 - - - | - - . Eb5 | D5 - - - | . F5 G5 .',
  'G5>C6 - - - | - - Bb5 - | G5 - - - | - . Eb5 .',
  'G5 - - Eb5 | - - . . | C5 - - - | . . . .',
  'Ab5 - - - | - - G5 - | F5 - - C5 | - - . .',
  'C6 - - - | - - Bb5 - | Ab5 - - - | . G5 F5 .',
  'G5 - - C6 | - - G5 - | D5 - . F5 | - - D5 .',
  'B4 - - - | D5 - - - | G5 - F5 - | D5 . . .',
];
const chorusReply = [
  '. . . . | . . . . | . . . . | . C4 Eb4 .',
  '. . . . | . . . . | . . . . | Bb3 . . .',
  '. . . . | . . . . | . . . . | . . C4 .',
  '. . . . | . . Eb4 . | . . G4 . | Bb4 G4 Eb4 .',
  '. . . . | . . . . | . . . . | . C4 F4 .',
  '. . . . | . . . . | . . . . | Ab3 . . .',
  '. . . . | . . . . | . . . . | . . . .',
  '. . . . | . . . . | . . . . | G3 B3 D4 .',
];
const lowerLine = [
  ...lower, ...replies, latch, lower[1], replies[2], replies[3], ...breakCall, ...chorusReply,
  ...lower, ...replies.slice(0, 3), '. . . . | . . . . | . . G3 D4 | . F4 D4 B3',
];
const upperLine = [
  '.', '. . . . | . . . . | . . . . | . Ab4 Bb4 .', '.', answer,
  ...wide, answer, '. . . . | . . . . | C5 - Eb5* . | . C5 . .', wide[2], wide[3],
  '.', '. . . . | . . . . | Ab4 - - G4 | Eb4 - . .', '.', '.',
  ...chorus, answer, '. . . . | . . . . | . Ab4 C5 - | Eb5 - . .',
  '. . . . | . . . . | . Ab5 - . | F5 - . .', wide[3],
  ...wide.slice(0, 3), 'G5 - . D5* | . . F5 - | D5 - . . | . . . .',
];

const riff = [
  'C2! - . C3* | . . G2* . | C2 - . . | . Eb2 G2 Bb2_',
  'Ab1! - . Ab2* | . . Eb2* . | Ab1 - C2* . | . Eb2 . G2_',
  'F2! - . F3* | . . C3* . | F2 - . . | Ab2 . C3 F2_',
  'G1! - . G2* | . . D2* . | G1 - . B1 | D2 . F2 B1',
];
const pedal = [
  'C2 - - - | . . . . | C2 - . . | . . G1 .',
  'Ab1 - - - | - - . . | . . Eb2 . | . . . .',
  'F2 - - - | . . . . | C2 . F2 - | . . . .',
  'G1 - - - | . . D2 . | G2 . G2 . | . . . .',
];
const stride = [
  'Ab1 - . . | Eb2 . Ab2* . | . Ab1 - . | C2 . Eb2 .',
  'Bb1 - . . | F2 . Bb2* . | . Bb1 - . | D2 . F2 B1',
  'C2 - . . | G2 . C3* . | . C2 - . | Eb2 . G2 .',
  'C2 - . G2 | . . Eb2 . | Bb1 - . G1 | . Bb1 C2 Eb2',
  'F2 - . . | C3 . F3* . | . F2 - . | Ab2 . C3 G2',
  'Ab1 - . . | Eb2 . Ab2* . | . Ab1 - . | C2 . Eb2 .',
  'G1 - . G2 | . . D2 . | G1 - . C2 | . . D2 .',
  'G1 - . G2 | . . D2 . | G2 . F2 . | D2 . B1 .',
];
const bass = [...riff, ...riff, ...riff.slice(0, 3), 'G1 - . G2* | . . D2 . | G1 - . . | . . . .',
  ...pedal, ...stride, ...riff, ...riff.slice(0, 3), 'G1 - . G2* | . . D2 . | G1 - . . | . . D2 B1'];

// The chord hand jabs the empty sixteenths between the octave bass and the backbeat.
const jab = chord => `. . . . | . ${chord}* . . | . . ${chord}* . | . . . .`;
const jabs = ['Eb4,G4,Bb4', 'C4,Eb4,Ab4', 'Ab3,C4,Eb4', 'B3,D4,F4'].map(jab);
const push = chord => `. . ${chord} - | . . . ${chord} | - . . . | . . ${chord}* .`;
const chords = [...quiet, ...jabs, ...jabs.slice(0, 3), '.',
  ...quiet, ...['C4,Eb4,Ab4', 'D4,F4,Bb4', 'Eb4,G4,C5', 'Eb4,G4,Bb4',
    'Ab3,C4,F4', 'C4,Eb4,Ab4', 'C4,D4,G4', 'B3,D4,F4'].map(push),
  ...jabs, ...jabs.slice(0, 3), '. . . . | . B3,D4,F4* . . | . . . . | . . . .'];

// H is the low kick, G a gated snare, g its ghost. All the little doubles lead into a backbeat.
const beat = [
  'H . . . | G . . K | . g_ H . | G . . .',
  'H . . K | G . . . | . . K . | G . g_ .',
  'H . . . | G . K . | . K . g_ | G . . K_',
  'H . . . | G . . K | . . K . | G . g g_',
];
const turn = 'H . . . | G . . K | . . K . | G . . .';
const halftime = ['H . . . | . . . . | G . . . | . . K .', 'H . . . | . . . K | G . . . | . . . .',
  'H . . . | . . K . | G . . . | . g_ . .', 'H . . . | . . K . | G . . . | . . . .'];
const stomp = 'H . . . | G . K . | H . . K | G . . .';
const drums = [...beat.slice(0, 3), turn, ...beat, ...beat.slice(0, 3), turn, ...halftime,
  stomp, beat[1], stomp, turn, stomp, beat[1], beat[2], turn,
  ...beat, ...beat.slice(0, 3), 'H . . . | G . . K | . . K . | . . . .'];
const tick = 'h . h_ . | . h_ o . | h . h_ . | . h_ h .';
const shuffle = 'h . h_ h_ | . h_ o . | h . h_ h_ | . h_ o .';
const sparse = '. . h_ . | . . . . | . . h . | . . . .';
const hats = [tick, tick, shuffle, sparse, shuffle, tick, shuffle, tick, shuffle, tick, shuffle, sparse,
  sparse, '.', sparse, '.', tick, shuffle, tick, shuffle, tick, shuffle, shuffle, sparse,
  shuffle, tick, shuffle, tick, shuffle, tick, shuffle, sparse];
const type = 'k . . k_ | . . k . | . . . . | . . . .';
const spill = '. . . . | . . . . | . . . . | t1 . t3 t4';
const ring = 'D . . . | . . . . | . . . . | . . . .';
const pickup = '. . . . | . . . . | . . . . | k k_ . k';
const metal = [type, '.', type, pickup, ring, '.', '.', spill, type, '.', '.', pickup,
  type, pickup, type, '. . . . | . . . . | . . . . | t1 t2 t3 .',
  ring, '.', '.', spill, '.', '.', '.', pickup, type, '.', type, spill, ring, '.', '.', pickup];

export default {
  id: '05-arcane-wards', title: 'V - THE ARCANE WARDS - "overstrike"',
  info: 'FM and pulse breakbeat in C minor, 150 bpm',
  bpm: 150, bars: 32,
  sections: [{ name: 'key down', bar: 1 }, { name: 'overstrike', bar: 5 }, { name: 'half-time', bar: 13 },
    { name: 'open wards', bar: 17 }, { name: 'both cases', bar: 25 }],
  fx: { delayL: 3, delayR: 2, feedback: .23, wet: .78, hall: { t60: 1.25, damp: 4800 } },
  duckRelease: .09,
  drums: { kickHz: 52, toms: [196, 147, 110, 82], trim: { kick: 1, snare: .7, hat: -2, keys: -3, ding: -5 },
    lanes: [drums, hats, metal] },
  channels: [
    { id: 'lower', role: 'hook', inst: 'fm', bars: lowerLine, ratio: 2, index: 3.4, indexDecay: .075, indexSustain: .18,
      attack: .002, decay: .09, sustain: .42, release: .045, gate: .82, hpf: 170, pan: -.16, delay: .15, reverb: .09 },
    { id: 'upper', role: 'lead', inst: 'pulse', bars: upperLine, pw: .32, pwEnv: { from: .14, time: .055 },
      detune: 6, width: .58, sub: .19, attack: .004, decay: .12, sustain: .66, release: .045, gate: .91,
      slideTime: .075, vibDelay: .22, vibDepth: .13, hpf: 190, lpfOut: 5700, pan: .06, delay: .18, reverb: .12 },
    { id: 'jabs', role: 'stabs', inst: 'fm', bars: chords, ratio: 1, index: 1.8, indexDecay: .08, indexSustain: .24,
      attack: .004, decay: .1, sustain: .35, release: .055, gate: .7, spread: .45, hpf: 240,
      lpfOut: 3300, pan: -.08, duck: .24, reverb: .16 },
    { id: 'bass', role: 'bass', inst: 'bass', bars: bass, pw: .36, subSine: .74, drive: 1.45,
      attack: .003, decay: .14, sustain: .72, release: .028, gate: .85, lpf: 260, lpEnv: 1120,
      lpDecay: .075, lpQ: 1.8, hpf: 32, duck: .36 },
  ],
};
