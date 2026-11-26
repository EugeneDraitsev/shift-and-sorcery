// SHIFT & SORCERY - VIII - THE CRUMBLING MINES - "what the ogre hears"
// dungeon synth from the bottom of a shaft: C phrygian, 88 bpm
// who plays: the ogre's steps (a huge drum, twice a bar), a tuba holding the floor with a sub under it,
//            a bass recorder with a hollow tune, a low choir, the music box from the menu, pickaxes in the distance,
//            pebbles falling, water dripping, the mountain rumbling, wind, tape hiss, a far-away typewriter
// form (24 bars, 65 s, then it loops):
//   4 bars of the empty shaft: steps far away, drips, pebbles, the draught
//   -> a gong, and 8 bars with the steps close, the tuba and the pickaxes -> 8 bars with the recorder and the choir
//   -> 4 more bars of the tune, then back to the empty shaft
// ctrl+enter = play / apply changes, ctrl+. = stop
// to mute a layer, put // in front of its name in stack(...) at the very bottom
setcpm(88/4)

// harmony, as steps of the C phrygian scale (0 = c, 1 = d flat, -1 = b flat below):
// empty: Cm x4 | then twice: Cm Cm Cm Cm Db Db Bbm Bbm | then Cm x4
const roots = arrange([4, "0"], [16, "<0!4 1!2 -1!2>"], [4, "0"])
// the recorder's tune: it barely moves, like something that has been down here too long
const tune = "<[0@4] [2@2 1@2] [0@3 -1] [0@4] [1@2 3@2] [5@3 4] [3@2 1@2] [-1@2 1@2]>"

// --- the ogre. Its steps are far away for four bars, then close. The heartbeat ducks everything on orbit 2 (tuba, sub, choir)
const steps = s("bassdrum1 ~ ~ bassdrum1 ~ ~ ~ ~").lpf("<400!4 6000!20>").room(.7).roomsize(8).orbit(3).gain(5)
const heart = s("bd ~ ~ bd ~ ~ ~ ~").bank("RolandTR808")
  .lpf(300).gain(1).duck(2).duckattack(.3).duckdepth(.7).mask("<0!4 1!20>")
const gong = s("<~!4 gong ~!19>").room(.6).gain(3.5)
const timp = note("<~!4 c2 ~!7 c2 ~!7 c2 ~!3>").s("gm_timpani").gain(1.2)

// --- the mine: pickaxes, pebbles, drips, the mountain
const picks = s("~ ~ anvil ~ ~ ~ ~ anvil").n("<6 8 7 4>").degradeBy(.5).room(.6).delay(.6).orbit(3).gain(.33).mask("<0!4 1!20>")
const pebbles = s("shaker_large*8").n(irand(6)).degradeBy(.7).pan(rand).room(.4).gain(1.3)
const drips = n(irand(5).segment(4)).scale("C6:phrygian").s("glockenspiel").degradeBy(.7).room(.7).delay(.6).orbit(3).gain(10)
const rumble = s("brown").lpf(120).gain(2.4)

// --- the low end
const drone = n("0".add(roots)).scale("C2:phrygian").s("gm_tuba").attack(.15).release(.5).gain(.68).orbit(2).mask("<0!4 1!20>")
const sub = n("0".add(roots)).scale("C2:phrygian").s("sine").gain(.66).orbit(2).mask("<0!4 1!20>")

// --- voices. After .scale(), .n(2) picks which recording of the instrument plays: try other numbers
const recorder = n(arrange([12, "~"], [8, tune], [4, tune])).scale("C4:phrygian")
  .s("recorder_bass_sus").clip(1).release(.3).room(.7).gain(2)
const choir = n("[0,2,4]".add(roots)).scale("C3:phrygian")
  .s("gm_choir_aahs").n(2).attack(.6).release(1).room(.6).gain(.41).orbit(2).mask("<0!12 1!12>")
const box = n("<~ ~ ~ ~ [0 ~ 4 ~ ~ ~ 5 ~] [4 ~ ~ ~ ~ ~ ~ ~] ~ ~>").scale("C5:phrygian")
  .s("gm_music_box").n(3).room(.8).roomsize(8).delay(.5).orbit(3).gain(1.5)

// --- air: the draught, tape hiss, and the typewriter far away (wood clicks, a triangle for its bell)
const wind = s("<wind:7 ~ wind:0 ~>").lpf(1200).room(.6).gain(.6)
const hiss = s("pink").hpf(2000).gain(.1)
const keys = s("woodblock*16").n(irand(10)).degradeBy(.88).hpf(1200).room(.7).delay(.5).orbit(3).gain(.96).pan(.3)
const bell = s("<~!7 [~@14 triangles:17 ~]>").room(.8).orbit(3).gain(3.1)

stack(
  steps, heart, gong, timp,
  picks, pebbles, drips, rumble,
  drone, sub,
  recorder, choir, box,
  wind, hiss, keys, bell
)
// master volume: the whole mix should peak just under the ceiling; raise it and the loud bars start to clip
.postgain(.89)
