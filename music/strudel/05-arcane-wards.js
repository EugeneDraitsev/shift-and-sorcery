// SHIFT & SORCERY - V - THE ARCANE WARDS - "lower case, UPPER CASE"
// dungeon synth, baroque and cold: C harmonic minor, 96 bpm
// who plays: a harpsichord turning one figure, two bars low and two bars an octave higher (lower case, UPPER CASE),
//            an organ pedal with a sub under it, a solo cello with the tune, a choir, a tolling bell,
//            a slow procession on frame drums, a reversed cymbal each time the wards swap, wind, tape hiss, a far-away typewriter
// form (24 bars, 60 s, then it loops):
//   4 bars of the empty hall: the harpsichord behind a wall, the wind
//   -> a bell, and 8 bars of the procession -> 8 bars with the cello and the choir
//   -> 4 bars with the tune an octave up, then back to the empty hall
// ctrl+enter = play / apply changes, ctrl+. = stop
// to mute a layer, put // in front of its name in stack(...) at the very bottom
setcpm(96/4)

// harmony, as steps of the C harmonic minor scale (0 = c, -2 = a flat below, -4 = f below, -3 = g below):
// empty: Cm x4 | then twice: Cm Cm Ab Ab Fm Fm G G | then Cm x4
const roots = arrange([4, "0"], [16, "<0!2 -2!2 -4!2 -3!2>"], [4, "0"])
// the harpsichord's figure, eighth notes up and down the chord
const figure = "0 2 4 7 4 2 4 2"
// the cello's tune. Bar 7 leans on b natural, the one bright note in the scale
const tune = "<[4@3 2] [1@2 0@2] [2@2 5@2] [4@4] [3@3 5] [7@2 5@2] [6@2 4@2] [8@2 6@2]>"

// --- drums: a heartbeat, a big drum on beat 3, a procession on frame drums.
// The heartbeat ducks everything on orbit 2 (organ pedal, sub, choir)
const heart = s("bd ~ ~ ~ ~ ~ bd ~").bank("RolandTR808")
  .lpf(300).gain(1).duck(2).duckattack(.25).duckdepth(.7).mask("<0!4 1!20>")
const doom = s("~ ~ bassdrum1 ~").room(.7).roomsize(8).orbit(3).gain(5).mask("<0!4 1!20>")
const frame = s("framedrum ~ ~ framedrum ~ framedrum ~ ~").n(5).room(.4).gain(6).mask("<0!4 1!20>")
const swap = s("<~ ~ ~ [~ ~ gm_reverse_cymbal ~]>").n(3).room(.5).gain(13).mask("<0!4 1!20>")
const toll = note("<~!4 c3 ~!3 c3 ~!3 c3 ~!3 c3 ~!3 c3 ~!3>").s("tubularbells").room(.8).orbit(3).gain(2.4)
const timp = note("<~!4 c2 ~!7 c2 ~!7 c2 ~!3>").s("gm_timpani").gain(1.2)

// --- the low end
const pedal = n("[0,4]".add(roots)).scale("C2:harmonic:minor").s("gm_church_organ").n(3).lpf(800).gain(.5).orbit(2).mask("<0!4 1!20>")
const sub = n("0".add(roots)).scale("C2:harmonic:minor").s("sine").gain(.66).orbit(2).mask("<0!4 1!20>")

// --- keys, strings and voices. After .scale(), .n(1) picks which recording of the instrument plays: try other numbers
const toccata = n(figure.add(roots).add("<0!2 7!2>")).scale("C3:harmonic:minor")
  .s("gm_harpsichord").n(1).lpf("<900!4 8000!20>").room(.4).gain(.8)
const lead = arrange([12, "~"], [8, tune], [4, tune.add(7)])
const solo = n(lead).scale("C3:harmonic:minor").s("gm_cello").n(1).attack(.05).release(.4).room(.5).gain(.76)
const choir = n("[0,2,4]".add(roots)).scale("C3:harmonic:minor")
  .s("gm_choir_aahs").n(2).attack(.4).release(.8).room(.6).gain(.4).orbit(2).mask("<0!12 1!12>")

// --- air: wind, tape hiss, and the typewriter far away (wood clicks, a triangle for its bell)
const wind = s("<wind:8 ~ wind:2 ~>").lpf(1800).room(.5).gain(.82)
const hiss = s("pink").hpf(2000).gain(.1)
const keys = s("woodblock*16").n(irand(10)).degradeBy(.8).hpf(1200).room(.6).delay(.4).orbit(3).gain(1).pan(.3)
const bell = s("<~!7 [~@14 triangles:17 ~]>").room(.8).orbit(3).gain(2)

stack(
  heart, doom, frame, swap, toll, timp,
  pedal, sub,
  toccata, solo, choir,
  wind, hiss, keys, bell
)
// master volume: the whole mix should peak just under the ceiling; raise it and the loud bars start to clip
.postgain(1)
