var Render = {};
Render.cache = null;
Render.lastX = -1;
Render.trail = [];
Render.trailIndex = 0;
Render.trailReady = false;
Render.followerLastX = -1;
Render.fallbackPoint = { x: 0, y: 0, facing: 1, onGround: true, vy: 0 };

Render.drawRect = function (ctx, x, y, width, height, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, width, height);
};

Render.createSurface = function (width, height) {
  var canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  var ctx = canvas.getContext("2d");
  ctx.imageSmoothingEnabled = false;
  return { canvas: canvas, context: ctx };
};

Render.mirrorCanvas = function (original, width, height) {
  var surface = Render.createSurface(width, height);
  surface.context.translate(width, 0);
  surface.context.scale(-1, 1);
  surface.context.drawImage(original, 0, 0);
  return surface.canvas;
};

Render.makeSprite = function (width, height, draw) {
  var surface = Render.createSurface(width, height);
  draw(surface.context);
  return {
    right: surface.canvas,
    left: Render.mirrorCanvas(surface.canvas, width, height)
  };
};

Render.buildEmmySprite = function (swing, pose) {
  return Render.makeSprite(20, 28, function (ctx) {
    var mouthIsScream = pose === "scream";
    var mouthIsCheer = pose === "cheer";
    Render.drawRect(ctx, 3, 0, 14, 12, "#f0c04a");
    Render.drawRect(ctx, 5, 3, 10, 8, "#f7dcc0");
    Render.drawRect(ctx, 5, 2, 10, 3, "#d2a022");
    Render.drawRect(ctx, 1, 4, 3, 3, "#f0c04a");
    Render.drawRect(ctx, 16, 4, 3, 3, "#f0c04a");
    Render.drawRect(ctx, 1, 8, 3, 3, "#d2a022");
    Render.drawRect(ctx, 16, 8, 3, 3, "#d2a022");
    Render.drawRect(ctx, 7, 6, 2, 2, "#2f6fd0");
    Render.drawRect(ctx, 11, 6, 2, 2, "#2f6fd0");
    if (mouthIsScream) {
      Render.drawRect(ctx, 8, 8, 5, 4, "#8a3a3a");
    } else if (mouthIsCheer) {
      Render.drawRect(ctx, 7, 9, 6, 2, "#8a3a3a");
    } else {
      Render.drawRect(ctx, 8, 9, 4, 1, "#e0b995");
    }
    Render.drawRect(ctx, 4, 12, 12, 9, "#e2615f");
    Render.drawRect(ctx, 4, 18, 12, 3, "#bc4442");
    if (pose === "jump") {
      Render.drawRect(ctx, 2, 10, 2, 6, "#f7dcc0");
      Render.drawRect(ctx, 16, 10, 2, 6, "#f7dcc0");
      Render.drawRect(ctx, 5, 21, 4, 3, "#f7dcc0");
      Render.drawRect(ctx, 11, 21, 4, 4, "#f7dcc0");
      Render.drawRect(ctx, 5, 24, 4, 2, "#6b4226");
      Render.drawRect(ctx, 11, 25, 4, 2, "#6b4226");
    } else {
      if (pose === "fall") {
        Render.drawRect(ctx, 0, 14, 4, 2, "#f7dcc0");
        Render.drawRect(ctx, 16, 14, 4, 2, "#f7dcc0");
      } else if (pose === "scream") {
        Render.drawRect(ctx, 2, 15, 2, 6, "#f7dcc0");
        Render.drawRect(ctx, 16, 15, 2, 6, "#f7dcc0");
      } else if (pose === "cheer") {
        Render.drawRect(ctx, 0, 0, 2, 14, "#f7dcc0");
        Render.drawRect(ctx, 16, 15, 2, 6, "#f7dcc0");
      } else {
        Render.drawRect(ctx, 2, 13 + swing, 2, 6, "#f7dcc0");
        Render.drawRect(ctx, 16, 13 - swing, 2, 6, "#f7dcc0");
      }
      Render.drawRect(ctx, 5, 21, 4, 4 + swing, "#f7dcc0");
      Render.drawRect(ctx, 11, 21, 4, 4 - swing, "#f7dcc0");
      Render.drawRect(ctx, 5, 25 + swing, 4, 2, "#6b4226");
      Render.drawRect(ctx, 11, 25 - swing, 4, 2, "#6b4226");
    }
  });
};

Render.buildJaviSprite = function (swing, pose) {
  return Render.makeSprite(24, 34, function (ctx) {
    var mouthIsCheer = pose === "cheer";
    Render.drawRect(ctx, 4, 0, 16, 8, "#3c2a20");
    Render.drawRect(ctx, 6, 3, 12, 9, "#f7dcc0");
    Render.drawRect(ctx, 6, 2, 12, 3, "#3c2a20");
    Render.drawRect(ctx, 4, 6, 2, 5, "#3c2a20");
    Render.drawRect(ctx, 18, 6, 2, 5, "#3c2a20");
    Render.drawRect(ctx, 8, 7, 2, 2, "#5a3a20");
    Render.drawRect(ctx, 14, 7, 2, 2, "#5a3a20");
    if (mouthIsCheer) {
      Render.drawRect(ctx, 9, 10, 6, 2, "#8a3a3a");
    } else {
      Render.drawRect(ctx, 10, 10, 4, 1, "#e0b995");
    }
    Render.drawRect(ctx, 9, 12, 6, 2, "#f7dcc0");
    Render.drawRect(ctx, 3, 14, 18, 10, "#3f7fd0");
    Render.drawRect(ctx, 3, 21, 18, 3, "#2d61a6");
    if (pose === "jump") {
      Render.drawRect(ctx, 1, 11, 2, 7, "#f7dcc0");
      Render.drawRect(ctx, 21, 11, 2, 7, "#f7dcc0");
    } else if (pose === "fall") {
      Render.drawRect(ctx, 0, 16, 4, 2, "#f7dcc0");
      Render.drawRect(ctx, 20, 16, 4, 2, "#f7dcc0");
    } else if (pose === "kick") {
      Render.drawRect(ctx, 1, 16, 2, 7, "#f7dcc0");
      Render.drawRect(ctx, 21, 13, 2, 7, "#f7dcc0");
    } else if (pose === "cheer") {
      Render.drawRect(ctx, 1, 15, 2, 7, "#f7dcc0");
      Render.drawRect(ctx, 20, 0, 3, 15, "#f7dcc0");
    } else {
      Render.drawRect(ctx, 1, 15 + swing, 2, 7, "#f7dcc0");
      Render.drawRect(ctx, 21, 15 - swing, 2, 7, "#f7dcc0");
    }
    Render.drawRect(ctx, 4, 24, 16, 5, "#30405a");
    if (pose === "kick") {
      Render.drawRect(ctx, 5, 29, 6, 2, "#f7dcc0");
      Render.drawRect(ctx, 13, 28, 9, 3, "#f7dcc0");
      Render.drawRect(ctx, 5, 31, 6, 2, "#6b4226");
      Render.drawRect(ctx, 20, 28, 4, 3, "#6b4226");
    } else {
      Render.drawRect(ctx, 5, 29, 6, 2 + swing, "#f7dcc0");
      Render.drawRect(ctx, 13, 29, 6, 2 - swing, "#f7dcc0");
      Render.drawRect(ctx, 5, 31 + swing, 6, 2, "#6b4226");
      Render.drawRect(ctx, 13, 31 - swing, 6, 2, "#6b4226");
    }
  });
};

Render.buildLizardSprite = function (lift) {
  return Render.makeSprite(27, 36, function (ctx) {
    var leftFootHeight = lift === 2 ? 6 : 8;
    var rightFootHeight = lift === -2 ? 6 : 8;
    Render.drawRect(ctx, 0, 13, 6, 5, "#3d7a33");
    Render.drawRect(ctx, 6, 0, 15, 12, "#59a64a");
    Render.drawRect(ctx, 18, 6, 9, 5, "#59a64a");
    Render.drawRect(ctx, 21, 11, 2, 2, "#ffffff");
    Render.drawRect(ctx, 24, 11, 2, 2, "#ffffff");
    Render.drawRect(ctx, 10, 3, 5, 5, "#ffffff");
    Render.drawRect(ctx, 11, 4, 2, 2, "#1d1d1d");
    Render.drawRect(ctx, 4, 12, 18, 16, "#59a64a");
    Render.drawRect(ctx, 8, 15, 11, 12, "#d7e8a8");
    Render.drawRect(ctx, 6, 11, 3, 3, "#3d7a33");
    Render.drawRect(ctx, 10, 10, 3, 3, "#3d7a33");
    Render.drawRect(ctx, 14, 10, 3, 3, "#3d7a33");
    Render.drawRect(ctx, 6, 28, 6, leftFootHeight, "#3d7a33");
    Render.drawRect(ctx, 15, 28, 6, rightFootHeight, "#3d7a33");
  });
};

Render.drawEllipse = function (ctx, x, y, width, height, rotation, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.scale(width / 2, height / 2);
  ctx.beginPath();
  ctx.arc(0, 0, 1, 0, 2 * Math.PI);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.restore();
};

Render.drawHill = function (ctx, x, y) {
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x - 90, 476);
  ctx.lineTo(x + 90, 476);
  ctx.closePath();
  ctx.fillStyle = "#5f9c7f";
  ctx.fill();
};

Render.buildBackdrop = function (kind, factor) {
  var surface = Render.createSurface(960, 476);
  var ctx = surface.context;
  var i;
  var k;
  var x;
  var y;
  var copy;
  if (kind === "sky") {
    Render.drawRect(ctx, 0, 0, 960, 476, "#9ad1e5");
    Render.drawRect(ctx, 0, 0, 960, 140, "#b8e0ea");
  } else if (kind === "hills") {
    Render.drawRect(ctx, 0, 430, 960, 46, "#5f9c7f");
    for (i = 0; i < 8; i += 1) {
      x = i * 120 + 60;
      y = 300 + (i % 3) * 18;
      for (copy = -1; copy <= 0; copy += 1) {
        Render.drawHill(ctx, x + copy * 960, y);
      }
    }
  } else if (kind === "canopy") {
    for (i = 0; i < 8; i += 1) {
      x = i * 120 + 30;
      for (copy = -1; copy <= 0; copy += 1) {
        y = x + copy * 960;
        Render.drawRect(ctx, y + 26, 340, 10, 136, "#3a5a40");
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
          Render.drawEllipse(ctx, x + copy * 960 + 40, 452, 30, 9, (k - 2) * 0.5, "#1b4332");
        }
      }
    }
  }
  return { canvas: surface.canvas, factor: factor };
};

Render.buildBeach = function () {
  var surface = Render.createSurface(960, 540);
  var ctx = surface.context;
  var i;
  var k;
  var x;
  var y;
  Render.drawRect(ctx, 0, 0, 960, 300, "#a8dcef");
  Render.drawRect(ctx, 0, 0, 960, 110, "#c8ecf7");
  ctx.beginPath();
  ctx.arc(800, 86, 46, 0, 2 * Math.PI);
  ctx.fillStyle = "#ffe066";
  ctx.fill();
  Render.drawRect(ctx, 0, 300, 960, 30, "#48cae4");
  Render.drawRect(ctx, 0, 330, 960, 26, "#0096c7");
  Render.drawRect(ctx, 0, 356, 960, 22, "#90e0ef");
  Render.drawRect(ctx, 0, 378, 960, 30, "#e0c89a");
  Render.drawRect(ctx, 0, 408, 960, 132, "#f2e2bd");

  for (i = 0; i < 3; i += 1) {
    if (i === 0) {
      x = 150; y = 80;
      ctx.beginPath(); ctx.arc(x, y, 22, 0, 2 * Math.PI); ctx.fillStyle = "#ffffff"; ctx.fill();
      x = 182; y = 78;
      ctx.beginPath(); ctx.arc(x, y, 28, 0, 2 * Math.PI); ctx.fillStyle = "#ffffff"; ctx.fill();
      x = 212; y = 84;
      ctx.beginPath(); ctx.arc(x, y, 18, 0, 2 * Math.PI); ctx.fillStyle = "#ffffff"; ctx.fill();
    } else if (i === 1) {
      x = 420; y = 56;
      ctx.beginPath(); ctx.arc(x, y, 18, 0, 2 * Math.PI); ctx.fillStyle = "#ffffff"; ctx.fill();
      x = 446; y = 54;
      ctx.beginPath(); ctx.arc(x, y, 24, 0, 2 * Math.PI); ctx.fillStyle = "#ffffff"; ctx.fill();
      x = 472; y = 60;
      ctx.beginPath(); ctx.arc(x, y, 15, 0, 2 * Math.PI); ctx.fillStyle = "#ffffff"; ctx.fill();
    } else {
      x = 620; y = 110;
      ctx.beginPath(); ctx.arc(x, y, 16, 0, 2 * Math.PI); ctx.fillStyle = "#ffffff"; ctx.fill();
      x = 643; y = 108;
      ctx.beginPath(); ctx.arc(x, y, 21, 0, 2 * Math.PI); ctx.fillStyle = "#ffffff"; ctx.fill();
      x = 666; y = 113;
      ctx.beginPath(); ctx.arc(x, y, 13, 0, 2 * Math.PI); ctx.fillStyle = "#ffffff"; ctx.fill();
    }
  }
  for (i = 0; i < 16; i += 1) {
    Render.drawRect(ctx, i * 60 + (i % 2) * 18, 372, 24, 4, "#ffffff");
  }
  for (i = 0; i < 40; i += 1) {
    Render.drawRect(ctx, (i * 53) % 940, 414 + (i * 37) % 120, 3, 3, i % 2 ? "#e6d2a8" : "#fbf0d6");
  }
  Render.drawRect(ctx, 60, 250, 14, 170, "#8a5a34");
  for (i = 0; i < 3; i += 1) {
    Render.drawRect(ctx, 60, 290 + i * 40, 14, 4, "#6b4226");
  }
  for (k = 0; k < 5; k += 1) {
    Render.drawEllipse(ctx, 67, 248, 54, 16, (k - 2) * 0.6, "#2d6a4f");
  }
  ctx.beginPath(); ctx.arc(56, 262, 7, 0, 2 * Math.PI); ctx.fillStyle = "#5a3a24"; ctx.fill();
  ctx.beginPath(); ctx.arc(70, 266, 7, 0, 2 * Math.PI); ctx.fillStyle = "#5a3a24"; ctx.fill();

  Render.drawRect(ctx, 880, 230, 14, 190, "#8a5a34");
  for (i = 0; i < 3; i += 1) {
    Render.drawRect(ctx, 880, 270 + i * 40, 14, 4, "#6b4226");
  }
  for (k = 0; k < 5; k += 1) {
    Render.drawEllipse(ctx, 887, 228, 54, 16, (k - 2) * 0.6, "#2d6a4f");
  }
  return surface.canvas;
};

Render.restartButton = { x: 740, y: 470, width: 180, height: 46 };
Render.restartHover = false;

Render.restartHit = function (px, py) {
  var b = Render.restartButton;
  return px >= b.x && px < b.x + b.width && py >= b.y && py < b.y + b.height;
};

Render.drawRestartButton = function (ctx) {
  var b = Render.restartButton;
  Render.drawRect(ctx, b.x, b.y, b.width, b.height, "#1d1d1d");
  Render.drawRect(ctx, b.x + 4, b.y + 4, b.width - 8, b.height - 8, Render.restartHover ? "#ffe066" : "#ffffff");
  ctx.fillStyle = "#1d1d1d";
  ctx.font = "bold 24px 'Segoe UI', sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("Start again", b.x + b.width / 2, b.y + 31);
  ctx.textAlign = "left";
};

Render.drawWinScreen = function (ctx, state) {
  ctx.drawImage(Render.cache.beach, 0, 0);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(Render.cache.javi.cheering.right, 342, 300, 120, 170);
  ctx.drawImage(Render.cache.emmy.cheering.right, 518, 330, 100, 140);
  ctx.font = "70px 'Segoe UI Emoji', 'Segoe UI', sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("\uD83C\uDF4E", 486, 356);
  ctx.textAlign = "left";

  Render.drawRect(ctx, 250, 120, 460, 96, "#1d1d1d");
  ctx.beginPath();
  ctx.moveTo(516, 212);
  ctx.lineTo(566, 212);
  ctx.lineTo(532, 268);
  ctx.closePath();
  ctx.fillStyle = "#1d1d1d";
  ctx.fill();
  Render.drawRect(ctx, 254, 124, 452, 88, "#ffffff");
  ctx.beginPath();
  ctx.moveTo(522, 208);
  ctx.lineTo(558, 208);
  ctx.lineTo(532, 258);
  ctx.closePath();
  ctx.fillStyle = "#ffffff";
  ctx.fill();
  ctx.fillStyle = "#1d1d1d";
  ctx.textAlign = "center";
  ctx.font = "bold 40px 'Segoe UI', sans-serif";
  ctx.fillText("It's snack time!", 480, 184);
  ctx.fillStyle = "#4a3418";
  ctx.font = "bold 32px 'Segoe UI', sans-serif";
  ctx.fillText("You took back " + state.applesTaken + " of " + Config.appleCount + " apples", 480, 512);
  ctx.textAlign = "left";
  Render.drawRestartButton(ctx);
};

Render.buildCache = function () {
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
    cache.emmy.walk[i] = Render.buildEmmySprite(swings[i], "walk");
    cache.javi.walk[i] = Render.buildJaviSprite(swings[i], "walk");
    cache.lizard.walk[i] = Render.buildLizardSprite(lifts[i]);
  }
  cache.emmy.standing = cache.emmy.walk[0];
  cache.emmy.jump = Render.buildEmmySprite(0, "jump");
  cache.emmy.fall = Render.buildEmmySprite(0, "fall");
  cache.emmy.scream = Render.buildEmmySprite(0, "scream");
  cache.emmy.cheering = Render.buildEmmySprite(0, "cheer");
  cache.javi.standing = cache.javi.walk[0];
  cache.javi.jump = Render.buildJaviSprite(0, "jump");
  cache.javi.fall = Render.buildJaviSprite(0, "fall");
  cache.javi.kick = Render.buildJaviSprite(0, "kick");
  cache.javi.cheering = Render.buildJaviSprite(0, "cheer");

  surface = Render.createSurface(32, 32);
  Render.drawRect(surface.context, 0, 0, 32, 32, "#6b4423");
  for (i = 0; i < 14; i += 1) {
    Render.drawRect(surface.context, (i * 37) % 30, (i * 53) % 29, 2, 2, i % 2 ? "#78492a" : "#9a6b42");
  }
  cache.plainTile = surface.canvas;

  surface = Render.createSurface(32, 36);
  surface.context.drawImage(cache.plainTile, 0, 4);
  Render.drawRect(surface.context, 0, 4, 32, 5, "#4caf50");
  Render.drawRect(surface.context, 0, 8, 32, 2, "#3f9142");
  for (i = 0; i < 6; i += 1) {
    Render.drawRect(surface.context, 2 + i * 5, 4 - (i % 3 === 0 ? 3 : 2), 2, i % 3 === 0 ? 3 : 2, "#5fbf5f");
  }
  cache.cappedTile = surface.canvas;

  cache.backgrounds.push(Render.buildBackdrop("sky", 0));
  cache.backgrounds.push(Render.buildBackdrop("hills", 0.15));
  cache.backgrounds.push(Render.buildBackdrop("canopy", 0.35));
  cache.backgrounds.push(Render.buildBackdrop("fronds", 0.6));
  cache.beach = Render.buildBeach();
  for (i = 0; i < 30; i += 1) {
    Render.trail[i] = { x: 0, y: 0, facing: 1, onGround: true, vy: 0 };
  }
  return cache;
};

Render.selectKidSprite = function (kid, state, walking, frame) {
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
};

Render.drawScreamBurst = function (ctx, kid, state, cameraX) {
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
};

Render.updateTrail = function (kid) {
  var x = kid.x + kid.width / 2;
  var y = kid.y + kid.height;
  var newestIndex;
  var newest;
  var record;
  var current;
  var previous;
  var distance = 0;
  var point = null;
  var i;
  if (!Render.trailReady) {
    newestIndex = 0;
  } else {
    newestIndex = (Render.trailIndex + 29) % 30;
    newest = Render.trail[newestIndex];
  }
  if (!Render.trailReady || Math.abs(x - newest.x) + Math.abs(y - newest.y) > 64) {
    for (i = 0; i < 30; i += 1) {
      record = Render.trail[i];
      record.x = x;
      record.y = y;
      record.facing = kid.facing;
      record.onGround = kid.onGround;
      record.vy = kid.vy;
    }
    Render.trailIndex = 0;
    Render.trailReady = true;
    newestIndex = 29;
  } else {
    record = Render.trail[Render.trailIndex];
    record.x = x;
    record.y = y;
    record.facing = kid.facing;
    record.onGround = kid.onGround;
    record.vy = kid.vy;
    Render.trailIndex = (Render.trailIndex + 1) % 30;
    newestIndex = (Render.trailIndex + 29) % 30;
  }
  current = Render.trail[newestIndex];
  for (i = 1; i < 30; i += 1) {
    previous = Render.trail[(newestIndex - i + 30) % 30];
    distance += Math.abs(current.x - previous.x) + Math.abs(current.y - previous.y);
    if (distance >= 26) {
      point = previous;
      break;
    }
    current = previous;
  }
  if (point === null) {
    point = Render.fallbackPoint;
    point.x = x - 26 * kid.facing;
    point.y = y;
    point.facing = kid.facing;
    point.onGround = true;
    point.vy = 0;
  }
  return point;
};

Render.draw = function (ctx, state) {
  var kid = state.kids[state.active];
  var other = state.kids[state.active === "emmy" ? "javi" : "emmy"];
  var followerPoint;
  var followerWalking;
  var followerFrame;
  var followerSprites;
  var followerSprite;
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
    Render.cache = Render.buildCache();
  }
  if (state.won) {
    Render.drawWinScreen(ctx, state);
    return;
  }
  cameraX = Math.floor(Math.max(0, Math.min(6720, kid.x + kid.width / 2 - 480)));
  first = Math.max(0, Level.colAt(cameraX) - 1);
  last = Math.min(239, Level.colAt(cameraX + 960) + 1);
  followerPoint = Render.updateTrail(kid);
  followerWalking = followerPoint.x !== Render.followerLastX;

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
        Render.drawRect(ctx, x, y, 4, 32, "#f1faee");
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
  if (other.alive) {
    if (!followerPoint.onGround && followerPoint.vy < 0) {
      followerSprite = (state.active === "emmy" ? Render.cache.javi : Render.cache.emmy).jump;
    } else if (!followerPoint.onGround) {
      followerSprite = (state.active === "emmy" ? Render.cache.javi : Render.cache.emmy).fall;
    } else {
      followerSprites = state.active === "emmy" ? Render.cache.javi : Render.cache.emmy;
      if (followerWalking) {
        followerFrame = Math.floor(Math.abs(followerPoint.x) / 8) % 4;
        followerSprite = followerSprites.walk[followerFrame];
      } else {
        followerSprite = followerSprites.standing;
      }
    }
    x = followerPoint.x - other.width / 2 - cameraX;
    y = followerPoint.y - other.height - 100;
    ctx.drawImage(followerPoint.facing === -1 ? followerSprite.left : followerSprite.right, x, y, other.width, other.height);
  }
  Render.followerLastX = followerPoint.x;

  frame = Math.floor(Math.abs(kid.x) / 8) % 4;
  walking = kid.x !== Render.lastX;
  sprite = Render.selectKidSprite(kid, state, walking, frame);
  x = kid.x - cameraX;
  y = kid.y - 100;
  ctx.drawImage(kid.facing === -1 ? sprite.left : sprite.right, x, y, kid.width, kid.height);
  Render.drawScreamBurst(ctx, kid, state, cameraX);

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
  Render.lastX = kid.x;
};
