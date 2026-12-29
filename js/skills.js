// A working four-channel scope. Pick a channel, then drag across the screen to change its signal; the red cursors measure it.
import { pick, screen, graticule, trace, css, still } from "./site.js";
const DIV = 10, ROWS = 8, MS = 5; // 5 ms a division
const ROW = [.36, .9, .13, .66], NAME = ["Frequency", "Bit rate", "Ring frequency", "Voice pitch"], COLOR = [1, 2, 3, 4].map((k) => css(`--ch${k}`)), VPP = ["2.30 V", "0.60 V", "1.80 V", "1.70 V"];
const set = [.5, .4, .5, .4], now = [...set], canvas = document.getElementById("screen"), out = { name: document.getElementById("r-name"), val: document.getElementById("r-val"), vpp: document.getElementById("r-vpp") }, stop = document.getElementById("stop");
let ch = 0, frozen = false, held = 0, clock = 0, phase = 0, hand = false;
const bits = []; for (let k = 0, s = 7; k < 256; k++) { s = (s * 1103515245 + 12345) & 0x7fffffff; bits.push(k % 32 < 6 ? 1 : (s >> 16) & 1); }

const wake = screen(canvas, (g, w, h, t) => {
  if (!frozen) phase += t - clock; clock = t; const T = phase, dy = h / ROWS, span = DIV * MS / 1000;
  if (!hand && !frozen) set[0] = .5 + Math.sin(T * .3) * .22;
  now.forEach((v, k) => { now[k] = still ? set[k] : v + (set[k] - v) * .12; });
  const cycles = 1.5 + now[0] * 5.5, per = Math.min(20 + now[1] * 70, w / 6), bw = w / per, slide = (T * 50) % (bits.length * bw), rk = 20 + now[2] * 70, period = w / 2.2, shift = (T * 40) % period, car = 12 + now[3] * 28, hi = dy * .6;
  const f = [
    (x) => h * ROW[0] - Math.sin(x / w * cycles * Math.PI * 2 - T * 1.4) * dy * 1.15,
    (x) => { const p = (x + slide) / bw, i = Math.floor(p) % bits.length, r = (p - Math.floor(p)) * bw, a = 1 - bits[i], b = 1 - bits[(i + 255) % 256]; return h * ROW[1] - (r < 2 ? b + (a - b) * r / 2 : a) * hi; },
    (x) => { const p = ((x + shift) % period) / period; return h * ROW[2] - Math.exp(-p * 7) * Math.sin(p * rk) * dy * .9; },
    (x) => { const u = x / w * 9 + T * .5, e = Math.max(0, Math.sin(u * 1.3) * Math.sin(u * .47 + 1)); return h * ROW[3] - e * Math.sin(u * car) * Math.cos(u * 7.1) * dy * .85; },
  ];
  graticule(g, w, h, DIV, ROWS);
  for (const k of [0, 1, 2, 3].filter((k) => k !== ch).concat(ch)) { const pts = []; for (let x = 0; x <= w; x += 1.25) pts.push([x, f[k](x)]); trace(g, pts, COLOR[k], k === ch ? 2.4 : 1.5, k === ch ? 1 : .42); }
  const val = [`${(cycles / span).toFixed(1)} Hz`, `${Math.round(per / span)} bit/s`, `${(rk / (2 * Math.PI) / (span / 2.2)).toFixed(0)} Hz`, `${(car * 9 / (2 * Math.PI) / span).toFixed(0)} Hz`][ch];

  // Cursors: two lines with the reading between them
  const cx = now[ch] * w; g.font = `700 14px ${css("--mono")}`; g.textBaseline = "middle"; g.strokeStyle = g.fillStyle = "#ff6b62"; g.lineWidth = 1;
  const first = (x0, p) => { let x = x0 + Math.floor((cx - x0) / p) * p; if (x + p > w - 6) x -= p; return x < 0 ? x0 % p : x; };
  const measure = (a, b, y, from, text) => {
    g.setLineDash([3, 4]); g.beginPath(); g.moveTo(a, from); g.lineTo(a, y); g.moveTo(b, from); g.lineTo(b, y); g.stroke(); g.setLineDash([]);
    const m = g.measureText(text).width, tight = b - a < m + 34; g.beginPath(); g.moveTo(a - (tight ? 14 : 0), y); g.lineTo(b + (tight ? 14 : 0), y); g.stroke();
    for (const [x, d] of tight ? [[a, -1], [b, 1]] : [[a, 1], [b, -1]]) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + d * 8, y - 3.5); g.lineTo(x + d * 8, y + 3.5); g.fill(); }
    const tx = Math.min(w - m / 2 - 8, Math.max(m / 2 + 8, (a + b) / 2)), ty = tight ? y - 15 : y; g.fillStyle = "#090c0f"; g.fillRect(tx - m / 2 - 6, ty - 10, m + 12, 20); g.fillStyle = "#ff6b62"; g.textAlign = "center"; g.fillText(text, tx, ty + 1);
  };
  if (ch === 0) { const p = w / cycles, x0 = ((Math.PI / 2 + T * 1.4) / (2 * Math.PI) * p) % p, a = first(x0, p), top = h * ROW[0] - dy * 1.15; measure(a, a + p, top - 16, top, val); }
  if (ch === 1) { const b = Math.ceil((cx + slide) / bw) * bw - slide, a = b + bw > w - 6 ? b - bw : b; measure(a, a + bw, h * ROW[1] - hi - 14, h * ROW[1] - hi, val); }
  if (ch === 2) { const a = first((period - shift % period) % period, period); measure(a, a + period, h * ROW[2] + dy * 1.02, h * ROW[2], val); }
  if (ch === 3) measure(cx - 26 < 6 ? 6 : Math.min(cx - 26, w - 58), Math.min(Math.max(cx + 26, 58), w - 6), h * ROW[3] - dy * 1.02, h * ROW[3], val);
  if (out.val.textContent !== val) out.val.textContent = val; return !frozen || now.some((v, k) => Math.abs(v - set[k]) > .001);
});
const tabs = pick(document.getElementById("channels"), { into: document.querySelector(".chan"), onPick: (item, k) => { ch = k; out.name.textContent = NAME[k]; out.vpp.textContent = VPP[k]; canvas.setAttribute("aria-label", `Oscilloscope showing four signals. Drag sideways, or use the arrow keys, to change ${item.dataset.name}.`); wake(); },
  label: (item, k) => { const f = document.createDocumentFragment(), s = document.createElement("small"); s.textContent = `CH${k + 1} ${item.dataset.wave}`; f.append(s, item.dataset.name); return f; } });
tabs.tabs.forEach((b, k) => b.style.setProperty("--c", `var(--ch${k + 1})`)); tabs.list.replaceWith(...tabs.tabs); document.querySelector(".chan").setAttribute("role", "tablist"); document.querySelector(".chan").setAttribute("aria-label", "Channels");
document.querySelector(".chan").addEventListener("keydown", (e) => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!d || !e.target.matches(".tab")) return; e.preventDefault(); const k = (tabs.at + d + 4) % 4; tabs.open(k, true); tabs.tabs[k].focus(); });

const turn = (v) => { set[ch] = Math.min(1, Math.max(0, v)); hand = true; clearTimeout(held); held = setTimeout(() => { hand = false; }, 6000); wake(); };
const nearest = (e) => { const r = canvas.getBoundingClientRect(), y = (e.clientY - r.top) / r.height; return ROW.map((v, k) => [Math.abs(v - (k === 1 ? .035 : 0) - y), k]).sort((a, b) => a[0] - b[0])[0][1]; };
const across = (e) => { const r = canvas.getBoundingClientRect(); turn((e.clientX - r.left) / r.width); };
canvas.addEventListener("pointerdown", (e) => { tabs.open(nearest(e), true); across(e); }); canvas.addEventListener("pointermove", (e) => { if (e.pointerType === "mouse" || e.buttons) across(e); });
canvas.addEventListener("keydown", (e) => { const d = { ArrowRight: .04, ArrowUp: .04, ArrowLeft: -.04, ArrowDown: -.04 }[e.key]; if (d) { e.preventDefault(); turn(set[ch] + d); } });
stop.addEventListener("click", () => { frozen = !frozen; stop.textContent = frozen ? "Run" : "Stop"; wake(); });
