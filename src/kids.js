var Kids = {};

Kids.jump = function (kid) {
  if (!kid.onGround) {
    return false;
  }
  kid.vy = -kid.jumpSpeed;
  return true;
};

Kids.walk = function (kid, direction, elapsedMs) {
  if (direction !== 0) {
    kid.facing = direction;
  }
  return kid.runSpeed * elapsedMs / 1000 * direction;
};
