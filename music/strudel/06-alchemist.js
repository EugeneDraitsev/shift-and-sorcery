// SHIFT & SORCERY - VI - THE ALCHEMIST'S CELLAR - "slow fuse"
// chiptune, sneaking and then running: G harmonic minor (g a b-flat c d e-flat f#), 144 bpm
// who plays: a fuse (noise that hisses louder and louder for four bars), a bass sneaking up and down each chord,
//            bubbles (a triangle wave that swoops up an octave into every note), a lead whose pulse width wobbles,
//            its echo on a second channel, chords that buzz, and a kit made of noise
// form (36 bars, 60 s, then it loops):
//   4 bars the fuse burns: the bass and the bubbles -> 8 bars the theme -> 8 bars the second theme, the kick on every beat
//   -> 4 bars the fuse is lit again: the menu's hook, a roll -> 8 bars the theme again -> 4 bars the end of the second theme
// ctrl+enter = play / apply changes, ctrl+. = stop
// to mute a layer, put // in front of its name in stack(...) at the very bottom
setcpm(144/4)

// harmony, as steps of the scale (0 = g, 3 = c, 4 = d, -2 = e-flat below, -3 = d below). One chord per bar
// theme: Gm Gm Eb D | Gm Gm Cm D     second theme: Cm Cm Gm Gm | Eb Eb D D     fuse: Gm Gm Eb D
const theme = "<0 0 -2 -3 0 0 3 4>"
const secondHalf = "<-2 -2 -3 -3>"
const roots = arrange([4, "0"], [8, theme], [4, "<3 3 0 0>"], [4, secondHalf], [4, "<0 0 -2 -3>"], [8, theme], [4, secondHalf])

// --- the tunes, in sixteenths. 7 = g, 11 = d, 14 = the g above; @4 holds a note for four sixteenths, ~ is a rest
const themeTune = "<[7 8 7 6 7@4 9@2 7@2 4@4] [7 8 7 6 7@4 9@2 11@2 9@4] [12@3 9@3 7@2 5@4 7@2 9@2] [8@3 6@3 4@2 6 8 11 8 6 4 6 8] [9 10 9 8 9@4 11@2 9@2 7@4] [9 10 9 8 9@4 11@2 14@2 11@4] [12@3 10@3 7@2 10@3 12@3 14@2] [13@4 11@4 8 6 4 6 8 11 13 11]>"
const secondTune = "<[10@2 12@2 10@2 7@2 10 ~ 10 12 14@4] [14@3 12@3 10@2 12@2 10@2 7@4] [9@2 11@2 9@2 7@2 9 ~ 9 11 14@4] [11@3 9@3 7@2 9@2 7@2 4@4]>"
const secondEnd = "<[12 ~ 12 12 14@2 12@2 9 ~ 9 9 12@2 9@2] [7 ~ 7 7 9@2 7@2 5@4 7@2 9@2] [11 ~ 11 11 13@2 11@2 8 ~ 8 8 11@2 8@2] [6@2 8@2 11@2 13@2 11@4 8 6 4 6]>"
const tunes = arrange([4, "~"], [8, themeTune], [4, secondTune], [4, secondEnd], [4, "~"], [8, themeTune], [4, secondEnd])

// --- drums. The kick is a triangle wave falling two and a half octaves, everything else is noise
const kickTheme = "x ~!5 x ~ ~ ~ x ~!5"
const kick = s("triangle").struct(arrange([4, "~"], [8, kickTheme], [8, "x*4"], [2, "x ~!15"], [1, "x*4"], [1, "x*8"], [8, kickTheme], [4, "x*4"]))
  .note("g1").penv(30).pdecay(.07).decay(.16).sustain(0).gain(1.7)
const backbeat = "~!4 x ~!7 x ~!3"
const snare = s("white").struct(arrange([4, "~"], [7, backbeat], [1, "~!4 x ~!3 x ~ x ~ x x x x"], [7, backbeat], [1, "~!4 x ~!7 x ~ ~ ~"],
  [4, "~"], [7, backbeat], [1, "~!4 x ~!3 x ~ x ~ x x x x"], [3, backbeat], [1, "~!4 x ~!3 x ~ ~ x ~ ~ ~ ~"]))
  .decay(.12).sustain(0).hpf(1000).gain(1)
const hat = s("white").struct(arrange([2, "~"], [2, "[~ ~ x ~]*4"], [8, "x*8"], [8, "x*16"], [4, "[~ ~ x ~]*4"], [8, "x*8"], [4, "x*16"]))
  .velocity("[1 .4 .7 .4]*4").decay(.03).sustain(0).hpf(9000).gain(.45)
// what the fuse reaches
const crash = s("white").struct("<~!4 x ~!7 x ~!11 x ~!7 x ~!3>").decay(1.2).sustain(0).hpf(3000).gain(.47)
const toms = note("<~!19 [~@8 g3 g3 d3 d3 a#2 a#2 g2 g2] ~!15 [~@8 g3 g3 d3 d3 a#2 a#2 g2 g2]>")
  .s("triangle").penv(14).pdecay(.09).decay(.15).sustain(0).gain(1.2)
const roll = s("white").struct("<~!22 x*8 x*16 ~!12>").velocity(saw.range(.2, 1).slow(2)).decay(.08).sustain(0).hpf(1000).gain(.92)

// --- the fuse: four bars of hiss, each bar louder than the last
const fuse = s("<white!4 ~!16 white!4 ~!12>").velocity(saw.range(.25, 1).slow(4)).coarse(3).hpf(5000).attack(.02).release(.05).gain(.41)

// --- the bass: sneaking up each chord and back (g . b-flat . d . b-flat a); in the second theme it runs
const sneak = "0 ~ 2 ~ 4 ~ 2 1 0 ~ 2 ~ 4 ~ 7 6"
const run = "[0 0 7 0]*4"
const bass = n(arrange([12, sneak], [8, run], [3, "0@6 ~@2 0@6 ~@2"], [1, "0 0 7 0 0 0 7 0 0 2 4 6 7 6 4 2"], [8, sneak], [4, run]).add(roots)).scale("G2:harmonic:minor")
  .s("pulse").pw(.3).lpf(480).lpenv(3).lpd(.1).lpq(6).decay(.12).sustain(.5).release(.03).gain(1.1)

// --- bubbles: each one swoops up an octave in a twentieth of a second
const bubbling = "<[~ 7 ~ ~ 11 ~ 9 ~ ~ ~ 12 ~ ~ 8 ~ ~] [~ ~ 9 ~ ~ 14 ~ ~ 11 ~ ~ ~ 7 ~ 12 ~]>"
const blips = n(arrange([4, bubbling], [16, "~"], [4, bubbling], [12, "~"])).scale("G4:harmonic:minor")
  .s("triangle").penv(12).pattack(.05).decay(.07).sustain(0).delay(.4).delaytime(.3125).delayfeedback(.4).pan(.65).gain(.68)

// --- chords. arp runs through each chord in sixteenths; stabs play all three notes of it in turn, so fast it buzzes
const arp = n(arrange([4, "~"], [8, "[0 4 7 4]*4"], [12, "~"], [8, "[0 4 7 4]*4"], [4, "~"]).add(roots)).scale("G4:harmonic:minor")
  .s("pulse").pw(.125).decay(.07).sustain(.25).delay(.35).delaytime(.3125).delayfeedback(.35).pan(.3).gain(.49)
const hits = "[[0,2,4]@2 ~ [0,2,4] ~ [0,2,4]@2 ~]*2"
const stabs = n(arrange([12, "~"], [8, hits], [12, "~"], [4, hits]).add(roots)).arp("[0 1 2]*32").scale("G4:harmonic:minor")
  .s("square").pan(.7).gain(.45)

// --- the menu's hook (g up to d) on a triangle wave, while the fuse burns again
const box = n(arrange([20, "~"], [4, "<[0 4 5 4] [0@4 4@4 5@6 ~@2] ~ ~>"], [12, "~"])).scale("G4:harmonic:minor")
  .s("triangle").decay(.3).sustain(.4).release(.2).delay(.5).delaytime(.3125).delayfeedback(.4).gain(1)

// --- the lead: a pulse wave whose width wobbles three times a second; its echo is a second channel three sixteenths late
const lead = n(tunes).scale("G4:harmonic:minor")
  .s("pulse").pw("<.3!12 .5!8 .3!12 .5!4>").pwrate(3).pwsweep(.15).attack(.004).decay(.1).sustain(.75).release(.04).vib(6).vibmod(.1).gain(1.2)
const echo = n(tunes.late(3/16)).scale("G4:harmonic:minor")
  .s("pulse").pw(.125).attack(.004).decay(.1).sustain(.6).release(.04).pan(.7).gain(.5)

stack(
  kick, snare, hat, crash, toms, roll,
  fuse,
  bass,
  blips, arp, stabs, box,
  lead, echo
)
// master volume: the whole mix should peak just under the ceiling; raise it and the loud bars start to clip
.postgain(.54)
