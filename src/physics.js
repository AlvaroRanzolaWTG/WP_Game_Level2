var Physics = {};

Physics.moveX = function (entity, grid, dx) {
  var size = Config.tileSize;
  var top = Level.rowAt(entity.y);
  var bottom = Math.ceil((entity.y + entity.height) / size) - 1;
  var start;
  var end;
  var col;
  var row;

  if (dx > 0) {
    start = Math.floor((entity.x + entity.width) / size);
    end = Math.floor((entity.x + entity.width + dx) / size);
    for (col = start; col <= end; col += 1) {
      for (row = top; row <= bottom; row += 1) {
        if (Level.isSolid(grid, col, row)) {
          entity.x = col * size - entity.width;
          return true;
        }
      }
    }
  } else if (dx < 0) {
    start = Math.ceil(entity.x / size) - 1;
    end = Math.floor((entity.x + dx) / size);
    for (col = start; col >= end; col -= 1) {
      for (row = top; row <= bottom; row += 1) {
        if (Level.isSolid(grid, col, row)) {
          entity.x = (col + 1) * size;
          return true;
        }
      }
    }
  }
  entity.x += dx;
  return false;
};

Physics.moveY = function (entity, grid, dy) {
  var size = Config.tileSize;
  var left = Level.colAt(entity.x);
  var right = Math.ceil((entity.x + entity.width) / size) - 1;
  var start;
  var end;
  var row;
  var col;

  if (dy > 0) {
    start = Math.floor((entity.y + entity.height) / size);
    end = Math.floor((entity.y + entity.height + dy) / size);
    for (row = start; row <= end; row += 1) {
      for (col = left; col <= right; col += 1) {
        if (Level.isSolid(grid, col, row)) {
          entity.y = row * size - entity.height;
          entity.vy = 0;
          entity.onGround = true;
          return "landed";
        }
      }
    }
  } else if (dy < 0) {
    start = Math.ceil(entity.y / size) - 1;
    end = Math.floor((entity.y + dy) / size);
    for (row = start; row >= end; row -= 1) {
      for (col = left; col <= right; col += 1) {
        if (Level.isSolid(grid, col, row)) {
          entity.y = (row + 1) * size;
          entity.vy = 0;
          return "ceiling";
        }
      }
    }
  }
  entity.y += dy;
  entity.onGround = false;
  return "none";
};

Physics.applyGravity = function (entity, elapsedMs) {
  entity.vy = Math.min(entity.vy + Config.gravity * elapsedMs / 1000, Config.terminalFallSpeed);
  return entity.vy;
};

Physics.overlaps = function (a, b) {
  return a.x < b.x + b.width && a.x + a.width > b.x &&
    a.y < b.y + b.height && a.y + a.height > b.y;
};
