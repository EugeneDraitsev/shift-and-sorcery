/** Checks a deployment serves the game: the page, its bundle, and (when dist/ is built here) exactly the local build. */
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { setTimeout } from 'node:timers/promises';

const base = new URL(process.env.DEPLOYMENT_URL ?? process.argv[2] ?? 'https://shift-and-sorcery.pages.dev');
async function get(path) {
  const url = new URL(path, base);
  for (let attempt = 0; ; attempt++) {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(20000) });
      assert.equal(response.status, 200, `${url.pathname}: HTTP ${response.status}`);
      return { body: await response.text(), type: response.headers.get('content-type') ?? '' };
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
console.log(`ok: ${base.origin} (${Math.round(page.body.length / 1024)} KB page${existsSync(local) ? ', same as local dist' : ''})`);
