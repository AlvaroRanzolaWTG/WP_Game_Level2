var Game = {};

Game.swap = function (state) {
  var other = state.active === "emmy" ? "javi" : "emmy";
  var outgoing = state.kids[state.active];
  var incoming = state.kids[other];
  if (incoming.alive) {
    incoming.x = outgoing.x + outgoing.width / 2 - incoming.width / 2;
    incoming.y = outgoing.y + outgoing.height - incoming.height;
    incoming.facing = outgoing.facing;
    incoming.vy = outgoing.vy;
    incoming.onGround = outgoing.onGround;
    incoming.vx = 0;
    state.active = other;
  }
  return state.active;
};

Game.respawn = function (state) {
  var position = state.respawn;
  var row;
  var col;
  var i;
  var kid;
  if (position === null) {
    for (row = 0; row < state.grid.length && position === null; row += 1) {
      for (col = 0; col < state.grid[row].length; col += 1) {
        if (state.grid[row].charAt(col) === "S") {
          position = { col: col, row: row };
          break;
        }
      }
    }
    if (position === null) {
      throw new Error("Cannot respawn: the level has no start cell.");
    }
  }
  kid = state.kids.emmy;
  kid.x = position.col * Config.tileSize;
  kid.y = position.row * Config.tileSize;
  kid.vx = 0;
  kid.vy = 0;
  kid.onGround = false;
  kid.alive = true;
  kid = state.kids.javi;
  kid.x = position.col * Config.tileSize;
  kid.y = position.row * Config.tileSize;
  kid.vx = 0;
  kid.vy = 0;
  kid.onGround = false;
  kid.alive = true;
  state.active = "emmy";
  state.ball = null;
  state.invulnMs = Config.invulnMs;
  for (i = 0; i < state.enemies.length; i += 1) {
    state.enemies[i].annoyedMs = 0;
  }
  return true;
};

Game.update = function (state, input, elapsedMs) {
  var kid;
  var direction;
  var i;
  if (state.won) {
    return false;
  }
  Abilities.updateStuns(state, elapsedMs);
  state.invulnMs = Math.max(0, state.invulnMs - elapsedMs);
  Abilities.updateBall(state, state.grid, elapsedMs);
  for (i = 0; i < state.enemies.length; i += 1) {
    if (state.enemies[i].alive) {
      Enemies.patrol(state.enemies[i], state.grid, elapsedMs);
    }
  }
  if (input.swap) {
    Game.swap(state);
  }
  kid = state.kids[state.active];
  direction = (input.right ? 1 : 0) - (input.left ? 1 : 0);
  Physics.moveX(kid, state.grid, Kids.walk(kid, direction, elapsedMs));
  if (input.jump) {
    Kids.jump(kid);
  }
  Physics.applyGravity(kid, elapsedMs);
  Physics.moveY(kid, state.grid, kid.vy * elapsedMs / 1000);
  if (input.act) {
    if (state.active === "javi") {
      Abilities.kick(state);
    } else {
      Abilities.scream(state);
    }
  }
  for (i = 0; i < state.enemies.length; i += 1) {
    if (state.enemies[i].alive) {
      Enemies.collide(state, i);
    }
  }
  kid = state.kids[state.active];
  Pickups.collect(state, kid);
  Pickups.checkCheckpoint(state, kid);
  Pickups.checkEnd(state, kid);
  if (!state.kids.emmy.alive && !state.kids.javi.alive) {
    Game.respawn(state);
  }
  return true;
};
