// Writes music/README.md: one row per track across music/strudel (*.js) and music/chip (*.mjs).
//   node music/tools/links.mjs
import { readFileSync, readdirSync, writeFileSync, existsSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const DIR = join(dirname(fileURLToPath(import.meta.url)), '..');
const SK = join(DIR, 'strudel');
const CHIP = join(DIR, 'chip');
const link = code => 'https://strudel.cc/#' + encodeURIComponent(Buffer.from(code, 'utf8').toString('base64'));

const byStem = new Map();

if (existsSync(SK)) {
  for (const f of readdirSync(SK).filter(f => f.endsWith('.js')).sort()) {
    const stem = f.replace(/\.js$/, '');
    const code = readFileSync(join(SK, f), 'utf8').replace(/\r\n/g, '\n'), lines = code.split('\n');
    const ogg = join(DIR, 'audio', stem + '.ogg');
    const bars = +(/form \((\d+) bars/.exec(code) || [0, 24])[1];
    const cpm = Function('return ' + /setcpm\(([^)]+)\)/.exec(code)[1])();
    byStem.set(stem, {
      stem,
      source: 'strudel',
      f,
      path: `strudel/${f}`,
      title: lines[0].replace('// SHIFT & SORCERY - ', ''),
      info: lines[1].replace('// ', ''),
      url: link(code),
      len: Math.round(bars / cpm * 60),
      kb: existsSync(ogg) ? Math.round(statSync(ogg).size / 1024) : 0,
    });
  }
}

if (existsSync(CHIP)) {
  for (const f of readdirSync(CHIP).filter(f => /^\d\d-.*\.mjs$/.test(f)).sort()) {
    const stem = f.replace(/\.mjs$/, '');
    const mod = await import(pathToFileURL(join(CHIP, f)).href);
    const t = mod.default;
    const ogg = join(DIR, 'audio', stem + '.ogg');
    byStem.set(stem, {
      stem,
      source: 'chip',
      f,
      path: `chip/${f}`,
      title: t.title,
      info: t.info,
      url: null,
      len: Math.round((t.bars * (t.beatsPerBar ?? 4)) / t.bpm * 60),
      kb: existsSync(ogg) ? Math.round(statSync(ogg).size / 1024) : 0,
    });
  }
}

const rows = [...byStem.values()].sort((a, b) => a.stem.localeCompare(b.stem));
const strudelCount = rows.filter(r => r.source === 'strudel').length;
const chipCount = rows.filter(r => r.source === 'chip').length;
const row = (r, n) => `| ${n} | ${r.title} | ${r.info} | ${r.len} s | ${r.url ? `[Strudel](${r.url})` : 'chip engine'} | [${r.f}](${r.path}) | ${r.kb ? `[${r.kb} KB](audio/${r.stem}.ogg)` : 'not yet'} |`;

const md = `# Music

Eleven tracks, the main menu and one per chapter. They share one step, d up to a, which the menu plays first and
every chapter picks up in its own key. All of them can be played side by side at \`/music/\` (\`music/index.html\`,
copied into \`dist/music/\` on build), through the game's own filters.

**Chiptune** (ten of them): pulse waves, triangles, noise, and in the chapters written for the chip engine the
two-operator FM of an AdLib card, bells, and percussion made of the chapter's own world (a keyboard in V): the game is
drawn in text, so the music sounds like the machines text ran on. Nothing in them is sampled: every sound is synthesized from code.

**Chapter IX** is the exception: a piece for recorded instruments (a grand piano, a bowed psaltery, an alto recorder, a
harp, a pipe organ), written as code like the rest and played by Strudel, with the typing, the typewriter's bell and a
square wave of the other chapters in the room. The piano is the Salamander Grand Piano V3 by Alexander Holm (CC BY 3.0);
everything else recorded comes from the Versilian Community Sample Library (CC0).

- **Strudel sketches** (${strudelCount} tracks in \`strudel/\`): open a link below, press **ctrl+enter** to play, edit, press it again; **ctrl+.** stops.
- **Scores for the chip engine** (${chipCount} tracks in \`chip/\`): notes typed into a grid of sixteenths, one line per bar, synthesized by \`chip/engine.mjs\`.

| # | track | what it is | length | play / engine | source | rendered |
|---|---|---|---|---|---|---|
${rows.map((r, i) => row(r, i)).join('\n')}

## From code to the game

\`\`\`
node music/chip/lint.mjs 05-arcane-wards --chords   # proof-read a score: clashes, collisions, the harmony bar by bar
node music/chip/render.mjs --levels            # music/chip/NN-*.mjs -> music/audio/NN-*.ogg (needs only Node + ffmpeg)
node music/tools/mix.mjs <folder> --export     # balance & render music/strudel/*.js -> music/audio/*.ogg
node music/tools/links.mjs                     # rebuild this file
python3 build.py                               # copies music/audio/*.ogg and music/index.html to dist/music/
\`\`\`

### The chip engine (\`music/chip/\`)
- A track is a module: tempo, bars, and channels whose \`bars\` are strings, one token per sixteenth
  (\`C5\` a note, \`-\` hold, \`.\` rest, \`C4,Eb4,G4\` a chord, \`A4>C5\` a slide, \`C5+D5\` a split step, \`!\` \`_\` louder and softer, \`*\` staccato).
- \`engine.mjs\` has the voices (band-limited pulse with duty sweeps and pulse-width modulation, triangle, saws, two-operator
  FM, the menu's resonant pulse bass, a bell made of partials, plucked strings, a noise kit with key clicks and a
  typewriter bell), a dotted-eighth ping-pong echo, a sixteen-line feedback-delay hall and a look-ahead limiter.
- Nobody mixes by ear: every layer has a role (lead, bass, arp, kick, ...) and is brought to that role's level, the same
  targets \`tools/mix.mjs\` balances the Strudel sketches to. The loudest four bars of a track land at -17 dBFS rms like the others.
- \`render.mjs\` renders two passes and keeps the second, so the echoes and the hall of the last bar are already
  sounding in the first: the loop has no seam. Everything random is seeded, so a render is reproducible.
- \`lint.mjs\` reads a score for what the ear would catch: two layers a semitone apart for an eighth note or longer,
  two tunes on the same note, and (\`--chords\`) which notes sound over which bass note on every beat.

### Strudel sketches (\`music/strudel/\`)
\`<folder>\` is any folder where \`npm i @strudel/transpiler playwright-core\` was run; \`mix.mjs\` also needs Chrome and
\`ffmpeg\`. It drives strudel.cc's own engine in a headless Chrome, balances every layer to its role target, and exports
the second pass to \`music/audio/*.ogg\`. A sketch can say \`// stereo width .6\` to bring in the sides of widely
recorded samples (chapter IX's piano) in the exported file.

The game loops the file of the current chapter (\`src/01_audio.js\`, \`TRACKS\` in \`src/04_levels.js\`). Strudel itself is
not bundled into the game (it is AGPL-3.0): only the rendered audio is.
`;

writeFileSync(join(DIR, 'README.md'), md);
console.log(rows.map(r => `${r.stem} [${r.source}] ${r.len}s ${r.kb}KB`).join('\n'));
