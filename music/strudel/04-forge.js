// SHIFT & SORCERY - IV - THE DWARVEN FORGE - "hammer and bellows"
// dungeon synth, heavy: E phrygian, 100 bpm
// who plays: hammers on an anvil (3 + 3 + 2), a tuba walking with the kick, trombones chanting on the hammer blows,
//            a french horn with the dwarves' hymn, a choir, bellows breathing once a bar, the rumble of lava,
//            war drums, clanking iron, tape hiss, a far-away typewriter
// form (24 bars, 58 s, then it loops):
//   4 bars of the empty forge: one anvil, the bellows, the lava, a heartbeat, a drum roll
//   -> a gong, and 8 bars of the hammer march -> 8 bars with the horn, the trombones and the choir
//   -> 4 bars with the hymn an octave up, then back to the empty forge
// ctrl+enter = play / apply changes, ctrl+. = stop
// to mute a layer, put // in front of its name in stack(...) at the very bottom
setcpm(100/4)

// harmony, as steps of the E phrygian scale (0 = e, 1 = f, -1 = d below, -2 = c below):
// empty: Em x4 | then twice: Em Em Em Em C C Dm F | then Em x4
const roots = arrange([4, "0"], [16, "<0!4 -2!2 -1 1>"], [4, "0"])
// the tuba's riff: e . . e . . e f
const riff = "0 ~ ~ 0 ~ ~ 0 1"
// the horn's hymn. It opens with e up to b, the same step as the menu hook
const tune = "<[0@2 4@2] [5@3 4] [3@2 2@2] [1@2 0@2] [2@2 5@2] [4@3 3] [3@2 5@2] [4@2 1@2]>"

// --- war drums. Two bars of nothing, two bars of heartbeat, then the march: kick on 1, the "and" of 2, and 4;
// a big drum on beat 3. The kick ducks everything on orbit 2 (tuba, sub, trombones, choir)
const kick = s(arrange([2, "~"], [2, "[bd ~ ~ bd] ~ ~ ~"], [20, "bd ~ ~ bd ~ ~ bd ~"])).bank("RolandTR909")
  .gain(.59).duck(2).duckattack(.16).duckdepth(.8)
const doom = s("~ ~ bassdrum1 ~").room(.6).roomsize(6).orbit(3).gain(5).mask("<0!4 1!20>")
const anvil = s("anvil ~ ~ anvil ~ ~ anvil ~").n("0 0 0 3 3 3 5 5").lpf("<1500!4 9000!20>").room(.5).gain(3.4)
const clank = s("~ ~ brakedrum ~ ~ ~ ~ brakedrum").n("<2 7 11 5>").degradeBy(.4).room(.5).gain(.44).mask("<0!4 1!20>")
const fills = s("<~!3 lt*16 ~!7 [~ ~ ~ lt*4] ~!7 [~ ~ ~ lt*4] ~!3 [~ ~ ~ lt*4]>")
  .bank("RolandTR909").velocity(saw.range(.3, 1)).gain(.51)
const gong = s("<~!4 gong ~!19>").room(.6).gain(3.5)
const timp = note("<~!4 e2 ~!7 e2 ~!7 e2 ~!3>").s("gm_timpani").gain(1.2)

// --- the forge itself: bellows breathing in once a bar, lava under the floor
const bellows = s("white").attack(1.2).release(.3).lpf(500).gain(1)
const rumble = s("brown").lpf(150).gain(2.2)

// --- brass. After .scale(), .n(1) picks which recording of the instrument plays: try other numbers
const tuba = n(riff.add(roots)).scale("E2:phrygian").s("gm_tuba").clip(.7).gain(1.2).orbit(2).mask("<0!4 1!20>")
const sub = n("0".add(roots)).scale("E2:phrygian").s("sine").gain(.66).orbit(2).mask("<0!4 1!20>")
const chant = n("[0,4] ~ ~ [0,4] ~ ~ [0,4] ~".add(roots)).scale("E3:phrygian")
  .s("gm_trombone").n(2).clip(.6).room(.4).gain(.66).orbit(2).mask("<0!12 1!12>")
const lead = arrange([12, "~"], [8, tune], [4, tune.add(7)])
const horn = n(lead).scale("E3:phrygian").s("gm_french_horn").n(1).attack(.05).release(.4).room(.6).gain(.94)
const choir = n("[0,2,4]".add(roots)).scale("E3:phrygian")
  .s("gm_choir_aahs").n(2).attack(.3).release(.6).room(.6).gain(.39).orbit(2).mask("<0!12 1!12>")

// --- tape hiss, and the typewriter far away (wood clicks, a triangle for its bell)
const hiss = s("pink").hpf(2000).gain(.1)
const keys = s("woodblock*16").n(irand(10)).degradeBy(.8).hpf(1200).room(.6).delay(.4).orbit(3).gain(1.3).pan(.7)
const bell = s("<~!7 [~@14 triangles:17 ~]>").room(.8).orbit(3).gain(2)

stack(
  kick, doom, anvil, clank, fills, gong, timp,
  bellows, rumble,
  tuba, sub, chant, horn, choir,
  hiss, keys, bell
)
// master volume: the whole mix should peak just under the ceiling; raise it and the loud bars start to clip
.postgain(.47)
