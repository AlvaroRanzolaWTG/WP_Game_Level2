var Render = {};
Render.cache = null;
Render.lastX = -1;

function drawRect(ctx, x, y, width, height, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, width, height);
}

function createSurface(width, height) {
  var canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  var ctx = canvas.getContext("2d");
  ctx.imageSmoothingEnabled = false;
  return { canvas: canvas, context: ctx };
}

function mirrorCanvas(original, width, height) {
  var surface = createSurface(width, height);
  surface.context.translate(width, 0);
  surface.context.scale(-1, 1);
  surface.context.drawImage(original, 0, 0);
  return surface.canvas;
}

function makeSprite(width, height, draw) {
  var surface = createSurface(width, height);
  draw(surface.context);
  return {
    right: surface.canvas,
    left: mirrorCanvas(surface.canvas, width, height)
  };
}

function buildEmmySprite(swing, pose) {
  return makeSprite(20, 28, function (ctx) {
    var mouthIsScream = pose === "scream";
    drawRect(ctx, 3, 0, 14, 12, "#f0c04a");
    drawRect(ctx, 5, 3, 10, 8, "#f7dcc0");
    drawRect(ctx, 5, 2, 10, 3, "#d2a022");
    drawRect(ctx, 1, 4, 3, 3, "#f0c04a");
    drawRect(ctx, 16, 4, 3, 3, "#f0c04a");
    drawRect(ctx, 1, 8, 3, 3, "#d2a022");
    drawRect(ctx, 16, 8, 3, 3, "#d2a022");
    drawRect(ctx, 7, 6, 2, 2, "#2f6fd0");
    drawRect(ctx, 11, 6, 2, 2, "#2f6fd0");
    if (mouthIsScream) {
      drawRect(ctx, 8, 8, 5, 4, "#8a3a3a");
    } else {
      drawRect(ctx, 8, 9, 4, 1, "#e0b995");
    }
    drawRect(ctx, 4, 12, 12, 9, "#e2615f");
    drawRect(ctx, 4, 18, 12, 3, "#bc4442");
    if (pose === "jump") {
      drawRect(ctx, 2, 10, 2, 6, "#f7dcc0");
      drawRect(ctx, 16, 10, 2, 6, "#f7dcc0");
      drawRect(ctx, 5, 21, 4, 3, "#f7dcc0");
      drawRect(ctx, 11, 21, 4, 4, "#f7dcc0");
      drawRect(ctx, 5, 24, 4, 2, "#6b4226");
      drawRect(ctx, 11, 25, 4, 2, "#6b4226");
    } else {
      if (pose === "fall") {
        drawRect(ctx, 0, 14, 4, 2, "#f7dcc0");
        drawRect(ctx, 16, 14, 4, 2, "#f7dcc0");
      } else if (pose === "scream") {
        drawRect(ctx, 2, 15, 2, 6, "#f7dcc0");
        drawRect(ctx, 16, 15, 2, 6, "#f7dcc0");
      } else {
        drawRect(ctx, 2, 13 + swing, 2, 6, "#f7dcc0");
        drawRect(ctx, 16, 13 - swing, 2, 6, "#f7dcc0");
      }
      drawRect(ctx, 5, 21, 4, 4 + swing, "#f7dcc0");
      drawRect(ctx, 11, 21, 4, 4 - swing, "#f7dcc0");
      drawRect(ctx, 5, 25 + swing, 4, 2, "#6b4226");
      drawRect(ctx, 11, 25 - swing, 4, 2, "#6b4226");
    }
  });
}

function buildJaviSprite(swing, pose) {
  return makeSprite(24, 34, function (ctx) {
    drawRect(ctx, 4, 0, 16, 8, "#3c2a20");
    drawRect(ctx, 6, 3, 12, 9, "#f7dcc0");
    drawRect(ctx, 6, 2, 12, 3, "#3c2a20");
    drawRect(ctx, 4, 6, 2, 5, "#3c2a20");
    drawRect(ctx, 18, 6, 2, 5, "#3c2a20");
    drawRect(ctx, 8, 7, 2, 2, "#5a3a20");
    drawRect(ctx, 14, 7, 2, 2, "#5a3a20");
    drawRect(ctx, 10, 10, 4, 1, "#e0b995");
    drawRect(ctx, 9, 12, 6, 2, "#f7dcc0");
    drawRect(ctx, 3, 14, 18, 10, "#3f7fd0");
    drawRect(ctx, 3, 21, 18, 3, "#2d61a6");
    if (pose === "jump") {
      drawRect(ctx, 1, 11, 2, 7, "#f7dcc0");
      drawRect(ctx, 21, 11, 2, 7, "#f7dcc0");
    } else if (pose === "fall") {
      drawRect(ctx, 0, 16, 4, 2, "#f7dcc0");
      drawRect(ctx, 20, 16, 4, 2, "#f7dcc0");
    } else if (pose === "kick") {
      drawRect(ctx, 1, 16, 2, 7, "#f7dcc0");
      drawRect(ctx, 21, 13, 2, 7, "#f7dcc0");
    } else {
      drawRect(ctx, 1, 15 + swing, 2, 7, "#f7dcc0");
      drawRect(ctx, 21, 15 - swing, 2, 7, "#f7dcc0");
    }
    drawRect(ctx, 4, 24, 16, 5, "#30405a");
    if (pose === "kick") {
      drawRect(ctx, 5, 29, 6, 2, "#f7dcc0");
      drawRect(ctx, 13, 28, 9, 3, "#f7dcc0");
      drawRect(ctx, 5, 31, 6, 2, "#6b4226");
      drawRect(ctx, 20, 28, 4, 3, "#6b4226");
    } else {
      drawRect(ctx, 5, 29, 6, 2 + swing, "#f7dcc0");
      drawRect(ctx, 13, 29, 6, 2 - swing, "#f7dcc0");
      drawRect(ctx, 5, 31 + swing, 6, 2, "#6b4226");
      drawRect(ctx, 13, 31 - swing, 6, 2, "#6b4226");
    }
  });
}

function buildLizardSprite(lift) {
  return makeSprite(24, 32, function (ctx) {
    var leftFootHeight = lift === 2 ? 5 : 7;
    var rightFootHeight = lift === -2 ? 5 : 7;
    drawRect(ctx, 0, 12, 5, 4, "#3d7a33");
    drawRect(ctx, 5, 0, 14, 11, "#59a64a");
    drawRect(ctx, 16, 5, 8, 5, "#59a64a");
    drawRect(ctx, 19, 10, 2, 2, "#ffffff");
    drawRect(ctx, 22, 10, 2, 2, "#ffffff");
    drawRect(ctx, 9, 3, 4, 4, "#ffffff");
    drawRect(ctx, 10, 4, 2, 2, "#1d1d1d");
    drawRect(ctx, 4, 11, 16, 14, "#59a64a");
    drawRect(ctx, 7, 13, 10, 11, "#d7e8a8");
    drawRect(ctx, 5, 10, 3, 3, "#3d7a33");
    drawRect(ctx, 9, 9, 3, 3, "#3d7a33");
    drawRect(ctx, 13, 9, 3, 3, "#3d7a33");
    drawRect(ctx, 5, 25, 5, leftFootHeight, "#3d7a33");
    drawRect(ctx, 13, 25, 5, rightFootHeight, "#3d7a33");
  });
}

function drawEllipse(ctx, x, y, width, height, rotation, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.scale(width / 2, height / 2);
  ctx.beginPath();
  ctx.arc(0, 0, 1, 0, 2 * Math.PI);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.restore();
}

function drawHill(ctx, x, y) {
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x - 90, 476);
  ctx.lineTo(x + 90, 476);
  ctx.closePath();
  ctx.fillStyle = "#5f9c7f";
  ctx.fill();
}

function buildBackdrop(kind, factor) {
  var surface = createSurface(960, 476);
  var ctx = surface.context;
  var i;
  var k;
  var x;
  var y;
  var copy;
  if (kind === "sky") {
    drawRect(ctx, 0, 0, 960, 476, "#9ad1e5");
    drawRect(ctx, 0, 0, 960, 140, "#b8e0ea");
  } else if (kind === "hills") {
    drawRect(ctx, 0, 430, 960, 46, "#5f9c7f");
    for (i = 0; i < 8; i += 1) {
      x = i * 120 + 60;
      y = 300 + (i % 3) * 18;
      for (copy = -1; copy <= 0; copy += 1) {
        drawHill(ctx, x + copy * 960, y);
      }
    }
  } else if (kind === "canopy") {
    for (i = 0; i < 8; i += 1) {
      x = i * 120 + 30;
      for (copy = -1; copy <= 0; copy += 1) {
        y = x + copy * 960;
        drawRect(ctx, y + 26, 340, 10, 136, "#3a5a40");
        ctx.beginPath();
        ctx.arc(y + 31, 336, 34, 0, 2 * Math.PI);
        ctx.fillStyle = "#40916c";
        ctx.fill();
        ctx.beginPath();
        ctx.arc(y + 31, 338, 22, 0, 2 * Math.PI);
        ctx.fillStyle = "#357050";
        ctx.fill();
      }
    }
  } else if (kind === "fronds") {
    for (i = 0; i < 6; i += 1) {
      x = i * 160 + 40;
      for (copy = -1; copy <= 0; copy += 1) {
        for (k = 0; k < 5; k += 1) {
          drawEllipse(ctx, x + copy * 960 + 40, 452, 30, 9, (k - 2) * 0.5, "#1b4332");
        }
      }
    }
  }
  return { canvas: surface.canvas, factor: factor };
}

function buildCache() {
  var cache = {
    emmy: { walk: [] },
    javi: { walk: [] },
    lizard: { walk: [] },
    backgrounds: []
  };
  var swings = [0, 1, 0, -1];
  var lifts = [0, 2, 0, -2];
  var surface;
  var i;

  for (i = 0; i < 4; i += 1) {
    cache.emmy.walk[i] = buildEmmySprite(swings[i], "walk");
    cache.javi.walk[i] = buildJaviSprite(swings[i], "walk");
    cache.lizard.walk[i] = buildLizardSprite(lifts[i]);
  }
  cache.emmy.standing = cache.emmy.walk[0];
  cache.emmy.jump = buildEmmySprite(0, "jump");
  cache.emmy.fall = buildEmmySprite(0, "fall");
  cache.emmy.scream = buildEmmySprite(0, "scream");
  cache.javi.standing = cache.javi.walk[0];
  cache.javi.jump = buildJaviSprite(0, "jump");
  cache.javi.fall = buildJaviSprite(0, "fall");
  cache.javi.kick = buildJaviSprite(0, "kick");

  surface = createSurface(32, 32);
  drawRect(surface.context, 0, 0, 32, 32, "#6b4423");
  for (i = 0; i < 14; i += 1) {
    drawRect(surface.context, (i * 37) % 30, (i * 53) % 29, 2, 2, i % 2 ? "#78492a" : "#9a6b42");
  }
  cache.plainTile = surface.canvas;

  surface = createSurface(32, 36);
  surface.context.drawImage(cache.plainTile, 0, 4);
  drawRect(surface.context, 0, 4, 32, 5, "#4caf50");
  drawRect(surface.context, 0, 8, 32, 2, "#3f9142");
  for (i = 0; i < 6; i += 1) {
    drawRect(surface.context, 2 + i * 5, 4 - (i % 3 === 0 ? 3 : 2), 2, i % 3 === 0 ? 3 : 2, "#5fbf5f");
  }
  cache.cappedTile = surface.canvas;

  cache.backgrounds.push(buildBackdrop("sky", 0));
  cache.backgrounds.push(buildBackdrop("hills", 0.15));
  cache.backgrounds.push(buildBackdrop("canopy", 0.35));
  cache.backgrounds.push(buildBackdrop("fronds", 0.6));
  return cache;
}

function selectKidSprite(kid, state, walking, frame) {
  var age = Config.screamCooldownMs - state.screamCooldownMs;
  var sprites = state.active === "emmy" ? Render.cache.emmy : Render.cache.javi;
  if (!kid.onGround && kid.vy < 0) {
    return sprites.jump;
  }
  if (!kid.onGround) {
    return sprites.fall;
  }
  if (state.active === "emmy" && age < 450) {
    return sprites.scream;
  }
  if (state.active === "javi" && state.ball !== null && state.ball.travelled < 120) {
    return sprites.kick;
  }
  if (walking) {
    return sprites.walk[frame];
  }
  return sprites.standing;
}

function drawScreamBurst(ctx, kid, state, cameraX) {
  var age = Config.screamCooldownMs - state.screamCooldownMs;
  var centerX;
  var centerY;
  var ring;
  var ringAge;
  var t;
  var radius;
  var color;
  var k;
  var angle;
  if (state.active !== "emmy" || age < 0 || age >= 450) {
    return;
  }
  centerX = kid.x + kid.width / 2 - cameraX;
  centerY = kid.y + 9 - 100;
  for (ring = 0; ring < 3; ring += 1) {
    ringAge = age - ring * 60;
    if (ringAge > 0 && ringAge < 420) {
      t = ringAge / 420;
      radius = 8 + (Config.screamRadius - 8) * t;
      color = ring === 0 ? "#ffffff" : (ring === 1 ? "#ffd166" : "#f77f00");
      ctx.globalAlpha = 1 - t;
      ctx.strokeStyle = color;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI);
      ctx.stroke();
      if (ring === 0) {
        ctx.lineWidth = 2;
        for (k = 0; k < 12; k += 1) {
          angle = k * Math.PI / 6 + t * 0.6;
          ctx.beginPath();
          ctx.moveTo(centerX + Math.cos(angle) * radius * 0.55, centerY + Math.sin(angle) * radius * 0.55);
          ctx.lineTo(centerX + Math.cos(angle) * (radius * 0.55 + 10), centerY + Math.sin(angle) * (radius * 0.55 + 10));
          ctx.stroke();
        }
      }
    }
  }
  ctx.globalAlpha = 1;
}

Render.draw = function (ctx, state) {
  var kid = state.kids[state.active];
  var cameraX;
  var first;
  var last;
  var row;
  var col;
  var x;
  var y;
  var cell;
  var apple;
  var enemy;
  var angle;
  var offset;
  var frame;
  var walking;
  var sprite;
  var i;
  var j;
  ctx.imageSmoothingEnabled = false;
  if (Render.cache === null) {
    Render.cache = buildCache();
  }
  cameraX = Math.floor(Math.max(0, Math.min(6720, kid.x + kid.width / 2 - 480)));
  first = Math.max(0, Level.colAt(cameraX) - 1);
  last = Math.min(239, Level.colAt(cameraX + 960) + 1);

  ctx.fillStyle = "#1b4332";
  ctx.fillRect(0, 0, 960, 540);
  for (i = 0; i < Render.cache.backgrounds.length; i += 1) {
    offset = Math.floor(cameraX * Render.cache.backgrounds[i].factor) % 960;
    ctx.drawImage(Render.cache.backgrounds[i].canvas, -offset, 0);
    ctx.drawImage(Render.cache.backgrounds[i].canvas, -offset + 960, 0);
  }
  for (row = 0; row < state.grid.length; row += 1) {
    for (col = first; col <= last; col += 1) {
      if (state.grid[row].charAt(col) === "#") {
        x = col * Config.tileSize - cameraX;
        y = row * Config.tileSize - 100;
        if (Level.tileAt(state.grid, col, row - 1) !== "#") {
          ctx.drawImage(Render.cache.cappedTile, x, y - 4);
        } else {
          ctx.drawImage(Render.cache.plainTile, x, y);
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
        drawRect(ctx, x, y, 4, 32, "#f1faee");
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
    frame = Math.floor(Math.abs(enemy.x) / 8) % 4;
    sprite = Render.cache.lizard.walk[frame];
    ctx.drawImage(enemy.vx < 0 ? sprite.left : sprite.right, x, y, enemy.width, enemy.height);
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
  frame = Math.floor(Math.abs(kid.x) / 8) % 4;
  walking = kid.x !== Render.lastX;
  sprite = selectKidSprite(kid, state, walking, frame);
  x = kid.x - cameraX;
  y = kid.y - 100;
  ctx.drawImage(kid.facing === -1 ? sprite.left : sprite.right, x, y, kid.width, kid.height);
  drawScreamBurst(ctx, kid, state, cameraX);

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
  Render.lastX = kid.x;
};
