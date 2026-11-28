// Pulse wave at constant speed around the border.
// Progressive enhancement only: style.css already animates a plain conic
// sweep, which runs faster on short sides than long ones. This replaces it
// with a wave positioned by distance along the perimeter. Speed and trail
// come from --duration-pulse and --pulse-trail in style.css.
(function () {
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  var frames = document.querySelectorAll(".pulse");
  if (!frames.length || reduce.matches) return;

  var root = getComputedStyle(document.documentElement);
  var raw = root.getPropertyValue("--duration-pulse").trim();
  var duration = parseFloat(raw) * (/ms$/.test(raw) ? 1 : 1000);
  var trail = parseFloat(root.getPropertyValue("--pulse-trail"));
  if (!(duration > 0) || !(trail > 0)) return;

  // Color stops along the trail, as a fraction of its length (tail to head).
  var stops = [
    ["var(--pulse-1)", 0.25],
    ["var(--pulse-2)", 0.55],
    ["var(--pulse-3)", 0.85],
    ["var(--pulse-4)", 1],
  ];

  // Conic angle (degrees clockwise from 12 o'clock, around the center) of the
  // point s pixels clockwise along the perimeter from the top-left corner.
  function angleAt(s, w, h) {
    var p = w * 2 + h * 2, x, y;
    s = ((s % p) + p) % p;
    if (s < w) { x = s; y = 0; }
    else if (s < w + h) { x = w; y = s - w; }
    else if (s < w * 2 + h) { x = w - (s - w - h); y = h; }
    else { x = 0; y = h - (s - w * 2 - h); }
    var a = Math.atan2(x - w / 2, -(y - h / 2)) * 180 / Math.PI;
    return (a + 360) % 360;
  }

  function draw(now) {
    frames.forEach(function (el) {
      var w = el.offsetWidth, h = el.offsetHeight, p = w * 2 + h * 2;
      var head = ((now % duration) / duration) * p;
      var length = p * trail;
      var start = angleAt(head - length, w, h);
      var parts = ["transparent 0deg"];
      var end = 0;
      stops.forEach(function (stop) {
        var rel = (angleAt(head - length + length * stop[1], w, h) - start + 360) % 360;
        end = Math.max(end, rel);
        parts.push(stop[0] + " " + end.toFixed(2) + "deg");
      });
      parts.push("transparent " + end.toFixed(2) + "deg");
      el.style.setProperty("--pulse-wave", "conic-gradient(from " + start.toFixed(2) + "deg, " + parts.join(", ") + ")");
      el.dataset.pulse = "js";
    });
    requestAnimationFrame(draw);
  }

  requestAnimationFrame(draw);
})();
