// SHIFT & SORCERY - X - THE CAPS LORD - "ASHES OF THE CROWN"
// Atmospheric Black-Metal Chiptune Boss Theme (00-menu.ogg palette + Lustre hypnotic melancholy)
// Key: D minor / D harmonic minor | 118 BPM | 32 bars (65.1 s seamless loop)
//
// Who plays (direct high-intensity sibling of 00-menu.ogg):
//   - pulse lead (0.25 cutting in Phase I, 0.5 soaring in ALL CAPS climax) with dotted-eighth delay
//   - starry cold triangle-bell (Lustre-inspired frost melody & the menu's D -> A -> Bb -> A motif)
//   - thin 0.125 pulse shimmering 16th arpeggios & fast buzzy square chord stabs (never clashing)
//   - cold wide-stereo atmospheric tremolo wall (Lustre shoegaze/atmo-black haze)
//   - resonant snappy pulse bass (00-menu.ogg acid-chip punch) & crisp driving drums + ride shimmer
//
// Form (32 bars, 65.1 s):
//   Bars  1-4  : Cold Citadel Intro — shimmering arps, starry menu hook (D-A-Bb-A), long bass, haze
//   Bars  5-12 : Phase I — "Crown of Caps" (driving dark groove, Dm | Bb | Gm | A -> Dm | Bb | F | A)
//   Bars 13-20 : Phase II — "Night Spirit / ALL CAPS" (Lustre tremolo bloom: Bb | C | Dm | Dm -> Bb | C | Gm | A)
//   Bars 21-24 : Break — "Ashes of Lowercase" (half-time bass & beat, arps, starry menu hook, tom fill)
//   Bars 25-32 : Finale — "Eternal Reign" (double-kick atmo-black chiptune climax + soaring twin melody)

const bpm = 118;
const bars = 32;

// --- Lead: Clean Singing 00-menu.ogg Pulse Wave (0.25 in Phase I, 0.5 in Phase II & Finale) ---
const leadBars = [
  // Intro (1-4): starry bell & arps set the freezing atmosphere
  '.', '.', '.', '.',

  // Phase I — Crown of Caps (5-12): Dm | Bb | Gm | A | Dm | Bb | F | A
  // Unforgettable, dark, spacious battle twist of 00-menu's motif!
  'D5 - A5 - | Bb5 - - A5 | - - - . | . . F5 G5',
  'A5 - - Bb5 | D6 - - . | . . C6 Bb5 | A5 - F5 -',
  'G5 - - Bb5 | D6 - - C6 | Bb5 - A5 G5 | A5 - - .',
  'A5 - - G5 | E5 - - . | . . E5 G5 | A5 - C#6 -',
  // Octave-up tragic lift!
  'D6 - - A5 | Bb5 - - A5 | - - - . | . . G5 F5',
  'F5 - - G5 | A5 - - . | . . G5 F5 | D5 - F5 -',
  'C6 - - A5 | F5 - - A5 | C6 - - D6 | C6 - A5 -',
  'E5 - - A5 | C#6 - - . | . . Bb5 A5 | G5 - E5 -',

  // Phase II — Night Spirit / ALL CAPS (13-20): Bb | C | Dm | Dm | Bb | C | Gm | A
  // Pure LUSTRE hypnotic, aching, freezing, soaring trance melody!
  'F6 - - E6 | D6 - - C6 | A5 - - . | . . Bb5 C6',
  'D6 - - C6 | G5 - - . | . . A5 C6 | E6 - - .',
  'F6 - - E6 | D6 - - A5 | F5 - - A5 | D6 - - .',
  'D6 - - C6 | A5 - - . | . . G5 A5 | C6 - - .',
  'F6 - - E6 | D6 - - C6 | A5 - - C6 | D6 - - .',
  'E6 - - D6 | C6 - - G5 | E5 - - G5 | C6 - - .',
  'D6 - - C6 | Bb5 - - G5 | Bb5 - - C6 | D6 - - .',
  'C#6 - - A5 | E6 - - C#6 | A5 - - G5 | E5 - - .',

  // Break — Ashes of Lowercase (21-24): rests while bass, beat, arps & starry menu hook breathe!
  '.', '.', '.', '.',

  // Finale — Eternal Reign (25-32): Dm | Bb | F | C | Bb | Gm | A | A
  // Relentless atmospheric black-metal chiptune climax!
  'D6 - - A5 | Bb5 - - A5 | - - G5 F5 | E5 - F5 G5',
  'A5 - - Bb5 | D6 - - C6 | Bb5 - - A5 | F5 - - .',
  'C6 - - A5 | F5 - - A5 | C6 - - D6 | C6 - - .',
  'E6 - - D6 | C6 - - G5 | C6 - - D6 | E6 - - .',
  'F6 - - E6 | D6 - - C6 | Bb5 - - C6 | D6 - - .',
  'D6 - - C6 | Bb5 - - G5 | A5 - - Bb5 | D6 - - .',
  'C#6 - - A5 | E6 - - C#6 | Bb5 - - A5 | G5 - E5 -',
  'A5 - - G5 | E5 - - C#5 | E5 - - . | . . . .',
];

// --- Starry Cold Bell / Triangle (Lustre frost-keyboard + exact 00-menu.ogg hook!) ---
const starBellBars = [
  // Intro (1-4): iconic 00-menu hook (D -> A -> Bb -> A) shimmering over arps!
  'D5 - - . | A5 - - . | Bb5 - - . | A5 - - .',
  'F5 - - . | A5 - - . | Bb5 - - . | D6 - - .',
  'G5 - - . | Bb5 - - . | D6 - - . | Bb5 - - .',
  'A5 - - . | C#6 - - . | E6 - - . | . . . .',

  // Phase I (5-12): rests so main lead cuts cleanly
  '.', '.', '.', '.', '.', '.', '.', '.',

  // Phase II — Night Spirit (13-20): hypnotic Lustre high twinkling counter-melody!
  'D6 - . . | A6 - . . | F6 - . . | D6 - . .',
  'E6 - . . | G6 - . . | E6 - . . | C6 - . .',
  'F6 - . . | A6 - . . | F6 - . . | D6 - . .',
  'A5 - . . | D6 - . . | F6 - . . | A6 - . .',
  'D6 - . . | A6 - . . | F6 - . . | D6 - . .',
  'E6 - . . | G6 - . . | E6 - . . | C6 - . .',
  'D6 - . . | G6 - . . | D6 - . . | Bb5 - . .',
  'E6 - . . | A6 - . . | G6 - . . | E6 - . .',

  // Break (21-24): lonely starry menu hook returns in the calm before the final storm!
  'D5 - - . | A5 - - . | Bb5 - - . | A5 - - .',
  'F5 - - . | A5 - - . | Bb5 - - . | D6 - - .',
  'G5 - - . | Bb5 - - . | D6 - - . | Bb5 - - .',
  'A5 - - . | C#6 - - . | E6 - - . | . . . .',

  // Finale (25-32): high crystalline Lustre bell soaring above the double-kick surge!
  'A6 - . . | . . . . | F6 - . . | . . . .',
  'Bb6 - . . | . . . . | F6 - . . | . . . .',
  'A6 - . . | . . . . | F6 - . . | . . . .',
  'G6 - . . | . . . . | E6 - . . | . . . .',
  'F6 - . . | . . . . | D6 - . . | . . . .',
  'G6 - . . | . . . . | D6 - . . | . . . .',
  'E6 - . . | . . . . | C#6 - . . | . . . .',
  'A6 - . . | . . . . | E6 - . . | . . . .',
];

// --- Thin 0.125 Pulse Shimmering 16th-Note Arp (exact 00-menu.js [0 2 4 7 9 7 4 2]*2 pattern!) ---
const arpDm = 'D4 F4 A4 D5 | E5 D5 A4 F4 | D4 F4 A4 D5 | E5 D5 A4 F4';
const arpBb = 'Bb3 D4 F4 Bb4 | C5 Bb4 F4 D4 | Bb3 D4 F4 Bb4 | C5 Bb4 F4 D4';
const arpGm = 'G3 Bb3 D4 G4 | A4 G4 D4 Bb3 | G3 Bb3 D4 G4 | A4 G4 D4 Bb3';
const arpA  = 'A3 C#4 E4 A4 | Bb4 A4 E4 C#4 | A3 C#4 E4 A4 | Bb4 A4 E4 C#4';
const arpF  = 'F3 A3 C4 F4 | G4 F4 C4 A3 | F3 A3 C4 F4 | G4 F4 C4 A3';
const arpC  = 'C4 E4 G4 C5 | D5 C5 G4 E4 | C4 E4 G4 C5 | D5 C5 G4 E4';

const arpBars = [
  // Intro (1-4)
  arpDm, arpBb, arpGm, arpA,
  // Phase I (5-12)
  arpDm, arpBb, arpGm, arpA,
  arpDm, arpBb, arpF, arpA,
  // Phase II (13-20): mutes cleanly so buzzy stabs & Lustre tremolo wall take center stage!
  '.', '.', '.', '.', '.', '.', '.', '.',
  // Break (21-24): sparkles back in!
  arpDm, arpBb, arpGm, arpA,
  // Finale (25-32): mutes for massive stabs + wall climax, returns bar 32 to link seamlessly to intro!
  '.', '.', '.', '.', '.', '.', '.', arpA,
];

// --- Exact 00-menu.js Fast Buzzy Square Chord Stabs (in Phase II & Finale!) ---
const st = sym => `${sym} - . ${sym} | - . ${sym} . | ${sym} - . ${sym} | - . ${sym} .`;
const stabBars = [
  '.', '.', '.', '.',
  '.', '.', '.', '.', '.', '.', '.', '.',
  st('Bb'), st('C'), st('Dm'), st('Dm'),
  st('Bb'), st('C'), st('Gm'), st('A'),
  '.', '.', '.', '.',
  st('Dm'), st('Bb'), st('F'), st('C'),
  st('Bb'), st('Gm'), st('A'), 'A - . A | - . . . | . . . . | . . . .',
];

// --- Lustre Cold Atmospheric Tremolo Wall (wide freezing atmo-black guitar-synth haze!) ---
const hold = sym => `${sym} - - - | - - - - | - - - - | - - - -`;
const wallBars = [
  // Subtle cold citadel fog in intro
  'Dm_ - - - | - - - - | - - - - | - - - -',
  'Bb_ - - - | - - - - | - - - - | - - - -',
  'Gm_ - - - | - - - - | - - - - | - - - -',
  'A_ - - - | - - - - | - - - - | - - - .',
  // Phase I: breathes softly bars 5-8, builds subtly bars 9-12
  '.', '.', '.', '.',
  'Dm_ - - - | - - - - | - - - - | - - - -',
  'Bb_ - - - | - - - - | - - - - | - - - -',
  'F_ - - - | - - - - | - - - - | - - - -',
  'A_ - - - | - - - - | - - - - | - - - .',
  // Phase II — Night Spirit: FULL FREEZING LUSTRE WALL BLOOM!
  hold('Bb'), hold('C'), hold('Dm'), hold('Dm'),
  hold('Bb'), hold('C'), hold('Gm'), 'A - - - | - - - - | - - - - | - - - .',
  // Break (21-24): drops out for huge dynamic release!
  '.', '.', '.', '.',
  // Finale — Eternal Reign: MASSIVE FULL WALL!
  hold('Dm'), hold('Bb'), hold('F'), hold('C'),
  hold('Bb'), hold('Gm'), hold('A'), 'A - - - | - - - - | - - - - | - - - .',
];

// --- Exact 00-menu.ogg Resonant Snappy Pulse Bass ---
const longB  = (r, o) => `${r} - - - | - - - - | - - . . | ${r} - ${o} -`;
const driveB = (r, o, f) => `${r} . ${r} ${o} | . ${r} ${o} . | ${r} . ${r} ${o} | . ${f} ${o} .`;
const gallB  = (r, o) => `${r} ${r} ${o} ${r} | ${r} ${o} ${r} ${r} | ${r} ${r} ${o} ${r} | ${r} ${o} ${r} ${o}`;

const bassBars = [
  // Intro (1-4): deep moody notes -> building bar 4
  longB('D2', 'D3'), longB('Bb1', 'Bb2'), longB('G1', 'G2'),
  'A1 - - - | . . A1 A2 | A1 . C#2 . | E2 . A2 .',
  // Phase I (5-12): exact 00-menu full-time driving groove!
  driveB('D2', 'D3', 'A2'), driveB('Bb1', 'Bb2', 'F2'), driveB('G1', 'G2', 'D2'), driveB('A1', 'A2', 'E2'),
  driveB('D2', 'D3', 'A2'), driveB('Bb1', 'Bb2', 'F2'), driveB('F1', 'F2', 'C2'), driveB('A1', 'A2', 'E2'),
  // Phase II — Night Spirit (13-20): relentless hypnotic 16th-note pulse!
  gallB('Bb1', 'Bb2'), gallB('C2', 'C3'), gallB('D2', 'D3'), gallB('D2', 'D3'),
  gallB('Bb1', 'Bb2'), gallB('C2', 'C3'), gallB('G1', 'G2'),
  'A1 A1 A2 A1 | A1 A2 C#2 E2 | A1 A1 A2 A1 | G2 E2 C#2 A1',
  // Break (21-24): half-time brooding pulse + turnaround run!
  'D2 . . . | . . D2 . | . . . D2 | D3 . D2 .',
  'Bb1 . . . | . . Bb1 . | . . . Bb1 | Bb2 . Bb1 .',
  'G1 . . . | . . G1 . | . . . G1 | G2 . G1 .',
  'A1 . A1 A2 | . A1 A2 . | A1 C#2 E2 G2 | A2 G2 E2 C#2',
  // Finale — Eternal Reign (25-32): unstoppable driving bass + seamless bar 32 turnaround!
  gallB('D2', 'D3'), gallB('Bb1', 'Bb2'), gallB('F1', 'F2'), gallB('C2', 'C3'),
  gallB('Bb1', 'Bb2'), gallB('G1', 'G2'), gallB('A1', 'A2'),
  'A1 . A1 A2 | . A1 A2 . | A1 C#2 E2 A2 | G2 E2 C#2 A1',
];

// --- Crisp 00-menu.ogg Tight Chiptune Drums + Atmospheric Black-Metal Ride & Double-Kick Finale ---
const fullK  = 'K . . K | . . K . | . . K . | . K . .';
const driveK = 'H . K K | . . K . | H . K K | . K . .';
const dblK   = 'H K K K | . K K K | H K K K | . K K .';
const halfK  = 'H . . . | . . K . | . . . K | . . . .';
const backS  = '. . . . | S . . . | . . . . | S . . .';
const halfS  = '. . . . | . . . . | S . . . | . . . .';

const kickLane = [
  '.', '.', '.', 'K . . . | . . . . | K . . . | K . K .',
  fullK, fullK, fullK, fullK, fullK, fullK, fullK, fullK,
  driveK, driveK, driveK, driveK, driveK, driveK, driveK, driveK,
  halfK, halfK, halfK, fullK,
  dblK, driveK, dblK, driveK,
  dblK, driveK, dblK, fullK,
];

const snareLane = [
  '.', '.', '.', '. . . . | . . . . | . . S . | t1 t2 t3 t4',
  backS, backS, backS, '. . . . | S . . . | . . S . | S . S S',
  backS, backS, backS, '. . . . | S . . . | t1 t2 t3 t4 | S . . .',
  backS, backS, backS, backS,
  backS, backS, backS, '. . . . | S . . . | t1 t1 t2 t2 | t3 t4 S .',
  halfS, halfS, halfS, '. . . . | S . . S | . S . . | t1 t2 t3 t4',
  backS, backS, backS, '. . . . | S . . . | . . S . | t1 t2 t3 t4',
  backS, backS, backS, '. . . . | S . . . | t1 t1 t2 t2 | t3 t4 S .',
];

const hat8  = 'h . h_ . | h . h_ . | h . h_ . | h . h_ .';
const hat16 = 'h h_ h h_ | h h_ h h_ | h h_ h h_ | h h_ h h_';
const ride8 = 'd . d_ . | d . d_ . | d . d_ . | d . d_ .';

const hatLane = [
  hat8, hat8, hat8, hat8,
  'C h_ h h_ | h h_ h h_ | h h_ h h_ | h h_ h h_', hat16, hat16, hat16,
  'C h_ h h_ | h h_ h h_ | h h_ h h_ | h h_ h h_', hat16, hat16, hat16,
  'C h_ h h_ | h h_ h h_ | h h_ h h_ | h h_ h h_', hat16, hat16, hat16,
  'C h_ h h_ | h h_ h h_ | h h_ h h_ | h h_ h h_', hat16, hat16, hat16,
  'C h_ h h_ | h h_ h h_ | h h_ h h_ | h h_ h h_', hat16, hat16, hat16,
  'C h_ h h_ | h h_ h h_ | h h_ h h_ | h h_ h h_', hat16, hat16, hat16,
  'C h_ h h_ | h h_ h h_ | h h_ h h_ | h h_ h h_', hat16, hat16, hat16,
];

const rideLane = [
  '.', '.', '.', '.',
  '.', '.', '.', '.', '.', '.', '.', '.',
  ride8, ride8, ride8, ride8, ride8, ride8, ride8, ride8,
  '.', '.', '.', '.',
  ride8, ride8, ride8, ride8, ride8, ride8, ride8, ride8,
];

export default {
  id: '10-caps-lord',
  title: 'X - THE CAPS LORD - "ASHES OF THE CROWN"',
  info: 'chiptune / atmospheric boss: D minor & harmonic minor, 118 bpm (00-menu palette + Lustre tremolo wall)',
  bpm,
  bars,
  targetLoudDb: -17.0,
  delayStepsL: 3,
  delayStepsR: 3,
  delayFeedback: 0.38,
  reverbDecay: 0.78,
  reverbWet: 0.38,
  sections: [
    { name: 'Cold Citadel', bar: 1 },
    { name: 'Phase I: Crown', bar: 5 },
    { name: 'Phase II: Night Spirit', bar: 13 },
    { name: 'Ashes Break', bar: 21 },
    { name: 'Eternal Reign', bar: 25 },
  ],
  drums: {
    gain: 1.06,
    kickHz: 55, // exact 00-menu.ogg kick pitch!
    lanes: [kickLane, snareLane, hatLane, rideLane],
  },
  channels: [
    {
      id: 'lead',
      name: 'Pulse Lead',
      type: 'pulse',
      bars: leadBars,
      pwByBar: b => ((b % bars) < 12 ? 0.25 : 0.5),
      attack: 0.005,
      decay: 0.10,
      sustain: 0.78,
      release: 0.06,
      vibRate: 5.6,
      vibDepth: 0.15,
      vibDelay: 0.14,
      hpf: 210,
      lpf: 8600,
      pan: 0.0,
      gain: 0.46,
      delaySend: 0.32,
      reverbSend: 0.26,
    },
    {
      id: 'starBell',
      name: 'Starry Bell Hook',
      type: 'starBell',
      bars: starBellBars,
      attack: 0.006,
      decay: 0.34,
      sustain: 0.42,
      release: 0.24,
      vibRate: 5.0,
      vibDepth: 0.10,
      vibDelay: 0.18,
      hpf: 280,
      lpf: 6200,
      pan: 0.18,
      gain: 0.29,
      delaySend: 0.48,
      reverbSend: 0.52,
    },
    {
      id: 'arp',
      name: '12.5% Shimmer Arp',
      type: 'pulse',
      pw: 0.125,
      bars: arpBars,
      attack: 0.003,
      decay: 0.09,
      sustain: 0.30,
      release: 0.04,
      hpf: 300,
      lpf: 8200,
      pan: -0.35,
      gain: 0.22,
      delaySend: 0.42,
      reverbSend: 0.28,
    },
    {
      id: 'stabs',
      name: 'Buzz Chord Stabs',
      kind: 'chord',
      mode: 'buzzStab',
      baseOctave: 4,
      arpRate: 44,
      pw: 0.5,
      bars: stabBars,
      attack: 0.003,
      decay: 0.10,
      sustain: 0.72,
      release: 0.03,
      hpf: 320,
      lpf: 6800,
      pan: 0.44,
      gain: 0.20,
      duck: 0.25,
    },
    {
      id: 'tremWall',
      name: 'Lustre Tremolo Wall',
      kind: 'chord',
      mode: 'tremWall',
      baseOctave: 3,
      tremDepth: 0.25,
      grit: 1.6,
      bars: wallBars,
      attack: 0.14,
      decay: 0.28,
      sustain: 0.85,
      release: 0.32,
      hpf: 300,
      lpf: 2600,
      lpQ: 0.75,
      gain: 0.29,
      duck: 0.32,
      reverbSend: 0.68,
    },
    {
      id: 'bass',
      name: 'Resonant Pulse Bass',
      type: 'menuBass',
      pw: 0.4,
      bars: bassBars,
      attack: 0.003,
      decay: 0.18,
      sustain: 0.62,
      release: 0.04,
      lpf: 380,
      lpEnv: 1400,
      lpDecay: 0.13,
      lpQ: 4.6,
      hpf: 34,
      pan: 0.0,
      gain: 0.86,
      duck: 0.22,
    },
  ],
};
