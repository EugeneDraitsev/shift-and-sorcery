// SHIFT & SORCERY - V - THE ARCANE WARDS - "lower case, UPPER CASE"
// chiptune, baroque: C harmonic minor (c d e-flat f g a-flat b), 126 bpm
// who plays: a pulse wave turning one figure, two bars low and two bars an octave higher (lower case, UPPER CASE),
//            a lead with trills that is thin in the low bars and full in the high ones, its echo on a second channel,
//            a triangle bass walking in eighths, chords that buzz, and a kit made of noise
// form (32 bars, 61 s, then it loops):
//   4 bars the figure alone, low then high -> 8 bars the theme
//   -> 8 bars a sequence: the same two bars of tune stepping down through seven chords, the figure switching case every bar
//   -> 4 bars a break: the figure in lower case, the menu's hook, a roll -> 8 bars the theme again
// ctrl+enter = play / apply changes, ctrl+. = stop
// to mute a layer, put // in front of its name in stack(...) at the very bottom
setcpm(126/4)

// harmony, as steps of the scale (0 = c, 1 = d, 2 = e-flat, 3 = f, 4 = g, -1 = b below, -2 = a-flat below). One chord per bar
// opening: Cm Cm G G     theme: Cm Cm Fm Fm | G G Cm Cm     sequence: Cm Fm Bdim Eb+ | Ab Ddim G G     break: Cm Cm Ab G
const theme = "<0 0 3 3 4 4 0 0>"
const sequence = "<0 3 -1 2 -2 1 4 4>"
const roots = arrange([4, "<0 0 4 4>"], [8, theme], [8, sequence], [4, "<0 0 -2 4>"], [8, theme])
// lower case = 0, UPPER CASE = 7 (an octave up)
const twoAndTwo = "<0 0 7 7>"
const cases = arrange([4, twoAndTwo], [8, twoAndTwo], [8, "<0 7>"], [4, "0"], [8, twoAndTwo])

// --- the tunes, in sixteenths. 7 = c, 11 = g, 14 = the c above; @4 holds a note for four sixteenths, ~ is a rest,
// [11 12 11 12]@2 is a trill: four notes in the time of two sixteenths
const themeTune = "<[7@4 9@4 [11 12 11 12]@2 11@4 9 7] [8@2 7@2 8@2 9@2 11@4 7@4] [12@4 14@4 12@2 10@2 12 10 9 10] [10@6 12@2 [14 15 14 15]@2 14@4 ~@2] [11@4 13@4 11@2 8@2 11 8 6 8] [8@2 6@2 8@2 11@2 [13 14 13 14]@2 13@4 11 13] [14@4 11@4 9@2 11@2 9 7 6 7] [7@8 ~@2 4 6 7 8 9 11]>"
// the sequence: two bars written once over C minor, then moved to each chord in turn; the last bar runs down the G chord
const sequenceTune = "<[9 7 9 11 9@2 7@2 4 2 4 7 4@4] [7@2 9@2 11@2 9@2 7 4 7 9 11@4] [9 7 9 11 9@2 7@2 4 2 4 7 4@4] [7@2 9@2 11@2 9@2 7 4 7 9 11@4] [9 7 9 11 9@2 7@2 4 2 4 7 4@4] [7@2 9@2 11@2 9@2 7 4 7 9 11@4] [9 7 9 11 9@2 7@2 4 2 4 7 4@4] [7@4 4@4 2 4 7 4 2 0 2 4]>"
const tunes = arrange([4, "~"], [8, themeTune], [8, sequenceTune.add(sequence)], [4, "~"], [8, themeTune])

// --- drums. The kick is a triangle wave falling two and a half octaves, everything else is noise
const kickTheme = "x ~ ~ x ~ ~ ~ ~ x ~ ~ x ~ ~ ~ ~"
const kick = s("triangle").struct(arrange([2, "~"], [2, "x ~!7 x ~!7"], [8, kickTheme], [8, "x*4"], [2, "x ~!15"], [1, "x*4"], [1, "x*8"], [8, kickTheme]))
  .note("c2").penv(28).pdecay(.07).decay(.16).sustain(0).gain(1.7)
const backbeat = "~!4 x ~!7 x ~!3"
const snare = s("white").struct(arrange([3, "~"], [1, "~!8 x ~ x ~ x ~ x x"], [7, backbeat], [1, "~!4 x ~!5 x ~ x x x x"],
  [7, backbeat], [1, "~!4 x ~!7 x ~ ~ ~"], [4, "~"], [7, backbeat], [1, "~!4 x ~!5 x ~ x x x x"]))
  .decay(.13).sustain(0).hpf(1000).gain(1)
const hat = s("white").struct(arrange([2, "~"], [10, "x*8"], [8, "x*16"], [12, "x*8"])).velocity("[1 .4 .7 .4]*4").decay(.03).sustain(0).hpf(9000).gain(.45)
const crash = s("white").struct("<~!4 x ~!7 x ~!11 x ~!7>").decay(.9).sustain(0).hpf(6000).gain(.45)
const toms = note("<~!19 [~@8 c4 c4 g3 g3 d#3 d#3 c3 c3] ~!12>")
  .s("triangle").penv(14).pdecay(.09).decay(.15).sustain(0).gain(1.1)
const roll = s("white").struct("<~!22 x*8 x*16 ~!8>").velocity(saw.range(.2, 1).slow(2)).decay(.08).sustain(0).hpf(1000).gain(.92)
const riser = s("<~!3 white ~!19 white ~!8>").attack(1.6).hpf(300).hpenv(5).hpa(1.7).gain(.99)

// --- the bass: a triangle wave with sixteen steps of volume, walking up each chord and back in eighths
const walk = "0@2 2@2 4@2 2@2 0@2 4@2 7@2 4@2"
const stride = "0@2 4@2 7@2 4@2 0@2 4@2 7@2 9@2"
const bass = n(arrange([2, "~"], [2, "0@8 0@8"], [8, walk], [8, stride], [3, "0@8 4@8"], [1, "0@2 2@2 4@2 7@2 6@2 4@2 2@2 1@2"], [8, walk]).add(roots)).scale("C2:harmonic:minor")
  .s("triangle").crush(4).clip(.9).decay(.1).sustain(.8).release(.02).gain(.8)

// --- the figure: one bar of sixteenths on each chord, in lower case or in UPPER CASE
const figure = n(arrange([32, "[0 2 4 7 4 2 4 2]*2"]).add(roots).add(cases)).scale("C3:harmonic:minor")
  .s("pulse").pw(.25).decay(.09).sustain(.4).release(.03).pan(.35).gain(.72)
// in the sequence all three notes of each chord take turns, so fast it buzzes
const stabs = n(arrange([12, "~"], [8, "[0,2,4]@3 ~ [0,2,4]@3 ~ [0,2,4]@3 ~ [0,2,4]@2 ~ ~"], [12, "~"]).add(roots)).arp("[0 1 2]*32").scale("C4:harmonic:minor")
  .s("square").pan(.7).gain(.43)

// --- the menu's hook (c up to g) on a triangle wave, in the break
const box = n(arrange([20, "~"], [4, "<[0 4 5 4] [2 4 5 7] [5 7 9 7] [4@4 6@4 8@6 ~@2]>"], [8, "~"])).scale("C5:harmonic:minor")
  .s("triangle").decay(.3).sustain(.4).release(.2).delay(.5).delaytime(.357).delayfeedback(.4).gain(.66)

// --- the lead: a pulse wave, thin in lower case and full in UPPER CASE; its echo is a second channel three sixteenths late
const lead = n(tunes).scale("C4:harmonic:minor")
  .s("pulse").pw(arrange([4, ".25"], [8, "<.125 .125 .5 .5>"], [8, "<.125 .5>"], [4, ".25"], [8, "<.125 .125 .5 .5>"]))
  .attack(.004).decay(.1).sustain(.75).release(.05).vib(6).vibmod(.1).gain(1)
const echo = n(tunes.late(3/16)).scale("C4:harmonic:minor")
  .s("pulse").pw(.125).attack(.004).decay(.1).sustain(.6).release(.05).pan(.7).gain(.49)

stack(
  kick, snare, hat, crash, toms, roll, riser,
  bass,
  figure, stabs, box,
  lead, echo
)
// master volume: the whole mix should peak just under the ceiling; raise it and the loud bars start to clip
.postgain(.61)
