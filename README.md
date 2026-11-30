<p align="center"><img src="docs/banner.jpg" alt="SHIFT &amp; SORCERY: lost dungeons &amp; lowercase woods" width="100%"></p>

# SHIFT & SORCERY

**A fantasy action game drawn entirely in text.** Hold ⇧ SHIFT to become a CAPITAL. Let go to unleash it.

**[Play on itch.io](https://eugenedraitsev.itch.io/shift-and-sorcery)** · **[Play in a full browser window](https://shift-and-sorcery.pages.dev)** · [the Game Off 2026 entry](https://itch.io/jam/game-off-2026/rate/5484307)

Made for [GitHub Game Off 2026](https://itch.io/jam/game-off-2026). The theme was **SHIFT**, so the game is about the key.

| | |
|---|---|
| ![The CAPS LORD and his summoned symbols](docs/caps-lord.jpg) | ![The Conjurer casts ZAP in the Crystal Spire](docs/conjurer.jpg) |
| ![The Barbarian quakes the ground in the Dwarven Forge](docs/barbarian.jpg) | ![The Assassin as a CAPITAL in the Haunted Scriptorium](docs/assassin.jpg) |

## The game

The CAPS LORD and his Symbol Horde have taken the lowercase world. You are one small letter: **a**, **b** or **c**.

- **a → A, the Assassin.** A dagger. Hold ⇧ and time crawls; let go and she blinks through whoever stands between her
  and your aim.
- **b → B, the Barbarian.** Throws axes. Hold ⇧ to go berserk: huge, shrugging off arrows and blades, smashing through
  walls; let go and the ground quakes.
- **c → C, the Conjurer.** A moon-blade and a book of spells: ZAP, FIRE, ICE, BOOM, VOID. Pick one, hold ⇧ to aim it
  while the world all but stops, let go to cast.

Ten short chapters, each with a trick of its own:

| | Chapter | The trick |
|---|---|---|
| I | the lowercase hamlet | burst through a door and it knocks goblins flat |
| II | THE CRYSTAL SPIRE | crystal shatters; archers draw a red line, then loose |
| III | THE NIGHT WATCH | lanterns see in a cone; going CAPITAL flares and blinds them |
| IV | THE DWARVEN FORGE | ⇧ reverses every rune-belt: feed them to the grinders |
| V | THE ARCANE WARDS | hold ⇧ and `[abc]` turns to air, `[ABC]` to stone |
| VI | THE ALCHEMIST'S CELLAR | powder kegs chain-explode |
| VII | THE TEMPLE OF HOURS | stand still and time stops |
| VIII | THE CRUMBLING MINES | cracks give way under you |
| IX | THE HAUNTED SCRIPTORIUM | wraiths show only while you are a CAPITAL |
| X | THE CAPS LORD | CAPS LOCK makes you big; hold ⇧ to be small and hurt it |

## Controls

| Keyboard and mouse | Phone | |
|---|---|---|
| WASD | left thumb | move |
| mouse, click | right thumb | aim and strike |
| Space or right click | » | roll through arrows |
| hold ⇧ Shift, or Q | hold ⇧, drag to aim | become a CAPITAL |
| let go | let go | unleash it: blink · quake · cast |
| mouse wheel or 1–5 | tap a word in the list | pick the Conjurer's spell |
| Esc · R | II | pause · restart (on a phone: in the pause menu) |

If Windows offers Sticky Keys after five taps of Shift, say no, or hold Q: it is the same key to the game.

The finer points (mana, the spell book, what CAPS LOCK does to each letter) are in [docs/MECHANICS.md](docs/MECHANICS.md).

## How it is made

- **Every pixel is a glyph.** There are no images. A WebGL2 shader redraws each level every frame as a grid of
  characters: walls stand up in 2.5D, lamps cast shadows, the depths fade into mist. Monsters are fat letters,
  roguelike-style.
- **The sound is code too.** The effects are synthesized in the browser, and the eleven chiptune tracks are scores
  written as code and rendered to audio. [music/README.md](music/README.md) lists every track, with a link to play
  and edit each sketch.
- **One page.** The build is a single `index.html` of about half a megabyte, plus the music. No engine and nothing to
  install to play.

## Run it yourself

```
python build.py                           # src/ and fonts/ -> dist/index.html, music -> dist/music/
python -m http.server --directory dist    # then open http://localhost:8000
```

Opened straight from the disk the game runs as well, but a browser will not load the music from `file://`.

For the level builder, the deploy, the headless playtest bot and the music tools, see
[docs/DEVELOPMENT.md](docs/DEVELOPMENT.md).

## Credits

Made by [EugeneDraitsev](https://github.com/EugeneDraitsev) with a lot of help from AI coding assistants (Claude and
Codex): code, the visuals that code draws, music, writing and testing, as disclosed in the jam entry.

Fonts, embedded, each under the SIL Open Font License 1.1: JetBrains Mono (The JetBrains Mono Project Authors), Noto Sans
Runic (The Noto Project Authors), Blankenburg (Peter Wiegel) and EB Garamond (Georg Duffner). The licence and the
copyright notice of each are in [`fonts/`](fonts).
