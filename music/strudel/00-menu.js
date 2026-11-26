// SHIFT & SORCERY - MAIN MENU - "the grimoire"
// chiptune: D harmonic minor (d e f g a b-flat c#), 96 bpm
// who plays: a pulse wave on the lead, a thin pulse on arpeggios, a triangle wave picking out the hook,
//            chords that buzz because their three notes take turns 38 times a second,
//            a pulse bass with a filter that snaps shut, and drums made of noise
// form (24 bars, 60 s, then it loops):
//   4 bars the book opens: arpeggios, a long bass, the triangle plays the hook (d up to a)
//   -> 8 bars the theme over a half-time beat: the hook low, then an octave up
//   -> 8 bars the second strain: the beat doubles, the chords buzz, the tune climbs to its top note
//   -> 4 bars the beat and the bass alone, a fill, and round again
// ctrl+enter = play / apply changes, ctrl+. = stop
// to mute a layer, put // in front of its name in stack(...) at the very bottom
setcpm(96/4)

// harmony, as steps of the scale (0 = d, 1 = e, -2 = b flat below, -3 = a below, -4 = g below). One chord per bar
// opening and ending: Dm Bb Gm A     theme: Dm Bb Gm A | Dm Bb Edim A     second strain: Gm Dm Edim A | Bb Gm A A
const turn = "<0 -2 -4 -3>"
const roots = arrange([4, turn], [8, "<0 -2 -4 -3 0 -2 1 -3>"], [8, "<-4 0 1 -3 -2 -4 -3 -3>"], [4, turn])

// --- the tunes, in sixteenths. 0 = d, 4 = a, 7 = the d above; @3 holds a note for three sixteenths, ~ is a rest
// the hook is the first bar: d, up to a, a step above it, and back
const themeTune = "<[0@2 4@2 5@3 4@5 ~@2 2 3] [4@3 5@3 7@4 ~@2 5 4 2@2] [3@3 5@3 7@2 9@4 7@2 5@2] [8@6 6@2 4@4 ~@2 4 6] [7@2 11@2 12@3 11@5 ~@2 9 10] [11@3 9@3 7@4 ~@2 9 7 5@2] [8@3 10@3 12@2 10@2 8@2 5@2 3@2] [4@4 6@4 8@6 ~@2]>"
const strainTune = "<[10 ~ 10 9 10@2 7@2 5@2 7@2 10@4] [9 ~ 9 8 9@2 7@2 4@2 7@2 9@4] [8 ~ 8 7 8@2 5@2 3@2 5@2 8@4] [4 6 8 6 4 6 8 11 13@6 ~@2] [14@3 12@3 9@2 12@3 9@3 7@2] [10@3 9@3 7@2 5@3 7@3 10@2] [11@3 8@3 6@2 8@3 11@3 13@2] [14@2 13 14 13@2 11@2 8@2 6@2 4@4]>"

// --- drums. The kick is a triangle wave falling two and a half octaves, everything else is noise.
// The theme is in half time (snare on beat 3), the second strain in full time (snare on 2 and 4)
const halfKick = "x ~ ~ ~ ~ ~ x ~ ~ ~ ~ x ~ ~ ~ ~"
const fullKick = "x ~ ~ x ~ ~ x ~ ~ ~ x ~ ~ x ~ ~"
const kick = s("triangle").struct(arrange([4, "~"], [8, halfKick], [12, fullKick]))
  .note("a1").penv(30).pdecay(.07).decay(.2).sustain(0).gain(1.7)
const halfSnare = "~ ~ ~ ~ ~ ~ ~ ~ x ~ ~ ~ ~ ~ ~ ~"
const backbeat = "~ ~ ~ ~ x ~ ~ ~ ~ ~ ~ ~ x ~ ~ ~"
const snare = s("white").struct(arrange([4, "~"], [7, halfSnare], [1, "~ ~ ~ ~ ~ ~ ~ ~ x ~ ~ ~ x ~ x x"],
  [7, backbeat], [1, "~ ~ ~ ~ x ~ ~ ~ ~ ~ x ~ ~ ~ ~ ~"], [3, backbeat], [1, "~ ~ ~ ~ x ~ ~ x ~ x ~ ~ ~ ~ ~ ~"]))
  .decay(.16).sustain(0).hpf(800).gain(1.1)
const hat = s("white").struct(arrange([4, "x*8"], [20, "x*16"])).velocity("[1 .4 .7 .4]*4").decay(.035).sustain(0).hpf(9000).gain(.46)
const crash = s("white").struct("<~!4 x ~!7 x ~!11>").decay(1.1).sustain(0).hpf(6000).gain(.46)
const toms = note("<~!19 [~@12 d3 a2 f2 d2] ~!3 [~@10 d3 d3 a2 a2 f2 d2]>")
  .s("triangle").penv(14).pdecay(.09).decay(.18).sustain(0).gain(1.2)

// --- the bass: long notes while the book opens, a few well-placed ones under the theme, then it gets busy
const longBass = "0@10 ~@2 0@2 7@2"
const halfBass = "0 ~ ~ ~ ~ ~ 0 ~ ~ ~ ~ 0 7 ~ 0 ~"
const fullBass = "0 ~ 0 7 ~ 0 7 ~ 0 ~ 0 7 ~ 4 7 ~"
const lastBar = "0 ~ 0 7 ~ 0 7 ~ 0 2 4 7 9 7 4 2"
const bass = n(arrange([4, longBass], [8, halfBass], [11, fullBass], [1, lastBar]).add(roots)).scale("D2:harmonic:minor")
  .s("pulse").pw(.4).lpf(400).lpenv(3).lpd(.14).lpq(5).decay(.2).sustain(.6).release(.04).gain(1.3)

// --- chords. arp runs up and down a chord in sixteenths; stabs play all three notes of it in turn, so fast it buzzes
const arp = n(arrange([12, "[0 2 4 7 9 7 4 2]*2"], [8, "~"], [4, "[0 2 4 7 9 7 4 2]*2"]).add(roots)).scale("D4:harmonic:minor")
  .s("pulse").pw(.125).decay(.09).sustain(.3).delay(.4).delaytime(.469).delayfeedback(.4).pan(.3).gain(.48)
const stabs = n(arrange([12, "~"], [8, "[[0,2,4]@2 ~ [0,2,4]@2 ~ [0,2,4] ~]*2"], [4, "~"]).add(roots)).arp("[0 1 2]*32").scale("D4:harmonic:minor")
  .s("square").pan(.7).gain(.47)

// --- the hook on a triangle wave, while the book opens
const box = n(arrange([4, "<[0 4 5 4] [2 4 5 7] [3 5 7 5] [4@4 6@4 8@6 ~@2]>"], [20, "~"])).scale("D5:harmonic:minor")
  .s("triangle").decay(.3).sustain(.4).release(.2).delay(.5).delaytime(.469).delayfeedback(.4).gain(.7)

// --- the lead: a pulse wave, thin (.25) for the theme and full (.5) for the second strain
const lead = n(arrange([4, "~"], [8, themeTune], [8, strainTune], [4, "~"])).scale("D4:harmonic:minor")
  .s("pulse").pw("<.25!12 .5!12>").attack(.005).decay(.1).sustain(.75).release(.06).vib(5.5).vibmod(.12)
  .delay(.3).delaytime(.469).delayfeedback(.4).gain(1.2)

stack(
  kick, snare, hat, crash, toms,
  bass,
  arp, stabs, box,
  lead
)
// master volume: the whole mix should peak just under the ceiling; raise it and the loud bars start to clip
.postgain(.69)
