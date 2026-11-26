# SHIFT & SORCERY

A Hotline-Miami-style fantasy action game for **GitHub Game Off 2026** (theme: **SHIFT**), drawn entirely in text.

The CAPS LORD and his Symbol Horde have taken the lowercase world. You are one small letter: **a**, **b** or **c**.
**Hold ⇧ SHIFT** and you become a CAPITAL: the Assassin blink-strikes, the Barbarian goes berserk. The Conjurer is the
mage: for **c**, holding ⇧ stops time and the keyboard is yours. **Type a word** (FIRE, ICE, ZAP, WALL,
or any letters at all) and **let go**: the word is written across the floor in giant letters, each one erupting as fire,
ice, lightning, stone or raw arcana. Then you stay CAPITAL for a couple of seconds of real time: bigger, meaner, with a
new click attack. Real spell words are **words of power** and cast a proper spell on top.

Everything on screen is glyphs. A WebGL2 shader re-renders each level every frame as an ASCII grid: the tile map is a
heightfield that the view ray is marched through, so walls, crystal, furniture and stone letters stand up in 2.5D with
parallax, the map floats above an abyss, and the air does Rayleigh scattering (blue scatters ~5.7× more than red, so
depth turns to blue haze and torchlight reddens with distance). On top: per-cell lighting with raymarched shadows,
decals and bloom. Monsters are fat outlined letters, roguelike-style. No images, no audio files: SFX and the
soundtrack are synthesized with WebAudio.

## Play
Open `dist/index.html` in a desktop browser with WebGL2 (mouse + keyboard).

| | |
|---|---|
| WASD | move |
| mouse | aim |
| click | attack |
| Space / right click | roll (i-frames) |
| hold ⇧ Shift (or Q) | a, b: CAPITAL form while held · c: spell time, the world stops and every key types, W A S D included |
| c: let go of ⇧ (or click / Space / Enter) | cast the word at the cursor · Backspace undoes a letter · Esc cancels |
| tap ⇧ (c) | no word, just the CAPITAL form for 2.5 s |
| R | instant restart |
| Esc | pause |

Typed letters follow your keyboard layout; movement follows key position. Everything CAPITAL runs on mana: it drains
while you hold ⇧ and while you are CAPITAL, regenerates in lowercase, and kills (steel more than spells) refill it.

**a → A · ASSASSIN.** Dagger; slashes bat arrows back. → Blink-strike: time crawls, click to flash through everything on a line.
**b → B · BARBARIAN.** Hurls a fan of hatchets. → Berserk: huge, arrow-proof, walks through foes and walls, click to quake the ground.
**c → C · CONJURER.** Crescent moon-blade that flies back. → Counterspell maw: inhales arrows and spits them back when the form ends, click to bite.

## Letters and words
| letters | element | what it does |
|---|---|---|
| E F R X | fire | burns the ground in the letter's shape, lights powder kegs |
| C I J S | ice | freezes foes solid; frozen foes shatter |
| M N V W Z | storm | lightning that chains from foe to foe and lights up the dark |
| D H L T U | stone | the letter rises out of the floor as real walls and crushes whatever stood there |
| A B G K O P Q Y | arcane | a blast that shoves everything outward (into chasms, into lava…) |

The first letter of a word costs 8 mana, every further one 5 (up to 10 letters). Any letters work. The 32 words of power
are short, real words — FIRE, BURN, ICE, COLD, ZAP, BOLT, BOOM, WALL, VOID, CUT, WARP, STOP, DEL… — that cost a little
extra and cast a spell: ring of fire, blizzard, chain lightning, falling star, stone cage, black hole, a flurry of cuts,
teleport, time stop. The game tells you one of them (FIRE); the rest are yours to guess — a word of power turns gold
as you type it. Words that start with **your own
letter** (ASH/ARC/AXE, BOOM/BRR/BURN, COLD/CUT/CAGE…) are stronger and cheaper for you.
(Spoilers: the full list is `POWER` in `src/09_magic.js`.)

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
python3 build.py        # bundles src/*.js + fonts into dist/index.html (or `npm run build`)
```

## Deploy
Cloudflare Pages, https://shift-and-sorcery.pages.dev:
- built on Cloudflare's side, without GitHub Actions minutes: the Pages project is connected to the repository (Settings → Build →
  Git repository; build command `npm run build`, output `dist`, production branch `main`). Every push to `main` is built and
  deployed to production; any other branch is a preview at its branch alias (the name in lower case, everything except letters and
  digits replaced by hyphens, at most 28 characters, e.g. `https://my-branch.shift-and-sorcery.pages.dev`), and in a PR Cloudflare
  posts a comment with the link and adds a check;
- by hand: `npm install && npm run deploy` (Cloudflare keys in `.env`, see `.env.example`) or Actions → Build and deploy → Run workflow
  (`npm run gh:secrets` copies the two Cloudflare keys from `.env` into the repository secrets it needs);
- `npm run verify:deployment [url]` checks a deployment serves the game (and, with `dist/` built, exactly the local build).
Source: `src/00_util.js … 10_main.js` (renderer in `02_gl.js`, AI in `08_enemies.js`, spelling in `09_magic.js`),
`src/template.html` (UI/CSS). `tools/test.py`, `tools/mech.py` and `tools/words.py` are headless Playwright smoke and
mechanics tests; `window.__SH` exposes debug hooks (`play`, `god`, `sim`, `spell`, `capital`, `state`…).

Fonts: JetBrains Mono and Noto Sans Runic, SIL Open Font License 1.1, embedded.
