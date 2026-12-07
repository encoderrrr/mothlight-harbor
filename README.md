# mothlight-harbor

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/encoderrrr/mothlight-harbor/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/encoderrrr/mothlight-harbor/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

Entry for the [make.fun "Make the best point and click game" bounty](https://make.fun/bounty/best-point-and-click-game-20261206-2000).

## The game

**Mothlight Harbor — The Lantern Keeper's Errand.** Keeper Bram is abed
with a fever, the great beacon of Gullhaven is dark, and the mail boat
*Petrel* waits beyond the fog for a light to steer by. Tonight the harbour
is in the small, capable hands of Wren, the keeper's apprentice.

A complete point-and-click adventure in three painted scenes — the dusk
dock, the lantern workshop, and the beacon platform — solved from the
story rather than by rubbing everything against everything:

- **Read the notice board**: the beacon wants lamp oil, a flame, and its
  lens wound round so the beam sweeps the roads
- **Find the spare key** where every burglar in Gullhaven would look
  first, and let yourself into the workshop
- **Talk to Noa the ferryman**, who remembers what you asked her: her
  spectacles are glinting in the shallows, and her flint striker is the
  fair trade for fetching them up
- **Combine a horseshoe magnet with a rope** to fish for lost brass
  things without getting your boots wet
- **Fill the oil can** at the workshop barrel, take the winding crank
  from the red toolbox, then climb to the beacon: oil in the reservoir,
  crank on its socket, flint to the wick — in that order

Along the way: a cat asleep in the shape of a comma, a gull with strong
opinions about chips, signal-flag bunting, and moths who have been
waiting all night for exactly this.

## Controls

| Input | Action |
| --- | --- |
| Click | Walk there; click a glinting hotspot to look, take or talk |
| Click a satchel item, then a hotspot | Use the item there |
| Click a satchel item, then another item | Combine them |
| Right-click a satchel item | Examine it |
| 1–8 | Hold / put away a satchel item (or pick a dialogue choice) |
| Space / Enter | Advance dialogue |
| A / D or arrows | Walk |
| Tab + E | Cycle hotspots, interact with the highlighted one |
| H | Ask Wren for a hint (always points at the next real step) |
| M | Sound on/off |
| R | Restart the errand |

The objective pill in the corner always names the current step, and the
cursor brightens over anything that answers back.

## Running it

Serve `game/` with any static HTTP server and open `index.html` in a
desktop browser. The game is plain static files — canvas-painted scenes,
synthesized WebAudio music-box waltz over rain and harbour water, no
external assets and no network requests.

`main.ts` (Node 22, standard library only) is the make.fun hand-in: it
copies `game/` and `screenshots/` to the output directory and writes
`dossier.json` with the kit library in `vendor/makefun-game.ts`.
