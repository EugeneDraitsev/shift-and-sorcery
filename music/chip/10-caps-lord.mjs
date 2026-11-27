// SHIFT & SORCERY - X - THE CAPS LORD - "REIGN OF CAPS"
// Multi-chip Final Boss Anthem (NES 2A03 + VRC6 Saw + YM2612 FM Bass & Organ + 60Hz Arp + LFSR Drums)
// Key: D harmonic minor / A Phrygian Dominant (full-circle return to Main Menu's key!)
// Tempo: 144 BPM | 40 bars (66.7 s seamless loop)
//
// Form:
//   Bars  1-4  : Intro — "THE LICH RISES" (gothic FM organ blows + toccata flash + drum slam)
//   Bars  5-12 : Phase I — "THE CAPS LORD'S MARCH" (menacing battle riff quoting menu hook D-A-Bb-A)
//   Bars 13-20 : Phase II — "BULLET STORM" (Iron Maiden / Mega Man twin-lead harmony + stops)
//   Bars 21-24 : Breakdown — "CAPS LOCK" (crushing half-time stomp + haunted menu motif + riser)
//   Bars 25-32 : Climax Chorus — "ALL CAPS ANTHEM" (soaring heroic Bb-C-Dm-F chorus!)
//   Bars 33-40 : Final Barrage — "OVERDRIVE" (twin-harmonized main theme + shred turnaround into loop)

const bpm = 144;
const bars = 40;

// --- Lead 1: Razor-Sharp Boss Pulse (12.5% attack snap -> 25% -> 50% singing body, delayed vibrato) ---
const leadBars = [
  // Intro (1-4): dramatic baroque toccata flash over organ blows -> screaming ramp on bar 4!
  'D5! A5 F5 A5 | E5 A5 D5 A5 | F5! A5 E5 A5 | D5 . . .',
  'Bb5! F5 D5 F5 | A5 F5 D5 F5 | G5! F5 D5 F5 | D5 . . .',
  'G5! - . Bb5 | D6 - Bb5 G5 | A5! - G5 F5 | E5 - D5 C#5',
  'A4 C#5 E5 G5 | A5 G5 E5 C#5 | A4 C#5 E5 A5 | C#6! . . .',

  // Phase I (5-12): Dm | Dm | Bb | A7 | Dm | C | Bb | A7
  'D5! - . A5 | Bb5! - - A5 | . G5 . F5 | E5 - F5 G5',
  'A5! - . F5 | D5 - - . | . D5 F5 A5 | D6! - C6 Bb5',
  'Bb5! - . F5 | D5 - F5 Bb5 | A5 - G5 F5 | G5 - F5 D5',
  'C#5>E5! - - - | A5! - - G5 | F5 E5 C#5 E5 | A5! . . .',
  'D6! - . A5 | Bb5! - - A5 | . F5 . G5 | A5 - D6 -',
  'C6! - . G5 | E5 - G5 C6 | Bb5 - A5 G5 | A5 - G5 E5',
  'F5! - . Bb5 | D6 - C6 Bb5 | A5 - G5 F5 | G5 - Bb5 D6',
  'C#6! - - A5 | E6! - - C#6 | Bb5 A5 G5 E5 | C#5 E5 A5! .',

  // Phase II (13-20): Gm | Dm | Edim->A7 | Dm->D7 | Gm | Bb | E7->A7 | A7 stops
  'G5! - . Bb5 | D6 - - C6 | Bb5 - A5 G5 | Bb5 - D6 -',
  'A5! - . F5 | D5 - F5 A5 | D6 - C6 A5 | F5 - A5 D6',
  'G5! - . Bb5 | C#6 - Bb5 G5 | E5! - G5 Bb5 | C#6 - E6 -',
  'D6! - . A5 | F5 - D5 - | F#5! - A5 C6 | D6! - . .',
  'G6! - - F6 | D6 - - C6 | Bb5 - C6 D6 | G6! - . .',
  'F6! - - D6 | Bb5 - - F5 | Bb5 - C6 D6 | F6! - D6 Bb5',
  'E6! - . B5 | G#5 - B5 E6 | E6! - C#6 A5 | G5 E5 C#5 E5',
  'A5! . . . | . . A5! . | A4 C#5 E5 G5 | Bb5 C#6 E6 A6!',

  // Breakdown (21-24): rests while haunting bell motif rings, then screaming ascent bar 24
  '.', '.', '.',
  'A4 . C#5 . | E5 . G5 . | A5 C#6 E6 G6 | A6! . . .',

  // Climax Chorus — ALL CAPS ANTHEM (25-32): Bb | C | Dm | F->C/E | Bb | C | A7->Dm | Gm->A7
  'F6! - - E6 | D6 - - C6 | Bb5 - C6 D6 | F6! - . .',
  'E6! - - D6 | C6 - - G5 | C6 - D6 E6 | G6! - . .',
  'F6! - . E6 | D6 - A5 - | F5 - A5 D6 | E6 - F6 -',
  'A6! - - G6 | F6 - C6 - | G6! - - E6 | C6 - . .',
  'D6! - - C6 | Bb5 - - F5 | Bb5 - C6 D6 | F6! - . .',
  'E6! - - D6 | C6 - - G5 | C6 - E6 G6 | G6! - F6 E6',
  'E6! - . C#6 | A5 - C#6 E6 | F6! - . D6 | A5 - D6 F6',
  'G6! - . F6 | D6 - Bb5 - | E6! - C#6 A5 | G5 E5 C#5 A4',

  // Final Barrage — Overdrive (33-40): Dm | Dm | Bb | A7 | Dm | C | Bb | A7
  'D6! - . A5 | Bb5! - - A5 | . G5 A5+G5 F5 | E5 - F5 G5',
  'A5! - . F5 | D5 - F5 A5 | D6! - E6 F6 | E6 - D6 Bb5',
  'Bb5! - . F5 | D5 - F5 Bb5 | D6! - C6 Bb5 | A5 - G5 F5',
  'C#5>E5! - A5 - | C#6 - E6 - | G6! E6 C#6 Bb5 | A5 G5 E5 C#5',
  'D6! - . A5 | Bb5! - - A5 | F6! - E6 D6 | A5 - D6 -',
  'C6! - . G5 | E5 - G5 C6 | E6! - D6 C6 | G5 - C6 E6',
  'F6! - . D6 | Bb5 - D6 F6 | G6! - F6 D6 | Bb5 - D6 F6',
  'E6! D6 C#6 Bb5 | A5 G5 F5 E5 | A4 C#5 E5 A5 | C#6! . . .',
];

// --- Lead 2 / Twin Harmony: Konami VRC6 Sawtooth (panned right, blazing thirds & octave bite) ---
const harmonyBars = [
  // Intro (1-4): reinforces dramatic ascending run on bars 3-4
  '.', '.',
  'Bb4! - . D5 | G5 - D5 Bb4 | C#5! - Bb4 A4 | G4 - F4 E4',
  'E4 G4 A4 C#5 | E5 C#5 A4 G4 | E4 A4 C#5 E5 | A5! . . .',

  // Phase I (5-12): rests first 4 bars for focus, erupts in harmony on Bar 9!
  '.', '.', '.', '.',
  'F5! - . F5 | G5! - - F5 | . D5 . E5 | F5 - A5 -',
  'G5! - . E5 | C5 - E5 G5 | G5 - F5 E5 | F5 - E5 C5',
  'D5! - . F5 | Bb5 - A5 F5 | F5 - E5 D5 | D5 - F5 Bb5',
  'A5! - - E5 | C#6! - - A5 | G5 E5 C#5 Bb4 | A4 C#5 E5! .',

  // Phase II — Twin Guitar Harmony in Thirds! (13-20)
  'Bb4! - . D5 | G5 - - F5 | D5 - C5 Bb4 | D5 - G5 -',
  'F5! - . D5 | A4 - D5 F5 | A5 - G5 F5 | D5 - F5 A5',
  'E5! - . G5 | Bb5 - G5 E5 | C#5! - E5 G5 | Bb5 - C#6 -',
  'A5! - . F5 | D5 - A4 - | D5! - F#5 A5 | A5! - . .',
  'D6! - - C6 | Bb5 - - A5 | G5 - A5 Bb5 | D6! - . .',
  'D6! - - Bb5 | F5 - - D5 | F5 - A5 Bb5 | D6! - Bb5 F5',
  'B5! - . G#5 | E5 - G#5 B5 | C#6! - A5 E5 | E5 C#5 A4 C#5',
  'E5! . . . | . . E5! . | E4 G4 Bb4 C#5 | E5 G5 Bb5 E6!',

  // Breakdown (21-24)
  '.', '.', '.',
  'E4 . G4 . | Bb4 . C#5 . | E5 G5 Bb5 C#6 | E6! . . .',

  // Climax Chorus — ALL CAPS ANTHEM (25-32): lush soaring harmony thirds!
  'D6! - - C6 | Bb5 - - A5 | F5 - A5 Bb5 | D6! - . .',
  'C6! - - Bb5 | G5 - - E5 | G5 - Bb5 C6 | E6! - . .',
  'D6! - . C6 | A5 - F5 - | D5 - F5 A5 | C6 - D6 -',
  'F6! - - E6 | C6 - A5 - | E6! - - C6 | G5 - . .',
  'Bb5! - - A5 | F5 - - D5 | F5 - A5 Bb5 | D6! - . .',
  'C6! - - Bb5 | G5 - - E5 | G5 - C6 E6 | E6! - D6 C6',
  'C#6! - . A5 | E5 - A5 C#6 | D6! - . A5 | F5 - A5 D6',
  'D6! - . C6 | Bb5 - G5 - | C#6! - A5 E5 | E5 C#5 A4 E4',

  // Final Barrage — Overdrive (33-40): full blazing twin-lead harmony!
  'F5! - . F5 | G5! - - F5 | . E5 . D5 | C#5 - D5 E5',
  'F5! - . D5 | A4 - D5 F5 | A5! - C6 D6 | C6 - A5 F5',
  'F5! - . D5 | Bb4 - D5 F5 | Bb5! - A5 F5 | F5 - E5 D5',
  'A4>C#5! - E5 - | A5 - C#6 - | E6! C#6 A5 G5 | E5 C#5 Bb4 A4',
  'F5! - . F5 | G5! - - F5 | D6! - C6 A5 | F5 - A5 -',
  'G5! - . E5 | C5 - E5 G5 | C6! - Bb5 G5 | E5 - G5 C6',
  'D6! - . Bb5 | F5 - Bb5 D6 | D6! - C6 Bb5 | F5 - Bb5 D6',
  'C#6! Bb5 A5 G5 | F5 E5 D5 C#5 | E4 G4 Bb4 E5 | A5! . . .',
];

// --- Gothic FM Organ Power Chords (massive dramatic blows in Intro, Breakdown, and Chorus!) ---
const organBars = [
  // Intro (1-4): HUGE ominous lich blows!
  'Dm! - - - | - - . . | Dm! - . . | . . . .',
  'Bb! - - - | - - . . | Bb! - . . | . . . .',
  'Gm! - - - | - - . . | A7! - - - | - - . .',
  'A7! - . . | A7! - . . | A7! - - - | . . . .',
  // Phase I & II: stays out of the way except dramatic accents!
  '.', '.', '.', '.',
  '.', '.', '.', 'A7! - - - | . . . . | . . . . | . . . .',
  '.', '.', '.', '.',
  '.', '.', '.', 'A7! . . . | . . A7! . | . . . . | . . . .',
  // Breakdown (21-24): crushing doom organ chords!
  'Dm! - - - | - - - - | - - . . | . . . .',
  'Bb! - - - | - - - - | - - . . | . . . .',
  'Gm! - - - | - - - - | Gm! - - - | - - - .',
  'A7! - - - | A7! - - - | A7! - - - | . . . .',
  // Climax Chorus — ALL CAPS ANTHEM (25-32): triumphant orchestral-chip organ hits!
  'Bb! - - - | . . . . | Bb - - . | . . . .',
  'C! - - - | . . . . | C - - . | . . . .',
  'Dm! - - - | . . . . | Dm - - . | . . . .',
  'F! - - - | . . . . | C! - - . | . . . .',
  'Bb! - - - | . . . . | Bb - - . | . . . .',
  'C! - - - | . . . . | C - - . | . . . .',
  'A7! - - - | . . . . | Dm! - - . | . . . .',
  'Gm! - - - | . . . . | A7! - - . | . . . .',
  // Final Barrage (33-40): fierce downbeat accent stabs
  'Dm! - . . | . . . . | . . . . | . . . .',
  '.',
  'Bb! - . . | . . . . | . . . . | . . . .',
  'A7! - . . | . . . . | . . . . | . . . .',
  'Dm! - . . | . . . . | . . . . | . . . .',
  'C! - . . | . . . . | . . . . | . . . .',
  'Bb! - . . | . . . . | . . . . | . . . .',
  'A7! - . . | . . . . | A7! - . . | . . . .',
];

// --- 60Hz Shimmering Hardware Chord Arps (panned left — drives Phase II, Chorus & Finale!) ---
const arpBars = [
  '.', '.', '.', '.',
  // Phase I: off-beat gallop pulse on bars 9-12
  '.', '.', '.', '.',
  'Dm* . Dm* . | . Dm* . . | Dm* . Dm* . | . Dm* . .',
  'C* . C* . | . C* . . | C* . C* . | . C* . .',
  'Bb* . Bb* . | . Bb* . . | Bb* . Bb* . | . Bb* . .',
  'A7* . A7* . | . A7* . . | A7 - . . | . . . .',

  // Phase II (13-20): fiery rhythmic C64/NES chord shimmer!
  'Gm - . Gm* | . Gm* - . | Gm - . Gm* | . Gm* . .',
  'Dm - . Dm* | . Dm* - . | Dm - . Dm* | . Dm* . .',
  'Edim - . Edim* | . Edim* . . | A7 - . A7* | . A7* . .',
  'Dm - . Dm* | . Dm* . . | D7 - . D7* | . D7* . .',
  'Gm - . Gm* | . Gm* - . | Gm - . Gm* | . Gm* . .',
  'Bb - . Bb* | . Bb* - . | Bb - . Bb* | . Bb* . .',
  'E7 - . E7* | . E7* . . | A7 - . A7* | . A7* . .',
  'A7! . . . | . . A7! . | . . . . | . . . .',

  // Breakdown (21-24): pulsing rise on bar 23-24
  '.', '.',
  'Gm_ . Gm_ . | Gm_ . Gm_ . | Gm_ . Gm_ . | Gm_ . Gm_ .',
  'A7* A7* A7* A7* | A7* A7* A7* A7* | A7* A7* A7* A7* | A7! . . .',

  // Climax Chorus (25-32): HUGE energetic chord arps!
  'Bb - . Bb* | . Bb* - . | Bb - . Bb* | . Bb* . .',
  'C - . C* | . C* - . | C - . C* | . C* . .',
  'Dm - . Dm* | . Dm* - . | Dm - . Dm* | . Dm* . .',
  'F - . F* | . F* . . | C - . C* | . C* . .',
  'Bb - . Bb* | . Bb* - . | Bb - . Bb* | . Bb* . .',
  'C - . C* | . C* - . | C - . C* | . C* . .',
  'A7 - . A7* | . A7* . . | Dm - . Dm* | . Dm* . .',
  'Gm - . Gm* | . Gm* . . | A7 - . A7* | . A7* . .',

  // Final Barrage (33-40): fierce driving stabs
  'Dm - . Dm* | . Dm* - . | Dm - . Dm* | . Dm* . .',
  'Dm - . Dm* | . Dm* - . | Dm - . Dm* | . Dm* . .',
  'Bb - . Bb* | . Bb* - . | Bb - . Bb* | . Bb* . .',
  'A7 - . A7* | . A7* - . | A7 - . A7* | . A7* . .',
  'Dm - . Dm* | . Dm* - . | Dm - . Dm* | . Dm* . .',
  'C - . C* | . C* - . | C - . C* | . C* . .',
  'Bb - . Bb* | . Bb* - . | Bb - . Bb* | . Bb* . .',
  'A7! . A7* . | A7! . A7* . | A7! - . . | . . . .',
];

// --- Haunted Bell / Menu Leitmotif Voice (FM Chime — Breakdown & subtle boss accents) ---
const motifBars = [
  '.', '.', '.', '.',
  '.', '.', '.', '.',
  '.', '.', '.', '.',
  '.', '.', '.', '.',
  '.', '.', '.', '.',
  // Breakdown (21-24): THE ICONIC MENU HOOK (D -> A -> Bb -> A) echoed ominously before ALL CAPS!
  'D5! - - . | A5! - - . | Bb5! - - . | A5 - . .',
  'F5! - - . | A5 - - . | Bb5! - - . | D6 - . .',
  'G5! - - . | Bb5 - - . | D6! - - . | Bb5 - . .',
  'A5! - - . | C#6! - - . | E6! - G6 - | A6! . . .',
  // Rest of track: lets leads & organ shine cleanly
  '.', '.', '.', '.', '.', '.', '.', '.',
  '.', '.', '.', '.', '.', '.', '.', '.',
];

// --- YM2612-Style FM Growl / Metal Gallop Bass! ---
const bassBars = [
  // Intro (1-4): heavy blows -> driving ramp!
  'D2! - - - | - - . . | D2! - . . | D2 . F2 E2',
  'Bb1! - - - | - - . . | Bb1! - . . | Bb1 . A1 G1',
  'G1! G1 G2* G1 | G1 G2* G1 G2* | A1! A1 A2* A1 | A1 A2* C#2 E2',
  'A1! A1 A2* A1 | A1 C#2 E2 G2 | A1 A1 C#2 C#2 | E2 E2 A2! .',

  // Phase I (5-12): relentless Iron Maiden / Castlevania GALLOP!
  'D2! . D2 D2 | D3* . D2 D2 | D2! . D2 D2 | F2* . E2 D2',
  'D2! . D2 D2 | D3* . D2 D2 | D2! . D2 D2 | C2* . Bb1 A1',
  'Bb1! . Bb1 Bb1 | Bb2* . Bb1 Bb1 | Bb1! . Bb1 Bb1 | D2* . C2 Bb1',
  'A1! . A1 A1 | A2* . A1 A1 | A1! . C#2 E2 | G2 F2 E2 C#2',
  'D2! . D2 D2 | D3* . D2 D2 | D2! . D2 D2 | E2* . F2 D2',
  'C2! . C2 C2 | C3* . C2 C2 | C2! . C2 C2 | D2* . E2 C2',
  'Bb1! . Bb1 Bb1 | Bb2* . Bb1 Bb1 | Bb1! . Bb1 Bb1 | C2* . D2 Bb1',
  'A1! . A1 A1 | A2* . A1 A1 | A1! C#2 E2 G2 | A2! G2 E2 C#2',

  // Phase II (13-20): driving octave-pumping 16ths!
  'G1! G1 G2* G1 | G1 G2* G1 G2* | G1! G1 G2* G1 | A1 Bb1 C2 D2',
  'D2! D2 D3* D2 | D2 D3* D2 D3* | D2! D2 D3* D2 | F2 E2 D2 C2',
  'G1! G1 G2* G1 | Bb1 G1 E1 G1 | A1! A1 A2* A1 | C#2 E2 G2 E2',
  'D2! D2 D3* D2 | A1 D2 F2 A2 | F#1! F#1 F#2* F#1 | A1 C2 D2 F#2',
  'G1! G1 G2* G1 | G1 G2* G1 G2* | G1! G1 G2* G1 | Bb1 A1 G1 F1',
  'Bb1! Bb1 Bb2* Bb1 | Bb1 Bb2* Bb1 Bb2* | Bb1! Bb1 Bb2* Bb1 | D2 C2 Bb1 A1',
  'E1! E1 E2* E1 | G#1 B1 E2 B1 | A1! A1 A2* A1 | C#2 E2 G2 E2',
  'A1! . . . | . . A1! . | A1 A1 C#2 C#2 | E2 E2 A2! .',

  // Breakdown (21-24): doom low drones -> ferocious chromatic climb!
  'D2! - - - | - - - - | D2 - . A1 | D2 - . .',
  'Bb1! - - - | - - - - | Bb1 - . F1 | Bb1 - . .',
  'G1! . G1 . | G1 . G1 . | G1 . G#1 . | A1 . Bb1 .',
  'A1! A1 A2 A1 | Bb1 Bb1 B1 B1 | C2 C2 C#2 C#2 | E2 E2 A2! .',

  // Climax Chorus — ALL CAPS ANTHEM (25-32): nonstop rocket-fuel octave pump!
  'Bb1! Bb1 Bb2* Bb1 | Bb1 Bb2* Bb1 Bb2* | Bb1! Bb1 Bb2* Bb1 | C2 D2 F2 D2',
  'C2! C2 C3* C2 | C2 C3* C2 C3* | C2! C2 C3* C2 | D2 E2 G2 E2',
  'D2! D2 D3* D2 | D2 D3* D2 D3* | D2! D2 D3* D2 | E2 F2 A2 G2',
  'F1! F1 F2* F1 | A1 C2 F2 C2 | E1! E1 E2* E1 | G1 C2 E2 G2',
  'Bb1! Bb1 Bb2* Bb1 | Bb1 Bb2* Bb1 Bb2* | Bb1! Bb1 Bb2* Bb1 | D2 C2 Bb1 A1',
  'C2! C2 C3* C2 | C2 C3* C2 C3* | C2! C2 C3* C2 | E2 D2 C2 Bb1',
  'C#2! C#2 C#3* C#2 | A1 C#2 E2 C#2 | D2! D2 D3* D2 | F2 E2 D2 C2',
  'G1! G1 G2* G1 | Bb1 D2 G2 F2 | A1! A1 A2* A1 | C#2 E2 G2 E2',

  // Final Barrage — Overdrive (33-40): MAXIMUM THRASH GALLOP!
  'D2! D2 D3* D2 | D2 D3* D2 D2 | D2! D2 D3* D2 | F2 E2 D2 C#2',
  'D2! D2 D3* D2 | D2 D3* D2 D2 | D2! D2 D3* D2 | C2 Bb1 A1 G1',
  'Bb1! Bb1 Bb2* Bb1 | Bb1 Bb2* Bb1 Bb1 | Bb1! Bb1 Bb2* Bb1 | D2 C2 Bb1 A1',
  'A1! A1 A2* A1 | A1 C#2 E2 G2 | A2! G2 E2 C#2 | A1 C#2 E2 A2',
  'D2! D2 D3* D2 | D2 D3* D2 D2 | D2! D2 D3* D2 | E2 F2 A2 F2',
  'C2! C2 C3* C2 | C2 C3* C2 C2 | C2! C2 C3* C2 | D2 E2 G2 E2',
  'Bb1! Bb1 Bb2* Bb1 | Bb1 Bb2* Bb1 Bb1 | Bb1! Bb1 Bb2* Bb1 | C2 D2 F2 D2',
  'A1! A2* G2 F2 | E2 D2 C#2 Bb1 | A1 A1 C#2 C#2 | E2! . . .',
];

// --- Octave Shadow Pulse (adds massive weight during ALL CAPS Chorus & Final Barrage!) ---
const shadowBars = [
  '.', '.', '.', '.',
  '.', '.', '.', '.', '.', '.', '.', '.',
  '.', '.', '.', '.', '.', '.', '.', '.',
  '.', '.', '.', '.',
  // Climax Chorus (25-32): octave-below reinforcement on anchor notes
  'F5 - - E5 | D5 - - C5 | Bb4 - C5 D5 | F5 - . .',
  'E5 - - D5 | C5 - - G4 | C5 - D5 E5 | G5 - . .',
  'F5 - . E5 | D5 - A4 - | F4 - A4 D5 | E5 - F5 -',
  'A5 - - G5 | F5 - C5 - | G5 - - E5 | C5 - . .',
  'D5 - - C5 | Bb4 - - F4 | Bb4 - C5 D5 | F5 - . .',
  'E5 - - D5 | C5 - - G4 | C5 - E5 G5 | G5 - F5 E5',
  'E5 - . C#5 | A4 - C#5 E5 | F5 - . D5 | A4 - D5 F5',
  'G5 - . F5 | D5 - Bb4 - | E5 - C#5 A4 | G4 E4 C#4 A3',
  // Final Barrage (33-40): heavy unison low shadow!
  'D5 - . A4 | Bb4 - - A4 | . G4 . F4 | E4 - F4 G4',
  'A4 - . F4 | D4 - F4 A4 | D5 - E5 F5 | E5 - D5 Bb4',
  'Bb4 - . F4 | D4 - F4 Bb4 | D5 - C5 Bb4 | A4 - G4 F4',
  'E4 - A4 - | C#5 - E5 - | G5 E5 C#5 Bb4 | A4 G4 E4 C#4',
  'D5 - . A4 | Bb4 - - A4 | F5 - E5 D5 | A4 - D5 -',
  'C5 - . G4 | E4 - G4 C5 | E5 - D5 C5 | G4 - C5 E5',
  'F5 - . D5 | Bb4 - D5 F5 | G5 - F5 D5 | Bb4 - D5 F5',
  'E5 D5 C#5 Bb4 | A4 G4 F4 E4 | A3 C#4 E4 A4 | C#5 . . .',
];

// --- Drums: Ferocious Rock/Metal Chiptune Kit (LFSR + Double Kick + Blazing Tom Fills) ---
const gallDrum  = 'H . K K | S . K . | H . K K | S . . g';
const gallDrum2 = 'H . K K | S . K . | H K K K | S . K .';
const driveDrum = 'H . K . | S . K . | H . K K | S . . K';
const thrashDrm = 'H K K K | S K K K | H K K K | S . K K';

const kickSnare = [
  // Intro (1-4)
  'H . . . | . . . . | H . . . | . . t3 t4',
  'H . . . | . . . . | H . . . | . . t2 t3',
  'H . K . | S . K . | H . K . | S . K K',
  'H . S . | H . S . | t1 t1 t2 t2 | t3 t4 S! .',

  // Phase I (5-12)
  gallDrum, gallDrum2, gallDrum, 'H . K K | S . K . | t1 t2 t3 t4 | S! . S .',
  gallDrum, gallDrum2, gallDrum, 'H . K . | S . t1 t1 | t2 t2 t3 t4 | S! . . .',

  // Phase II (13-20)
  driveDrum, gallDrum2, driveDrum, 'H . K . | S . K . | H . t2 t3 | S . S! .',
  driveDrum, gallDrum2, driveDrum, 'H! . . . | . . H! . | t1 t2 t3 t4 | S+S S+S S! .',

  // Breakdown (21-24): heavy crushing half-time stomp -> machine-gun build!
  'H! . . . | . . . . | S! . . . | . . H .',
  'H! . . . | . . H . | S! . . . | . . t3 t4',
  'H . . . | K . . . | H . K . | H . K .',
  'K S K S | K S K S | S S S S | S+S S+S S! .',

  // Climax Chorus — ALL CAPS ANTHEM (25-32)
  driveDrum, gallDrum2, driveDrum, 'H . K . | S . K . | H . t1 t2 | S . t3 t4',
  driveDrum, gallDrum2, thrashDrm, 'H . K K | S . t1 t2 | t3 t4 S S | S! . . .',

  // Final Barrage — Overdrive (33-40)
  thrashDrm, gallDrum2, thrashDrm, 'H K K K | S . t1 t2 | t2 t3 t4 t4 | S! . K .',
  thrashDrm, gallDrum2, thrashDrm, 'H! . S . | t1 t1 t2 t2 | t3 t3 t4 t4 | S! . . .',
];

const hat16  = 'h h_ h h_ | h h_ o h_ | h h_ h h_ | h h_ o h_';
const hatMtl = 'h m_ h h_ | h m_ o h_ | h m_ h h_ | h m_ o h_';

const hatsAndFx = [
  // Intro (1-4)
  'C . . . | . . . . | C . . . | . . . .',
  'C . . . | . . . . | C . . . | . . . .',
  'C h_ h h_ | h h_ o h_ | C h_ h h_ | h h_ o h_',
  'C . . . | C . . . | R . . . | . . . .',

  // Phase I (5-12)
  'C h_ h h_ | h h_ o h_ | h h_ h h_ | h h_ o h_',
  hat16, hat16, 'h h_ h h_ | h h_ o h_ | . . . . | . . . .',
  'C m_ h h_ | h m_ o h_ | h m_ h h_ | h m_ o h_',
  hatMtl, hatMtl, 'h h_ h h_ | . . . . | . . . . | . . . .',

  // Phase II (13-20)
  'C h_ h h_ | h h_ o h_ | h h_ h h_ | h h_ o h_',
  hat16, hat16, hat16,
  'C h_ h h_ | h h_ o h_ | h h_ h h_ | h h_ o h_',
  hat16, hat16, 'C . . . | . . C . | . . . . | . . . .',

  // Breakdown (21-24)
  'C . . . | . . . . | . . m_ . | . . . .',
  'C . . . | . . . . | . . m_ . | . . . .',
  'R2 . . . | . . . . | h_ . m_ . | h_ . m_ .',
  'h h h h | h h h h | . . . . | . . . .',

  // Climax Chorus (25-32)
  'C h_ h h_ | h h_ o h_ | C h_ h h_ | h h_ o h_',
  hat16, hat16, 'C h_ h h_ | h h_ o h_ | . . . . | . . . .',
  'C h_ h h_ | h h_ o h_ | C h_ h h_ | h h_ o h_',
  hat16, hatMtl, 'C . . . | . . . . | . . . . | . . . .',

  // Final Barrage (33-40)
  'C m_ h h_ | h m_ o h_ | C m_ h h_ | h m_ o h_',
  hatMtl, hatMtl, 'C m_ h h_ | . . . . | . . . . | . . . .',
  'C m_ h h_ | h m_ o h_ | C m_ h h_ | h m_ o h_',
  hatMtl, hatMtl, 'C . . . | . . . . | . . . . | . . . .',
];

export default {
  id: '10-caps-lord',
  title: 'X - THE CAPS LORD - "REIGN OF CAPS"',
  info: 'multi-chip boss anthem: D harmonic minor / A Phrygian dominant, 144 bpm (NES + VRC6 + FM bass & organ)',
  bpm,
  bars,
  targetLoudDb: -17.0,
  delayStepsL: 3,
  delayStepsR: 6,
  delayFeedback: 0.28,
  roomWet: 0.075,
  sections: [
    { name: 'The Lich Rises', bar: 1 },
    { name: 'Phase I: March', bar: 5 },
    { name: 'Phase II: Storm', bar: 13 },
    { name: 'CAPS LOCK Break', bar: 21 },
    { name: 'ALL CAPS Anthem', bar: 25 },
    { name: 'Final Barrage', bar: 33 },
  ],
  drums: {
    gain: 1.08,
    pitchScale: 1.0,
    lanes: [kickSnare, hatsAndFx],
  },
  channels: [
    {
      id: 'lead',
      name: 'Boss Pulse Lead',
      type: 'pulse',
      bars: leadBars,
      pwMacro: [0.125, 0.125, 0.25, 0.5],
      pwRate: 60,
      attack: 0.002,
      decay: 0.12,
      sustain: 0.78,
      release: 0.04,
      vibRate: 6.2,
      vibDepth: 0.22,
      vibDelay: 0.13,
      slideTime: 0.04,
      hpf: 210,
      lpf: 8800,
      pan: -0.10,
      gain: 0.46,
      delaySend: 0.22,
      echoSteps: 3,
      echoGain: 0.18,
      echoPan: 0.46,
    },
    {
      id: 'harmony',
      name: 'VRC6 Twin Lead',
      type: 'vrc6saw',
      bars: harmonyBars,
      attack: 0.003,
      decay: 0.12,
      sustain: 0.72,
      release: 0.04,
      vibRate: 6.0,
      vibDepth: 0.18,
      vibDelay: 0.15,
      detune: 6,
      hpf: 250,
      lpf: 7000,
      pan: 0.35,
      gain: 0.27,
      delaySend: 0.16,
    },
    {
      id: 'shadow',
      name: 'Octave Shadow',
      type: 'pulse',
      bars: shadowBars,
      pw: 0.5,
      attack: 0.003,
      decay: 0.14,
      sustain: 0.65,
      release: 0.035,
      detune: -5,
      hpf: 190,
      lpf: 5800,
      pan: -0.32,
      gain: 0.17,
    },
    {
      id: 'organ',
      name: 'FM Gothic Organ',
      kind: 'chord',
      mode: 'fmOrgan',
      baseOctave: 3,
      fmRatio: 2.0,
      fmIndex: 1.85,
      fmDecay: 0.22,
      bars: organBars,
      attack: 0.004,
      decay: 0.25,
      sustain: 0.62,
      release: 0.09,
      hpf: 180,
      lpf: 5800,
      pan: 0.0,
      gain: 0.40,
      duck: 0.34,
      delaySend: 0.22,
    },
    {
      id: 'arp',
      name: '60Hz Power Arp',
      kind: 'chord',
      mode: 'arp',
      baseOctave: 4,
      arpRate: 60,
      pw: 0.16,
      bars: arpBars,
      attack: 0.002,
      decay: 0.10,
      sustain: 0.42,
      release: 0.025,
      hpf: 380,
      lpf: 6800,
      pan: -0.45,
      gain: 0.17,
      duck: 0.34,
      delaySend: 0.16,
    },
    {
      id: 'motif',
      name: 'Haunted Motif Bell',
      type: 'fm',
      bars: motifBars,
      fmRatio: 3.0,
      fmIndex: 2.3,
      fmDecay: 0.28,
      fmFloor: 0.10,
      fmFb: 0.18,
      attack: 0.002,
      decay: 0.32,
      sustain: 0.22,
      release: 0.18,
      hpf: 280,
      lpf: 9500,
      pan: 0.15,
      gain: 0.38,
      delaySend: 0.42,
    },
    {
      id: 'bass',
      name: 'YM2612 FM Growl Bass',
      type: 'fmBass',
      bars: bassBars,
      fmRatio: 2.0,
      fmIndex: 2.85,
      fmDecay: 0.075,
      fmFloor: 0.24,
      fmFb: 0.28,
      fmDrive: 1.45,
      attack: 0.0015,
      decay: 0.12,
      sustain: 0.68,
      release: 0.022,
      lpf: 2600,
      lpQ: 1.1,
      hpf: 36,
      pan: 0.0,
      gain: 0.78,
      duck: 0.32,
    },
  ],
};
