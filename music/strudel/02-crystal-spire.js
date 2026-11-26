// SHIFT & SORCERY - II - THE CRYSTAL SPIRE - "stolen starlight"
// chiptune, bright and fast: A minor (a b c d e f g), 132 bpm
// who plays: a lead whose every note starts with a chirp, its echo on a second channel three sixteenths later,
//            a thin pulse running up and down each chord two octaves wide, a triangle bass bouncing in octaves,
//            chords that buzz on the off-beats, a kick on every beat, noise for the snare and the hats
// form (32 bars, 58 s, then it loops):
//   4 bars the arpeggios alone, then hats and a fill -> 8 bars the theme -> 8 bars the second theme over buzzing chords
//   -> 4 bars a break: the menu's hook on a triangle wave, a roll -> 8 bars the theme again, with a second voice under it
// ctrl+enter = play / apply changes, ctrl+. = stop
// to mute a layer, put // in front of its name in stack(...) at the very bottom
setcpm(132/4)

// harmony, as steps of the scale (0 = a, 2 = c, 3 = d, 4 = e, -1 = g below, -2 = f below). One chord per bar
// opening and break: Am Am F G     theme: Am F C G | Am F Dm Em     second theme: F G Am Am | F G C Em
const open = "<0 0 -2 -1>"
const theme = "<0 -2 2 -1 0 -2 3 4>"
const second = "<-2 -1 0 0 -2 -1 2 4>"
const roots = arrange([4, open], [8, theme], [8, second], [4, open], [8, theme])

// --- the tunes, in sixteenths. 0 = a, 4 = e, 7 = the a above; @3 holds a note for three sixteenths, ~ is a rest
const themeTune = "<[4@3 2@3 0@2 2@2 4@2 7@4] [9@3 7@3 5@2 7@2 5@2 4@4] [6@3 4@3 2@2 4@2 6@2 9@4] [8@3 6@3 8@2 10@2 8@2 6 ~ 6 8] [9@3 7@3 4@2 7@2 9@2 11@4] [12@3 9@3 7@2 9@2 7@2 5@4] [10@3 7@3 5@2 7@2 10@2 12@2 10@2] [11@4 8@4 6@2 8@2 11 8 6 4]>"
const secondTune = "<[5 ~ 5 7 9@2 7@2 5 ~ 5 7 9@2 12@2] [6 ~ 6 8 10@2 8@2 6 ~ 6 8 10@2 13@2] [11@2 9@2 7@2 9@2 11@2 9@2 7@2 4@2] [7@6 ~@2 4 7 9 7 4 7 9 11] [12@2 9@2 12@2 9@2 12 ~ 12 9 7@2 5@2] [13@2 10@2 13@2 10@2 13 ~ 13 10 8@2 6@2] [11@3 9@3 11@2 13@3 11@3 9@2] [8@3 6@3 4@2 6 8 11 8 6 4 6 8]>"
const tunes = arrange([4, "~"], [8, themeTune], [8, secondTune], [4, "~"], [8, themeTune])

// --- drums. The kick is a triangle wave falling two and a half octaves, everything else is noise
const kick = s("triangle").struct(arrange([4, "~"], [16, "x*4"], [2, "x ~!7 x ~!7"], [1, "x*4"], [1, "x*8"], [8, "x*4"]))
  .note("a1").penv(30).pdecay(.07).decay(.16).sustain(0).gain(1.7)
const backbeat = "~!4 x ~!7 x ~!3"
const snare = s("white").struct(arrange([3, "~"], [1, "~!8 x ~ x ~ x x x x"], [7, backbeat], [1, "~!4 x ~!3 x ~ x ~ ~ x x x"],
  [7, backbeat], [1, "~!4 x ~!7 x ~!3"], [4, "~"], [7, backbeat], [1, "~!4 x ~!3 x ~ x ~ ~ x x x"]))
  .decay(.13).sustain(0).hpf(1000).gain(1)
// the hats are loudest between the beats
const hat = s("white").struct(arrange([2, "~"], [18, "x*16"], [4, "x*8"], [8, "x*16"])).velocity("[.4 .3 1 .3]*4").decay(.03).sustain(0).hpf(9000).gain(.45)
const crash = s("white").struct("<~!4 x ~!7 x ~!7 x ~!3 x ~!7>").decay(.9).sustain(0).hpf(6000).gain(.45)
const toms = note("<~!19 [~@8 a3 a3 e3 e3 c3 c3 a2 a2] ~!12>")
  .s("triangle").penv(14).pdecay(.09).decay(.15).sustain(0).gain(1.2)
const roll = s("white").struct("<~!22 x*8 x*16 ~!8>").velocity(saw.range(.2, 1).slow(2)).decay(.08).sustain(0).hpf(1000).gain(1.1)
const riser = s("<~!3 white ~!19 white ~!8>").attack(1.5).hpf(300).hpenv(5).hpa(1.6).gain(.88)

// --- the bass: a triangle wave with sixteen steps of volume, like the third channel of an old console
const bounce = "0@2 7@2 0@2 7@2 0@2 7@2 0 0 7@2"
const bass = n(arrange([4, "0@12 7@4"], [16, bounce], [3, "0@8 7@4 0@4"], [1, "0 0 7 0 0 0 7 0 0 2 4 7 9 7 4 2"], [8, bounce]).add(roots)).scale("A2:minor")
  .s("triangle").crush(4).clip(.85).decay(.1).sustain(.8).release(.02).gain(.8)

// --- chords. arp runs up each chord and down again; stabs play all three notes of it in turn, so fast it buzzes
const arp = n(arrange([12, "[0 4 7 9 11 9 7 4]*2"], [12, "~"], [8, "[0 4 7 9 11 9 7 4]*2"]).add(roots)).scale("A3:minor")
  .s("pulse").pw(.125).decay(.07).sustain(.25).delay(.4).delaytime(.341).delayfeedback(.4).pan(.3).gain(.49)
const stabs = n(arrange([12, "~"], [8, "[~ [0,2,4]]*4"], [12, "~"]).add(roots)).arp("[0 1 2]*32").scale("A4:minor")
  .s("square").pan(.7).gain(.5)

// --- the menu's hook (a up to e) on a triangle wave, in the break
const box = n(arrange([20, "~"], [4, "<[0 4 5 4] [2 4 5 7] [5 7 9 7] [6@4 8@4 10@6 ~@2]>"], [8, "~"])).scale("A4:minor")
  .s("triangle").decay(.3).sustain(.4).release(.2).delay(.5).delaytime(.341).delayfeedback(.4).gain(.62)

// --- the lead: every note drops in from an octave above in a fiftieth of a second. No reverb, no delay:
// the echo is a second, quieter channel playing the same tune three sixteenths late
const lead = n(tunes).scale("A4:minor")
  .s("pulse").pw("<.25!12 .5!8 .25!12>").penv(12).pdecay(.02).attack(.003).decay(.08).sustain(.7).release(.04).vib(6).vibmod(.1).gain(1.3)
const echo = n(tunes.late(3/16)).scale("A4:minor")
  .s("pulse").pw(.125).attack(.003).decay(.08).sustain(.6).release(.04).pan(.7).gain(.53)
const shadow = n(arrange([24, "~"], [8, themeTune]).sub(5)).scale("A4:minor")
  .s("square").attack(.005).decay(.1).sustain(.7).release(.05).pan(.35).gain(.4)

stack(
  kick, snare, hat, crash, toms, roll, riser,
  bass,
  arp, stabs, box,
  lead, echo, shadow
)
// master volume: the whole mix should peak just under the ceiling; raise it and the loud bars start to clip
.postgain(.58)
