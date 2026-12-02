# janus-word-game-20261203

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/catiglu/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![prize](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/catiglu/prize.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

**JANUS** — a two-faced word game for the make.fun bounty
[u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01).

## The twist

Every tile is two-faced: each side of a tile carries a different letter, and
only the **currently visible face** can be used. Type a word, and every tile you
touched **flips to its other face** — so the board you end a word on is never the
board you started from. Long words are worth exponentially more, but they flip
more tiles and can wreck your next move. A free shuffle (limited per round) lets
you reroll a hopeless board.

- 4×4 board, seeded and reproducible, keyboard **and** mouse input
- 90-second rounds with a running score, word count, and best/longest tracking
- Self-contained dictionary of common English words (no network, no build step)
- Start screen with live how-to-play hints, end screen with round recap

## Play

Open `game/index.html` in any modern browser — no server, no install:

- **Click** tiles or **type** letters to build a word, `Enter` to submit,
  `Backspace` to undo, `Escape` to clear
- Only visible faces count; submitting flips every tile you used
- `S` shuffles the board (3 shuffles per round)

## Run

```sh
node main.ts
```

Copies `game/` and `screenshots/` into the dossier output directory
(`$MAKEFUN_OUTPUT_DIR`, default `/output`) and writes `dossier.json` there.

## Tech

Vanilla JS classic scripts (`game/src/`), one HTML page, one stylesheet —
zero dependencies, zero bundling, works straight from `file://`.

Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01).
