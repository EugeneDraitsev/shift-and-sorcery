#!/usr/bin/env node
// Renders the tracks written in music/chip/NN-*.mjs to music/audio/NN-*.ogg. Needs only Node and ffmpeg.
//
//   node music/chip/render.mjs                  every track in music/chip/
//   node music/chip/render.mjs --only 05,10     the ones whose file name starts with 05 or 10 (their alternative takes too)
//   node music/chip/render.mjs --levels         also print what every layer was balanced to
//   node music/chip/render.mjs --wav <folder>   also keep the uncompressed renders there
//   node music/chip/render.mjs --solo lead,bass / --mute drums    render only / without these layers (to a .wav only, with --wav)
import { readdirSync, writeFileSync, mkdirSync, rmSync, statSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { tmpdir } from 'node:os';
import { renderTrack, encodeWav } from './engine.mjs';

const HERE = dirname(fileURLToPath(import.meta.url)), AUDIO = join(HERE, '..', 'audio'), args = process.argv.slice(2);
const opt = k => { const i = args.indexOf(k); return i < 0 ? null : args[i + 1]; };
const only = opt('--only')?.split(','), wavDir = opt('--wav'), solo = opt('--solo')?.split(','), mute = opt('--mute')?.split(',');
const files = readdirSync(HERE).filter(f => /^\d\d-.*\.mjs$/.test(f) && (!only || only.some(p => f.startsWith(p)))).sort();
if (!files.length) { console.log('no tracks in music/chip/'); process.exit(0); }
mkdirSync(AUDIO, { recursive: true });
if (wavDir) mkdirSync(wavDir, { recursive: true });

for (const file of files) {
  const t0 = performance.now(), track = (await import(pathToFileURL(join(HERE, file)).href)).default, stem = file.replace(/\.mjs$/, '');
  const r = renderTrack(track, { only: solo, mute }), partial = !!(solo || mute);
  const wav = join(wavDir ?? tmpdir(), `${stem}${partial ? '.' + (solo ?? ['no-' + mute.join('-')]).join('-') : ''}.wav`);
  writeFileSync(wav, encodeWav(r.L, r.R, r.sampleRate));
  let size = '';
  if (!partial) {
    const ogg = join(AUDIO, stem + '.ogg');
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', wav, '-c:a', 'libvorbis', '-q:a', '4', ogg]);
    size = ` -> ${Math.round(statSync(ogg).size / 1024)} KB`;
  }
  if (!wavDir) rmSync(wav);
  const s = r.stats;
  console.log(`${stem.padEnd(22)} ${track.bpm} bpm, ${track.bars} bars, ${r.duration.toFixed(1)} s${size} in ${((performance.now() - t0) / 1000).toFixed(1)} s | mean ${s.meanDb.toFixed(1)} dB, peak ${s.peakDb.toFixed(1)} dB, limiter on ${s.limitedPct}% of it, L/R correlation ${s.correlation}, seam ${s.seam}`);
  console.log(`  every four bars (rms dB): ${s.sectionRmsDb.join(' ')}`);
  if (args.includes('--levels')) for (const l of r.levels) console.log(l.silent ? `  ${l.name.padEnd(14)} silent` : `  ${l.name.padEnd(14)} ${l.role.padEnd(9)} ${l.measure} ${String(l.was).padStart(6)} -> ${String(l.target).padStart(6)} dB  (gain ${l.gainDb > 0 ? '+' : ''}${l.gainDb} dB)`);
}
