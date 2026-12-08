var Pickups = {};

Pickups.collect = function (state, kid) {
  var count = 0;
  var apple;
  var x;
  var y;
  var i;
  for (i = 0; i < state.apples.length; i += 1) {
    apple = state.apples[i];
    x = apple.col * Config.tileSize;
    y = apple.row * Config.tileSize;
    if (!apple.taken && kid.x < x + Config.tileSize && kid.x + kid.width > x &&
        kid.y < y + Config.tileSize && kid.y + kid.height > y) {
      apple.taken = true;
      count += 1;
    }
  }
  state.applesTaken += count;
  return count;
};

Pickups.checkCheckpoint = function (state, kid) {
  var left = Level.colAt(kid.x);
  var right = Math.ceil((kid.x + kid.width) / Config.tileSize) - 1;
  var top = Level.rowAt(kid.y);
  var bottom = Math.ceil((kid.y + kid.height) / Config.tileSize) - 1;
  var col;
  var row;
  for (row = top; row <= bottom; row += 1) {
    for (col = left; col <= right; col += 1) {
      if (Level.tileAt(state.grid, col, row) === "C" &&
          (state.respawn === null || state.respawn.col !== col || state.respawn.row !== row)) {
        state.respawn = { col: col, row: row };
        return true;
      }
    }
  }
  return false;
};

Pickups.checkEnd = function (state, kid) {
  var left = Level.colAt(kid.x);
  var right = Math.ceil((kid.x + kid.width) / Config.tileSize) - 1;
  var top = Level.rowAt(kid.y);
  var bottom = Math.ceil((kid.y + kid.height) / Config.tileSize) - 1;
  var col;
  var row;
  for (row = top; row <= bottom; row += 1) {
    for (col = left; col <= right; col += 1) {
      if (Level.tileAt(state.grid, col, row) === "X") {
        state.won = true;
        return true;
      }
    }
  }
  return false;
};
