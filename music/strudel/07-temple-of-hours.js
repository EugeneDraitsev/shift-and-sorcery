// SHIFT & SORCERY - VII - THE TEMPLE OF HOURS - "the clock that waits"
// dungeon synth for a temple: E hirajoshi (five notes: e f# g b c), 80 bpm
// who plays: a clock (two claves, tick and tock), a koto with the tune, a shakuhachi that answers it,
//            bells striking the hour, a bowed bass in open fifths with a sub under it, a choir, a heartbeat,
//            a taiko and a gong, wind, tape hiss, a far-away typewriter
// form (24 bars, 72 s, then it loops):
//   4 bars of nothing but the clock, the bells and the wind -> a gong, and 8 bars with the koto
//   -> 8 bars where the shakuhachi answers and the choir comes in -> 4 bars with the tune an octave up, then only the clock
// ctrl+enter = play / apply changes, ctrl+. = stop
// to mute a layer, put // in front of its name in stack(...) at the very bottom
setcpm(80/4)

// the scale has five notes, so the steps are: 0 = e, 1 = f#, 2 = g, 3 = b, 4 = c, 5 = e again; -1 = c below, -2 = b below
// harmony: E x4 | then twice: E E E E C C B B | then E x4
const roots = arrange([4, "0"], [16, "<0!4 -1!2 -2!2>"], [4, "0"])
// the koto's tune: every phrase ends in silence, where time waits
const tune = "<[0 ~ 3 ~ 4 3 ~ ~] [2 ~ 1 ~ 0 ~ ~ ~] [3 ~ 5 ~ 6 5 ~ ~] [4 ~ 3 ~ ~ ~ ~ ~] [4 ~ 5 ~ 7 ~ 5 ~] [6 ~ 5 ~ 4 ~ ~ ~] [3 ~ 6 ~ 5 ~ 3 ~] [1 ~ ~ ~ 3 ~ ~ ~]>"
// the shakuhachi answers in the bars where the koto falls silent
const answer = "<~ [~ 3@3] ~ [~ 5@2 4] ~ [~ 4@3] ~ [~ 3@2 1]>"

// --- the clock and the drums. The heartbeat ducks everything on orbit 2 (bass, sub, choir)
const clock = s("clave*4").n("[0 3]*2").room(.4).gain(11)
const heart = s("bd ~ ~ ~").bank("RolandTR808").lpf(300).gain(1).duck(2).duckattack(.3).duckdepth(.7).mask("<0!4 1!20>")
const doom = s("~ ~ bassdrum1 ~").room(.7).roomsize(8).orbit(3).gain(5).mask("<0!4 1!20>")
const taiko = note("c3 ~ ~ ~ ~ c3 ~ ~").s("gm_taiko_drum").n(1).room(.4).gain(.59).mask("<0!12 1!12>")
const gong = s("<~!4 gong ~!7 gong:2 ~!7 gong:4 ~!3>").room(.6).gain(3.5)
// the hour strikes: e . b . at the start of every four bars, b . e . in the middle
const chime = n("<[0 ~ 3 ~] ~ [3 ~ 0 ~] ~>").scale("E3:hirajoshi").s("tubularbells").room(.8).orbit(3).gain(4.2)

// --- the low end: open fifths
const drone = n("[0,3]".add(roots)).scale("E2:hirajoshi").s("gm_contrabass").n(2).attack(.3).release(.6).gain(.34).orbit(2).mask("<0!4 1!20>")
const sub = n("0".add(roots)).scale("E2:hirajoshi").s("sine").gain(.66).orbit(2).mask("<0!4 1!20>")

// --- strings, breath and voices. After .scale(), .n(1) picks which recording of the instrument plays: try other numbers
const koto = n(arrange([4, "~"], [16, tune], [4, tune.add(5)])).scale("E4:hirajoshi")
  .s("gm_koto").room(.5).delay(.3).gain(2.6)
const breath = n(arrange([12, "~"], [8, answer], [4, "~"])).scale("E4:hirajoshi")
  .s("gm_shakuhachi").n(1).attack(.1).release(.5).room(.7).roomsize(8).orbit(3).gain(.73)
const choir = n("[0,3]".add(roots)).scale("E3:hirajoshi")
  .s("gm_choir_aahs").n(2).attack(.6).release(1).room(.6).gain(.47).orbit(2).mask("<0!12 1!12>")

// --- air: wind, tape hiss, and the typewriter far away (wood clicks, a triangle for its bell)
const wind = s("<wind:4 ~ wind:9 ~>").lpf(1800).room(.5).gain(.64)
const hiss = s("pink").hpf(2000).gain(.1)
const keys = s("woodblock*16").n(irand(10)).degradeBy(.88).hpf(1200).room(.7).delay(.5).orbit(3).gain(1.2).pan(.7)
const bell = s("<~!7 [~@14 triangles:17 ~]>").room(.8).orbit(3).gain(2)

stack(
  clock, heart, doom, taiko, gong, chime,
  drone, sub,
  koto, breath, choir,
  wind, hiss, keys, bell
)
// master volume: the whole mix should peak just under the ceiling; raise it and the loud bars start to clip
.postgain(.54)
