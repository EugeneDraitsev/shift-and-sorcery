#!/usr/bin/env node
// Renders multi-chip compositions in music/chip/NN-*.mjs to music/audio/NN-*.ogg.
// Zero npm dependencies — needs only Node.js and ffmpeg.
//
// Usage:
//   node music/chip/render.mjs             # render all tracks in music/chip/
//   node music/chip/render.mjs --only 05   # render only tracks starting with 05
//   node music/chip/render.mjs --wav       # also keep .wav in /tmp for inspection

import { readdirSync, writeFileSync, mkdirSync, rmSync, statSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { tmpdir } from 'node:os';
import { renderTrack, encodeWav } from './engine.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const AUDIO_DIR = join(HERE, '..', 'audio');
const args = process.argv.slice(2);
const onlyIdx = args.indexOf('--only');
const only = onlyIdx >= 0 ? args[onlyIdx + 1].split(',') : null;
const keepWav = args.includes('--wav');

const files = readdirSync(HERE)
  .filter(f => /^\d\d-.*\.mjs$/.test(f) && (!only || only.some(p => f.startsWith(p))))
  .sort();

if (!files.length) {
  console.log('No track files found in music/chip/');
  process.exit(0);
}

mkdirSync(AUDIO_DIR, { recursive: true });

for (const file of files) {
  const t0 = performance.now();
  const mod = await import(pathToFileURL(join(HERE, file)).href);
  const track = mod.default;
  const result = renderTrack(track, {
    sampleRate: 48000,
    passes: 2,
    targetLoudDb: track.targetLoudDb ?? -17.0,
  });

  const wavBytes = encodeWav(result.L, result.R, result.sampleRate);
  const wavPath = join(tmpdir(), `sas-chip-${file.replace(/\.mjs$/, '.wav')}`);
  const oggName = file.replace(/\.mjs$/, '.ogg');
  const oggPath = join(AUDIO_DIR, oggName);
  writeFileSync(wavPath, wavBytes);

  execFileSync('ffmpeg', [
    '-y', '-loglevel', 'error',
    '-i', wavPath,
    '-c:a', 'libvorbis', '-q:a', '4',
    oggPath,
  ]);
  if (!keepWav) rmSync(wavPath);

  const kb = Math.round(statSync(oggPath).size / 1024);
  const dt = ((performance.now() - t0) / 1000).toFixed(2);
  console.log(
    `${oggName.padEnd(24)} ${track.bpm} bpm, ${track.bars} bars (${result.duration.toFixed(1)} s) -> ${kb} KB in ${dt}s` +
    ` | mean ${result.stats.meanDb.toFixed(1)} dB, peak ${result.stats.peakDb.toFixed(1)} dB, sections [${result.stats.sectionRmsDb.join(' ')}]`
  );
}
