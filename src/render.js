var Render = {};

Render.draw = function (ctx, state) {
  var kid = state.kids[state.active];
  var cameraX = Math.floor(Math.max(0, Math.min(6720, kid.x + kid.width / 2 - 480)));
  var first = Math.max(0, Level.colAt(cameraX) - 1);
  var last = Math.min(239, Level.colAt(cameraX + 960) + 1);
  var row;
  var col;
  var x;
  var y;
  var cell;
  var apple;
  var enemy;
  var angle;
  var i;
  var j;

  ctx.fillStyle = "#1b4332";
  ctx.fillRect(0, 0, 960, 540);
  ctx.fillStyle = "#2d6a4f";
  ctx.fillRect(0, 0, 960, 476);
  for (row = 0; row < state.grid.length; row += 1) {
    for (col = first; col <= last; col += 1) {
      if (state.grid[row].charAt(col) === "#") {
        x = col * Config.tileSize - cameraX;
        y = row * Config.tileSize - 100;
        ctx.fillStyle = "#6b4423";
        ctx.fillRect(x, y, 32, 32);
        if (Level.tileAt(state.grid, col, row - 1) === ".") {
          ctx.fillStyle = "#40916c";
          ctx.fillRect(x, y, 32, 6);
        }
      }
    }
  }
  for (row = 0; row < state.grid.length; row += 1) {
    for (col = first; col <= last; col += 1) {
      cell = state.grid[row].charAt(col);
      x = col * Config.tileSize - cameraX;
      y = row * Config.tileSize - 100;
      if (cell === "C") {
        ctx.fillStyle = "#f1faee";
        ctx.fillRect(x, y, 4, 32);
        ctx.fillStyle = "#e63946";
        ctx.beginPath();
        ctx.moveTo(x + 4, y);
        ctx.lineTo(x + 24, y + 8);
        ctx.lineTo(x + 4, y + 16);
        ctx.closePath();
        ctx.fill();
      } else if (cell === "X") {
        ctx.font = "20px 'Segoe UI Emoji', 'Segoe UI', sans-serif";
        ctx.fillText("\uD83C\uDF4E", x, y + 28);
        ctx.font = "20px 'Segoe UI Emoji', 'Segoe UI', sans-serif";
        ctx.fillText("\uD83C\uDF4E", x + 20, y + 28);
        ctx.font = "20px 'Segoe UI Emoji', 'Segoe UI', sans-serif";
        ctx.fillText("\uD83C\uDF4E", x + 10, y - 4);
      }
    }
  }
  for (i = 0; i < state.apples.length; i += 1) {
    apple = state.apples[i];
    if (!apple.taken) {
      ctx.font = "20px 'Segoe UI Emoji', 'Segoe UI', sans-serif";
      ctx.fillText("\uD83C\uDF4E", apple.col * Config.tileSize - cameraX, apple.row * Config.tileSize - 100 + 24);
    }
  }
  for (i = 0; i < state.enemies.length; i += 1) {
    enemy = state.enemies[i];
    if (!enemy.alive) { continue; }
    x = enemy.x - cameraX;
    y = enemy.y - 100;
    ctx.fillStyle = "#90be6d";
    ctx.fillRect(x, y, enemy.width, enemy.height);
    ctx.fillStyle = "#52796f";
    ctx.fillRect(enemy.vx < 0 ? x : x + enemy.width - 8, y + 12, 8, 8);
    ctx.fillStyle = "#1d3557";
    ctx.fillRect(enemy.vx < 0 ? x + 4 : x + enemy.width - 6, y + 6, 2, 2);
    if (enemy.annoyedMs > 0) {
      for (j = 0; j < Config.starsPerEnemy; j += 1) {
        angle = (Config.stunMs - enemy.annoyedMs) / Config.starOrbitMs * 2 * Math.PI + j * 2 * Math.PI / Config.starsPerEnemy;
        ctx.font = "12px 'Segoe UI Emoji', 'Segoe UI', sans-serif";
        ctx.fillText("\u2B50", x + enemy.width / 2 + Math.cos(angle) * 14 - 6, y - 6 + Math.sin(angle) * 14 + 6);
      }
    }
  }
  if (state.ball !== null) {
    ctx.font = "16px 'Segoe UI Emoji', 'Segoe UI', sans-serif";
    ctx.fillText("\u26BD", state.ball.x - cameraX, state.ball.y - 100 + state.ball.height);
  }
  x = kid.x - cameraX;
  y = kid.y - 100;
  ctx.fillStyle = state.active === "emmy" ? "#4895ef" : "#e63946";
  ctx.fillRect(x, y, kid.width, kid.height);
  ctx.fillStyle = state.active === "emmy" ? "#f1c27d" : "#c68642";
  ctx.fillRect(x + 2, y + 3, kid.width - 4, kid.height / 2);
  ctx.fillStyle = state.active === "emmy" ? "#ffd166" : "#2b2d42";
  if (state.active === "emmy") {
    for (i = 0; i < 3; i += 1) {
      ctx.beginPath();
      ctx.arc(x + 4 + i * 6, y + 3, 3, 0, 2 * Math.PI);
      ctx.fill();
    }
  } else {
    ctx.fillRect(x + 2, y, kid.width - 4, 5);
  }
  ctx.fillStyle = state.active === "emmy" ? "#1d3557" : "#5a3825";
  ctx.fillRect(x + 6, y + 9, 2, 2);
  ctx.fillRect(x + kid.width - 8, y + 9, 2, 2);
  ctx.fillStyle = "#ffffff";
  ctx.textAlign = "left";
  ctx.font = "20px 'Segoe UI Emoji', 'Segoe UI', sans-serif";
  ctx.fillText("\uD83C\uDF4E " + state.applesTaken + " of " + Config.appleCount, 16, 32);
  ctx.textAlign = "right";
  ctx.font = "20px 'Segoe UI Emoji', 'Segoe UI', sans-serif";
  ctx.fillText(state.active === "emmy" ? "Emmy" : "Javi", 944, 32);
  ctx.textAlign = "left";
  ctx.fillStyle = "#b7e4c7";
  ctx.font = "14px 'Segoe UI Emoji', 'Segoe UI', sans-serif";
  ctx.fillText("Arrows or A and D to move, Space to jump, Shift to swap, F for the ball or the scream", 16, 528);
  if (state.won) {
    ctx.fillStyle = "rgba(0, 0, 0, 0.6)";
    ctx.fillRect(0, 0, 960, 540);
    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "center";
    ctx.font = "36px 'Segoe UI Emoji', 'Segoe UI', sans-serif";
    ctx.fillText("Apples recovered", 480, 260);
    ctx.font = "28px 'Segoe UI Emoji', 'Segoe UI', sans-serif";
    ctx.fillText(state.applesTaken + " of " + Config.appleCount, 480, 302);
    ctx.textAlign = "left";
  }
};
