// SHIFT & SORCERY - VIII - THE CRUMBLING MINES - "what the ogre hears"
// chiptune, heavy and low: C phrygian (c d-flat e-flat f g a-flat b-flat), 116 bpm
// who plays: the ogre's steps (a long falling triangle wave, twice a bar), pickaxes (two square waves a tritone apart),
//            a crushed pulse bass that growls between c and d-flat, a low, full lead and its echo,
//            low fifths that buzz, and drums of coarse noise
// form (32 bars, 66 s, then it loops):
//   4 bars the steps alone, then the pickaxes and the bass -> 8 bars the theme over a half-time beat
//   -> 8 bars the second theme: the beat doubles, arpeggios run, the tune climbs
//   -> 4 bars a cave-in: the steps, the menu's hook, drums rolling all the way down -> 8 bars the theme again
// ctrl+enter = play / apply changes, ctrl+. = stop
// to mute a layer, put // in front of its name in stack(...) at the very bottom
setcpm(116/4)

// harmony, as steps of the scale (0 = c, 1 = d-flat, 3 = f, -1 = b-flat below, -2 = a-flat below). One chord per bar
// theme: Cm Cm Ab Bbm | Cm Cm Db Db     second theme: Fm Fm Cm Cm | Ab Ab Bbm Db     cave-in: Cm Cm Db Db
const theme = "<0 0 -2 -1 0 0 1 1>"
const second = "<3 3 0 0 -2 -2 -1 1>"
const roots = arrange([4, "0"], [8, theme], [8, second], [4, "<0 0 1 1>"], [8, theme])

// --- the tunes, in sixteenths. 0 = c, 4 = g, 7 = the c above; @6 holds a note for six sixteenths, ~ is a rest
const themeTune = "<[0@6 1@2 0@4 ~@2 4 2] [0@6 1@2 2@4 4@4] [7@6 5@2 4@4 2@4] [3@6 1@2 -1@4 ~@2 1 3] [4@6 5@2 4@4 ~@2 7 4] [4@6 5@2 7@4 9@4] [8@6 7@2 5@4 3@4] [1@4 3@4 5@2 3@2 1 0 -1 0]>"
const secondTune = "<[10@3 7@3 5@2 7@3 10@3 12@2] [12@2 10@2 12@2 14@2 12@4 10@4] [11@3 9@3 7@2 9@3 11@3 14@2] [11@6 ~@2 7 9 11 9 7 9 11 14] [12@3 9@3 7@2 9@2 12@2 14@4] [12@4 9@4 7@2 5@2 7@2 9@2] [10@3 8@3 6@2 8@3 10@3 13@2] [12@4 10@4 8@2 7@2 8 7 5 4]>"

// --- drums. The ogre's steps: a triangle wave that takes a fifth of a second to fall two octaves, twice a bar
const steps = "x ~!7 x ~!7"
const stomp = s("triangle").struct(arrange([12, steps], [8, "~"], [12, steps]))
  .note("c2").penv(24).pdecay(.2).decay(.45).sustain(0).gain(1.3)
// the kick is the same idea, shorter and sharper
const kick = s("triangle").struct(arrange([4, steps], [8, "x ~!5 x ~!9"], [8, "x ~ ~ x ~ ~ x ~ ~ ~ x ~ ~ x ~ ~"], [2, steps], [1, "x*4"], [1, "x*8"], [8, "x ~!5 x ~!9"]))
  .note("c2").penv(28).pdecay(.07).decay(.18).sustain(0).gain(1.7)
// the snare is noise at a low sample rate; under the theme it falls on the ogre's second step
const backbeat = "~!4 x ~!7 x ~!3"
const snare = s("white").struct(arrange([4, "~"], [7, "~!8 x ~!7"], [1, "~!8 x ~!3 x ~ x x"], [7, backbeat], [1, "~!4 x ~!7 x ~ ~ ~"],
  [4, "~"], [7, "~!8 x ~!7"], [1, "~!8 x ~ ~ x ~ ~ x x"]))
  .coarse(6).decay(.2).sustain(0).hpf(400).gain(1.2)
const hat = s("white").struct(arrange([4, "~"], [8, "x*8"], [8, "x*16"], [4, "~"], [8, "x*8"])).velocity("[1 .4 .7 .4]*4").decay(.03).sustain(0).hpf(9000).gain(.45)
const crash = s("white").struct("<~!4 x ~!7 x ~!11 x ~!7>").coarse(3).decay(1.2).sustain(0).hpf(3000).gain(.47)
// rocks: short fills, and in the cave-in a whole bar of drums rolling down two octaves
const toms = note("<~!11 [~@12 c3 g2 d#2 c2] ~!7 [~@8 c3 c3 g2 g2 d#2 d#2 c2 c2] ~!2 [c4 c4 g3 g3 d#3 d#3 c3 c3 g2 g2 d#2 d#2 c2 c2 c2 c2] ~!8 [~@12 c3 g2 d#2 c2]>")
  .s("triangle").penv(14).pdecay(.1).decay(.18).sustain(0).gain(1.1)
const roll = s("white").struct("<~!23 x*16 ~!8>").velocity(saw.range(.3, 1)).coarse(6).decay(.09).sustain(0).hpf(600).gain(1.2)
const riser = s("<~!3 white ~!19 white ~!8>").attack(1.7).hpf(200).hpenv(5).hpa(1.9).gain(.71)

// --- pickaxes: two square waves a tritone apart, between the beats
const picks = note("[c6,f#6]").struct(arrange([2, "~"], [10, "~ x ~ x ~ ~ x ~ ~ x ~ x ~ ~ x ~"], [8, "~"], [2, "~ x ~ x ~ ~ x ~ ~ x ~ x ~ ~ x ~"], [2, "~"], [8, "~ x ~ x ~ ~ x ~ ~ x ~ x ~ ~ x ~"]))
  .s("square").decay(.04).sustain(0).hpf(2000).pan(.65).gain(.4)

// --- the bass: a pulse wave crushed to five bits, growling between the root and the note a semitone above it
const growl = "0 ~ 0 0 ~ 0 0 ~ 0 ~ 0 0 ~ 1 0 ~"
const bass = n(arrange([2, "~"], [10, growl], [8, "0 0 7 0 0 0 7 0 0 0 7 0 1 0 7 0"], [3, "0@6 ~@10"], [1, "0 0 0 0 1 1 1 1 2 2 2 2 4 4 6 6"], [8, growl]).add(roots)).scale("C2:phrygian")
  .s("pulse").pw(.5).lpf(380).lpenv(4).lpd(.14).lpq(5).crush(5).decay(.15).sustain(.6).release(.03).gain(1.1)

// --- chords: under the last theme a low fifth buzzes on each step; in the second theme a thin pulse runs
const stabs = n(arrange([24, "~"], [8, "[0,4,7]@6 ~@2 [0,4,7]@6 ~@2"]).add(roots)).arp("[0 1 2]*32").scale("C3:phrygian")
  .s("square").pan(.7).gain(.42)
const arp = n(arrange([12, "~"], [8, "[0 2 4 7 9 7 4 2]*2"], [12, "~"]).add(roots)).scale("C4:phrygian")
  .s("pulse").pw(.125).decay(.08).sustain(.3).delay(.35).delaytime(.388).delayfeedback(.35).pan(.3).gain(.48)

// --- the menu's hook (c up to g) on a triangle wave, in the cave-in
const box = n(arrange([20, "~"], [4, "<[0 4 5 4] [0@4 4@4 5@6 ~@2] ~ ~>"], [8, "~"])).scale("C4:phrygian")
  .s("triangle").decay(.3).sustain(.4).release(.2).delay(.5).delaytime(.388).delayfeedback(.4).gain(.92)

// --- the lead: a full pulse wave, low and a little crushed; its echo is a second, quieter channel three sixteenths late
const lead = n(arrange([4, "~"], [8, themeTune], [8, secondTune], [4, "~"], [8, themeTune])).scale("C4:phrygian")
  .s("pulse").pw("<.5!12 .25!8 .5!12>").crush(7).attack(.004).decay(.1).sustain(.75).release(.05).vib(5).vibmod(.12).gain(1.1)
const echo = n(arrange([12, "~"], [8, secondTune], [4, "~"], [8, themeTune]).late(3/16)).scale("C4:phrygian")
  .s("pulse").pw(.125).attack(.004).decay(.1).sustain(.6).release(.05).pan(.3).gain(.53)

stack(
  stomp, kick, snare, hat, crash, toms, roll, riser,
  picks,
  bass,
  stabs, arp, box,
  lead, echo
)
// master volume: the whole mix should peak just under the ceiling; raise it and the loud bars start to clip
.postgain(.65)
