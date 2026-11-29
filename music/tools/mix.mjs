// Balances and renders the Strudel sketches in music/strudel, using strudel.cc's own engine in a headless Chrome.
//
//   node music/tools/mix.mjs <dir with node_modules of @strudel/transpiler and playwright-core> [options]
//     --only 02,03     only the sketches whose file name starts with one of these
//     --keep 00,01     do not touch the layer gains of these (only set the master volume)
//     --export         also render each track (its second pass, so reverb tails wrap around the loop) to music/audio/*.ogg,
//                      brought up to a common loudness (its loudest four bars at -17 dBFS rms) through a limiter
//     --probe a,b,c    print what strudel.cc knows about these sounds (soundfont recordings, sample counts) and exit
//
// How it balances: every layer of a sketch is one `const name = ...gain(x)...` line. Each name has a role below
// (kick, lead, pad, ...), each role a target level. A layer is rendered alone over the four bars where it plays
// the most, measured, and its gain is scaled to hit the target. Then the whole track is rendered, and the master
// .postgain() at the end of the sketch is set so the loudest bar peaks at -1 dBFS.
// A sketch built on widely recorded samples can say `// stereo width .6` on a line of its own: the exported file
// then keeps that much of the difference between left and right (1 = as recorded, 0 = mono).
import { pathToFileURL, fileURLToPath } from 'node:url';
import { readFileSync, writeFileSync, mkdirSync, readdirSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { tmpdir } from 'node:os';

const args = process.argv.slice(2), PK = args[0];
const opt = k => { const i = args.indexOf(k); return i < 0 ? null : args[i + 1]; };
const only = opt('--only')?.split(','), keep = (opt('--keep') || '').split(',').filter(Boolean), probe = opt('--probe');
const HERE = dirname(fileURLToPath(import.meta.url)), SK = join(HERE, '..', 'strudel'), AUDIO = join(HERE, '..', 'audio');
const imp = p => import(pathToFileURL(join(PK, 'node_modules', p)).href);

// role -> [what to measure, target in dBFS]. "peak" for single hits, "rms" for anything that sustains or repeats
const TARGET = {
  kick: ['peak', -4.5], pulse: ['peak', -12], doom: ['peak', -8], frame: ['peak', -15], ticks: ['peak', -22], clock: ['peak', -14], fills: ['peak', -5.5],
  gong: ['peak', -8.5], timp: ['peak', -9], toll: ['peak', -13], bell: ['peak', -15], keys: ['peak', -22], quill: ['peak', -16],
  anvil: ['peak', -11], fx: ['peak', -14], far: ['peak', -20], stab: ['peak', -9], creature: ['peak', -11], dust: ['peak', -10],
  riser: ['rms', -31], drone: ['rms', -24], sub: ['rms', -21.5], bass: ['rms', -21], pad: ['rms', -26], hook: ['rms', -27.5],
  lead: ['rms', -22.5], second: ['rms', -27], ostinato: ['rms', -23.5], arp: ['rms', -28], glass: ['rms', -31], riff: ['rms', -23],
  wind: ['rms', -36], hiss: ['rms', -54], rumble: ['rms', -34], bed: ['rms', -29], lows: ['rms', -30]
};
// layer name -> role. A name that is not here keeps the gain it was written with
const ROLE = {
  heart: 'kick', kick: 'kick', pulse: 'pulse', doom: 'doom', steps: 'doom', ritual: 'frame', frame: 'frame', taiko: 'frame', ticks: 'ticks', clock: 'clock',
  fills: 'fills', gong: 'gong', boom: 'gong', timp: 'timp', toll: 'toll', chime: 'toll', bell: 'bell', keys: 'keys', quill: 'quill',
  anvil: 'anvil', clank: 'fx', picks: 'fx', sparkle: 'fx', snicker: 'fx', creak: 'far', swap: 'fx', bones: 'riff', pebbles: 'ticks', drips: 'bell', bubbles: 'bell',
  crows: 'creature', crickets: 'keys', dust: 'dust', riser: 'riser', bellows: 'riser',
  drone: 'drone', pedal: 'drone', sub: 'sub', bass: 'bass', tuba: 'stab', bassoon: 'stab', pizz: 'ostinato', cello: 'ostinato', toccata: 'ostinato', figure: 'ostinato',
  choir: 'pad', whispers: 'pad', strings: 'pad', organ: 'pad', chant: 'pad', box: 'hook', calls: 'second', horn: 'lead', violin: 'lead', flute: 'lead',
  solo: 'lead', recorder: 'lead', reed: 'lead', koto: 'lead', brass: 'lead', ghost: 'second', pipe: 'second', ocarina: 'second', answer: 'second', breath: 'second',
  shimmer: 'arp', harp: 'arp', glass: 'glass', bowed: 'glass', goblins: 'riff', wind: 'wind', hiss: 'hiss', rumble: 'rumble',
  stops: 'bed', lows: 'lows'
};

// the same for a sketch whose second line says it is a chiptune: fewer, drier, louder voices, so the levels differ
const CHIP_TARGET = {
  kick: ['peak', -6], snare: ['peak', -7.5], hat: ['peak', -15], toms: ['peak', -8], crash: ['peak', -13], roll: ['peak', -9], riser: ['rms', -28],
  bass: ['rms', -18.5], lead: ['rms', -19.5], second: ['rms', -25], arp: ['rms', -27], stabs: ['rms', -24.5], hook: ['rms', -22],
  riff: ['rms', -23], perc: ['peak', -13]
};
const CHIP_ROLE = { kick: 'kick', snare: 'snare', hat: 'hat', crash: 'crash', toms: 'toms', roll: 'roll', riser: 'riser',
  bass: 'bass', lead: 'lead', shadow: 'second', echo: 'second', arp: 'arp', stabs: 'stabs', box: 'hook',
  keys: 'hat', stomp: 'toms', fuse: 'riser', blips: 'perc', chime: 'hook', figure: 'riff', anvil: 'perc', picks: 'perc', clock: 'perc', ding: 'perc' };

const LOUD = -17;   // dBFS rms of a rendered track's loudest four bars
const GAIN = /\.gain\((\d*\.?\d+)\)/g, MASTER = /\n\.postgain\(([\d.]+)\)\s*$/;
const { transpiler } = await imp('@strudel/transpiler/dist/index.mjs');
// the sketch as a function body that returns its layers, every numeric .gain(x) turned into .gain(G(i, x))
function toBody(code) {
  const i = code.lastIndexOf('\nstack('); if (i < 0) throw new Error('no final stack(');
  const names = code.slice(i + 7, code.indexOf('\n)', i)).split(',').map(s => s.trim()).filter(Boolean);
  // the leading ; matters: without it the object literal would be parsed as a call on the line above
  let { output } = transpiler(code.slice(0, i) + '\n;({' + names.join(', ') + '});\n', { addReturn: true });
  const gains = []; let k = 0;
  output = output.replace(GAIN, (all, v, pos) => { const mm = [...output.slice(0, pos).matchAll(/const (\w+) =/g)].pop(); gains.push({ i: k, layer: mm ? mm[1] : '?', value: +v }); return `.gain(G(${k++}, ${v}))`; });
  return { body: output, names, gains };
}
const fmt = v => String(+v.toPrecision(2)).replace(/^0\./, '.');
const db = v => 20 * Math.log10(v);

const { chromium } = await imp('playwright-core/index.mjs');
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const page = await browser.newPage();
page.on('pageerror', e => console.log('  [page error]', String(e).slice(0, 200)));
await page.goto('https://strudel.cc/', { waitUntil: 'load' });
await page.waitForFunction(() => typeof renderPatternAudio === 'function' && typeof soundMap !== 'undefined' && Object.keys(soundMap.get()).length > 1000, null, { timeout: 60000 });
await page.evaluate(() => {
  // Strudel's own offline renderer ends by "downloading" a WAV: catch the blob instead
  window.__render = async (pattern, cps, begin, end, wantWav) => {
    const oc = URL.createObjectURL, ok = HTMLAnchorElement.prototype.click; let blob = null;
    URL.createObjectURL = b => { blob = b; return 'blob:captured'; };
    HTMLAnchorElement.prototype.click = function () { if (this.download) return; return ok.call(this); };
    // now and then Strudel is still putting its live audio context back after the previous render: wait and try again
    try { for (let attempt = 0; ; attempt++) { try { blob = null; await renderPatternAudio(pattern, cps, begin, end, 48000, 1024, false, 'x'); break; } catch (e) { if (attempt >= 4) throw e; await new Promise(r => setTimeout(r, 500)); } } }
    finally { URL.createObjectURL = oc; HTMLAnchorElement.prototype.click = ok; }
    await new Promise(r => setTimeout(r, 80));
    if (!blob) throw new Error('nothing rendered');
    const bytes = await blob.arrayBuffer();
    if (wantWav) { const u = new Uint8Array(bytes); let s = ''; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(s); }
    const ab = await new OfflineAudioContext(2, 1, 48000).decodeAudioData(bytes), L = ab.getChannelData(0), R = ab.numberOfChannels > 1 ? ab.getChannelData(1) : L;
    let peak = 0, sum = 0, sd = 0; for (let i = 0; i < L.length; i++) { const l = Math.abs(L[i]), r = Math.abs(R[i]), x = (L[i] + R[i]) / 2, y = (L[i] - R[i]) / 2; if (l > peak) peak = l; if (r > peak) peak = r; sum += x * x; sd += y * y; }
    return { peak, rms: Math.sqrt(sum / L.length), side: Math.sqrt(sd / L.length) };
  };
});

if (probe) {
  console.log(await page.evaluate(names => { const sm = soundMap.get(); return names.map(n => { const e = sm[n]; if (!e) return n + ': MISSING'; const d = e.data || {}; if (d.fonts) return n + ': ' + d.fonts.map((f, i) => i + '=' + f.replace(/^\d+_/, '').replace(/_sf2(_file)?$/, '')).join(' '); const s = d.samples; return n + ': ' + (s ? (Array.isArray(s) ? s.length + ' samples' : 'pitched, ' + Object.keys(s).length + ' notes ' + Object.keys(s).slice(0, 3).join(',') + '..') : d.type); }).join('\n'); }, probe.split(',')));
  await browser.close(); process.exit(0);
}

const files = readdirSync(SK).filter(f => f.endsWith('.js') && (!only || only.some(p => f.startsWith(p)))).sort();
for (const f of files) {
  const path = join(SK, f); let code = readFileSync(path, 'utf8').replace(/\r\n/g, '\n');
  const cps = Function('return ' + /setcpm\(([^)]+)\)/.exec(code)[1])() / 60, kept = keep.some(p => f.startsWith(p));
  const bars = +(/form \((\d+) bars/.exec(code) || [0, 24])[1], chip = /^\/\/ chiptune/m.test(code), roles = chip ? CHIP_ROLE : ROLE, targets = chip ? CHIP_TARGET : TARGET;
  const width = Math.min(1, +(/^\/\/ stereo width ([\d.]+)/m.exec(code) || [0, 1])[1]);
  const { body, names, gains } = toBody(code);
  await page.evaluate(body => { window.__factory = new Function('G', 'setcpm', body); }, body);
  const build = ov => page.evaluate(ov => { window.__set = window.__factory((i, d) => (ov[i] ?? d), () => { }); }, ov);
  const solo = name => page.evaluate(async ({ name, cps, bars }) => {
    const p = window.__set[name]; let best = 0, n = 0;
    for (let a = 0; a < bars; a += 4) { const c = p.queryArc(a, a + 4).filter(h => h.hasOnset()).length; if (c > n) { n = c; best = a; } }
    return n ? { ...(await window.__render(p, cps, best, best + 4)), bar: best + 1 } : null;
  }, { name, cps, bars });
  const ov = {}, log = {};
  console.log(`\n${f}  (${Math.round(cps * 240)} bpm, ${bars} bars, ${gains.length} layers${chip ? ', chiptune levels' : ''})`);
  if (!kept) for (let pass = 0; pass < 2; pass++) {
    await build(ov);
    for (const g of gains) {
      const role = roles[g.layer], t = targets[role]; if (!t) { log[g.layer] = 'no role, kept'; continue; }
      const r = await solo(g.layer); if (!r || !r.peak) { log[g.layer] = 'silent!'; continue; }
      const now = db(t[0] === 'peak' ? r.peak : r.rms), cur = ov[g.i] ?? g.value, next = Math.min(14, Math.max(.01, cur * 10 ** ((t[1] - now) / 20)));
      if (Math.abs(t[1] - now) > .5) ov[g.i] = +fmt(next);
      log[g.layer] = `${role} ${t[0]} ${now.toFixed(1)} -> ${t[1]}  gain ${fmt(g.value)} -> ${fmt(ov[g.i] ?? cur)}`;
    }
  }
  await build(ov);
  const PG = .35, secs = await page.evaluate(async ({ cps, PG, bars }) => { const p = stack(...Object.values(window.__set)).postgain(PG), out = []; for (let a = 0; a < bars; a += 4) out.push(await window.__render(p, cps, a, a + 4)); return out; }, { cps, PG, bars });
  const truePeak = Math.max(...secs.map(s => db(s.peak))) - db(PG), master = Math.min(1, Math.floor(10 ** ((-1 - truePeak) / 20) * 100) / 100);
  let k = 0; code = code.replace(GAIN, (all, v) => { const nv = ov[k++]; return nv === undefined ? all : `.gain(${fmt(nv)})`; });
  if (!MASTER.test(code)) throw new Error(f + ': no .postgain() at the end');
  code = code.replace(MASTER, `\n.postgain(${fmt(master)})\n`); writeFileSync(path, code);
  for (const [n, l] of Object.entries(log)) console.log(`  ${n.padEnd(10)} ${l}`);
  // loudness counts what is in the sides too (next to nothing in a chiptune, half of a piano recorded with two microphones)
  const levels = secs.map(s => db(Math.hypot(s.rms, width * s.side)) - db(PG) + db(master)), loud = Math.max(...levels);
  console.log(`  mix: loudest bar peaks at ${truePeak.toFixed(1)} dB before the master -> master ${fmt(master)}; level by section (rms dB): ${levels.map(v => v.toFixed(0)).join(' ')}`);
  if (args.includes('--export')) {
    mkdirSync(AUDIO, { recursive: true });
    const b64 = await page.evaluate(async ({ cps, master, bars }) => window.__render(stack(...Object.values(window.__set)).postgain(master), cps, bars, 2 * bars, true), { cps, master, bars });
    const wav = join(tmpdir(), `sas-${f}.wav`), ogg = join(AUDIO, f.replace(/\.js$/, '.ogg')); writeFileSync(wav, Buffer.from(b64, 'base64'));
    // mastering: every track's loudest section lands at the same level (a dense track is turned down, a sparse one up);
    // the limiter catches the drum hits that would clip
    const boost = Math.min(6, Math.max(-12, LOUD - loud));
    const fx = [width < 1 ? `extrastereo=m=${width}:c=0` : '', Math.abs(boost) > .3 ? `volume=${boost.toFixed(1)}dB,alimiter=limit=0.89:attack=5:release=60:level=disabled` : ''].filter(Boolean), af = fx.length ? ['-af', fx.join(',')] : [];
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', wav, ...af, '-c:a', 'libvorbis', '-q:a', '3', ogg]); rmSync(wav);
    console.log(`  rendered ${ogg.split(/[\\/]/).slice(-3).join('/')}  ${(readFileSync(ogg).length / 1024).toFixed(0)} KB, ${(bars / cps).toFixed(1)} s, mastered ${boost >= 0 ? '+' : ''}${boost.toFixed(1)} dB`);
  }
}
await browser.close();
