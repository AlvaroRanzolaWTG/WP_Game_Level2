var Enemies = {};

Enemies.patrol = function (enemy, grid, elapsedMs) {
  var ahead;
  var top = Level.rowAt(enemy.y);
  var feet = Level.rowAt(enemy.y + enemy.height - 1);
  var row;
  if (enemy.vx === 0) {
    return "moved";
  }
  ahead = enemy.vx > 0 ? Level.colAt(enemy.x + enemy.width - 1) + 1 : Level.colAt(enemy.x) - 1;
  for (row = top; row <= feet; row += 1) {
    if (Level.isSolid(grid, ahead, row)) {
      enemy.vx = -enemy.vx;
      return "turned";
    }
  }
  if (!Level.isSolid(grid, ahead, feet + 1)) {
    enemy.vx = -enemy.vx;
    return "turned";
  }
  enemy.x += enemy.vx * elapsedMs / 1000;
  return "moved";
};

Enemies.collide = function (state, index) {
  var enemy = state.enemies[index];
  var kid = state.kids[state.active];
  if (!enemy.alive || enemy.annoyedMs > 0 || !Physics.overlaps(kid, enemy)) {
    return "none";
  }
  if (kid.vy > 0 && kid.y + kid.height < enemy.y + enemy.height / 2) {
    enemy.alive = false;
    kid.vy = -Config.stompBounce;
    return "stomp";
  }
  if (state.invulnMs > 0) {
    return "none";
  }
  kid.alive = false;
  Game.swap(state);
  state.invulnMs = Config.invulnMs;
  return "hurt";
};
