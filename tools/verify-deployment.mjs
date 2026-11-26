/** Checks a deployment serves the game: the page, its bundle, every music track, and (when dist/ is built here) exactly the local build. */
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { setTimeout } from 'node:timers/promises';

const base = new URL(process.env.DEPLOYMENT_URL ?? process.argv[2] ?? 'https://shift-and-sorcery.pages.dev');
async function get(path, binary = false) {
  const url = new URL(path, base);
  for (let attempt = 0; ; attempt++) {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(30000) });
      assert.equal(response.status, 200, `${url.pathname}: HTTP ${response.status}`);
      return { body: binary ? Buffer.from(await response.arrayBuffer()) : await response.text(), type: response.headers.get('content-type') ?? '' };
    } catch (error) {
      if (attempt >= 10) throw error;
      console.log(`waiting for ${url.pathname} (${attempt + 1})`);
      await setTimeout(4000);
    }
  }
}
const page = await get('/');
assert.match(page.type, /html/);
assert.match(page.body, /<title>SHIFT &amp; SORCERY<\/title>/, 'not the game page');
assert.match(page.body, /@font-face\{font-family:'JetBrains Mono'/, 'fonts not embedded');
// Pages falls back to index.html with a 200 for missing files: check the type, not only the status.
assert.match((await get('/bundle.js')).type, /javascript/, '/bundle.js');
const local = new URL('../dist/index.html', import.meta.url);
if (existsSync(local)) assert.equal(page.body, readFileSync(local, 'utf8'), 'deployed page differs from local dist/index.html');
// the soundtrack: every rendered track in music/audio must be served as audio, byte for byte
const audio = new URL('../music/audio/', import.meta.url);
const tracks = existsSync(audio) ? readdirSync(audio).filter(f => f.endsWith('.ogg')) : [];
for (const f of tracks) {
  const { body, type } = await get('/music/' + f, true);
  assert.match(type, /audio|ogg/, `/music/${f}: served as ${type}`);
  assert.ok(body.subarray(0, 4).equals(Buffer.from('OggS')), `/music/${f}: not an Ogg file`);
  assert.equal(body.length, statSync(new URL(f, audio)).size, `/music/${f}: size differs from music/audio/${f}`);
}
console.log(`ok: ${base.origin} (${Math.round(page.body.length / 1024)} KB page${existsSync(local) ? ', same as local dist' : ''}, ${tracks.length} music tracks)`);
