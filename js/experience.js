// The jobs, and a working model of one fault: a CAN receiver listening at the wrong speed.
// The frame is a true one: start bit, identifier, length, data, 15-bit checksum, with a bit stuffed after every five alike.
import { pick, screen, graticule, trace, css } from "./site.js";
pick(document.getElementById("jobs"), { hash: true, label: (item) => { const f = document.createDocumentFragment(), [when, role, where] = item.dataset.name.split("|"), a = document.createElement("span"), b = document.createElement("b"), c = document.createElement("span"); a.textContent = when; b.textContent = role; c.textContent = where; f.append(a, b, c); return f; } });

const TALK = 500, SPEEDS = [125, 200, 250, 333, 400, 500, 615, 800, 1000], ID = 0x1a4, TEXT = "PUMP 72%";
const bin = (v, n) => Array.from({ length: n }, (_, k) => (v >> (n - 1 - k)) & 1);
const crc = (b) => { let r = 0; for (const x of b) { const n = x ^ ((r >> 14) & 1); r = (r << 1) & 0x7fff; if (n) r ^= 0x4599; } return r; };
export const frame = (() => { const b = [0, ...bin(ID, 11), 0, 0, 0, ...bin(TEXT.length, 4), ...[...TEXT].flatMap((c) => bin(c.charCodeAt(0), 8))]; b.push(...bin(crc(b), 15)); const s = []; let run = 0; for (const x of b) { run = s.length && s.at(-1) === x ? run + 1 : 1; s.push(x); if (run === 5) { s.push(1 - x); run = 1; } } return [...s, 1, 0, 1, ...Array(12).fill(1)]; })();
const line = (us) => { const k = Math.floor(us * TALK / 1000); return k < 0 || k >= frame.length ? 1 : frame[k]; };

// Read the line the way a controller does: line up on the first edge, sample inside each bit, take the stuffed bits out, then check the sum
export function listen(speed) {
  const samples = [], b = []; let run = 0, prev = -1, skip = false; const at = (n) => (n + .75) * 1000 / speed;
  const field = (i, n) => b.slice(i, i + n).reduce((a, x) => a * 2 + x, 0);
  for (let n = 0; n < 160; n++) {
    const v = line(at(n)); samples.push([at(n), v]);
    if (skip) { if (v === prev) return { samples, bad: n, why: `Stuff error at bit ${n + 1}: six alike in a row` }; skip = false; run = 1; prev = v; }
    else { run = v === prev ? run + 1 : 1; prev = v; b.push(v); if (run === 5) skip = true; }
    const len = b.length >= 19 ? Math.min(8, field(15, 4)) : 9, need = 19 + len * 8 + 15;
    if (b.length === need) { const sum = field(need - 15, 15); if (crc(b.slice(0, need - 15)) !== sum) return { samples, bad: n, why: "Checksum error: the bits don’t add up" }; return { samples, bad: -1, id: field(1, 11), text: Array.from({ length: len }, (_, k) => String.fromCharCode(field(19 + k * 8, 8))).join("") }; }
  }
  return { samples, bad: 159, why: "No frame found" };
}

const range = document.getElementById("speed"), out = document.getElementById("speed-out"), heard = document.getElementById("heard"); let got = listen(SPEEDS[+range.value]);
const wake = screen(document.getElementById("bus"), (g, w, h, t) => {
  const bitsShown = Math.max(16, Math.min(44, w / 22)), us = bitsShown * 1000 / TALK, X = (u) => 14 + u / us * (w - 28), hi = h * .24, lo = h * .5; graticule(g, w, h, 12, 6);
  const pts = [[0, hi]]; let last = 1; for (let k = 0; k <= bitsShown; k++) { const v = frame[k], x = X(k * 1000 / TALK); if (v !== last) pts.push([x, last ? hi : lo], [x, v ? hi : lo]); last = v; } pts.push([w, last ? hi : lo]); trace(g, pts, css("--ch2"), 2.2);
  const seen = got.samples.filter(([u]) => u < us), sweep = (t * .45 % 1.35) * us, ok = got.bad < 0;
  g.font = `700 13px ${css("--mono")}`; g.textBaseline = "middle"; g.textAlign = "left"; g.fillStyle = "#a3abb5"; g.fillText("On the wire", 14, h * .1); g.fillText("What the receiver reads", 14, h * .92); g.textAlign = "center"; let lastX = -99;
  seen.forEach(([u, v], n) => { const x = X(u), bad = n === got.bad, lit = u < sweep || got.still; g.globalAlpha = lit ? 1 : .5; g.fillStyle = bad ? "#ff6b62" : css("--ch1"); g.beginPath(); g.arc(x, v ? hi : lo, bad ? 6 : 3.6, 0, 7); g.fill(); g.fillRect(x - .5, (v ? hi : lo) + 6, 1, h * .7 - (v ? hi : lo) - 6); if (x - lastX > 11) { g.fillText(v, x, h * .8); lastX = x; } if (n > got.bad && !ok) g.globalAlpha = .2; }); g.globalAlpha = 1;
});
function set() {
  const s = SPEEDS[+range.value]; got = listen(s); out.textContent = `${s} kbit/s`; range.setAttribute("aria-valuetext", `${s} kilobits a second`);
  heard.className = `heard ${got.bad < 0 ? "ok" : "bad"}`; heard.textContent = got.bad < 0 ? `Frame received. ID 0x${got.id.toString(16).toUpperCase()}, data “${got.text}”` : got.why; wake();
}
range.max = SPEEDS.length - 1; range.addEventListener("input", set); set();
