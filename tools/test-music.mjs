/** Plays through the menu and every chapter in a headless Chrome and checks the right music track is looping.
 *  usage: node tools/test-music.mjs <folder with node_modules/playwright-core> [url, default http://localhost:5230/] */
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
import { join } from 'node:path';
const [PK, URL_ = 'http://localhost:5230/'] = process.argv.slice(2);
const { chromium } = await import(pathToFileURL(join(PK, 'node_modules', 'playwright-core', 'index.mjs')).href);
const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--autoplay-policy=no-user-gesture-required', '--mute-audio'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const errors = []; page.on('pageerror', e => errors.push(String(e))); page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
await page.goto(URL_); await page.waitForFunction(() => window.__SH && __SH.G.state === 'title', null, { timeout: 30000 });
const mus = () => page.evaluate(() => { const { AU, MUS, TRK, G } = __SH; return { state: G.state, ctx: AU.ctx && AU.ctx.state, file: MUS.cfg && MUS.cfg.file, playing: !!TRK.src, seq: MUS.seq, dur: TRK.src ? +TRK.src.buffer.duration.toFixed(1) : 0, lp: Math.round(MUS.lpT), drive: MUS.drvT, rate: +MUS.rate.toFixed(2), cached: TRK.bufs.size }; });
const until = (fn, arg, what) => page.waitForFunction(fn, arg, { timeout: 20000 }).catch(() => { throw new Error('timed out waiting for ' + what); });

await page.click('#mPlay');   // the first real click wakes the audio and the menu track
await until(() => __SH.TRK.src && __SH.MUS.cfg.file.includes('00-menu'), null, 'the menu track');
let m = await mus(); assert.equal(m.ctx, 'running'); assert.equal(m.state, 'select'); assert.equal(m.seq, false); console.log('menu     ', JSON.stringify(m));

await page.keyboard.press('KeyA');   // pick the Assassin: chapter I starts
await until(() => __SH.G.state === 'play' && __SH.TRK.src && __SH.MUS.cfg.file.includes('01-hamlet') && __SH.MUS.lpT > 5000, null, 'chapter I music, unmuffled');
m = await mus(); assert.equal(m.lp, 6500); console.log('chapter I', JSON.stringify(m));
const beats = await page.evaluate(async () => { let n = 0, was = 0; const t0 = performance.now(); while (performance.now() - t0 < 2500) { const b = __SH.MUS.beat; if (b > was + .3) n++; was = b; await new Promise(r => requestAnimationFrame(r)); } return n; });
assert.ok(beats >= 3 && beats <= 6, `the picture should pulse at 108 bpm: ${beats} beats in 2.5 s`);

await page.evaluate(() => __SH.god(true));
await page.keyboard.down('ShiftLeft');   // CAPITAL: the filter opens, a little drive; time crawls for the Assassin, and the music keeps its tempo
await until(() => __SH.P.upper && __SH.MUS.lpT > 8000, null, 'the CAPITAL mix');
m = await mus(); assert.equal(m.drive, 0.12); assert.equal(m.rate, 1, 'slow motion must not slow the track'); console.log('CAPITAL  ', JSON.stringify(m));
await page.keyboard.up('ShiftLeft');
// the Conjurer's CAPITAL is the same mix: her raised pen must not muffle the music the way a pause does
await page.evaluate(() => { __SH.play(0, 'c'); __SH.god(true); });
await page.keyboard.down('ShiftLeft');
await until(() => __SH.P.upper && __SH.G.inc && __SH.MUS.lpT > 8000, null, "the Conjurer's CAPITAL mix");
m = await mus(); assert.equal(m.drive, 0.12); assert.equal(m.rate, 1); console.log('CAPITAL c', JSON.stringify(m));
await page.keyboard.up('ShiftLeft');
await page.keyboard.press('Escape');     // pause: muffled
await until(() => __SH.G.state === 'paused' && __SH.MUS.lpT === 380, null, 'the paused mix');
console.log('paused   ', JSON.stringify(await mus()));

for (let i = 1; i <= 10; i++) {   // every chapter through the chapter list
  if ((await mus()).state === 'paused') await page.click('#pIssues'); else { await page.keyboard.press('Escape'); await page.click('#pIssues'); }
  await until(() => __SH.G.state === 'issues', null, 'the chapter list');
  await page.keyboard.press('Digit' + (i % 10));
  const name = await page.evaluate(i => __SH.LEVELS[i - 1].music.file, i);
  await until(name => __SH.G.state === 'play' && __SH.TRK.src && __SH.MUS.cfg.file === name, name, name);
  m = await mus(); assert.ok(m.dur > 40 && m.dur < 95, name + ' length ' + m.dur); assert.ok(m.cached <= 4, 'too many decoded tracks kept: ' + m.cached);
  console.log(String(i).padStart(2), name.padEnd(32), m.dur + ' s', 'cached ' + m.cached);
  await page.evaluate(() => __SH.god(true));
}
// a file that cannot be loaded falls back to the synthesized music
await page.evaluate(() => { const cfg = { ...__SH.LEVELS[0].music, file: 'music/missing.ogg' }; __SH.musPlay(cfg); });
await until(() => !__SH.TRK.src && __SH.MUS.seq === true && __SH.MUS.step > 4, null, 'the synthesized fallback');
console.log('fallback  sequencer running, step', await page.evaluate(() => __SH.MUS.step));
const real = errors.filter(e => !/missing\.ogg|404/.test(e));
assert.deepEqual(real, [], 'page errors');
console.log('ok');
await browser.close();
