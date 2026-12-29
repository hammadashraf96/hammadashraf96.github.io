// What is soldered to the board. Every part stands for one project; x and z are its place, w and d its footprint, in board units.
// pads are the copper lands, tp the two test points the probes land on, silk where the name is printed.
import { mat } from "./mesh.js";

export const BOARD = { w: 10, d: 8, h: .16, r: .32 };

const black = mat("#1b1c1f", .5), soft = mat("#26282c", .7), steel = mat("#cfd2d6", .3, 1), alu = mat("#b4b8bd", .38, 1), gold = mat("#e9b650", .26, 1);
const white = mat("#e8e7e2", .42), glass = mat("#08090c", .07), sun = mat("#ffb810", .16), ceramic = mat("#a98f6d", .5), tin = mat("#d6d8da", .26, 1);
const blue = mat("#1f4fa3", .4), ferrite = mat("#3b3d41", .62), brass = mat("#d9a441", .3, 1);

// Bent legs down two sides (or four) of a chip, with the pad each one stands on
function legs(m, w, d, n, pitch, sides = "x", len = .2, wide = pitch * .5) {
  const pads = [];
  for (const s of [-1, 1]) for (let k = 0; k < n; k++) {
    const o = (k - (n - 1) / 2) * pitch;
    if (sides.includes("x")) {
      m.at(s * (w / 2 + .03), .1, o, (q) => q.box(.1, .035, wide, tin)).at(s * (w / 2 + .085), .015, o, (q) => q.box(.035, .11, wide, tin)).at(s * (w / 2 + .05 + len / 2), .005, o, (q) => q.box(len * .75, .03, wide, tin));
      pads.push({ x: s * (w / 2 + .05 + len / 2), z: o, w: len * 1.15, d: wide * 1.35 });
    }
    if (sides.includes("z")) {
      m.at(o, .1, s * (d / 2 + .03), (q) => q.box(wide, .035, .1, tin)).at(o, .015, s * (d / 2 + .085), (q) => q.box(wide, .11, .035, tin)).at(o, .005, s * (d / 2 + .05 + len / 2), (q) => q.box(wide, .03, len * .75, tin));
      pads.push({ x: o, z: s * (d / 2 + .05 + len / 2), w: wide * 1.35, d: len * 1.15 });
    }
  }
  return pads;
}

export const PARTS = [
  { id: "youtube-explainer-pipeline", ref: "U1", name: "YouTube Explainer Pipeline", print: "EXPLAINER PIPELINE", x: .1, z: -.15, w: 2.3, d: 2.3, tp: [[-1.55, 1.2], [1.55, -1.2]], silk: [.28, 1.52, "center"], signal: "steps",
    build(m, L) {
      const pads = legs(m, 1.8, 1.8, 13, .128, "xz", .17);
      m.at(0, .04, 0, (q) => q.box(1.8, .2, 1.8, black, .035));
      m.at(0, .24, 0, (q) => q.box(1.34, .07, 1.34, alu, .03).at(0, .072, 0, (k) => k.label(1.24, 1.24, alu, L.pipeline)));
      return pads;
    } },
  { id: "linework", ref: "DS1", name: "Linework", print: "LINEWORK", x: -3.15, z: -2.45, w: 2.5, d: 1.75, tp: [[-1.0, 1.12], [1.0, 1.12]], silk: [0, 1.18, "center"], signal: "sine",
    build(m, L) {
      m.at(0, .05, 0, (q) => q.box(2.5, .05, 1.75, mat("#10243f", .5), .02)).at(0, .1, -.08, (q) => q.box(2.3, .11, 1.36, glass, .03).at(0, .112, 0, (k) => k.label(2.14, 1.2, glass, L.linework)));
      const pads = [];
      for (let k = 0; k < 7; k++) { m.at((k - 3) * .254, .1, .76, (q) => q.lathe([[0, 0, 1], [.05, 0, 0], [.035, .05, 0], [0, .06, 0]], tin, 12)); pads.push({ x: (k - 3) * .254, z: .76, w: .14, d: .14, r: 1 }); }
      return pads;
    } },
  { id: "jarvis-pendant", ref: "U2", name: "Jarvis Pendant", print: "JARVIS PENDANT", x: 3.4, z: -2.3, w: 1.7, d: 2.5, tp: [[-1.22, .2], [1.22, .98]], silk: [.55, 1.55, "center"], signal: "pulse",
    build(m, L) {
      m.at(0, .03, 0, (q) => q.box(1.62, .08, 2.4, mat("#15171b", .45), .02));
      m.at(0, .112, -.86, (q) => q.label(1.5, .56, mat("#15171b", .45), L.antenna));
      m.at(0, .11, .28, (q) => q.box(1.4, .24, 1.56, steel, .05).at(0, .242, 0, (k) => k.label(1.24, 1.24, steel, L.jarvis)));
      const pads = [];
      for (const s of [-1, 1]) for (let k = 0; k < 9; k++) { m.at(s * .81, .0, -.38 + k * .18, (q) => q.box(.09, .1, .1, gold)); pads.push({ x: s * .86, z: -.38 + k * .18, w: .22, d: .115 }); }
      return pads;
    } },
  { id: "utter", ref: "MK1", name: "Utter", print: "UTTER", x: -.75, z: -2.95, w: 1.2, d: 1.2, tp: [[-.78, .75], [.78, .75]], silk: [0, .92, "center"], signal: "voice",
    build(m, L) {
      m.lathe([[.5, 0, 1], [.52, .03, 0], [.52, .4, 0], [.47, .47, 0], [.43, .47, 1], [.41, .43, 1], [0, .43, 1]], alu, 56).at(0, .432, 0, (q) => q.roundLabel(.41, alu, L.mic));
      return [{ x: -.62, z: 0, w: .3, d: .2 }, { x: .62, z: 0, w: .3, d: .2 }];
    } },
  { id: "fpy-failure-tracking-db", ref: "U3", name: "FPY Failure Tracking DB", print: "FAILURE DB", x: 1.35, z: -2.95, w: 1.9, d: 1.2, tp: [[-.35, .8], [.35, .8]], silk: [0, 1.14, "center"], signal: "bits",
    build(m, L) {
      const pads = [];
      for (const s of [-1, 1]) m.at(s * .55, 0, 0, (q) => { for (const p of legs(q, .5, 1, 5, .19, "x", .14)) pads.push({ ...p, x: p.x + s * .55 }); q.at(0, .04, 0, (k) => k.box(.5, .2, 1, black, .03).at(0, .202, 0, (e) => e.turn("y", Math.PI / 2).label(.84, .4, black, L.memory))); });
      return pads;
    } },
  { id: "3d-designs", ref: "HS1", name: "3D Designs", print: "3D DESIGNS", x: -3.55, z: .25, w: 1.75, d: 1.75, tp: [[.6, -1.25], [1.15, 0]], silk: [0, 1.22, "center"], signal: "saw",
    build(m) {
      m.at(0, .03, 0, (q) => q.box(1.7, .16, 1.7, soft, .02));
      for (let k = 0; k < 9; k++) m.at((k - 4) * .198, .19, 0, (q) => q.box(.07, .16 + .24 * Math.sin((k + .5) / 9 * Math.PI), 1.7, mat("#c9ced4", .34, 1), .015));
      return [{ x: -.62, z: .98, w: .2, d: .2, r: 1 }, { x: .62, z: .98, w: .2, d: .2, r: 1 }, { x: -.62, z: -.98, w: .2, d: .2, r: 1 }, { x: .62, z: -.98, w: .2, d: .2, r: 1 }];
    } },
  { id: "human-snap-tracker", ref: "BT1", name: "Human Snap Tracker", print: "SNAP TRACKER", x: -1.55, z: 2.3, w: 1.5, d: 1.5, tp: [[-.78, -.92], [.72, -.92]], silk: [0, 1.06, "center"], signal: "heart",
    build(m, L) {
      m.at(0, .06, 0, (q) => q.lathe([[0, 0, 1], [.6, 0, 0], [.7, .06, 0], [.7, .17, 0], [.66, .22, 0], [0, .22, 1]], steel, 64).at(0, .223, 0, (k) => k.roundLabel(.64, steel, L.coin)));
      for (const s of [-1, 1]) m.at(s * .78, .02, 0, (q) => q.box(.12, .3, .56, brass, .03).at(-s * .1, .285, 0, (k) => k.box(.28, .04, .4, brass, .015)));
      return [{ x: -.82, z: 0, w: .32, d: .7 }, { x: .82, z: 0, w: .32, d: .7 }];
    } },
  { id: "math-helper", ref: "DS2", name: "Math Helper", print: "MATH HELPER", x: -3.65, z: 2.6, w: 2.1, d: 1.05, tp: [[-.7, -.86], [.85, -.86]], silk: [0, .82, "center"], signal: "parabola",
    build(m, L) {
      m.at(0, .06, 0, (q) => q.box(2.05, .42, 1, mat("#e3e2dd", .55), .03).at(0, .42, 0, (k) => k.box(1.98, .012, .93, mat("#141416", .3)).at(0, .014, 0, (e) => e.label(1.9, .86, mat("#141416", .3), L.digits))));
      const pads = []; for (const s of [-1, 1]) for (let k = 0; k < 5; k++) pads.push({ x: (k - 2) * .36, z: s * .56, w: .13, d: .17, r: 1 });
      return pads;
    } },
  { id: "english-test-practice", ref: "SW2", name: "English Test Practice", print: "ENGLISH TEST", x: .8, z: 2.45, w: 1.7, d: .95, tp: [[-1.02, -.6], [1.02, -.6]], silk: [0, .92, "center"], signal: "levels",
    build(m, L) {
      const pads = legs(m, 1.6, .66, 6, .25, "z", .16, .1);
      m.at(0, .05, 0, (q) => q.box(1.62, .34, .74, blue, .03).at(0, .343, .27, (k) => k.label(1.5, .14, blue, L.dip)));
      [0, 1, 0, 0, 1, 0].forEach((on, k) => m.at((k - 2.5) * .25, .385, -.05, (q) => q.box(.14, .012, .36, mat("#0c2247", .6)).at(0, 0, on ? -.09 : .09, (e) => e.box(.12, .1, .16, white, .02))));
      return pads;
    } },
  { id: "daylong", ref: "LD1", name: "Daylong", print: "DAYLONG", x: 2.3, z: .85, w: 1.05, d: 1.05, tp: [[-.62, .5], [.62, -.5]], silk: [0, .82, "center"], signal: "day",
    build(m) {
      m.at(0, .02, 0, (q) => q.lathe([[0, 0, 1], [.46, 0, 0], [.46, .1, 1], [.4, .1, 1]], white, 48));
      m.at(0, .12, 0, (q) => q.lathe([[.41, 0, 0], [.41, .1, 0], ...Array.from({ length: 9 }, (_, k) => { const a = (k + 1) / 9 * Math.PI / 2; return [.41 * Math.cos(a), .1 + .36 * Math.sin(a), 0]; })], sun, 48));
      return [{ x: -.5, z: 0, w: .26, d: .22 }, { x: .5, z: 0, w: .26, d: .22 }];
    } },
  { id: "rf-test-lab", ref: "J2", name: "RF Test Lab", print: "RF TEST LAB", x: 4.1, z: .72, w: 1.5, d: 1.15, tp: [[-1, .1], [.2, -.86]], silk: [-.05, .82, "center"], signal: "step",
    build(m, L) {
      m.at(-.2, .03, 0, (q) => q.box(1.1, .3, 1, steel, .05).at(0, .302, 0, (k) => k.label(.96, .86, steel, L.rf)));
      m.at(.62, .02, 0, (q) => q.box(.2, .56, .66, gold, .03));
      m.at(.7, .3, 0, (q) => q.turn("z", -Math.PI / 2).lathe([[.2, 0, 1], [.2, .06, 1], ...Array.from({ length: 13 }, (_, k) => [k % 2 ? .205 : .23, .06 + k * .045, 0]), [.2, .64, 1], [.15, .64, 1], [.15, .5, 1], [.045, .5, 1], [.045, .6, 0], [0, .62, 1]], gold, 36));
      return [{ x: -.62, z: .56, w: .5, d: .16 }, { x: .1, z: .56, w: .5, d: .16 }, { x: -.62, z: -.56, w: .5, d: .16 }, { x: .1, z: -.56, w: .5, d: .16 }];
    } },
  { id: "job-agent", ref: "J1", name: "Job Agent", print: "JOB AGENT", x: 3.2, z: 3.2, w: 2.3, d: .62, tp: [[-1.32, .1], [-.5, -.55]], silk: [0, .47, "center"], signal: "match",
    build(m) {
      m.at(0, .02, 0, (q) => q.box(2.28, .26, .56, soft, .025)); const pads = [];
      for (let k = 0; k < 9; k++) for (const s of [-1, 1]) { m.at((k - 4) * .25, .28, s * .125, (q) => q.box(.065, .4, .065, gold, .02)); pads.push({ x: (k - 4) * .25, z: s * .125, w: .15, d: .15, r: 1 }); }
      return pads;
    } },
  { id: "test-report-automation", ref: "SW1", name: "Test Report Automation", print: "ONE-CLICK REPORT", x: 2.4, z: -.85, w: .8, d: .8, tp: [[-.64, 0], [.64, 0]], silk: [0, .66, "center"], signal: "click",
    build(m) {
      const pads = legs(m, .72, .72, 2, .42, "x", .15, .12);
      m.at(0, .03, 0, (q) => q.box(.72, .24, .72, black, .03)).at(0, .27, 0, (q) => q.box(.66, .02, .66, steel, .01));
      for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) m.at(a * .26, .285, b * .26, (q) => q.disc(.045, .03, black, .01, 16));
      m.at(0, .29, 0, (q) => q.disc(.21, .17, mat("#f3f2ee", .35), .03));
      return pads;
    } },
];

// Small parts with no project behind them: [kind, x, z, turned]
export const FILL = [["r", -1.95, -.75, 1], ["c", -1.95, -.22, 1], ["c", -1.95, .31, 1], ["r", -1.95, .84, 1], ["x", -.55, -1.62, 0], ["c", .3, -1.62, 1], ["c", .65, -1.62, 1], ["c", -1.68, -3.4, 1],
  ["l", 3.72, 2.15, 0], ["c", 4.42, 2.15, 1], ["c", 4.76, 2.15, 1], ["r", 1.62, 3.68, 0], ["r", -.35, 3.35, 1], ["c", -4.6, 1.2, 1], ["r", -4.62, -.4, 1], ["r", 3.5, -.28, 0], ["r", 2.45, 2.1, 0]];

export function filler(m, [kind, x, z, turned]) {
  const pads = [], add = (dx, w, d) => { for (const s of [-1, 1]) pads.push(turned ? { x, z: z + s * dx, w: d, d: w } : { x: x + s * dx, z, w, d }); };
  m.save().move(x, 0, z); if (turned) m.turn("y", Math.PI / 2);
  if (kind === "r" || kind === "c") {
    const h = kind === "r" ? .07 : .15;
    m.at(0, .012, 0, (q) => q.box(.2, h, .17, kind === "r" ? black : ceramic, .012));
    for (const s of [-1, 1]) m.at(s * .125, .01, 0, (q) => q.box(.06, h + .01, .175, tin, .012));
    add(.145, .14, .2);
  } else if (kind === "x") { m.at(0, .02, 0, (q) => q.box(.62, .2, .27, steel, .1)); add(.28, .2, .3); }
  else { m.at(0, .02, 0, (q) => q.box(.62, .3, .62, ferrite, .05)); add(.27, .2, .56); }
  m.restore();
  return pads;
}

// The label sheet: what is printed or shown on top of the parts
export function labels(mono) {
  const cv = document.createElement("canvas"), S = 1024; cv.width = cv.height = S;
  const g = cv.getContext("2d"), map = {};
  const cell = (name, x, y, w, h, draw) => { g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.translate(x, y); draw(w, h); g.restore(); map[name] = [(x + 2) / S, (y + 2) / S, (x + w - 2) / S, (y + h - 2) / S]; };
  const type = (t, x, y, size, color, weight = 700, align = "center") => { g.font = `${weight} ${size}px ${mono}`; g.textAlign = align; g.textBaseline = "middle"; g.fillStyle = color; g.fillText(t, x, y); };
  const ink = "rgba(12,13,16,.94)", pale = "rgba(240,241,243,.92)";

  cell("pipeline", 0, 0, 380, 380, (w, h) => {
    type("EXPLAINER", w / 2, 92, 52, ink); type("PIPELINE", w / 2, 150, 52, ink);
    ["SCRIPT", "VOICE", "SCENES", "RENDER"].forEach((s, k) => type(s, w / 2, 224 + k * 34, 27, ink));
    g.fillStyle = ink; g.beginPath(); g.arc(30, h - 30, 11, 0, 7); g.fill();
  });
  cell("linework", 384, 0, 456, 256, (w, h) => { // an isometric door, drawn the way Linework draws
    g.strokeStyle = "#dff6ff"; g.lineWidth = 3; g.lineJoin = "round";
    const P = (x, y, z) => [w * .37 + (x - y) * 40, h * .78 + (x + y) * 20 - z * 46], path = (pts, close) => { g.beginPath(); pts.forEach((p, k) => g[k ? "lineTo" : "moveTo"](...P(...p))); if (close) g.closePath(); g.stroke(); };
    path([[-1.6, -1, 0], [1.6, -1, 0], [1.6, 1, 0], [-1.6, 1, 0]], 1); path([[-1, 0, 0], [-1, 0, 3.4], [1, 0, 3.4], [1, 0, 0]]); path([[-.8, 0, 0], [-.8, 0, 3.2], [.8, 0, 3.2], [.8, 0, 0]]);
    path([[-.8, 0, 0], [-.15, 1.4, 0], [-.15, 1.4, 3.2], [-.8, 0, 3.2]], 1); path([[-.3, 1.08, 1.5], [-.24, 1.22, 1.5]]);
    type("155", w * .76, h * .4, 60, "#dff6ff"); type("drawings", w * .76, h * .6, 22, "#dff6ff", 400);
  });
  cell("jarvis", 0, 384, 320, 320, (w) => { type("JARVIS", w / 2, 88, 54, ink); type("ESP32-S3", w / 2, 150, 36, ink); type("touch to talk", w / 2, 236, 30, ink); });
  cell("antenna", 324, 384, 384, 144, (w, h) => { g.strokeStyle = "#e0ae4c"; g.lineWidth = 11; g.beginPath(); g.moveTo(24, h - 8); g.lineTo(24, 22); let x = 24; for (let k = 0; k < 6; k++) { const y = k % 2 ? 22 : 96; x += 46; g.lineTo(x, k % 2 ? 96 : 22); g.lineTo(x, y); } g.lineTo(x + 46, 22); g.stroke(); });
  cell("mic", 712, 260, 256, 256, (w) => { g.fillStyle = "#0d0e10"; g.beginPath(); g.arc(w / 2, w / 2, w / 2 - 4, 0, 7); g.fill(); g.fillStyle = "#3a3d42"; for (let r = 0; r < 6; r++) for (let k = 0, n = r ? r * 6 : 1; k < n; k++) { const a = k / n * Math.PI * 2 + r * .3; g.beginPath(); g.arc(w / 2 + Math.cos(a) * r * 19, w / 2 + Math.sin(a) * r * 19, 5.5, 0, 7); g.fill(); } });
  cell("memory", 324, 532, 336, 160, (w, h) => { type("FPY-DB", w / 2, h * .4, 52, pale); type("defects · yield", w / 2, h * .76, 30, pale); });
  cell("coin", 0, 708, 312, 312, (w) => { g.strokeStyle = "rgba(20,22,26,.35)"; g.lineWidth = 3; g.beginPath(); g.arc(w / 2, w / 2, w / 2 - 8, 0, 7); g.stroke(); type("+", w / 2, 78, 64, ink, 400); type("SNAP", w / 2, 150, 46, ink); type("heartbeat", w / 2, 208, 32, ink); });
  cell("digits", 324, 708, 512, 232, (w, h) => {
    const seg = (x, on) => { const W = 72, H = 150, y = 42, t = 17; [[0, 0, W, 0], [W, 0, W, H / 2], [W, H / 2, W, H], [0, H, W, H], [0, H / 2, 0, H], [0, 0, 0, H / 2], [0, H / 2, W, H / 2]].forEach(([a, b, c, d], k) => { g.strokeStyle = on.includes(k) ? "#ff4a3d" : "rgba(255,255,255,.06)"; g.lineWidth = t; g.lineCap = "round"; const v = a === c, e = 13; g.beginPath(); g.moveTo(x + a - (b * .07) + (v ? 0 : e), y + b + (v ? e : 0)); g.lineTo(x + c - (d * .07) - (v ? 0 : e), y + d - (v ? e : 0)); g.stroke(); }); };
    seg(44, [0, 1, 2, 3, 6]); seg(164, [1, 2]); seg(284, [1, 2, 5, 6]); seg(404, [0, 1, 3, 4, 6]);
    g.fillStyle = "#ff4a3d"; g.beginPath(); g.arc(135, 196, 10, 0, 7); g.fill();
  });
  cell("dip", 324, 944, 512, 48, (w) => { for (let k = 0; k < 6; k++) type(String(k + 1), w / 2 + (k - 2.5) * 85, 26, 34, pale); });
  cell("rf", 712, 520, 288, 180, (w, h) => { type("RF TEST LAB", w / 2, h * .36, 38, ink); type("TDR · VNA · RLC", w / 2, h * .68, 29, ink); });
  return { canvas: cv, map };
}
