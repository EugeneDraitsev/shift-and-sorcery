// SHIFT & SORCERY - I - THE HAMLET - "night raid"
// chiptune: D dorian (d e f g a b c), 120 bpm
// who plays: a pulse wave on the lead and its shadow a sixth below, a thin pulse on arpeggios, chords that buzz
//            because their three notes take turns 48 times a second, a pulse bass with a filter that snaps shut,
//            and drums made of noise, like the fourth channel of an old console
// form (32 bars, 64 s, then it loops):
//   4 bars the bass riff alone, the drums walk in -> 8 bars the theme, in step with the riff
//   -> 8 bars the chorus: long notes over buzzing chords and a galloping bass
//   -> 4 bars a break: the riff, the hook from the menu, a roll -> 8 bars the theme again, with its shadow
// ctrl+enter = play / apply changes, ctrl+. = stop
// to mute a layer, put // in front of its name in stack(...) at the very bottom
setcpm(120/4)

// harmony, as steps of the scale (0 = d, 2 = f, -1 = c below, -3 = a below, -4 = g below). One chord per bar
// theme: Dm G Dm Am | Dm G F C     chorus: F G Am Am | F G Dm Am
const theme = "<0 -4 0 -3 0 -4 2 -1>"
const chorus = "<2 -4 -3 -3 2 -4 0 -3>"
const roots = arrange([4, "0"], [8, theme], [8, chorus], [4, "0"], [8, theme])

// --- the tunes, in sixteenths. 7 = d, 11 = a, 14 = the d above; @3 holds a note for three sixteenths, ~ is a rest
const themeTune = "<[7 ~ 7 9 ~ 7 ~ 6 7 ~ 4@4 4 6] [7 ~ 7 10 ~ 7 ~ 5 7 ~ 5 ~ 3@2 5 7] [9 ~ 9 11 ~ 9 ~ 8 9 ~ 7@4 7 8] [8@3 6@3 4@2 ~ 4 6 8 11@4] [7 ~ 7 9 ~ 7 ~ 6 7 ~ 4@4 4 6] [7 ~ 7 10 ~ 7 ~ 5 7 ~ 10 ~ 12@2 10 7] [11@3 9@3 11@2 13@3 11@3 9@2] [10@3 8@3 10@2 8 7 6 5 4@4]>"
const chorusTune = "<[9@6 11@4 12@2 13@4] [14@6 12@4 10@2 12@4] [11@8 ~ 11 12 13 12@2 11@2] [8@8 ~@2 8 11 13 11 8 11] [13@6 11@4 10@2 9@4] [10@6 12@6 13@4] [14@8 11@4 9@4] [8@6 6@2 4 6 8 11 13 11 8 6]>"
// the break: the menu's hook (d up to a), once, then once more and higher
const calls = "<[7@2 11@2 12@3 11@5 ~@4] ~ [7@2 11@2 12@3 14@5 ~@4] ~>"

// --- drums. The kick is a triangle wave falling two and a half octaves, everything else is noise
const kickTheme = "<[x ~ ~ ~ ~ ~ x ~ x ~ ~ ~ ~ ~ ~ ~] [x ~ ~ ~ ~ ~ x ~ x ~ ~ x ~ ~ ~ x]>"
const kick = s("triangle").struct(arrange([2, "~"], [2, "x*4"], [8, kickTheme], [8, "x*4"], [2, "x*2"], [1, "x*4"], [1, "x*8"], [8, kickTheme]))
  .note("a1").penv(30).pdecay(.07).decay(.18).sustain(0).gain(1.6)
const backbeat = "~ ~ ~ ~ x ~ ~ ~ ~ ~ ~ ~ x ~ ~ ~"
const snare = s("white").struct(arrange([3, "~"], [1, "~ ~ ~ ~ ~ ~ ~ ~ x ~ x ~ x x x x"], [7, backbeat], [1, "~ ~ ~ ~ x ~ ~ ~ x ~ x ~ ~ ~ ~ ~"],
  [7, backbeat], [1, "~ ~ ~ ~ x ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~"], [4, "~"], [7, backbeat], [1, "~ ~ ~ ~ x ~ ~ ~ x ~ x ~ ~ ~ ~ ~"]))
  .decay(.14).sustain(0).hpf(900).gain(1.1)
const hat = s("white").struct(arrange([12, "x*8"], [20, "x*16"])).velocity("[1 .4 .7 .4]*4").decay(.035).sustain(0).hpf(9000).gain(.46)
const crash = s("white").struct("<~!4 x ~!7 x ~!11 x ~!7>").decay(.9).sustain(0).hpf(6000).gain(.46)
const toms = note("<~!11 [~@12 d3 d3 a2 f2] ~!7 [~@8 d3 d3 a2 a2 f2 f2 d2 d2] ~!11 [~@12 d3 d3 a2 f2]>")
  .s("triangle").penv(14).pdecay(.09).decay(.16).sustain(0).gain(1.2)
// the break ends with a roll that gets louder, under a rising hiss
const roll = s("white").struct("<~!22 x*8 x*16 ~!8>").velocity(saw.range(.2, 1).slow(2)).decay(.09).sustain(0).hpf(900).gain(1)
const riser = s("<~!23 white ~!8>").attack(1.7).hpf(300).hpenv(5).hpa(1.8).gain(.72)

// --- the bass. The riff is the spine of the track; in the chorus it gallops instead
const riff = "0 ~ 0 7 ~ 0 ~ 6 7 ~ 0 ~ 3 4 6 ~"
const gallop = "0 ~ 0 0 7 ~ 0 0 0 ~ 0 0 7 ~ 0 7"
const bass = n(arrange([12, riff], [8, gallop], [12, riff]).add(roots)).scale("D2:dorian")
  .s("pulse").pw(.4).lpf(450).lpenv(3).lpd(.12).lpq(6).decay(.15).sustain(.6).release(.03).gain(1.3)

// --- chords. arp runs up and down a chord in sixteenths; stabs play all three notes of it in turn, so fast it buzzes
const arp = n(arrange([4, "~"], [8, "[0 2 4 7 9 7 4 2]*2"], [8, "~"], [12, "[0 2 4 7 9 7 4 2]*2"]).add(roots)).scale("D4:dorian")
  .s("pulse").pw(.125).decay(.08).sustain(.3).delay(.35).delaytime(.375).delayfeedback(.35).pan(.3).gain(.47)
const stabs = n(arrange([12, "~"], [8, "[[0,2,4]@2 ~ [0,2,4]@2 ~ [0,2,4] ~]*2"], [12, "~"]).add(roots)).arp("[0 1 2]*32").scale("D4:dorian")
  .s("square").pan(.7).gain(.45)

// --- the lead: a pulse wave whose width changes from section to section (.25 thin, .5 full, .125 nasal)
const lead = n(arrange([4, "~"], [8, themeTune], [8, chorusTune], [4, calls], [8, themeTune])).scale("D4:dorian")
  .s("pulse").pw("<.25!12 .5!8 .25!4 .125!8>").attack(.005).decay(.1).sustain(.75).release(.05).vib(5.5).vibmod(.12)
  .delay(.3).delaytime(.375).delayfeedback(.35).gain(1.1)
const shadow = n(arrange([24, "~"], [8, themeTune]).sub(5)).scale("D4:dorian")
  .s("square").attack(.005).decay(.1).sustain(.7).release(.05).pan(.65).gain(.45)

stack(
  kick, snare, hat, crash, toms, roll, riser,
  bass,
  arp, stabs,
  lead, shadow
)
// master volume: the whole mix should peak just under the ceiling; raise it and the loud bars start to clip
.postgain(.64)
