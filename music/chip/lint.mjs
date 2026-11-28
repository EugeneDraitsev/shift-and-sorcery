#!/usr/bin/env node
// Reads a track the way a proof-reader reads a score, since nobody can hear it while it is being written:
//   node music/chip/lint.mjs 05-arcane-wards [--chords]
// - clashes: two layers holding notes a semitone (or a major seventh) apart for an eighth note or longer
// - collisions: two melodic layers on the very same note at once
// - the range of every layer
// - with --chords: bar by bar, the bass note and the pitch classes sounding on each beat
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { parseBars } from './engine.mjs';

const HERE = dirname(fileURLToPath(import.meta.url)), args = process.argv.slice(2), stem = args.find(a => !a.startsWith('--'));
if (!stem) { console.log('usage: node music/chip/lint.mjs <track file name without .mjs> [--chords]'); process.exit(1); }
const track = (await import(pathToFileURL(join(HERE, stem.replace(/\.mjs$/, '') + '.mjs')).href)).default;
const NAMES = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'], name = m => NAMES[m % 12] + (Math.floor(m / 12) - 1);
const GRID = 48, BEATS = track.beatsPerBar ?? 4;   // positions per bar, fine enough for sixteenths, triplets and split steps
const at = (bar, pos) => `${bar + 1}:${(pos / GRID * BEATS + 1).toFixed(2)}`;

const layers = track.channels.map(ch => {
  const spb = ch.stepsPerBar ?? track.stepsPerBar ?? 16, k = GRID / spb;
  const notes = parseBars(ch.bars, spb, ch.id).flatMap(e => e.midis.map(m => ({ m: m + (ch.transpose ?? 0), a: Math.round(e.step * k), b: Math.round((e.step + e.durSteps * (e.stac ? 0.5 : 1)) * k) })));
  return { id: ch.id, notes, melodic: ch.role === 'lead' || ch.role === 'second' || ch.role === 'solo' || ch.role === 'hook' };
});

let problems = 0;
for (const l of layers) {
  if (!l.notes.length) { console.log(`${l.id.padEnd(10)} silent`); continue; }
  const ms = l.notes.map(n => n.m);
  console.log(`${l.id.padEnd(10)} ${String(l.notes.length).padStart(5)} notes, ${name(Math.min(...ms))} to ${name(Math.max(...ms))}`);
}
for (let i = 0; i < layers.length; i++) for (let j = i + 1; j < layers.length; j++) {
  const A = layers[i], B = layers[j];
  let q = 0;
  for (const x of A.notes) {
    while (q < B.notes.length && B.notes[q].b <= x.a) q++;
    for (let k = q; k < B.notes.length && B.notes[k].a < x.b; k++) {
      const y = B.notes[k], over = Math.min(x.b, y.b) - Math.max(x.a, y.a), iv = Math.abs(x.m - y.m) % 12, start = Math.max(x.a, y.a);
      if (over >= GRID / 8 && (iv === 1 || iv === 11)) { problems++; console.log(`  clash     ${at(Math.floor(start / GRID), start % GRID).padEnd(8)} ${A.id} ${name(x.m)} against ${B.id} ${name(y.m)} for ${(over / GRID * 16).toFixed(1)} sixteenths`); }
      else if (over >= GRID / 16 && x.m === y.m && A.melodic && B.melodic) { problems++; console.log(`  collision ${at(Math.floor(start / GRID), start % GRID).padEnd(8)} ${A.id} and ${B.id} both on ${name(x.m)}`); }
    }
  }
}
console.log(problems ? `${problems} to look at (a clash can be meant: a suspension, a pedal)` : 'no clashes');

if (args.includes('--chords')) {
  const bass = layers.find(l => l.id === 'bass');
  for (let bar = 0; bar < track.bars; bar++) {
    const cells = [];
    for (let beat = 0; beat < BEATS; beat++) {
      const a = bar * GRID + beat * GRID / BEATS, b = a + GRID / BEATS, weight = new Map();
      for (const l of layers) for (const n of l.notes) { const o = Math.min(n.b, b) - Math.max(n.a, a); if (o > 0) weight.set(n.m % 12, (weight.get(n.m % 12) ?? 0) + o); }
      const low = bass ? bass.notes.filter(n => n.a < b && n.b > a).sort((x, y) => (Math.min(y.b, b) - Math.max(y.a, a)) - (Math.min(x.b, b) - Math.max(x.a, a)))[0] : null;
      const pcs = [...weight.entries()].filter(([, w]) => w >= GRID / 16).sort((x, y) => y[1] - x[1]).map(([pc]) => NAMES[pc]);
      cells.push(`${low ? NAMES[low.m % 12] : '-'}: ${pcs.join(' ')}`.padEnd(26));
    }
    console.log(String(bar + 1).padStart(3), cells.join('| '));
  }
}
