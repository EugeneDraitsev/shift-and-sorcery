// SHIFT & SORCERY - main menu - "the grimoire"
// dungeon synth: dark, slow, murky. D phrygian, 72 bpm
// who plays: a music box alone in a huge room (the hook), an ocarina that answers it, a low choir,
//            an organ drone with a sub under it, a harp, a glass harmonica, a heartbeat and slow ritual drums,
//            wind, tape hiss, and a typewriter somewhere far away (wood clicks, a triangle for its bell)
// form (24 bars, 80 s, then it loops):
//   8 bars: the music box, the drone and the wind (frame drums creep in at bar 5)
//   -> a gong, and the heartbeat, the choir and the ocarina come in -> 8 more bars with the harp and the glass on top
// ctrl+enter = play / apply changes, ctrl+. = stop
// to mute a layer, put // in front of its name in stack(...) at the very bottom
setcpm(72/4)

// chords, as steps of the D phrygian scale (0 = d, 1 = e flat, -2 = b flat below, -4 = g below):
// Dm Dm | Eb Eb, hanging over a d in the bass | Bb Bb | Gm | Eb -> and the e flat falls back to d
const chords = "<0!2 1!2 -2!2 -4 1>"
const roots = "<0!4 -2!2 -4 1>"
// the hook: d -> a, the small step up, then the note above it and back. The long silences are part of it
const hook = "<[0 ~ 4 ~ ~ ~ 5 ~] [4 ~ ~ ~ ~ ~ ~ ~] [1 ~ 4 ~ ~ ~ 5 ~] [3 ~ ~ ~ 2 ~ ~ ~] [2 ~ 5 ~ ~ ~ 7 ~] [6 ~ ~ ~ 5 ~ ~ ~] [3 ~ 5 ~ ~ ~ 4 ~] [1 ~ ~ ~ ~ ~ ~ ~]>"
// the ocarina answers in the bars where the music box is silent
const answer = "<~ [~ 4@2 3] ~ [~ 2@2 1] ~ [~ 5@2 4] ~ [~ 1@3]>"

// --- drums: no kit, only a heartbeat and ritual hits. The heartbeat ducks everything on orbit 2 (drone, sub, choir)
const heart = s("bd ~ ~ ~ ~ ~ ~ bd ~ ~ ~ ~ ~ ~ ~ ~").bank("RolandTR808")
  .lpf(300).gain(1.2).duck(2).duckattack(.3).duckdepth(.7).mask("<0!8 1!16>")
const doom = s("~ ~ bassdrum1 ~").room(.7).roomsize(8).orbit(3).gain(5).mask("<0!8 1!16>")
const ritual = s("framedrum(3,8)").n(5).room(.4).gain(6).mask("<0!4 1!20>")
const gong = s("<~!8 gong ~!15>").room(.6).gain(3.5)
const riser = s("<~!7 white ~!15 white>").attack(2).lpf(200).lpenv(4).lpa(3).gain(.4)

// --- the low end
const drone = n("[0,4]".add(roots)).scale("D2:phrygian").s("gm_church_organ").lpf(700).gain(.5).orbit(2)
const sub = n("0".add(roots)).scale("D2:phrygian").s("sine").gain(.7).orbit(2).mask("<0!4 1!20>")

// --- the voices. After .scale(), .n(3) picks which recording of the instrument plays: try other numbers
const box = n(hook).scale("D5:phrygian")
  .s("gm_music_box").n(3).room(.8).roomsize(8).delay(.5).orbit(3).gain(1.3)
const ocarina = n(answer).scale("D4:phrygian")
  .s("ocarina").clip(1).release(.3).room(.7).orbit(3).gain(.35).mask("<0!8 1!16>")
const choir = n("[0,2,4]".add(chords)).scale("D3:phrygian")
  .s("gm_choir_aahs").n(2).attack(.6).release(1).room(.6).gain(.4).orbit(2).mask("<0!8 1!16>")
const harp = n("0 4 7 9 ~ ~ ~ ~".add(chords)).scale("D3:phrygian")
  .s("folkharp").room(.6).delay(.4).gain(.9).mask("<0!16 1!8>")
const glass = n("4".add(chords)).scale("D4:phrygian")
  .s("wineglass").clip(1).attack(.5).release(.8).room(.7).gain(3.5).mask("<0!16 1!8>")

// --- air: wind, tape hiss and dust, and the typewriter far away
const wind = s("<wind ~>").n("<0 0 3 3 5 5 7 7>").lpf(1800).room(.5).gain(.6)
const hiss = s("pink").hpf(2000).gain(.1)
const dust = s("crackle").density(.15).gain(1.2)
const keys = s("woodblock*16").n(irand(10)).degradeBy(.85).hpf(1200).room(.7).delay(.5).orbit(3).gain(1).pan(sine.range(.2, .8).slow(4))
const bell = s("<~!7 [~@14 triangles:17 ~]>").room(.8).orbit(3).gain(2.5)

stack(
  heart, doom, ritual, gong, riser,
  drone, sub,
  box, ocarina, choir, harp, glass,
  wind, hiss, dust, keys, bell
)
// master volume: the whole mix should peak just under the ceiling; raise it and the loud bars start to clip
.postgain(.83)
