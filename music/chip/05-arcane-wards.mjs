// SHIFT & SORCERY - V - THE ARCANE WARDS - "glyph & ward"
// Multi-chip chiptune (NES 2A03 + VRC6 + FM Bell + 60Hz Arp + LFSR Drums)
// Key: C harmonic/natural minor | 132 BPM | 36 bars (65.5 s seamless loop)
//
// Form:
//   Bars  1-4  : Intro — sparkling arcane crystal bell & bass entrance
//   Bars  5-12 : Verse A — sly, bouncy dark-magic groove (quotes menu hook C-G-Ab-G)
//   Bars 13-20 : Chorus B — soaring heroic UPPERCASE chorus with 60Hz arps & harmony
//   Bars 21-24 : Break C — half-time mystical echo of the menu hook + riser build
//   Bars 25-32 : Verse A' — full-power overdrive return with twin harmony & off-beat arps
//   Bars 33-36 : Tag D — lowercase/UPPERCASE call-and-response turnaround into loop

const bpm = 132;
const bars = 36;

// --- Lead 1: NES/Shovel-Knight Pulse (12.5% transient bite -> 25% body, delayed vibrato) ---
const leadBars = [
  // Intro (1-4): lets crystal bell & bass set the stage, enters with crisp pickup on bar 4
  '.', '.', '.',
  '. . . . | . . . . | G4 . B4 . | D5 F5 G5 B5',

  // Verse A (5-12): Cm | Ab | Fm | G7 | Cm | Bb | Ab | G7
  'C5! - . G5 | Ab5 - - G5 | . Eb5 . D5 | C5 - D5 Eb5',
  'F5 - . Eb5 | C5 - - . | . Ab4 C5 Eb5 | G5 - F5 Eb5',
  'F5! - . C5 | Ab5 - G5 F5 | Eb5 - D5 C5 | D5 - . .',
  'B4>D5! - . G5 | F5 - Eb5 D5 | B4 - D5 F5 | G5 - B5 .',
  // Uppercase octave leap!
  'C6! - . G5 | Ab5 - - G5 | . Eb5 . F5 | G5 - C6 -',
  'Bb5! - . F5 | G5 - F5 D5 | . Bb4 D5 F5 | Bb5 - A5+Bb5 G5',
  'Ab5! - . Eb5 | G5 - F5 Eb5 | D5 - C5 Bb4 | C5 - Eb5 G5',
  'F#5>G5! - - - | B5! - - G5 | F5 D5 B4 D5 | G5! . . .',

  // Chorus B (13-20): Ab | Bb | Cm | Cm->G/B | Ab | Bb | Fm->Ddim | G7
  'Eb6! - - D6 | C6 - - Bb5 | Ab5 - Bb5 C6 | Eb6 - . .',
  'D6! - - C6 | Bb5 - - F5 | G5 - Bb5 D6 | F6! - . .',
  'Eb6! - . D6 | C6 - G5 - | Eb5 - G5 C6 | D6 - Eb6 -',
  'D6! - - C6 | B5 - - G5 | D6 - C6 B5 | G5 - . .',
  'C6! - - Bb5 | Ab5 - - Eb5 | F5 - Ab5 C6 | Eb6 - . .',
  'D6! - - C6 | Bb5 - - F5 | Bb5 - C6 D6 | F6! - Eb6 D6',
  'C6! - . Ab5 | F5 - Ab5 C6 | B5! - Ab5 F5 | D5 - F5 Ab5',
  'G5! - B5 - | D6 - F6 - | G6! - F6 D6 | B5 G5 D5 B4',

  // Break C (21-24): silence for haunting bell hook, then screaming lead pickup bar 24
  '.', '.', '.',
  '. . . . | . . . . | G4 B4 D5 F5 | G5 B5 D6 F6',

  // Verse A' — Overdrive Return (25-32): ornamented climax version
  'C6! - . G5 | Ab5 - - G5 | . Eb5 F5+Eb5 D5 | C5 - D5 Eb5',
  'F5! - . Eb5 | C5 - Eb5 G5 | Ab5 - G5 F5 | Eb5 - D5 C5',
  'F5! - . C5 | Ab5 - G5 F5 | Eb5 - D5 C5 | D5 - F5 Ab5',
  'F#5>G5! - . B5 | D6 - C6 B5 | G5 - F5 D5 | G5 - B5! .',
  'C6! - . G5 | Ab5 - - G5 | Eb6! - D6 C6 | G5 - C6 -',
  'Bb5! - . F5 | G5 - F5 D5 | Bb5 - C6 D6 | F6! - D6 Bb5',
  'Ab5! - . Eb5 | G5 - F5 Eb5 | C6! - Bb5 Ab5 | G5 - Eb5 C5',
  'B4>D5! - G5 - | B5 - D6 - | F6 D6 B5 G5 | F5 D5 B4 G4',

  // Tag D (33-36): lowercase/UPPERCASE trade-off into seamless loop
  'C5* . . . | . . . . | C6! . G5* . | Eb5* . C5* .',
  'Ab4* . . . | . . . . | Ab5! . Eb5* . | C5* . Ab4* .',
  'F5! . Ab5 . | C6 . Ab5 . | F5 D5 B4 D5 | F5 Ab5 B5 D6',
  'G6! - . F6 | D6 B5 G5 F5 | D5 B4 G4 B4 | D5! . . .',
];

// --- Lead 2 / Harmony: Konami VRC6 Sawtooth (panned right, lush thirds & counter-melody) ---
const harmonyBars = [
  // Intro + first half of Verse A: sparse, lets Lead 1 breathe
  '.', '.', '.', '.',
  '.', '.', '.', '.',
  // Enters on Bar 9 (UPPERCASE lift!) with warm thirds/sixths harmony
  'Eb5! - . Eb5 | F5 - - Eb5 | . C5 . D5 | Eb5 - G5 -',
  'F5! - . D5 | D5 - D5 Bb4 | . F4 Bb4 D5 | F5 - - D5',
  'Eb5! - . C5 | Eb5 - D5 C5 | Bb4 - Ab4 G4 | Ab4 - C5 Eb5',
  'D5! - - - | G5! - - D5 | B4 G4 F4 B4 | D5! . . .',

  // Chorus B (13-20): soaring third-below harmony + dramatic voice leading
  'C6! - - Bb5 | Ab5 - - G5 | Eb5 - G5 Ab5 | C6 - . .',
  'Bb5! - - Ab5 | F5 - - D5 | D5 - F5 Bb5 | D6! - . .',
  'C6! - . Bb5 | G5 - Eb5 - | C5 - Eb5 G5 | Bb5 - C6 -',
  'B5! - - G5 | G5 - - D5 | B5 - G5 F5 | D5 - . .',
  'Ab5! - - G5 | Eb5 - - C5 | C5 - Eb5 Ab5 | C6 - . .',
  'Bb5! - - Ab5 | F5 - - D5 | F5 - Ab5 Bb5 | D6! - C6 Bb5',
  'Ab5! - . F5 | C5 - F5 Ab5 | Ab5! - F5 D5 | B4 - D5 F5',
  'D5! - G5 - | B5 - D6 - | D6! - B5 G5 | F5 D5 B4 G4',

  // Break C (21-24): rests
  '.', '.', '.', '.',

  // Verse A' Overdrive (25-32): full harmonized twin-lead glory!
  'Eb5! - . Eb5 | F5 - - Eb5 | . C5 . B4 | G4 - B4 C5',
  'C5! - . C5 | Ab4 - C5 Eb5 | F5 - Eb5 C5 | C5 - Bb4 Ab4',
  'C5! - . Ab4 | F5 - Eb5 C5 | C5 - Bb4 Ab4 | B4 - D5 F5',
  'D5! - . G5 | B5 - G5 F5 | D5 - B4 G4 | D5 - G5! .',
  'Eb5! - . Eb5 | F5 - - Eb5 | C6! - Bb5 G5 | Eb5 - G5 -',
  'F5! - . D5 | D5 - D5 Bb4 | F5 - G5 Bb5 | D6! - Bb5 F5',
  'Eb5! - . C5 | Eb5 - D5 C5 | Ab5! - G5 Eb5 | Eb5 - C5 Ab4',
  'G4! - D5 - | G5 - B5 - | D6 B5 G5 D5 | B4 G4 F4 D4',

  // Tag D (33-36): lowercase low punch answered by high harmony
  '. . C4* Eb4* | G4* . . . | G5! . Eb5* . | C5* . . .',
  '. . Ab3* C4* | Eb4* . . . | Eb5! . C5* . | Ab4* . . .',
  'C5! . F5 . | Ab5 . F5 . | D5 B4 G4 B4 | D5 F5 Ab5 B5',
  'D6! - . B5 | G5 F5 D5 B4 | G4 F4 D4 G4 | B4! . . .',
];

// --- FM Arcane Crystal Bell (signature Chapter V shimmer & Break C menu hook!) ---
const bellBars = [
  // Intro (1-4): iconic hypnotic arcane bell motif alternating low & high register!
  'C5 . G5 . | Eb5 . G5 . | C6 . G5 . | Eb5 . D5 .',
  'Ab4 . Eb5 . | C5 . Eb5 . | Ab5 . G5 . | Eb5 . C5 .',
  'F4 . C5 . | Ab4 . C5 . | F5 . Eb5 . | C5 . Ab4 .',
  'G4 . D5 . | B4 . D5 . | G5 . F5 . | D5 . B4 .',

  // Verse A (5-12): delicate off-beat sparkles on bars 5-8, rests on 9-12 to let harmony shine
  '. . . . | . . . . | C6_ . . . | G5_ . . .',
  '. . . . | . . Ab5_ . | Eb5_ . . . | . . . .',
  '. . . . | . . . . | F5_ . . . | C6_ . . .',
  '. . . . | . . . . | . . B5_ . | G5_ . . .',
  '.', '.', '.', '.',

  // Chorus B (13-20): ringing magical bell accents on chord downbeats
  'Eb5 - - - | . . . . | Ab5 - - - | . . . .',
  'F5 - - - | . . . . | Bb5 - - - | . . . .',
  'G5 - - - | . . . . | C6 - - - | . . . .',
  'G5 - - - | . . . . | B5 - - - | . . . .',
  'Eb5 - - - | . . . . | Ab5 - - - | . . . .',
  'F5 - - - | . . . . | Bb5 - - - | . . . .',
  'Ab5 - - - | . . . . | F5 - - - | . . . .',
  'G5 - - - | B5 - - - | D6 - - - | . . . .',

  // Break C (21-24): THE HAUNTING MENU HOOK (C -> G -> Ab -> G) in crystalline FM bell!
  'C5! - - . | G5! - - . | Ab5! - - . | G5 - . .',
  'Eb5 - - . | G5 - - . | Ab5! - - . | C6 - . .',
  'F5! - - . | Ab5 - - . | C6! - - . | Ab5 - . .',
  'G5! - - . | B5 - - . | D6! - F6 - | G6! . . .',

  // Verse A' Overdrive (25-32): high arcane sparkles on beat 3-4 of even bars
  '.', 'Eb6_ . C6_ . | Ab5_ . . . | . . . . | . . . .',
  '.', 'D6_ . B5_ . | G5_ . . . | . . . . | . . . .',
  '.', 'F6_ . D6_ . | Bb5_ . . . | . . . . | . . . .',
  '.', 'G6_ . D6_ . | B5_ . G5_ . | . . . . | . . . .',

  // Tag D (33-36): echoes intro sparkle to bridge back seamlessly
  'C5 . G5 . | . . . . | C6! . G5 . | Eb5 . . .',
  'Ab4 . Eb5 . | . . . . | Ab5! . Eb5 . | C5 . . .',
  'F5 . C6 . | Ab5 . F5 . | D5 . Ab5 . | F5 . D5 .',
  'G5! - . . | B5! - . . | D6! - . . | . . . .',
];

// --- 60Hz Hardware Chord Arps (crisp C64/NES rhythmic shimmer, panned left) ---
const arpBars = [
  '.', '.', '.', '.',
  // Verse A: silent first 4 bars for clean space, crisp subtle off-beat stabs on bars 9-12
  '.', '.', '.', '.',
  '. . Cm* . | . . Cm* . | . . Cm* . | . . Cm* .',
  '. . Bb* . | . . Bb* . | . . Bb* . | . . Bb* .',
  '. . Ab* . | . . Ab* . | . . Ab* . | . . Ab* .',
  '. . G7* . | . . G7* . | . . G7* . | G7 - . .',

  // Chorus B (13-20): driving energetic chiptune chord pulse!
  'Ab - . Ab* | . Ab* - . | Ab - . Ab* | . Ab* . .',
  'Bb - . Bb* | . Bb* - . | Bb - . Bb* | . Bb* . .',
  'Cm - . Cm* | . Cm* - . | Cm - . Cm* | . Cm* . .',
  'Cm - . Cm* | . Cm* - . | G - . G* | . G* . .',
  'Ab - . Ab* | . Ab* - . | Ab - . Ab* | . Ab* . .',
  'Bb - . Bb* | . Bb* - . | Bb - . Bb* | . Bb* . .',
  'Fm7 - . Fm7* | . Fm7* - . | Ddim - . Ddim* | . Ddim* . .',
  'G7 - - - | G7 - - - | G7 - . . | . . . .',

  // Break C (21-24): quiet atmospheric pulse on bar 23-24 build
  '.', '.',
  'Fm_ . . Fm_ | . . Fm_ . | Fm_ . . Fm_ | . . Fm_ .',
  'G7* . G7* . | G7* . G7* . | G7* G7* G7* G7* | G7! . . .',

  // Verse A' Overdrive (25-32): bouncy off-beat chiptune groove
  '. . Cm* . | . . Cm* . | . . Cm* . | . . Cm* .',
  '. . Ab* . | . . Ab* . | . . Ab* . | . . Ab* .',
  '. . Fm* . | . . Fm* . | . . Fm* . | . . Fm* .',
  '. . G7* . | . . G7* . | G7 - . G7* | . . . .',
  '. . Cm* . | . . Cm* . | . . Cm* . | . . Cm* .',
  '. . Bb* . | . . Bb* . | . . Bb* . | . . Bb* .',
  '. . Ab* . | . . Ab* . | . . Ab* . | . . Ab* .',
  '. . G7* . | . . G7* . | G7! - . . | . . . .',

  // Tag D (33-36)
  'Cm* . . . | . . . . | Cm - . . | . . . .',
  'Ab* . . . | . . . . | Ab - . . | . . . .',
  'Fm - . Fm* | . Fm* - . | Ddim - . Ddim* | . Ddim* . .',
  'G7! - . . | . . . . | G7! . G7! . | . . . .',
];

// --- Bass: Hybrid Sunsoft VRC6 + NES Triangle + Resonant Filter Snap ---
// Groovy syncopated octave-bouncing basslines!
const bassBars = [
  // Intro (1-4): sparse on 1-2, enters pumping on bar 3-4
  'C2 - - - | - - - - | . . . . | . . . .',
  'Ab1 - - - | - - - - | . . . . | . . . .',
  'F1! . F2* . | F1 . F2* F1 | F1 . F2* . | Ab1 . C2 .',
  'G1! . G2* . | G1 . G2* G1 | G1 . B1 . | D2 . G2! .',

  // Verse A (5-12): Cm | Ab | Fm | G7 | Cm | Bb | Ab | G7
  'C2! . C3* C2 | . C2 Eb2 G2 | C2! . C3* C2 | . Bb1 G1 .',
  'Ab1! . Ab2* Ab1 | . Ab1 C2 Eb2 | Ab1! . Ab2* Ab1 | . G1 Eb1 .',
  'F1! . F2* F1 | . F1 Ab1 C2 | F1! . F2* F1 | . Eb1 F1 G1',
  'G1! . G2* G1 | . G1 B1 D2 | G1! . F2* D2 | B1 . G1 B1',
  'C2! . C3* C2 | . C2 Eb2 G2 | C2! . C3* C2 | . Bb1 C2 D2',
  'Bb1! . Bb2* Bb1 | . Bb1 D2 F2 | Bb1! . Bb2* Bb1 | . A1 G1 F1',
  'Ab1! . Ab2* Ab1 | . Ab1 C2 Eb2 | Ab1! . Ab2* Ab1 | . G1 Ab1 C2',
  'G1! . G2* G1 | G1 . B1 D2 | G2! F2 D2 B1 | G1! . . .',

  // Chorus B (13-20): driving octave-pumping 8th/16th propulsion!
  'Ab1! Ab1 Ab2* Ab1 | Ab1 Ab2* Ab1 Ab2* | Ab1! Ab1 Ab2* Ab1 | G1 Ab1 Bb1 C2',
  'Bb1! Bb1 Bb2* Bb1 | Bb1 Bb2* Bb1 Bb2* | Bb1! Bb1 Bb2* Bb1 | F1 G1 A1 Bb1',
  'C2! C2 C3* C2 | C2 C3* C2 C3* | C2! C2 C3* C2 | Eb2 D2 C2 Bb1',
  'C2! C2 C3* C2 | C2 C3* C2 . | B1! B1 B2* B1 | G1 B1 D2 G2',
  'Ab1! Ab1 Ab2* Ab1 | Ab1 Ab2* Ab1 Ab2* | Ab1! Ab1 Ab2* Ab1 | C2 Bb1 Ab1 G1',
  'Bb1! Bb1 Bb2* Bb1 | Bb1 Bb2* Bb1 Bb2* | Bb1! Bb1 Bb2* Bb1 | D2 C2 Bb1 A1',
  'F1! F1 F2* F1 | Ab1 C2 F2 Ab1 | D2! D2 D3* D2 | F2 D2 B1 Ab1',
  'G1! . G2! . | G1! . B1! . | D2! . F2! . | G2! F2 D2 B1',

  // Break C (21-24): deep resonant sustained bass -> pumping build!
  'C2 - - - | - - - - | C2 - . G1 | C2 - . .',
  'Ab1 - - - | - - - - | Ab1 - . Eb1 | Ab1 - . .',
  'F1! . F1 . | F1 . F1 . | F1 . Ab1 . | C2 . F2 .',
  'G1! G1 G2 G1 | G1 G2 B1 D2 | G1 G1 B1 B1 | D2 D2 G2! .',

  // Verse A' Overdrive (25-32): extra active fills & octave jumps!
  'C2! . C3* C2 | . C2 Eb2 G2 | C2! C3* C2 Eb2 | G2 F2 Eb2 D2',
  'Ab1! . Ab2* Ab1 | . Ab1 C2 Eb2 | Ab1! Ab2* Ab1 C2 | Eb2 D2 C2 Bb1',
  'F1! . F2* F1 | . F1 Ab1 C2 | F1! F2* F1 Ab1 | C2 Bb1 Ab1 G1',
  'G1! . G2* G1 | . G1 B1 D2 | G2! F2 D2 B1 | G1 A1 B1 D2',
  'C2! . C3* C2 | . C2 Eb2 G2 | C2! C3* Bb2 G2 | Eb2 D2 C2 Bb1',
  'Bb1! . Bb2* Bb1 | . Bb1 D2 F2 | Bb1! Bb2* A2 F2 | D2 C2 Bb1 A1',
  'Ab1! . Ab2* Ab1 | . Ab1 C2 Eb2 | Ab1! Ab2* G2 Eb2 | C2 Bb1 Ab1 G1',
  'G1! G2* G1 G2* | B1 B2* D2 D3* | G2! F2 D2 B1 | G1! . G1 B1',

  // Tag D (33-36): punchy call-and-response bass hits
  'C2! . C2* Eb2* | G2* . . . | C2! . G1* . | C2* . . .',
  'Ab1! . Ab1* C2* | Eb2* . . . | Ab1! . Eb1* . | Ab1* . . .',
  'F1! . F2* F1 | Ab1 . C2 . | D2! . F2* D2 | B1 . Ab1 .',
  'G1! - . . | G1! . B1! . | D2! . F2! . | G2! . . .',
];

// --- Sub Reinforcement (pure NES 4-bit stepped triangle on Chorus & Break for warm console weight) ---
const subBars = [
  '.', '.', '.', '.',
  '.', '.', '.', '.',
  '.', '.', '.', '.',
  // Chorus B (13-20)
  'Ab2 - - - | - - - - | Ab2 - - - | - - - .',
  'Bb2 - - - | - - - - | Bb2 - - - | - - - .',
  'C3 - - - | - - - - | C3 - - - | - - - .',
  'C3 - - - | - - - . | B2 - - - | - - - .',
  'Ab2 - - - | - - - - | Ab2 - - - | - - - .',
  'Bb2 - - - | - - - - | Bb2 - - - | - - - .',
  'F2 - - - | - - - . | D3 - - - | - - - .',
  'G2 - - - | - - - - | G2 - - - | . . . .',
  // Break C (21-24)
  'C3 - - - | - - - - | - - - - | - - - .',
  'Ab2 - - - | - - - - | - - - - | - - - .',
  'F2 - - - | - - - - | - - - - | - - - .',
  'G2 - - - | - - - - | G2 - - - | . . . .',
  // Rest of track: let main bass cut cleanly
  '.', '.', '.', '.', '.', '.', '.', '.',
  '.', '.', '.', '.',
];

// --- Drums: Authentic 15-bit LFSR Noise + Punchy Kick + Tuned Toms ---
const beatA   = 'K . . K | S . . g | . K . K | S . . .';
const beatA2  = 'K . . K | S . . g | K . K . | S . g .';
const beatB   = 'H . K . | S . . K | K . K . | S . . g';
const beatB2  = 'H . K . | S . K . | K . K K | S . . .';
const beatBrk = 'H . . . | . . . . | r . . . | . . r .';

const kickSnare = [
  // Intro (1-4)
  '.', '.',
  'K . . . | . . . . | K . . . | . . . .',
  'K . . . | S . . . | K . S . | t1 t2 t3 S!',
  // Verse A (5-12)
  beatA, beatA2, beatA, 'K . . K | S . . g | K . t1 t2 | S . S+S .',
  beatA, beatA2, beatA, 'K . K . | S . t1 t1 | t2 t2 t3 t4 | S! . . .',
  // Chorus B (13-20)
  beatB, beatB2, beatB, 'H . K . | S . . K | K . t2 t3 | S . S .',
  beatB, beatB2, beatB, 'H . S . | H . S . | K t1 t2 t3 | t4 S! . .',
  // Break C (21-24)
  beatBrk, beatBrk,
  'K . . . | K . . . | K . K . | K . K .',
  'K . S . | K . S . | S S S S | S+S S+S S! .',
  // Verse A' Overdrive (25-32)
  beatB, beatB2, beatB, 'H . K . | S . . K | K . t1 t2 | S . t3 t4',
  beatB, beatB2, beatB, 'H . K . | S . t1 t2 | t2 t3 t4 S | S! . K .',
  // Tag D (33-36)
  'H . . . | . . . . | K . S . | . . K .',
  'H . . . | . . . . | K . S . | . . K .',
  beatB,
  'H . . . | S . t1 t2 | t3 t4 S . | S! . . .',
];

const hat8  = 'h . h_ . | h . o_ . | h . h_ . | h . o_ .';
const hat16 = 'h h_ h h_ | h h_ o h_ | h h_ h h_ | h h_ o h_';
const hatIntro = 'h_ . m_ . | h_ . m_ . | h_ . m_ . | h_ . o_ .';

const hatsAndFx = [
  // Intro (1-4)
  hatIntro, hatIntro,
  'h . m . | h . o_ . | h . m . | h . o .',
  'h . h . | h . h . | R . . . | . . . .',
  // Verse A (5-12)
  'C . h_ . | h . o_ . | h . h_ . | h . o_ .',
  hat8, hat8, 'h . h_ . | h . o_ . | h . . . | . . . .',
  'C h_ h h_ | h h_ o h_ | h h_ h h_ | h h_ o h_',
  hat16, hat16, 'h h_ h h_ | . . . . | . . . . | . . . .',
  // Chorus B (13-20)
  'C h_ h h_ | h h_ o h_ | h h_ h h_ | h h_ o h_',
  hat16, hat16, hat16,
  'C h_ h h_ | h h_ o h_ | h h_ h h_ | h h_ o h_',
  hat16, hat16, 'C . . . | C . . . | . . . . | . . . .',
  // Break C (21-24)
  'C . m_ . | . . m_ . | . . m_ . | . . m_ .',
  '. . m_ . | . . m_ . | . . m_ . | . . m_ .',
  'h_ . m_ . | h_ . m_ . | h_ . m_ . | R . . .',
  'h h h h | h h h h | . . . . | . . . .',
  // Verse A' Overdrive (25-32)
  'C h_ h h_ | h h_ o h_ | h h_ h h_ | h h_ o h_',
  hat16, hat16, hat16,
  'C h_ h h_ | h h_ o h_ | h h_ h h_ | h h_ o h_',
  hat16, hat16, 'C h_ h h_ | h h_ . . | . . . . | . . . .',
  // Tag D (33-36)
  'C . . . | . . . . | m . h . | o_ . . .',
  'C . . . | . . . . | m . h . | o_ . . .',
  'C h_ h h_ | h h_ o h_ | h h_ h h_ | h h_ o h_',
  'C . . . | . . . . | . . . . | . . . .',
];

export default {
  id: '05-arcane-wards',
  title: 'V - THE ARCANE WARDS - "glyph & ward"',
  info: 'multi-chip chiptune: C harmonic minor, 132 bpm (NES 2A03 + VRC6 + FM bell + 60Hz arp)',
  bpm,
  bars,
  targetLoudDb: -17.0,
  delayStepsL: 3,
  delayStepsR: 6,
  delayFeedback: 0.30,
  roomWet: 0.075,
  sections: [
    { name: 'Intro', bar: 1 },
    { name: 'Verse A', bar: 5 },
    { name: 'Chorus B', bar: 13 },
    { name: 'Arcane Break', bar: 21 },
    { name: 'Overdrive A\'', bar: 25 },
    { name: 'Tag', bar: 33 },
  ],
  drums: {
    gain: 1.0,
    pitchScale: 1.0,
    lanes: [kickSnare, hatsAndFx],
  },
  channels: [
    {
      id: 'lead',
      name: 'Pulse Lead',
      type: 'pulse',
      bars: leadBars,
      pwMacro: [0.125, 0.125, 0.25, 0.25, 0.35],
      pwRate: 60,
      attack: 0.002,
      decay: 0.14,
      sustain: 0.72,
      release: 0.045,
      vibRate: 5.8,
      vibDepth: 0.20,
      vibDelay: 0.14,
      slideTime: 0.045,
      hpf: 220,
      lpf: 9200,
      pan: -0.10,
      gain: 0.45,
      delaySend: 0.25,
      echoSteps: 3,
      echoGain: 0.20,
      echoPan: 0.48,
    },
    {
      id: 'harmony',
      name: 'VRC6 Harmony',
      type: 'vrc6saw',
      bars: harmonyBars,
      attack: 0.004,
      decay: 0.14,
      sustain: 0.68,
      release: 0.045,
      vibRate: 5.6,
      vibDepth: 0.16,
      vibDelay: 0.16,
      detune: 5,
      hpf: 260,
      lpf: 7200,
      pan: 0.34,
      gain: 0.26,
      delaySend: 0.18,
    },
    {
      id: 'bell',
      name: 'FM Crystal Bell',
      type: 'fm',
      bars: bellBars,
      fmRatio: 3.0,
      fmIndex: 2.1,
      fmDecay: 0.24,
      fmFloor: 0.08,
      fmFb: 0.12,
      attack: 0.002,
      decay: 0.26,
      sustain: 0.18,
      release: 0.16,
      hpf: 320,
      lpf: 9800,
      pan: 0.22,
      gain: 0.28,
      delaySend: 0.38,
    },
    {
      id: 'arp',
      name: '60Hz Chord Arp',
      kind: 'chord',
      mode: 'arp',
      baseOctave: 4,
      arpRate: 60,
      pw: 0.18,
      bars: arpBars,
      attack: 0.002,
      decay: 0.11,
      sustain: 0.45,
      release: 0.03,
      hpf: 360,
      lpf: 6800,
      pan: -0.44,
      gain: 0.18,
      duck: 0.32,
      delaySend: 0.20,
    },
    {
      id: 'bass',
      name: 'Sunsoft Chip Bass',
      type: 'chipBass',
      bars: bassBars,
      attack: 0.002,
      decay: 0.13,
      sustain: 0.65,
      release: 0.025,
      lpf: 380,
      lpEnv: 2050,
      lpDecay: 0.095,
      lpQ: 2.2,
      hpf: 36,
      pan: 0.0,
      gain: 0.78,
      duck: 0.30,
    },
    {
      id: 'sub',
      name: 'NES Triangle Sub',
      type: 'nesTri',
      bars: subBars,
      attack: 0.004,
      decay: 0.2,
      sustain: 0.85,
      release: 0.04,
      hpf: 38,
      lpf: 1200,
      pan: 0.0,
      gain: 0.28,
      duck: 0.35,
    },
  ],
};
