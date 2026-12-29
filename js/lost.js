// The page that isn't there: a flat line until the probe comes near.
import { screen, graticule, trace, css, still } from "./site.js";
const c = document.querySelector(".lost canvas"); let x = still ? .5 : -1, to = x, amp = still ? 1 : 0, want = amp;
const wake = screen(c, (g, w, h, t) => {
  if (x < 0 && to >= 0) x = to; x += (to - x) * .18; amp += (want - amp) * .08; graticule(g, w, h, 12, 6); const pts = [];
  for (let p = 0; p <= w; p += 1.5) { const d = (p / w - x) * 9, e = x < 0 ? 0 : Math.exp(-d * d) * amp; pts.push([p, h / 2 + Math.sin(p * .9 + t * 40) * .8 - e * h * .34 * Math.sin(d * 9 - t * 6)]); } trace(g, pts, css("--ch1"), 2.2);
  if (x >= 0 && amp > .02) { g.globalAlpha = amp; g.strokeStyle = "#ff6b62"; g.lineWidth = 1; g.setLineDash([3, 5]); g.beginPath(); g.moveTo(x * w, 0); g.lineTo(x * w, h); g.stroke(); g.setLineDash([]); g.globalAlpha = 1; }
});
const near = (e) => { const r = c.getBoundingClientRect(); to = (e.clientX - r.left) / r.width; want = 1; wake(); }; c.addEventListener("pointermove", near); c.addEventListener("pointerdown", near); c.addEventListener("pointerleave", () => { want = 0; });
