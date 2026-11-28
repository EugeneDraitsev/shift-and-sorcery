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
      len: Math.round((t.bars * 4) / t.bpm * 60),
      kb: existsSync(ogg) ? Math.round(statSync(ogg).size / 1024) : 0,
    });
  }
}

const rows = [...byStem.values()].sort((a, b) => a.stem.localeCompare(b.stem));
const strudelCount = rows.filter(r => r.source === 'strudel').length;
const chipSynthCount = rows.filter(r => r.source === 'chip').length;

const md = `# Music

Eleven tracks, the main menu and one per chapter. They share one step, d up to a, which the menu plays first and
every chapter picks up in its own key. All eleven tracks are also browsable and playable directly at \`/music/\`
(\`music/index.html\`, copied into \`dist/music/\` on build).

**Chiptune** (all of them): pulse waves, pure triangle hooks, resonant pulse bass, shimmering 12.5% arpeggios, fast
square chord stabs, crisp white-noise drums, and cold atmospheric synth haze. Nothing is sampled: every sound is
synthesized from code.

- **Strudel sketches** (${strudelCount} tracks in \`strudel/\`): open a link below, press **ctrl+enter** to play, edit, press it again; **ctrl+.** stops.
${chipSynthCount ? `- **Atmospheric chiptune tracker** (${chipSynthCount} tracks in \`chip/\`): zero-dependency DSP engine (\`chip/engine.mjs\`) matching \`00-menu.ogg\`'s clean pulse/triangle/bass/drum palette fused with Lustre-inspired starlit frost bells, wide-stereo tremolo synth haze, dotted-eighth delay, and airy FDN reverb.` : ''}

| # | track | what it is | length | play / engine | source | rendered |
|---|---|---|---|---|---|---|
${rows.map((r, i) => `| ${i} | ${r.title} | ${r.info} | ${r.len} s | ${r.url ? `[Strudel](${r.url})` : 'atmo-chip'} | [${r.f}](${r.path}) | ${r.kb ? `[${r.kb} KB](audio/${r.stem}.ogg)` : 'not yet'} |`).join('\n')}

## From code to the game

\`\`\`
node music/chip/render.mjs                     # render music/chip/NN-*.mjs -> music/audio/NN-*.ogg (needs only Node + ffmpeg)
node music/tools/mix.mjs <folder> --export     # balance & render music/strudel/*.js -> music/audio/*.ogg
node music/tools/links.mjs                     # rebuild this file
python3 build.py                               # copies music/audio/*.ogg and music/index.html to dist/music/
\`\`\`

### Atmospheric chiptune tracker (\`music/chip/\`)
- \`music/chip/engine.mjs\` synthesizes DC-free PolyBLEP pulse leads (\`0.25 -> 0.5\` duty sweep matching \`00-menu.ogg\`),
  thin \`0.125\` pulse arps, fast buzzy square chord stabs, snappy resonant SVF pulse bass, cold starlit triangle-bell
  melodies, wide-stereo Lustre-style tremolo synth walls, clean triangle-kick / white-noise drums, dotted-eighth
  ping-pong delay, and airy high-passed cold FDN reverb.
- \`music/chip/render.mjs\` renders two full passes (taking pass 2 so reverb & echo tails wrap seamlessly around the loop),
  normalizes the loudest 4-bar section to -17 dBFS RMS with a -1 dBFS peak limiter (matching the rest of the soundtrack),
  and encodes to \`music/audio/*.ogg\` with \`ffmpeg\`.

### Strudel sketches (\`music/strudel/\`)
\`<folder>\` is any folder where \`npm i @strudel/transpiler playwright-core\` was run; \`mix.mjs\` also needs Chrome and
\`ffmpeg\`. It drives strudel.cc's own engine in a headless Chrome, balances every layer to its role target, and exports
the second pass to \`music/audio/*.ogg\`.

The game loops the file of the current chapter (\`src/01_audio.js\`, \`TRACKS\` in \`src/04_levels.js\`). Strudel itself is
not bundled into the game (it is AGPL-3.0): only the rendered audio is.
`;

writeFileSync(join(DIR, 'README.md'), md);
console.log(rows.map(r => `${r.stem} [${r.source}] ${r.len}s ${r.kb}KB`).join('\n'));

