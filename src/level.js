var Level = {};

Level.tileAt = function (grid, col, row) {
  if (col < 0 || col >= grid[0].length || row >= grid.length) {
    return "#";
  }
  if (row < 0) {
    return ".";
  }
  return grid[row].charAt(col);
};

Level.isSolid = function (grid, col, row) {
  return Level.tileAt(grid, col, row) === "#";
};

Level.colAt = function (x) {
  return Math.floor(x / Config.tileSize);
};

Level.rowAt = function (y) {
  return Math.floor(y / Config.tileSize);
};
