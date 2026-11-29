// SHIFT & SORCERY - IX - THE HAUNTED SCRIPTORIUM - "dead letters"
// chiptune, a fight: F minor (f g a-flat b-flat c d-flat e-flat, e natural over the dominant), 148 bpm
// who plays: a typewriter (clicks of noise, a bell at the end of every other line) and a wraith that types the
//            menu's hook on a thin pulse wave, one line per chord; a lead whose tune climbs chord by chord, later
//            with a second voice under it; a galloping bass, a thin pulse running through each chord, chords that
//            buzz, and a kit made of noise
// form (36 bars, 58 s, then it loops):
//   4 bars lowercase: the wraith types the hook on f, a-flat, b-flat and c; a roll
//   -> 8 bars the theme -> 8 bars the storm: sixteenths falling through a circle of fifths, a second voice
//      joins them, three hits and a fill
//   -> 4 bars lowercase again: the hook typed over a held c; the roll -> 8 bars the theme in two voices
//   -> 4 bars CAPITAL: the whole band types the hook
// ctrl+enter = play / apply changes, ctrl+. = stop
// to mute a layer, put // in front of its name in stack(...) at the very bottom
setcpm(148/4)

// harmony, as steps of the scale (0 = f, 1 = g, 2 = a-flat, -1 = e-flat below, -2 = d-flat, -3 = c, -4 = b-flat).
// One chord per bar. hook: Fm Ab Bbm C     theme: Fm Db Ab Eb | Fm Db Bbm C     storm: Bbm Eb Ab Db | Gdim C Fm C
const hookChords = "<0 2 -4 -3>"
const themeChords = "<0 -2 2 -1 0 -2 -4 -3>"
const roots = arrange([4, hookChords], [8, themeChords], [8, "<-4 -1 2 -2 1 -3 0 -3>"], [4, "-3"], [8, themeChords], [4, hookChords])

// --- two lines of typing, sixteen keys each: the rhythm of the whole chapter. The second line ends with the
// carriage going back
const typing = "<[x x ~ x x x ~ x ~ x x ~ x x x ~] [x ~ x x ~ x x x x ~ x x ~ ~ ~ ~]>"
// the menu's hook (up a fifth, a semitone over it, back) typed in that rhythm, on each chord in turn
const typed = "<[f5 f5 ~ f5 c6 c6 ~ c6 ~ db6 db6 ~ c6 c6 c6 ~] [ab5 ~ ab5 ab5 ~ eb6 eb6 eb6 f6 ~ eb6 eb6 ~ ~ ~ ~] [bb5 bb5 ~ bb5 f6 f6 ~ f6 ~ gb6 gb6 ~ f6 f6 f6 ~] [c6 ~ c6 c6 ~ g6 g6 g6 ab6 ~ g6 g6 ~ ~ ~ ~]>"
const typedLow = "<[f4 f4 ~ f4 c5 c5 ~ c5 ~ db5 db5 ~ c5 c5 c5 ~] [ab4 ~ ab4 ab4 ~ eb5 eb5 eb5 f5 ~ eb5 eb5 ~ ~ ~ ~] [bb4 bb4 ~ bb4 f5 f5 ~ f5 ~ gb5 gb5 ~ f5 f5 f5 ~] [c5 ~ c5 c5 ~ g5 g5 g5 ab5 ~ g5 g5 ~ ~ ~ ~]>"
const held = "<[c5 c5 ~ c5 g5 g5 ~ g5 ~ ab5 ab5 ~ g5 g5 g5 ~] [c6 ~ c6 c6 ~ g6 g6 g6 ab6 ~ g6 g6 ~ ~ ~ ~]>"

// --- the tunes, in sixteenths. @6 holds a note for six of them, ~ is a rest
// the theme: up the chord to a long note, twice, each time a third higher; then the same from the top
const themeTune = "<[c5@2 f5@2 ab5@2 c6@6 bb5@2 g5@2] [ab5@4 f5@2 ab5@2 db6@6 c6@2] [eb5@2 ab5@2 c6@2 eb6@6 db6@2 c6@2] [bb5@4 g5@2 bb5@2 eb6@6 db6@2] [c5@2 f5@2 ab5@2 c6@6 bb5@2 g5@2] [ab5@4 f5@2 ab5@2 db6@6 c6@2] [f5@2 bb5@2 db6@2 f6@6 eb6@2 db6@2] [c6@6 bb5@2 ab5@2 g5@2 e5@2 g5@2]>"
const themeUnder = "<[ab4@2 c5@2 f5@2 ab5@6 g5@2 eb5@2] [f5@4 db5@2 f5@2 ab5@8] [c5@2 eb5@2 ab5@2 c6@6 bb5@2 ab5@2] [g5@4 eb5@2 g5@2 bb5@8] [ab4@2 c5@2 f5@2 ab5@6 g5@2 eb5@2] [f5@4 db5@2 f5@2 ab5@8] [db5@2 f5@2 bb5@2 db6@6 c6@2 bb5@2] [e5@6 g5@2 f5@2 e5@2 c5@2 e5@2]>"
// the storm: each bar is one chord broken twice and a run down from its top note; the top notes walk down a scale
const stormTune = "<[f6 db6 bb5 db6 f6 db6 bb5 db6 f6 eb6 db6 c6 bb5 c6 db6 f6] [eb6 bb5 g5 bb5 eb6 bb5 g5 bb5 eb6 db6 c6 bb5 ab5 bb5 c6 db6] [eb6 c6 ab5 c6 eb6 c6 ab5 c6 eb6 db6 c6 bb5 ab5 bb5 c6 eb6] [db6 ab5 f5 ab5 db6 ab5 f5 ab5 db6 c6 bb5 ab5 g5 ab5 bb5 c6] [db6 bb5 g5 bb5 db6 bb5 g5 bb5 db6 c6 bb5 ab5 g5 ab5 bb5 db6] [c6 g5 e5 g5 c6 g5 e5 g5 c6 bb5 ab5 g5 e5 g5 bb5 db6] [c6 ab5 f5 ab5 c6 ab5 f5 ab5 c6 db6 eb6 f6 g6@4] [g6@3 e6@3 c6@2 ~@8]>"
const stormUnder = "<[f5 db5 bb4 db5 f5 db5 bb4 db5 f5 eb5 db5 c5 bb4 c5 db5 f5] [e5 bb4 g4 bb4 e5 bb4 g4 bb4 e5 db5 c5 bb4 g4 bb4 db5 e5] [ab5 f5 c5 f5 ab5 f5 c5 f5 ab5 bb5 c6 db6 eb6@4] [e6@3 c6@3 g5@2 ~@8]>"
const tunes = arrange([4, "~"], [8, themeTune], [8, stormTune], [4, "~"], [8, themeTune], [4, typed])

// --- drums. The kick is a triangle wave falling two and a half octaves, everything else is noise
const kick = s("triangle").struct(arrange([3, "x ~!7 x ~!7"], [1, "x*4"], [8, "x ~!5 x ~!3 x ~!5"], [7, "x*4"], [1, "x ~ ~ x ~ ~ x ~ ~!8"],
  [2, "x ~!7 x ~!7"], [1, "x*4"], [1, "x*8"], [8, "x ~ ~ x ~ ~ x ~ ~ ~ x ~ ~ x ~ ~"],
  [4, "<[x ~ ~ x ~ ~ ~ x ~ x ~ ~ ~ ~ x ~] [x ~ x ~ ~ x ~ x x ~ x ~ ~ ~ ~ ~]>"]))
  .note("f1").penv(30).pdecay(.07).decay(.16).sustain(0).gain(1.4)
const backbeat = "~!4 x ~!7 x ~!3"
const fill = "~!4 x ~!3 x ~ x ~ x x x x"
const snare = s("white").struct(arrange([4, "~"], [7, backbeat], [1, fill], [7, backbeat], [1, "x ~ ~ x ~ ~ x ~ ~!8"],
  [4, "~"], [7, backbeat], [1, fill], [3, backbeat], [1, "~!4 x ~!7 x x x x"]))
  .decay(.12).sustain(0).hpf(1000).gain(1)
const hat = s("white").struct(arrange([2, "~"], [2, "[~ ~ x ~]*4"], [8, "x*8"], [8, "x*16"], [2, "~"], [2, "x*8"], [12, "x*16"]))
  .velocity("[1 .4 .7 .4]*4").decay(.03).sustain(0).hpf(9000).gain(.45)
const crash = s("white").struct("<~!4 x ~!7 x ~!7 x ~!3 x ~!7 x ~!3>").decay(1.1).sustain(0).hpf(4500).gain(.42)
const toms = note("<~!19 [~@8 c3 c3 g2 g2 e2 e2 c2 c2] ~!13 [~@12 ab3 eb3 c3 ab2] ~ [~@12 c3 g2 e2 c2]>")
  .s("triangle").penv(14).pdecay(.09).decay(.15).sustain(0).gain(1.2)
const roll = s("white").struct("<~!3 x*16 ~!18 x*8 x*16 ~!12>").velocity(saw.range(.2, 1).slow(2)).decay(.08).sustain(0).hpf(1000).gain(1)
const riser = s("<~!3 white ~!19 white ~!12>").attack(1.4).hpf(300).hpenv(5).hpa(1.5).gain(1.1)

// --- the typewriter: clicks of noise in the lowercase bars and under the last four, a bell before the carriage returns
const keys = s("white").struct(arrange([4, typing], [16, "~"], [2, typing], [10, "~"], [4, typing]))
  .velocity("[1 .6 .8 .5]*4").decay(.02).sustain(0).hpf(2500).lpf(7000).pan(.6).gain(.61)
const ding = note(arrange([4, "<~ [~@12 c7@4]>"], [16, "~"], [2, "<~ [~@12 c7@4]>"], [14, "~"]))
  .s("triangle").decay(.5).sustain(0).pan(.6).gain(.97)

// --- the bass: it gallops under the theme, runs in the storm, waits on c, and types with everybody at the end
const gallop = "0@2 0 0 7@2 0 0 0@2 0 0 7@2 0 7"
const bass = n(arrange([3, "0@2 ~@6 0@2 ~@6"], [1, "[0 0 7 0]*4"], [8, gallop], [7, "[0 0 7 0]*4"], [1, "0@3 0@3 0@2 ~@8"],
  [2, "0@2 ~@6 0@2 ~@6"], [1, "[0 ~]*8"], [1, "[0 0 7 0]*4"], [8, "0 0 7 0 0 0 7 0 0 0 7 0 0 7 0 7"],
  [4, "<[0 0 ~ 0 7 0 ~ 0 ~ 0 7 ~ 0 0 7 ~] [0 ~ 0 0 ~ 7 0 0 7 ~ 0 0 ~ ~ ~ ~]>"]).add(roots)).scale("F2:minor")
  .s("pulse").pw(.3).lpf(480).lpenv(3).lpd(.1).lpq(6).decay(.12).sustain(.5).release(.03).gain(1.1)

// --- chords. arp runs through each chord in sixteenths (over c it leaves the third to the tune);
// stabs play the notes of a chord in turn, so fast it buzzes: off the beat in the storm, typing at the end
const arp = n(arrange([4, "~"], [8, "[0 4 7 4]*4"], [12, "~"], [7, "[0 2 4 7 4 2 0 2]*2"], [1, "[0 4 7 4]*4"], [4, "~"]).add(roots)).scale("F4:minor")
  .s("pulse").pw(.125).decay(.07).sustain(.25).delay(.35).delaytime(.304).delayfeedback(.35).pan(.3).gain(.49)
const shapes = arrange([12, "~"], [5, "[0,2,4]"], [1, "[0,4,7]"], [1, "[0,2,4]"], [1, "[0,4,7]"], [12, "~"], [3, "[0,2,4]"], [1, "[0,4,7]"])
const stabs = n(shapes.add(roots)).struct(arrange([12, "~"], [7, "[~ x]*4"], [1, "x ~ ~ x ~ ~ x ~ ~!8"], [12, "~"], [4, typing]))
  .arp("[0 1 2]*32").scale("F4:minor").s("square").pan(.7).gain(.45)

// --- the wraith: the hook typed on a thin pulse wave that trembles, with a long echo. It is all there is to hear of
// the tune in lowercase
const box = note(arrange([4, typed], [16, "~"], [2, held], [14, "~"]))
  .s("pulse").pw(.125).vib(7).vibmod(.2).decay(.09).sustain(.5).release(.06).delay(.5).delaytime(.304).delayfeedback(.45).pan(.4).gain(.7)

// --- the lead, its echo (a second, quieter channel three sixteenths late), and the voice under it: a third or a
// sixth below in the storm and in the second theme, an octave below when everybody types
const lead = note(tunes)
  .s("pulse").pw("<.25!24 .5!12>").attack(.004).decay(.1).sustain(.75).release(.04).vib(6).vibmod(.1).gain(.92)
const echo = note(arrange([4, "~"], [8, themeTune], [12, "~"], [8, themeTune], [4, "~"]).late(3/16))
  .s("pulse").pw(.125).attack(.004).decay(.1).sustain(.6).release(.04).pan(.7).gain(.5)
const shadow = note(arrange([16, "~"], [4, stormUnder], [4, "~"], [8, themeUnder], [4, typedLow]))
  .s("square").attack(.005).decay(.1).sustain(.7).release(.05).pan(.35).gain(.4)

stack(
  keys, ding,
  kick, snare, hat, crash, toms, roll, riser,
  bass,
  arp, stabs, box,
  lead, echo, shadow
)
// master volume: the whole mix should peak just under the ceiling; raise it and the loud bars start to clip
.postgain(.69)
