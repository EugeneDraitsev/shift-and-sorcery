# Development

Source: `src/00_util.js … 11_touch.js` (renderer in `02_gl.js`, enemies in `08_enemies.js`, the Conjurer's spells in
`09_magic.js`, phone controls in `11_touch.js`), `src/template.html` (UI and CSS).

## Build

```
python3 tools/maps.py   # levels are built here -> src/03_maps.js
python3 build.py        # bundles src/*.js + fonts into dist/index.html, copies music/audio/*.ogg + music/index.html to dist/music/ (or `npm run build`)
```

To put the game on itch.io, zip `index.html` and the `music` folder from `dist/` and upload the zip as an HTML project
("This file will be played in the browser").

## Music

Eleven chiptune tracks, the main menu and one per chapter, all built around the same step (the menu hook's d up to a)
and synthesized entirely from code with no samples. See [../music/README.md](../music/README.md) for the full track
list, or open `/music/` on any served build (`music/index.html`) to listen to every track side by side.

- `music/chip/` holds the scores of chapters V and X and the zero-dependency synth that plays them (`engine.mjs`): notes
  typed into a grid of sixteenths, chip voices (pulse, triangle, saw, two-operator FM, bells, a noise kit with key
  clicks and the scratch of a quill), an echo, a hall and a limiter, every layer balanced to its role by measurement.
  `node music/chip/render.mjs` (needs only Node + `ffmpeg`) renders `music/chip/NN-*.mjs` to `music/audio/NN-*.ogg`;
  `node music/chip/lint.mjs <track> --chords` proof-reads a score.
- `music/strudel/` holds the [Strudel](https://strudel.cc) sketches for the remaining tracks; `music/tools/mix.mjs`
  balances and renders them via strudel.cc in headless Chrome (needs `@strudel/transpiler`, `playwright-core`, Chrome,
  and `ffmpeg`).
- The game loops the `.ogg` of the current chapter through a filter, a drive and the volume sliders: the music muffles
  on pause and on death, opens up when you go CAPITAL, and goes dull, at full tempo, whenever time slows (only death
  winds it down like a tape). The old step sequencer and its patterns (`src/01_audio.js`, `M_(...)` in
  `src/04_levels.js`) stay as the fallback for when a file cannot be loaded.

## Deploy

Cloudflare Pages, https://shift-and-sorcery.pages.dev:

- built on Cloudflare's side: the Pages project is connected to the repository (build command `npm run build`, output
  `dist`, production branch `main`). Every push to `main` is built and deployed to production; any other branch is a
  preview at its branch alias (the name in lower case, everything except letters and digits replaced by hyphens, at
  most 28 characters, e.g. `https://my-branch.shift-and-sorcery.pages.dev`), and in a PR Cloudflare posts a comment
  with the link and adds a check;
- by hand: `npm install && npm run deploy` (Cloudflare keys in `.env`, see `.env.example`) or Actions → Build and
  deploy → Run workflow (`npm run gh:secrets` copies the two Cloudflare keys from `.env` into the repository secrets it
  needs);
- `npm run verify:deployment [url]` checks a deployment serves the game and every music track (and, with `dist/` built,
  exactly the local build).

## Playtesting

`tools/playtest.mjs` drives the built game in a headless Chromium (Playwright, software WebGL) through `window.__SH`:

```
node tools/playtest.mjs screens [--mobile]          # every menu screen, desktop or a phone with touch
node tools/playtest.mjs shots 4 c --every 1.2       # a bot plays chapter V as the Conjurer, a screenshot every 1.2 s
node tools/playtest.mjs bot all all --runs 4        # the bot plays every chapter with every letter: clears, times, grades, causes of death
node tools/playtest.mjs mech                        # mechanics checks (pass/fail)
node tools/playtest.mjs touch                       # real touch events on a phone viewport: sticks and the ⇧ button
node tools/playtest.mjs eval "<js>" --shot name     # anything else
```

The bot reads bullet paths and blast rings, so it dodges better than a person and plans worse; treat its numbers as a
difficulty signal. `tools/test-music.mjs` plays through the menu and every chapter and checks the right track is
looping. `window.__SH` exposes debug hooks (`play`, `god`, `sim`, `freeze`, `shiftKey`, `lock`, `tp`, `state`…).
