var Abilities = {};

Abilities.kick = function (state) {
  var javi = state.kids.javi;
  if (state.active !== "javi" || state.ball !== null) {
    return "refused";
  }
  state.ball = {
    x: javi.facing === 1 ? javi.x + javi.width : javi.x - Config.ballSize,
    y: javi.y + javi.height - Config.ballSize,
    width: Config.ballSize,
    height: Config.ballSize,
    vx: Config.ballSpeed * javi.facing,
    travelled: 0
  };
  return "kicked";
};

Abilities.updateBall = function (state, grid, elapsedMs) {
  var ball = state.ball;
  var distance;
  var enemy;
  var left;
  var right;
  var top;
  var bottom;
  var i;
  var col;
  var row;
  if (ball === null) {
    return "none";
  }
  distance = ball.vx * elapsedMs / 1000;
  ball.x += distance;
  ball.travelled += Math.abs(distance);
  for (i = 0; i < state.enemies.length; i += 1) {
    enemy = state.enemies[i];
    if (enemy.alive && Physics.overlaps(ball, enemy)) {
      enemy.alive = false;
      state.ball = null;
      return "enemy";
    }
  }
  left = Level.colAt(ball.x);
  right = Math.ceil((ball.x + ball.width) / Config.tileSize) - 1;
  top = Level.rowAt(ball.y);
  bottom = Math.ceil((ball.y + ball.height) / Config.tileSize) - 1;
  for (row = top; row <= bottom; row += 1) {
    for (col = left; col <= right; col += 1) {
      if (Level.isSolid(grid, col, row)) {
        state.ball = null;
        return "wall";
      }
    }
  }
  if (ball.travelled > Config.ballRange) {
    state.ball = null;
    return "range";
  }
  return "none";
};

Abilities.scream = function (state) {
  var emmy = state.kids.emmy;
  var enemy;
  var dx;
  var dy;
  var count = 0;
  var i;
  if (state.active !== "emmy" || state.screamCooldownMs > 0) {
    return -1;
  }
  for (i = 0; i < state.enemies.length; i += 1) {
    enemy = state.enemies[i];
    dx = enemy.x + enemy.width / 2 - (emmy.x + emmy.width / 2);
    dy = enemy.y + enemy.height / 2 - (emmy.y + emmy.height / 2);
    if (enemy.alive && dx * dx + dy * dy <= Config.screamRadius * Config.screamRadius) {
      enemy.annoyedMs = Config.stunMs;
      count += 1;
    }
  }
  state.screamCooldownMs = Config.screamCooldownMs;
  return count;
};

Abilities.updateStuns = function (state, elapsedMs) {
  var count = 0;
  var enemy;
  var i;
  for (i = 0; i < state.enemies.length; i += 1) {
    enemy = state.enemies[i];
    enemy.annoyedMs = Math.max(0, enemy.annoyedMs - elapsedMs);
    if (enemy.annoyedMs > 0) {
      count += 1;
    }
  }
  state.screamCooldownMs = Math.max(0, state.screamCooldownMs - elapsedMs);
  return count;
};
