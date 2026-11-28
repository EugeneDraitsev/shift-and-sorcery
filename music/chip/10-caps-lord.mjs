// SHIFT & SORCERY - X - THE CAPS LORD - "THRONE OF CAPS"
// Dark Gothic Dungeon-Synth Boss Chiptune: D harmonic minor / A Phrygian Dominant | 122 BPM | 32 bars (63.0 s)
//
// Voices: cathedral pipe organ, haunting dungeon choir ("Aah"), cold baroque harpsichord toccata,
//         tolling tubular bell, menacing dark-filtered gothic pulse lead, dark VRC6 harmony,
//         haunted music-box triangle hook, crushing Moog-chip bass, war-drums & timpani in stone reverb.
//
// Form:
//   Bars  1-4  : "The Lich Awakens" — tolling bell, massive cathedral organ blows, toccata & war-drums
//   Bars  5-12 : Phase I — "March of the CAPS LORD" (Dm | Bb | Gm | A7 — dark battle twist of menu motif!)
//   Bars 13-20 : Phase II — "Wrath of the Citadel" (A Phrygian Dominant: A | Bb | Gm | A | Dm | Bb | Edim | A7)
//   Bars 21-24 : Breakdown — "The Silent Key" (lowercase breath: organ pedal, heartbeat, menu hook, wind swell)
//   Bars 25-32 : Finale — "ALL CAPS: Eternal Lich" (maximum gothic cathedral choir + organ + twin-lead fury!)

const bpm = 122;
const bars = 32;

// --- Lead: Menacing Dark-Filtered Gothic Pulse-Reed (rich brooding D4-A5 range, zero shrillness!) ---
const leadBars = [
  // Intro (1-4): lets cathedral organ, bell & toccata strike fear, rises darkly on bar 4
  '.', '.', '.',
  '. . . . | . . . . | A4 . C#5 . | E5 G5 A5 C#6',

  // Phase I — March of the CAPS LORD (5-12): Dm | Bb | Gm | A7 | Dm | Bb | Edim | A7
  // Heavy, menacing dark battle transformation of 00-menu's D -> A -> Bb -> A!
  'D5! - A5 - | Bb5! - - A5 | - - G5 F5 | E5 - F5 G5',
  'F5! - - D5 | Bb4 - - . | . Bb4 D5 F5 | A5 - G5 F5',
  'G5! - D5 - | Bb5! - A5 G5 | F5 - E5 D5 | E5 - - .',
  'C#5>E5! - - A5 | G5 - F5 E5 | C#5 - E5 G5 | A5! - . .',
  'A5! - . D5 | F5 - A5 - | Bb5! - A5 G5 | F5 - - .',
  'Bb5! - . F5 | A5 - G5 F5 | D5 - F5 Bb5 | A5 - G5 -',
  'G5! - . E5 | C#5 - E5 G5 | Bb5! - A5 G5 | E5 - . .',
  'A5! - - G5 | E5 - C#5 - | E5 - A5 - | C#6! - . .',

  // Phase II — Wrath of the Citadel (13-20): A | Bb | Gm | A | Dm | Bb | Edim | A7
  // Sinister A Phrygian Dominant (home chord A major sounds dark & cursed!)
  'E5! - . A5 | Bb5 - A5 G5 | E5 - C#5 E5 | A5 - - .',
  'F5! - . Bb5 | A5 - G5 F5 | D5 - F5 Bb5 | A5 - G5 -',
  'G5! - . Bb5 | D6 - C6 Bb5 | A5 - G5 F5 | G5 - Bb5 -',
  'A5! - . E5 | G5 - F5 E5 | C#5 - E5 G5 | A5! - . .',
  'D6! - - C6 | Bb5 - - A5 | F5 - A5 D6 | C6 - A5 -',
  'Bb5! - - A5 | G5 - - F5 | D5 - F5 Bb5 | A5 - G5 F5',
  'G5! - . Bb5 | C#6 - Bb5 G5 | E5 - G5 Bb5 | C#6! - . .',
  'A5! . . . | . . A5! . | A4 C#5 E5 G5 | Bb5 A5 G5 E5',

  // Breakdown — The Silent Key (21-24): rests while haunted triangle plays the menu's memory
  '.', '.', '.',
  '. . . . | A4 . C#5 . | E5 G5 Bb5 A5 | C#6! . . .',

  // Finale — ALL CAPS: Eternal Lich (25-32): Dm | Bb | Gm | A7 | Dm | Gm | Edim | A7
  'D6! - A5 - | Bb5! - - A5 | G5 - F5 E5 | D5 - F5 A5',
  'Bb5! - - A5 | F5 - - D5 | F5 - G5 A5 | Bb5 - A5 G5',
  'G5! - D5 - | Bb5! - A5 G5 | D6! - C6 Bb5 | A5 - G5 -',
  'C#5>E5! - A5 - | C#6 - - Bb5 | A5 - G5 E5 | C#5 - E5 G5',
  'A5! - . D5 | F5 - A5 - | D6! - C6 Bb5 | A5 - - .',
  'Bb5! - . G5 | D6 - C6 Bb5 | G5 - Bb5 D6 | C6 - Bb5 A5',
  'G5! - . E5 | Bb5 - A5 G5 | C#6! - Bb5 G5 | E5 - G5 Bb5',
  'A5! - G5 E5 | C#5 - E5 A5 | G5 E5 C#5 Bb4 | A4! . . .',
];

// --- Dark VRC6 Harmony / Tragic Cello-Brass Counter-Voice ---
const harmonyBars = [
  '.', '.', '.',
  '. . . . | . . . . | E4 . G4 . | Bb4 C#5 E5 A5',
  // Silent bars 5-8 so main riff hits stark and menacing, enters darkly bar 9!
  '.', '.', '.', '.',
  'F4! - . A3 | D4 - F4 - | G4! - F4 E4 | D4 - - .',
  'F4! - . D4 | F4 - E4 D4 | Bb3 - D4 F4 | F4 - E4 -',
  'E4! - . C#4 | Bb3 - C#4 E4 | G4! - F4 E4 | C#4 - . .',
  'E4! - - E4 | C#4 - A3 - | C#4 - E4 - | A4! - . .',

  // Phase II (13-20): rich gothic thirds & fifths in dark mid-register
  'C#5! - . E5 | F5 - E5 D5 | C#5 - A4 C#5 | E5 - - .',
  'D5! - . F5 | F5 - E5 D5 | Bb4 - D5 F5 | F5 - E5 -',
  'D5! - . G5 | Bb5 - A5 G5 | F5 - E5 D5 | D5 - G5 -',
  'E5! - . C#5 | E5 - D5 C#5 | A4 - C#5 E5 | E5! - . .',
  'A5! - - A5 | F5 - - F5 | D5 - F5 A5 | A5 - F5 -',
  'F5! - - F5 | D5 - - D5 | Bb4 - D5 F5 | F5 - E5 D5',
  'E5! - . G5 | Bb5 - G5 E5 | C#5 - E5 G5 | Bb5! - . .',
  'E5! . . . | . . E5! . | E4 G4 Bb4 C#5 | E5 G5 E5 C#5',

  // Breakdown (21-24)
  '.', '.', '.',
  '. . . . | E4 . G4 . | Bb4 C#5 E5 G5 | A5! . . .',

  // Finale — ALL CAPS (25-32): massive dark harmonized assault!
  'A5! - F5 - | G5! - - F5 | E5 - D5 C#5 | A4 - D5 F5',
  'F5! - - F5 | D5 - - Bb4 | D5 - E5 F5 | G5 - F5 D5',
  'D5! - Bb4 - | G5! - F5 D5 | Bb5! - A5 G5 | F5 - E5 -',
  'A4>C#5! - E5 - | A5 - - G5 | E5 - E5 C#5 | A4 - C#5 E5',
  'F5! - . A4 | D5 - F5 - | A5! - A5 G5 | F5 - - .',
  'G5! - . D5 | Bb5 - A5 G5 | D5 - G5 Bb5 | A5 - G5 F5',
  'E5! - . C#5 | G5 - F5 E5 | Bb5! - G5 E5 | C#5 - E5 G5',
  'E5! - E5 C#5 | A4 - C#5 E5 | E5 C#5 A4 G4 | E4! . . .',
];

// --- Cold Baroque Harpsichord Toccata (sinister Castlevania / Bach dungeon pulse!) ---
const harpBars = [
  // Intro (1-4): cold sinister toccata figure emerging from organ shadows
  '. . . . | . . . . | D4 A4 F4 A4 | E4 A4 D4 A4',
  'D4 A4 F4 A4 | E4 A4 D4 A4 | Bb4 A4 F4 A4 | E4 A4 D4 A4',
  'Bb3 F4 D4 F4 | G4 F4 D4 F4 | Bb4 F4 D4 F4 | A4 F4 D4 F4',
  'A3 E4 C#4 E4 | G4 E4 C#4 E4 | A4 G4 E4 C#4 | A3 . . .',

  // Phase I (5-12): stays sparse bars 5-8 so lead & drums dominate, joins bar 9-12!
  '.', '.', '.', '.',
  'D4 A4 F4 A4 | D4 A4 F4 A4 | D4 A4 F4 A4 | E4 A4 F4 D4',
  'Bb3 F4 D4 F4 | Bb3 F4 D4 F4 | Bb3 F4 D4 F4 | C4 F4 D4 Bb3',
  'E4 Bb4 G4 Bb4 | C#5 Bb4 G4 Bb4 | E4 Bb4 G4 E4 | C#4 G4 E4 C#4',
  'A3 E4 C#4 E4 | G4 E4 C#4 E4 | A4 G4 E4 C#4 | A3 . . .',

  // Phase II — Wrath of the Citadel (13-20): wicked Phrygian Dominant harpsichord runs!
  'A3 E4 C#4 E4 | A4 E4 C#4 E4 | Bb4 E4 C#4 E4 | A4 G4 E4 C#4',
  'Bb3 F4 D4 F4 | Bb4 F4 D4 F4 | A4 F4 D4 F4 | G4 F4 D4 Bb3',
  'G3 D4 Bb3 D4 | G4 D4 Bb3 D4 | A4 D4 Bb3 D4 | G4 F4 D4 Bb3',
  'A3 E4 C#4 E4 | G4 E4 C#4 E4 | A4 E4 C#4 E4 | G4 E4 C#4 A3',
  'D4 A4 F4 A4 | D5 A4 F4 A4 | C5 A4 F4 A4 | Bb4 A4 F4 D4',
  'Bb3 F4 D4 F4 | Bb4 F4 D4 F4 | A4 F4 D4 F4 | G4 F4 D4 Bb3',
  'E4 Bb4 G4 Bb4 | C#5 Bb4 G4 Bb4 | E5 C#5 Bb4 G4 | E4 C#4 Bb3 G3',
  'A4! . . . | . . A4! . | . . . . | . . . .',

  // Breakdown (21-24): rests while haunting music-box plays, creeps back bar 23-24
  '.', '.',
  'G3 . D4 . | Bb3 . D4 . | G4 . D4 . | Bb3 . G3 .',
  'A3 E4 C#4 E4 | G4 E4 C#4 E4 | A4 C#5 E5 G5 | A5! . . .',

  // Finale — ALL CAPS (25-32): relentless gothic toccata fury!
  'D4 A4 F4 A4 | D5 A4 F4 A4 | Bb4 A4 F4 A4 | G4 F4 E4 D4',
  'Bb3 F4 D4 F4 | Bb4 F4 D4 F4 | A4 F4 D4 F4 | G4 F4 D4 Bb3',
  'G3 D4 Bb3 D4 | G4 D4 Bb3 D4 | Bb4 G4 D4 Bb3 | A4 G4 D4 Bb3',
  'A3 E4 C#4 E4 | G4 E4 C#4 E4 | A4 G4 E4 C#4 | A3 C#4 E4 G4',
  'D4 A4 F4 A4 | D5 A4 F4 A4 | C5 A4 F4 A4 | Bb4 A4 F4 D4',
  'G3 D4 Bb3 D4 | G4 D4 Bb3 D4 | Bb4 G4 D4 Bb3 | A4 G4 D4 Bb3',
  'E4 Bb4 G4 Bb4 | C#5 Bb4 G4 Bb4 | E5 C#5 Bb4 G4 | E4 C#4 Bb3 G3',
  'A4 G4 E4 C#4 | A3 G3 E3 C#3 | A3 C#4 E4 A4 | C#5! . . .',
];

// --- Colossal Cathedral Pipe Organ (the voice of the CAPS LORD's citadel!) ---
const organBars = [
  // Intro (1-4): HUGE ominous dark blows!
  'Dm! - - - | - - - - | - - - - | - - - -',
  'Dm! - - - | - - - - | Dm! - - - | - - - .',
  'Bb! - - - | - - - - | Bb! - - - | - - - .',
  'A7! - - - | - - - - | A7! - - . | . . . .',

  // Phase I (5-12): heavy gothic pillars supporting the march
  'Dm! - - - | - - - - | Dm - - - | - - - .',
  'Bb! - - - | - - - - | Bb - - - | - - - .',
  'Gm! - - - | - - - - | Gm - - - | - - - .',
  'A7! - - - | - - - - | A7 - - . | . . . .',
  'Dm! - - - | - - - - | Dm - - - | - - - .',
  'Bb! - - - | - - - - | Bb - - - | - - - .',
  'Edim! - - - | - - - - | Edim - - - | - - - .',
  'A7! - - - | - - - - | A7! - . . | . . . .',

  // Phase II (13-20): sinister Phrygian Dominant cathedral chords!
  'A! - - - | - - - - | A - - - | - - - .',
  'Bb! - - - | - - - - | Bb - - - | - - - .',
  'Gm! - - - | - - - - | Gm - - - | - - - .',
  'A! - - - | - - - - | A - - - | - - - .',
  'Dm! - - - | - - - - | Dm - - - | - - - .',
  'Bb! - - - | - - - - | Bb - - - | - - - .',
  'Edim! - - - | - - - - | Edim - - - | - - - .',
  'A7! . . . | . . A7! . | . . . . | . . . .',

  // Breakdown (21-24): solemn dark organ pedal
  'Dm_ - - - | - - - - | - - - - | - - - .',
  'Bb_ - - - | - - - - | - - - - | - - - .',
  'Gm_ - - - | - - - - | - - - - | - - - .',
  'A7 - - - | - - - - | A7! - - . | . . . .',

  // Finale — ALL CAPS (25-32): full thunderous cathedral organ!
  'Dm! - - - | - - - - | Dm! - - - | - - - .',
  'Bb! - - - | - - - - | Bb! - - - | - - - .',
  'Gm! - - - | - - - - | Gm! - - - | - - - .',
  'A7! - - - | - - - - | A7! - - - | - - - .',
  'Dm! - - - | - - - - | Dm! - - - | - - - .',
  'Gm! - - - | - - - - | Gm! - - - | - - - .',
  'Edim! - - - | - - - - | Edim! - - - | - - - .',
  'A7! - - - | - - - - | A7! - . . | . . . .',
];

// --- Haunting 90s Dungeon-Synth Dark Choir ("Aah" undead scribes chanting!) ---
const choirBars = [
  'Dm - - - | - - - - | - - - - | - - - -',
  'Dm - - - | - - - - | - - - - | - - - .',
  'Bb - - - | - - - - | - - - - | - - - .',
  'A - - - | - - - - | - - - - | - - . .',
  '.', '.', '.', '.',
  'Dm - - - | - - - - | - - - - | - - - .',
  'Bb - - - | - - - - | - - - - | - - - .',
  'Edim - - - | - - - - | - - - - | - - - .',
  'A - - - | - - - - | - - . . | . . . .',
  'A - - - | - - - - | - - - - | - - - .',
  'Bb - - - | - - - - | - - - - | - - - .',
  'Gm - - - | - - - - | - - - - | - - - .',
  'A - - - | - - - - | - - - - | - - - .',
  'Dm - - - | - - - - | - - - - | - - - .',
  'Bb - - - | - - - - | - - - - | - - - .',
  'Edim - - - | - - - - | - - - - | - - - .',
  'A - . . | . . A . | . . . . | . . . .',
  'Dm - - - | - - - - | - - - - | - - - .',
  'Bb - - - | - - - - | - - - - | - - - .',
  'Gm - - - | - - - - | - - - - | - - - .',
  'A - - - | - - - - | - - - - | - - . .',
  'Dm - - - | - - - - | - - - - | - - - .',
  'Bb - - - | - - - - | - - - - | - - - .',
  'Gm - - - | - - - - | - - - - | - - - .',
  'A - - - | - - - - | - - - - | - - - .',
  'Dm - - - | - - - - | - - - - | - - - .',
  'Gm - - - | - - - - | - - - - | - - - .',
  'Edim - - - | - - - - | - - - - | - - - .',
  'A - - - | - - - - | - - . . | . . . .',
];

// --- Cathedral Tolling Bell (massive ominous boss bell strikes!) ---
const bellBars = [
  'D3! - - - | - - - - | - - - - | - - - -', '.',
  'Bb2! - - - | - - - - | - - - - | - - - .', 'A2! - - - | - - - - | . . . . | . . . .',
  'D3! - - - | - - - - | - - - - | - - - .', '.', '.', '.',
  'D3! - - - | - - - - | - - - - | - - - .', '.', '.', 'A2! - - - | - - - - | . . . . | . . . .',
  'A2! - - - | - - - - | - - - - | - - - .', '.', '.', '.',
  'D3! - - - | - - - - | - - - - | - - - .', '.', '.', 'A2! . . . | . . A2! . | . . . . | . . . .',
  'D3! - - - | - - - - | - - - - | - - - .', '.', '.', '.',
  'D3! - - - | - - - - | - - - - | - - - .', '.', '.', '.',
  'D3! - - - | - - - - | - - - - | - - - .', '.', '.', 'A2! - - - | - - - - | . . . . | . . . .',
];

// --- Haunted Music-Box Triangle (exact Main Menu memory D -> A -> Bb -> A in Breakdown!) ---
const boxBars = [
  '.', '.', '.', '.',
  '.', '.', '.', '.', '.', '.', '.', '.',
  '.', '.', '.', '.', '.', '.', '.', '.',
  // Breakdown (21-24): ghostly memory of the main menu before the ALL CAPS storm!
  'D5! - . A5 | Bb5 - - A5 | - - . . | . . . .',
  'F5 - . A5 | Bb5 - - D6 | - - . . | . . . .',
  'G5! - . Bb5 | D6 - - Bb5 | - - . . | . . . .',
  'A5! - . C#6 | E6 - - C#6 | A5 - . . | . . . .',
  '.', '.', '.', '.', '.', '.', '.', '.',
];

// --- Crushing Dark Dungeon Moog-Pulse Bass (heavy ominous war-march propulsion!) ---
const bassBars = [
  // Intro (1-4)
  'D2! - - - | - - - - | - - - - | - - - -',
  'D2! - - - | - - - - | D2! . D2 . | F2 . E2 .',
  'Bb1! . Bb1 . | Bb1 . Bb2 . | Bb1 . Bb1 . | A1 . G1 .',
  'A1! . A1 A2 | . A1 C#2 . | E2 A1 C#2 E2 | A2! . . .',

  // Phase I (5-12): heavy galloping dark dungeon bassline!
  'D2! . D2 D2 | . D2 A1 . | D2! . D2 D2 | . F2 E2 .',
  'Bb1! . Bb1 Bb1 | . Bb1 F1 . | Bb1! . Bb1 Bb1 | . C2 D2 .',
  'G1! . G1 G1 | . G1 D2 . | G1! . G1 G1 | . Bb1 A1 .',
  'A1! . A1 A1 | . A1 E2 . | A1! . C#2 E2 | G2 . E2 C#2',
  'D2! . D2 D2 | . D2 D3 . | D2! . D2 D2 | . C2 Bb1 .',
  'Bb1! . Bb1 Bb1 | . Bb1 Bb2 . | Bb1! . Bb1 Bb1 | . A1 G1 .',
  'E1! . E1 E1 | . E1 Bb1 . | E1! . G1 Bb1 | C#2 . Bb1 G1',
  'A1! . A1 A2 | . A1 C#2 . | E2! . G2 E2 | C#2 . A1 .',

  // Phase II — Wrath of the Citadel (13-20): driving dark 8th/16th Phrygian Dominant bass!
  'A1! A1 A2 . | A1 A1 Bb1 . | A1 A1 A2 . | G1 A1 C#2 .',
  'Bb1! Bb1 Bb2 . | Bb1 Bb1 F1 . | Bb1 Bb1 Bb2 . | A1 G1 F1 .',
  'G1! G1 G2 . | G1 G1 D2 . | G1 G1 G2 . | A1 Bb1 A1 .',
  'A1! A1 A2 . | A1 A1 E2 . | A1 A1 C#2 . | E2 G2 E2 .',
  'D2! D2 D3 . | D2 D2 A1 . | D2 D2 D3 . | C2 Bb1 A1 .',
  'Bb1! Bb1 Bb2 . | Bb1 Bb1 F1 . | Bb1 Bb1 Bb2 . | C2 D2 C2 .',
  'E1! E1 E2 . | G1 Bb1 C#2 . | E2 C#2 Bb1 . | G1 E1 G1 .',
  'A1! . . . | . . A1! . | A1 A1 C#2 C#2 | E2 E2 A2! .',

  // Breakdown (21-24): ominous deep pedal -> sinister chromatic climb!
  'D2! - - - | - - - - | D2 - . A1 | D2 - . .',
  'Bb1! - - - | - - - - | Bb1 - . F1 | Bb1 - . .',
  'G1! . G1 . | G1 . G1 . | G1 . G#1 . | A1 . Bb1 .',
  'A1! . A1 A2 | Bb1 . B1 . | C2 C2 C#2 C#2 | E2 E2 A2! .',

  // Finale — ALL CAPS (25-32): unstoppable heavy war-march bass!
  'D2! D2 D3 . | D2 D2 A1 . | D2 D2 D3 . | F2 E2 D2 .',
  'Bb1! Bb1 Bb2 . | Bb1 Bb1 F1 . | Bb1 Bb1 Bb2 . | C2 D2 C2 .',
  'G1! G1 G2 . | G1 G1 D2 . | G1 G1 G2 . | Bb1 A1 G1 .',
  'A1! A1 A2 . | A1 C#2 E2 . | G2 E2 C#2 . | A1 C#2 E2 .',
  'D2! D2 D3 . | D2 D2 A1 . | D2 D2 D3 . | C2 Bb1 A1 .',
  'G1! G1 G2 . | G1 G1 D2 . | G1 G1 G2 . | Bb1 A1 G1 .',
  'E1! E1 E2 . | G1 Bb1 C#2 . | E2 C#2 Bb1 . | G1 E1 C#1 .',
  'A1! . A2 . | G2 F2 E2 . | A1 A1 C#2 C#2 | E2! . . .',
];

// --- Colossal Dungeon War-Drums, Frame Drums & Boss Percussion ---
const bossMarch = 'D . . K | S . f K | D . K K | S . . g';
const bossMrch2 = 'D . . K | S . K . | D . K K | S . f .';
const bossStorm = 'D . K K | S . K . | D . K K | S . K .';
const bossFury  = 'D K K K | S . K K | D K K K | S . f K';

const kickSnare = [
  // Intro (1-4)
  'D . . . | . . . . | . . . . | . . t4 .',
  'D . . . | . . . . | D . . . | f . t3 t4',
  'D . . f | . . D . | f . D . | f . t2 t3',
  'D . S . | D . S . | t1 t1 t2 t2 | t3 t4 S! .',

  // Phase I (5-12)
  bossMarch, bossMrch2, bossMarch, 'D . . K | S . f K | t1 t2 t3 t4 | S! . S .',
  bossMarch, bossMrch2, bossMarch, 'D . . K | S . t1 t1 | t2 t2 t3 t4 | S! . . .',

  // Phase II (13-20)
  bossStorm, bossMrch2, bossStorm, 'D . K K | S . K . | D . t2 t3 | S . S! .',
  bossStorm, bossMrch2, bossStorm, 'D! . . . | . . D! . | t1 t2 t3 t4 | S+S S! . .',

  // Breakdown (21-24): oppressive doom heartbeat -> war-drum crescendo!
  'D! . . . | . . K_ . | . . . . | . . f_ .',
  'D! . . . | . . K_ . | S_ . . . | . . f .',
  'D . . f | D . . f | D . f . | D . f f',
  'D . S . | D . S . | t1 t2 t3 t4 | S+S S+S S! .',

  // Finale — ALL CAPS (25-32): heavy cathedral boss fury!
  bossFury, bossStorm, bossFury, 'D . K K | S . t1 t2 | t2 t3 t4 . | S! . K .',
  bossFury, bossStorm, bossFury, 'D! . S . | t1 t1 t2 t2 | t3 t3 t4 t4 | S! . . .',
];

const hatDark8  = 'h_ . h_ . | h_ . o_ . | h_ . h_ . | h_ . o_ .';
const hatDark16 = 'h_ h_ h_ h_ | h_ . o_ h_ | h_ h_ h_ h_ | h_ . o_ h_';
const hatChain  = 'h_ m_ h_ h_ | h_ m_ o_ h_ | h_ m_ h_ h_ | h_ m_ o_ h_';

const hatsAndFx = [
  // Intro (1-4)
  'C . . . | . . . . | . . . . | . . . .',
  '. . . . | . . . . | C . . . | . . . .',
  'W . . . | . . . . | . . . . | . . . .',
  'C . . . | C . . . | . . . . | . . . .',

  // Phase I (5-12)
  'C . h_ . | h_ . o_ . | h_ . h_ . | h_ . o_ .',
  hatDark8, hatDark8, 'h_ . h_ . | h_ . o_ . | . . . . | . . . .',
  'C h_ h_ h_ | h_ . o_ h_ | h_ h_ h_ h_ | h_ . o_ h_',
  hatDark16, hatDark16, 'h_ . h_ . | . . . . | . . . . | . . . .',

  // Phase II (13-20)
  'C m_ h_ h_ | h_ m_ o_ h_ | h_ m_ h_ h_ | h_ m_ o_ h_',
  hatChain, hatChain, hatChain,
  'C m_ h_ h_ | h_ m_ o_ h_ | h_ m_ h_ h_ | h_ m_ o_ h_',
  hatChain, hatChain, 'C . . . | . . C . | . . . . | . . . .',

  // Breakdown (21-24)
  'C . . . | . . . . | . . m_ . | . . . .',
  '. . . . | . . . . | . . m_ . | . . . .',
  'W . . . | . . . . | . . . . | . . . .',
  'h_ . h_ . | h_ . h_ . | . . . . | . . . .',

  // Finale — ALL CAPS (25-32)
  'C m_ h_ h_ | h_ m_ o_ h_ | C m_ h_ h_ | h_ m_ o_ h_',
  hatChain, hatChain, 'C m_ h_ h_ | . . . . | . . . . | . . . .',
  'C m_ h_ h_ | h_ m_ o_ h_ | C m_ h_ h_ | h_ m_ o_ h_',
  hatChain, hatChain, 'C . . . | . . . . | . . . . | . . . .',
];

export default {
  id: '10-caps-lord',
  title: 'X - THE CAPS LORD - "THRONE OF CAPS"',
  info: 'dungeon-synth boss chiptune: D harmonic minor / A Phrygian dominant, 122 bpm (cathedral organ, choir, harpsichord, war-drums)',
  bpm,
  bars,
  targetLoudDb: -17.0,
  delayStepsL: 3,
  delayStepsR: 6,
  delayFeedback: 0.30,
  reverbDecay: 0.74,
  reverbWet: 0.40,
  sections: [
    { name: 'The Lich Awakens', bar: 1 },
    { name: 'Phase I: March', bar: 5 },
    { name: 'Phase II: Citadel', bar: 13 },
    { name: 'The Silent Key', bar: 21 },
    { name: 'ALL CAPS Finale', bar: 25 },
  ],
  drums: {
    gain: 1.04,
    pitchScale: 0.94,
    lanes: [kickSnare, hatsAndFx],
  },
  channels: [
    {
      id: 'lead',
      name: 'Gothic Boss Lead',
      type: 'gothicLead',
      bars: leadBars,
      pwMacro: [0.16, 0.25, 0.38],
      pwRate: 48,
      attack: 0.005,
      decay: 0.16,
      sustain: 0.78,
      release: 0.07,
      vibRate: 5.4,
      vibDepth: 0.22,
      vibDelay: 0.15,
      slideTime: 0.05,
      hpf: 190,
      lpf: 4400,
      lpQ: 1.0,
      pan: -0.08,
      gain: 0.54,
      delaySend: 0.26,
      reverbSend: 0.38,
    },
    {
      id: 'harmony',
      name: 'Dark VRC6 Harmony',
      type: 'vrc6saw',
      bars: harmonyBars,
      attack: 0.015,
      decay: 0.18,
      sustain: 0.74,
      release: 0.09,
      vibRate: 5.2,
      vibDepth: 0.18,
      vibDelay: 0.18,
      detune: 6,
      hpf: 170,
      lpf: 2800,
      lpQ: 0.9,
      pan: 0.34,
      gain: 0.31,
      reverbSend: 0.42,
    },
    {
      id: 'harpsichord',
      name: 'Baroque Toccata',
      type: 'harpsichord',
      bars: harpBars,
      attack: 0.002,
      decay: 0.20,
      sustain: 0.15,
      release: 0.11,
      hpf: 280,
      lpf: 5200,
      pan: -0.38,
      gain: 0.28,
      delaySend: 0.20,
      reverbSend: 0.42,
      duck: 0.22,
    },
    {
      id: 'organ',
      name: 'Cathedral Pipe Organ',
      kind: 'chord',
      mode: 'cathedralOrgan',
      baseOctave: 3,
      bars: organBars,
      attack: 0.025,
      decay: 0.30,
      sustain: 0.84,
      release: 0.18,
      hpf: 130,
      lpf: 2900,
      pan: 0.0,
      gain: 0.34,
      duck: 0.34,
      reverbSend: 0.48,
    },
    {
      id: 'choir',
      name: 'Undead Dungeon Choir',
      kind: 'chord',
      mode: 'darkChoir',
      vowel: 'aah',
      baseOctave: 4,
      bars: choirBars,
      attack: 0.22,
      decay: 0.38,
      sustain: 0.85,
      release: 0.36,
      hpf: 220,
      lpf: 2600,
      pan: 0.20,
      gain: 0.30,
      duck: 0.32,
      reverbSend: 0.62,
    },
    {
      id: 'bell',
      name: 'Cathedral Toll Bell',
      type: 'tollBell',
      bars: bellBars,
      attack: 0.003,
      decay: 1.8,
      sustain: 0.08,
      release: 0.9,
      hpf: 110,
      lpf: 4800,
      pan: -0.24,
      gain: 0.40,
      reverbSend: 0.72,
    },
    {
      id: 'box',
      name: 'Haunted Menu Box',
      type: 'nesTri',
      bars: boxBars,
      attack: 0.010,
      decay: 0.32,
      sustain: 0.45,
      release: 0.26,
      vibRate: 4.8,
      vibDepth: 0.18,
      vibDelay: 0.18,
      hpf: 260,
      lpf: 3600,
      pan: 0.12,
      gain: 0.38,
      delaySend: 0.48,
      reverbSend: 0.60,
    },
    {
      id: 'bass',
      name: 'Dungeon Moog-Pulse Bass',
      type: 'dungeonBass',
      bars: bassBars,
      attack: 0.003,
      decay: 0.14,
      sustain: 0.68,
      release: 0.035,
      lpf: 280,
      lpEnv: 1050,
      lpDecay: 0.11,
      lpQ: 2.1,
      hpf: 34,
      pan: 0.0,
      gain: 0.86,
      duck: 0.32,
    },
  ],
};
