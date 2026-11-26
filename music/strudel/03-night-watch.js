// SHIFT & SORCERY - III - THE NIGHT WATCH - "lanterns"
// chiptune, on tiptoe and then on the run: G phrygian (g a-flat b-flat c d e-flat f), 104 bpm
// who plays: a bass on tiptoe (g . . g . . a-flat .), a lead that slides up into every note from a semitone below,
//            its echo on a second channel, high blips like lanterns far away, finger snaps made of noise,
//            and, when the watch turns round, a full kit, a running bass and chords that buzz
// form (28 bars, 65 s, then it loops):
//   4 bars the bass alone on tiptoe, the snaps, the menu's hook far away -> 8 bars the theme, sneaking
//   -> 8 bars spotted: the beat doubles, the bass runs, the tune climbs -> 8 bars the theme again, with its echo
// ctrl+enter = play / apply changes, ctrl+. = stop
// to mute a layer, put // in front of its name in stack(...) at the very bottom
setcpm(104/4)

// harmony, as steps of the scale (0 = g, 1 = a-flat, 3 = c, -1 = f below, -2 = e-flat below). One chord per bar
// sneaking: Gm Gm Ab Gm | Gm Gm Fm Ab     spotted: Cm Cm Eb Fm | Cm Eb Ab Ab
const sneak = "<0 0 1 0 0 0 -1 1>"
const chase = "<3 3 -2 -1 3 -2 1 1>"
const roots = arrange([4, "0"], [8, sneak], [8, chase], [8, sneak])

// --- the tunes, in sixteenths. 0 = g, 4 = d, 7 = the g above; @3 holds a note for three sixteenths, ~ is a rest
const sneakTune = "<[~@2 4 ~ 2 ~ 0@2 ~@2 1 ~ 0@4] [~@2 4 ~ 2 ~ 0@2 ~ -1 0 2 4@4] [5@3 3@3 1@2 ~@2 3 ~ 1@4] [0@6 ~@2 0 ~ 2 ~ 4 2 0 -1] [~@2 4 ~ 2 ~ 0@2 ~@2 1 ~ 0@4] [~@2 7 ~ 4 ~ 2@2 ~ 4 7 9 7@4] [8@3 6@3 3@2 ~@2 6 ~ 8@4] [8@4 7@2 5@2 3@2 1@2 3 1 0 -1]>"
const chaseTune = "<[7 ~ 7 5 7@2 10@2 7 ~ 7 5 7@2 3@2] [7 ~ 7 5 7@2 10@2 12@4 10@2 7@2] [9 ~ 9 7 9@2 12@2 9 ~ 9 7 9@2 5@2] [10 ~ 10 8 10@2 13@2 10@4 8@2 6@2] [12@3 10@3 7@2 10@3 7@3 5@2] [12@3 9@3 7@2 9@3 7@3 5@2] [8@3 10@3 12@2 10@3 8@3 5@2] [8@4 5@4 3@2 1@2 3 1 0 -1]>"

// --- drums. The kick is a triangle wave falling two and a half octaves, everything else is noise.
// While sneaking the snare is only a finger snap; once spotted it is a real one
const kick = s("triangle").struct(arrange([4, "~"], [8, "x ~!9 x ~!5"], [8, "x ~ ~ x ~ ~ x ~ x ~ ~ x ~ ~ x ~"], [8, "x ~!5 x ~ ~ ~ x ~!5"]))
  .note("g1").penv(30).pdecay(.07).decay(.18).sustain(0).gain(1.7)
const backbeat = "~!4 x ~!7 x ~!3"
const snare = s("white").struct(arrange([2, "~"], [9, backbeat], [1, "~!4 x ~!3 x ~ x ~ x x x x"], [7, backbeat], [1, "~!4 x ~!5 x ~ x ~ ~ ~"], [7, backbeat], [1, "~!4 x ~!3 x ~ ~ x ~ ~ x ~"]))
  .decay("<.035!12 .15!8 .035!8>").sustain(0).hpf("<2500!12 900!8 2500!8>").gain(1.1)
const hat = s("white").struct(arrange([4, "~"], [8, "[~ ~ x ~]*4"], [8, "x*16"], [8, "x*8"])).velocity("[1 .4 .7 .4]*4").decay(.03).sustain(0).hpf(9000).gain(.45)
const crash = s("white").struct("<~!12 x ~!7 x ~!7>").decay(1).sustain(0).hpf(6000).gain(.45)
const toms = note("<~!11 [~@8 g3 g3 d3 d3 a#2 a#2 g2 g2] ~!15 [~@12 g3 d3 a#2 g2]>")
  .s("triangle").penv(14).pdecay(.09).decay(.17).sustain(0).gain(1.2)
const riser = s("<~!11 white ~!16>").attack(2).hpf(300).hpenv(5).hpa(2.1).gain(1)

// --- the bass: on tiptoe, short and dry; once spotted it runs in sixteenths
const tiptoe = "0 ~ ~ 0 ~ ~ 1 ~ 0 ~ ~ 0 ~ ~ 7 ~"
const run = "0 0 7 0 0 0 7 0 0 0 7 0 0 7 0 7"
const bass = n(arrange([12, tiptoe], [8, run], [7, tiptoe], [1, "0 ~ ~ 0 ~ ~ 1 ~ 0 2 4 7 4 2 1 0"]).add(roots)).scale("G2:phrygian")
  .s("pulse").pw(.3).lpf(500).lpenv(3).lpd(.1).lpq(6).decay(.12).sustain("<.2!12 .6!8 .2!8>").release(.03).gain(1.1)

// --- lanterns: a few high blips while sneaking, a whole string of them at the end; chords that buzz once spotted
const arp = n(arrange([4, "~"], [8, "~ ~ 7 ~ ~ ~ 11 ~ ~ ~ 9 ~ ~ 7 ~ ~"], [8, "~"], [8, "[0 2 4 7 9 7 4 2]*2"]).add(roots)).scale("G4:phrygian")
  .s("pulse").pw(.125).decay(.08).sustain(.25).delay(.45).delaytime(.433).delayfeedback(.45).pan(.3).gain(.5)
const stabs = n(arrange([12, "~"], [8, "[[0,2,4]@3 ~]*4"], [8, "~"]).add(roots)).arp("[0 1 2]*32").scale("G4:phrygian")
  .s("square").pan(.7).gain(.43)

// --- the menu's hook (g up to d) on a triangle wave, far away, before anything else moves
const box = n(arrange([4, "<~ ~ [0 4 5 4] [0@4 4@4 5@6 ~@2]>"], [24, "~"])).scale("G4:phrygian")
  .s("triangle").decay(.3).sustain(.4).release(.2).delay(.5).delaytime(.433).delayfeedback(.45).gain(1.1)

// --- the lead slides up into each note; its echo is a second, quieter channel three sixteenths late
const lead = n(arrange([4, "~"], [8, sneakTune], [8, chaseTune], [8, sneakTune])).scale("G4:phrygian")
  .s("pulse").pw("<.5!12 .25!8 .5!8>").penv(1).pattack(.05).attack(.004).decay(.1).sustain(.7).release(.05).vib(5).vibmod(.12).gain(1.1)
const echo = n(arrange([12, "~"], [8, chaseTune], [8, sneakTune]).late(3/16)).scale("G4:phrygian")
  .s("pulse").pw(.125).attack(.004).decay(.1).sustain(.6).release(.05).pan(.7).gain(.55)

stack(
  kick, snare, hat, crash, toms, riser,
  bass,
  arp, stabs, box,
  lead, echo
)
// master volume: the whole mix should peak just under the ceiling; raise it and the loud bars start to clip
.postgain(.68)
