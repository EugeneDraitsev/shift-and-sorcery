// SHIFT & SORCERY - X - THE CAPS LORD - "ALL CAPS"
// dungeon synth for a boss: A phrygian dominant (a b-flat c# d e f g), 132 bpm
// who plays: a church organ racing through a toccata, brass with a fanfare, a full choir, timpani, war drums,
//            the pulsing bass from chapter I, an organ pedal that never stops, and, whenever the CAPS let go,
//            the music box from the menu, alone with a heartbeat
// form (24 bars, 44 s, then it loops), like the fight itself:
//   4 bars lower case: the music box, the pedal, a heartbeat, a drum roll -> 8 bars ALL CAPS: organ, brass, choir, drums
//   -> 4 bars lower case again -> 8 bars ALL CAPS, the fanfare an octave up
// ctrl+enter = play / apply changes, ctrl+. = stop
// to mute a layer, put // in front of its name in stack(...) at the very bottom
setcpm(132/4)

// harmony, as steps of the scale (0 = a, 1 = b flat, -1 = g below). The home chord is A major, and it does not sound happy
// lower case: A x4 | ALL CAPS: A A Bb Bb Gm Gm Bb A
const cycle = "<0!2 1!2 -1!2 1 0>"
const roots = arrange([4, "0"], [8, cycle], [4, "0"], [8, cycle])
// which bars are ALL CAPS
const caps = "<0!4 1!8 0!4 1!8>"
// the fanfare: a up to e, the menu hook's step, as loud as it gets
const fanfare = "<[0@2 4@2] [5 4 2@2] [1@2 3@2] [5@3 4] [6@2 8@2] [10@3 8] [8 7 5 3] [4@2 7@2]>"

// --- war drums. Lower case: a heartbeat. ALL CAPS: kick on 1, the "and" of 2, and 4; frame drums in the gaps;
// a big drum on beat 3. The kick ducks everything on orbit 2 (bass, pedal, choir)
const beat = "bd ~ ~ bd ~ ~ bd ~"
const kick = s(arrange([4, "[bd ~ ~ bd] ~ ~ ~"], [8, beat], [4, "[bd ~ ~ bd] ~ ~ ~"], [8, beat])).bank("RolandTR909")
  .gain(.59).duck(2).duckattack(.14).duckdepth(.8)
const frame = s("~ framedrum framedrum ~ framedrum framedrum ~ framedrum").n(5).room(.3).gain(6).mask(caps)
const doom = s("~ ~ bassdrum1 ~").room(.6).roomsize(6).orbit(3).gain(5).mask(caps)
const ticks = s("hh*16").bank("RolandTR909").velocity("[1 .4 .7 .4]*4").gain(.08).mask(caps)
const fills = s("<~!3 lt*16 ~!7 [~ ~ lt*8] ~!3 lt*16 ~!7 [~ ~ lt*8]>")
  .bank("RolandTR909").velocity(saw.range(.3, 1)).gain(.45)
const riser = s("<~!3 white ~!11 white ~!8>").attack(1).lpf(300).lpenv(4).lpa(1.6).gain(.93)
const swap = s("<~!3 [~ ~ gm_reverse_cymbal ~] ~!11 [~ ~ gm_reverse_cymbal ~] ~!8>").n(3).room(.5).gain(14)
const gong = s("<~!4 gong ~!11 gong:3 ~!7>").room(.6).gain(3.5)
const timp = n("0 ~ ~ ~ ~ ~ 4 ~".add(roots)).scale("A1:phrygian:dominant").s("gm_timpani").n(2).gain(1.2).mask(caps)

// --- the low end: the pedal never stops, the bass pulses in sixteenths while the CAPS hold
const pedal = n("0".add(roots)).scale("A1:phrygian:dominant").s("gm_church_organ").n(3).lpf(600).gain(.79).orbit(2)
const bass = n("[0 0 0 0 0 0 7 0]*2".add(roots)).scale("A1:phrygian:dominant")
  .s("sawtooth").lpf(sine.range(300, 900).slow(8)).decay(.09).sustain(.25).shape(.3)
  .velocity("[1 .6 .8 .6]*4").gain(.75).orbit(2).mask(caps)

// --- organ, brass and voices. After .scale(), .n(3) picks which recording of the instrument plays: try other numbers
const toccata = n("[0 4 7 4 2 4 7 4]*2".add(roots)).scale("A3:phrygian:dominant")
  .s("gm_church_organ").n(3).clip(.9).room(.4).gain(1.4).mask(caps)
const brass = n(arrange([4, "~"], [8, fanfare], [4, "~"], [8, fanfare.add(7)])).scale("A3:phrygian:dominant")
  .s("gm_brass_section").n(3).attack(.03).release(.3).room(.5).gain(1)
const choir = n("[0,2,4,7]".add(roots)).scale("A3:phrygian:dominant")
  .s("gm_choir_aahs").n(2).attack(.2).release(.5).room(.6).gain(.4).orbit(2).mask(caps)
const box = n("<[0 ~ 4 ~ ~ ~ 5 ~] [4 ~ ~ ~ ~ ~ ~ ~] [1 ~ 4 ~ ~ ~ 5 ~] [3 ~ ~ ~ 2 ~ ~ ~]>").scale("A5:phrygian:dominant")
  .s("gm_music_box").n(3).room(.8).roomsize(8).delay(.5).orbit(3).gain(.84).mask("<1!4 0!8 1!4 0!8>")

// --- tape hiss, and the typewriter (wood clicks, a triangle for its bell)
const hiss = s("pink").hpf(2000).gain(.1)
const keys = s("woodblock*16").n(irand(10)).degradeBy(.75).hpf(1200).room(.6).delay(.4).orbit(3).gain(1.3).pan(.7)
const bell = s("<~!3 [~@14 triangles:17 ~]>").room(.8).orbit(3).gain(2.7)

stack(
  kick, frame, doom, ticks, fills, riser, swap, gong, timp,
  pedal, bass,
  toccata, brass, choir, box,
  hiss, keys, bell
)
// master volume: the whole mix should peak just under the ceiling; raise it and the loud bars start to clip
.postgain(.46)
