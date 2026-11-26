// SHIFT & SORCERY - X - THE CAPS LORD - "ALL CAPS"
// chiptune for a boss: A phrygian dominant (a b-flat c# d e f g), 136 bpm
// who plays: a galloping crushed bass, a thin pulse hammering each chord against its top note like a toccata,
//            a lead whose pulse width wobbles and which slides up into every note, its echo, and in ALL CAPS
//            the same tune doubled an octave lower; chords that buzz, and a kit that doubles its kick for the end
// form (40 bars, 71 s, then it loops), like the fight itself:
//   4 bars he appears: four blows, drums -> 8 bars the theme over a gallop -> 8 bars the second theme, the kick on every beat
//   -> 4 bars a breath: a heartbeat, the menu's hook low down, a roll
//   -> 16 bars ALL CAPS: both themes again, doubled an octave lower, the kick twice as fast in the last eight
// ctrl+enter = play / apply changes, ctrl+. = stop
// to mute a layer, put // in front of its name in stack(...) at the very bottom
setcpm(136/4)

// harmony, as steps of the scale (0 = a, 1 = b-flat, 3 = d, -1 = g below). One chord per bar
// theme: A A Bb A | A A Gm Bb     second theme: Dm Bb Gm A | Dm Bb Gm A     opening and breath: A A Bb Bb
const theme = "<0 0 1 0 0 0 -1 1>"
const second = "<3 1 -1 0>"
const roots = arrange([4, "<0 0 1 1>"], [8, theme], [8, second], [4, "<0 0 1 1>"], [8, theme], [8, second])

// --- the tunes, in sixteenths. 0 = a, 2 = c#, 4 = e, 7 = the a above; @3 holds a note for three sixteenths, ~ is a rest
const themeTune = "<[0 ~ 0 1 2@2 1@2 0 ~ 0 1 2@2 4@2] [5@3 4@3 2@2 1@2 2@2 4@4] [5 ~ 5 4 5@2 8@2 5 ~ 5 4 3@2 1@2] [2@3 1@3 0@2 0@4 ~ 0 2 4] [7 ~ 7 8 9@2 8@2 7 ~ 7 8 9@2 11@2] [12@3 11@3 9@2 8@2 9@2 7@4] [10 ~ 10 8 10@2 13@2 10 ~ 10 8 6@2 8@2] [12@3 10@3 8@2 10@2 8@2 5 4 2 1]>"
const secondTune = "<[10 7 5 7 10 7 5 7 12@4 10@4] [8 5 3 5 8 5 3 5 10@4 8@4] [6 3 1 3 6 3 1 3 8@4 6@4] [7@2 9@2 11@2 9@2 7 8 9 11 9 8 7 4] [12@3 10@3 7@2 10@3 7@3 5@2] [12@3 10@3 8@2 10@3 8@3 5@2] [10@3 8@3 6@2 8@3 6@3 3@2] [4@2 7@2 9@2 11@2 9@4 ~@2 4 7]>"
const tunes = arrange([4, "~"], [8, themeTune], [8, secondTune], [4, "~"], [8, themeTune], [8, secondTune])

// --- drums. The kick is a triangle wave falling two and a half octaves, everything else is noise
const gallop = "x ~ x x ~ ~ x ~ x ~ x x ~ ~ x x"
const heartbeat = "x ~ ~ x ~!12"
const kick = s("triangle").struct(arrange([2, heartbeat], [1, "x ~!7 x ~!7"], [1, "x*4"], [8, gallop], [8, "x*4"], [2, heartbeat], [1, "x*4"], [1, "x*8"], [8, gallop], [8, "x*8"]))
  .note("a1").penv(30).pdecay(.06).decay(.14).sustain(0).gain(1.4)
const backbeat = "~!4 x ~!7 x ~!3"
const snare = s("white").struct(arrange([3, "~"], [1, "~!8 x ~ x ~ x x x x"], [7, backbeat], [1, "~!4 x ~!3 x ~ x ~ x x x x"], [7, backbeat], [1, "~!4 x ~!7 x ~ ~ ~"],
  [4, "~"], [7, backbeat], [1, "~!4 x ~!3 x ~ x ~ x x x x"], [7, "~!4 x ~!7 x ~ ~ x"], [1, "~!4 x ~!3 x ~ x ~ x ~ ~ ~"]))
  .coarse(3).decay(.12).sustain(0).hpf(900).gain(1.1)
const hat = s("white").struct(arrange([4, "~"], [8, "x*8"], [8, "x*16"], [4, "~"], [16, "x*16"])).velocity("[1 .4 .7 .4]*4").decay(.025).sustain(0).hpf(9000).gain(.42)
const crash = s("white").struct("<x ~!3 x ~!7 x ~!11 x ~!3 x ~!3 x ~!3 x ~!3>").decay(1).sustain(0).hpf(5000).gain(.44)
const toms = note("<~ [~@8 a3 a3 e3 e3 c#3 c#3 a2 a2] ~ [~@8 a3 a3 e3 e3 c#3 c#3 a2 a2] ~!15 [~@12 a3 e3 c#3 a2] ~!2 [a3 a3 e3 e3 c#3 c#3 a2 a2 a3 a3 e3 e3 c#3 c#3 a2 a2] ~!8 [~@12 a3 e3 c#3 a2] ~!7 [~@8 a3 a3 e3 e3 c#3 c#3 a2 a2]>")
  .s("triangle").penv(14).pdecay(.08).decay(.14).sustain(0).gain(1.2)
const roll = s("white").struct("<~!23 x*16 ~!16>").velocity(saw.range(.3, 1)).coarse(3).decay(.07).sustain(0).hpf(900).gain(1)
const riser = s("<~!23 white ~!16>").attack(1.5).hpf(300).hpenv(5).hpa(1.6).gain(1)

// --- the bass: a pulse wave crushed to six bits; it gallops under the theme and runs under the second theme
const ride = "0 ~ 0 0 0 ~ 0 0 0 ~ 0 0 7 ~ 0 0"
const run = "0 0 7 0 0 0 7 0 0 0 7 0 0 7 0 7"
const bass = n(arrange([2, "0@16"], [2, ride], [8, ride], [8, run], [2, "0@16"], [1, "0@8 0@8"], [1, "0 0 0 0 0 0 0 0 1 1 1 1 2 2 4 4"], [8, ride], [8, run]).add(roots)).scale("A1:phrygian:dominant")
  .s("pulse").pw(.5).lpf(450).lpenv(3.5).lpd(.1).lpq(5).crush(6).decay(.12).sustain(.6).release(.02).gain(1.2)

// --- chords. arp hammers each chord against the note an octave above its root; stabs play its three notes in turn,
// so fast it buzzes: four blows when he appears, then all through the second theme
const toccata = "[0 7 4 7 2 7 4 7]*2"
const arp = n(arrange([4, "~"], [8, toccata], [12, "~"], [8, toccata], [8, "~"]).add(roots)).scale("A3:phrygian:dominant")
  .s("pulse").pw(.125).decay(.06).sustain(.3).delay(.3).delaytime(.331).delayfeedback(.3).pan(.3).gain(.52)
const hits = "[[0,2,4]@3 ~]*4"
const stabs = n(arrange([4, "[0,2,4]@6 ~@10"], [8, "~"], [8, hits], [12, "~"], [8, hits]).add(roots)).arp("[0 1 2]*32").scale("A3:phrygian:dominant")
  .s("square").pan(.7).gain(.41)

// --- the menu's hook (a up to e), low and crushed, in the breath before ALL CAPS
const box = n(arrange([20, "~"], [4, "<[0 4 5 4] [0@4 4@4 5@6 ~@2] ~ ~>"], [16, "~"])).scale("A3:phrygian:dominant")
  .s("triangle").crush(4).decay(.3).sustain(.5).release(.2).delay(.5).delaytime(.331).delayfeedback(.45).gain(.73)

// --- the lead: a pulse wave whose width wobbles four times a second, sliding up two semitones into every note.
// Its echo is a second channel three sixteenths late; in ALL CAPS a square wave doubles it an octave lower
const lead = n(tunes).scale("A4:phrygian:dominant")
  .s("pulse").pw("<.3!24 .5!16>").pwrate(4).pwsweep(.2).penv(2).pattack(.025).attack(.003).decay(.08).sustain(.75).release(.04).vib(6.5).vibmod(.12).gain(1)
const echo = n(tunes.late(3/16)).scale("A4:phrygian:dominant")
  .s("pulse").pw(.125).attack(.003).decay(.08).sustain(.6).release(.04).pan(.7).gain(.49)
const shadow = n(arrange([24, "~"], [8, themeTune], [8, secondTune]).sub(7)).scale("A4:phrygian:dominant")
  .s("square").attack(.003).decay(.08).sustain(.7).release(.04).pan(.35).gain(.4)

stack(
  kick, snare, hat, crash, toms, roll, riser,
  bass,
  arp, stabs, box,
  lead, echo, shadow
)
// master volume: the whole mix should peak just under the ceiling; raise it and the loud bars start to clip
.postgain(.61)
