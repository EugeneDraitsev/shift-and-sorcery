// SHIFT & SORCERY - IX - THE HAUNTED SCRIPTORIUM - "the last reader"
// a piece for a real piano, with a bowed psaltery, a recorder and a harp: F minor, 69 bpm in twelve-eight
// who plays: recorded instruments, not oscillators: a grand piano (the tune in the right hand, broken chords in the
//            left), a bowed psaltery holding long notes, an alto recorder that takes the tune up an octave, a concert
//            harp, a quiet pipe organ, a frame drum, a tubular bell. From the game's own world: somebody typing in the
//            room, the typewriter's bell, and a thin square wave that says the menu's hook back, like text on a screen
// form (16 bars, 56 s, then it loops):
//   8 bars the piano alone, then with the organ and the psaltery: the tune starts as the menu's hook (f up to c,
//     d-flat, c) over a bass that walks down a whole octave, f e-flat d-flat c b-flat a-flat g, and stops on c
//   -> 8 bars the tune again with the recorder, the harp and the drum; this time it climbs instead, through A-flat
//     and a G-flat chord a semitone above home to its top note, and comes down onto the dominant
// ctrl+enter = play / apply changes, ctrl+. = stop
// to mute a layer, put // in front of its name in stack(...) at the very bottom
// the piano was recorded with two microphones far apart; for the game's file music/tools/mix.mjs brings the sides in:
// stereo width .6
setcpm(69/4)

// --- the tune, in eighths, twelve to a bar. @3 holds a note for three of them (one beat), ~ is a rest
const head = '[f4@2 c5 db5@3 c5@3 ab4@2 bb4] [c5@3 eb5@2 d5 c5@3 g4@2 bb4] [ab4@2 c5 f5@3 eb5@2 db5 c5@3]'
const first = mini('<' + head + ' [c5@6 ~@3 g4@2 c5] [db5@2 f5 ab5@3 f5@3 db5@2 eb5] [f5@3 eb5@2 c5 bb4@3 c5@2 eb5] [db5@3 bb4@2 g4 bb4@3 db5@2 c5] [c5@6 bb4@3 ab4@2 g4]>')
const second = mini('<' + head + ' [bb4@3 eb5@2 f5 g5@3 f5@2 eb5] [ab5@3 g5@2 eb5 c5@3 eb5@2 ab5] [bb5@3 ab5@2 gb5 db5@3 gb5@2 bb5] [c6@6 bb5@3 ab5@3] [g5@3 e5@3 c5@6]>')

// --- the piano. The right hand sings, each note held a little into the next; the left hand rolls each chord up and
// back, twice a bar. Nobody plays like a grid: every note is a touch louder or softer and a few milliseconds late.
// chords: Fm Cm/Eb Dbmaj7 Csus-C | Bbm7 Ab Gdim7 C7sus-C7     then: Fm Cm/Eb Dbmaj7 Eb | Ab Gb Fm/C C7
const solo = note(arrange([8, first], [8, second])).s("piano").clip(1.5).release(.6)
  .velocity(rand.range(.93, 1.05).mul(arrange([8, "<.8 .78 .88 .7 .92 .86 .82 .75>"], [8, "<.9 .88 .95 .97 1 1 .98 .85>"])))
  .nudge(rand.fast(7.3).range(0, .012)).room(.28).roomsize(3).orbit(3).gain(2)
const left = '[[f2 c3 f3 ab3 f3 c3]*2] [[eb2 c3 g3 bb3 g3 c3]*2] [[db2 ab2 f3 c4 f3 ab2]*2]'
const figure = note(arrange(
  [8, mini('<' + left + ' [[c2 g2 f3 g3 f3 g2] [c2 g2 e3 g3 e3 g2]] [[bb1 f2 db3 ab3 db3 f2]*2] [[ab1 eb2 bb2 c3 bb2 eb2]*2] [[g1 db2 bb2 f3 bb2 db2]*2] [[c2 g2 f3 bb3 f3 g2] [c2 g2 e3 bb3 e3 g2]]>')],
  [8, mini('<' + left + ' [[eb2 bb2 g3 bb3 g3 bb2]*2] [[ab1 eb2 c3 eb3 c3 eb2]*2] [[gb1 db2 bb2 db3 bb2 db2]*2] [[c2 ab2 f3 c4 f3 ab2]*2] [[c2 g2 e3 bb3 e3 g2] [c2 g2 e3 g3 c3 g2]]>')]
)).s("piano").clip(2).release(.4).velocity(rand.range(.92, 1.06).mul("[.8 .6 .66 .72 .66 .6]*2"))
  .nudge(rand.fast(5.1).range(0, .01)).room(.16).roomsize(3).orbit(3).gain(1.1)

// --- the bowed psaltery: one long note to a bow. Its last two bars are the oldest thing in music, a fourth that
// gives way to a third (f, then e over the C chord)
const ghost = note(arrange(
  [8, "<~ ~ ~ ~ [ab5@6 ab5@6] [ab5@6 g5@6] [f5@6 f5@6] [f5@6 e5@6]>"],
  [8, "<[ab5@6 ab5@6] [g5@6 g5@6] [ab5@6 f5@6] [g5@6 bb5@6] [c6@6 c6@6] [db6@6 db6@6] [f5@6 f5@6] [e5@6 e5@6]>"]
)).s("psaltery_bow").clip(1).attack(.25).release(.9).room(.4).roomsize(3).orbit(3).gain(2.2)

// --- the recorder: the tune an octave over the piano, then with it as it climbs
const pipe = note(arrange([8, "~"],
  [8, "<[f5@2 c6 db6@3 c6@3 ab5@2 bb5] [c6@3 eb6@2 d6 c6@3 g5@2 bb5] [ab5@2 c6 f6@3 eb6@2 db6 c6@3] [~@6 g5@3 f5@2 eb5] [ab5@3 g5@2 eb5 c5@3 eb5@2 ab5] [bb5@3 ab5@2 gb5 db5@3 gb5@2 bb5] [c6@6 bb5@3 ab5@3] [g5@3 e5@3 c5@6]>"]
)).s("recorder_alto_vib").clip(1).attack(.04).release(.2).room(.35).roomsize(3).orbit(3).gain(.63)

// --- the harp: each chord spilled downwards on the last beat of the bar
const harp = note(arrange(
  [8, "<~!5 [~@9 [eb6 c6 ab5 eb5 c5 ab4]@3] ~ [~@9 [e6 c6 bb5 e5 c5 bb4]@3]>"],
  [8, "<[~@9 [f6 c6 ab5 f5 c5 ab4]@3] [~@9 [eb6 c6 g5 eb5 c5 g4]@3] [~@9 [f6 c6 ab5 f5 c5 ab4]@3] [~@9 [g6 eb6 bb5 g5 eb5 bb4]@3] [~@9 [ab6 eb6 c6 ab5 eb5 c5]@3] [~@9 [bb6 gb6 db6 bb5 gb5 db5]@3] [~@9 [ab6 f6 c6 ab5 f5 c5]@3] [~@9 [e6 c6 bb5 g5 e5 c5]@3]>"]
)).s("harp").clip(8).release(.6).room(.35).roomsize(3).delay(.3).delaytime(.435).delayfeedback(.35).orbit(3).gain(2.6)

// --- a quiet pipe organ under it all, two breaths to a bar
const stops = note(arrange(
  [8, "<~ ~ [[f3,ab3,c4] [f3,ab3,c4]] [[f3,g3,c4] [e3,g3,c4]] [[f3,ab3,db4] [f3,ab3,db4]] [[eb3,ab3,c4] [eb3,ab3,c4]] [[f3,bb3,db4] [f3,bb3,db4]] [[f3,bb3,c4] [e3,bb3,c4]]>"],
  [8, "<[[f3,ab3,c4] [f3,ab3,c4]] [[eb3,g3,c4] [eb3,g3,c4]] [[f3,ab3,c4] [f3,ab3,c4]] [[eb3,g3,bb3] [eb3,g3,bb3]] [[eb3,ab3,c4] [eb3,ab3,c4]] [[gb3,bb3,db4] [gb3,bb3,db4]] [[f3,ab3,c4] [f3,ab3,c4]] [[e3,bb3,c4] [e3,bb3,c4]]>"]
)).s("pipeorgan_quiet").clip(1).attack(.3).release(.8).lpf(1800).room(.2).roomsize(3).orbit(3).gain(1.3)

// --- weight under the left hand from the fifth bar on: a sine on the piano's lowest note of the bar, and the pulse
// of the room on the same note, twice a bar: a sine that drops onto it from an octave above, like a soft drum
const roots = arrange([4, "~"], [4, "<bb1 ab1 g1 c2>"], [8, "<f2 eb2 db2 eb2 ab1 gb1 c2 c2>"])
const lows = note(roots).s("sine").attack(.08).release(.5).gain(.15)
const pulse = note(roots).struct("x ~ ~ ~ ~ ~ x ~ ~ ~ ~ ~").s("sine").clip(2).penv(12).pdecay(.05).attack(.003).decay(.3).sustain(0).gain(.84)

// --- a frame drum once the recorder is in, a far drum and a bell where the tune begins
const frame = s(arrange([8, "~"], [8, "framedrum ~ ~ framedrum ~ framedrum framedrum ~ ~ framedrum ~ framedrum"])).n(5)
  .velocity("[1 .5 .5 .8 .5 .6]*2").room(.15).roomsize(3).orbit(3).gain(6.4)
const doom = s("<~!8 bassdrum1 ~!3 bassdrum1 ~!3>").room(.3).roomsize(3).orbit(3).gain(5.1)
const toll = note("<f3 ~!7 f3 ~!7>").s("tubularbells").room(.35).roomsize(3).orbit(3).gain(6.5)

// --- the game's own world: somebody typing (wood clicks at random), the typewriter's bell at the end of a line,
// and the menu's hook said back by a thin, crushed square wave while the piano holds a long note: on f where the
// harmony waits on a fourth, and on c, over the dominant, to hand the loop back to its beginning
const keys = s("woodblock*12").n(irand(10)).degradeBy(.72).mask("<1!8 0!7 1>").hpf(1200).room(.2).roomsize(3).delay(.3).delaytime(.435).delayfeedback(.35).orbit(3).pan(.7).gain(1.8)
const bell = s("<~!7 [~@10 triangles:17 ~] ~!7 [~@10 triangles:17 ~]>").room(.3).roomsize(3).orbit(3).gain(2)
const calls = note("<~!3 [[f5 c6 db6 c6]@6 ~@6] ~!3 [[f5 c6 db6 c6]@6 ~@6] ~!7 [~@6 [c5 g5 ab5 g5]@6]>")
  .s("square").crush(6).lpf(2600).decay(.12).sustain(.3).release(.1).room(.3).roomsize(3).delay(.5).delaytime(.435).delayfeedback(.35).orbit(3).pan(.3).gain(1.4)

stack(
  solo, figure,
  ghost, pipe, harp, stops, lows,
  pulse, frame, doom, toll,
  keys, bell, calls
)
// master volume: the whole mix should peak just under the ceiling; raise it and the loud bars start to clip
.postgain(.73)
