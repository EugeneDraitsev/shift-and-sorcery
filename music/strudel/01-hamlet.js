// SHIFT & SORCERY - I - the lowercase hamlet - "night raid"
// dungeon synth with a pulse: dark and driving. D phrygian, 108 bpm
// who plays: a cello sawing the same figure over and over (d d e-flat d d e-flat d c), a low pulsing bass
//            that ducks under the kick, war drums (kick, frame drums, a big drum on beat three), the village bell,
//            the music box from the menu, a violin with a slow tune, a choir, a bassoon for the goblins,
//            crows and wind, tape hiss, a far-away typewriter
// form (24 bars, 53 s, then it loops):
//   4 bars of night: crows, the bell, the goblins' bassoon, a heartbeat, a drum roll
//   -> a gong, and 8 bars of the march -> 8 bars with the violin and the choir
//   -> 4 bars with the tune an octave up, then it falls back into the night
// ctrl+enter = play / apply changes, ctrl+. = stop
// to mute a layer, put // in front of its name in stack(...) at the very bottom
setcpm(108/4)

// harmony, as steps of the D phrygian scale (0 = d, 1 = e flat, -2 = b flat below):
// night: Dm x4 | then twice: Dm Dm Dm Dm Bb Bb Eb Eb | then Dm x4
const roots = arrange([4, "0"], [16, "<0!4 -2!2 1!2>"], [4, "0"])
// the cello's figure: d d eb d d eb d c. It moves with the harmony
const figure = "0 0 1 0 0 1 0 -1"
// the violin's tune: long notes, falling. It starts on a, the note the menu hook climbs to
const tune = "<[4@3 5] [4@2 2@2] [3@3 2] [1@2 0@2] [2@3 3] [5@2 4@2] [3@3 5] [4@2 1@2]>"
// the goblins' riff (bassoon), creeping around d
const riff = "<[0 ~ 0 1 ~ 0 ~ -1] [0 ~ 0 2 ~ 1 ~ 0]>"

// --- war drums. Two bars of nothing, two bars of heartbeat, then the march: kick on 1, the "and" of 2, and 4;
// frame drums in the gaps; a big drum on beat 3. The kick ducks everything on orbit 2 (bass, choir)
const kick = s(arrange([2, "~"], [2, "[bd ~ ~ bd] ~ ~ ~"], [20, "bd ~ ~ bd ~ ~ bd ~"])).bank("RolandTR909")
  .gain(.55).duck(2).duckattack(.16).duckdepth(.8)
const frame = s("~ framedrum framedrum ~ framedrum framedrum ~ framedrum").n(5).room(.3).gain(6)
const doom = s("~ ~ bassdrum1 ~").room(.6).roomsize(6).orbit(3).gain(5).mask("<0!4 1!20>")
const ticks = s("hh*16").bank("RolandTR909").velocity("[1 .4 .7 .4]*4").gain(.1).mask("<0!4 1!20>")
// a tom roll and a noise sweep into the march (bar 4), tom fills at the end of bars 12, 20 and 24
const fills = s("<~!3 lt*16 ~!7 [~ ~ ~ lt*4] ~!7 [~ ~ ~ lt*4] ~!3 [~ ~ ~ lt*4]>")
  .bank("RolandTR909").velocity(saw.range(.3, 1)).gain(.45)
const riser = s("<~!3 white ~!20>").attack(1.4).lpf(300).lpenv(4).lpa(2).gain(.5)
const gong = s("<~!4 gong ~!19>").room(.6).gain(3.5)
const timp = note("<~!4 d2 ~!7 d2 ~!7 d2 ~!3>").s("gm_timpani").gain(1.2)
const toll = note("<d3 ~!3 d3 ~!7 d3 ~!7 d3 ~!3>").s("tubularbells").room(.8).orbit(3).gain(6)

// --- bass: sixteenth notes on the root, an octave pop twice a bar, the filter slowly opening and closing
const bass = n("[0 0 0 0 0 0 7 0]*2".add(roots)).scale("D2:phrygian")
  .s("sawtooth").lpf(sine.range(250, 800).slow(8)).decay(.1).sustain(.25).shape(.3)
  .velocity("[1 .6 .8 .6]*4").gain(.85).orbit(2).mask("<0!4 1!20>")

// --- strings and voices. After .scale(), .n(1) picks which recording of the instrument plays: try other numbers
const cello = n(figure.add(roots)).scale("D3:phrygian")
  .s("gm_cello").n(1).clip(.8).velocity("1 .6 .8 1 .6 .8 1 .7").lpf("<700!4 4000!20>").room(.3).gain(2.4)
const box = n("<[0 ~ 4 ~ ~ ~ 5 ~] [4 ~ ~ ~ ~ ~ ~ ~] ~ ~>").scale("D5:phrygian")
  .s("gm_music_box").n(3).room(.7).roomsize(6).delay(.5).orbit(3).gain(1).mask("<0!4 1!20>")
const lead = arrange([12, "~"], [8, tune], [4, tune.add(7)])
const violin = n(lead).scale("D4:phrygian").s("gm_violin").n(3).attack(.04).release(.3).room(.5).gain(.7)
const pipe = n(arrange([20, "~"], [4, tune.add(7)])).scale("D4:phrygian")
  .s("recorder_soprano_sus").clip(1).release(.2).room(.5).gain(.8)
const choir = n("[0,2,4]".add(roots)).scale("D3:phrygian")
  .s("gm_choir_aahs").n(2).attack(.3).release(.6).room(.6).gain(.45).orbit(2).mask("<0!12 1!12>")
const goblins = n(riff).scale("D2:phrygian").s("gm_bassoon").n(1).room(.3).gain(1.2).mask("<1!4 0!20>")

// --- the night: crows, wind, tape hiss, and the typewriter far away (wood clicks, a triangle for its bell)
const crows = s("<crow ~ crow:2 ~ ~!20>").room(.5).gain(.45)
const wind = s("<wind:3 ~ wind:5 ~>").lpf(1800).room(.5).gain(.6)
const hiss = s("pink").hpf(2000).gain(.1)
const keys = s("woodblock*16").n(irand(10)).degradeBy(.75).hpf(1200).room(.6).delay(.4).orbit(3).gain(1.2).pan(.7)
const bell = s("<~!7 [~@14 triangles:17 ~]>").room(.8).orbit(3).gain(2.5)

stack(
  kick, frame, doom, ticks, fills, riser, gong, timp, toll,
  bass,
  cello, box, violin, pipe, choir, goblins,
  crows, wind, hiss, keys, bell
)
// master volume: the whole mix should peak just under the ceiling; raise it and the loud bars start to clip
.postgain(.74)
