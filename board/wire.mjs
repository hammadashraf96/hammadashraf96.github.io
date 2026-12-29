// Finds a way for every wire on the board and saves it in wires.js. Run it again after moving a part: node board/wire.mjs
// It takes a few seconds, so it is done here once and not on every visit.
import { writeFileSync } from "node:fs";
import { Mesh } from "./mesh.js";
import { router } from "./route.js";
import { PARTS, FILL, BOARD, filler } from "./parts.js";

const STEP = .07, { w: BW, d: BD } = BOARD, hw = BW / 2, hd = BD / 2, m = new Mesh(), noLabels = new Proxy({}, { get: () => [0, 0, 0, 0] }), pads = [];
PARTS.forEach((p, k) => {
  p.pads = p.build(m, noLabels).map((q) => ({ ...q, x: q.x + p.x, z: q.z + p.z, part: k }));
  p.points = p.tp.map(([x, z]) => ({ x: x + p.x, z: z + p.z, w: .19, d: .19 })); pads.push(...p.pads, ...p.points);
});
const loose = FILL.map((f) => filler(m, f)); loose.forEach((q) => pads.push(...q));

const r = router(BW, BD, STEP), wires = [];
for (const a of [-1, 1]) for (const b of [-1, 1]) r.block(a * (hw - .33), b * (hd - .33), .5, .5, true);
r.block(0, -hd, BW, .2, true); r.block(0, hd, BW, .2, true); r.block(-hw, 0, .2, BD, true); r.block(hw, 0, .2, BD, true);
const cover = (p, net) => { for (let x = -p.w / 2; x <= p.w / 2 + 1e-6; x += Math.min(STEP, p.w)) for (let z = -p.d / 2; z <= p.d / 2 + 1e-6; z += Math.min(STEP, p.d)) r.claim(p.x + x, p.z + z, net, 0); };
pads.forEach((p, k) => { p.net = k; cover(p, k); });

const near = (list, p) => list.filter((q) => !q.used).sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z))[0];
function join(a, b, part) {
  if (!a || !b) return;
  cover(b, a.net); const runs = r.route(a.x, a.z, b.x, b.z, a.net); if (!runs) return cover(b, b.net);
  b.net = a.net; a.used = b.used = true; runs[0].pts.unshift([a.x, a.z]); runs.at(-1).pts.push([b.x, b.z]); wires.push([part, ...runs.map((q) => [+q.back, ...q.pts.flat().map((v) => Math.round(v * 100))])]);
}
// Each part to its own test points, then the small parts to whatever is near, then every part to the main chip
PARTS.forEach((p, k) => p.points.forEach((t) => join(t, near(p.pads, t), k)));
loose.forEach((two) => two.forEach((q) => { const k = PARTS.map((p, i) => [Math.hypot(p.x - q.x, p.z - q.z), i]).sort((a, b) => a[0] - b[0]).find(([, i]) => PARTS[i].pads.some((o) => !o.used)); if (k) join(q, near(PARTS[k[1]].pads, q), k[1]); }));
for (let round = 0; round < 4; round++) PARTS.forEach((p, k) => { if (!k) return; const a = near(p.pads, PARTS[0]); if (a) join(a, near(PARTS[0].pads, a), k); });

writeFileSync(new URL("./wires.js", import.meta.url), `// Written by wire.mjs. One wire a line: the part it belongs to, then its runs: 1 for the back of the board, x and z in hundredths.\nexport const WIRES = [\n${wires.map((w) => JSON.stringify(w)).join(",\n")}\n];\n`);
console.log(wires.length, "wires");
