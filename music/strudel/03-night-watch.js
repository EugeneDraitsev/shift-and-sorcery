// SHIFT & SORCERY - III - THE NIGHT WATCH - "lanterns"
// dungeon synth, on tiptoe: G phrygian, 80 bpm
// who plays: plucked strings walking on tiptoe (g . . g . . a-flat .), a bowed bass, trembling strings,
//            an english horn with a lonely tune, a distant horn (the watch calling), the music box from the menu,
//            a heartbeat, a creaking lantern, crickets, wind, tape hiss, a far-away typewriter
// form (24 bars, 72 s, then it loops):
//   4 bars of dark: tiptoe, crickets, the lantern -> 8 bars with the heartbeat, the bass, the strings and the horn calls
//   -> 8 bars with the english horn and a choir -> 4 more bars of the tune, then back into the dark
// ctrl+enter = play / apply changes, ctrl+. = stop
// to mute a layer, put // in front of its name in stack(...) at the very bottom
setcpm(80/4)

// harmony, as steps of the G phrygian scale (0 = g, 1 = a flat, -1 = f below):
// dark: Gm x4 | then twice: Gm Gm Ab Ab Gm Gm Fm Ab | then Gm x4
const roots = arrange([4, "0"], [16, "<0!2 1!2 0!2 -1 1>"], [4, "0"])
const tiptoe = "0 ~ ~ 0 ~ ~ 1 ~"
// the english horn's tune: every phrase starts after a breath
const tune = "<[~ 4@2 3] [2@3 0] [1@2 3@2] [2@4] [~ 4@2 5] [4@3 2] [3@2 1@2] [1@4]>"
// the watch's horn: g up to d, the same step as the menu hook
const call = "<~ ~ ~ [0@2 4@2] ~ ~ ~ [0 4@3]>"

// --- drums: a heartbeat, a far drum every other bar. The heartbeat ducks everything on orbit 2 (bass, strings, choir)
const heart = s("bd ~ ~ ~ ~ ~ ~ bd ~ ~ ~ ~ ~ ~ ~ ~").bank("RolandTR808")
  .lpf(300).gain(1).duck(2).duckattack(.3).duckdepth(.7).mask("<0!4 1!20>")
const doom = s("<~ [~ ~ bassdrum1 ~]>").room(.7).roomsize(8).orbit(3).gain(5).mask("<0!4 1!20>")
const creak = s("<ratchet:3 ~>").lpf(2500).room(.5).gain(2.7)

// --- strings. After .scale(), .n(2) picks which recording of the instrument plays: try other numbers
const pizz = n(tiptoe.add(roots)).scale("G2:phrygian").s("gm_pizzicato_strings").n(2).room(.4).gain(1)
const drone = n("0".add(roots)).scale("G1:phrygian").s("gm_contrabass").n(2).attack(.3).release(.6).gain(.52).orbit(2).mask("<0!4 1!20>")
const strings = n("[0,2,4]".add(roots)).scale("G3:phrygian")
  .s("gm_tremolo_strings").n(2).attack(.6).release(1).room(.5).gain(.38).orbit(2).mask("<0!4 1!20>")
const choir = n("[0,4]".add(roots)).scale("G3:phrygian")
  .s("gm_choir_aahs").n(2).attack(.6).release(1).room(.6).gain(.63).orbit(2).mask("<0!12 1!12>")

// --- voices
const reed = n(arrange([12, "~"], [8, tune], [4, tune])).scale("G4:phrygian")
  .s("gm_english_horn").n(2).attack(.06).release(.4).room(.6).gain(.89)
const calls = n(call).scale("G3:phrygian").s("gm_french_horn").n(1).attack(.08).release(.6)
  .room(.8).roomsize(8).orbit(3).gain(1.1).mask("<0!4 1!20>")
const box = n("<~ ~ ~ ~ [0 ~ 4 ~ ~ ~ 5 ~] [4 ~ ~ ~ ~ ~ ~ ~] ~ ~>").scale("G5:phrygian")
  .s("gm_music_box").n(3).room(.8).roomsize(8).delay(.5).orbit(3).gain(1.5)

// --- the night: crickets, wind, tape hiss, and the typewriter far away (wood clicks, a triangle for its bell)
const crickets = s("<insect ~ insect:1 ~ insect:2 ~>").hpf(1500).room(.4).gain(.23)
const wind = s("<wind:2 ~ wind:4 ~>").lpf(1800).room(.5).gain(.71)
const hiss = s("pink").hpf(2000).gain(.1)
const keys = s("woodblock*16").n(irand(10)).degradeBy(.85).hpf(1200).room(.7).delay(.5).orbit(3).gain(.94).pan(.3)
const bell = s("<~!7 [~@14 triangles:17 ~]>").room(.8).orbit(3).gain(2)

stack(
  heart, doom, creak,
  pizz, drone, strings, choir,
  reed, calls, box,
  crickets, wind, hiss, keys, bell
)
// master volume: the whole mix should peak just under the ceiling; raise it and the loud bars start to clip
.postgain(.89)
