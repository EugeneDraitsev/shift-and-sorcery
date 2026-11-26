// SHIFT & SORCERY - VII - THE TEMPLE OF HOURS - "the clock that waits"
// chiptune for a temple: E hirajoshi (five notes: e f# g b c), 108 bpm
// who plays: a clock (two square clicks, tick and tock, that never stop), a thin pulse plucked like a koto,
//            its echo on a second channel, a chime (a triangle wave) that strikes the menu's hook, a plucked bass,
//            chords that buzz, and a kit made of noise
// form (28 bars, 62 s, then it loops):
//   4 bars the clock alone, then the chime -> 8 bars the theme over a half-time beat
//   -> 8 bars the second theme: the kick on every beat, the bass running -> 8 bars the theme again, with arpeggios
//   at the end of each part everything stops for half a bar: only the clock goes on, and the chime strikes
// ctrl+enter = play / apply changes, ctrl+. = stop
// to mute a layer, put // in front of its name in stack(...) at the very bottom
setcpm(108/4)

// harmony. The scale has five notes, so an octave is 5 steps: 0 = e, 1 = f#, 2 = g, 3 = b, 4 = c, 5 = the e above,
// -1 = c below, -2 = b below. One bass note per bar
// theme: E E C C | E E B B     second theme: C C E E | C C B B
const theme = "<0 0 -1 -1 0 0 -2 -2>"
const second = "<-1 -1 0 0 -1 -1 -2 -2>"
const roots = arrange([4, "0"], [8, theme], [8, second], [8, theme])

// --- the tunes, in sixteenths. 5 = e, 8 = b, 10 = the e above; @3 holds a note for three sixteenths, ~ is a rest
const themeTune = "<[5@3 3@3 2@2 3@4 5@4] [7@3 5@3 3@2 5@2 3@2 2 3 5 7] [9@3 7@3 5@2 4@4 5@2 7@2] [9@4 8@2 7@2 5@4 ~@4] [5@3 3@3 2@2 3@4 5@4] [7@3 5@3 7@2 8@4 10@4] [8@3 6@3 5@2 6@4 3@4] [6@2 8@2 6@2 5@2 ~@8]>"
const secondTune = "<[9 ~ 9 7 9@2 5@2 7 ~ 7 5 7@2 4@2] [5 7 9 7 5 7 9 10 12@4 9@4] [10 ~ 10 8 10@2 7@2 8 ~ 8 7 8@2 5@2] [7 8 10 8 7 8 10 12 10@4 ~@4] [9@3 7@3 5@2 7@3 9@3 10@2] [12@3 10@3 9@2 10@2 9@2 7@4] [8@3 6@3 8@2 11@3 8@3 6@2] [8@4 6@4 ~@8]>"

// --- the clock: tick (high) and tock (low) on every eighth, from the first bar to the last
const clock = note("[e6 b5]*4").s("square").decay(.025).sustain(0).hpf(1500).pan(.6).gain(.52)
// --- the chime strikes the menu's hook (e up to b) after the clock has ticked alone, and again whenever everything stops
const chime = n(arrange([2, "~"], [1, "[0 3 4 3]"], [1, "[0@4 3@4 4@6 ~@2]"], [7, "~"], [1, "~@8 5@4 3@4"], [7, "~"], [1, "~@8 5@4 3@4"], [7, "~"], [1, "~@8 5@2 3@2 4@2 3@2"]))
  .scale("E5:hirajoshi").s("triangle").decay(.4).sustain(.3).release(.3).delay(.5).delaytime(.417).delayfeedback(.45).gain(.97)

// --- drums. The kick is a triangle wave falling two and a half octaves, everything else is noise.
// The theme is in half time (snare on beat 3); in the second theme the kick lands on every beat
const kick = s("triangle").struct(arrange([4, "~"], [7, "x ~!9 x ~!5"], [1, "x ~!15"], [7, "x*4"], [1, "x ~!3 x ~!11"], [7, "x ~!5 x ~!3 x ~!5"], [1, "x ~!15"]))
  .note("e1").penv(30).pdecay(.07).decay(.18).sustain(0).gain(1.7)
const backbeat = "~!4 x ~!7 x ~!3"
const snare = s("white").struct(arrange([4, "~"], [7, "~!8 x ~!7"], [1, "~"], [7, backbeat], [1, "~!4 x ~!11"], [7, backbeat], [1, "~!4 x ~!11"]))
  .decay(.14).sustain(0).hpf(900).gain(1)
const hat = s("white").struct(arrange([12, "~"], [7, "x*16"], [1, "x*8 ~"], [7, "[~ x]*4"], [1, "[~ x ~ x] ~"])).velocity("[1 .4 .7 .4]*4").decay(.03).sustain(0).hpf(9000).gain(.45)
const crash = s("white").struct("<~!12 x ~!7 x ~!7>").decay(1.1).sustain(0).hpf(6000).gain(.45)
// two drum strokes at the very end of each silence bring everyone back in
const toms = note("<~!11 [~@14 e3 e3] ~!7 [~@14 e3 e3] ~!8>")
  .s("triangle").penv(14).pdecay(.1).decay(.2).sustain(0).gain(1.2)

// --- the bass: plucked, the same every bar like the clockwork; in the second theme it runs in sixteenths
const cogs = "0 ~ ~ 0 ~ ~ 3 ~ 0 ~ ~ 0 ~ 3 5 ~"
const halt = "0 ~ ~ 0 ~ ~ 3 ~ ~!8"
const bass = n(arrange([2, "~"], [9, cogs], [1, halt], [7, "0 0 5 0 0 5 0 0 0 0 5 0 0 5 3 5"], [1, halt], [7, cogs], [1, halt]).add(roots)).scale("E2:hirajoshi")
  .s("pulse").pw(.25).lpf(520).lpenv(3).lpd(.1).lpq(5).decay(.14).sustain(.3).release(.03).gain(1.3)

// --- chords. arp runs up the five notes and back; stabs play three notes in turn, so fast it buzzes
const upDown = "[0 2 3 5 7 5 3 2]*2"
const arp = n(arrange([12, "~"], [7, upDown], [1, "[0 2 3 5 7 5 3 2] ~"], [7, upDown], [1, "[0 2 3 5 7 5 3 2] ~"]).add(roots)).scale("E4:hirajoshi")
  .s("pulse").pw(.125).decay(.08).sustain(.25).delay(.4).delaytime(.417).delayfeedback(.4).pan(.3).gain(.51)
const stabs = n(arrange([12, "~"], [8, "<[-1,0,2]!2 [0,2,3]!2 [-1,0,2]!2 [-2,0,1]!2>"], [8, "~"]))
  .struct(arrange([12, "~"], [7, "x@3 ~ x@3 ~ x@3 ~ x@2 ~ ~"], [1, "x@3 ~ x@3 ~ ~!8"], [8, "~"])).arp("[0 1 2]*32").scale("E4:hirajoshi")
  .s("square").pan(.7).gain(.45)

// --- the lead: a thin pulse plucked like a koto, every note bent down from a tone above;
// its echo is a second, quieter channel three sixteenths late
const lead = n(arrange([4, "~"], [8, themeTune], [8, secondTune], [8, themeTune])).scale("E4:hirajoshi")
  .s("pulse").pw("<.125!12 .25!8 .125!8>").penv(2).pdecay(.03).attack(.002).decay(.25).sustain(.35).release(.08).vib(5).vibmod(.1).gain(1.2)
const echo = n(arrange([12, "~"], [8, secondTune], [8, themeTune]).late(3/16)).scale("E4:hirajoshi")
  .s("pulse").pw(.25).attack(.002).decay(.2).sustain(.25).release(.08).pan(.7).gain(.6)

stack(
  clock, chime,
  kick, snare, hat, crash, toms,
  bass,
  arp, stabs,
  lead, echo
)
// master volume: the whole mix should peak just under the ceiling; raise it and the loud bars start to clip
.postgain(.6)
