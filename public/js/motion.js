(function () {
  "use strict";
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = window.matchMedia("(pointer: fine)").matches;
  var root = document.documentElement;

  if (!reduce && fine) {
    var x = window.innerWidth * 0.7, y = window.innerHeight * 0.22, cx = x, cy = y;
    window.addEventListener("pointermove", function (e) {
      x = e.clientX;
      y = e.clientY;
    }, { passive: true });
    (function loop() {
      cx += (x - cx) * 0.1;
      cy += (y - cy) * 0.1;
      root.style.setProperty("--mx", cx + "px");
      root.style.setProperty("--my", cy + "px");
      requestAnimationFrame(loop);
    })();
  }

  var reveals = document.querySelectorAll(".reveal");
  function show(el) {
    el.classList.add("in");
    el.classList.remove("is-pending");
  }
  if (reduce || !("IntersectionObserver" in window)) {
    for (var i = 0; i < reveals.length; i++) show(reveals[i]);
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          show(en.target);
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.08, rootMargin: "0px 0px -8% 0px" });
    for (var j = 0; j < reveals.length; j++) {
      var el = reveals[j];
      var r = el.getBoundingClientRect();
      if (r.top < window.innerHeight * 0.92) {
        show(el);
      } else {
        el.classList.add("is-pending");
        io.observe(el);
      }
    }
  }

  var canvas = document.getElementById("bg-net");
  if (!canvas || !canvas.getContext) return;
  var ctx = canvas.getContext("2d");
  var nodes = [];
  var dpr = Math.max(1, Math.min(2, window.devicePixelRatio || 1));
  var gold = { r: 216, g: 168, b: 88 };

  function resize() {
    var w = window.innerWidth, h = window.innerHeight;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    canvas.style.width = w + "px";
    canvas.style.height = h + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    seed(w, h);
  }

  function seed(w, h) {
    var count = Math.round(Math.min(46, Math.max(18, (w * h) / 28000)));
    nodes = [];
    for (var i = 0; i < count; i++) {
      nodes.push({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.18,
        vy: (Math.random() - 0.5) * 0.18,
        r: Math.random() < 0.15 ? 2.1 : 1.15
      });
    }
  }

  function frame() {
    var w = window.innerWidth, h = window.innerHeight;
    ctx.clearRect(0, 0, w, h);
    var i, j, a, b, dx, dy, d, max = 180;
    for (i = 0; i < nodes.length; i++) {
      a = nodes[i];
      if (!reduce) {
        a.x += a.vx;
        a.y += a.vy;
        if (a.x < 0 || a.x > w) a.vx *= -1;
        if (a.y < 0 || a.y > h) a.vy *= -1;
      }
    }
    for (i = 0; i < nodes.length; i++) {
      a = nodes[i];
      for (j = i + 1; j < nodes.length; j++) {
        b = nodes[j];
        dx = a.x - b.x;
        dy = a.y - b.y;
        d = Math.sqrt(dx * dx + dy * dy);
        if (d < max) {
          ctx.strokeStyle = "rgba(216,168,88," + (0.16 * (1 - d / max)) + ")";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
    }
    for (i = 0; i < nodes.length; i++) {
      a = nodes[i];
      ctx.fillStyle = "rgba(216,168,88," + (a.r > 1.5 ? 0.7 : 0.4) + ")";
      ctx.beginPath();
      ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
      ctx.fill();
    }
    if (!reduce) requestAnimationFrame(frame);
  }

  resize();
  window.addEventListener("resize", resize, { passive: true });
  frame();
})();
