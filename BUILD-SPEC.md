# Don Kids Gone

**Date:** 2026-12-09
**Status:** DONE. All 9 steps are closed, 40 tests are green and every bug is fixed. On 2026-12-10 the game was played with the keyboard and finished by a person, on a page opened by double-clicking `index.html`, with Start again pressed on the win screen and working, and nothing was reported as broken. 1 requirement is knowingly not met and was closed by the human's decision rather than by work: the brief asks for about 3 minutes at a first-time pace and the level is about half a minute by driver. What is left open is only about the prompts: triage row 13, and row 14's wording note on a frozen prompt
**Verified against:** WP_Game_Level2 main d107032 plus the step 8 play notes, on 2026-12-10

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
| Page | `index.html` | 3 | The canvas, the script tags in order, the frame loop, and from step 8 the mouse listeners that work the Start again button |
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
| `enemyWidth` | 27 | px |
| `enemyHeight` | 36 | px |
| `appleCount` | 30 | apples in the level |
| `starsPerEnemy` | 3 | stars |
| `starOrbitMs` | 1200 | ms per full circle |

The scream cooldown is deliberately longer than the stun. A cooldown shorter than 3000 ms would let the player re-scream before an enemy recovers and hold it annoyed forever.

`invulnMs` exists because a hand-over puts the incoming kid exactly where the other one fell, which is inside the enemy that just hit. Without a moment of immunity the second kid dies on the next step and 1 touch costs both. It is granted only by a hurt and by a respawn, never by a swap the player chooses, or holding the swap key would make the pair immortal.

The enemy box went from 24 by 24 to 24 by 32 in step 4, so that the drawn croc would not be taller than its own hitbox, and to 27 by 36 in step 5 because the crocs were asked to be bigger. A sprite drawn past its box lies to the player, who lands on a head that is not there, so the box moves with the drawing rather than the other way round. 36 is the height; 27 is 24 scaled by the same 1.125, which keeps the croc's proportions rather than stretching it.

A croc no longer fills exactly 1 tile at 36 px. Its feet still rest on the tile boundary, because `LevelData.buildState` places it at `(row + 1) * tileSize - enemyHeight`, but its head now rises 4 px into the cell above. Every consequence below was measured against the code at 712b9db by forcing the values in memory, with no file changed, rather than reasoned about:

- No croc in the level has a solid cell directly above it, so the 4 px of head never enters a wall. Checked for all 9.
- The box still fits inside its own cell horizontally: it spans 4 to 31 px of a 32 px cell.
- `Enemies.patrol` now reads 2 rows instead of 1, since the box spans a tile edge. Over 4000 steps each, all 9 crocs cover the same ground as before to within 3 px, and that difference is the wider box meeting a wall marginally sooner, not the extra row. So no croc's beat changed.
- A stomp onto the head still returns `"stomp"` with the bounce at -520, a side touch at floor level still returns `"hurt"`, and a kid whose feet rest exactly on the head line still returns `"none"`, because `Physics.overlaps` is strict and the 2 edges only meet.
- The hurt box is now 12 px taller than it was at 24, so clearing a croc in a jump needs 12 px more height, against rises of 123 px and 91 px. Nothing in the level is near that margin.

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
  The incoming kid is placed whether or not it fits: Javi is 6 px taller than Emmy, so swapping to him in a tunnel 1 tile tall leaves him unable to walk until the player swaps back, which always works because Emmy fits anywhere he does. That is a known limitation and the reason no enemy may stand in or beside a tunnel that tall: a hurt hand-over there would strand him with no live partner to swap back to. The level has exactly 1 such tunnel, the pocket at columns 164 to 169 of row 17, and the rule is checked rather than trusted: every enemy was patrolled 6000 steps against the step 7 grid and none reaches columns 163 to 169, the 2 nearest covering 92 to 137 and 177 to 208. Moving that pocket onto the main floor in step 7 is what made the check worth running, since a pocket in the air is somewhere an enemy can never walk and a pocket on the ground is not.
- `Game.respawn(state)` sets both kids alive at the recorded respawn cell, or at the start cell when `state.respawn` is null, makes Emmy active, clears the ball and every annoyance, sets `invulnMs` to the immunity duration, and returns true. It throws when `state.respawn` is null and the grid holds no `S` cell, since that is a broken level rather than a state play can reach.
- `Game.update(state, input, elapsedMs)` runs 1 fixed step in the order given under Control flow, counting `state.invulnMs` down by the elapsed milliseconds and flooring it at 0, and returns true when it ran. It returns false and changes nothing when `state.won` is true.

### Shell files, not tested

- `src/render.js`: `Render.draw(ctx, state)` draws the visible part of the world, both kids with the inactive one following, the enemies with their stars, the apples, the ball, the markers and the apple count. Once `state.won` is true it draws the beach win screen instead and returns, so no part of the world is drawn after the level is finished. Apples and enemies are drawn from `state`, never from the grid, which keeps its `A` and `E` characters after a pickup or a defeat.
- `src/render.js`, from step 8: `Render.restartButton` is the Start again button's rectangle on the canvas, `Render.restartHover` the flag that picks its fill, `Render.restartHit(px, py)` the test of a canvas point against that rectangle, and `Render.drawRestartButton(ctx)` the drawing, called at the end of `Render.drawWinScreen`. The hit test lives here and not in the page because the runner evaluates every file under `src`, so it can be tested, while `index.html` cannot.
- `index.html`, from step 8: 2 listeners on the canvas. `mousemove` sets `Render.restartHover` and the cursor, `click` replaces `state` with a fresh `LevelData.buildState()`. Both do nothing unless `state.won` is true. `canvasPoint` turns a client position into a canvas position by the element's rendered size, so a zoomed or scaled page still hits the button. No logic file knows about restarting: the page throws the old state away rather than resetting it.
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

`makeEnemy` stays 24 by 24 while the enemy box moves, through 24 by 32 in step 4 and 27 by 36 in step 5. It is the fixture for tests 10, 14, 19, 21 to 24, 33 and 34, which pin rules that hold whatever size the box is: a patrol turns at a wall, a stomp beats a side touch, a hurt hands over. Re-deriving 6 green tests to carry a number they do not test would risk them for nothing. Test 35 is what ties the enemy the game actually builds to the configuration, and it asserts the literal sizes against `LevelData.buildState`, so a wrong configuration number still fails a test. Test 36 is the first deliberate exception to the rule above: it builds its enemy from `Config.enemyHeight` because its subject is the stomp rule at whatever height is configured, so a literal there would make it agree with itself.

Tests 35, 37 and 38 are the other exception, and a different one: they read the real level through `LevelData.buildState()` rather than a fixture, because their subject is the level data itself. A fixture grid cannot see that a pocket is in the wrong place, which is how bug 4 survived 36 green tests. They are the only tests that drive `Game.update` against the shipped level, and they are deliberately few: a fixture is still the right tool for every rule that holds whatever the level looks like.

Tests 39 and 40 extend test 36's exception rather than adding a third one: they read `Render` and `Config` directly and build no state at all, because their subject is a rectangle on the canvas and not a game rule. They are the first tests of the shell, which until step 8 was untested by design. Nothing changed in that design: the renderer is still untestable here, and what these 2 reach is the 1 piece of it that is arithmetic rather than drawing. Each opens by asserting that the thing it is about to call exists, which is what makes the red run a failure with an expected and an actual value instead of an engine error.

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
| 35 | `LevelData.buildState` | every enemy in the level is the configured size with its feet on the floor | `buildState()`, then `enemies[0].height` is 36, `enemies[0].width` is 27, `(enemies[0].y + enemies[0].height) % tileSize` is 0, and across all 9 enemies none has a different size or feet off the boundary |
| 36 | `Enemies.collide` | a kid landing on an enemy's head stomps it, and the head is where the drawing puts it | 1 enemy at x 100 with `height` `Config.enemyHeight` and `y` 192 minus that height, `vx` 0, built inline rather than with `makeEnemy`; Emmy active at x 104 y 137 with `vy` 300, so her feet are at 165, `collide(state, 0)` returns `"stomp"`, then `enemies[0].alive` is false and `emmy.vy` is -520 |
| 37 | `Game.update` | Emmy walks into the Emmy-only pocket along the main floor and takes the 3 apples in it | `LevelData.buildState()`, Emmy active at x 5120 with her feet on row 18 and `onGround` true, 60 calls of `update(state, {right: true}, 1000 / 60)`, then `state.applesTaken` is 3 and `emmy.alive` is true |
| 38 | `Game.update` | Javi is too tall for the pocket and stops at its mouth | the same state and the same 60 calls with Javi active, then `javi.x` is 5224, which is column 164's left edge minus his width, and `state.applesTaken` is 0 |
| 39 | `Render.restartHit` | the Start again button answers a point inside it and refuses one outside | `typeof Render.restartHit` is `"function"`, then `restartHit(830, 493)` is true and all 4 of `(739, 493)`, `(920, 493)`, `(830, 469)` and `(830, 516)` are false, which is the middle and then 1 px outside each of the 4 edges |
| 40 | `Render.restartButton` | the Start again button sits wholly inside the canvas | `typeof Render.restartButton` is `"object"`, then `x` and `y` are both at least 0, `x + width` is at most `Config.canvasWidth` and `y + height` at most `Config.canvasHeight` |

## Presentation (steps 3 to 8)

Canvas 960 by 540, scrolling horizontally only, the camera centred on the active kid and clamped to the level ends. The level is 240 by 20 tiles, so the world is 7680 by 640 px; the camera shows 30 tiles at a time. Vertically the view is fixed with world y 100 at screen y 0, which shows rows 4 to 19 and no more, so the level itself stays inside those rows.

Step 3 drew every figure as plain rectangles. Step 4 replaces the art with pixel sprites and a layered jungle backdrop, and changes nothing else: no new state, no new field on any entity, and no logic file touched but the 1 configuration number that makes an enemy fill its tile.

**How the art is built.** Every sprite, every tile and every backdrop layer is drawn once into an offscreen canvas the first time `Render.draw` runs, and from then on each frame only blits them. Nothing is fetched: no image file, no web font, no sound. The cache is built from fixed arithmetic rather than `Math.random`, so the same tile speckle and the same figure come out on every run. It is bounded and named, which the Memory attribute requires: about 40 small canvases, created once and never added to during play.

**What decides which sprite is drawn.** The renderer reads only fields that already exist, so animation costs the logic nothing.

- The walk frame is `Math.floor(Math.abs(kid.x) / 8) % 4`, so the legs are driven by distance covered rather than by a clock, and they stop when the kid stops.
- A kid with `onGround` false and `vy` below 0 uses the jump pose, and with `vy` 0 or above the fall pose. On the ground, a kid whose `x` is unchanged since the previous frame uses the standing pose and any other the walk cycle. A kid's `vx` cannot answer this: `Kids.walk` returns a distance and never assigns `vx`, so it is 0 at every moment of play. The renderer keeps the previous `x` itself, which is drawing state in the shell and not game state.
- Emmy uses the scream pose, and her burst is drawn, while `Config.screamCooldownMs - state.screamCooldownMs` is under 450 ms, which is the time since the scream fired. Javi uses the kick pose while `state.ball` is not null and its `travelled` is under 120 px, which is the follow-through of the kick that made it.
- `facing` picks the left or the right copy of the pose. Both are pre-rendered, so no frame flips a canvas.

**The art itself.**

- Backdrop: 4 flat layers, no gradients, each a strip tiled horizontally at its own fraction of `cameraX`, so the distance reads as depth. Sky `#9ad1e5` with a paler `#b8e0ea` band at the top, fixed; far hills `#5f9c7f` at 0.15; a tree canopy of `#3a5a40` trunks and `#40916c` crowns at 0.35; near fronds `#1b4332` at 0.6. Below the backdrop the ground band stays `#1b4332`.
- Solid tiles: `#6b4423` earth with a fixed speckle of `#78492a` and `#9a6b42` so a wall is not a flat slab, and a `#4caf50` grass cap 6 px tall with tufts rising 2 to 3 px above it. The cap is drawn on any tile whose cell above is not solid, which is every cell but `#`, so apples, enemies and markers no longer leave a bare notch in the grass line.
- Emmy: 20 by 28, pale skin `#f7dcc0`, blonde hair `#f0c04a` with curls framing her face, a red dress `#e2615f` shaded `#bc4442` at the hem, blue eyes `#2f6fd0`, brown shoes. Arms and legs swing through the 4 frame cycle.
- Javi: 24 by 34, the same pale skin as Emmy, dark hair `#3c2a20` as a cap with sideburns, a blue shirt `#3f7fd0` shaded `#2d61a6`, dark shorts `#30405a`, brown boots, brown eyes `#5a3a20`.
- Enemies: a 27 by 36 croc standing on its tile with its head 4 px into the cell above, body `#59a64a`, darker ridge and limbs `#3d7a33`, pale belly `#d7e8a8`, a snout with 2 white teeth on the side it faces, which is the sign of its `vx`, and 1 white eye with a dark pupil. Its feet alternate on the same 4 frame cycle, driven by its own `x`. The sprite is drawn at 27 by 36, never a 24 by 32 sprite stretched to fit, or the pixels come out uneven.
- The scream burst: 3 rings expanding from Emmy's mouth to exactly `screamRadius`, 120 px, over 420 ms, staggered 60 ms apart, stroked 3 px, from `#ffffff` through `#ffd166` to `#f77f00` and fading to nothing, with 12 spark streaks radiating from the ring. It expands to the radius that actually stuns, so the player learns the reach by watching it. It is drawn only while Emmy is the active kid, since the cooldown is state-level and a player who swaps mid-burst would otherwise see it come out of Javi.
- Apple, soccer ball and annoyance stars are drawn with `fillText` as the emoji glyphs for apple, soccer ball and star, sized 20, 16 and 12 px, which needs no image files. On Windows these come from Segoe UI Emoji.
- Stars: `starsPerEnemy` stars circling the enemy's head on a 1200 ms orbit, radius 14 px, drawn only while `annoyedMs` is above 0. The angle comes from `annoyedMs` rather than a clock, so the renderer needs no `Date`.
- The checkpoint: a flag, a 4 px pole 32 px tall in `#f1faee` with a `#e63946` triangle at the top. The end marker: the stolen stash, 3 apple glyphs at 20 px across the cell and the one above it. The start cell is drawn as empty.
- A control hint, 14 px in `#b7e4c7`, bottom left: the 4 keys in words. A page that opens from a double-click has nowhere else to say them.
- Both kids are drawn from step 5: the active one leads and the other follows a short way behind, as the partner does in the games this is an homage to. The follower is a drawing and not a body. It has no position in the state, it cannot be hurt, it collects nothing, it collides with nothing, and no logic function can see it. `Enemies.collide` and `Pickups.collect` are still handed `state.kids[state.active]` and nothing else, which test 10 pins.
- How the follower is placed: the renderer keeps a fixed ring of the last 30 frames of the leader, each entry holding its bottom centre, `facing`, `onGround` and `vy`. The follower is drawn at the first entry walking back from the newest whose path distance from the leader reaches 26 px, aligned bottom centre to its own box, which is the same alignment `Game.swap` uses. When the leader is standing still no entry is far enough away, so the follower stands 26 px behind its facing instead of on top of it. Its pose comes from the stored `onGround` and `vy` by the same rules as the leader's, so it jumps where the leader jumped; it never screams and never kicks, because those are the active kid's.
- The ring is reset to the current position whenever the leader moves more than 64 px in 1 frame, which is a respawn or the hurt hand-over rather than running. Without that the follower would streak across the level behind a kid who was teleported.
- A dead kid is not drawn. After a hurt the survivor walks alone until `Game.respawn` brings both back.
- Head-up display: the apple count as the apple glyph and a number, top left, 20 px, white; the active kid's name top right.
- The win screen, from step 6: the jungle is replaced rather than dimmed, by a beach. Flat bands of sky, sea and sand, a sun, clouds, foam and a palm at each edge, all drawn once into 1 offscreen canvas and blitted when the level is won. Javi and Emmy stand on the sand, both smiling, with an apple held up between them. Step 6 built it at 4 times size with each kid raising the arm on the outside of the pair, which left the apple nowhere to go but over Emmy's head, where it covered her hair and forehead: that is bug 6. Step 7 relaid it out at 5 times size, still exact nearest-neighbour scaling, with each kid raising the inside arm so their hands meet in the middle and the apple sitting between them. Measured on the delivered code: the apple's pixels touch Javi's raised hand over 163 of them and Emmy's over 47, and touch neither head at all. Emmy's raised arm is 2 columns wide and starts at column 0 so that her left hair lock still shows between the arm and her face, which is the only thing that separates a pale arm from a pale face at this size. A cartoon speech bubble over them says "It's snack time!". The apple count is written across the sand below them. The kids are their own sprites in a new cheering pose, blitted at 4 times size, so the win screen needs no second set of art and stays pixel for pixel the same characters.
- The beach is the 1 place the game leaves the level behind, so nothing on it reads from the grid, the camera or any entity: the only live values are `state.applesTaken` and, from step 8, `Render.restartHover`.
- The Start again button, step 8, is the only thing on any screen the mouse touches. It is 180 by 46 at x 740 y 470, which is the bottom right corner of the canvas with 40 px of sand to its right and 24 px below it. The count line is centred on x 480 and at its longest, `You took back 30 of 30 apples`, it is 450 px wide and ends at x 705, so there are 35 px between the text and the button at the fullest count. A 4 px dark border around a lighter fill, the same 2 rectangle treatment as the speech bubble above it; `#ffffff` resting, `#ffe066` under the pointer. The label is 123 px wide inside an inner box of 172. There is no keyboard way to restart, deliberately: adding one means a key that does nothing for the whole level and one thing on the last screen, which is worth a decision of its own rather than a line smuggled into this step.

Known pitfalls for this platform: `ctx.imageSmoothingEnabled` must be false on the main context and on every offscreen one or the sprites blur; `fillText` with an emoji needs the font set before measuring; a `file://` page cannot load a web font, so every font is a system font stack; and `document.createElement` may appear only inside a function body, never at file scope, because the test runner evaluates `src/render.js` in an engine that has no `document` and would throw before a single test ran.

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
- The level stays about half a minute long rather than being stretched to the 3 minutes the brief asks for, chosen by the human on 2026-12-10 after playing it to the end. The lever was the level and not the code: more columns in `src/leveldata.js`, more enemies and more apples, with no change to a rule and no new test. It was put as a choice with that cost stated and they chose the shorter level. Kept as a departure from the brief in the Quality attributes table rather than edited out of it, because a requirement that is quietly rewritten to match what was built stops being a requirement.
- `cscript` as the test runner, proven on this machine before the design was agreed, after Node, Python and headless Edge were all found unavailable. Headless Edge produced neither a DOM dump nor a screenshot, so it was ruled out as a way to run the tests.
- Time passed into the logic rather than read from a clock inside it, so the 3 second stun is tested by advancing 2999 ms and then 1 ms with no sleeping.
- The scream cooldown set longer than the stun, so an enemy cannot be held annoyed forever.
- Emoji glyphs for the apple, the ball and the stars, and drawn shapes for the children, because there is no artist and no asset pipeline, and the children's described hair and eye colours cannot be expressed by an emoji.
- The tested code is ES3 era, not ES5 as this document first said. The runner's engine was measured on 2026-12-08, after step 1 came back, and `Object.keys`, `Array.isArray`, `forEach`, `map`, `filter`, `indexOf`, `trim`, `bind` and `JSON` are all absent under `cscript`. The alternative of writing modern JavaScript and running the tests in a browser was already closed, because headless Edge is blocked on this machine.

### Quality attributes

- **Security:** Not affected, since it runs offline from local files with no input but the keyboard.
- **Performance:** Affected. A fixed step of 1000 / 60 ms, and collision tested only against the tiles an entity overlaps rather than the whole grid. Since step 4 the drawing is blits from a cache built once on the first frame, never shapes composed per frame, which is what keeps textured tiles and a 4 layer backdrop inside the budget. Measured at 0.61 ms a frame.
- **Load handling:** Not affected, as nothing is queued and there is no external dependency.
- **Resiliency:** Not affected, as there is no dependency that can fail.
- **Long-running operation:** Affected. The page stays up with per-enemy stun timers, so finished timers, the spent ball and defeated enemies are removed in the same step they end rather than left behind.
- **Memory:** Affected. The renderer's follower ring is 30 entries allocated once and written in place by a wrapping index, never pushed to, and the sprite cache is 47 canvases built once on the first frame, 42 of them before the win screen was added. No array or collection grows without bound during play: the enemies and the apples are created once at level load and are marked rather than added to or removed, at most 1 ball exists at a time, and an annoyed enemy's stars are drawn from its `annoyedMs` with no objects behind them. The ball and the recorded checkpoint are bounded named state and are meant to outlive the frame that made them; what must not happen is an array that keeps growing. Test 31 pins that over a 10 second run.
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
| 35 and 36 | The enemy box: every enemy fills its tile, and a kid landing on the head of one stomps it | Assistant | Measured against the code at 1813ce0, not hand-worked: 35 gives 24 where 32 is wanted, and 36 gives `"none"` where `"stomp"` is wanted because at 24 px the head is 8 px lower and the kid's feet never reach it | Accepted | Added for step 4, because the look needs a taller enemy and the suite could not see the box size at all: the only enemies it built were its own 24 by 24 fixtures |

Acceptance criteria that no test covers, each with its reason:

| Criterion | Why no test |
|---|---|
| Easy and enjoyable, about 3 minutes at a first-time pace | Met on easy and enjoyable, not met on 3 minutes, and closed on 2026-12-10 by the human's decision to leave the level as it is. A driver holding right finishes in 32.5 seconds with 0 deaths, so easy is measured; the person who played it to the end reported nothing wrong with it, which is the only reading enjoyable can have. The length was then put to them as a choice with the lever named, and they chose the shorter level. Recorded as a departure from the brief rather than quietly rewritten: the brief said about 3 minutes and the game is about half a minute by driver |
| Opens by double-clicking the page with nothing installed | Checked by doing it on the target machine, not by a unit test |
| Stars circle an annoyed enemy's head | The 3 second rule is tested; the drawing is in the untested shell |
| A swap the player chooses grants no immunity | It cannot fail against the code as it stands, so it is no red test. It rides as the last assertion of test 32, which does fail first |
| The characters read as drawn figures rather than rectangles | Only a human looking at them can judge it. The renderer is the untested shell by design, and a test that asserted a pixel colour would pin the drawing in place rather than check it |
| Emmy's scream shows a burst that reaches the radius it stuns | Same: the stun radius is pinned by test 17, and the drawing that matches it is in the shell |
| The frame rate does not drop when the art gets heavier | No profiler exists with nothing installed. Measured instead from the page's own frame timing before and after the step, recorded under Measurements |
| The win screen is a reward rather than a dialog box | Step 6 adds no rule, so it has no red test and does not pretend to: `state.won` and `state.applesTaken` are already pinned by tests 25, 26 and 29, and everything else about it is drawing. What the step still has to prove is that the suite stays at 36 green, which is what shows the new code loads in the ES3 era engine, and that it has been looked at |
| The follower trails the leader without sitting on top of it or streaking across the level | It is drawing state in the shell, which has no test by design, and what counts as a good gap is a judgment. The rules it follows are pinned in Presentation and checked by watching it, including a swap, a hurt and a respawn |
| The apple on the win screen reads as held between them rather than stuck to a face | Pure layout in the shell, on the 1 screen a player reaches only by finishing the level, so nothing anywhere would fail if a coordinate were a hundred pixels out. Bug 6 is what that costs. It is checked instead by building the layout on the running page before the prompt is frozen and then measuring the overlap of the apple's pixels with each kid's, which is a number even though the judgment that produced it is not |

### Step plan

| # | Step | What it covers | Status |
|---|---|---|---|
| 1 | Runner and red tests | `tests/run-tests.js`, `tests/tests.js` with the fixtures and all 31 tests, and every logic file as stubs returning typed defaults. Done when every test fails on its own assertion and none errors | Done, red at 04dfc91 after 2 prompts |
| 2 | Logic | The rules behind all 31 tests in the 8 logic files. Done when all 31 pass and none is skipped | Done, green at ccc4990 after 1 prompt |
| 2b | The hand-over | Tests 32 to 34 red, then `Game.swap`, `Enemies.collide`, `Game.update` and `Game.respawn` changed so the incoming kid arrives where the outgoing one stood and a hurt hand-over is not instantly fatal. Done when all 34 pass | Done, red and green at 1bd5ec8 in 1 prompt |
| 3 | Shell | `index.html`, `src/render.js`, `src/input.js` and the 240 by 20 `src/leveldata.js`. Done when the level can be played start to finish by double-clicking the page, with every test still green | Done at b569b3c in 1 prompt, reviewed, and played by a person at the time, which is what produced the step 4 brief |
| 4 | The look | Tests 35 and 36 red, then `enemyHeight` 32 and `src/render.js` rewritten: pixel sprites for both kids and the enemy with a 4 frame walk cycle, textured tiles, a 4 layer parallax backdrop, the scream burst, and bug 3's grass cap. Done when all 36 pass and the page draws | Done at 712b9db in 1 prompt, reviewed, 36 green and the page seen |
| 5 | Bigger crocs and the follower | Test 35 rewritten red, then the enemy box to 27 by 36 with the croc sprite redrawn at that size, both kids drawn with the inactive one following the leader, and the 13 global functions in `src/render.js` moved onto the namespace. Done when all 36 pass and the follower behaves through a swap, a hurt and a respawn | Done at 43b1efb in 1 prompt, reviewed, 36 green and the gap measured |
| 6 | The win screen | A beach replaces the dimmed jungle when the level is won: both kids cheering at 4 times size, Emmy holding an apple, a speech bubble saying "It's snack time!", and the apple count. Triage row 11 rides along, since it is 3 lines in the same file. Done when the suite is still 36 green and the screen has been looked at | Done in 1 prompt, reviewed, 36 green and the screen seen. 1 defect found on it, bug 6. Committed at aab124e |
| 7 | The walk-in pocket and the apple | Tests 37 and 38 red, then the Emmy-only pocket moved from the raised platform down to the main surface, row 17 with row 16 solid, so Emmy walks in and Javi climbs over; the win screen relaid out with both kids raising the inside arm, blitted at 5 times size, and the apple between their hands. Triage row 7 rides along, since the step already opens `src\leveldata.js`. Done when all 38 pass and the screen has been looked at | Done in 1 prompt, reviewed, 38 green, the red reproduced from git and both screens seen. Committed at b40f93e |
| 8 | Start again | Tests 39 and 40 red, then `Render.restartButton`, `Render.restartHit` and `Render.drawRestartButton` in `src\render.js` with the call at the end of `Render.drawWinScreen`, and 2 mouse listeners in `index.html` that swap `state` for a fresh `LevelData.buildState()`. Done when all 40 pass and a human has clicked it on a real win screen | Done in 1 prompt, reviewed, 40 green, the red reproduced from git, the delivery identical to the tree it was measured on, and the button reached by playing the level and clicked. Committed at d107032 |
| 9 | Play and review fixes | What playing the finished level turns up, each fixed test-first with a new red test against the previous commit | Closed with nothing to build. The level was played and finished by a person on 2026-12-10, from a double-clicked page, with Start again pressed and working, and nothing was reported as broken. The 1 open question was the length, and the human chose on the same day to leave the level as it is. So this step produced no red test and no change, which is the right outcome for it rather than a skipped one. Every bug and triage row is closed except row 13, which is about the prompts rather than the game, and row 14, which is a wording note on a frozen prompt |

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

#### Step 4 prompt

`prompts\04.md`, SHA-256 8672CFC1, naming `prompts\RULES.md` at 8FFF85C2. Written after the human played the level and said the characters looked rustic, and asked for a look closer to the games this one is an homage to, for Javi's skin to be pale, for a taller enemy and for Emmy's scream to show a burst.

The constraints decided most of it. Nothing may be fetched, so every sprite is drawn with canvas calls and cached in an offscreen canvas; `src\render.js` is loaded by the test runner, so it stays ES3 era and may not touch `document` outside a function body; and the hitboxes are 20 by 28 and 24 by 34 whatever is drawn on them, because the physics and 34 tests rest on them. What the human asked for that did not fit the drawing alone was the taller enemy: a sprite drawn above its box lies to the player, who lands on a head that is not there. So the box moved to meet the drawing, which is the 1 logic change in the step and the reason it carries 2 tests rather than none.

Writing it found 1 contract defect, bug 5. The first draft of the Presentation section said the renderer picks the standing pose when a kid's `vx` is 0. Reading `src\kids.js` rather than the data shape showed that `Kids.walk` returns a distance and never assigns `vx`, so it is 0 at every moment of play and both kids would have stood still while sliding across the screen. The renderer compares the active kid's `x` with the `x` it saw on the previous frame instead.

The red for tests 35 and 36 was measured before hand-over rather than predicted, and so was the green: a scratch script loaded `src\*.js` the way the runner does, read what each assertion would see, then forced `Config.enemyHeight` to 32 in memory with no file changed and read the results again. That is recorded under Test evidence. It is what lets the prompt say that the configuration line alone is the fix, and that anything else the agent changes in the logic is outside the step.

The prompt gives the sprites as rectangle tables rather than descriptions, because the standing rules say the agent cannot judge anything visual, and a description would leave it improvising something it cannot check. The 2 scans it ends with cover what the suite cannot: that no absent method crept in, and that the drawing is reproducible, with no `Math.random` and no `ctx.ellipse`.

What came back, from `reports\04.md`: the 3 files the prompt allows and nothing else, with the order kept, 1 deviation reported and a question asked about it. Verified here independently. The 3 files are the only ones changed, by `git status`. The red run was reproduced from git rather than read from the report, and matched the predicted assertion and actual value for both tests. The suite at the working tree gives 36 passed, 0 failed, 0 errored, and both scans print nothing. The reported cache count of 42 matches the code: 7 Emmy sprites, 7 Javi and 4 lizard, each with a mirrored copy, plus 2 tiles and 4 backdrop strips.

Then the page was served over the loopback socket again and the drawing was looked at rather than reasoned about. The sprites were read back out of `Render.cache` and drawn magnified on an overlay, all 22 of them at once, which is far cheaper than chasing a patrolling enemy around the screen with a zoom. Emmy reads as a girl with curls, a dress and swinging legs; Javi as a dark-haired boy in a blue shirt with the pale skin that was asked for; the lizard as a green creature with a snout, teeth, an eye and a pale belly, a little blobby in its proportions. The scream burst was rendered at 3 ages, 80, 200 and 380 ms, by setting the cooldown and calling `Render.draw` into an offscreen canvas: it is a bright ring with 12 spark streaks that expands and fades, and it reaches the 120 px it stuns. The grass line is unbroken under the apples, which is bug 3 gone.

The step's 1 risk was the frame rate, and it is not a problem: 120 consecutive draws timed on the live page cost 0.61 ms each on screen, under 4 percent of a 60 frames a second budget. The pre-rendering did its job.

What review found is in the triage table, rows 9 and 10: the backdrop wrap, where the prompt was the thing that was wrong and the agent's substitution is the better of 2 incomplete choices, confirmed by rendering the seam where it falls on screen; and 13 global functions in `src\render.js`, which the agent did not report and which the Code style rule forbids. Neither changes what the player sees. The 1 thing a human still has to judge is the backdrop as a composition: the hills and the canopy are close in colour and in scale, and every hill and every tree is identical, so it reads as a repeating pattern rather than a jungle with depth.

#### Step 5 prompt

`prompts\05.md`, SHA-256 B0C947D4, naming `prompts\RULES.md` at 8FFF85C2. Written after the human asked for bigger crocs, 36 px, and for both kids to be on screen with the active one leading and the other following.

The crocs were the easy half. The box goes to 27 by 36, where 27 is 24 scaled by the same 1.125 so the croc keeps its proportions rather than being stretched, and the sprite is redrawn at that size rather than blitted larger. What made it worth measuring is that a 36 px croc no longer fits its tile: its head rises 4 px into the cell above, which puts the box across a tile edge and makes `Enemies.patrol` read 2 rows where it read 1. Forcing both values in memory against 712b9db showed that changes nothing that matters: no croc has a solid cell above it, the box still fits its cell horizontally, the stomp, the side touch and the kid standing on the head line all behave as before, and over 4000 patrol steps each all 9 crocs cover the same ground to within 3 px, which is the wider box meeting a wall sooner rather than the extra row.

The follower was the decision. The obvious reading, a second kid with its own physics walking after the leader, would have meant a body that can be hurt, blocked by a wall or left on a ledge, and it would have broken the hand-over: `Game.swap` and `Enemies.collide` put the incoming kid exactly where the outgoing one stands, which tests 32 and 33 pin, and a partner with its own position has nowhere sensible to arrive. So the follower is a drawing and not a body, which is also what the partner is in the games this echoes. It replays the leader's own path 26 px back, out of a ring of 30 frames the renderer keeps, and no logic function can see it. Nothing in the rules changes, no test changes, and the contract's old line that the inactive kid has no position of its own stays literally true.

Writing it turned up the cases that make a trail look broken, and the prompt names each: a leader standing still, where the gap has to come from the facing instead of the path, or the follower stands on top of the leader; a respawn, where a leader that moved more than 64 px in a frame has to reset the ring, or the follower streaks across the level; and a dead partner, which is drawn not at all. The 13 global functions from step 4 ride along, since the same file is open anyway.

What came back, from `reports\05.md`: the 3 files the prompt allows and nothing else, the order kept, no deviation claimed and no question asked. Verified here independently. The red was reproduced from git rather than read from the report, at 35 passed and 1 failed with the predicted assertion and actual value. The suite at the working tree gives 36 passed, 0 failed, 0 errored, and all 3 scans print nothing, including the 2 new ones that check for a bare `function` at file scope and for any write to the state or call into the logic from the renderer. The croc's rectangles match the table exactly. All 14 helpers now answer on `Render` and none is global, read back from the live page, which closes triage row 10.

The follower was then measured rather than admired. The gap between the leader's bottom centre and the follower's was read off the live page after each of: 60 steps walking, 60 steps standing, 1 step after a swap, 30 steps after it, mid jump, 1 step after a 6000 px teleport, 1 step after a respawn, and 10 steps after that. It is 26 px in every case but 2: 22.2 px mid jump, because part of the 26 px of path is vertical, and 28 px shortly after a respawn, because the path length overshoots 26 by up to 1 frame of travel. Nothing streaked after the teleport or the respawn, which is the ring reset working, and a filmstrip through a hurt showed the survivor walking alone until both came back. `Render.trail` reads 30 records on the live page.

Triage row 11 is the 1 thing worth fixing: the fallback point is a fresh object every frame, so a standing player makes 60 short-lived objects a second beside a ring that was carefully allocated once. Nothing grows, so no rule is broken. The other thing for a human to judge is the swap: the pair trade places in a single frame, the leader stepping 26 px forward and the follower 26 px back. It reads as a tag rather than a glitch, but it is a pop, and only playing it settles whether it wants an animation. Measured properly after step 7, that description is half wrong and the correction matters: the leader point and the follower point do not move at all. Across a swap, 3 frames either side, the leader's x went 2924 to 2920 and the follower's drawn x 2908 to 2906, the 4 px and 2 px being Javi's wider box recentring on Emmy's, and the gap stayed exactly 26 px throughout. What jumps is which character occupies each point: the kid who was drawn 26 px behind is suddenly drawn at the front and the other 26 px back, so each sprite moves 26 px in 1 frame while neither position does. The pop is real and it is 26 px per character, but it is 2 sprites exchanging places rather than the pair lurching along the ground.

#### Step 6 prompt

`prompts\06.md`, SHA-256 0774B1EE, naming `prompts\RULES.md` at 8FFF85C2. Written after the human asked that finishing the level show the apple count, both kids together smiling and holding an apple, a cartoon line, and a beach behind them.

It is the first step with no red test, and the prompt says so rather than inventing one. Nothing in the rules changes: `state.won` and `state.applesTaken` are already pinned by tests 25, 26 and 29, and the rest is drawing. What the step still has to prove is that the suite stays at 36 green, which is the thing that shows the new code loads in the ES3 era engine, since the runner evaluates `src\render.js`. The 4 scans carry the rest, and a 5th check pins that `src\render.js` is the only file touched.

Two decisions shaped it. The beach replaces the jungle instead of dimming it, so `Render.draw` returns early on a win and draws no world at all, which is both simpler to reason about and less work per frame. And the kids on it are their own sprites in a new cheering pose blitted at 4 times size, not a second set of art: 4 times is exact nearest-neighbour scaling, so they stay pixel for pixel the same characters the player has been looking at for 3 minutes. Each raises the arm on the outside of the pair so they frame each other, and Emmy's raised hand is where the apple goes.

Triage row 11 rides along, since it is 3 lines in the same file.

What came back, from `reports\06.md`: 1 file changed, no deviation claimed and no question asked. Verified here independently. `git status --porcelain src tests index.html` prints exactly 1 line, `M src/render.js`, so the step stayed inside the file it was given. The suite at the working tree gives 36 passed, 0 failed, 0 errored, exit 0, which is the thing that shows the new code is ES3 era and touches no `document` at file scope, since the runner evaluates `src\render.js` alongside the tests. All 3 scans print nothing. `Render.buildBeach`, `Render.drawWinScreen` and the early return on `state.won` match the prompt. The reported cache count of 47 is right, and was checked rather than taken on trust: walking `Render.cache` on the live page gives 51 references to 47 distinct canvases, the 4 extra being `standing` aliasing `walk[0]` for both kids and both facings, which is how step 4 built it.

Triage row 11 is closed in the same delivery: the fallback point is now `Render.fallbackPoint`, 1 record on the namespace written in place, and no object literal is built per frame.

Then the screen was looked at, which is the only way this step could be reviewed at all: it is the 1 screen a player reaches only by finishing the level, so no test anywhere would have said a coordinate was wrong. The page was served on 127.0.0.1:8099, a state built from `LevelData.buildState`, `won` set true and `applesTaken` set to 27, and `Render.draw` called. The beach draws: sky, sea bands, a sun, 3 clouds, a dashed foam line, speckled sand and 2 palms framing the picture. Both kids stand on the sand on the same ground line, feet at y 470. The bubble reads "It's snack time!" with its tail down toward the pair, and "You took back 27 of 30 apples" sits across the sand below them. The count is truthful: the grid holds exactly 30 `A` cells, counted on the live page, and `Config.appleCount` is 30. At the widest wording the count line measures 450 px on a 960 px canvas, so it cannot overflow. 120 consecutive win frames were timed at 0.042 ms each.

The apple is wrong, and it is wrong because of a number in this prompt. The glyph is drawn at 56 px centred on (566, 372), which puts its opaque box at x 537.6 to 595.6 and y 323 to 383. Emmy is blitted at (498, 358) at 80 by 112, and her drawn pixels run x 502 to 574 and y 358 to 466. They overlap by 36 px across and 25 px down, measured from the glyph's own metrics and the sprite's alpha channel rather than read off the screen, so the apple covers her hair and the top of her face and reads as floating in front of her head rather than held in her hand. The agent placed it exactly where it was told to and was told it could not judge anything visual, so this is the prompt's defect, not the delivery's. It is logged as bug 6 and held for step 7 like every other correction, because the prompt is frozen.

Two softer things for a human to settle when the level is played. The composition is sparse: the kids are 96 and 80 px wide on a 960 by 540 canvas with a band of empty sky above the bubble and a band of empty sand below the count, so the pair reads small for a finale. And the cheering pose carries the celebration mostly in Javi: his raised arm is 2 source columns by 8 rows, 8 by 32 px at 4 times size, which is thin but reads, while Emmy's raised arms sit level with her hair at the same colour and do not read as arms at all. Both are judgements about the drawing rather than defects, so neither is a bug row.

One trivial waste, not worth a triage row: `cheering.left` is built for both kids and never used, since the win screen only ever blits the right facing. That is 2 small canvases out of 47, built once.

#### Step 7 prompt

`prompts\07.md`, SHA-256 DD7982FB, naming `prompts\RULES.md` at 8FFF85C2. It carries bug 4, bug 6 and triage row 7, and it is the first step written after a review rather than after a request.

Bug 4 gets the 2 red tests. The pocket moves down 3 tiles: the ceiling from row 13 to row 16, the 3 apples from row 14 to row 17, and the old platform at row 15 goes, all inside columns 164 to 169 and nothing else in a 240 by 20 grid. The property that makes it work is the same gate the level already uses, just applied on the ground instead of in the air: row 18 is the floor, so a kid standing on it has its feet at y 576; Emmy is 28 tall and her box top is 548, 4 px below the overhang's underside at 544, so she walks straight through; Javi is 34 tall and his box top is 542, which is inside the overhang, so he is stopped at its mouth. That turns a 4 px timing window into a choice: Emmy takes the low road through the apples, Javi climbs the ledge and walks over the top, and they rejoin. 3 things were measured against aab124e before the prompt was frozen rather than reasoned about: Javi holding right and jump gets from column 160 over the overhang and on to column 182, so he is slowed and not stuck; no enemy's patrol reaches columns 163 to 169, the 2 nearest covering 92 to 137 and 177 to 208, which matters because the contract forbids an enemy in or beside a tunnel 1 tile tall; and the level still holds exactly 30 apples, 9 enemies and 1 each of `S`, `C` and `X`.

Both tests were run red here, from a scratch tree carrying today's `src` and the 2 new tests, and they print exactly what the prompt predicts: 36 passed, 2 failed, with `expected 3, actual 0` and `expected 5224, actual 5310.000000000018`. The float in the second is real and is left in the prompt verbatim, because a prediction that has been rounded is a prediction that was not measured. The grid change alone then gives 38 passed, 0 failed, 0 errored, which is what shows the drawing half of the step cannot be what makes the suite green.

Bug 6 gets no test and cannot have one. What it got instead is the thing the step 6 lesson asks for: the whole layout was built on the running page before the hash was taken. Both cheer poses were rebuilt with the inside arm raised, the pair was moved apart and scaled from 4 times to 5, and the apple was moved and resized, over several rounds of rendering and looking. Then the overlap was measured rather than judged: the apple's opaque pixels against the kids' opaque pixels, which is 163 px on Javi's raised hand, 47 px on Emmy's, and 0 px on either head. Emmy's raised arm is 2 columns wide and starts at column 0 so that her left hair lock still shows between the arm and her face, which is the only thing separating a pale arm from a pale face at this size; the step 6 version put the arm on top of the lock, which is why nobody could see she had an arm up.

Last, the prompt's own 6 edits were applied to a copy of `src\render.js` fetched from the running page, with every anchor confirmed unique in the file, and the patched source evaluated and drawn. The sprites came out identical to the ones the layout was measured on, 0 differing bytes, and the screen came out as the picture that was looked at. So the numbers in the prompt are not a transcription of a sketch: they are what that file produces.

What came back, from `reports\07.md`: the 3 files the prompt allows and nothing else, no deviation from the prompt and no question about it. Verified here independently. `git status --porcelain src tests index.html` prints exactly 3 lines. The red was reproduced from git rather than read from the report: the `src` tree at aab124e was written out with `git archive`, the delivered `tests\tests.js` copied over it, and the suite run there gave 36 passed, 2 failed, 0 errored with both predicted lines character for character, float and all. The green run at the working tree gives 38 passed, 0 failed, 0 errored. Both new tests are byte for byte the code the prompt gives. The renderer diff is exactly the 6 edits and nothing else, and the apple's argument is still the `\uD83C\uDF4E` escape: a scan of every file under `src` and `tests` finds 0 characters above ASCII, which is the thing the re-freeze was for.

The grid was checked off disk rather than through the diff: 20 rows of 240 characters, 30 `A`, 9 `E` and 1 each of `S`, `C` and `X`, and the window at columns 160 to 175 of rows 12 to 18 matching the prompt exactly. The quote check prints nothing, so triage row 7 is closed, and the engine scan and the renderer purity scan print nothing.

Then both halves were looked at. The pocket draws as a 6 tile earth ledge with a grass cap on top and a bare underside, reading as rock to duck under rather than as a hole in the level. Emmy walked into it from column 160 on the live page and came out the far side with the head-up display reading 3 of 30, and Javi doing the same stopped at x 5224 with his shoulder against the ledge and the 3 apples on the ground in front of him, out of reach. That picture explains the gimmick with no words at all, which is what the raised tunnel never did. The win screen was then forced on the delivered code and measured, not admired: the apple's pixels touch Javi's raised hand over 163 of them and Emmy's over 47, the overlap box is x 451 to 520 and y 317 to 355, which sits between Javi's head at 442 and Emmy's hair at 523, so neither face is touched. Bug 6 is closed. The cache is still 47 distinct canvases and a win frame costs 0.011 ms.

One thing seen and deliberately left: the follower is a drawing, so when Emmy is under the overhang her partner is drawn beside her, 34 px tall in a 32 px gap. The top 2 px of Javi's hair sit inside the ledge. It is dark brown hair against dark brown earth, it is invisible at 1x, and the alternative is giving the follower a body, which is the thing step 5 decided against for good reasons. Recorded here rather than as a bug so that whoever sees it next knows it was seen.

#### Step 8 prompt

`prompts\08.md`, SHA-256 C44FD22B, naming `prompts\RULES.md` at 8FFF85C2, which was re-hashed here and is unchanged. 239 lines, pure ASCII, LF. It carries 1 new rule and nothing else: once the level is won, the player can start it over without reloading the page.

The design decision worth recording is where the line between the 2 files falls. The obvious shape puts the whole button in `index.html`, since that is where the state and the events are, and it would work. It would also be untestable: the runner globs `src\*.js` and `index.html` is never evaluated by it at all, so anything put there is invisible to the suite forever. So the button's rectangle and its hit test go in `src\render.js`, where they are arithmetic the runner can see, and `index.html` keeps only the 2 things that genuinely need a browser: turning a client position into a canvas position, and replacing `state`. That split is what lets step 8 have red tests at all. It also keeps `src\game.js` out of it: a restart is the shell throwing the old state away, not a rule the game knows.

`state` is reassigned rather than emptied and refilled. It is a `var` in the page's script block and `frame` reads it on every tick, so 1 assignment swaps the whole level, and `LevelData.buildState()` is already the function that produces a correct starting state. A reset function would be a second place for the starting values to live and a second place for them to drift.

Everything in the prompt was built and measured on the running page before the hash was taken, which is now the rule for anything the suite cannot judge. 3 positions were rendered and looked at: bottom centre collides with the count line, top left reads as browser chrome, and lower right is clear and balanced. The clearance was then measured rather than judged: the widest count line is 450 px and ends at x 705 against a button starting at 740, and under the 180 by 46 box only 27 of 8280 pixels are anything but sand. The restart itself was measured too, because a renderer that keeps drawing state across a rebuilt level is exactly the kind of thing that works in a test and streaks on screen: on the first frame after a restart the follower is drawn at x 48 with the gap at its usual 26 px, because the ring's 64 px reset rule refills it, so no renderer reset is needed and the prompt asks for none.

Then the whole thing was exercised as the agent will deliver it, not as a sketch. A scratch tree was built from b40f93e with `git archive`, the 2 tests appended, and the suite run: 38 passed, 2 failed, 0 errored, with both predicted lines character for character. The renderer change and the page change were then applied to that same tree, the suite run again at 40 passed, 0 failed, 0 errored, and the tree served over the loopback server and opened in the browser pane. On those exact files, a real mouse hover over the button turned the fill yellow and the cursor to a pointer, a real click rebuilt the level, and stepping the loop 30 times after it drew the start of the jungle with the head-up display at 0 of 30 and no console errors. A hover and a click at the same place while the level is running do nothing, which is the `state.won === true` guard. Last, all 4 code blocks in the prompt were diffed against that working tree: byte for byte identical, so the prompt is a transcription of something that runs rather than of something that was reasoned about.

The prompt gives no report heading list of its own, which is the first half of triage row 13's fix.

What came back, from `reports\08.md`, 747 lines: the 3 files the prompt allows and nothing else, no deviation claimed and 1 question, which is triage row 14. The review here was short for the usual reason, and it had a check available that no earlier step had. The 3 delivered files are byte for byte the tree the design was measured on: `src\render.js`, `index.html` and `tests\tests.js` all diff clean against the scratch tree that was served, hovered and clicked before the hash was taken, with the CR counts matching too, so the delivery is not merely correct but identical to the thing that was already proven to work. The red was reproduced from git rather than read from the report: `src` and `index.html` at b40f93e with the delivered `tests\tests.js` over them give 38 passed, 2 failed, 0 errored with both predicted lines character for character. The green run at the working tree gives 40 passed, 0 failed, 0 errored. The engine scan, the renderer purity scan and a non-ASCII scan over every file under `src` and `tests` plus `index.html` all print nothing, and `Render.restartButton` reads back off disk with the 4 measured numbers. The agent copied the prompt's code with a script and checked it with `Compare-Object` rather than retyping it, which is what the rules ask for and what makes the byte-for-byte match unsurprising.

Then it was played rather than forced, which is the first time any screen in this game has been reviewed that way. The same driver as the step 7 play run, synthetic `keydown` and `keyup` on `window` clocked by `Config.stepMs`, finished the level in 2262 steps, 37.7 seconds of game time, with 1 death and 22 of 30 apples. The win screen arrived on its own with the button on it. A real mouse hover turned the fill yellow and the cursor to a pointer, a real click rebuilt the level, and the driver then played the restarted level to the end again: 1958 steps, 0 deaths, 23 apples, won. So the restart is a whole second run and not a half-reset. No console errors across both runs and the restart between them. 120 consecutive win frames with the button on them cost 0.061 ms each, against 0.011 ms before it, and the cache is still 47 distinct canvases: the button is 2 rectangles and a string drawn straight to the context, so it caches nothing and adds nothing to build.

### Triage of what came back

| # | Step | What changed beyond the prompt or the contract | Necessary or incidental | Disposition | Reason |
|---|---|---|---|---|---|
| 1 | 1 | Test display names reworded from the Test list's wording | Incidental | Accepted | Every assertion matches the contract; only the printed name differs |
| 2 | 1 | `assertTrue` and `displayValue` helpers added, beyond the 3 helpers named under Fixtures | Incidental | Accepted | Test-side plumbing with no bearing on what is pinned; `assertTrue` went again in 01-2 when its only caller did |
| 3 | 1 | The runner enumerates `src\*.js` instead of loading a named list | Necessary | Accepted, with a condition | The contract named no load order. It is safe only while no file reads `Config` at load time, so step 2's prompt requires every configuration read to sit inside a function |
| 4 | 2 | `Game.respawn` throws when `state.respawn` is null and the grid holds no `S` cell | Necessary | Accepted, and the contract now says so | The contract gave the function no answer for that case. Throwing is right: it is a broken level, not a reachable game state, and the review's sweep confirmed 600 updates of test 31's `S`-less grid never reach it |
| 5 | 2 | `Enemies.patrol` returns `"moved"` without moving when `vx` is 0 | Incidental | Accepted | No contract rule covers a standing enemy, and no level data gives one `vx` 0. The guard is harmless and the alternative, reading it as a turn, would flip `vx` to another 0 |
| 6 | 2 | `Pickups.collect` tests its own rectangle overlap rather than calling `Physics.overlaps` | Incidental | Accepted | An apple is a `col` and a `row`, not a rectangle with `width` and `height`, so `Physics.overlaps` cannot take it as it stands. The inlined test uses the same strict edges, which tests 25 and 26 pin |
| 7 | 3 | `src\leveldata.js` compares grid characters with single quotes, against the Code style rule of double quotes | Necessary | Accepted, and reported before it was asked about | The step's own grid check matches any double-quoted run of grid characters, so `"S"` would have counted as a 1 character row and broken the length line. The agent chose the deviation to keep the check honest and said so. The better fix is a tighter check, `"([.#AECSX]{8,})"`, after which the quotes can go back. Carried in step 7, which opens the file anyway: the tighter check was run here first and reads the grid correctly, 20 rows of 240 with 30 `A`, 9 `E` and 1 each of `S`, `C` and `X` |
| 8 | 3 | `Input.read` is defined inside `Input.attach` rather than beside it, so it does not exist until the page attaches | Incidental | Accepted | The contract lists both on the namespace and `index.html` attaches before the first frame, so nothing is broken. It is the closure holding the key state, which is reasonable, and the shell has no test to care |
| 9 | 4 | The backdrop strips repeat each shape at `x - 960` instead of the `x + 960` the prompt named | Necessary | Accepted, and the prompt was the thing that was wrong | The prompt's instruction was incomplete: a strip that tiles needs copies at `x - 960`, `x` and `x + 960`, since shapes overflow both edges. Of the 2 incomplete choices the agent's is the better one, because it supplies the hill tail that wraps onto the strip's left edge, which the prompt's version left as a notch. The agent's stated reason, that an `x + 960` copy is clipped away entirely, is wrong: for a hill spanning -30 to 150 the `+ 960` copy spans 930 to 1110 and 30 px of it are on the strip. The seam was then rendered at camera 3200, where it falls at screen x 480, and no notch is visible, so nothing is changed |
| 10 | 4 | `src\render.js` declares 13 bare global functions rather than hanging them off its namespace, against the Code style rule of 1 namespace object per file | Incidental | Fixed in step 5, confirmed on the live page: all 14 helpers are on `Render` and none is global | The agent did not report it. Confirmed on the live page: `drawRect`, `createSurface`, `mirrorCanvas`, `makeSprite`, `buildEmmySprite`, `buildJaviSprite`, `buildLizardSprite`, `drawEllipse`, `drawHill`, `buildBackdrop`, `buildCache`, `selectKidSprite` and `drawScreamBurst` are all global. Nothing collides today, but the runner evaluates every file into 1 shared scope alongside the fixtures' own `makeState`, `makeBox` and `makeEnemy`, and `drawRect` is exactly the name a later file would reach for. The fix is to move them onto `Render` |
| 11 | 5 | The follower's fallback point is a fresh object literal built every frame, rather than a scratch record reused in place like the ring | Incidental | Fixed in step 6, confirmed by reading `Render.fallbackPoint` in the delivered file | Nothing grows, so the Memory attribute's rule is not broken, but a standing player makes 60 short-lived objects a second for no reason while the ring beside it was carefully allocated once. The fix is 1 more record on `Render`, written in place |
| 12 | 6 | Nothing. 1 file changed, the 3 scans print nothing, no deviation claimed and none found | | Nothing to dispose of | The step's only departure from what was wanted came from the prompt's own coordinates, which is bug 6 and not a triage row |
| 13 | 7 | The report headings in `prompts\RULES.md` and the report headings in each step's prompt are 2 different lists, and every step from 3 on has quietly had to choose between them | Necessary | Half fixed in step 8's prompt, which gives no heading list of its own and says the rules file wins. That worked: `reports\08.md` uses the 7 rules-file headings in order and ends with `END OF REPORT`, with no choosing and nothing filed under a substitute. Open until `prompts\RULES.md` itself stops being contradicted by the 5 frozen prompts that still restate headings | The agent was the first to say so rather than pick in silence, and it picked correctly: `RULES.md` allows a step's prompt to name a rule and say otherwise, and section 6 is headed "The report", the same name as the rule it departs from. It then kept what `RULES.md` asks for and the step's prompt does not, the `git status` and `git diff --stat` with an account of every file, by filing them under a heading the prompt did name. The fix is in the prompts, not here: either `RULES.md` stops listing headings and says the step names them, or every step's prompt stops restating them. Worth doing before the next step rather than leaving a contradiction in the one file every step is told to follow in full |
| 14 | 8 | Nothing changed beyond the prompt. The agent asked instead: section 5 of `prompts\08.md` says "The 2 insertions" while the prompt gives 3 edit sites, the 18 line block and the 1 line call in `src\render.js` and the block in `index.html` | Necessary | Open as a note, and it is the prompt that is wrong | The count is simply mine, written while thinking of 2 files rather than 3 sites, and the step's own section 2.2 gives that third edit in full with its before and after. The agent made all 3, quoted all 3 and said why, which is the right handling of a prompt that is loose rather than contradictory. Nothing is wrong in the repository, so there is nothing to fix here; it is recorded because the prompt is frozen at C44FD22B and whoever reads it next will hit the same wording |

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
| 35 every enemy fills its tile | dde93e3 | expected 32, actual 24 | 712b9db | PASS, then rewritten in step 5 |
| 35 every enemy is the configured size with its feet on the floor | 31090f1 | expected 36, actual 32 | step 5 working tree | PASS |
| 36 a kid landing on an enemy's head stomps it | dde93e3 | expected "stomp", actual "none" | 712b9db | PASS |
| 37 Emmy walks into the pocket and takes the 3 apples in it | aab124e | expected 3, actual 0 | step 7 working tree | PASS |
| 38 Javi is too tall for the pocket and stops at its mouth | aab124e | expected 5224, actual 5310.000000000018 | step 7 working tree | PASS |

Tests 35 and 36 are red and green in 1 commit, like 32 to 34. Their red was measured by the assistant before the prompt went out, not predicted: a scratch script loaded `src/*.js` exactly as the runner does and printed what each assertion would see against 1813ce0. `LevelData.buildState` gave enemies 24 px tall sitting 8 px below the top of their tile, and the stomp returned `"none"` because at 24 px the head is 8 px lower and the falling kid's feet stop short of it. The same script then forced `Config.enemyHeight` to 32 in memory, with no file changed, and both assertions came out green with no other edit: all 9 enemies filled their tile, the stomp returned `"stomp"` with the bounce at -520, a side touch still returned `"hurt"`, a kid standing on the tile above still returned `"none"`, and a 32 px enemy still touched exactly 1 row for the patrol. So the configuration line alone is the fix, and anything else the agent changes in the logic is outside the step.

After the step came back, the red was reproduced a second time rather than taken from the agent's report: the `src` tree at dde93e3 was written out of git into a scratch folder, the delivered `tests\tests.js` copied over it, and the suite run there. It gave 34 passed, 2 failed, 0 errored, exit 1, with both failures on the predicted assertion and the predicted actual value. The green run at the working tree, run here, gave 36 passed, 0 failed, 0 errored, exit 0.

Tests 37 and 38 were handled the same way and are the strongest case for it. Their red was measured against aab124e before the step 7 prompt was written, from a scratch tree carrying that commit's `src` and the 2 new tests, and the 2 lines it printed went into the prompt verbatim, float included. After the step came back the same reproduction was done again, from `git archive` of aab124e with the delivered `tests\tests.js` over it: 36 passed, 2 failed, 0 errored, both lines character for character. The green at the working tree is 38 passed, 0 failed, 0 errored. The float in test 38's actual value, 5310.000000000018, is left unrounded everywhere on purpose: a predicted value that has been tidied is a value nobody measured.

**Played end to end, by a driver and not by a person, after step 7.** The level was finished through the real input layer: synthetic `keydown` and `keyup` events on `window`, so `Input.read` and `Game.update` saw exactly what a keyboard produces, clocked by `Config.stepMs` rather than by `requestAnimationFrame`, which the browser pane will not run while it reports itself hidden. The policy was crude on purpose: hold right, press F when a live enemy is within 260 px at a similar height, jump when an enemy is within 90 px or when x has not advanced for 8 steps. It reached the end marker in 1948 steps, which is 32.5 seconds of game time, with 0 deaths and 19 of the 30 apples, and the win screen arrived on its own rather than being forced, for the first time. 3 things follow. The level is finishable with the keyboard, which nothing before this showed. It is forgiving: a policy with no lookahead and no retries lost neither kid. And it is short: the brief asks for about 3 minutes at a first-time pace, and the traverse is half a minute, so even a cautious first run with deaths and detours is unlikely to reach 2. The 11 apples the driver missed are the ones that need a deliberate jump, which is where a person's time would go. What this does not show is whether it is enjoyable, which no driver can answer.

**Played twice in a row, after step 8.** The same driver was run against the delivered step 8 tree, twice, with the Start again button between the 2 runs. First run: 2262 steps, 37.7 seconds of game time, 1 death, 22 of 30 apples, and the win screen arrived on its own with the button on it. A real mouse hover turned the button yellow and the cursor to a pointer; a real click rebuilt the level. Second run: 1958 steps, 32.6 seconds, 0 deaths, 23 apples, won again. No console error anywhere across both runs. 2 things follow that the step 7 run could not show. The restart gives back a whole level and not a reset snapshot, since a crude driver with no memory finished it a second time. And the spread between the 2 runs, 1 death against 0 and 22 apples against 23 on the same policy against the same level, is the enemies' patrol phase at the moment each kid arrives, which is the only thing that differs between them.

**Played by a person and finished, 2026-12-10, after step 8.** The user double-clicked `index.html`, played the level with the keyboard and reached the end. That is the first human play-through since step 3, and the first ever of the finished game: step 3's run was plain rectangles, before the sprites, the backdrop, the follower, the bigger crocs, the walk-in pocket and the win screen. Everything between those 2 runs had been reviewed by looking at it or by driving it from a script, which can show that a thing draws and that a rule holds but cannot show that a level can be finished by a person who has not read its grid. It can now. Start again was pressed on that win screen and it worked, so step 8's button has been used by a person on a page opened from the file system, which is every layer of it at once: the drawing, the hit test, the mouse wiring and `LevelData.buildState`. What this does not record, because it was not reported: how long the run took, how many apples, how many deaths, and whether any of it was fun. The last of those is still the only claim in this document with nothing behind it, and it is the one the brief cares most about.

**Opened from the file system, 2026-12-10, after step 8.** The same run. The user double-clicked `index.html` and the game ran. That is the acceptance criterion for running with nothing installed, and until then it was the one criterion with no evidence at all behind it: every run through 8 steps had gone through the loopback server built for review. It is reported here rather than measured here, and it is the right way round, since the criterion is about a person's own machine and browser and not about anything a tool can stand in for. What was still open could not fail on the evidence of the code: nothing under `src` or in `index.html` reads pixels back, fetches anything, uses storage or loads an external image, so `file://` had no restriction to trip over, and the font stacks were chosen for it at step 4. What has been shown for step 4 is narrower: the page draws, all 22 sprites were read back out of the cache and looked at, the scream burst was rendered at 3 ages, the backdrop seam was rendered where it falls on screen, and the draw cost was timed. The same holds for step 6 and step 7: the win screen has been forced and looked at, twice, but no human has reached it by playing to the end marker, which is the only way to see it arrive rather than appear. The pocket is in the same position: Emmy has been walked through it and Javi stopped at its mouth, both from a script on the live page, and neither has been done with the keyboard. That the level is still fun, still about 3 minutes, and still finishable by a person rather than by `Game.update` in a loop is the one claim nothing here supports, and after 7 steps it is the only one left. Step 8 closed part of that gap: the delivered files were played to the win screen by the driver, the button arrived on its own rather than being forced, a real mouse clicked it, and the driver played the restarted level to the end again. So the win screen and the button have now been reached the way a player reaches them, by something that is not a person. What no driver can answer is still whether any of it is fun. The runner mechanism itself was proven on a scratch probe on 2026-12-08, recorded under Design decisions, which is not evidence for any test in this table.
**Test report:** there is no CI for this repository. The local run of `cscript //Nologo tests\run-tests.js` at the final commit stands in for it.
**Coverage:** no coverage tooling exists for JScript under `cscript`, so coverage is not reported. The 8 logic files are covered by the 36 tests; the 4 shell files are not covered by design.
**Measurements:** Performance and Memory are marked Affected. No profiler is available with nothing installed, so the measurement is taken from the page itself. At step 4, 120 consecutive `Render.draw` calls were timed on the live page, on screen and off: 0.61 ms and 0.59 ms a frame against the 16.67 ms a frame that 60 frames a second allows, so the drawing takes under 4 percent of the budget. The browser pane the page was served into calls back 30 times a second, which is the pane's own refresh and not the game's limit, so the per-draw cost is the number that means anything. Memory: `buildCache` creates 42 canvases once on the first frame, counted and checked against the code, and nothing is created per frame thereafter. At step 5 the same timing was taken again with the follower and the bigger crocs in: 0.15 ms a frame on screen and 0.29 ms off, further into the level where fewer tiles are visible, so the follower costs nothing measurable. `Render.trail` was read back from the live page at exactly 30 records. At step 6, 120 consecutive win frames were timed at 0.042 ms each, which is the early return doing its job: a blit of 1 cached beach and 2 cached kids, and no world at all. The cache is 47 distinct canvases after step 6, walked on the live page rather than counted from the code, and still built once on the first frame. At step 7 the same 120 win frames came out at 0.011 ms each and the cache is still 47: the step changes which rectangles 4 of those canvases hold and where 3 things are drawn, and adds nothing. At step 8 the same 120 win frames cost 0.061 ms each with the button on them and the cache is still 47. The button caches nothing: it is 2 rectangles and a string drawn straight to the context, which is why it costs a measurable fraction of a very cheap frame and nothing at all against the 16.67 ms budget.

### Disabled tests

| Test | Reason | Ticket, if there is one |
|---|---|---|
| | | |

### Bugs found

| # | Bug | How found (play, review, simulation) | Status |
|---|---|---|---|
| 1 | `Game.swap` left the partner wherever it was last, and `Enemies.collide` calls it when the active kid is hurt, so losing Emmy at column 100 handed the player Javi standing at the start with the camera snapped back there | Review, while writing the step 3 prompt. No test covered it: tests 9 and 11 pin the returned name only | Fixed in step 2b, tests 32 and 33 |
| 2 | Placing the incoming kid where the other fell drops it inside the enemy that just hit, so the second kid dies on the next step and 1 touch costs both. Found as a consequence of fixing bug 1, before it was written | Review, by working the fix through `Game.update`'s order | Fixed in step 2b with `invulnMs`, tests 33 and 34 |
| 3 | A solid tile gets its grass cap only when the cell above is exactly `.`, so every tile under an apple, an enemy or a marker is drawn bare. With 30 apples mostly on the ground, the grass line carries a brown notch under each one | Review, read in `src/render.js` and then seen on screen | Fixed in step 4, with `!== "#"` in place of `=== "."`. No test: the renderer is the untested shell, and the grass line was checked by looking at it |
| 4 | The Emmy-only tunnel sits on a platform 3 tiles up with its ceiling 1 tile above that, so entering it means crossing into the tunnel column with her head inside a 4 px band, roughly 5 frames wide, as she falls back from the ceiling she has just hit. It is enterable and it is fiddly, against a brief that asks for easy | Review, worked through `Physics.moveX` and `moveY` by hand after the agent flagged the clearance | Fixed in step 7, tests 37 and 38. The pocket moved down to the main surface, row 17 with row 16 solid, so Emmy walks in with 4 px of headroom and Javi is stopped at the mouth and climbs over. Confirmed on the live page: Emmy walks through and the count reads 3 of 30, Javi stops at x 5224 with the apples in front of him. Held out of steps 4, 5 and 6 deliberately: it is level data, and those steps touch drawing |
| 5 | The renderer cannot tell a walking kid from a standing one by reading `vx`. `Kids.walk` returns a distance and never assigns it, so a kid's `vx` is 0 at every moment of play, and the first draft of the step 4 Presentation section said to select the standing pose from it | Review, while writing the step 4 prompt, by reading `src/kids.js` rather than trusting the data shape | Fixed in the contract before hand-over. The renderer compares the active kid's `x` with the `x` it saw on the previous frame, which is the shell's own drawing state |
| 6 | On the win screen the apple is drawn over Emmy's head instead of in her hand. The 56 px glyph centred on (566, 372) has its opaque box at x 537.6 to 595.6 and y 323 to 383; Emmy's drawn pixels run x 502 to 574 and y 358 to 466, so 36 px across and 25 px down of apple sit on her hair and forehead | Review, by forcing the win state on the live page and looking at it, then measuring the overlap from the glyph's text metrics and the sprite's alpha channel. No test could have caught it: the win screen is the 1 screen reached only by finishing the level, and the renderer is the untested shell | Fixed in step 7, with no test, because there can be none. The coordinate came from the step 6 prompt, which is frozen, so the correction was a new prompt. Both kids now raise the inside arm, the pair moved apart and up to 5 times size, and the apple sits between their hands. Measured on the delivered code: 163 px of apple on Javi's hand, 47 on Emmy's, 0 on either head. Every number was measured on the running page before the step 7 prompt was frozen and again after it came back |

### Lessons

Written as they are learned rather than at the end, so the reason is still fresh.

- Measure the runtime before writing the Constraints section. "Windows Script Host" was read as ES5 and it is ES3 era; 3 of the 4 defects in step 1 came from that 1 assumption, and a 4 line probe would have caught it before a single test was written.
- A test list row that gives a position in 1 axis lets the agent choose the other, and it chose one that made the test unpassable. Every position in a test row needs both axes, and every fixture a test needs has to be named in the contract rather than left to the agent to invent.
- A data shape says a field exists. It does not say anything ever writes to it. `vx` is on every entity and `vx` is always 0, because walking returns a distance and the position is moved directly. Before writing a rule that reads a field, grep for what assigns it.
- Check the test list for assertions that expect what an empty stub returns, before the prompt goes out. 5 of the first 30 would have passed in the red step and proved nothing. The rule exists in the template; applying it to each row by hand is the part that was skipped.
- Work out what a new test prints against today's code, and put that in the prompt. Step 2b went out with a table of each new test's first assertion, its expected value and its value today, all 3 measured here first. A test that cannot fail, or an expected value that is wrong, then shows up in the agent's own red run against that table instead of in a review after the logic is written.
- Ask what a fix does before writing it, not only what the bug does. Making the partner arrive where the other fell was the obvious fix and it would have dropped the second kid inside the enemy that just landed the hit, so 1 touch cost both. The bug was annoying; the fix alone would have been worse. Working it through `Game.update`'s order on paper is what turned a 1 function change into the right 4 function change.
- A quality attribute written as an absolute reads back as a rule the design itself breaks. "Nothing allocated per frame outlives it" sat beside a contract that requires a persistent ball and a recorded checkpoint, and the coding agent had to stop and ask which of the 2 to believe. State the property being protected, here that no collection grows without bound, not the strongest sentence available.
- Tests written from the contract pass when the contract is wrong in the same way, so the green run is not the whole review. The independent sweep over 11,376 collision cases, 2,000 gravity steps and the scream boundary checked properties no test pins, and it is what shows that `Game.respawn`'s undocumented throw is unreachable in test 31 rather than merely untriggered on 1 run.
- A prompt whose numbers were measured first comes back with nothing to triage. Steps 6 and 7 are the only 2 where every value in the prompt was measured against the running code before the hash was taken, and they are the only 2 whose review found no deviation in the delivery at all: the defects both steps carried were in the prompts, written before that discipline applied. The cost is most of the work happening before hand-over rather than after, which also means the review afterwards is short.
- When an agent reports a contradiction instead of picking a side quietly, the contradiction is usually real and usually yours. Step 7's agent found that `prompts\RULES.md` and every step prompt from 3 on give different lists of report headings, chose correctly under the rules file's own escape clause, kept what the rules file asks for by filing it elsewhere, and said so. That conflict had been shipped 5 times without anyone noticing, which is triage row 13.
- Audit a prompt for mangled escapes before taking its hash. The first draft of `prompts\07.md` quoted the apple line as an anchor, and the tool that wrote the file turned its `\uD83C\uDF4E` escape into a literal apple character. The anchor would then have matched nothing in `src\render.js`, and an agent that pasted the character back would have put the repository's only non-ASCII byte into an ES3 era file read by `cscript`. The check is 2 lines, a scan for any character above ASCII and a count of each Windows path in the prompt, and it is worth running on every prompt that quotes code.
- A coordinate written blind is a defect the agent cannot catch for you. The step 6 prompt put the apple at (566, 372) and Emmy at (498, 358), 2 numbers chosen on paper, and they overlap by 36 px by 25 px. The agent followed them exactly, as instructed, and could not judge the result because it was told it cannot see. Every other step was pinned by a test or by arithmetic measured against the running code first; this one was pinned by nothing. A layout the prompt states in pixels should be rendered here, from a scratch page, before the hash is taken.
- "The shell cannot be tested" is a fact about the shell, not about every feature that lands in it. Steps 6 and 7 both went out with no test, correctly, because their subject was drawing. Step 8's subject looked the same and was not: a button is a rectangle plus a drawing, and the rectangle is arithmetic. Moving the hit test from `index.html`, which the runner never loads, into `src\render.js`, which it loads whole, turned an untestable step into a red and green one at the cost of 1 property on a namespace. Before accepting that a change cannot be tested here, ask which part of it is a number.
- Git line ending conversion breaks the freeze-by-hash mechanism. These files are LF in the working copy and git will write CRLF on a fresh checkout, which changes every prompt's SHA-256 and would stop an agent on a mismatch nobody caused. A repository that commits its prompts needs `.gitattributes` with `* text=auto eol=lf`, added here on 2026-12-08 and verified by comparing the committed blob of `prompts\01.md` with the working copy: both hash E1AE3C40, so a fresh checkout reproduces the bytes the hash was taken from.

---

Playbook: WisePair v2 (2026-11-23, modified)

Co-Authored-By: Claude
