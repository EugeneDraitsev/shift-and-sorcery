// SHIFT & SORCERY - IV - THE DWARVEN FORGE - "hammer and bellows"
// chiptune, heavy: E phrygian (e f g a b c d), 124 bpm
// who plays: hammers on an anvil (two square waves a tritone apart, 3 + 3 + 2), a crushed pulse bass that hits with them,
//            a full, fat pulse on the lead, low chords that buzz on the hammer blows, a snare of coarse noise,
//            and the bellows: noise that breathes in before each new section
// form (32 bars, 62 s, then it loops):
//   4 bars the anvil and the bass riff -> 8 bars the theme, on the hammer rhythm
//   -> 8 bars the second theme: the kick on every beat, running arpeggios, the tune an octave higher
//   -> 4 bars a break: the anvil alone, the menu's hook, a roll -> 8 bars the theme again, with its echo
// ctrl+enter = play / apply changes, ctrl+. = stop
// to mute a layer, put // in front of its name in stack(...) at the very bottom
setcpm(124/4)

// harmony, as steps of the scale (0 = e, 1 = f, 2 = g, 3 = a, -1 = d below, -2 = c below). One chord per bar
// theme: Em Em F Em | Em Em G F     second theme: Am Am G F | Am Am C Dm     break: Em Em F F
const theme = "<0 0 1 0 0 0 2 1>"
const second = "<3 3 2 1 3 3 -2 -1>"
const roots = arrange([4, "0"], [8, theme], [8, second], [4, "<0 0 1 1>"], [8, theme])

// --- the tunes, in sixteenths. 0 = e, 4 = b, 7 = the e above; @3 holds a note for three sixteenths, ~ is a rest
const themeTune = "<[4@3 4@3 2@2 0@3 2@3 4@2] [7@3 4@3 2@2 4@6 ~@2] [5@3 5@3 3@2 1@3 3@3 5@2] [4@3 2@3 0@2 0@4 ~ 0 2 4] [7@3 7@3 4@2 2@3 4@3 7@2] [9@3 7@3 4@2 7@6 ~@2] [9@3 6@3 4@2 6@3 9@3 11@2] [10@3 8@3 5@2 8@2 5@2 3 1 0 -1]>"
const secondTune = "<[7 7 ~ 7 10@2 7@2 5 5 ~ 5 7@2 3@2] [7 7 ~ 7 10@2 12@2 10@4 7@4] [6 6 ~ 6 9@2 6@2 4 4 ~ 4 6@2 2@2] [5 5 ~ 5 8@2 10@2 8@4 5@4] [12@3 10@3 7@2 10@3 7@3 5@2] [12@3 10@3 12@2 14@6 ~@2] [14@3 12@3 9@2 12@3 9@3 7@2] [13@3 10@3 8@2 10 8 6 8 6 3 1 0]>"

// --- drums. The kick is a triangle wave falling two and a half octaves and lands on the hammer blows (3 + 3 + 2)
const hammer = "x ~ ~ x ~ ~ x ~ x ~ ~ x ~ ~ x ~"
const kick = s("triangle").struct(arrange([2, "~"], [10, hammer], [8, "x*4"], [2, "x ~!15"], [1, "x*4"], [1, "x*8"], [8, hammer]))
  .note("e1").penv(30).pdecay(.08).decay(.2).sustain(0).gain(1.7)
// the snare is noise at a low sample rate, the way an old console made it
const backbeat = "~!4 x ~!7 x ~!3"
const snare = s("white").struct(arrange([3, "~"], [1, "~!8 x ~ ~ x ~ ~ x x"], [7, backbeat], [1, "~!4 x ~!3 x ~ ~ x ~ ~ x x"],
  [7, backbeat], [1, "~!4 x ~!7 x ~ ~ ~"], [4, "~"], [7, backbeat], [1, "~!4 x ~!3 x ~ ~ x ~ ~ x x"]))
  .coarse(5).decay(.18).sustain(0).hpf(500).gain(1.1)
const hat = s("white").struct(arrange([12, "x*8"], [8, "x*16"], [4, "~"], [8, "x*8"])).velocity("[1 .4 .7 .4]*4").decay(.03).sustain(0).hpf(9000).gain(.45)
const crash = s("white").struct("<~!4 x ~!7 x ~!11 x ~!7>").decay(1).sustain(0).hpf(5000).gain(.44)
const toms = note("<~!11 [~@8 e3 e3 b2 b2 g2 g2 e2 e2] ~!7 [~@12 e3 b2 g2 e2] ~!11 [~@8 e3 e3 b2 b2 g2 g2 e2 e2]>")
  .s("triangle").penv(14).pdecay(.1).decay(.18).sustain(0).gain(1.1)
const roll = s("white").struct("<~!22 x*8 x*16 ~!8>").velocity(saw.range(.2, 1).slow(2)).coarse(5).decay(.09).sustain(0).hpf(700).gain(1.1)
// the bellows breathe in
const riser = s("<~!3 white ~!7 white ~!7 white ~!3 white ~!8>").attack(1.6).hpf(200).hpenv(4).hpa(1.8).gain(.92)

// --- the anvil: two square waves a tritone apart ring like struck iron
const blows = "[e6,a#6] ~ ~ [e6,a#6] ~ ~ [b5,f6] ~ [e6,a#6] ~ ~ [e6,a#6] ~ ~ [b5,f6] [b5,f6]"
const anvil = note(arrange([4, blows], [16, "~"], [4, blows], [8, "[e6,a#6] ~!5 [b5,f6] ~!9"]))
  .s("square").decay(.07).sustain(0).hpf(2000).pan(.6).gain(.33)

// --- the bass: a pulse wave crushed to six bits, long notes on the hammer blows; in the second theme it runs
const riff = "0@3 0@3 0@2 0@3 0@3 7 6"
const run = "0 0 7 0 0 7 0 0 0 0 7 0 0 7 0 7"
const bass = n(arrange([12, riff], [8, run], [3, "0@16"], [1, "0@3 0@3 0@2 0 0 2 2 4 4 6 6"], [8, riff]).add(roots)).scale("E2:phrygian")
  .s("pulse").pw(.5).lpf(420).lpenv(3.5).lpd(.14).lpq(5).crush(6).clip(.9).decay(.15).sustain(.6).release(.03).gain(1.2)

// --- chords: on the hammer blows a low fifth buzzes (root, fifth, octave in turn); in the second theme a thin pulse runs
const stabs = n(arrange([4, "~"], [8, "[[0,4,7]@2 ~ [0,4,7]@2 ~ [0,4,7] ~]*2"], [12, "~"], [8, "[[0,4,7]@2 ~ [0,4,7]@2 ~ [0,4,7] ~]*2"]).add(roots)).arp("[0 1 2]*32").scale("E3:phrygian")
  .s("square").pan(.7).gain(.44)
const arp = n(arrange([12, "~"], [8, "[0 2 4 7 9 7 4 2]*2"], [12, "~"]).add(roots)).scale("E4:phrygian")
  .s("pulse").pw(.125).decay(.08).sustain(.3).delay(.35).delaytime(.363).delayfeedback(.35).pan(.3).gain(.47)

// --- the menu's hook (e up to b) on a triangle wave, in the break
const box = n(arrange([20, "~"], [4, "<[0 4 5 4] [2 4 5 7] [1 3 5 3] [1@4 3@4 5@6 ~@2]>"], [8, "~"])).scale("E4:phrygian")
  .s("triangle").decay(.3).sustain(.4).release(.2).delay(.5).delaytime(.363).delayfeedback(.4).gain(.64)

// --- the lead: a full pulse wave, a little crushed; its echo is a second, quieter channel three sixteenths late
const lead = n(arrange([4, "~"], [8, themeTune], [8, secondTune], [4, "~"], [8, themeTune])).scale("E4:phrygian")
  .s("pulse").pw("<.5!12 .25!8 .5!12>").crush(7).attack(.004).decay(.1).sustain(.75).release(.05).vib(5.5).vibmod(.1).gain(1.1)
const echo = n(arrange([12, "~"], [8, secondTune], [4, "~"], [8, themeTune]).late(3/16)).scale("E4:phrygian")
  .s("pulse").pw(.125).attack(.004).decay(.1).sustain(.6).release(.05).pan(.3).gain(.53)

stack(
  kick, snare, hat, crash, toms, roll, riser,
  anvil,
  bass,
  stabs, arp, box,
  lead, echo
)
// master volume: the whole mix should peak just under the ceiling; raise it and the loud bars start to clip
.postgain(.55)
