// SHIFT & SORCERY - IX - THE HAUNTED SCRIPTORIUM - "ink and whispers"
// dungeon synth, almost nothing: F phrygian, 66 bpm
// who plays: the music box from the menu, playing the menu's hook to an empty room, a bowed psaltery with a tune
//            that takes eight bars to say seven notes, a bowed vibraphone, whispering voices, an organ far below,
//            a slow pulse, a quill scratching, dust on the tape, wind, and the typewriter, closer than ever
// form (24 bars, 87 s, then it loops):
//   4 bars: the music box, the quill, the dust -> 8 bars with the pulse, the organ and the whispers
//   -> 8 bars with the psaltery and the vibraphone -> 4 more bars of the tune, then the room is empty again
// ctrl+enter = play / apply changes, ctrl+. = stop
// to mute a layer, put // in front of its name in stack(...) at the very bottom
setcpm(66/4)

// harmony, as steps of the F phrygian scale (0 = f, 1 = g flat, -2 = d flat below):
// empty: Fm x4 | then twice: Fm Fm Db Db Gb Gb Fm Fm | then Fm x4
const roots = arrange([4, "0"], [16, "<0!2 -2!2 1!2 0!2>"], [4, "0"])
// the menu's hook, four bars of it and four bars of silence
const hook = "<[0 ~ 4 ~ ~ ~ 5 ~] [4 ~ ~ ~ ~ ~ ~ ~] [1 ~ 4 ~ ~ ~ 5 ~] [3 ~ ~ ~ 2 ~ ~ ~] ~ ~ ~ ~>"
// the psaltery's tune: seven notes in eight bars
const tune = "<[4@4] [5@2 4@2] [2@4] [3@2 2@2] [1@4] [3@2 1@2] [0@4] ~>"

// --- no drums: a pulse, and a far drum every other bar. The pulse ducks everything on orbit 2 (organ, sub, whispers)
const pulse = s("bd ~ ~ bd ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~").bank("RolandTR808")
  .lpf(250).gain(.6).duck(2).duckattack(.4).duckdepth(.6).mask("<0!4 1!20>")
const doom = s("<~ [~ ~ bassdrum1 ~]>").room(.8).roomsize(10).orbit(3).gain(5.1).mask("<0!4 1!20>")
const toll = note("<~!4 f3 ~!7 f3 ~!7 f3 ~!3>").s("tubularbells").room(.8).orbit(3).gain(6.5)

// --- the low end
const drone = n("[0,4]".add(roots)).scale("F2:phrygian").s("gm_church_organ").n(3).lpf(500).gain(.5).orbit(2).mask("<0!4 1!20>")
const sub = n("0".add(roots)).scale("F2:phrygian").s("sine").gain(.66).orbit(2).mask("<0!4 1!20>")

// --- ghosts. After .scale(), .n(3) picks which recording of the instrument plays: try other numbers
const box = n(hook).scale("F5:phrygian").s("gm_music_box").n(3).room(.8).roomsize(8).delay(.5).orbit(3).gain(1)
const whispers = n("[0,2,4]".add(roots)).scale("F3:phrygian")
  .s("gm_voice_oohs").n(2).attack(.8).release(1.2).room(.7).gain(.54).orbit(2).mask("<0!4 1!20>")
const ghost = n(arrange([12, "~"], [8, tune], [4, tune])).scale("F4:phrygian")
  .s("psaltery_bow").clip(1).attack(.2).release(.8).room(.8).roomsize(8).orbit(3).gain(4.7)
const bowed = n("<4 ~ 5 ~ 3 ~ 4 ~>").scale("F4:phrygian")
  .s("vibraphone_bowed").attack(.3).release(1).room(.8).roomsize(8).orbit(3).gain(4.7).mask("<0!12 1!12>")

// --- the room: a quill, dust on the tape, wind, and the typewriter (wood clicks, a triangle for its bell)
const quill = s("guiro(3,8)").n(irand(5)).degradeBy(.4).hpf(2000).pan(.3).room(.5).gain(4.4)
const dust = s("crackle").density(.2).gain(1.5)
const wind = s("<wind:5 ~ ~ ~>").lpf(1500).room(.6).gain(1.1)
const hiss = s("pink").hpf(2000).gain(.1)
const keys = s("woodblock*16").n(irand(10)).degradeBy(.7).hpf(1200).room(.6).delay(.4).orbit(3).gain(1.4).pan(.7)
const bell = s("<~!3 [~@14 triangles:17 ~]>").room(.8).orbit(3).gain(3.4)

stack(
  pulse, doom, toll,
  drone, sub,
  box, whispers, ghost, bowed,
  quill, dust, wind, hiss, keys, bell
)
// master volume: the whole mix should peak just under the ceiling; raise it and the loud bars start to clip
.postgain(.8)
