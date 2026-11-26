// Writes music/README.md: one row per sketch in music/strudel, with a link that opens it in the Strudel editor
// (the code itself rides in the link, as base64 after the #).   node music/tools/links.mjs
import { readFileSync, readdirSync, writeFileSync, existsSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const DIR = join(dirname(fileURLToPath(import.meta.url)), '..'), SK = join(DIR, 'strudel');
const link = code => 'https://strudel.cc/#' + encodeURIComponent(Buffer.from(code, 'utf8').toString('base64'));
const rows = readdirSync(SK).filter(f => f.endsWith('.js')).sort().map(f => {
  const code = readFileSync(join(SK, f), 'utf8').replace(/\r\n/g, '\n'), lines = code.split('\n'), ogg = join(DIR, 'audio', f.replace(/\.js$/, '.ogg'));
  const bars = +(/form \((\d+) bars/.exec(code) || [0, 24])[1], cpm = Function('return ' + /setcpm\(([^)]+)\)/.exec(code)[1])();
  return { f, title: lines[0].replace('// SHIFT & SORCERY - ', ''), info: lines[1].replace('// ', ''), url: link(code),
    len: Math.round(bars / cpm * 60), kb: existsSync(ogg) ? Math.round(statSync(ogg).size / 1024) : 0 };
});
// a sketch names its style at the start of its second line
const chip = rows.filter(r => r.info.startsWith('chiptune')).length, dark = rows.length - chip, some = n => n === rows.length ? 'all of them' : n + ' of ' + rows.length;
const styles = [
  chip && `**Chiptune** (${some(chip)}): pulse waves, a pulse bass through a filter that snaps shut, drums made of noise, and
chords whose three notes take turns so fast that they buzz, as on an old console. Quick, with a beat and a tune.
Nothing is sampled: every sound is one of Strudel's oscillators or its noise.`,
  dark && `**Dungeon synth** (${some(dark)}): dark and slow, in a family of dark modes (phrygian, harmonic minor, hirajoshi).
No drum kit: a heartbeat, frame drums, a concert bass drum, timpani, a gong. Every track has wind or a rumble,
tape hiss, and a typewriter somewhere far away (wood clicks, a triangle for its bell).`
].filter(Boolean).join('\n\n');
const sources = [
  chip && `The chiptune tracks use no samples at all: every sound is one of Strudel's oscillators (pulse, square, triangle) or
white noise, some of it crushed to a few bits or played at a low sample rate, the way an old console would.`,
  dark && `The dungeon-synth tracks play the samples that ship with Strudel: [VCSL](https://github.com/sgossner/VCSL) (CC0) for the recorders,
ocarina, harp, psaltery, glass, bells and most of the percussion; General MIDI soundfonts (FluidR3_GM where there is one)
for the strings, brass, woodwinds, choir, organ, harpsichord and music box; the TR-808 and TR-909 drum machines for the
kick, toms and ticks; and a few of the Dirt-Samples (crows, wind, insects).`
].filter(Boolean).join('\n\n');
const md = `# Music

Eleven tracks, the main menu and one per chapter. They share one step, d up to a, which the menu plays first and
every chapter picks up in its own key.

${styles}

Each track is a [Strudel](https://strudel.cc) sketch in \`strudel/\`. Open a link below, press **ctrl+enter** to play,
edit, press it again; **ctrl+.** stops.${dark ? ' The first pass through a dungeon-synth track may drop notes while its samples load.' : ''}
To mute a layer, put \`//\` in front of its name in \`stack(...)\` at the bottom of the sketch.

| # | track | what it is | length | open in Strudel | sketch | rendered |
|---|---|---|---|---|---|---|
${rows.map((r, i) => `| ${i} | ${r.title} | ${r.info} | ${r.len} s | [play](${r.url}) | [${r.f}](strudel/${r.f}) | ${r.kb ? `[${r.kb} KB](audio/${r.f.replace(/\.js$/, '.ogg')})` : 'not yet'} |`).join('\n')}

## From a sketch to the game

\`\`\`
node music/tools/mix.mjs <folder> --export     # balance every sketch and render it to music/audio/NN-name.ogg
node music/tools/mix.mjs <folder> --only 04 --keep 04 --export   # re-render one track without touching its levels
node music/tools/links.mjs                     # rebuild this file
python3 build.py                               # copies music/audio/*.ogg to dist/music/
\`\`\`

\`<folder>\` is any folder where \`npm i @strudel/transpiler playwright-core\` was run; \`mix.mjs\` also needs Chrome and
\`ffmpeg\`. It drives strudel.cc's own engine in a headless Chrome:

- every layer of a sketch is one \`const name = ...\` line with one \`.gain(x)\`. The layer's name gives it a role (kick,
  bass, lead, arp, ...; the tables are at the top of \`mix.mjs\`), and each role has a target level;
- a layer is rendered alone over the four bars where it plays the most, measured, and its gain is scaled to its target;
- the whole track is rendered, and the \`.postgain()\` at the end of the sketch is set so the loudest bar peaks at -1 dBFS;
- with \`--export\` the track's second pass is rendered to a file, so echoes wrap around the loop point.

After editing a sketch by ear, re-render it with \`--keep\` so the tool leaves your levels alone.

The game loops the file of the current chapter (\`src/01_audio.js\`, \`TRACKS\` in \`src/04_levels.js\`). Strudel itself is
not bundled into the game (it is AGPL-3.0): only the rendered audio is.

## Where the sounds come from

${sources}
`;
writeFileSync(join(DIR, 'README.md'), md);
console.log(rows.map(r => `${r.f} ${r.len}s ${r.kb}KB link ${r.url.length}`).join('\n'));
