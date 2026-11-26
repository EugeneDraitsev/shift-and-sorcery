// SHIFT & SORCERY - II - THE CRYSTAL SPIRE - "stolen starlight"
// dungeon synth, cold and glassy: A minor, 92 bpm
// who plays: a celesta turning the same shimmering figure, a flute with a slow tune, a glass harmonica, high voices,
//            a bowed bass with a sub under it, a heartbeat, a xylophone for the skeleton archers' bones,
//            wind chimes when the crystal breaks, wind, tape hiss, a far-away typewriter
// form (24 bars, 63 s, then it loops):
//   4 bars of cold: the celesta, the wind, the bones -> chimes, and 8 bars with the heartbeat, the bass and the voices
//   -> 8 bars with the flute -> 4 bars with the tune an octave up and the glass, then back into the cold
// ctrl+enter = play / apply changes, ctrl+. = stop
// to mute a layer, put // in front of its name in stack(...) at the very bottom
setcpm(92/4)

// harmony, as steps of the A minor scale (0 = a, -2 = f below, -4 = d below, -3 = e below):
// cold: Am x4 | then twice: Am Am F F Dm Dm Em Em | then Am x4
const roots = arrange([4, "0"], [16, "<0!2 -2!2 -4!2 -3!2>"], [4, "0"])
// the flute's tune. Its fourth bar hangs on e over an F chord: that is the shimmer
const tune = "<[4@2 2@2] [1@3 0] [2@2 5@2] [4@4] [3@2 5@2] [4@3 3] [4@2 6@2] [8@4]>"
// the skeletons' bones (xylophone)
const rattle = "<[0 ~ 0 2 ~ 0 ~ ~] [0 ~ 0 3 ~ 2 0 ~]>"

// --- drums: only a heartbeat and a big drum on beat 3. The heartbeat ducks everything on orbit 2 (bass, sub, voices)
const heart = s("bd ~ ~ ~ ~ ~ bd ~").bank("RolandTR808")
  .lpf(300).gain(1).duck(2).duckattack(.25).duckdepth(.7).mask("<0!4 1!20>")
const doom = s("~ ~ bassdrum1 ~").room(.7).roomsize(8).orbit(3).gain(5).mask("<0!4 1!20>")
const sparkle = s("<~!4 marktrees ~!7 marktrees:2 ~!7 marktrees:1 ~!3>").room(.6).gain(2.5)
const riser = s("<~!3 white ~!20>").attack(1.6).lpf(300).lpenv(4).lpa(2.4).gain(.98)

// --- the low end
const drone = n("0".add(roots)).scale("A2:minor").s("gm_contrabass").n(2).attack(.2).release(.5).gain(.39).orbit(2).mask("<0!4 1!20>")
const sub = n("0".add(roots)).scale("A2:minor").s("sine").gain(.65).orbit(2).mask("<0!4 1!20>")

// --- glass and voices. After .scale(), .n(3) picks which recording of the instrument plays: try other numbers
const shimmer = n("0 ~ 4 7 ~ 9 7 ~".add(roots)).scale("A4:minor")
  .s("gm_celesta").n(3).room(.7).roomsize(6).delay(.5).orbit(3).gain(.44)
const choir = n("[0,2,4]".add(roots)).scale("A3:minor")
  .s("gm_voice_oohs").n(2).attack(.5).release(1).room(.6).gain(.57).orbit(2).mask("<0!4 1!20>")
const lead = arrange([12, "~"], [8, tune], [4, tune.add(7)])
const flute = n(lead).scale("A4:minor").s("gm_flute").n(2).attack(.05).release(.3).room(.6).gain(.72)
const glass = n(arrange([20, "~"], [4, "<4 4 2 4>"])).scale("A4:minor")
  .s("wineglass").clip(1).attack(.4).release(.8).room(.7).gain(4.5)
const bones = n(rattle).scale("A4:minor").s("xylophone_hard_ff").room(.4).gain(1.5).mask("<1!4 0!20>")

// --- air: wind, tape hiss, and the typewriter far away (wood clicks, a triangle for its bell)
const wind = s("<wind:1 ~ wind:6 ~>").lpf(2200).room(.5).gain(.65)
const hiss = s("pink").hpf(2000).gain(.1)
const keys = s("woodblock*16").n(irand(10)).degradeBy(.8).hpf(1200).room(.6).delay(.4).orbit(3).gain(1.3).pan(.7)
const bell = s("<~!7 [~@14 triangles:17 ~]>").room(.8).orbit(3).gain(3.2)

stack(
  heart, doom, sparkle, riser,
  drone, sub,
  shimmer, choir, flute, glass, bones,
  wind, hiss, keys, bell
)
// master volume: the whole mix should peak just under the ceiling; raise it and the loud bars start to clip
.postgain(.96)
