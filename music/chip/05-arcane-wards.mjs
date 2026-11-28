// SHIFT & SORCERY - V - THE ARCANE WARDS - "night wards"
// Starlit Chiptune x Atmospheric Black-Metal (00-menu.ogg palette + Lustre melancholy)
// Key: C minor / C harmonic minor | 100 BPM | 28 bars (67.2 s seamless loop)
//
// Who plays (kept clean and spacious, just like 00-menu.ogg):
//   - pulse lead (0.25 thin in theme, 0.5 full in second strain) with dotted-eighth delay
//   - thin 0.125 pulse shimmering 16th arpeggios & fast buzzy square chord stabs (they take turns)
//   - starry cold triangle-bell melody (Lustre-inspired frost keyboard)
//   - cold wide-stereo atmospheric tremolo synth wall (Lustre shoegaze/atmo-black haze)
//   - resonant snappy pulse bass (00-menu.ogg style) & crisp triangle-kick / white-noise drums
//
// Form (28 bars, 67.2 s):
//   Bars  1-4  : Intro — shimmering 12.5% arps, starry hook, long bass, cold night haze
//   Bars  5-12 : Theme A — half-time groove (00-menu feel), melancholic melody (low then octave up)
//   Bars 13-20 : Strain B — full-time Lustre bloom: wide tremolo wall, buzzy stabs, soaring trance tune
//   Bars 21-24 : Break — bass, beat, arps, and the starry hook alone, plus a clean tom fill
//   Bars 25-28 : Coda — final hypnotic 4-bar statement gliding seamlessly back into the intro

const bpm = 100;
const bars = 28;

// --- Lead: Clean 00-menu.ogg Pulse Wave (0.25 in bars 1-12, 0.5 in bars 13-28) ---
const leadBars = [
  // Intro (1-4): lets starry bell & arps open the night sky
  '.', '.', '.', '.',

  // Theme A — Half-time melancholic groove (5-12): Cm | Ab | Fm | G | Cm | Ab | Eb | Bb
  'C5 - G5 - | Ab5 - - G5 | - - - . | . . Eb5 F5',
  'G5 - - Ab5 | C6 - - . | . . Bb5 Ab5 | G5 - Eb5 -',
  'F5 - - Ab5 | C6 - - Bb5 | Ab5 - G5 F5 | G5 - - .',
  'G5 - - F5 | D5 - - . | . . D5 F5 | G5 - B5 -',
  // Octave-up lift (exact 00-menu emotional arc!)
  'C6 - - G5 | Ab5 - - G5 | - - - . | . . Eb5 F5',
  'G5 - - Eb5 | C5 - - . | . . Eb5 G5 | Ab5 - G5 -',
  'Bb5 - - G5 | Eb5 - - G5 | Bb5 - - C6 | Bb5 - G5 -',
  'F5 - - D5 | Bb4 - - D5 | F5 - - . | . . . .',

  // Strain B — Full-time Lustre Trance (13-20): Ab | Bb | Cm | Cm | Ab | Bb | Gm | G
  // Hypnotic, aching, wide-interval soaring melody!
  'Eb6 - - D6 | C6 - - Bb5 | G5 - - . | . . Ab5 Bb5',
  'C6 - - Bb5 | F5 - - . | . . G5 Bb5 | D6 - - .',
  'Eb6 - - D6 | C6 - - G5 | Eb5 - - G5 | C6 - - .',
  'C6 - - Bb5 | G5 - - . | . . F5 G5 | Bb5 - - .',
  'Eb6 - - D6 | C6 - - Bb5 | G5 - - Bb5 | C6 - - .',
  'D6 - - C6 | Bb5 - - F5 | D5 - - F5 | Bb5 - - .',
  'Bb5 - - A5 | G5 - - D5 | G5 - - A5 | Bb5 - - .',
  'B5 - - G5 | D6 - - B5 | G5 - - F5 | D5 - - .',

  // Break (21-24): rests so bass, drums & starry bell groove alone (exact 00-menu breather!)
  '.', '.', '.', '.',

  // Final Hypnotic Return (25-28): Cm | Ab | Fm | G
  'C6 - - G5 | Ab5 - - G5 | - - Eb5 D5 | C5 - Eb5 G5',
  'Ab5 - - G5 | Eb5 - - C5 | Eb5 - - G5 | Ab5 - G5 -',
  'F5 - - Ab5 | C6 - - Bb5 | Ab5 - G5 F5 | G5 - - .',
  'G5 - - F5 | D5 - - B4 | D5 - - . | . . . .',
];

// --- Starry Cold Bell / Triangle (Lustre frost-keyboard + 00-menu.ogg `box` hook!) ---
const starBellBars = [
  // Intro (1-4): cold starry hook (C -> G -> Ab -> G) floating over arps!
  'C5 - - . | G5 - - . | Ab5 - - . | G5 - - .',
  'Eb5 - - . | G5 - - . | Ab5 - - . | C6 - - .',
  'Bb5 - - . | G5 - - . | Eb5 - - . | G5 - - .',
  'F5 - - . | D5 - - . | Bb4 - - . | D5 - - .',

  // Theme A (5-12): rests to leave lead crystal clear
  '.', '.', '.', '.', '.', '.', '.', '.',

  // Strain B (13-20): hypnotic Lustre twinkling high counter-melody (simple, freezing, transcendent!)
  'C6 - . . | G6 - . . | Eb6 - . . | C6 - . .',
  'D6 - . . | F6 - . . | D6 - . . | Bb5 - . .',
  'Eb6 - . . | G6 - . . | Eb6 - . . | C6 - . .',
  'G5 - . . | C6 - . . | Eb6 - . . | G6 - . .',
  'C6 - . . | G6 - . . | Eb6 - . . | C6 - . .',
  'D6 - . . | F6 - . . | D6 - . . | Bb5 - . .',
  'D6 - . . | G6 - . . | D6 - . . | Bb5 - . .',
  'D6 - . . | G6 - . . | F6 - . . | D6 - . .',

  // Break (21-24): lonely starry menu hook returns!
  'C5 - - . | G5 - - . | Ab5 - - . | G5 - - .',
  'Eb5 - - . | G5 - - . | Ab5 - - . | C6 - - .',
  'F5 - - . | Ab5 - - . | C6 - - . | Ab5 - - .',
  'G5 - - . | B5 - - . | D6 - - . | . . . .',

  // Final Return (25-28): gentle high starlight chime
  'G6 - . . | . . . . | Eb6 - . . | . . . .',
  'Ab6 - . . | . . . . | Eb6 - . . | . . . .',
  'F6 - . . | . . . . | C6 - . . | . . . .',
  'G6 - . . | . . . . | D6 - . . | . . . .',
];

// --- Thin 0.125 Pulse Shimmering 16th-Note Arp (exact 00-menu.js [0 2 4 7 9 7 4 2]*2 pattern!) ---
const arpCm = 'C4 Eb4 G4 C5 | D5 C5 G4 Eb4 | C4 Eb4 G4 C5 | D5 C5 G4 Eb4';
const arpAb = 'Ab3 C4 Eb4 Ab4 | Bb4 Ab4 Eb4 C4 | Ab3 C4 Eb4 Ab4 | Bb4 Ab4 Eb4 C4';
const arpEb = 'Eb4 G4 Bb4 Eb5 | F5 Eb5 Bb4 G4 | Eb4 G4 Bb4 Eb5 | F5 Eb5 Bb4 G4';
const arpBb = 'Bb3 D4 F4 Bb4 | C5 Bb4 F4 D4 | Bb3 D4 F4 Bb4 | C5 Bb4 F4 D4';
const arpFm = 'F3 Ab3 C4 F4 | G4 F4 C4 Ab3 | F3 Ab3 C4 F4 | G4 F4 C4 Ab3';
const arpG  = 'G3 B3 D4 G4 | Ab4 G4 D4 B3 | G3 B3 D4 G4 | Ab4 G4 D4 B3';

const arpBars = [
  // Intro (1-4)
  arpCm, arpAb, arpEb, arpBb,
  // Theme A (5-12)
  arpCm, arpAb, arpFm, arpG,
  arpCm, arpAb, arpEb, arpBb,
  // Strain B (13-20): mutes cleanly so buzzy stabs & Lustre tremolo wall take over! (exact 00-menu discipline)
  '.', '.', '.', '.', '.', '.', '.', '.',
  // Break (21-24) & Coda (25-28): arps sparkle back in!
  arpCm, arpAb, arpFm, arpG,
  arpCm, arpAb, arpFm, arpG,
];

// --- Exact 00-menu.js Fast Buzzy Square Chord Stabs (ONLY in Strain B!) ---
const st = sym => `${sym} - . ${sym} | - . ${sym} . | ${sym} - . ${sym} | - . ${sym} .`;
const stabBars = [
  '.', '.', '.', '.',
  '.', '.', '.', '.', '.', '.', '.', '.',
  st('Ab'), st('Bb'), st('Cm'), st('Cm'),
  st('Ab'), st('Bb'), st('Gm'), st('G'),
  '.', '.', '.', '.',
  '.', '.', '.', '.',
];

// --- Lustre Cold Atmospheric Tremolo Wall (wide freezing shoegaze/atmo-black haze!) ---
const hold = sym => `${sym} - - - | - - - - | - - - - | - - - -`;
const wallBars = [
  // Subtle cold night haze in intro (bars 1-4)
  `${'Cm_'} - - - | - - - - | - - - - | - - - -`,
  `${'Ab_'} - - - | - - - - | - - - - | - - - -`,
  `${'Eb_'} - - - | - - - - | - - - - | - - - -`,
  `${'Bb_'} - - - | - - - - | - - - - | - - - .`,
  // Softly absent bars 5-8 so half-time verse breathes super cleanly like 00-menu, blooms subtly bars 9-12!
  '.', '.', '.', '.',
  'Cm_ - - - | - - - - | - - - - | - - - -',
  'Ab_ - - - | - - - - | - - - - | - - - -',
  'Eb_ - - - | - - - - | - - - - | - - - -',
  'Bb_ - - - | - - - - | - - - - | - - - .',
  // Full freezing Lustre bloom in Strain B (13-20)!
  hold('Ab'), hold('Bb'), hold('Cm'), hold('Cm'),
  hold('Ab'), hold('Bb'), hold('Gm'), 'G - - - | - - - - | - - - - | - - - .',
  // Drops out in Break (21-24) for dynamic contrast, returns in Coda (25-28)!
  '.', '.', '.', '.',
  hold('Cm'), hold('Ab'), hold('Fm'), 'G - - - | - - - - | - - - - | - - - .',
];

// --- Exact 00-menu.ogg Resonant Snappy Pulse Bass ---
const longB = (r, o) => `${r} - - - | - - - - | - - . . | ${r} - ${o} -`;
const halfB = (r, o) => `${r} . . . | . . ${r} . | . . . ${r} | ${o} . ${r} .`;
const fullB = (r, o, f) => `${r} . ${r} ${o} | . ${r} ${o} . | ${r} . ${r} ${o} | . ${f} ${o} .`;

const bassBars = [
  // Intro (1-4): long moody bass notes
  longB('C2', 'C3'), longB('Ab1', 'Ab2'), longB('Eb2', 'Eb3'), longB('Bb1', 'Bb2'),
  // Theme A (5-12): half-time groove (exact 00-menu.js pattern!)
  halfB('C2', 'C3'), halfB('Ab1', 'Ab2'), halfB('F1', 'F2'), halfB('G1', 'G2'),
  halfB('C2', 'C3'), halfB('Ab1', 'Ab2'), halfB('Eb2', 'Eb3'), halfB('Bb1', 'Bb2'),
  // Strain B (13-20): full-time driving bass (exact 00-menu.js energy!)
  fullB('Ab1', 'Ab2', 'Eb2'), fullB('Bb1', 'Bb2', 'F2'), fullB('C2', 'C3', 'G2'), fullB('C2', 'C3', 'G2'),
  fullB('Ab1', 'Ab2', 'Eb2'), fullB('Bb1', 'Bb2', 'F2'), fullB('G1', 'G2', 'D2'), fullB('G1', 'G2', 'D2'),
  // Break (21-24): busy funky-dark groove + bar 24 turnaround run
  fullB('C2', 'C3', 'G2'), fullB('Ab1', 'Ab2', 'Eb2'), fullB('F1', 'F2', 'C2'),
  'G1 . G1 G2 | . G1 G2 . | G1 B1 D2 F2 | G2 F2 D2 B1',
  // Coda (25-28): driving final groove + seamless loop turnaround!
  fullB('C2', 'C3', 'G2'), fullB('Ab1', 'Ab2', 'Eb2'), fullB('F1', 'F2', 'C2'),
  'G1 . G1 G2 | . G1 G2 . | G1 A1 B1 D2 | G2 D2 B1 G1',
];

// --- Exact 00-menu.ogg Tight Clean Chiptune Drums + Atmospheric Ride in Strain B ---
const halfK = 'K . . . | . . K . | . . . K | . . . .';
const fullK = 'K . . K | . . K . | . . K . | . K . .';
const halfS = '. . . . | . . . . | S . . . | . . . .';
const backS = '. . . . | S . . . | . . . . | S . . .';

const kickSnare = [
  // Intro (1-4)
  '.', '.', '.', '.',
  // Theme A (5-12): half-time groove (snare on beat 3, exact 00-menu feel!)
  halfK, halfK, halfK, halfK, halfK, halfK, halfK, halfK,
  // Strain B (13-20): full-time driving groove!
  fullK, fullK, fullK, fullK, fullK, fullK, fullK, fullK,
  // Break (21-24) & Coda (25-28)
  fullK, fullK, fullK, fullK,
  fullK, fullK, fullK, fullK,
];

const snaresAndToms = [
  '.', '.', '.', '. . . . | . . . . | . . . . | . . S_ S',
  halfS, halfS, halfS, halfS, halfS, halfS, halfS, '. . . . | . . . . | S . . . | S . S S',
  backS, backS, backS, backS, backS, backS, backS, '. . . . | S . . . | . . S . | t1 t2 t3 t4',
  backS, backS, backS, '. . . . | S . . S | . S . . | t1 t2 t3 t4',
  backS, backS, backS, '. . . . | S . . . | t1 t1 t2 t2 | t3 t4 S .',
];

const hat8  = 'h . h_ . | h . h_ . | h . h_ . | h . h_ .';
const hat16 = 'h h_ h h_ | h h_ h h_ | h h_ h h_ | h h_ h h_';
const ride8 = 'd . d_ . | d . d_ . | d . d_ . | d . d_ .';

const hats = [
  hat8, hat8, hat8, hat8,
  'C h_ h h_ | h h_ h h_ | h h_ h h_ | h h_ h h_', hat16, hat16, hat16,
  hat16, hat16, hat16, hat16,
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
  ride8, ride8, ride8, ride8,
];

export default {
  id: '05-arcane-wards',
  title: 'V - THE ARCANE WARDS - "night wards"',
  info: 'chiptune / atmospheric: C minor & harmonic minor, 100 bpm (00-menu palette + Lustre shimmer)',
  bpm,
  bars,
  targetLoudDb: -17.0,
  delayStepsL: 3,
  delayStepsR: 3,
  delayFeedback: 0.40,
  reverbDecay: 0.78,
  reverbWet: 0.36,
  sections: [
    { name: 'Intro', bar: 1 },
    { name: 'Theme A', bar: 5 },
    { name: 'Lustre Strain B', bar: 13 },
    { name: 'Starlit Break', bar: 21 },
    { name: 'Coda', bar: 25 },
  ],
  drums: {
    gain: 1.02,
    kickHz: 55, // a1 = 55 Hz just like 00-menu.ogg!
    lanes: [kickSnare, snaresAndToms, hats, rideLane],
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
      sustain: 0.76,
      release: 0.06,
      vibRate: 5.5,
      vibDepth: 0.14,
      vibDelay: 0.14,
      hpf: 210,
      lpf: 8800,
      pan: 0.0,
      gain: 0.45,
      delaySend: 0.34,
      reverbSend: 0.24,
    },
    {
      id: 'starBell',
      name: 'Starry Bell Hook',
      type: 'starBell',
      bars: starBellBars,
      attack: 0.006,
      decay: 0.32,
      sustain: 0.42,
      release: 0.22,
      vibRate: 5.0,
      vibDepth: 0.10,
      vibDelay: 0.18,
      hpf: 280,
      lpf: 6400,
      pan: 0.18,
      gain: 0.29,
      delaySend: 0.48,
      reverbSend: 0.50,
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
      arpRate: 40,
      pw: 0.5,
      bars: stabBars,
      attack: 0.003,
      decay: 0.10,
      sustain: 0.72,
      release: 0.03,
      hpf: 320,
      lpf: 6800,
      pan: 0.42,
      gain: 0.20,
      duck: 0.24,
    },
    {
      id: 'tremWall',
      name: 'Lustre Tremolo Wall',
      kind: 'chord',
      mode: 'tremWall',
      baseOctave: 3,
      tremDepth: 0.24,
      grit: 1.5,
      bars: wallBars,
      attack: 0.16,
      decay: 0.30,
      sustain: 0.85,
      release: 0.35,
      hpf: 320,
      lpf: 2500,
      lpQ: 0.75,
      gain: 0.27,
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
      decay: 0.20,
      sustain: 0.60,
      release: 0.04,
      lpf: 380,
      lpEnv: 1350,
      lpDecay: 0.14,
      lpQ: 4.5,
      hpf: 34,
      pan: 0.0,
      gain: 0.86,
      duck: 0.22,
    },
  ],
};
