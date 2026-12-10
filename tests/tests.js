var FLAT = [".....", ".....", "#####"];
var WALL = ["......", "...#..", "######"];
var CEIL = ["######", "......", "######"];
var LEDGE = ["......", "......", "###..."];
var CHECK = ["............", "............", "............", "............", "............", "..........C."];
var END = ["......................", "......................", "......................", "......................", "......................", "....................X."];
var registeredTests = [];

function registerTest(name, run) {
  registeredTests.push({ name: name, run: run });
}

function assertEqual(expected, actual, label) {
  if (expected !== actual) {
    throw {
      isAssertionFailure: true,
      expected: expected,
      actual: actual,
      label: label
    };
  }
}

function makeBox(x, y) {
  return {
    x: x,
    y: y,
    width: 16,
    height: 16,
    vx: 0,
    vy: 0,
    runSpeed: 240,
    jumpSpeed: 720,
    onGround: false,
    facing: 1,
    alive: true
  };
}

function makeEnemy(x, y) {
  return {
    x: x,
    y: y,
    width: 24,
    height: 24,
    vx: 70,
    alive: true,
    annoyedMs: 0
  };
}

function makeState() {
  return {
    kids: {
      emmy: {
        x: 0,
        y: 0,
        width: 20,
        height: 28,
        vx: 0,
        vy: 0,
        runSpeed: 240,
        jumpSpeed: 720,
        onGround: false,
        facing: 1,
        alive: true
      },
      javi: {
        x: 0,
        y: 0,
        width: 24,
        height: 34,
        vx: 0,
        vy: 0,
        runSpeed: 190,
        jumpSpeed: 620,
        onGround: false,
        facing: 1,
        alive: true
      }
    },
    active: "emmy",
    grid: FLAT,
    enemies: [],
    apples: [],
    applesTaken: 0,
    ball: null,
    respawn: null,
    won: false,
    screamCooldownMs: 0,
    invulnMs: 0
  };
}

registerTest("Physics.moveX stops at a solid tile when walking right", function () {
  var box = makeBox(0, 32);
  assertEqual(true, Physics.moveX(box, WALL, 100), "moveX collision");
  assertEqual(80, box.x, "box x");
});

registerTest("Physics.moveY lands on top of a solid tile and zeroes vertical speed", function () {
  var box = makeBox(0, 0);
  box.vy = 300;
  assertEqual("landed", Physics.moveY(box, FLAT, 100), "moveY result");
  assertEqual(48, box.y, "box y");
  assertEqual(0, box.vy, "box vy");
  assertEqual(true, box.onGround, "box onGround");
});

registerTest("Physics.moveY stops at a ceiling and zeroes upward speed", function () {
  var box = makeBox(0, 48);
  box.vy = -400;
  assertEqual("ceiling", Physics.moveY(box, CEIL, -40), "moveY result");
  assertEqual(32, box.y, "box y");
  assertEqual(0, box.vy, "box vy");
});

registerTest("Physics.moveX stays inside the level bounds", function () {
  var box = makeBox(0, 32);
  assertEqual(true, Physics.moveX(box, FLAT, -50), "moveX collision");
  assertEqual(0, box.x, "box x");
});

registerTest("Physics.applyGravity increases falling speed by gravity times elapsed", function () {
  var box = makeBox(0, 0);
  assertEqual(200, Physics.applyGravity(box, 100), "gravity result");
  assertEqual(200, box.vy, "box vy");
});

registerTest("Physics.applyGravity caps falling speed at the terminal value", function () {
  var box = makeBox(0, 0);
  box.vy = 800;
  assertEqual(900, Physics.applyGravity(box, 100), "gravity result");
});

registerTest("Kids.jump only works from the ground", function () {
  var box = makeBox(0, 0);
  var box2 = makeBox(0, 0);
  box.onGround = true;
  box2.onGround = false;
  box2.vy = 100;
  assertEqual(true, Kids.jump(box), "ground jump");
  assertEqual(-720, box.vy, "ground jump vy");
  assertEqual(false, Kids.jump(box2), "air jump");
  assertEqual(100, box2.vy, "air jump vy");
});

registerTest("Kids.jump makes Emmy jump higher than Javi from the same ground", function () {
  var emmy = makeBox(0, 0);
  var javi = makeBox(0, 0);
  emmy.jumpSpeed = 720;
  javi.jumpSpeed = 620;
  emmy.onGround = true;
  javi.onGround = true;
  assertEqual(true, Kids.jump(emmy), "Emmy jump");
  assertEqual(true, Kids.jump(javi), "Javi jump");
  assertEqual(-720, emmy.vy, "Emmy vy");
  assertEqual(-620, javi.vy, "Javi vy");
});

registerTest("Game.swap makes the inactive kid active", function () {
  var state = makeState();
  assertEqual("javi", Game.swap(state), "swap result");
  assertEqual("javi", state.active, "active kid");
});

registerTest("Enemies.collide leaves the inactive kid safe", function () {
  var state = makeState();
  state.kids.javi.x = 100;
  state.kids.javi.y = 64;
  state.enemies.push(makeEnemy(100, 64));
  assertEqual("none", Enemies.collide(state, 0), "collision result");
  assertEqual(true, state.kids.javi.alive, "inactive Javi alive");
});

registerTest("Game.swap is refused when only one kid is left", function () {
  var state = makeState();
  state.kids.javi.alive = false;
  assertEqual("emmy", Game.swap(state), "swap result");
  assertEqual("emmy", state.active, "active kid");
});

registerTest("Abilities.kick spawns a ball in front of Javi in his facing direction", function () {
  var state = makeState();
  state.active = "javi";
  state.kids.javi.x = 100;
  state.kids.javi.facing = 1;
  assertEqual("kicked", Abilities.kick(state), "kick result");
  assertEqual(124, state.ball.x, "ball x");
  assertEqual(420, state.ball.vx, "ball vx");
});

registerTest("Abilities.kick is refused while a ball is in play", function () {
  var state = makeState();
  state.active = "javi";
  state.kids.javi.x = 100;
  state.kids.javi.facing = 1;
  assertEqual("kicked", Abilities.kick(state), "first kick result");
  assertEqual("refused", Abilities.kick(state), "second kick result");
  assertEqual(124, state.ball.x, "ball x");
});

registerTest("Abilities.updateBall defeats the first enemy it touches and is removed", function () {
  var state = makeState();
  state.ball = { x: 100, y: 64, width: 16, height: 16, vx: 420, travelled: 0 };
  state.enemies.push(makeEnemy(110, 64));
  assertEqual("enemy", Abilities.updateBall(state, FLAT, 50), "ball result");
  assertEqual(false, state.enemies[0].alive, "enemy alive");
  assertEqual(null, state.ball, "ball removed");
});

registerTest("Abilities.updateBall is removed at a solid tile", function () {
  var state = makeState();
  state.ball = { x: 80, y: 32, width: 16, height: 16, vx: 420, travelled: 0 };
  assertEqual("wall", Abilities.updateBall(state, WALL, 50), "ball result");
  assertEqual(null, state.ball, "ball removed");
});

registerTest("Abilities.updateBall is removed at the end of its range", function () {
  var state = makeState();
  state.ball = { x: 0, y: 32, width: 16, height: 16, vx: 420, travelled: 390 };
  assertEqual("range", Abilities.updateBall(state, FLAT, 50), "ball result");
  assertEqual(null, state.ball, "ball removed");
});

registerTest("Abilities.scream annoys every enemy inside the radius and none outside it", function () {
  var state = makeState();
  state.kids.emmy.x = 100;
  state.kids.emmy.y = 64;
  state.enemies.push(makeEnemy(150, 64));
  state.enemies.push(makeEnemy(200, 64));
  state.enemies.push(makeEnemy(400, 64));
  assertEqual(2, Abilities.scream(state), "scream result");
  assertEqual(0, state.enemies[2].annoyedMs, "outside enemy annoyance");
});

registerTest("Abilities.updateStuns recovers at exactly 3000 ms, not 2999", function () {
  var state = makeState();
  var enemy = makeEnemy(0, 0);
  enemy.annoyedMs = 3000;
  state.enemies.push(enemy);
  assertEqual(1, Abilities.updateStuns(state, 2999), "annoyed count after 2999 ms");
  assertEqual(0, Abilities.updateStuns(state, 1), "annoyed count at 3000 ms");
});

registerTest("Enemies.collide does not hurt the active kid when the enemy is annoyed", function () {
  var state = makeState();
  var enemy = makeEnemy(0, 64);
  enemy.annoyedMs = 3000;
  state.enemies.push(enemy);
  state.kids.emmy.y = 64;
  assertEqual("none", Enemies.collide(state, 0), "collision result");
  assertEqual(true, state.kids.emmy.alive, "Emmy alive");
});

registerTest("Abilities.scream is refused during the cooldown", function () {
  var state = makeState();
  state.kids.emmy.x = 100;
  state.kids.emmy.y = 64;
  state.enemies.push(makeEnemy(150, 64));
  assertEqual(1, Abilities.scream(state), "first scream result");
  assertEqual(-1, Abilities.scream(state), "second scream result");
  assertEqual(3000, state.enemies[0].annoyedMs, "enemy annoyance");
});

registerTest("Enemies.patrol turns around at a wall", function () {
  var enemy = makeEnemy(68, 32);
  assertEqual("turned", Enemies.patrol(enemy, WALL, 100), "patrol result");
  assertEqual(-70, enemy.vx, "enemy vx");
  assertEqual(68, enemy.x, "enemy x");
});

registerTest("Enemies.patrol turns around at a ledge", function () {
  var enemy = makeEnemy(64, 40);
  assertEqual("turned", Enemies.patrol(enemy, LEDGE, 100), "patrol result");
  assertEqual(-70, enemy.vx, "enemy vx");
});

registerTest("Enemies.collide defeats an enemy stomped from above and bounces the kid", function () {
  var state = makeState();
  var enemy = makeEnemy(0, 64);
  state.kids.emmy.y = 46;
  state.kids.emmy.vy = 300;
  state.enemies.push(enemy);
  assertEqual("stomp", Enemies.collide(state, 0), "collision result");
  assertEqual(false, state.enemies[0].alive, "enemy alive");
  assertEqual(-520, state.kids.emmy.vy, "Emmy vy");
});

registerTest("Enemies.collide costs the active kid a life on a side touch", function () {
  var state = makeState();
  state.kids.emmy.y = 64;
  state.enemies.push(makeEnemy(0, 64));
  assertEqual("hurt", Enemies.collide(state, 0), "collision result");
  assertEqual(false, state.kids.emmy.alive, "Emmy alive");
  assertEqual("javi", state.active, "active kid");
});

registerTest("Pickups.collect collects an overlapped apple and raises the count", function () {
  var state = makeState();
  var emmy = state.kids.emmy;
  emmy.x = 96;
  emmy.y = 32;
  state.apples.push({ col: 3, row: 1, taken: false });
  assertEqual(1, Pickups.collect(state, emmy), "collected count");
  assertEqual(1, state.applesTaken, "apples taken");
});

registerTest("Pickups.collect does not count a collected apple twice", function () {
  var state = makeState();
  var emmy = state.kids.emmy;
  emmy.x = 96;
  emmy.y = 32;
  state.apples.push({ col: 3, row: 1, taken: false });
  assertEqual(1, Pickups.collect(state, emmy), "first collected count");
  assertEqual(0, Pickups.collect(state, emmy), "second collected count");
  assertEqual(1, state.applesTaken, "apples taken");
});

registerTest("Pickups.checkCheckpoint records the respawn point", function () {
  var state = makeState();
  var emmy = state.kids.emmy;
  emmy.x = 320;
  emmy.y = 160;
  state.grid = CHECK;
  assertEqual(true, Pickups.checkCheckpoint(state, emmy), "checkpoint result");
  assertEqual(10, state.respawn.col, "respawn col");
  assertEqual(5, state.respawn.row, "respawn row");
});

registerTest("Game.respawn returns both kids at the recorded checkpoint", function () {
  var state = makeState();
  state.respawn = { col: 10, row: 5 };
  state.kids.emmy.alive = false;
  state.kids.javi.alive = false;
  assertEqual(true, Game.respawn(state), "respawn result");
  assertEqual(320, state.kids.emmy.x, "Emmy x");
  assertEqual(160, state.kids.emmy.y, "Emmy y");
  assertEqual(true, state.kids.javi.alive, "Javi alive");
  assertEqual("emmy", state.active, "active kid");
});

registerTest("Pickups.checkEnd sets the win state at the end marker", function () {
  var state = makeState();
  var emmy = state.kids.emmy;
  emmy.x = 640;
  emmy.y = 160;
  state.grid = END;
  assertEqual(true, Pickups.checkEnd(state, emmy), "end result");
  assertEqual(true, state.won, "won state");
});

registerTest("Game.update stops input once the level is won", function () {
  var state = makeState();
  var emmy = state.kids.emmy;
  emmy.x = 100;
  emmy.y = 36;
  assertEqual(true, Game.update(state, { right: true }, 100), "first update result");
  assertEqual(124, emmy.x, "Emmy x after first update");
  state.won = true;
  assertEqual(false, Game.update(state, { right: true }, 100), "won update result");
  assertEqual(124, emmy.x, "Emmy x after won update");
});

registerTest("Game.update keeps state arrays bounded during a long run", function () {
  var state = makeState();
  var emmy = state.kids.emmy;
  var lastResult = false;
  var i;
  emmy.x = 0;
  emmy.y = 36;
  state.enemies.push(makeEnemy(100, 40));
  state.apples.push({ col: 3, row: 1, taken: false });
  for (i = 0; i < 600; i += 1) {
    lastResult = Game.update(state, { right: true, act: true }, 16.67);
  }
  assertEqual(true, lastResult, "last update result");
  assertEqual(1, state.enemies.length, "enemy array length");
  assertEqual(1, state.apples.length, "apple array length");
});

registerTest("Game.swap brings the incoming kid to the outgoing kid without immunity", function () {
  var state = makeState();
  var emmy = state.kids.emmy;
  var javi = state.kids.javi;
  var result;
  emmy.x = 100;
  emmy.y = 36;
  emmy.facing = -1;
  result = Game.swap(state);
  assertEqual(98, javi.x, "Javi x");
  assertEqual(30, javi.y, "Javi y");
  assertEqual(-1, javi.facing, "Javi facing");
  assertEqual("javi", result, "swap result");
  assertEqual(0, state.invulnMs, "immunity");
});

registerTest("Enemies.collide hands over on the spot and grants immunity", function () {
  var state = makeState();
  var enemy = makeEnemy(100, 40);
  var result;
  state.kids.emmy.x = 100;
  state.kids.emmy.y = 36;
  enemy.vx = 0;
  state.enemies.push(enemy);
  result = Enemies.collide(state, 0);
  assertEqual(1000, state.invulnMs, "immunity");
  assertEqual("hurt", result, "collision result");
  assertEqual("javi", state.active, "active kid");
  assertEqual(98, state.kids.javi.x, "Javi x");
  assertEqual(false, state.kids.emmy.alive, "Emmy alive");
});

registerTest("Game.update expires immunity and the next touch costs a kid", function () {
  var state = makeState();
  var enemy = makeEnemy(100, 40);
  state.kids.emmy.x = 100;
  state.kids.emmy.y = 36;
  enemy.vx = 0;
  state.enemies.push(enemy);
  state.invulnMs = 50;
  Game.update(state, {}, 25);
  assertEqual(true, state.kids.emmy.alive, "Emmy alive during immunity");
  assertEqual(25, state.invulnMs, "remaining immunity");
  Game.update(state, {}, 25);
  assertEqual(false, state.kids.emmy.alive, "Emmy alive after immunity");
  assertEqual("javi", state.active, "active kid");
});

registerTest("LevelData.buildState builds every enemy to the configured size with its feet on the floor", function () {
  var state = LevelData.buildState();
  var count = 0;
  var i;
  assertEqual(36, state.enemies[0].height, "first enemy height");
  assertEqual(27, state.enemies[0].width, "first enemy width");
  assertEqual(0, (state.enemies[0].y + state.enemies[0].height) % Config.tileSize, "first enemy feet alignment");
  for (i = 0; i < state.enemies.length; i += 1) {
    if (state.enemies[i].height !== 36 || state.enemies[i].width !== 27 || (state.enemies[i].y + state.enemies[i].height) % Config.tileSize !== 0) {
      count += 1;
    }
  }
  assertEqual(0, count, "misaligned enemy count");
});

registerTest("A kid landing on an enemy's head stomps it", function () {
  var state = makeState();
  state.enemies.push({
    x: 100,
    y: 192 - Config.enemyHeight,
    width: Config.enemyWidth,
    height: Config.enemyHeight,
    vx: 0, alive: true, annoyedMs: 0
  });
  state.kids.emmy.x = 104;
  state.kids.emmy.y = 137;
  state.kids.emmy.vy = 300;
  state.kids.emmy.alive = true;
  state.active = "emmy";
  state.kids.javi.alive = true;
  state.kids.javi.x = 500;
  state.kids.javi.y = 0;
  state.invulnMs = 0;
  state.screamCooldownMs = 0;
  assertEqual("stomp", Enemies.collide(state, 0), "collision result");
  assertEqual(false, state.enemies[0].alive, "enemy alive");
  assertEqual(-520, state.kids.emmy.vy, "Emmy vy");
});

registerTest("Emmy walks into the pocket and takes the 3 apples in it", function () {
  var state = LevelData.buildState();
  var emmy = state.kids.emmy;
  var i;
  state.active = "emmy";
  emmy.x = 5120;
  emmy.y = 18 * Config.tileSize - emmy.height;
  emmy.vy = 0;
  emmy.onGround = true;
  for (i = 0; i < 60; i += 1) {
    Game.update(state, { right: true }, 1000 / 60);
  }
  assertEqual(3, state.applesTaken, "apples taken walking into the pocket");
  assertEqual(true, emmy.alive, "Emmy alive");
});

registerTest("Javi is too tall for the pocket and stops at its mouth", function () {
  var state = LevelData.buildState();
  var javi = state.kids.javi;
  var i;
  state.active = "javi";
  javi.x = 5120;
  javi.y = 18 * Config.tileSize - javi.height;
  javi.vy = 0;
  javi.onGround = true;
  for (i = 0; i < 60; i += 1) {
    Game.update(state, { right: true }, 1000 / 60);
  }
  assertEqual(5224, javi.x, "Javi x at the pocket mouth");
  assertEqual(0, state.applesTaken, "apples taken by Javi");
});

registerTest("The Start again button answers a point inside it and refuses one outside", function () {
  assertEqual("function", typeof Render.restartHit, "Render.restartHit is a function");
  assertEqual(true, Render.restartHit(830, 493), "the middle of the button");
  assertEqual(false, Render.restartHit(739, 493), "one pixel left of its left edge");
  assertEqual(false, Render.restartHit(920, 493), "the pixel past its right edge");
  assertEqual(false, Render.restartHit(830, 469), "one pixel above its top edge");
  assertEqual(false, Render.restartHit(830, 516), "the pixel past its bottom edge");
});

registerTest("The Start again button sits wholly inside the canvas", function () {
  var b;
  assertEqual("object", typeof Render.restartButton, "Render.restartButton is an object");
  b = Render.restartButton;
  assertEqual(true, b.x >= 0, "its left edge is on the canvas");
  assertEqual(true, b.y >= 0, "its top edge is on the canvas");
  assertEqual(true, b.x + b.width <= Config.canvasWidth, "its right edge is on the canvas");
  assertEqual(true, b.y + b.height <= Config.canvasHeight, "its bottom edge is on the canvas");
});
