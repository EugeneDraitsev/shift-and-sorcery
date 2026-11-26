// SHIFT & SORCERY - VI - THE ALCHEMIST'S CELLAR - "slow fuse"
// dungeon synth, sneaking: G harmonic minor, 116 bpm
// who plays: plucked strings sneaking up and down (g . b-flat . d . b-flat a), a bassoon bass with a sub under it,
//            a clarinet with the tune, a choir, a kalimba bubbling in the flasks, the music box from the menu,
//            a fuse ticking on claves, war drums, a gong for every keg that goes off, tape hiss, a far-away typewriter
// form (24 bars, 50 s, then it loops):
//   4 bars in the dark cellar: the sneaking strings, the fuse, bubbles, a heartbeat, a drum roll
//   -> the first keg, and 8 bars of the march -> 8 bars with the clarinet and the choir
//   -> 4 bars with the tune an octave up, then back into the dark
// ctrl+enter = play / apply changes, ctrl+. = stop
// to mute a layer, put // in front of its name in stack(...) at the very bottom
setcpm(116/4)

// harmony, as steps of the G harmonic minor scale (0 = g, -4 = c below, -2 = e flat below, -3 = d below):
// dark: Gm x4 | then twice: Gm Gm Cm Cm Eb Eb D D | then Gm x4
const roots = arrange([4, "0"], [16, "<0!2 -4!2 -2!2 -3!2>"], [4, "0"])
const sneak = "0 ~ 2 ~ 4 ~ 2 1"
// the clarinet's tune: it climbs for six bars, then leans on f sharp, the one bright note in the scale
const tune = "<[0@2 2@2] [4@3 2] [3@2 5@2] [4@3 3] [5@2 7@2] [9@3 7] [6@2 8@2] [8@2 6@2]>"

// --- war drums. Two bars of nothing, two bars of heartbeat, then the march: kick on 1, the "and" of 2, and 4;
// frame drums in the gaps; a big drum on beat 3. The kick ducks everything on orbit 2 (bassoon, sub, choir)
const kick = s(arrange([2, "~"], [2, "[bd ~ ~ bd] ~ ~ ~"], [20, "bd ~ ~ bd ~ ~ bd ~"])).bank("RolandTR909")
  .gain(.59).duck(2).duckattack(.16).duckdepth(.8)
const frame = s("~ framedrum ~ framedrum ~ framedrum framedrum ~").n(5).room(.3).gain(6).mask("<0!4 1!20>")
const doom = s("~ ~ bassdrum1 ~").room(.6).roomsize(6).orbit(3).gain(5).mask("<0!4 1!20>")
const ticks = s("clave*8").n("<0 3>").velocity("[1 .5]*4").room(.3).gain(4.3)
const fills = s("<~!3 lt*16 ~!7 [~ ~ ~ lt*4] ~!7 [~ ~ ~ lt*4] ~!3 [~ ~ ~ lt*4]>")
  .bank("RolandTR909").velocity(saw.range(.3, 1)).gain(.45)
const riser = s("<~!3 white ~!20>").attack(1.2).lpf(300).lpenv(4).lpa(1.8).gain(.92)
const boom = s("<~!4 gong ~!7 gong:3 ~!7 gong:5 ~!3>").room(.6).gain(3.5)
const timp = note("<~!4 g1 ~!7 g1 ~!7 g1 ~!3>").s("gm_timpani").gain(1.2)

// --- the low end
const bassoon = n("0 ~ ~ 0 ~ ~ 4 ~".add(roots)).scale("G2:harmonic:minor")
  .s("gm_bassoon").n(1).clip(.7).gain(1.2).orbit(2).mask("<0!4 1!20>")
const sub = n("0".add(roots)).scale("G2:harmonic:minor").s("sine").gain(.65).orbit(2).mask("<0!4 1!20>")

// --- strings, reeds and voices. After .scale(), .n(2) picks which recording of the instrument plays: try other numbers
const pizz = n(sneak.add(roots)).scale("G3:harmonic:minor").s("gm_pizzicato_strings").n(2).room(.4).gain(.91)
const bubbles = n(irand(8).segment(8)).scale("G5:harmonic:minor")
  .s("kalimba2").degradeBy(.6).room(.5).delay(.5).pan(rand).gain(.19)
const lead = arrange([12, "~"], [8, tune], [4, tune.add(7)])
const reed = n(lead).scale("G3:harmonic:minor").s("gm_clarinet").n(3).attack(.04).release(.3).room(.5).gain(.63)
const choir = n("[0,2,4]".add(roots)).scale("G3:harmonic:minor")
  .s("gm_choir_aahs").n(2).attack(.3).release(.6).room(.6).gain(.45).orbit(2).mask("<0!12 1!12>")
const box = n("<~ ~ [0 ~ 4 ~ ~ ~ 5 ~] [4 ~ ~ ~ ~ ~ ~ ~]>").scale("G5:harmonic:minor")
  .s("gm_music_box").n(3).room(.7).roomsize(6).delay(.5).orbit(3).gain(1.3).mask("<0!4 1!20>")

// --- tape hiss, and the typewriter far away (wood clicks, a triangle for its bell)
const hiss = s("pink").hpf(2000).gain(.1)
const keys = s("woodblock*16").n(irand(10)).degradeBy(.8).hpf(1200).room(.6).delay(.4).orbit(3).gain(1.3).pan(.7)
const bell = s("<~!7 [~@14 triangles:17 ~]>").room(.8).orbit(3).gain(3.6)

stack(
  kick, frame, doom, ticks, fills, riser, boom, timp,
  bassoon, sub,
  pizz, bubbles, reed, choir, box,
  hiss, keys, bell
)
// master volume: the whole mix should peak just under the ceiling; raise it and the loud bars start to clip
.postgain(.45)
