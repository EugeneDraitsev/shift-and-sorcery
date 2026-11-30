# SHIFT & SORCERY

A Hotline-Miami-style fantasy action game for **GitHub Game Off 2026** (theme: **SHIFT**), drawn entirely in text.

The CAPS LORD and his Symbol Horde have taken the lowercase world. You are one small letter: **a**, **b** or **c**.
There is one rule: **hold ⇧ SHIFT to become a CAPITAL, let go to unleash it.** The Assassin's time crawls and she
blink-strikes through the aim when you let go; the Barbarian goes berserk and quakes the ground when you let go; the
Conjurer picks a word from her book (ZAP, FIRE, ICE, BOOM, VOID), holds up her pen to aim it while the world all but
stops, and casts it when you let go.

Everything on screen is glyphs. A WebGL2 shader re-renders each level every frame as an ASCII grid: the tile map is a
heightfield that the view ray is marched through, so walls, crystal, furniture and stone letters stand up in 2.5D with
parallax, the map floats above an abyss, and the air does Rayleigh scattering (blue scatters ~5.7× more than red, so
depth turns to blue haze and torchlight reddens with distance). On top: per-cell lighting with raymarched shadows,
decals and bloom. Monsters are fat outlined letters, roguelike-style. No images. The sound effects are synthesized with
WebAudio; the soundtrack is written as code (see [Music](#music)).

## Play
Serve `dist/` over http (`python -m http.server --directory dist`, or the deployed site) and open it in a browser with
WebGL2, on a computer (keyboard + mouse) or a phone (touch). Opening `dist/index.html` straight from the disk works too, but a
browser will not load the music files from `file://`, so the game falls back to its old synthesized soundtrack. The splash
is one action (hold ⇧ / tap); chapters and the music and sound sliders sit in its corners. Esc (or II on a phone) pauses.
Volumes and best grades are remembered.

| keyboard + mouse | phone | |
|---|---|---|
| WASD | left thumb: a floating stick | move |
| mouse | right thumb: a floating stick (aim-assist snaps to foes) | aim |
| click (hold to keep striking) | right stick: drag strikes, a tap strikes the nearest foe | strike |
| Space / right click | » | roll (i-frames) |
| hold ⇧ Shift (or Q) | hold ⇧ and drag it to aim | CAPITAL |
| let go of ⇧ | let go of ⇧ | unleash: blink-strike · quake · cast |
| mouse wheel / 1–5 | tap a word in the list | the Conjurer picks her spell |
| R | II → restart | restart |

Being CAPITAL runs on mana: for a and b it drains while you hold ⇧, for c each spell costs its price. Mana regenerates in
lowercase, and kills (steel more than spells) refill it.

**a → A · ASSASSIN.** Dagger; slashes arrows back. ⇧: time crawls; let go to flash through whoever stands between you and the aim (a click while holding blinks at once and chains; with nobody to strike, letting go just lets go).
**b → B · BARBARIAN.** Throws a fan of axes. ⇧: berserk, huge, arrow- and blade-proof, crushes foes and smashes walls (not blast-proof); let go to quake the ground under whoever is near (a click quakes at once).
**c → C · CONJURER.** Crescent moon-blade that flies back to her. ⇧: the world all but stops while she aims the word she has picked; let go to cast it (below).

## The Conjurer's spells
She casts the word you have picked: turn the mouse wheel, press 1–5, or tap or click a word in the list at the bottom of
the screen. The pick is kept from chapter to chapter, and a word learnt in a chapter is picked when it opens. Hold ⇧: the
world nearly stops, she can still walk, and the picked word shows beside her; let go to cast it at the aim. A
quick tap of ⇧ casts at once; so does a click while the pen is up; Esc or right click puts the pen down (it costs 5 once
the word is written). Holding the pen drains a little mana, never below the price of the word, and after 4.5 s it casts by
itself. With nothing the spell would touch, or no mana for the word, the pen goes down for free and says why. She learns
words as the story goes:

| word | learnt in | mana | what it does |
|---|---|---|---|
| ZAP | I | 15 | lightning, from foe to foe |
| FIRE | I | 26 | a ring of fire around her |
| ICE | II | 26 | freezes every foe in sight |
| BOOM | IV | 30 | a falling star at the aim |
| VOID | VIII | 38 | a black hole at the aim |

In the CAPS LORD's fight, CAPS LOCK jams her pen: stuck CAPITAL, her maw inhales arrows, click bites, and they are spat
back when she shrinks again.

## Ten chapters, ten mechanics, ten foes
| # | Chapter | Mechanic | New foe |
|---|---|---|---|
| I | the lowercase hamlet | swinging doors knock foes flat | `g` goblin |
| II | THE CRYSTAL SPIRE | crystal walls you can see through and shatter | `s` skeleton archer |
| III | THE NIGHT WATCH | darkness; going CAPITAL flares and blinds | `h` hobgoblin with a lantern |
| IV | THE DWARVEN FORGE | rune-belts; ⇧ reverses every belt into the lava grinders | `J` jelly → two `j` |
| V | THE ARCANE WARDS | `[abc]` / `[ABC]` wards swap solidity on ⇧ and squish what's inside | `K` shield knight |
| VI | THE ALCHEMIST'S CELLAR | chain-reacting powder kegs | `i` fire imp |
| VII | THE TEMPLE OF HOURS | time moves only when you move, strike or cast | `d` dire wolf |
| VIII | THE CRUMBLING MINES | cracked floor crumbles into chasms | `O` ogre (3 hits or one chasm) |
| IX | THE HAUNTED SCRIPTORIUM | wraiths are invisible in lowercase, ⇧ reveals them | `W` wraith (through shelves) |
| X | THE CAPS LORD | the lich toggles CAPS LOCK: you are stuck CAPITAL and spells are jammed, hold ⇧ to be lowercase and hurt it | the CAPS LORD |

## Build
```
python3 tools/maps.py   # levels are built here -> src/03_maps.js
python3 build.py        # bundles src/*.js + fonts into dist/index.html, copies music/audio/*.ogg + music/index.html to dist/music/ (or `npm run build`)
```
To put the game on itch.io, zip the contents of `dist/` (`index.html` and the `music` folder).

## Music
Eleven chiptune tracks, the main menu and one per chapter, all built around the same step (the menu hook's d up to a)
and synthesized entirely from code with no samples. See [music/README.md](music/README.md) for the full track list, or
open `/music/` on any served build (`music/index.html`) to listen to every track side-by-side.

- `music/chip/` holds the scores of chapters V and X and the zero-dependency synth that plays them (`engine.mjs`): notes typed
  into a grid of sixteenths, chip voices (pulse, triangle, saw, two-operator FM, bells, a noise kit with key clicks and the scratch
  of a quill), an echo, a hall and a limiter, every layer balanced to its role by measurement. `node music/chip/render.mjs` (needs only Node + `ffmpeg`) renders
  `music/chip/NN-*.mjs` to `music/audio/NN-*.ogg`; `node music/chip/lint.mjs <track> --chords` proof-reads a score.
- `music/strudel/` holds the [Strudel](https://strudel.cc) sketches for the remaining tracks; `music/tools/mix.mjs` balances
  and renders them via strudel.cc in headless Chrome (needs `@strudel/transpiler`, `playwright-core`, Chrome, and `ffmpeg`).
- The game loops the `.ogg` of the current chapter through the same filter, drive and volume as before: the music still
  muffles on pause and on death, opens up when you go CAPITAL, and goes dull, at full tempo, whenever time slows (only
  death winds it down like a tape). The old
  step sequencer and its patterns (`src/01_audio.js`, `M_(...)` in `src/04_levels.js`) stay as the fallback for when a
  file cannot be loaded.

## Deploy
Cloudflare Pages, https://shift-and-sorcery.pages.dev:
- built on Cloudflare's side, without GitHub Actions minutes: the Pages project is connected to the repository (Settings → Build →
  Git repository; build command `npm run build`, output `dist`, production branch `main`). Every push to `main` is built and
  deployed to production; any other branch is a preview at its branch alias (the name in lower case, everything except letters and
  digits replaced by hyphens, at most 28 characters, e.g. `https://my-branch.shift-and-sorcery.pages.dev`), and in a PR Cloudflare
  posts a comment with the link and adds a check;
- by hand: `npm install && npm run deploy` (Cloudflare keys in `.env`, see `.env.example`) or Actions → Build and deploy → Run workflow
  (`npm run gh:secrets` copies the two Cloudflare keys from `.env` into the repository secrets it needs);
- `npm run verify:deployment [url]` checks a deployment serves the game and every music track (and, with `dist/` built, exactly the local build).
Source: `src/00_util.js … 11_touch.js` (renderer in `02_gl.js`, AI in `08_enemies.js`, the Conjurer's spells in `09_magic.js`,
phone controls in `11_touch.js`), `src/template.html` (UI/CSS).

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
difficulty signal. `tools/test-music.mjs` plays through the menu and every chapter and checks the right track is looping.
`window.__SH` exposes debug hooks (`play`, `god`, `sim`, `freeze`, `shiftKey`, `lock`, `tp`, `state`…).

Fonts, embedded, each under the SIL Open Font License 1.1: JetBrains Mono (The JetBrains Mono Project Authors), Noto Sans
Runic (The Noto Project Authors), Blankenburg (Peter Wiegel) and EB Garamond (Georg Duffner). The licence and the
copyright notice of each are in `fonts/OFL-*.txt`.
