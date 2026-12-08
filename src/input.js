var Input = {};

Input.attach = function (target) {
  var held = {};
  var pending = { jump: false, swap: false, act: false };
  function action(key) {
    if (key === " " || key === "arrowup") { return "jump"; }
    if (key === "shift") { return "swap"; }
    if (key === "f") { return "act"; }
    return "";
  }
  target.addEventListener("keydown", function (event) {
    var key = event.key.toLowerCase();
    var heldKey = key === "shift" ? key + event.location : key;
    var name = action(key);
    if (key === "arrowleft" || key === "arrowright" || key === "arrowup" || key === " ") {
      event.preventDefault();
    }
    if (!held[heldKey] && name) {
      pending[name] = true;
    }
    held[heldKey] = true;
  });
  target.addEventListener("keyup", function (event) {
    var key = event.key.toLowerCase();
    var heldKey = key === "shift" ? key + event.location : key;
    if (key === "arrowleft" || key === "arrowright" || key === "arrowup" || key === " ") {
      event.preventDefault();
    }
    held[heldKey] = false;
  });
  Input.read = function () {
    var result = {
      left: !!(held.arrowleft || held.a),
      right: !!(held.arrowright || held.d),
      jump: pending.jump,
      swap: pending.swap,
      act: pending.act
    };
    pending.jump = false;
    pending.swap = false;
    pending.act = false;
    return result;
  };
};
