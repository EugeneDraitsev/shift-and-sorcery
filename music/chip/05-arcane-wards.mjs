// SHIFT & SORCERY - V - THE ARCANE WARDS - "catacomb of wards"
// Dark Gothic Dungeon-Synth Chiptune: C harmonic minor | 108 BPM | 32 bars (71.1 s seamless loop)
//
// Voices: cold baroque harpsichord, cathedral pipe organ, haunting lo-fi dungeon choir,
//         tolling tubular bell, warm filtered gothic pulse-reed lead, dark VRC6 cello harmony,
//         brooding Moog-chip bass, war-drums & frame drums in a stone-hall reverb.
//
// Form:
//   Bars  1-4  : Sanctum Intro — tolling bell, cold harpsichord (low -> high case), dark choir & war-drums
//   Bars  5-12 : Theme A — brooding gothic march quoting the menu hook (C -> G -> Ab -> G)
//   Bars 13-20 : Theme B — "Shifting Monoliths" (driving full-time dark action, Fm -> Cm -> Ddim -> G7)
//   Bars 21-24 : Stone Echo Break — haunted triangle/bell menu motif, choir swell, frame-drum procession
//   Bars 25-32 : Procession A' — full cathedral organ + twin dark voices + driving beat back into loop

const bpm = 108;
const bars = 32;

// --- Lead: Warm Dark-Filtered Gothic Pulse-Reed (stays in rich brooding C4-G5 range!) ---
const leadBars = [
  // Intro (1-4): lets tolling bell, harpsichord & choir establish the crypt atmosphere
  '.', '.', '.',
  '. . . . | . . . . | . . . . | G4_ . B4 .',

  // Theme A (5-12): Cm | Ab | Fm | G7 | Cm | Ab | Ddim | G7
  // Directly echoes 00-menu's iconic motif (root -> 5 -> b6 -> 5) in dark gothic phrasing!
  'C5! - G5 - | Ab5 - - G5 | - - . Eb5 | D5 - C5 -',
  'Eb5 - - D5 | C5 - - . | . Ab4 C5 Eb5 | F5 - Eb5 -',
  'F5! - C5 - | Ab5 - G5 F5 | Eb5 - D5 C5 | D5 - - .',
  'B4>D5! - - G5 | F5 - Eb5 D5 | B4 - - D5 | G5 - . .',
  'G5! - . C5 | Eb5 - G5 - | Ab5 - G5 F5 | Eb5 - - .',
  'Ab5! - . Eb5 | G5 - F5 Eb5 | C5 - - Eb5 | Ab5 - G5 -',
  'F5! - . D5 | B4 - D5 F5 | Ab5! - G5 F5 | D5 - . .',
  'G5! - - F5 | D5 - B4 - | D5 - G5 - | B5! - . .',

  // Theme B — Shifting Monoliths (13-20): Fm | Cm | Ddim | G7 | Ab | Fm | G7 | G7
  'Ab5! - - G5 | F5 - - Eb5 | C5 - Eb5 F5 | Ab5 - - .',
  'G5! - - F5 | Eb5 - - D5 | C5 - D5 Eb5 | G5 - - .',
  'F5! - . Ab5 | B5 - Ab5 F5 | D5 - F5 Ab5 | B5! - . .',
  'G5! - F5 D5 | B4 - D5 G5 | F5 - D5 B4 | G4 - . .',
  'C6! - - Bb5 | Ab5 - - G5 | Eb5 - G5 Ab5 | C6 - - .',
  'Ab5! - - G5 | F5 - - C5 | F5 - G5 Ab5 | C6 - B5 Ab5',
  'G5! - - F5 | D5 - - B4 | G5 - F5 D5 | B4 - D5 F5',
  'G5! - B5 - | D6 - - B5 | G5 F5 D5 B4 | G4 - . .',

  // Stone Echo Break (21-24): rests while haunted ocarina/triangle quotes menu hook
  '.', '.', '.',
  '. . . . | . . . . | G4 . B4 . | D5 F5 G5 B5',

  // Procession A' (25-32): full gothic power return!
  'C5! - G5 - | Ab5 - - G5 | - - Eb5 D5 | C5 - Eb5 G5',
  'Ab5! - . G5 | Eb5 - - C5 | Eb5 - F5 G5 | Ab5 - G5 F5',
  'F5! - C5 - | Ab5 - G5 F5 | Eb5 - D5 C5 | D5 - F5 Ab5',
  'B4>D5! - - G5 | B5 - Ab5 G5 | F5 - D5 B4 | G5 - . .',
  'C6! - . G5 | Ab5 - - G5 | Eb5 - G5 C6 | Bb5 - G5 -',
  'Ab5! - . Eb5 | G5 - F5 Eb5 | C5 - Eb5 Ab5 | G5 - F5 Eb5',
  'F5! - . D5 | B4 - D5 F5 | Ab5! - G5 F5 | D5 - F5 Ab5',
  'G5! - - F5 | D5 - B4 - | G4 B4 D5 F5 | G5! . . .',
];

// --- Dark Cello / VRC6 Counter-Voice (rich brooding thirds & melancholic harmony) ---
const celloBars = [
  '.', '.', '.', '.',
  // Silent first 4 bars of A to give space, enters darkly at bar 9
  '.', '.', '.', '.',
  'Eb4 - - . | C4 - Eb4 - | F4 - Eb4 D4 | C4 - - .',
  'Eb4 - - . | Eb4 - D4 C4 | Ab3 - - C4 | Eb4 - D4 -',
  'D4 - - . | Ab3 - B3 D4 | F4 - Eb4 D4 | B3 - . .',
  'D4 - - D4 | B3 - G3 - | B3 - D4 - | G4 - . .',

  // Theme B (13-20): deep mournful cello harmony under the soaring lead
  'F4! - - Eb4 | C4 - - C4 | Ab3 - C4 D4 | F4 - - .',
  'Eb4! - - D4 | C4 - - B3 | G3 - B3 C4 | Eb4 - - .',
  'D4! - . F4 | Ab4 - F4 D4 | B3 - D4 F4 | Ab4 - . .',
  'D4! - D4 B3 | G3 - B3 D4 | D4 - B3 G3 | G3 - . .',
  'Ab4! - - G4 | Eb4 - - Eb4 | C4 - Eb4 F4 | Ab4 - - .',
  'F4! - - Eb4 | C4 - - Ab3 | C4 - Eb4 F4 | Ab4 - G4 F4',
  'D4! - - D4 | B3 - - G3 | D4 - D4 B3 | G3 - B3 D4',
  'D4! - G4 - | B4 - - G4 | D4 D4 B3 G3 | G3 - . .',

  // Break (21-24): rests
  '.', '.', '.', '.',

  // Procession A' (25-32): dark counter-melody & thirds
  'G4 - Eb4 - | F4 - - Eb4 | - - C4 B3 | G3 - C4 Eb4',
  'Eb4 - . Eb4 | C4 - - Ab3 | C4 - D4 Eb4 | F4 - Eb4 D4',
  'C4 - Ab3 - | F4 - Eb4 C4 | C4 - B3 Ab3 | B3 - D4 F4',
  'G3>B3 - - D4 | G4 - F4 D4 | D4 - B3 G3 | D4 - . .',
  'G4 - . Eb4 | F4 - - Eb4 | C4 - Eb4 G4 | G4 - Eb4 -',
  'Eb4 - . C4 | Eb4 - D4 C4 | Ab3 - C4 Eb4 | Eb4 - D4 C4',
  'D4 - . B3 | Ab3 - B3 D4 | F4 - Eb4 D4 | B3 - D4 F4',
  'D4 - - D4 | B3 - G3 - | G3 B3 D4 F4 | D4 . . .',
];

// --- Cold Baroque Harpsichord (arcane lowercase / UPPERCASE register figure with breathing room!) ---
const harpBars = [
  // Intro (1-4): 2 bars low (lowercase) -> 2 bars high (UPPERCASE) — clear, cold, spacious!
  'C3 . G3 . | Eb3 . G3 . | C4 . G3 . | Eb3 . D3 .',
  'C3 . G3 . | Eb3 . G3 . | B3 . G3 . | Eb3 . C3 .',
  'Ab4 . Eb5 . | C5 . Eb5 . | Ab5 . G5 . | Eb5 . C5 .',
  'G4 . D5 . | B4 . D5 . | G5 . F5 . | D5 . B4 .',

  // Theme A (5-12): subtle sparse baroque accompaniment (keeps verse clean & moody!)
  'C3 . G3 Eb3 | . . G3 . | C4 . G3 . | . . . .',
  'Ab2 . Eb3 C3 | . . Eb3 . | Ab3 . Eb3 . | . . . .',
  'F2 . C3 Ab2 | . . C3 . | F3 . C3 . | . . . .',
  'G2 . D3 B2 | . . D3 . | G3 . F3 . | D3 . B2 .',
  'C4 . G4 Eb4 | . . G4 . | C5 . G4 . | . . . .',
  'Ab3 . Eb4 C4 | . . Eb4 . | Ab4 . Eb4 . | . . . .',
  'D4 . Ab4 F4 | . . Ab4 . | B4 . Ab4 . | F4 . D4 .',
  'G3 . D4 B3 | . . F4 . | G4 . D4 . | B3 . G3 .',

  // Theme B — Shifting Monoliths (13-20): flowing Castlevania baroque arpeggios!
  'F3 C4 Ab3 C4 | F4 C4 Ab3 C4 | F3 C4 Ab3 C4 | F4 Eb4 C4 Ab3',
  'C3 G3 Eb3 G3 | C4 G3 Eb3 G3 | C3 G3 Eb3 G3 | C4 Bb3 G3 Eb3',
  'D3 Ab3 F3 Ab3 | B3 Ab3 F3 Ab3 | D4 Ab3 F3 Ab3 | B3 Ab3 F3 D3',
  'G3 D4 B3 D4 | F4 D4 B3 D4 | G4 F4 D4 B3 | G3 . . .',
  'Ab3 Eb4 C4 Eb4 | Ab4 Eb4 C4 Eb4 | Ab3 Eb4 C4 Eb4 | Ab4 G4 Eb4 C4',
  'F3 C4 Ab3 C4 | F4 C4 Ab3 C4 | F3 C4 Ab3 C4 | F4 Eb4 C4 Ab3',
  'G3 D4 B3 D4 | F4 D4 B3 D4 | G4 D4 B3 D4 | F4 D4 B3 G3',
  'G3 B3 D4 F4 | G4 F4 D4 B3 | G3 B3 D4 G4 | B4! . . .',

  // Break (21-24): rests first 2 bars so ocarina hook echoes alone, then creeps back in!
  '.', '.',
  'F3 . C4 . | Ab3 . C4 . | F4 . C4 . | Ab3 . F3 .',
  'G3 . D4 . | B3 . D4 . | G4 B4 D5 F5 | G5 . . .',

  // Procession A' (25-32): alternating lowercase / UPPERCASE baroque arps
  'C3 G3 Eb3 G3 | C4 G3 Eb3 G3 | C3 G3 Eb3 G3 | C4 G3 Eb3 D3',
  'Ab2 Eb3 C3 Eb3 | Ab3 Eb3 C3 Eb3 | Ab2 Eb3 C3 Eb3 | Ab3 G3 Eb3 C3',
  'F3 C4 Ab3 C4 | F4 C4 Ab3 C4 | F3 C4 Ab3 C4 | F4 Eb4 C4 Ab3',
  'G3 D4 B3 D4 | F4 D4 B3 D4 | G4 F4 D4 B3 | G3 D4 B3 G3',
  'C4 G4 Eb4 G4 | C5 G4 Eb4 G4 | C4 G4 Eb4 G4 | C5 Bb4 G4 Eb4',
  'Ab3 Eb4 C4 Eb4 | Ab4 Eb4 C4 Eb4 | Ab3 Eb4 C4 Eb4 | Ab4 G4 Eb4 C4',
  'D4 Ab4 F4 Ab4 | B4 Ab4 F4 Ab4 | D5 B4 Ab4 F4 | D4 B3 Ab3 F3',
  'G3 D4 B3 D4 | F4 D4 B3 G3 | D3 B2 G2 B2 | D3 . . .',
];

// --- Cathedral Pipe Organ (massive gothic pillars on Intro, Chorus B & Procession A') ---
const organBars = [
  // Intro (1-4): dark organ drone
  'Cm_ - - - | - - - - | - - - - | - - - -',
  'Cm_ - - - | - - - - | - - - - | - - - .',
  'Ab_ - - - | - - - - | - - - - | - - - .',
  'G7 - - - | - - - - | - - - - | - - . .',
  // Theme A (5-12): silent bars 5-8, enters subtly bars 9-12
  '.', '.', '.', '.',
  'Cm_ - - - | - - - - | - - - - | - - - .',
  'Ab_ - - - | - - - - | - - - - | - - - .',
  'Ddim_ - - - | - - - - | - - - - | - - - .',
  'G7 - - - | - - - - | G7 - - . | . . . .',
  // Theme B (13-20): rich gothic cathedral chords!
  'Fm! - - - | - - - - | Fm - - - | - - - .',
  'Cm! - - - | - - - - | Cm - - - | - - - .',
  'Ddim! - - - | - - - - | Ddim - - - | - - - .',
  'G7! - - - | - - - - | G7 - - . | . . . .',
  'Ab! - - - | - - - - | Ab - - - | - - - .',
  'Fm! - - - | - - - - | Fm - - - | - - - .',
  'G7! - - - | - - - - | G7 - - - | - - - .',
  'G7! - - - | - - - - | G7! - . . | . . . .',
  // Break (21-24): low solemn pedal chords
  'Cm_ - - - | - - - - | - - - - | - - - .',
  'Ab_ - - - | - - - - | - - - - | - - - .',
  'Fm_ - - - | - - - - | - - - - | - - - .',
  'G7 - - - | - - - - | G7! - - . | . . . .',
  // Procession A' (25-32): majestic full pipe organ
  'Cm! - - - | - - - - | Cm - - - | - - - .',
  'Ab! - - - | - - - - | Ab - - - | - - - .',
  'Fm! - - - | - - - - | Fm - - - | - - - .',
  'G7! - - - | - - - - | G7 - - - | - - - .',
  'Cm! - - - | - - - - | Cm - - - | - - - .',
  'Ab! - - - | - - - - | Ab - - - | - - - .',
  'Ddim! - - - | - - - - | Ddim - - - | - - - .',
  'G7! - - - | - - - - | G7! - . . | . . . .',
];

// --- Haunting 90s Dungeon-Synth Dark Choir Pad ("Ooh" vowel formants floating in reverb) ---
const choirBars = [
  'Cm - - - | - - - - | - - - - | - - - -',
  'Cm - - - | - - - - | - - - - | - - - .',
  'Ab - - - | - - - - | - - - - | - - - .',
  'G - - - | - - - - | - - - - | - - . .',
  '.', '.', '.', '.',
  'Cm - - - | - - - - | - - - - | - - - .',
  'Ab - - - | - - - - | - - - - | - - - .',
  'Ddim - - - | - - - - | - - - - | - - - .',
  'G - - - | - - - - | - - - - | - - . .',
  'Fm - - - | - - - - | - - - - | - - - .',
  'Cm - - - | - - - - | - - - - | - - - .',
  'Ddim - - - | - - - - | - - - - | - - - .',
  'G - - - | - - - - | - - - - | - - . .',
  'Ab - - - | - - - - | - - - - | - - - .',
  'Fm - - - | - - - - | - - - - | - - - .',
  'G - - - | - - - - | - - - - | - - - .',
  'G - - - | - - - - | - - . . | . . . .',
  'Cm - - - | - - - - | - - - - | - - - .',
  'Ab - - - | - - - - | - - - - | - - - .',
  'Fm - - - | - - - - | - - - - | - - - .',
  'G - - - | - - - - | - - - - | - - . .',
  'Cm - - - | - - - - | - - - - | - - - .',
  'Ab - - - | - - - - | - - - - | - - - .',
  'Fm - - - | - - - - | - - - - | - - - .',
  'G - - - | - - - - | - - - - | - - - .',
  'Cm - - - | - - - - | - - - - | - - - .',
  'Ab - - - | - - - - | - - - - | - - - .',
  'Ddim - - - | - - - - | - - - - | - - - .',
  'G - - - | - - - - | - - . . | . . . .',
];

// --- Cathedral Tolling Bell (ominous doom strikes at section entrances!) ---
const bellBars = [
  'C3! - - - | - - - - | - - - - | - - - -', '.', '.', '.',
  'C3! - - - | - - - - | - - - - | - - - .', '.', '.', '.',
  '.', '.', '.', '.',
  'F3! - - - | - - - - | - - - - | - - - .', '.', '.', '.',
  'Ab3! - - - | - - - - | - - - - | - - - .', '.', '.', 'G3! - - - | - - - - | . . . . | . . . .',
  'C3! - - - | - - - - | - - - - | - - - .', '.', '.', '.',
  'C3! - - - | - - - - | - - - - | - - - .', '.', '.', '.',
  '.', '.', '.', 'G3! - - - | - - - - | . . . . | . . . .',
];

// --- Haunted Triangle Ocarina / Music Box (plays the Menu Hook in Break C!) ---
const boxBars = [
  '.', '.', '.', '.',
  '.', '.', '.', '.', '.', '.', '.', '.',
  '.', '.', '.', '.', '.', '.', '.', '.',
  // Break C (21-24): eerie menu motif (C -> G -> Ab -> G) echoing in stone corridors!
  'C5! - . G5 | Ab5 - - G5 | - - . . | . . . .',
  'Eb5 - . G5 | Ab5 - - C6 | - - . . | . . . .',
  'F5! - . Ab5 | C6 - - Ab5 | - - . . | . . . .',
  'G5! - . B5 | D6 - - B5 | G5 - . . | . . . .',
  '.', '.', '.', '.', '.', '.', '.', '.',
];

// --- Deep Brooding Dungeon Moog-Pulse Bass ---
const bassBars = [
  // Intro (1-4): deep solemn notes -> dark pulse walk
  'C2 - - - | - - - - | - - - - | - - - -',
  'C2 - - - | - - - - | C2 - . G1 | C2 - . .',
  'Ab1! - . Ab1 | . . Eb2 . | Ab1 - . Ab1 | . . G1 .',
  'G1! - . G1 | . . B1 . | D2 - . B1 | G1 . . .',

  // Theme A (5-12): weighty half-time gothic pulse (same vibe as 00-menu!)
  'C2! - . . | . . C2 . | . . G1 . | C2 . G1 .',
  'Ab1! - . . | . . Ab1 . | . . Eb2 . | Ab1 . G1 .',
  'F1! - . . | . . F1 . | . . C2 . | F1 . G1 .',
  'G1! - . . | . . G1 . | B1 . D2 . | G2 . D2 B1',
  'C2! . C2 . | . C2 G1 . | C2 . C2 . | Eb2 . D2 .',
  'Ab1! . Ab1 . | . Ab1 Eb2 . | Ab1 . Ab1 . | C2 . Bb1 .',
  'D2! . D2 . | . D2 Ab1 . | D2 . F2 . | D2 . B1 .',
  'G1! . G1 . | B1 . D2 . | G2 . F2 D2 | B1 . G1 .',

  // Theme B — Shifting Monoliths (13-20): relentless driving dark 8th-note dungeon march!
  'F1! . F1 F2 | . F1 F2 . | F1 . F1 F2 | . C2 Ab1 .',
  'C2! . C2 C3 | . C2 C3 . | C2 . C2 C3 | . G2 Eb2 .',
  'D2! . D2 D3 | . D2 Ab2 . | D2 . D2 F2 | . D2 B1 .',
  'G1! . G1 G2 | . G1 B1 . | D2 . F2 D2 | B1 . G1 .',
  'Ab1! . Ab1 Ab2 | . Ab1 Ab2 . | Ab1 . Ab1 Ab2 | . Eb2 C2 .',
  'F1! . F1 F2 | . F1 F2 . | F1 . F1 Ab1 | . C2 F2 .',
  'G1! . G1 G2 | . G1 B1 . | D2 . B1 G1 | B1 . D2 .',
  'G1! . G2 . | G1 . B1 . | D2 . F2 . | G2! . . .',

  // Break (21-24): solemn drone -> climbing tension
  'C2! - - - | - - - - | - - - - | - - - .',
  'Ab1! - - - | - - - - | - - - - | - - - .',
  'F1! - . . | F1 - . . | F1 . Ab1 . | C2 . F2 .',
  'G1! . G1 . | G1 . B1 . | D2 G1 B1 D2 | G2! . . .',

  // Procession A' (25-32): driving dark gothic momentum!
  'C2! . C2 C3 | . C2 G2 . | C2 . C2 C3 | . Eb2 D2 .',
  'Ab1! . Ab1 Ab2 | . Ab1 Eb2 . | Ab1 . Ab1 Ab2 | . C2 G1 .',
  'F1! . F1 F2 | . F1 C2 . | F1 . F1 F2 | . Ab1 G1 .',
  'G1! . G1 G2 | . G1 B1 . | D2 . F2 D2 | B1 . G1 .',
  'C2! . C2 C3 | . C2 G2 . | C2 . C2 C3 | . Bb1 G1 .',
  'Ab1! . Ab1 Ab2 | . Ab1 Eb2 . | Ab1 . Ab1 Ab2 | . G1 Ab1 .',
  'D2! . D2 D3 | . D2 Ab2 . | D2 . F2 D2 | B1 . Ab1 .',
  'G1! . G1 G2 | B1 . D2 . | G2 F2 D2 B1 | G1! . . .',
];

// --- Dungeon War-Drums, Frame Drums & Gothic Chiptune Beat ---
const halfBeat  = 'D . . . | . . K . | S . . . | . K . .';
const halfBeat2 = 'D . . . | . f K . | S . . f | . K . .';
const marchBeat = 'D . . K | S . . f | K . K . | S . . g';
const marchBt2  = 'D . . K | S . f K | K . K . | S . f .';

const kickSnare = [
  // Intro (1-4)
  'D . . . | . . . . | . . . . | . . . .',
  'D . . . | . . . . | f . . f | . f . .',
  'D . . . | . . f . | D . . f | . . f .',
  'D . . . | f . f . | t1 . t2 . | t3 t4 S! .',
  // Theme A (5-12): moody half-time gothic march -> builds on bar 9!
  halfBeat, halfBeat2, halfBeat, 'D . . . | . . K . | S . t2 t3 | t4 . S .',
  marchBeat, marchBt2, marchBeat, 'D . . K | S . t1 t2 | t2 t3 t4 . | S! . . .',
  // Theme B (13-20): full-time driving dark action beat!
  marchBeat, marchBt2, marchBeat, 'D . . K | S . f K | K . t2 t3 | S . S .',
  marchBeat, marchBt2, marchBeat, 'D . S . | D . S . | t1 t2 t3 t4 | S! . . .',
  // Break (21-24): cavernous war-drum heartbeat + frame-drum procession!
  'D . . . | . . K_ . | . . . . | . . f_ .',
  'D . . . | . . K_ . | . . f_ . | . . f_ .',
  'D . . f | . . D . | f . f . | D . f f',
  'D . S . | D . S . | t1 t2 t3 t4 | S+S S! . .',
  // Procession A' (25-32): heavy driving gothic finale!
  marchBeat, marchBt2, marchBeat, 'D . . K | S . f K | K . t1 t2 | S . t3 t4',
  marchBeat, marchBt2, marchBeat, 'D . . K | S . t1 t2 | t3 t4 S . | S! . . .',
];

const hatDark8  = 'h_ . h_ . | h_ . o_ . | h_ . h_ . | h_ . o_ .';
const hatDark16 = 'h_ . h_ h_ | h_ . o_ h_ | h_ . h_ h_ | h_ . o_ h_';

const hatsAndFx = [
  // Intro (1-4)
  '.', '.',
  'W . . . | . . . . | . . . . | . . . .',
  '. . . . | . . . . | . . . . | . . . .',
  // Theme A (5-12)
  'C . h_ . | h_ . o_ . | h_ . h_ . | h_ . o_ .',
  hatDark8, hatDark8, 'h_ . h_ . | h_ . o_ . | . . . . | . . . .',
  'C . h_ h_ | h_ . o_ h_ | h_ . h_ h_ | h_ . o_ h_',
  hatDark16, hatDark16, 'h_ . h_ . | . . . . | . . . . | . . . .',
  // Theme B (13-20)
  'C . h_ h_ | h_ . o_ h_ | h_ . h_ h_ | h_ . o_ h_',
  hatDark16, hatDark16, hatDark16,
  'C . h_ h_ | h_ . o_ h_ | h_ . h_ h_ | h_ . o_ h_',
  hatDark16, hatDark16, 'C . . . | C . . . | . . . . | . . . .',
  // Break (21-24)
  'C . . . | . . . . | . . m_ . | . . . .',
  '. . . . | . . . . | . . m_ . | . . . .',
  'W . . . | . . . . | . . . . | . . . .',
  'h_ . h_ . | h_ . h_ . | . . . . | . . . .',
  // Procession A' (25-32)
  'C . h_ h_ | h_ . o_ h_ | h_ . h_ h_ | h_ . o_ h_',
  hatDark16, hatDark16, hatDark16,
  'C . h_ h_ | h_ . o_ h_ | h_ . h_ h_ | h_ . o_ h_',
  hatDark16, hatDark16, 'C . . . | . . . . | . . . . | . . . .',
];

export default {
  id: '05-arcane-wards',
  title: 'V - THE ARCANE WARDS - "catacomb of wards"',
  info: 'dungeon-synth chiptune: C harmonic minor, 108 bpm (organ, dark choir, harpsichord, gothic lead, war-drums)',
  bpm,
  bars,
  targetLoudDb: -17.0,
  delayStepsL: 3,
  delayStepsR: 6,
  delayFeedback: 0.34,
  reverbDecay: 0.74,
  reverbWet: 0.42,
  sections: [
    { name: 'Sanctum Intro', bar: 1 },
    { name: 'Theme A', bar: 5 },
    { name: 'Monoliths B', bar: 13 },
    { name: 'Stone Break', bar: 21 },
    { name: "Procession A'", bar: 25 },
  ],
  drums: {
    gain: 0.96,
    pitchScale: 0.96,
    lanes: [kickSnare, hatsAndFx],
  },
  channels: [
    {
      id: 'lead',
      name: 'Gothic Pulse-Reed Lead',
      type: 'gothicLead',
      bars: leadBars,
      pwMacro: [0.18, 0.25, 0.32],
      pwRate: 45,
      attack: 0.008,
      decay: 0.18,
      sustain: 0.76,
      release: 0.08,
      vibRate: 5.0,
      vibDepth: 0.22,
      vibDelay: 0.16,
      slideTime: 0.055,
      hpf: 200,
      lpf: 4000,
      lpQ: 0.95,
      pan: -0.08,
      gain: 0.49,
      delaySend: 0.28,
      reverbSend: 0.42,
    },
    {
      id: 'cello',
      name: 'Dark VRC6 Cello',
      type: 'vrc6saw',
      bars: celloBars,
      attack: 0.025,
      decay: 0.22,
      sustain: 0.75,
      release: 0.12,
      vibRate: 4.8,
      vibDepth: 0.18,
      vibDelay: 0.20,
      detune: 5,
      hpf: 160,
      lpf: 2400,
      lpQ: 0.85,
      pan: 0.34,
      gain: 0.29,
      reverbSend: 0.46,
    },
    {
      id: 'harpsichord',
      name: 'Baroque Harpsichord',
      type: 'harpsichord',
      bars: harpBars,
      attack: 0.002,
      decay: 0.24,
      sustain: 0.16,
      release: 0.14,
      hpf: 260,
      lpf: 5400,
      pan: -0.36,
      gain: 0.29,
      delaySend: 0.24,
      reverbSend: 0.45,
      duck: 0.20,
    },
    {
      id: 'organ',
      name: 'Cathedral Pipe Organ',
      kind: 'chord',
      mode: 'cathedralOrgan',
      baseOctave: 3,
      bars: organBars,
      attack: 0.035,
      decay: 0.35,
      sustain: 0.82,
      release: 0.22,
      hpf: 140,
      lpf: 2800,
      pan: 0.0,
      gain: 0.30,
      duck: 0.32,
      reverbSend: 0.52,
    },
    {
      id: 'choir',
      name: 'Dungeon Choir Pad',
      kind: 'chord',
      mode: 'darkChoir',
      vowel: 'ooh',
      baseOctave: 4,
      bars: choirBars,
      attack: 0.26,
      decay: 0.40,
      sustain: 0.85,
      release: 0.40,
      hpf: 220,
      lpf: 2600,
      pan: 0.18,
      gain: 0.36,
      duck: 0.28,
      reverbSend: 0.65,
    },
    {
      id: 'bell',
      name: 'Cathedral Toll Bell',
      type: 'tollBell',
      bars: bellBars,
      attack: 0.003,
      decay: 1.6,
      sustain: 0.08,
      release: 0.8,
      hpf: 120,
      lpf: 4800,
      pan: -0.22,
      gain: 0.36,
      reverbSend: 0.72,
    },
    {
      id: 'box',
      name: 'Haunted Ocarina Hook',
      type: 'nesTri',
      bars: boxBars,
      attack: 0.012,
      decay: 0.30,
      sustain: 0.45,
      release: 0.24,
      vibRate: 4.8,
      vibDepth: 0.18,
      vibDelay: 0.18,
      hpf: 280,
      lpf: 3600,
      pan: 0.12,
      gain: 0.36,
      delaySend: 0.48,
      reverbSend: 0.60,
    },
    {
      id: 'bass',
      name: 'Dungeon Moog-Pulse Bass',
      type: 'dungeonBass',
      bars: bassBars,
      attack: 0.004,
      decay: 0.16,
      sustain: 0.68,
      release: 0.04,
      lpf: 260,
      lpEnv: 880,
      lpDecay: 0.12,
      lpQ: 2.0,
      hpf: 34,
      pan: 0.0,
      gain: 0.86,
      duck: 0.32,
    },
  ],
};
