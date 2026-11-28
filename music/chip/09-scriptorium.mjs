// SHIFT & SORCERY - IX - THE HAUNTED SCRIPTORIUM - "the second hand"
// chiptune, a haunted waltz in canon: F minor (f g a-flat b-flat c d-flat e-flat, e natural at the cadence), 156 bpm in three
//
// The quills move by themselves: something is writing after you. So the piece is a canon. `quill` writes a line; four
// bars later `wraith` writes the same line an octave lower, note for note, while the quill is already on the next one.
// The quill is plucked and dies away; the wraith is breath, slides between its notes and trembles. The canon even
// goes round the loop: the wraith's first four bars are the quill's last four.
// The ground they write over never changes: F minor, D-flat, the Neapolitan G-flat over b-flat, C7. The first line is
// the menu's hook (f up to c, d-flat, c) and then the Neapolitan falling onto the leading note.
// Nothing here is the kit of the other chapters: a heartbeat, knuckle bones, a shaker, a field drum, quills
// scratching, and whispers that sit above the game's filter, so they come forward when you go CAPITAL.
//
// who plays: the quill (FM, an AdLib card's plucked patch), the wraith (a breathy sine), a celesta for the waltz's
//            second and third beats, a glockenspiel, a choir on "oo", a triangle bass
// form (52 bars of 3/4, 60 s, then it loops):
//    1-4   the wraith alone, finishing the last line of the loop before
//    5-20  the canon: the hook; a line in eighths; a long line that climbs; a run of sixteenths
//   21-36  the name: the wraith sings over a bass walking down from a-flat, the quill crossing the waltz in twos
//   37-52  the canon again: the hook late across the bar lines; scribbling; the hook with bells; the page is turned

const bpm = 156, bars = 52;
const rest = n => new Array(n).fill('.');
const down = bar => bar.replace(/([A-G][#b]?)(\d)/g, (m, p, o) => p + (+o - 1));

// --- the eight lines the quill writes over the ground (one bar per chord: Fm, D-flat, G-flat over b-flat, C7)
const V1 = ['F5 - - - | - - - - | C6 - - -', 'Db6 - - - | - - - - | C6 - - -', 'Bb5 - - - | - - - - | Gb5 - - -', 'E5 - - - | - - - - | G5 - Bb5 -'];
const V2 = ['Ab5 - F5 - | Ab5 - C6 - | Ab5 - F5 -', 'Ab5 - F5 - | Ab5 - Db6 - | Ab5 - F5 -', 'Gb5 - Db5 - | Gb5 - Bb5 - | Gb5 - Db5 -', 'E5 - G5 - | Bb5 - G5 - | E5 - G5 -'];
const V3 = ['C6 - - - | - - - - | - - Bb5 C6', 'Db6 - - - | - - - - | - - Eb6 F6', 'Gb6 - - - | - - F6 - | Eb6 - Db6 -', 'C6 - - - | - - Bb5 - | G5 - E5 -'];
const V4 = ['F5 G5 Ab5 Bb5 | C6 Bb5 Ab5 G5 | F5 Ab5 C6 F6', 'F6 Eb6 Db6 C6 | Bb5 Ab5 F5 Ab5 | Db6 Ab5 F5 Db5', 'Bb5 Db6 Gb6 Db6 | Bb5 Db6 Bb5 Db6 | Gb5 Bb5 Db6 Bb5', 'E5 G5 Bb5 Db6 | C6 Bb5 G5 E5 | G5 Bb5 Db6 E6'];
const V5 = ['F5 - - - | - - - - | C6 - - -', '- - - - | Db6 - - - | - - - -', 'Bb5 - - - | - - - - | Gb5 - - -', '- - - - | E5 - - - | G5 - Bb5 -'];   // the hook, each sigh held over the bar line
const V6 = ['Ab5 C6 Ab5 C6 | F5 Ab5 C6 Ab5 | F5 Ab5 C6 Eb6', 'Ab5 Db6 Ab5 Db6 | F5 Ab5 Db6 Ab5 | F5 Ab5 Db6 F6', 'Bb5 Db6 Bb5 Db6 | Gb5 Bb5 Db6 Bb5 | Gb5 Bb5 Db6 F6', 'Bb5 C6 Bb5 C6 | G5 Bb5 C6 Bb5 | G5 Bb5 C6 E6'];
const V7 = V1;
const V8 = ['F6 - C6 - | Ab5 - C6 - | F6 - C6 -', 'F6 - Db6 - | Ab5 - Db6 - | F6 - Ab5 -', 'Gb6 - Db6 - | Bb5 - Db6 - | Gb6 - Db6 -', 'E6 - C6 - | Bb5 - G5 - | E5 - . .'];

// --- 21-36: the wraith's tune (a rise through the chord, a step back, the same from each chord of a falling bass)
const tune = [
  "Eb5' - - - | - - - - | Ab5 - - -", 'C6 - - - | - - - - | Bb5 - Ab5 -',
  'Bb5 - - - | - - - - | G5 - - -', 'Eb5 - - - | - - - - | F5 - G5 -',
  'Ab5 - - - | - - - - | C6 - - -', 'F6 - - - | - - - - | Eb6 - C6 -',
  "C6' - - - | - - - - | G5 - - -", 'E5 - - - | - - - - | G5 - Bb5 -',
  'Ab5 - - - | - - - - | Db6 - - -', 'F6 - - - | - - - - | Eb6 - Db6 -',
  'C6 - - - | - - - - | Ab5 - - -', 'Eb5 - - - | - - - - | Ab5 - C6 -',
  'Db6 - - - | - - - - | Bb5 - - -', 'Db6 - - - | - - Bb5 - | G5 - E5 -',
  'F5 - - - | - - - - | - - - -', 'E5 - - - | - - - - | G5 - Bb5 -',
];
// ... and the quill under it: a figure four eighths long, so it falls across the three beats of the bar (three of them in two bars)
const two = (a, b, c) => [`${a} - ${b} - | ${c} - ${b} - | ${a} - ${b} -`, `${c} - ${b} - | ${a} - ${b} - | ${c} - ${b} -`];
const across = [
  ...two('Ab3', 'Eb4', 'C5'), ...two('G3', 'Eb4', 'Bb4'), ...two('F3', 'C4', 'Ab4'), ...two('E3', 'C4', 'G4'),
  ...two('Db3', 'Ab3', 'F4'), ...two('C3', 'Ab3', 'Eb4'),
  'Bb3 - F4 - | Db5 - F4 - | Bb3 - F4 -', 'Bb3 - E4 - | Db5 - E4 - | G3 - E4 -', 'C4 - F4 - | G4 - F4 - | C4 - F4 -', 'C4 - E4 - | Bb4 - E4 - | G4 - Bb4 -',
];

const quill = [...rest(4), ...V1, ...V2, ...V3, ...V4, ...across, ...V5, ...V6, ...V7, ...V8];
// the canon: the wraith is always four bars and an octave behind (and takes up the sixteenths it was owed when the canon comes back)
const wraith = [...V8.map(down), ...rest(4), ...V1.map(down), ...V2.map(down), ...V3.map(down), ...tune, ...V4.map(down), ...V5.map(down), ...V6.map(down), ...V7.map(down)];

// --- the waltz: a bass note on one, a celesta chord on two and three
const pah = c => `. . . . | ${c} - - . | ${c} - - .`;
const groundBox = ['Ab3,C4,F4', 'Ab3,Db4,F4', 'Bb3,Db4,Gb4', 'Bb3,C4,E4'].map(pah);
const box = [...groundBox, ...groundBox, ...groundBox, ...groundBox, ...groundBox, ...rest(16), ...groundBox, ...groundBox, ...groundBox, ...groundBox.slice(0, 3), '. . . . | Bb3,C4,E4 - - . | . . . .'];

const ping = n => `${n} . . . | . . . . | . . . .`;
const chime = [
  ...rest(4), ping('F6'), ...rest(15),
  ping('Eb6'), '.', ping('Bb6'), '.', ping('Ab6'), '.', ping('C7'), '.', ping('Ab6'), '.', ping('C7'), '.', ping('Db7'), '.', ping('F6'), '.',
  ping('F6'), ...rest(7),
  'F6 . . . | . . . . | C7 . . .', 'Db7 . . . | . . . . | C7 . . .', 'Bb6 . . . | . . . . | Gb6 . . .', 'E6 . . . | . . . . | G6 . Bb6 .',
  ...rest(4),
];

const hold = c => `${c} - - - | - - - - | - - - -`;
const groundChoir = ['C4,F4,Ab4', 'Db4,F4,Ab4', 'Db4,Gb4,Bb4', 'C4,E4,Bb4'].map(hold);
const choir = [
  ...rest(12), ...groundChoir, ...groundChoir,
  ...['C4,Eb4,Ab4', 'C4,Eb4,Ab4', 'Bb3,Eb4,G4', 'Bb3,Eb4,G4', 'C4,F4,Ab4', 'C4,F4,Ab4', 'C4,E4,G4', 'C4,E4,G4', 'Db4,F4,Ab4', 'Db4,F4,Ab4', 'C4,Eb4,Ab4', 'C4,Eb4,Ab4', 'Bb3,Db4,F4', 'Bb3,Db4,E4', 'C4,F4,G4', 'Bb3,C4,E4'].map(hold),
  ...groundChoir, ...groundChoir, ...groundChoir, ...groundChoir,
];

const one = r => `${r} - - - | . . . . | . . . .`;
const oneThree = (r, f) => `${r} - - - | . . . . | ${f} - . .`;
const groundBass = [oneThree('F2', 'C3'), oneThree('Db3', 'Ab2'), oneThree('Bb2', 'Db3'), oneThree('C3', 'G2')];
const running = ['F2 - F3 - | F2 - F3 - | F2 - C3 -', 'Db3 - Ab2 - | Db3 - Ab2 - | Db3 - F3 -', 'Bb2 - Db3 - | Bb2 - Db3 - | Bb2 - Gb2 -', 'C3 - E3 - | C3 - G2 - | C3 - E3 -'];
const bass = [
  one('F2'), one('Db3'), one('Bb2'), one('C3'),
  ...groundBass, ...groundBass, ...groundBass, ...groundBass,
  oneThree('Ab2', 'Eb3'), oneThree('Ab2', 'Eb3'), oneThree('G2', 'Eb3'), oneThree('G2', 'Eb3'), oneThree('F2', 'C3'), oneThree('F2', 'C3'), oneThree('E2', 'C3'), oneThree('E2', 'C3'),
  oneThree('Db3', 'Ab2'), oneThree('Db3', 'Ab2'), oneThree('C3', 'Ab2'), oneThree('C3', 'Ab2'), oneThree('Bb2', 'Db3'), oneThree('Bb2', 'G2'), oneThree('C3', 'G2'), 'C3 - - - | Bb2 - . . | G2 - E2 -',
  ...running, ...running, ...running, ...running.slice(0, 3), 'C3 - E3 - | C3 - Bb2 - | G2 - E2 -',
];

// --- the kit. b a heartbeat, w knuckle bones, m / M a field drum, s a shaker, q a quill scratching, p a whisper,
//     R a page turning, B a far-off thud
const beat = 'b . . . | . . . . | . . . .', pick = 'b . . . | . . . . | . . b_ .', push = 'b . . . | . . . . | . . b .', run = 'b . . b_ | . . . . | . . b .';
const heart = [
  beat, beat, beat, beat,
  ...new Array(8).fill(beat), ...new Array(8).fill(pick),
  ...[0, 1, 2, 3].flatMap(() => ['b! . . . | . . . . | . . b .', push, push, push]),
  ...new Array(15).fill(run), beat,
];
const bonesA = '. . . . | w . . . | w_ . . .', bonesB = '. . . . | w . . . | m . . .', waltz = '. . . . | w . . . | M . . .', full = '. . . . | w . w_ . | M . . .';
const bones = [
  '.', '.', '. . . . | w_ . . . | w_ . . .', '. . . . | w_ . . . | w_ . . .',
  ...new Array(8).fill(bonesA), ...new Array(7).fill(bonesB), '. . . . | w . . . | m m+m m M',
  ...new Array(15).fill(waltz), '. . . . | m . m . | m+m m+m M M!',
  ...new Array(15).fill(full), '. . . . | w . m . | M . . .',
];
const softShake = 's_ . s_ . | s_ . s_ . | s_ . s_ .', shake = 's . s_ . | s . s_ . | s . s_ s_';
const shaker = [...rest(4), ...new Array(16).fill(softShake), ...new Array(32).fill(shake)];
const Q1 = '. . q . | . q_ . q | . . q_ .', Q2 = 'q_ . . q | . . q . | . q_ . .', Q3 = '. . . . | . . q_ . | . . . .', Q4 = 'q . q_ q | . q . q_ | q . q_ .';
const quills = [
  '.', '.', Q1, Q2,
  ...[0, 1, 2, 3, 4, 5, 6, 7].flatMap(() => [Q1, Q2]),
  ...new Array(16).fill(Q3),
  ...[0, 1, 2, 3, 4, 5, 6, 7].flatMap(() => [Q4, Q2]),
];
const breath = 'p - - - | - - . . | . . . .', hiss = '. . . . | . . . . | p . p_ .', sigh = '. . . . | p - - - | . . . .';
const four = (a, d) => [a, '.', '.', d];
const whispers = [
  'p - - - | - - - - | . . . .', '.', '. . . . | p - - - | - - . .', hiss,
  ...four(breath, hiss), ...four(breath, hiss), ...four(breath, hiss), ...four(breath, hiss),
  ...four(sigh, '.'), ...four(sigh, '.'), ...four(sigh, '.'), ...four(sigh, '.'),
  ...four(breath, hiss), ...four(breath, hiss), ...four(breath, hiss), ...four(breath, '.'),
];
const pages = [
  '.', '.', '.', '. . . . | . . . . | R - - -',
  ...rest(15), '. . . . | R - - - | - - - -',
  'B_ . . . | . . . . | . . . .', ...rest(14), '. . . . | R - - - | - - - -',
  'B . . . | . . . . | . . . .', ...rest(14), '. . . . | . . . . | R - - -',
];

export default {
  id: '09-scriptorium',
  title: 'IX - THE HAUNTED SCRIPTORIUM - "the second hand"',
  info: 'chiptune, a haunted waltz in canon, the second voice four bars behind the first: F minor, 156 bpm in three',
  bpm, bars, beatsPerBar: 3, stepsPerBar: 12,
  fx: { delayL: 3, delayR: 3, feedback: 0.42, hall: { t60: 3, damp: 5000 } },
  sections: [{ name: 'the wraith alone', bar: 1 }, { name: 'the canon', bar: 5 }, { name: 'the name', bar: 21 }, { name: 'the canon again', bar: 37 }],
  drums: { lanes: [heart, bones, shaker, quills, whispers, pages], trim: { big: -5, kick: -2, air: 4 } },
  channels: [
    { id: 'quill', role: 'lead', inst: 'fm', bars: quill, ratio: 1, index: 3.4, indexDecay: 0.07, indexSustain: 0.1, detune: 4, width: 0.4,
      attack: 0.002, decay: 0.55, sustain: 0, release: 0.3, gate: 1, accent: [1, 0.8, 0.9, 0.8], human: { t: 0.004, v: 0.06 },
      hpf: 150, pan: -0.15, delay: 0.22, reverb: 0.3 },
    { id: 'wraith', role: 'solo', inst: 'flute', bars: wraith, legato: true, glide: 0.06, attack: 0.07, decay: 0.2, sustain: 0.9, release: 0.3, gate: 1,
      vibRate: 5.1, vibDepth: 0.2, vibDelay: 0.2, vibRamp: 0.3, breath: 0.32, dyn: [[1, 0.8], [20.9, 0.8], [21, 1], [36.9, 1], [37, 0.85], [52.9, 0.85]],
      hpf: 200, pan: 0.22, delay: 0.3, reverb: 0.6 },
    { id: 'box', role: 'continuo', inst: 'bell', bell: 'celesta', bars: box, ring: false, gate: 0.9, spread: 0.5, panCenter: 60, hpf: 150, pan: -0.3, reverb: 0.3 },
    { id: 'chime', role: 'bell', inst: 'bell', bell: 'glock', bars: chime, hpf: 600, pan: 0.35, delay: 0.35, reverb: 0.5 },
    { id: 'choir', role: 'choir', inst: 'choir', bars: choir, vowel: 'oo', unison: 4, detune: 12, attack: 0.3, decay: 0.4, sustain: 0.9, release: 0.6, gate: 1,
      dyn: [[1, 0.5], [13, 0.5], [20.9, 0.7], [21, 1], [36.9, 1], [37, 0.85], [52.9, 0.85]], hpf: 180, lpfOut: 3200, duck: 0.2, reverb: 0.6 },
    { id: 'bass', role: 'bass', trim: -1, inst: 'tri', bars: bass, steps: 7.5, attack: 0.004, decay: 0.3, sustain: 0.75, release: 0.1, gate: 0.95, sat: 1.8, hpf: 34, duck: 0.2 },
  ],
};
