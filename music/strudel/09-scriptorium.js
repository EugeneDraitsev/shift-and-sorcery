// SHIFT & SORCERY - IX - THE HAUNTED SCRIPTORIUM - "ink and whispers"
// chiptune, haunted: F harmonic minor (f g a-flat b-flat c d-flat e), 104 bpm
// who plays: a typewriter (clicks of noise, and a bell at the end of every other line), a music box (a triangle wave)
//            with the menu's hook, a lead that slides up into each note and trembles like a ghost, its echo,
//            a plucked bass, chords that buzz, and a kit made of noise
// form (28 bars, 65 s, then it loops):
//   4 bars the music box alone with the hook, then the typewriter -> 8 bars the theme, slow, over the typing
//   -> 8 bars the second theme: a full beat, a running bass, the tune twice as busy
//   -> 8 bars the theme again, with the music box and the echo
// ctrl+enter = play / apply changes, ctrl+. = stop
// to mute a layer, put // in front of its name in stack(...) at the very bottom
setcpm(104/4)

// harmony, as steps of the scale (0 = f, 1 = g, 3 = b-flat, 4 = c, -2 = d-flat below, -3 = c below). One chord per bar
// theme: Fm Fm Db C | Fm Fm Bbm C     second theme: Bbm Bbm Fm Fm | Gdim Gdim C C     opening: Fm Fm Db C
const theme = "<0 0 -2 -3 0 0 3 4>"
const second = "<3 3 0 0 1 1 4 4>"
const roots = arrange([4, "<0 0 -2 -3>"], [8, theme], [8, second], [8, theme])

// --- the tunes, in sixteenths. 0 = f, 4 = c, 7 = the f above; @6 holds a note for six sixteenths, ~ is a rest
const themeTune = "<[4@6 5@2 4@4 2@4] [0@8 ~@4 2@2 4@2] [5@6 7@2 9@4 7@4] [6@6 8@2 6@4 4@4] [7@6 9@2 7@4 4@4] [11@8 ~@4 9@2 7@2] [10@6 12@2 10@4 7@4] [8@4 6@4 4@4 6@2 8@2]>"
const secondTune = "<[10 ~ 10 12 10@2 7@2 5@2 7@2 10@4] [12@3 10@3 7@2 10@2 7@2 5@4] [9 ~ 9 11 9@2 7@2 4@2 7@2 9@4] [11@3 9@3 7@2 9@2 7@2 4@4] [8 ~ 8 10 8@2 5@2 3@2 5@2 8@4] [10@3 8@3 5@2 8@3 10@3 12@2] [11@3 8@3 6@2 8@3 11@3 13@2] [13@4 11@4 8 6 4 6 8 11 8 6]>"

// --- the typewriter: two lines of typing, over and over, and a bell before the carriage returns
const typing = "<[x x ~ x x x ~ x ~ x x ~ x x x ~] [x ~ x x ~ x x x x ~ x x ~ ~ ~ ~]>"
const keys = s("white").struct(arrange([2, "~"], [10, typing], [8, "~"], [8, typing])).velocity("[1 .6 .8 .5]*4").decay(.02).sustain(0).hpf(2500).lpf(7000).pan(.6).gain(.73)
const ding = note(arrange([2, "~"], [10, "<~ [~@12 c7@4]>"], [8, "~"], [8, "<~ [~@12 c7@4]>"]))
  .s("triangle").decay(.5).sustain(0).pan(.6).gain(.97)

// --- drums. The kick is a triangle wave falling two and a half octaves, everything else is noise.
// Under the theme the snare is only a tap on the rim; in the second theme it is a real one
const kick = s("triangle").struct(arrange([4, "~"], [8, "x ~!7 x ~!7"], [8, "x ~ ~ x ~ ~ x ~ ~ ~ x ~!5"], [8, "x ~!5 x ~!3 x ~!5"]))
  .note("f1").penv(30).pdecay(.07).decay(.18).sustain(0).gain(1.7)
const backbeat = "~!4 x ~!7 x ~!3"
const snare = s("white").struct(arrange([4, "~"], [7, backbeat], [1, "~!4 x ~!3 x ~ x ~ x x x x"], [7, backbeat], [1, "~!4 x ~!7 x ~ x ~"], [7, backbeat], [1, "~!4 x ~!3 x ~ ~ x ~ ~ ~ ~"]))
  .decay("<.05!12 .14!16>").sustain(0).hpf("<2000!12 900!16>").gain(1.1)
const hat = s("white").struct(arrange([12, "~"], [8, "x*16"], [8, "x*8"])).velocity("[1 .4 .7 .4]*4").decay(.03).sustain(0).hpf(9000).gain(.45)
const crash = s("white").struct("<~!12 x ~!7 x ~!7>").decay(1.1).sustain(0).hpf(6000).gain(.45)
const toms = note("<~!11 [~@8 f3 f3 c3 c3 g#2 g#2 f2 f2] ~!15 [~@12 f3 c3 g#2 f2]>")
  .s("triangle").penv(14).pdecay(.09).decay(.17).sustain(0).gain(1.2)
// whispers: noise that breathes in
const riser = s("<~!3 white ~!7 white ~!16>").attack(2).hpf(400).hpenv(4).hpa(2.1).gain(.97)

// --- the bass: plucked; in the second theme it runs in sixteenths
const pluck = "0@2 ~ 0 ~ 0 4@2 0@2 ~ 0 ~ 7 4@2"
const bass = n(arrange([2, "~"], [2, "0@16"], [8, pluck], [8, "0 0 7 0 0 0 7 0 0 0 7 0 0 7 4 7"], [7, pluck], [1, "0@2 ~ 0 ~ 0 4@2 0 2 4 6 7 6 4 2"]).add(roots)).scale("F2:harmonic:minor")
  .s("pulse").pw(.3).lpf(480).lpenv(3).lpd(.12).lpq(5).decay(.14).sustain(.5).release(.03).gain(1.2)

// --- the music box: the menu's hook (f up to c) while nothing else plays, then the same shape on each chord at the end
const box = n(arrange([4, "<[0 4 5 4] [2 4 5 7] [5 7 9 7] [4@4 6@4 8@6 ~@2]>"], [16, "~"],
  [8, "<[0 4 5 4] [0 4 5 4] [-2 2 3 2] [-3 -1 1 -1] [0 4 5 4] [0 4 5 4] [3 7 8 7] [4 6 8 6]>"])).scale("F5:harmonic:minor")
  .s("triangle").decay(.3).sustain(.4).release(.2).delay(.5).delaytime(.433).delayfeedback(.45).gain(.68)

// --- chords, in the second theme: arp runs through each chord, stabs play its three notes in turn, so fast it buzzes
const arp = n(arrange([12, "~"], [8, "[0 2 4 7 4 2 0 2]*2"], [8, "~"]).add(roots)).scale("F4:harmonic:minor")
  .s("pulse").pw(.125).decay(.08).sustain(.25).delay(.4).delaytime(.433).delayfeedback(.4).pan(.3).gain(.51)
const stabs = n(arrange([12, "~"], [8, "[[0,2,4]@3 ~]*4"], [8, "~"]).add(roots)).arp("[0 1 2]*32").scale("F4:harmonic:minor")
  .s("square").pan(.7).gain(.42)

// --- the lead: a full pulse wave that slides up two semitones into each note and trembles;
// its echo is a second, quieter channel three sixteenths late
const tunes = arrange([4, "~"], [8, themeTune], [8, secondTune], [8, themeTune])
const lead = n(tunes).scale("F4:harmonic:minor")
  .s("pulse").pw("<.5!12 .25!8 .5!8>").penv(2).pattack(.07).attack(.02).decay(.1).sustain(.8).release(.08).vib(5).vibmod(.3).gain(1)
const echo = n(tunes.late(3/16)).scale("F4:harmonic:minor")
  .s("pulse").pw(.125).attack(.02).decay(.1).sustain(.6).release(.08).pan(.7).gain(.53)

stack(
  keys, ding,
  kick, snare, hat, crash, toms, riser,
  bass,
  box, arp, stabs,
  lead, echo
)
// master volume: the whole mix should peak just under the ceiling; raise it and the loud bars start to clip
.postgain(.63)
