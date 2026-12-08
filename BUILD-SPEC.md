# Don Kids Gone

**Date:** 2026-12-08
**Status:** IN PROGRESS, with steps 1, 2, 2b and 3 done, the level proved completable and seen running but not yet played by a human, and step 4 not started
**Verified against:** WP_Game_Level2 main ccc4990 on 2026-12-08

## Summary

Don Kids Gone is a single level 2D side-scrolling platformer in the spirit of Donkey Kong Country, built as a browser page that opens with nothing installed. Two children take the Kongs' roles: Emmy, small with blonde curly hair and blue eyes, is quick, jumps higher and fits where Javi does not; Javi, a tall strong teen with dark hair and brown eyes, is slower and jumps lower, and his soccer ball clears enemies at a distance Emmy has to close on foot. One is active at a time and the player swaps between them. Javi kicks a soccer ball that defeats enemies; Emmy screams and leaves an enemy annoyed for 3 seconds, with stars circling its head. The goal is to cross one jungle level and take back a stolen stash of apples, collecting apples on the way. The architecture splits the rules of the game, which are plain scripts with no canvas and no DOM, from a thin shell that draws and reads the keyboard, so the rules can be tested from a command line on a machine with no Node and no Python. It is an original homage: no Nintendo names, art, sound or assets.

This file has 2 parts. Everything from Constraints to Code style is the contract: the architecture, the functions in each component, and the exact behavior the tests check. If something there is ambiguous, ask rather than guess. The Build record at the end is the history of how it was built.

## Constraints

- It runs by double-clicking `index.html` in this repository, in Edge or Chrome on Windows, with nothing installed, because the acceptance criteria say so and the machine has no Node, no Python and no package manager.
- No ES modules, no `import` and no `export`, because a page opened from `file://` refuses module scripts. Files load as classic `<script>` tags in order and attach one namespace object each to the global scope.
- The game logic runs in 2 engines and must satisfy the older one. The browser is modern; the command line runner is Windows Script Host, whose JScript engine is ES3 era, and the same files load in both. Measured on this machine on 2026-12-08, `ScriptEngine 11.0.16384` under `cscript`: `Object.keys`, `Array.isArray`, `Array.prototype.forEach`, `map`, `filter` and `indexOf`, `String.prototype.trim`, `Function.prototype.bind` and `JSON` are all undefined. `Date.now` exists. So the logic files and the tests use `var`, function expressions and indexed `for` loops only, with no array iteration helper, no `Object.keys`, no `JSON`, and none of `let`, `const`, arrow functions, classes or template literals. The shell files get no exemption: `tests/run-tests.js` loads and evaluates every `.js` file in `src/`, so `render.js`, `input.js` and `leveldata.js` meet the same engine, and 1 `const` among them turns every test into an error. Only `index.html`, which the runner never sees, may use what the browser offers.
- The logic files never touch `document`, `window`, `canvas` or `Date`. Elapsed milliseconds are passed into every function that needs time, so tests advance the clock themselves and never sleep.
- No network of any kind, no fonts or images fetched, no build step, no minification.
- No third party library. The runner is 1 small file written for this build.

## Architecture

### Components

| Component | File | Delivered in step | Responsibility |
|---|---|---|---|
| Configuration | `src/config.js` | 2 | Every number the game uses, as one object |
| Level | `src/level.js` | 2 | The tile grid, tile lookups and solidity |
| Physics | `src/physics.js` | 2 | Gravity, horizontal and vertical movement against the grid |
| Kids | `src/kids.js` | 2 | Jumping, and the per-kid differences |
| Abilities | `src/abilities.js` | 2 | Javi's ball and Emmy's scream, including the stun timers |
| Enemies | `src/enemies.js` | 2 | Patrol, stomp and the cost of a side touch |
| Pickups | `src/pickups.js` | 2 | Apples, the checkpoint and the end marker |
| Game | `src/game.js` | 2 | The state object, swapping, respawning and the single update |
| Renderer | `src/render.js` | 3 | Drawing the world, the kids, the pickups and the stars |
| Input | `src/input.js` | 3 | Keyboard to an input object |
| Page | `index.html` | 3 | The canvas, the script tags in order, the frame loop |
| Level data | `src/leveldata.js` | 3 | The 240 by 20 grid for the one level |
| Test runner | `tests/run-tests.js` | 1 | Loads the logic files and the tests under `cscript`, reports PASS, FAIL and ERROR |
| Tests | `tests/tests.js` | 1 | The fixtures and the tests, 31 at step 1 and 34 after step 2b |

### Control flow

`index.html` loads the configuration, the logic files, the level data, the renderer and the input, in that order, then starts a frame loop on `requestAnimationFrame`. Each frame: `Input.read()` produces an input object, the loop accumulates real elapsed milliseconds and calls `Game.update(state, input, stepMs)` once per fixed step of 1000 / 60 ms, then calls `Render.draw(ctx, state)` once.

`Game.update` runs in this order for one step: `Abilities.updateStuns`, the countdown of `state.invulnMs` by the elapsed milliseconds with 0 as its floor, `Abilities.updateBall`, each enemy's `Enemies.patrol`, then the active kid's horizontal move through `Physics.moveX`, `Physics.applyGravity`, the vertical move through `Physics.moveY`, then the action key through `Abilities.kick` or `Abilities.scream`, then `Enemies.collide` for each live enemy, then `Pickups.collect`, `Pickups.checkCheckpoint` and `Pickups.checkEnd`. When no kid is alive it calls `Game.respawn`.

### Dependency rules

- `src/config.js` depends on nothing.
- `src/level.js`, `src/physics.js`, `src/kids.js`, `src/abilities.js`, `src/enemies.js`, `src/pickups.js` and `src/game.js` may depend on the configuration and on each other, and on nothing else. These are the tested files and they must load under `cscript` with no browser present.
- `src/render.js`, `src/input.js`, `src/leveldata.js` and `index.html` are the shell. They may depend on the logic. No logic file may depend on them, because the tests never load them.
- A test asserts a value written in the test or its fixture, never a value read from `Config`, so a wrong number in the configuration shows up as a failing test instead of agreeing with itself.

## Configuration

| Name | Value | Unit |
|---|---|---|
| `tileSize` | 32 | px |
| `canvasWidth` | 960 | px |
| `canvasHeight` | 540 | px |
| `levelCols` | 240 | tiles |
| `levelRows` | 20 | tiles |
| `stepMs` | 1000 / 60 | ms |
| `gravity` | 2000 | px per second squared |
| `terminalFallSpeed` | 900 | px per second |
| `emmy.runSpeed` | 240 | px per second |
| `emmy.jumpSpeed` | 720 | px per second |
| `emmy.width` | 20 | px |
| `emmy.height` | 28 | px |
| `javi.runSpeed` | 190 | px per second |
| `javi.jumpSpeed` | 620 | px per second |
| `javi.width` | 24 | px |
| `javi.height` | 34 | px |
| `stompBounce` | 520 | px per second |
| `invulnMs` | 1000 | ms |
| `screamRadius` | 120 | px |
| `stunMs` | 3000 | ms |
| `screamCooldownMs` | 4000 | ms |
| `ballSpeed` | 420 | px per second |
| `ballRange` | 400 | px |
| `ballSize` | 16 | px |
| `enemySpeed` | 70 | px per second |
| `enemyWidth` | 24 | px |
| `enemyHeight` | 24 | px |
| `appleCount` | 30 | apples in the level |
| `starsPerEnemy` | 3 | stars |
| `starOrbitMs` | 1200 | ms per full circle |

The scream cooldown is deliberately longer than the stun. A cooldown shorter than 3000 ms would let the player re-scream before an enemy recovers and hold it annoyed forever.

`invulnMs` exists because a hand-over puts the incoming kid exactly where the other one fell, which is inside the enemy that just hit. Without a moment of immunity the second kid dies on the next step and 1 touch costs both. It is granted only by a hurt and by a respawn, never by a swap the player chooses, or holding the swap key would make the pair immortal.

Jump heights follow from the numbers, but the continuous arithmetic is not what the game runs. Emmy's 720 squared over 2 times 2000 is 129.6 px and Javi's is 96.1 px; integrated in fixed steps of 1000 / 60 ms with gravity applied before the move, the real rises are 123 px and 91 px, about 5 percent less. Against 32 px tiles exactly 1 step height separates the kids: a surface 3 tiles, 96 px, above its approach, which Emmy clears with 27 px to spare and Javi misses by 5. Nothing reaches 4 tiles. Emmy crosses about 148 px in a jump and Javi about 117 px.

## Data shapes

`entity`: `x` and `y` are the top left corner in px, `width` and `height` in px, `vx` and `vy` in px per second, `runSpeed` and `jumpSpeed` in px per second, `onGround` boolean, `facing` 1 for right and -1 for left, `alive` boolean. A kid's own speeds live on the entity, set from the configuration when it is created, so a function reads the kid in front of it rather than the configuration and a test can set them as literals.

`enemy`: an entity, plus `annoyedMs`, the milliseconds of annoyance left, 0 when not annoyed.

`ball`: `x`, `y`, `width`, `height`, `vx`, and `travelled`, the px covered so far.

`apple`: `col`, `row`, and `taken` boolean.

`state`: `kids`, an object with `emmy` and `javi` entities; `active`, the string `"emmy"` or `"javi"`; `grid`, an array of strings; `enemies`, an array of enemy; `ball`, a ball or `null`; `apples`, an array of apple; `applesTaken`, a number; `respawn`, `{col, row}` or `null`; `won`, boolean; `screamCooldownMs`, a number; `invulnMs`, the milliseconds of immunity left after a hand-over, 0 when there is none.

`input`: `left`, `right`, `jump`, `swap`, `act`, all booleans.

Grid characters: `.` empty, `#` solid, `A` apple, `E` enemy spawn, `C` checkpoint, `S` start, `X` end marker. Only `#` is solid.

## Functions

### `src/level.js`

- `Level.tileAt(grid, col, row)` returns the character at that cell, or `"#"` when `col` is below 0 or at or above the grid width or `row` is at or above the grid height, and `"."` when `row` is below 0. Where a column outside the grid and a row above the top meet, the wall wins and the answer is `"#"`, because the side walls run upward without limit and a kid above the level must not leave it sideways. Inputs are not modified.
- `Level.isSolid(grid, col, row)` returns true when `Level.tileAt` gives `"#"`. The level is walled on the left, the right and the bottom, and open above the top.
- `Level.colAt(x)` and `Level.rowAt(y)` return the tile index containing that pixel, by flooring a division by 32. Negative pixels floor to negative indexes.

### `src/physics.js`

- `Physics.moveX(entity, grid, dx)` moves the entity horizontally by `dx` px and resolves against solid tiles. On a collision it places the entity flush against the tile face and returns true; with no collision it adds `dx` and returns false. It modifies `entity.x` only.
- `Physics.moveY(entity, grid, dy)` moves the entity vertically by `dy` px. Landing on a tile from above places the entity flush on top, sets `vy` to 0, sets `onGround` to true and returns `"landed"`. Hitting a tile from below places it flush under, sets `vy` to 0 and returns `"ceiling"`. Otherwise it adds `dy`, sets `onGround` to false and returns `"none"`. It modifies `entity.y`, `entity.vy` and `entity.onGround`.
- `Physics.applyGravity(entity, elapsedMs)` adds gravity times elapsed seconds to `vy`, clamps the result to the terminal fall speed, writes it to `entity.vy` and returns it.
- `Physics.overlaps(a, b)` returns true when 2 rectangles overlap. Edges that only touch do not overlap.

### `src/kids.js`

- `Kids.jump(kid)` sets `vy` to minus `kid.jumpSpeed` and returns true when `onGround` is true; returns false and changes nothing when it is false.
- `Kids.walk(kid, direction, elapsedMs)` returns the px to move, which is `kid.runSpeed` times elapsed seconds times the direction, and sets `facing` when the direction is not 0. It does not move the kid.

### `src/abilities.js`

- `Abilities.kick(state)` spawns a ball flush against Javi's facing side, moving at the ball speed in that direction with `travelled` 0, and returns `"kicked"`. It returns `"refused"` and changes nothing when the active kid is not Javi or `state.ball` is not null. It returns a word rather than a boolean so that a refusal is distinguishable from an empty stub.
- `Abilities.updateBall(state, grid, elapsedMs)` moves the ball, adds the distance to `travelled`, and returns `"none"` when it still flies. It returns `"enemy"` and sets that enemy's `alive` to false when it overlaps the first live enemy, `"wall"` when it meets a solid tile, and `"range"` when `travelled` passes the ball range; in all 3 it sets `state.ball` to null. An enemy is checked before the wall, and the wall before the range.
- `Abilities.scream(state)` returns -1 and changes nothing when `screamCooldownMs` is above 0 or the active kid is not Emmy. Otherwise it sets `annoyedMs` to the stun duration on every live enemy whose centre is within the scream radius of Emmy's centre, inclusive, sets `screamCooldownMs` to the cooldown, and returns how many enemies it annoyed.
- `Abilities.updateStuns(state, elapsedMs)` subtracts the elapsed milliseconds from every enemy's `annoyedMs` and from `state.screamCooldownMs`, flooring each at 0, and returns how many enemies are still annoyed. An enemy with exactly 0 left is not annoyed.

### `src/enemies.js`

- `Enemies.patrol(enemy, grid, elapsedMs)` turns the enemy when the tile ahead of its leading edge is solid, or when the tile below the ground ahead is not solid, by negating `vx` and returning `"turned"` without moving it. Otherwise it moves it and returns `"moved"`.
- `Enemies.collide(state, index)` returns `"none"` when the enemy is not alive, is annoyed, or does not overlap the active kid. On an overlap where the active kid is falling, meaning `vy` above 0, and the kid's bottom edge is above the enemy's vertical middle, it sets the enemy's `alive` to false, sets the kid's `vy` to minus the stomp bounce and returns `"stomp"`. On any other overlap it returns `"none"` while `state.invulnMs` is above 0; otherwise it sets the active kid's `alive` to false, swaps to the other kid when that kid is alive, sets `state.invulnMs` to the immunity duration, and returns `"hurt"`. A stomp is never blocked by immunity: a kid who is immune can still land on an enemy.

### `src/pickups.js`

- `Pickups.collect(state, kid)` marks every untaken apple the kid overlaps as taken, adds them to `applesTaken` and returns how many it took on this call.
- `Pickups.checkCheckpoint(state, kid)` returns true and records `state.respawn` as the checkpoint's `col` and `row` the first time the kid overlaps a `C` cell; it returns false when `state.respawn` already holds that cell.
- `Pickups.checkEnd(state, kid)` returns true and sets `state.won` when the kid overlaps an `X` cell, false otherwise.

### `src/game.js`

- `Game.swap(state)` makes the other kid active and returns the new active name, when that other kid is alive. The incoming kid arrives where the outgoing kid stands, bottom edges and centres aligned, so `x` is the outgoing kid's centre minus half the incoming kid's width and `y` is the outgoing kid's bottom minus the incoming kid's height. It takes the outgoing kid's `facing`, `vy` and `onGround`, and `vx` 0. It grants no immunity. It returns the current active name and changes nothing, position included, when the other kid is not alive.
  The incoming kid is placed whether or not it fits: Javi is 6 px taller than Emmy, so swapping to him in a tunnel 1 tile tall leaves him unable to walk until the player swaps back, which always works because Emmy fits anywhere he does. That is a known limitation and the reason no enemy may stand in or beside a tunnel that tall: a hurt hand-over there would strand him with no live partner to swap back to.
- `Game.respawn(state)` sets both kids alive at the recorded respawn cell, or at the start cell when `state.respawn` is null, makes Emmy active, clears the ball and every annoyance, sets `invulnMs` to the immunity duration, and returns true. It throws when `state.respawn` is null and the grid holds no `S` cell, since that is a broken level rather than a state play can reach.
- `Game.update(state, input, elapsedMs)` runs 1 fixed step in the order given under Control flow, counting `state.invulnMs` down by the elapsed milliseconds and flooring it at 0, and returns true when it ran. It returns false and changes nothing when `state.won` is true.

### Shell files, not tested

- `src/render.js`: `Render.draw(ctx, state)` draws the visible part of the world, the active kid, the enemies with their stars, the apples, the ball, the markers and the apple count. Apples and enemies are drawn from `state`, never from the grid, which keeps its `A` and `E` characters after a pickup or a defeat.
- `src/input.js`: `Input.read()` returns the input object; `Input.attach(window)` wires the key listeners. `left` and `right` are held; `jump`, `swap` and `act` are true once per press, because `Game.update` acts on each of them every step it sees them true and a held key would swap 60 times a second.
- `src/leveldata.js`: `LevelData.grid`, the 240 by 20 array of strings, and `LevelData.buildState()`, which reads that grid and returns the `state` object: the kids at the `S` cell, 1 enemy per `E` cell resting on the solid cell below it, 1 apple per `A` cell, and the rest at its starting value. No logic file builds the state, so the shell does.

## Tests

### Runner

`tests/run-tests.js`, run with `cscript //Nologo tests\run-tests.js` from the repository root. It reads each logic file with `Scripting.FileSystemObject` and evaluates it at global scope, then evaluates `tests/tests.js`, then runs every registered test. The evaluation must happen at global scope: an `eval` inside a function body puts the namespaces in that function's scope and every test then fails with "is undefined". This was proven on this machine before the design was agreed.

It prints 1 line per test, `PASS`, `FAIL` with the expected and actual values, or `ERROR` with the exception message, then a summary line of the counts, and exits with 1 when any test failed or errored and 0 when all passed. FAIL and ERROR are separate because the first step depends on telling them apart.

A test stops at its first failed assertion and reports that assertion, running none of its later ones. Several tests assert a positive outcome and then a refusal or a piece of state, and against an empty stub the first assertion is the one that fails; carrying on would read a property of a `null` stub result and report ERROR where the contract wants FAIL.

A second page, `tests/tests.html`, is out of scope: the command line runner is the only runner.

### Rules for the first step

The first step writes the tests against empty stubs, and every test must fail on its own check, not crash.

- Every function named under Functions exists as a stub that takes its parameters and returns a typed default: false for a boolean, 0 for a number, `""` for a string, `null` for an object.
- Test code never reads a property of a returned value before asserting on it.
- Setup never calls the code under test; fixtures come from the helpers in the test file.
- No expected value equals what a stub returns. No test may expect false, 0, `""` or `null` as its primary assertion.
- A test whose expected outcome is "nothing changes" also asserts on the return value, because an empty stub changes nothing too.
- When a test checks a return value and state, it checks the return value first.
- Expected values are written in the test as literals, taken from this document. A test must not read `Config`.

### Fixtures

Defined in `tests/tests.js`, not read from the level data:

- `FLAT` is `[".....", ".....", "#####"]`, so row 2 spans y 64 to 96.
- `WALL` is `["......", "...#..", "######"]`, so the wall tile spans x 96 to 128 in row 1.
- `CEIL` is `["######", "......", "######"]`, so the ceiling spans y 0 to 32.
- `LEDGE` is `["......", "......", "###..."]`, so the ground ends after column 2.
- `CHECK` is 6 rows of 12 dots with a `C` at column 10 of row 5.
- `END` is 6 rows of 22 dots with an `X` at column 20 of row 5.

Every row of a fixture grid is the same length, so the grid has a width. A ragged grid, such as 5 empty rows above 1 real one, leaves `Level.tileAt` with no width to test a column against.
- `makeBox(x, y)` returns an entity 16 by 16 at that position, `vx` and `vy` 0, `runSpeed` 240, `jumpSpeed` 720, `onGround` false, `facing` 1, `alive` true.
- `makeEnemy(x, y)` returns an enemy 24 by 24 with `vx` 70, `alive` true, `annoyedMs` 0.
- `makeState()` returns a state with Emmy 20 by 28, `runSpeed` 240 and `jumpSpeed` 720, and Javi 24 by 34, `runSpeed` 190 and `jumpSpeed` 620, both alive, Emmy active, `grid` FLAT, no enemies, no apples, no ball, `respawn` null, `won` false, `screamCooldownMs` 0, `invulnMs` 0.

Every number in a fixture is written as a literal. A fixture never reads `Config`, so a wrong configuration number shows up as a failing test rather than agreeing with itself.

### Test list

| # | Function | Test | Call and expected result |
|---|---|---|---|
| 1 | `Physics.moveX` | stops at a solid tile when walking right | `makeBox(0, 32)` on WALL, `moveX(box, WALL, 100)` returns true, then `box.x` is 80 |
| 2 | `Physics.moveY` | lands on top of a solid tile and zeroes vertical speed | `makeBox(0, 0)` with `vy` 300 on FLAT, `moveY(box, FLAT, 100)` returns `"landed"`, then `box.y` is 48, `box.vy` is 0, `box.onGround` is true |
| 3 | `Physics.moveY` | stops at a ceiling and zeroes upward speed | `makeBox(0, 48)` with `vy` -400 on CEIL, `moveY(box, CEIL, -40)` returns `"ceiling"`, then `box.y` is 32, `box.vy` is 0 |
| 4 | `Physics.moveX` | stays inside the level bounds | `makeBox(0, 32)` on FLAT, `moveX(box, FLAT, -50)` returns true, then `box.x` is 0 |
| 5 | `Physics.applyGravity` | increases falling speed by gravity times elapsed | `makeBox(0, 0)` with `vy` 0, `applyGravity(box, 100)` returns 200, then `box.vy` is 200 |
| 6 | `Physics.applyGravity` | caps falling speed at the terminal value | `makeBox(0, 0)` with `vy` 800, `applyGravity(box, 100)` returns 900 |
| 7 | `Kids.jump` | only works from the ground | `makeBox(0, 0)` with `onGround` true, `jump(box)` returns true and `box.vy` is -720; then a second `makeBox(0, 0)` with `onGround` false and `vy` 100, `jump(box2)` returns false and `box2.vy` is still 100 |
| 8 | `Kids.jump` | Emmy jumps higher than Javi from the same ground | both kids `onGround` true, `jump(emmy)` then `jump(javi)` both return true, then `emmy.vy` is -720 and `javi.vy` is -620 |
| 9 | `Game.swap` | makes the inactive kid active | `makeState()`, `swap(state)` returns `"javi"`, then `state.active` is `"javi"` |
| 10 | `Enemies.collide` | the inactive kid cannot be hurt | Emmy active and far away, Javi placed inside `makeEnemy(100, 64)`, `collide(state, 0)` returns `"none"`, then `javi.alive` is true |
| 11 | `Game.swap` | is refused when only 1 kid is left | `javi.alive` false, `swap(state)` returns `"emmy"`, then `state.active` is `"emmy"` |
| 12 | `Abilities.kick` | spawns 1 ball in front of Javi in his facing direction | Javi active at x 100 facing 1, `kick(state)` returns `"kicked"`, then `state.ball.x` is 124 and `state.ball.vx` is 420 |
| 13 | `Abilities.kick` | is refused while a ball is in play | Javi active at x 100 facing 1, `kick(state)` returns `"kicked"`, then a second `kick(state)` returns `"refused"` and `state.ball.x` is still 124 |
| 14 | `Abilities.updateBall` | defeats the first enemy it touches and is removed | ball at x 100, `makeEnemy(110, 64)`, `updateBall(state, FLAT, 50)` returns `"enemy"`, then `enemies[0].alive` is false and `state.ball` is null |
| 15 | `Abilities.updateBall` | is removed at a solid tile | ball at x 80 in row 1 on WALL moving right, `updateBall(state, WALL, 50)` returns `"wall"`, then `state.ball` is null |
| 16 | `Abilities.updateBall` | is removed at the end of its range | ball with `travelled` 390 on FLAT, `updateBall(state, FLAT, 50)` returns `"range"`, then `state.ball` is null |
| 17 | `Abilities.scream` | annoys every enemy inside the radius and none outside it | Emmy at x 100, enemies at x 150, 200 and 400 in row 2, `scream(state)` returns 2, then `enemies[2].annoyedMs` is 0 |
| 18 | `Abilities.updateStuns` | an annoyed enemy recovers at exactly 3000 ms, not 2999 | 1 enemy with `annoyedMs` set to 3000 by the fixture, `updateStuns(state, 2999)` returns 1, then `updateStuns(state, 1)` returns 0 |
| 19 | `Enemies.collide` | an annoyed enemy does not hurt the active kid | enemy with `annoyedMs` 3000 overlapping Emmy at the same height, `collide(state, 0)` returns `"none"`, then `emmy.alive` is true |
| 20 | `Abilities.scream` | is refused during the cooldown | Emmy active with 1 enemy in range, `scream(state)` returns 1, then a second `scream(state)` returns -1 and `enemies[0].annoyedMs` is 3000 |
| 21 | `Enemies.patrol` | turns around at a wall | `makeEnemy(68, 32)` on WALL moving right, `patrol(enemy, WALL, 100)` returns `"turned"`, then `enemy.vx` is -70 and `enemy.x` is 68 |
| 22 | `Enemies.patrol` | turns around at a ledge | `makeEnemy(64, 40)` on LEDGE moving right, `patrol(enemy, LEDGE, 100)` returns `"turned"`, then `enemy.vx` is -70 |
| 23 | `Enemies.collide` | a stomp from above defeats it and bounces the kid | Emmy with `vy` 300 and her bottom above the enemy's middle, `collide(state, 0)` returns `"stomp"`, then `enemies[0].alive` is false and `emmy.vy` is -520 |
| 24 | `Enemies.collide` | a side touch costs the active kid | Emmy with `vy` 0 overlapping an enemy at the same height, `collide(state, 0)` returns `"hurt"`, then `emmy.alive` is false and `state.active` is `"javi"` |
| 25 | `Pickups.collect` | an overlapped apple is collected and the count rises | apple at col 3 row 1, Emmy overlapping it, `collect(state, emmy)` returns 1, then `state.applesTaken` is 1 |
| 26 | `Pickups.collect` | a collected apple does not count twice | apple at col 3 row 1 with Emmy overlapping it, `collect(state, emmy)` returns 1, then a second `collect(state, emmy)` returns 0 and `state.applesTaken` is still 1 |
| 27 | `Pickups.checkCheckpoint` | passing the checkpoint records the respawn point | grid CHECK, Emmy at x 320 y 160 so she overlaps the `C`, `checkCheckpoint(state, emmy)` returns true, then `state.respawn.col` is 10 and `state.respawn.row` is 5 |
| 28 | `Game.respawn` | losing both kids respawns at the recorded checkpoint | `state.respawn` col 10 row 5, both kids not alive, `respawn(state)` returns true, then `emmy.x` is 320, `emmy.y` is 160, `javi.alive` is true and `state.active` is `"emmy"` |
| 29 | `Pickups.checkEnd` | reaching the end marker sets the win state | grid END, Emmy at x 640 y 160 so she overlaps the `X`, `checkEnd(state, emmy)` returns true, then `state.won` is true |
| 30 | `Game.update` | input stops once the level is won | Emmy at x 100 and y 36 on FLAT, standing on row 2 rather than inside it, `update(state, {right: true}, 100)` returns true and `emmy.x` is 124; then with `state.won` set true, a second `update(state, {right: true}, 100)` returns false and `emmy.x` is still 124 |
| 31 | `Game.update` | a long run leaves the state arrays at their starting length `[Q:Memory]` | 1 enemy at x 100 y 40 and 1 apple, Emmy at x 0 y 36, 600 calls of `update(state, {right: true, act: true}, 16.67)`, the last returns true, then `state.enemies.length` is 1 and `state.apples.length` is 1. It does not assert on `state.ball`: at most 1 ball is already pinned by test 13, and `Array.isArray` does not exist in this engine |
| 32 | `Game.swap` | the incoming kid arrives where the outgoing kid stands, and a swap the player chooses grants no immunity | Emmy at x 100 y 36 with `facing` -1, Javi left at x 0 y 0, both alive, Emmy active, `swap(state)`, then `javi.x` is 98, `javi.y` is 30, `javi.facing` is -1, the result is `"javi"` and `state.invulnMs` is 0 |
| 33 | `Enemies.collide` | a hurt hands over on the spot and grants immunity | Emmy at x 100 y 36, 1 enemy 24 by 24 at x 100 y 40 with `vx` 0, `collide(state, 0)`, then `state.invulnMs` is 1000, the result is `"hurt"`, `state.active` is `"javi"`, `javi.x` is 98 and `emmy.alive` is false |
| 34 | `Game.update` | immunity runs out and the next touch costs a kid | Emmy at x 100 y 36, 1 enemy at x 100 y 40 with `vx` 0, `state.invulnMs` 50, 1 call of `update(state, {}, 25)`, then `emmy.alive` is true and `state.invulnMs` is 25; a second identical call, then `emmy.alive` is false and `state.active` is `"javi"` |

## Presentation (step 3)

Canvas 960 by 540, scrolling horizontally only, the camera centred on the active kid and clamped to the level ends. The level is 240 by 20 tiles, so the world is 7680 by 640 px; the camera shows 30 tiles at a time. Vertically the view is fixed with world y 100 at screen y 0, which shows rows 4 to 19 and no more, so the level itself stays inside those rows.

- Background: a flat jungle green, `#1b4332`, with a lighter band `#2d6a4f` behind the play area.
- Solid tiles: `#6b4423` earth with a `#40916c` grass cap 6 px tall on any tile whose cell above is empty.
- Emmy: a 20 by 28 figure, skin `#f1c27d`, a blue dress `#4895ef`, blonde curls drawn as 3 overlapping circles in `#ffd166` above the head, and 2 blue eye dots `#1d3557`.
- Javi: a 24 by 34 figure, skin `#c68642`, a red shirt `#e63946`, dark hair `#2b2d42` as a single rounded cap, and 2 brown eye dots `#5a3825`.
- Apple, soccer ball and annoyance stars are drawn with `fillText` as the emoji glyphs for apple, soccer ball and star, sized 20, 16 and 12 px, which needs no image files. On Windows these come from Segoe UI Emoji.
- Enemies: a 24 by 24 body in `#90be6d` with a darker `#52796f` snout 8 px wide on the side it faces, which is the sign of its `vx`, and 1 eye dot in `#1d3557`.
- Stars: `starsPerEnemy` stars circling the enemy's head on a 1200 ms orbit, radius 14 px, drawn only while `annoyedMs` is above 0. The angle comes from `annoyedMs` rather than a clock, so the renderer needs no `Date`.
- The checkpoint: a flag, a 4 px pole 32 px tall in `#f1faee` with a `#e63946` triangle at the top. The end marker: the stolen stash, 3 apple glyphs at 20 px across the cell and the one above it. The start cell is drawn as empty.
- A control hint, 14 px in `#b7e4c7`, bottom left: the 4 keys in words. A page that opens from a double-click has nowhere else to say them.
- Only the active kid is drawn. The inactive one has no position of its own between hand-overs.
- Head-up display: the apple count as the apple glyph and a number, top left, 20 px, white; the active kid's name top right.
- A win screen: the play area dimmed to 60 percent black with "Apples recovered" and the final count centred.

Known pitfalls for this platform: `ctx.imageSmoothingEnabled` must be false or the shapes blur; `fillText` with an emoji needs the font set before measuring; and a `file://` page cannot load a web font, so every font is a system font stack.

## Input (step 3)

Left and right arrows or A and D to walk, Space or Up to jump, Shift to swap, F to act. Keys are read into the input object on `keydown` and cleared on `keyup`, never read inside the logic. The page calls `preventDefault` on the arrows and Space so the page does not scroll.

## Code style

ES3 era JavaScript, as the Constraints say, and check a method exists in that engine before using it rather than assuming the browser's. One namespace object per file, declared with `var` and assigned its functions as properties. 2 space indentation, semicolons, double quotes for strings. Function names in camelCase, namespaces in PascalCase, configuration keys in camelCase. Comments only where a number or a rule would otherwise look arbitrary, such as the reason the scream cooldown is longer than the stun. No comment restates what the line does.

---

## Build record

Coding agent: everything below this line is history, not instructions. Do not act on it.

### Sources

- The human's brief: a 2D side-scrolling platformer in the spirit of Donkey Kong Country, the Kongs replaced by 2 children, TDD with red and green tests, 1 easy level. Later additions in the same conversation: the game is named Don Kids Gone, the collectible is apples rather than bananas, the children are Emmy and Javi, Javi kicks a soccer ball and Emmy screams to annoy enemies for 3 seconds with stars circling their heads.
- Reference material for Donkey Kong Country: 2 extracts the human pasted from a web search, covering the story, the 40 level structure and the tag-team and animal buddy features. Nothing was fetched from the web, and no asset, name or sound from the original is used.
- WisePair playbook v2 (2026-11-23): the Plan or build a new feature workflow, the problem understanding, solution options and test plan, step report and deliverables modules, the build spec template and the development quality standard.

**AI use:** Claude (Claude Code) was used to design the architecture, the configuration numbers, the function contracts and the 31 tests, and to write this document. It was given the brief above, the playbook, and read-only access to this repository and the machine it runs on.

### Design decisions

- A tile grid level rather than free rectangles, chosen by the human from 2 options, because the level is readable and editable as text and every expected value in a test can be worked out by hand from the grid. The cost accepted is that platforms align to the grid and there are no slopes.
- Logic separated from drawing and input, with the logic forbidden to touch the DOM, because it is the only way to run a test from a command line on this machine. The option of 1 file with logic and drawing together was rejected: it makes the TDD the human asked for impossible.
- ES5 and classic script tags rather than ES modules, because a page opened from `file://` refuses modules and the command line runner is JScript. The alternative, a local web server, was rejected because nothing may be installed.
- `cscript` as the test runner, proven on this machine before the design was agreed, after Node, Python and headless Edge were all found unavailable. Headless Edge produced neither a DOM dump nor a screenshot, so it was ruled out as a way to run the tests.
- Time passed into the logic rather than read from a clock inside it, so the 3 second stun is tested by advancing 2999 ms and then 1 ms with no sleeping.
- The scream cooldown set longer than the stun, so an enemy cannot be held annoyed forever.
- Emoji glyphs for the apple, the ball and the stars, and drawn shapes for the children, because there is no artist and no asset pipeline, and the children's described hair and eye colours cannot be expressed by an emoji.
- The tested code is ES3 era, not ES5 as this document first said. The runner's engine was measured on 2026-12-08, after step 1 came back, and `Object.keys`, `Array.isArray`, `forEach`, `map`, `filter`, `indexOf`, `trim`, `bind` and `JSON` are all absent under `cscript`. The alternative of writing modern JavaScript and running the tests in a browser was already closed, because headless Edge is blocked on this machine.

### Quality attributes

- **Security:** Not affected, since it runs offline from local files with no input but the keyboard.
- **Performance:** Affected. A fixed step of 1000 / 60 ms, and collision tested only against the tiles an entity overlaps rather than the whole grid.
- **Load handling:** Not affected, as nothing is queued and there is no external dependency.
- **Resiliency:** Not affected, as there is no dependency that can fail.
- **Long-running operation:** Affected. The page stays up with per-enemy stun timers, so finished timers, the spent ball and defeated enemies are removed in the same step they end rather than left behind.
- **Memory:** Affected. No array or collection grows without bound during play: the enemies and the apples are created once at level load and are marked rather than added to or removed, at most 1 ball exists at a time, and an annoyed enemy's stars are drawn from its `annoyedMs` with no objects behind them. The ball and the recorded checkpoint are bounded named state and are meant to outlive the frame that made them; what must not happen is an array that keeps growing. Test 31 pins that over a 10 second run.
- **High availability:** Not affected, since it is 1 local page with no instance to agree with.
- **Concurrency:** Not affected, as it is single threaded with no workers.
- **Caching and refresh:** Not affected, because the only startup data is the level itself and reloading the page is the refresh.

### Test candidates

All 31 candidates were proposed by the assistant and accepted by the human, 30 of them as first proposed and candidate 31 added on review of the quality attributes. Their expected values come from this document's Configuration and Functions sections, worked out by hand; the numbering matches the Test list above.

Candidates 7, 13, 20, 26 and 30 were reworded after they were accepted, without changing what they pin. As first written, each one's first assertion expected the value an empty stub returns, so it would have passed in the red step and proved nothing. Each now asserts a positive outcome first and the refusal second.

Candidates 27, 29, 30 and 31 were corrected again after step 1 came back red, on review of the tests the agent wrote from them, still without changing what they pin. 27 and 29 had no grid fixture, so the agent built ragged ones; they now use CHECK and END. 30 gave Emmy no y, and the y chosen put her inside the solid row where `moveX` must collide, so `emmy.x` could never reach 124; she now stands on the row at y 36. 31 asserted that the ball is not an array through `Array.isArray`, which does not exist in this engine and would have errored once the logic worked; that assertion is dropped, since test 13 already pins 1 ball at a time.

| # | Candidate (test name and scenario) | Proposed by | Expected value and source | Disposition | Reason |
|---|---|---|---|---|---|
| 1 to 8 | Movement: walls, landing, ceilings, bounds, gravity, terminal speed, jumping from the ground only, Emmy above Javi | Assistant | Hand-worked from the fixtures and the Configuration table | Accepted | |
| 9 to 11 | Tag team: swap, the inactive kid's immunity, swap refused with 1 kid left | Assistant | Hand-worked from Functions | Accepted | |
| 12 to 16 | Ball: spawn position and direction, 1 in play, enemy hit, wall, range | Assistant | Hand-worked from Configuration | Accepted | |
| 17 to 20 | Scream: radius, recovery at exactly 3000 ms, annoyed enemy harmless, cooldown | Assistant | Hand-worked from Configuration | Accepted | |
| 21 to 24 | Enemies: wall turn, ledge turn, stomp and bounce, side touch | Assistant | Hand-worked from Configuration | Accepted | |
| 25 to 30 | Apples, checkpoint, respawn, win, input stopped after the win | Assistant | Hand-worked from Functions | Accepted | |
| 31 | Memory: a 10 second run leaves the state arrays at their starting length `[Q:Memory]` | Assistant | Hand-worked from the Memory decision | Accepted | Added after the first 30, because the Memory attribute is marked Affected and no other test covers its decision |
| 32 to 34 | The hand-over: the incoming kid arrives where the outgoing one stood, a hurt hands over with immunity, the immunity expires | Assistant | Hand-worked from the new `Game.swap` and `Enemies.collide` wording | Accepted | Added for step 2b, after review found that swap left the partner behind. Each fails against the step 2 logic on its first assertion |

Acceptance criteria that no test covers, each with its reason:

| Criterion | Why no test |
|---|---|
| Easy and enjoyable, about 3 minutes at a first-time pace | Only play can judge it; checked by playing the level before hand-over |
| Opens by double-clicking the page with nothing installed | Checked by doing it on the target machine, not by a unit test |
| Stars circle an annoyed enemy's head | The 3 second rule is tested; the drawing is in the untested shell |
| A swap the player chooses grants no immunity | It cannot fail against the code as it stands, so it is no red test. It rides as the last assertion of test 32, which does fail first |

### Step plan

| # | Step | What it covers | Status |
|---|---|---|---|
| 1 | Runner and red tests | `tests/run-tests.js`, `tests/tests.js` with the fixtures and all 31 tests, and every logic file as stubs returning typed defaults. Done when every test fails on its own assertion and none errors | Done, red at 04dfc91 after 2 prompts |
| 2 | Logic | The rules behind all 31 tests in the 8 logic files. Done when all 31 pass and none is skipped | Done, green at ccc4990 after 1 prompt |
| 2b | The hand-over | Tests 32 to 34 red, then `Game.swap`, `Enemies.collide`, `Game.update` and `Game.respawn` changed so the incoming kid arrives where the outgoing one stood and a hurt hand-over is not instantly fatal. Done when all 34 pass | Done, red and green at 1bd5ec8 in 1 prompt |
| 3 | Shell | `index.html`, `src/render.js`, `src/input.js` and the 240 by 20 `src/leveldata.js`. Done when the level can be played start to finish by double-clicking the page, with every test still green | Done at b569b3c in 1 prompt, reviewed, not yet played |
| 4 | Play and review fixes | What play and review turn up, each fixed test-first with a new red test against the previous commit | Not started |

### Prompts

Steps 3 and 4 are sketches. Final prompt text is written just before each step is handed over, because a prompt written before the earlier steps land is speculative.

The rules file for every step so far is `prompts\RULES.md`, SHA-256 8FFF85C2.

#### Step 1 prompt

`prompts\01.md`, SHA-256 E1AE3C40, naming `prompts\RULES.md` at 8FFF85C2.

What came back, from `reports\01.md`: the 10 files the prompt named and nothing else, no questions, and a run of 31 FAIL, 0 ERROR, exit 1. Verified by running the suite independently. Review found 4 defects that would only have surfaced in step 2, 3 of them caused by the contract rather than the agent: the engine is ES3 era and not ES5 as the contract said, test 31 called `Array.isArray` which does not exist here, test 30 placed Emmy inside a solid row so its expected x was unreachable, and tests 27 and 29 used ragged grids because the contract named no fixture for them.

After the fact: the prompt inherited the contract's errors and the agent had no way to catch them, since it was told not to adapt a test. Measuring the engine before writing the Constraints section, rather than assuming ES5 from the words "Windows Script Host", would have prevented 3 of the 4. The 4th, the missing y in test 30, came from a Test list row that gave a position in 1 axis only; every position in a test row needs both.

#### Step 1 follow-up prompt

`prompts\01-2.md`, SHA-256 C63B56ED, naming `prompts\RULES.md` at 8FFF85C2.

What came back, from `reports\01-2.md`: the 4 tests corrected and the 2 new fixtures added, nothing else touched, no questions, and the run still 31 FAIL, 0 ERROR, exit 1. Verified independently, including a scan of all 11 JavaScript files for the 9 methods this engine lacks, which found none.

After the fact: naming the defect, its cause and the corrected contract row in the prompt itself worked well. Nothing to word differently.

#### Step 2 prompt

`prompts\02.md`, SHA-256 A23D3A46, naming `prompts\RULES.md` at 8FFF85C2. It named 4 rules of the contract that are easy to read past: nothing reads `Config` at load time, touching edges do not overlap, `updateBall` checks enemy then wall then range, and the exact ahead-column arithmetic in `Enemies.patrol`. It carried 1 override for this step only: where the Functions wording and a test cannot both be satisfied, the test wins and the disagreement goes in the report, because the rules file's "do not guess, pick nothing" would otherwise stop a step that has to produce working code.

What came back, from `reports\02.md`: the 8 logic files and nothing else, 455 lines, and a run of 31 PASS, 0 FAIL, 0 ERROR, exit 0. No test was touched and no test was followed against the contract. Verified by running the suite independently, by reading all 8 files against the Functions section, and by a sweep written for the review that the tests do not cover: 5,688 `moveX` cases and 5,688 `moveY` cases never left an entity inside a solid tile, 2,000 gravity steps never passed the terminal fall speed, the scream radius held exactly 120 px in and 121 px out, and test 31's scenario reached `Game.respawn` 0 times in 600 updates.

The agent asked 2 questions, both about the contract rather than its own code, and both were right. The Memory attribute said nothing allocated per frame outlives the frame, which the required persistent ball and recorded checkpoint contradict by design; it now reads that no array or collection grows without bound. `Level.tileAt` had an undefined corner where a column outside the grid meets a row above the top; the agent chose the wall and the contract now says so.

After the fact: a quality attribute written as an absolute, "nothing", read back as a rule the design itself breaks. The attribute should state the property that is actually being protected, here boundedness, rather than a stronger sentence that sounds safer. Naming the 4 easy-to-miss rules in the prompt worked: none of them came back wrong.

#### Step 2b prompt

`prompts\02b.md`, SHA-256 8028EAA0, naming `prompts\RULES.md` at 8FFF85C2. Written after review of the step 3 prompt found the hand-over bug. It is red and green in 1 step, with the failing run required in the report before any logic is written, and it names the 3 first failures the red run must show so a test that cannot fail is caught on the spot.

What came back, from `reports\02b.md`: the 4 files the prompt named and nothing else, no questions, a red run of 31 PASS, 3 FAIL, 0 ERROR, exit 1, and a green run of 34 PASS, exit 0. Verified by running the suite here, and the red run reproduced independently rather than taken from the report: the step 2 logic read out of git at ccc4990, the new tests copied over it in a scratch folder, and the suite run there gave the same 31 PASS, 3 FAIL and the same 3 first failures. A sweep then checked what the 3 tests do not: 1974 swap round trips returned the kid to exactly where it started, bottom edges and centres line up after a hand-over, a swap neither grants nor clears immunity, an immune kid still stomps, and 10 seconds standing on an enemy cost 1 kid, then the second exactly 60 steps later, then a respawn with both alive, which is the 1 second window working as designed.

After the fact: naming the 3 first failures and their actual values in the prompt was the part that paid. Those values were measured against the step 2 logic before the prompt went out, so a test that could not fail, or one whose expected value was wrong, would have shown up in the agent's red run against a table rather than in a review afterwards. The red run being reproducible from a commit and a test file, with no trust in the report, is worth more than making red its own commit.

#### Step 3 prompt

`prompts\03.md`, SHA-256 3C9A315E, naming `prompts\RULES.md` at 8FFF85C2. Written before step 2b and revised after it, which is why the hash moved twice: it now expects 34 tests, and reviewing 2b showed that its list of the fields `LevelData.buildState()` must set still left `invulnMs` out, which would have made the countdown in `Game.update` produce NaN and turn the immunity silently back off in the game while every test stayed green.

Writing it was a review pass in its own right and it found 4 things, 3 of them contract defects corrected above: the runner loads the shell files so ES3 binds them too, the continuous jump heights are about 5 percent above what the fixed step delivers, and no obstacle can require Javi because the logic gives him no ability that gates movement. The 4th is the hand-over bug that became step 2b.

The prompt pins what the agent cannot see: the camera transform, what is drawn from the state rather than the grid, the art the Presentation section never named, the edge-triggered keys, and the level as 12 numbered rules with 2 scripts that measure the grid it produces. Whether the level is worth playing is left to a human, and the prompt says so.

What came back, from `reports\03.md`: the 4 new files and nothing else, no file modified, and both check scripts clean. Verified here by running all 3 of the step's checks independently: 34 tests still green, so the 3 new files load in the ES3 era engine; the grid is 20 rows of 240 with 30 apples, 9 enemies and 1 each of `S`, `C` and `X` at columns 2, 120 and 237, row 19 solid and rows 0 to 7 empty; and the scan for absent methods prints nothing.

The level was then proved rather than read. A reachability prover written for the review walks the grid as a graph of standing positions, 1 per kid, using the measured 123 px and 91 px rises and the column reach that follows from them. Every move it allows is one the real jump clears with room, so it under-reports: Javi reaches the checkpoint and the end, which means the level can be finished by the more limited kid, and Emmy reaches all 30 apples against Javi's 21, which is the 9 apples behind the 3 Emmy-only pockets. Its 3 self-test levels with known answers come out right, which matters because the first 3 test levels it disagreed with were all wrong themselves.

The page was then run. The Browser pane serves a local file as a `data:` snapshot, where the 11 relative script tags cannot resolve, so the repository was served over a loopback socket from a 40 line PowerShell script, which needs nothing installed. All 12 requests were served with no file missing, the first frame drew the ground, the grass line, 3 apples, Emmy and the head-up display, and the console stayed empty. Synthetic key events then measured the parts most likely to be subtly wrong: 1 held press of Space gave exactly 1 jump over 48 steps, 1 held Shift gave exactly 1 swap over 30 steps, and after that swap Javi's centre and bottom edge matched Emmy's to the pixel, which is step 2b working in the real game rather than in a test. `state.invulnMs` read 0 rather than NaN, so `buildState` sets it.

After the fact: the prompt's 2 check scripts did the work they were written for, and the structural evidence they produce is worth more than the agent's prose. What they cannot do is look, which is where both findings came from: 1 from reading the renderer and confirming it on screen, 1 from working the tunnel's entrance through the physics by hand.

#### Step 4 prompt sketch

Written once play and review have produced a list. Each fix carries its own new test, proven red against the previous commit first.

### Triage of what came back

| # | Step | What changed beyond the prompt or the contract | Necessary or incidental | Disposition | Reason |
|---|---|---|---|---|---|
| 1 | 1 | Test display names reworded from the Test list's wording | Incidental | Accepted | Every assertion matches the contract; only the printed name differs |
| 2 | 1 | `assertTrue` and `displayValue` helpers added, beyond the 3 helpers named under Fixtures | Incidental | Accepted | Test-side plumbing with no bearing on what is pinned; `assertTrue` went again in 01-2 when its only caller did |
| 3 | 1 | The runner enumerates `src\*.js` instead of loading a named list | Necessary | Accepted, with a condition | The contract named no load order. It is safe only while no file reads `Config` at load time, so step 2's prompt requires every configuration read to sit inside a function |
| 4 | 2 | `Game.respawn` throws when `state.respawn` is null and the grid holds no `S` cell | Necessary | Accepted, and the contract now says so | The contract gave the function no answer for that case. Throwing is right: it is a broken level, not a reachable game state, and the review's sweep confirmed 600 updates of test 31's `S`-less grid never reach it |
| 5 | 2 | `Enemies.patrol` returns `"moved"` without moving when `vx` is 0 | Incidental | Accepted | No contract rule covers a standing enemy, and no level data gives one `vx` 0. The guard is harmless and the alternative, reading it as a turn, would flip `vx` to another 0 |
| 6 | 2 | `Pickups.collect` tests its own rectangle overlap rather than calling `Physics.overlaps` | Incidental | Accepted | An apple is a `col` and a `row`, not a rectangle with `width` and `height`, so `Physics.overlaps` cannot take it as it stands. The inlined test uses the same strict edges, which tests 25 and 26 pin |
| 7 | 3 | `src\leveldata.js` compares grid characters with single quotes, against the Code style rule of double quotes | Necessary | Accepted, and reported before it was asked about | The step's own grid check matches any double-quoted run of grid characters, so `"S"` would have counted as a 1 character row and broken the length line. The agent chose the deviation to keep the check honest and said so. The better fix is a tighter check, `"([.#AECSX]{8,})"`, after which the quotes can go back |
| 8 | 3 | `Input.read` is defined inside `Input.attach` rather than beside it, so it does not exist until the page attaches | Incidental | Accepted | The contract lists both on the namespace and `index.html` attaches before the first frame, so nothing is broken. It is the closure holding the key state, which is reasonable, and the shell has no test to care |

### Test evidence

Red run: `cscript //Nologo tests\run-tests.js` at 04dfc91 on 2026-12-08, read by the assistant from its own run, not from the agent's report. Result: 0 passed, 31 failed, 0 errored, exit 1. Every row below is that same run, so the command, the result and the date are not repeated per row.

Green run: the same command at ccc4990 on 2026-12-08, again read by the assistant from its own run. Result: 31 passed, 0 failed, 0 errored, exit 0. Every `PASS` below is that same run, and for tests 32 to 34 the green run is the one at the step 2b commit: 34 passed, 0 failed, 0 errored, exit 0.

Tests 32 to 34 are red and green in 1 commit, so their red column names the commit the red run was produced against rather than a commit of its own. That run was not taken from the agent's report: the assistant read the step 2 logic out of git at ccc4990, copied the new tests over it in a scratch folder and ran the suite there, which gave 31 passed, 3 failed, 0 errored, exit 1, with each of the 3 failing on the first assertion the prompt had predicted.

| Test | Red commit | Red: assertion it failed on | Fix commit | Green: command, result, date |
|---|---|---|---|---|
| 1 moveX stops at a solid tile | 04dfc91 | expected true, actual false | ccc4990 | PASS |
| 2 moveY lands on a tile and zeroes vy | 04dfc91 | expected "landed", actual "" | ccc4990 | PASS |
| 3 moveY stops at a ceiling | 04dfc91 | expected "ceiling", actual "" | ccc4990 | PASS |
| 4 moveX stays inside the bounds | 04dfc91 | expected true, actual false | ccc4990 | PASS |
| 5 applyGravity adds gravity times elapsed | 04dfc91 | expected 200, actual 0 | ccc4990 | PASS |
| 6 applyGravity caps at terminal speed | 04dfc91 | expected 900, actual 0 | ccc4990 | PASS |
| 7 jump only works from the ground | 04dfc91 | expected true, actual false | ccc4990 | PASS |
| 8 Emmy jumps higher than Javi | 04dfc91 | expected true, actual false | ccc4990 | PASS |
| 9 swap makes the inactive kid active | 04dfc91 | expected "javi", actual "" | ccc4990 | PASS |
| 10 collide leaves the inactive kid safe | 04dfc91 | expected "none", actual "" | ccc4990 | PASS |
| 11 swap refused with 1 kid left | 04dfc91 | expected "emmy", actual "" | ccc4990 | PASS |
| 12 kick spawns a ball in front of Javi | 04dfc91 | expected "kicked", actual "" | ccc4990 | PASS |
| 13 kick refused while a ball is in play | 04dfc91 | expected "kicked", actual "" | ccc4990 | PASS |
| 14 updateBall defeats the first enemy | 04dfc91 | expected "enemy", actual "" | ccc4990 | PASS |
| 15 updateBall removed at a solid tile | 04dfc91 | expected "wall", actual "" | ccc4990 | PASS |
| 16 updateBall removed at its range | 04dfc91 | expected "range", actual "" | ccc4990 | PASS |
| 17 scream annoys inside the radius only | 04dfc91 | expected 2, actual 0 | ccc4990 | PASS |
| 18 stun recovers at exactly 3000 ms | 04dfc91 | expected 1, actual 0 | ccc4990 | PASS |
| 19 an annoyed enemy does not hurt | 04dfc91 | expected "none", actual "" | ccc4990 | PASS |
| 20 scream refused during the cooldown | 04dfc91 | expected 1, actual 0 | ccc4990 | PASS |
| 21 patrol turns at a wall | 04dfc91 | expected "turned", actual "" | ccc4990 | PASS |
| 22 patrol turns at a ledge | 04dfc91 | expected "turned", actual "" | ccc4990 | PASS |
| 23 stomp defeats and bounces | 04dfc91 | expected "stomp", actual "" | ccc4990 | PASS |
| 24 a side touch costs the active kid | 04dfc91 | expected "hurt", actual "" | ccc4990 | PASS |
| 25 an apple is collected and counted | 04dfc91 | expected 1, actual 0 | ccc4990 | PASS |
| 26 an apple does not count twice | 04dfc91 | expected 1, actual 0 | ccc4990 | PASS |
| 27 the checkpoint records the respawn | 04dfc91 | expected true, actual false | ccc4990 | PASS |
| 28 respawn returns both kids | 04dfc91 | expected true, actual false | ccc4990 | PASS |
| 29 the end marker sets the win state | 04dfc91 | expected true, actual false | ccc4990 | PASS |
| 30 input stops once the level is won | 04dfc91 | expected true, actual false | ccc4990 | PASS |
| 31 a long run keeps the arrays bounded | 04dfc91 | expected true, actual false | ccc4990 | PASS |
| 32 the incoming kid arrives on the spot | ccc4990 | expected 98, actual 0 | 1bd5ec8 | PASS |
| 33 a hurt hands over with immunity | ccc4990 | expected 1000, actual 0 | 1bd5ec8 | PASS |
| 34 immunity expires and the next touch costs | ccc4990 | expected true, actual false | 1bd5ec8 | PASS |

**Not verified:** the game has not been played by a human, which is the only test of the criterion that it be easy and enjoyable, and it has not been opened by double-clicking the page, which is the acceptance criterion for running with nothing installed. What has been shown is narrower: the first frame draws, the console stays empty, 1 held key press gives exactly 1 jump and 1 swap, and a prover that under-reports what a kid can do finds the end and all 30 apples reachable. The frame rate is unmeasured. The runner mechanism itself was proven on a scratch probe on 2026-12-08, recorded under Design decisions, which is not evidence for any test in this table.
**Test report:** there is no CI for this repository. The local run of `cscript //Nologo tests\run-tests.js` at the final commit stands in for it.
**Coverage:** no coverage tooling exists for JScript under `cscript`, so coverage is not reported. The 8 logic files are covered by the 34 tests; the 4 shell files are not covered by design.
**Measurements:** Performance and Memory are marked Affected. No profiler is available with nothing installed, so the measurement is the browser's own frame timing read from the page during play, reported as frames a second at the final commit.

### Disabled tests

| Test | Reason | Ticket, if there is one |
|---|---|---|
| | | |

### Bugs found

| # | Bug | How found (play, review, simulation) | Status |
|---|---|---|---|
| 1 | `Game.swap` left the partner wherever it was last, and `Enemies.collide` calls it when the active kid is hurt, so losing Emmy at column 100 handed the player Javi standing at the start with the camera snapped back there | Review, while writing the step 3 prompt. No test covered it: tests 9 and 11 pin the returned name only | Fixed in step 2b, tests 32 and 33 |
| 2 | Placing the incoming kid where the other fell drops it inside the enemy that just hit, so the second kid dies on the next step and 1 touch costs both. Found as a consequence of fixing bug 1, before it was written | Review, by working the fix through `Game.update`'s order | Fixed in step 2b with `invulnMs`, tests 33 and 34 |
| 3 | A solid tile gets its grass cap only when the cell above is exactly `.`, so every tile under an apple, an enemy or a marker is drawn bare. With 30 apples mostly on the ground, the grass line carries a brown notch under each one | Review, read in `src/render.js` and then seen on screen | Open, for step 4. The fix is `!== "#"` in place of `=== "."` |
| 4 | The Emmy-only tunnel sits on a platform 3 tiles up with its ceiling 1 tile above that, so entering it means crossing into the tunnel column with her head inside a 4 px band, roughly 5 frames wide, as she falls back from the ceiling she has just hit. It is enterable and it is fiddly, against a brief that asks for easy | Review, worked through `Physics.moveX` and `moveY` by hand after the agent flagged the clearance | Open, for step 4. Moving the tunnel down to the main surface, row 17 with row 16 solid, makes it a pocket Emmy walks into |

### Lessons

Written as they are learned rather than at the end, so the reason is still fresh.

- Measure the runtime before writing the Constraints section. "Windows Script Host" was read as ES5 and it is ES3 era; 3 of the 4 defects in step 1 came from that 1 assumption, and a 4 line probe would have caught it before a single test was written.
- A test list row that gives a position in 1 axis lets the agent choose the other, and it chose one that made the test unpassable. Every position in a test row needs both axes, and every fixture a test needs has to be named in the contract rather than left to the agent to invent.
- Check the test list for assertions that expect what an empty stub returns, before the prompt goes out. 5 of the first 30 would have passed in the red step and proved nothing. The rule exists in the template; applying it to each row by hand is the part that was skipped.
- Work out what a new test prints against today's code, and put that in the prompt. Step 2b went out with a table of each new test's first assertion, its expected value and its value today, all 3 measured here first. A test that cannot fail, or an expected value that is wrong, then shows up in the agent's own red run against that table instead of in a review after the logic is written.
- Ask what a fix does before writing it, not only what the bug does. Making the partner arrive where the other fell was the obvious fix and it would have dropped the second kid inside the enemy that just landed the hit, so 1 touch cost both. The bug was annoying; the fix alone would have been worse. Working it through `Game.update`'s order on paper is what turned a 1 function change into the right 4 function change.
- A quality attribute written as an absolute reads back as a rule the design itself breaks. "Nothing allocated per frame outlives it" sat beside a contract that requires a persistent ball and a recorded checkpoint, and the coding agent had to stop and ask which of the 2 to believe. State the property being protected, here that no collection grows without bound, not the strongest sentence available.
- Tests written from the contract pass when the contract is wrong in the same way, so the green run is not the whole review. The independent sweep over 11,376 collision cases, 2,000 gravity steps and the scream boundary checked properties no test pins, and it is what shows that `Game.respawn`'s undocumented throw is unreachable in test 31 rather than merely untriggered on 1 run.
- Git line ending conversion breaks the freeze-by-hash mechanism. These files are LF in the working copy and git will write CRLF on a fresh checkout, which changes every prompt's SHA-256 and would stop an agent on a mismatch nobody caused. A repository that commits its prompts needs `.gitattributes` with `* text=auto eol=lf`, added here on 2026-12-08 and verified by comparing the committed blob of `prompts\01.md` with the working copy: both hash E1AE3C40, so a fresh checkout reproduces the bytes the hash was taken from.

---

Playbook: WisePair v2 (2026-11-23, modified)

Co-Authored-By: Claude
