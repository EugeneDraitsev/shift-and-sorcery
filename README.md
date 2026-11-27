# SHIFT & SORCERY

A Hotline-Miami-style fantasy action game for **GitHub Game Off 2026** (theme: **SHIFT**), drawn entirely in text.

The CAPS LORD and his Symbol Horde have taken the lowercase world. You are one small letter: **a**, **b** or **c**.
**Hold ⇧ SHIFT** and you become a CAPITAL: the Assassin blink-strikes, the Barbarian goes berserk. The Conjurer is the
mage: for **c**, holding ⇧ opens her **spellbook**: the world all but stops and the book lists every spell she knows,
what it does and what it costs. **Type a spell's word** (FIRE, ZAP, ICE, WARP…) and **let go**: the spell lands at the
cursor (or around her), exactly where the preview showed while she was typing.

Everything on screen is glyphs. A WebGL2 shader re-renders each level every frame as an ASCII grid: the tile map is a
heightfield that the view ray is marched through, so walls, crystal, furniture and stone letters stand up in 2.5D with
parallax, the map floats above an abyss, and the air does Rayleigh scattering (blue scatters ~5.7× more than red, so
depth turns to blue haze and torchlight reddens with distance). On top: per-cell lighting with raymarched shadows,
decals and bloom. Monsters are fat outlined letters, roguelike-style. No images. The sound effects are synthesized with
WebAudio; the soundtrack is dungeon synth written as code (see [Music](#music)).

## Play
Serve `dist/` over http (`python -m http.server --directory dist`, or the deployed site) and open it in a desktop
browser with WebGL2 (mouse + keyboard). Opening `dist/index.html` straight from the disk works too, but a browser will
not load the music files from `file://`, so the game falls back to its old synthesized soundtrack. The main menu has **play**, **chapters** and
the **music** and **sounds** volume sliders; Esc in a chapter pauses (resume, restart, chapters, main menu, the same
sliders). Volumes are remembered.

| | |
|---|---|
| WASD | move |
| mouse | aim: the crosshair's brackets snap round the foe under it, `[ g ]` |
| click | attack |
| Space / right click | roll (i-frames) |
| hold ⇧ Shift (or Q) | a, b: CAPITAL form while held · c: open the spellbook, the world all but stops and every key types |
| c: let go of ⇧ (or click / Space / Enter) | cast the spell typed · Backspace undoes a letter · Esc closes the book |
| R | instant restart |
| Esc | pause |

Typed letters follow your keyboard layout; movement follows key position. Everything CAPITAL runs on mana: for a and b it
drains while you hold ⇧; c pays per spell. Mana regenerates in lowercase, and kills (steel more than spells) refill it.

**a → A · ASSASSIN.** Dagger; slashes bat arrows back. → Blink-strike: time crawls, click to flash through everything on a line.
**b → B · BARBARIAN.** Throws a fan of axes (hatchets). → Berserk: huge, arrow-proof, walks through foes and walls, click to quake the ground.
**c → C · CONJURER.** Crescent moon-blade that flies back to her. → The spellbook (below).

## The Conjurer's spellbook
Hold ⇧: the book opens at the bottom of the screen. Type a spell's word; a letter that leads to no spell is refused (it
costs nothing), the spells still possible stay lit, a finished word turns gold, and the floor shows where the spell will
land. Let go of ⇧ to cast. An unfinished word fizzles for free; only a cast spell costs mana. The breath bar under the
book is how long the world waits for you. While she walks, the strip at the bottom lists the words she knows, lit when
she can pay for them. She learns spells as the story goes:

| word | learnt in | mana | what it does |
|---|---|---|---|
| FIRE | I | 25 | a ring of fire rolls out around her |
| ZAP | I | 25 | lightning hits the foe nearest the cursor and jumps foe to foe |
| ICE | II | 35 | freezes every foe in sight; arrows in the air shatter |
| WARP | III | 15 | teleport to the cursor, knocking back whoever is there |
| WALL | IV | 20 | a stone cage rises at the cursor, crushing what stood on its walls |
| BOOM | V | 40 | a falling star at the cursor |
| STOP | VII | 45 | the world stops for a few seconds, she does not |
| VOID | VIII | 45 | a black hole at the cursor pulls everything in, then bursts |

In the CAPS LORD's fight, CAPS LOCK jams the book: stuck CAPITAL, her maw inhales arrows, click bites, and they are spat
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
| X | THE CAPS LORD | the lich toggles CAPS LOCK: you are stuck CAPITAL, spelling is jammed, hold ⇧ to be lowercase and hurt it | the CAPS LORD |

## Build
```
python3 tools/maps.py   # levels are built here -> src/03_maps.js
python3 build.py        # bundles src/*.js + fonts into dist/index.html, copies music/audio/*.ogg to dist/music/ (or `npm run build`)
```
To put the game on itch.io, zip the contents of `dist/` (`index.html` and the `music` folder).

## Music
Eleven tracks, the main menu and one per chapter: dungeon synth, dark and slow, all in one family of modes and all
built around the same step (the menu hook's d up to a). Each is a [Strudel](https://strudel.cc) sketch in
`music/strudel/`; [music/README.md](music/README.md) has a link that opens each of them in the Strudel editor.

- `music/tools/mix.mjs` balances and renders them, using strudel.cc's own engine in a headless Chrome: it measures every
  layer of a sketch on its own, scales its gain to the level its role should have (kick, bass, lead, pad...), sets the
  master volume so the loudest bar peaks at -1 dBFS, and with `--export` writes `music/audio/NN-name.ogg`. It renders
  a track's second pass, so reverb tails wrap around the loop point. It needs `@strudel/transpiler` and
  `playwright-core` installed somewhere (`npm i @strudel/transpiler playwright-core` in a scratch folder, pass that
  folder as the first argument), Chrome, and `ffmpeg`.
- The game loops the `.ogg` of the current chapter through the same filter, drive and volume as before: the music still
  muffles on pause and on death, opens up when you go CAPITAL, and slows down like a tape whenever time does. The old
  step sequencer and its patterns (`src/01_audio.js`, `M_(...)` in `src/04_levels.js`) stay as the fallback for when a
  file cannot be loaded.
- The instruments are samples that ship with Strudel: VCSL (CC0), General MIDI soundfonts (FluidR3_GM and others),
  the TR-808 and TR-909 drum machines, and a few of the Dirt-Samples (crows, wind, insects).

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
Source: `src/00_util.js … 10_main.js` (renderer in `02_gl.js`, AI in `08_enemies.js`, spelling in `09_magic.js`),
`src/template.html` (UI/CSS). `tools/test.py`, `tools/mech.py` and `tools/words.py` are headless Playwright smoke and
mechanics tests (they expect the paths of the sandbox they were written in); `tools/test-music.mjs` plays through the menu
and every chapter in a headless Chrome and checks the right track is looping; `window.__SH` exposes debug hooks (`play`,
`god`, `sim`, `spell`, `lock`, `aimFoe`, `capital`, `state`…).

Fonts: JetBrains Mono, Noto Sans Runic, Blankenburg, and EB Garamond, SIL Open Font License 1.1, embedded.
