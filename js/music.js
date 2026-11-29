(function () {
  "use strict";

  var audio = new Audio("assets/soundtrack.mp3");
  audio.loop = true;
  audio.preload = "auto";
  audio.volume = 0.6;
  audio.setAttribute("playsinline", "");

  var started = false;
  var events = ["pointerdown", "keydown", "touchstart"];

  function cleanup() {
    events.forEach(function (name) {
      document.removeEventListener(name, start);
    });
  }

  function start() {
    if (started) return;
    var attempt = audio.play();
    if (attempt && typeof attempt.then === "function") {
      attempt
        .then(function () {
          started = true;
          cleanup();
        })
        .catch(function () {
          /* autoplay blocked — next gesture retries */
        });
    } else {
      started = true;
      cleanup();
    }
  }

  events.forEach(function (name) {
    document.addEventListener(name, start, { passive: true });
  });

  start();
})();
