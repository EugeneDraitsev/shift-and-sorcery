// SHIFT & SORCERY - IX - THE HAUNTED SCRIPTORIUM - "wet ink"
// half-time piano and sub bass in F minor, 144 bpm (felt at 72)
// form (32 bars, 53.3 s, then it loops):
//   1–4 the nib touches down; 5–12 the hook and its bowed reply; 13–16 the page turns in an empty room;
//   17–24 the piano climbs through G-flat; 25–32 the first line returns, with a pickup across the loop.
// ctrl+enter plays the score. Mute any part in the final stack.
// stereo width .68
setcpm(144/4)

// Each row lasts a bar. The first three attacks are F, its fifth C, and the D-flat sliding back onto C.
const phrase = (...rows) => mini('<' + rows.flat().map(row => '[' + row + ']').join(' ') + '>')
const margin = [
  'f4@3 ~ c5@2 ~ db5 c5@5 ~@3',
  '~@4 ab4@3 ~ f4@4 ~@2 eb4@2',
  'db4@3 ~ ab4@3 ~ bb4@4 f4@3 ~',
  'g4@4 ~@3 f4 e4@4 ~@2 c4 eb4',
]
const ink = [
  'f4@3 ~ c5@2 ~ db5 c5@4 ~@2 ab4 bb4',
  'ab4@3 f4 ~@2 eb4@2 f4@5 ~ c4 eb4',
  'f4@2 ~ ab4 bb4@4 db5@3 c5 bb4@2 ab4@2',
  'g4@4 ~@2 bb4@2 g4@3 f4 e4@3 ~',
]
const lift = [
  'ab4@3 ~ eb5@2 ~ f5 eb5@4 c5@3 ~',
  'db5@4 ~@2 bb4@2 gb4@4 ~@2 bb4 db5',
  'c5@3 ~ f5@3 ~ ab5@4 g5@2 f5@2',
  'eb5@6 c5@2 g4@5 ~@2 ab4',
]
const solo = note(phrase(margin, ink, ink.slice(0, 3), 'g4@4 bb4@3 ~ c5@4 ~@4',
  'f4@8 ~@8', '~@8 ab4@4 f4@4', 'gb4@6 db5@2 bb4@6 ~@2', '~@8 g4@3 f4 e4@4',
  lift, lift.slice(0, 3), 'g5@6 f5@2 e5@4 ~@2 c5 eb5',
  ink, ink.slice(0, 3), '~@4 g4@3 f4 e4@5 ~ c4 eb4'))
  .s("piano").clip(1.12).release(.34).velocity("[1 .81 .92 .76]*2").room(.22).roomsize(3).orbit(3).gain(1.2)

// Left-hand voicings sit above the sub. Offbeat chords leave the thump of the kick exposed.
const close = [
  '[ab3,c4,g4]@4 ~@5 [ab3,eb4]@2 ~@5', '~@2 [ab3,c4,f4]@4 ~@4 [f3,c4]@3 ~@3',
  '[db3,ab3,c4]@5 ~@4 [db4,f4]@2 ~@5', '~@2 [g3,bb3,f4]@4 ~@2 [g3,bb3,e4]@5 ~@3',
]
const open = [
  '[ab3,c4,eb4]@6 ~@4 [c4,g4]@3 ~@3', '[gb3,bb3,db4]@6 ~@4 [bb3,db4]@3 ~@3',
  '[ab3,c4,f4]@6 ~@4 [c4,ab4]@3 ~@3', '[g3,c4,eb4]@6 ~@4 [g3,bb3]@3 ~@3',
]
const figure = note(phrase(close, close, close,
  '[f3,c4]@10 ~@6', '~', '[gb3,db4]@8 ~@8', '[g3,bb3,e4]@6 ~@10',
  open, open.slice(0, 3), close[3], close, close))
  .s("piano").clip(.83).release(.24).nudge(.009).hpf(145).lpf(3400).pan(.4).room(.16).roomsize(3).orbit(3).gain(.72)

// The psaltery only answers after the right hand has spoken. On the page turn its bow hangs over the room alone.
const reply = ['~@10 ab4@6', '~@8 c5@6 ~@2', '~@12 db5@4', 'bb4@7 ~ f4@4 e4@4']
const ghost = note(phrase('~', '~', '~', '~', reply, reply,
  'c5@12 ~@4', 'ab4@12 ~@4', 'bb4@8 gb4@8', 'g4@8 ~@8',
  'c5@8 ~@8', 'db5@6 ~@10', '~@8 c6@8', 'bb4@8 g4@8',
  'eb5@8 ~@8', 'db5@8 ~@8', '~@8 c6@8', 'bb4@8 e5@6 ~@2',
  reply, reply.slice(0, 3), 'g4@6 ~@10'))
  .s("psaltery_bow").attack(.13).clip(.94).release(.36).lpf(3300).pan(.61).room(.38).roomsize(3).orbit(3).gain(11)
const glints = phrase('~@12 [ab5 eb5 c5]@4', '~', '~@12 [f5 db5 bb4]@4', '~@10 [g5 e5 c5]@6')
const harp = note(arrange([8, "~"], [4, glints], [4, "~"], [8, phrase('~@12 [g5 eb5 c5]@4',
  '~@12 [gb5 db5 bb4]@4', '~', '~@10 [g5 c5 g4]@6')], [8, glints]))
  .s("harp").clip(1.4).release(.38).lpf(5300).pan(.67).delay(.18).delaytime(.3125).delayfeedback(.21).orbit(3).gain(2)

const tread = [
  'f1@5 ~@2 c2 f1@3 ~@2 ab1@2 eb2', 'db2@6 ~@2 ab1@3 ~ f2@2 ~@2',
  'bb1@5 ~@2 f2 bb1@4 ~@2 db2@2', 'c2@5 ~@2 g1 c2@3 ~@2 bb1 b1 c2',
]
const climb = [
  'ab1@6 ~@2 eb2@4 ~@2 ab1@2', 'gb1@6 ~@2 db2@3 ~ gb2@2 ~@2',
  'f1@6 ~ c2 f2@3 ~@2 eb2@3', 'eb2@5 ~@3 bb1@4 ~@2 eb2@2',
]
const bass = note(phrase('f1@7 ~@9', 'db2@6 ~@10', tread[2], tread[3], tread, tread,
  'f1@8 ~@8', '~', 'gb1@7 ~@9', 'c2@4 ~@12', climb, climb.slice(0, 3), tread[3],
  tread, tread.slice(0, 3), 'c2@7 ~ g1@4 ~@2 c2 eb2'))
  .s("triangle").attack(.009).decay(.17).sustain(.78).release(.065).shape(.24).lpf(730).gain(.47)

// One deep snare on three. The kick answers on either side of it; a soft second stroke turns every fourth bar.
const foot = phrase('x ~@5 x ~@3 x ~@3 x ~', 'x ~@6 x ~@3 x ~@4',
  'x ~@4 x ~@4 x ~@3 x ~', 'x ~@6 x ~@3 x ~@2 x ~')
const kick = s("sine").note("f1").struct(arrange([2, "x ~@15"], [10, foot],
  [1, "x ~@15"], [2, "~"], [1, "~@12 x ~@3"], [16, foot]))
  .penv(26).pdecay(.045).decay(.21).sustain(0).release(.07).gain(2)
const backbeat = phrase('~@8 x ~@7', '~@8 x ~@5 x ~', '~@8 x ~@7', '~@8 x ~@7')
const snare = s("white").struct(arrange([2, "~"], [10, backbeat], [4, "~"], [16, backbeat]))
  .attack(.003).decay(.115).sustain(0).release(.05).hpf(850).lpf(6200)
  .velocity("1@12 [.46 .46 .46 .46]@4").nudge(.012).room(.14).roomsize(2).orbit(2).gain(1.1)
const frame = s("framedrum").n(5).struct(arrange([2, "~"], [10, "~@8 x ~@7"], [4, "~"],
  [16, "~@8 x ~@7"])).nudge(.008).hpf(115).lpf(2600).room(.12).roomsize(2).orbit(2).gain(7.3)

// A wooden tap and a filtered scrape make the pen stroke. The last two taps act as the pickup to bar one.
const nib = phrase('~ x ~@4 x ~@5 ~ x ~@2', '~@3 x ~@3 x ~@3 x ~@4',
  '~ x ~@4 x ~@5 ~ x ~@2', '~@3 x ~@7 x ~@2 x x')
const keys = s("woodblock").n("<2 6 3 1>").struct(arrange([12, nib], [3, "~"], [1, nib], [16, nib]))
  .velocity("[.65 1 .5 .78]*2").nudge(.016).hpf(850).pan(.62).room(.13).roomsize(2).orbit(2).gain(.25)
const quill = s("white").struct(arrange([4, "~@6 x ~@9"], [8, "~@2 x ~@3 x ~@6 x ~@2"],
  [4, "~@10 x ~@5"], [16, "~@2 x ~@3 x ~@6 x ~@2"]))
  .attack(.024).decay(.055).sustain(0).release(.025).bpf(3600).bpq(2.1).pan(.3).gain(1.2)

stack(
  solo, figure, ghost, harp,
  bass, kick, snare, frame, keys, quill
)
.postgain(.58)
