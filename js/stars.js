(function () {
  "use strict";

  var canvas = document.getElementById("stars");
  if (!canvas || !canvas.getContext) return;

  var ctx = canvas.getContext("2d");
  var dpr = Math.min(window.devicePixelRatio || 1, 2);
  var stars = [];
  var w = 0;
  var h = 0;
  var mx = 0;
  var my = 0;
  var tx = 0;
  var ty = 0;
  var last = performance.now();

  function resize() {
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    canvas.style.width = w + "px";
    canvas.style.height = h + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    build();
  }

  function build() {
    var count = Math.round((w * h) / 9000);
    count = Math.max(60, Math.min(count, 260));
    stars = [];
    for (var i = 0; i < count; i++) {
      var depth = 0.25 + Math.random() * 0.75;
      stars.push({
        x: Math.random() * w,
        y: Math.random() * h,
        r: 0.4 + depth * 1.1,
        depth: depth,
        vy: 6 + depth * 22,
        vx: (Math.random() - 0.5) * 2,
        a: 0.25 + depth * 0.6,
        tw: Math.random() * Math.PI * 2
      });
    }
  }

  function frame(now) {
    var dt = Math.min((now - last) / 1000, 0.05);
    last = now;

    tx += (mx - tx) * 0.05;
    ty += (my - ty) * 0.05;

    ctx.clearRect(0, 0, w, h);

    for (var i = 0; i < stars.length; i++) {
      var s = stars[i];
      s.y += s.vy * dt;
      s.x += s.vx * dt;
      s.tw += dt * 1.4;

      if (s.y - s.r > h) {
        s.y = -s.r;
        s.x = Math.random() * w;
      }
      if (s.x - s.r > w) s.x = -s.r;
      else if (s.x + s.r < 0) s.x = w + s.r;

      var px = s.x + tx * s.depth * 18;
      var py = s.y + ty * s.depth * 18;
      var alpha = s.a * (0.75 + 0.25 * Math.sin(s.tw));

      ctx.beginPath();
      ctx.arc(px, py, s.r, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(255,255,255," + alpha.toFixed(3) + ")";
      ctx.fill();
    }

    requestAnimationFrame(frame);
  }

  window.addEventListener("resize", resize);
  window.addEventListener("mousemove", function (event) {
    mx = (event.clientX / w - 0.5) * 2;
    my = (event.clientY / h - 0.5) * 2;
  });
  document.addEventListener("mouseleave", function () {
    mx = 0;
    my = 0;
  });

  resize();
  requestAnimationFrame(frame);
})();
