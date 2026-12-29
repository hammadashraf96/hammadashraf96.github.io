// Solid shapes for the board: boxes with rounded edges, turned parts and flat labels, collected into one buffer.
// Each vertex is 14 numbers: position 3, normal 3, colour 3, metal, roughness, part number, label u, v (u < 0: no label).
export const STRIDE = 14;

const hex = (c) => { const n = parseInt(c.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255].map((v) => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); };
export const mat = (color, rough = .5, metal = 0) => ({ c: hex(color), rough, metal });

export class Mesh {
  constructor() { this.v = []; this.i = []; this.m = [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0]; this.stack = []; this.part = 0; }

  // A small matrix stack: three axes, then the origin
  save() { this.stack.push(this.m.slice()); return this; }
  restore() { this.m = this.stack.pop(); return this; }
  move(x, y, z) { const m = this.m; for (let k = 0; k < 3; k++) m[9 + k] += m[k] * x + m[3 + k] * y + m[6 + k] * z; return this; }
  turn(axis, a) {
    const c = Math.cos(a), s = Math.sin(a), m = this.m, [p, q] = axis === "y" ? [6, 0] : axis === "x" ? [3, 6] : [0, 3];
    for (let k = 0; k < 3; k++) { const u = m[p + k], v = m[q + k]; m[p + k] = u * c + v * s; m[q + k] = v * c - u * s; }
    return this;
  }
  at(x, y, z, f) { this.save().move(x, y, z); f(this); return this.restore(); }

  vert(x, y, z, nx, ny, nz, t, u = -1, v = 0) {
    const m = this.m, id = this.v.length / STRIDE;
    this.v.push(m[0] * x + m[3] * y + m[6] * z + m[9], m[1] * x + m[4] * y + m[7] * z + m[10], m[2] * x + m[5] * y + m[8] * z + m[11],
      m[0] * nx + m[3] * ny + m[6] * nz, m[1] * nx + m[4] * ny + m[7] * nz, m[2] * nx + m[5] * ny + m[8] * nz, ...t.c, t.metal, t.rough, this.part, u, v);
    return id;
  }
  quad(a, b, c, d) { this.i.push(a, b, c, a, c, d); }

  // A box standing on y = 0. r rounds its edges; without r the faces are flat
  box(w, h, d, t, r = 0) {
    const half = [w / 2, h / 2, d / 2];
    r = Math.min(r, ...half);
    for (let f = 0; f < 6; f++) {
      const n = f >> 1, a = (n + 1) % 3, b = (n + 2) % 3, sg = f & 1 ? -1 : 1;
      const cut = (e) => (r ? [-half[e], -half[e] + r * .35, -half[e] + r, half[e] - r, half[e] - r * .35, half[e]] : [-half[e], half[e]]);
      const A = cut(a), B = cut(b), first = this.v.length / STRIDE;
      for (const y of B) for (const x of A) {
        const p = [0, 0, 0], q = [0, 0, 0]; p[n] = sg * half[n]; p[a] = x; p[b] = y;
        let N = [0, 0, 0]; N[n] = sg;
        if (r) {
          for (let k = 0; k < 3; k++) q[k] = Math.max(-half[k] + r, Math.min(half[k] - r, p[k]));
          const o = p.map((v, k) => v - q[k]), l = Math.hypot(...o) || 1; N = o.map((v) => v / l);
          for (let k = 0; k < 3; k++) p[k] = q[k] + N[k] * r;
        }
        this.vert(p[0], p[1] + half[1], p[2], ...N, t);
      }
      const W = A.length;
      for (let j = 0; j < B.length - 1; j++) for (let i = 0; i < W - 1; i++) {
        const k = first + j * W + i;
        if (sg > 0) this.quad(k, k + 1, k + W + 1, k + W); else this.quad(k, k + W, k + W + 1, k + 1);
      }
    }
    return this;
  }

  // A part turned on a lathe around y. The profile is [radius, height] pairs from bottom to top; a third value of 1 keeps that corner sharp
  lathe(profile, t, seg = 40) {
    const rows = [];
    for (let k = 0; k < profile.length - 1; k++) {
      const [r0, y0] = profile[k], [r1, y1] = profile[k + 1], l = Math.hypot(r1 - r0, y1 - y0) || 1;
      rows.push([profile[k], profile[k + 1], (y1 - y0) / l, (r0 - r1) / l]);
    }
    rows.forEach(([p, q, nr, ny], k) => {
      const before = rows[k - 1], after = rows[k + 1];
      const soft = (o, sharp) => { if (!o || sharp) return [nr, ny]; const x = nr + o[2], y = ny + o[3], l = Math.hypot(x, y) || 1; return [x / l, y / l]; };
      const n0 = soft(before, p[2]), n1 = soft(after, q[2]), first = this.v.length / STRIDE;
      for (let s = 0; s <= seg; s++) {
        const a = (s / seg) * Math.PI * 2, c = Math.cos(a), z = Math.sin(a);
        this.vert(p[0] * c, p[1], p[0] * z, n0[0] * c, n0[1], n0[0] * z, t);
        this.vert(q[0] * c, q[1], q[0] * z, n1[0] * c, n1[1], n1[0] * z, t);
      }
      for (let s = 0; s < seg; s++) { const i = first + s * 2; this.quad(i, i + 1, i + 3, i + 2); }
    });
    return this;
  }
  disc(r, h, t, bevel = .02, seg = 40) { return this.lathe([[0, 0, 1], [r, 0, 1], [r, h - bevel, 0], [r - bevel, h, 0], [0, h, 1]], t, seg); }

  // A flat label lying at height y, taking its picture from a cell [u0, v0, u1, v1] of the label sheet
  label(w, d, t, [u0, v0, u1, v1]) {
    const a = this.vert(-w / 2, 0, -d / 2, 0, 1, 0, t, u0, v0), b = this.vert(w / 2, 0, -d / 2, 0, 1, 0, t, u1, v0);
    const c = this.vert(w / 2, 0, d / 2, 0, 1, 0, t, u1, v1), e = this.vert(-w / 2, 0, d / 2, 0, 1, 0, t, u0, v1);
    this.quad(a, e, c, b); return this;
  }
  // The same, cut round
  roundLabel(r, t, [u0, v0, u1, v1], seg = 48) {
    const at = (x, z) => this.vert(x * r, 0, z * r, 0, 1, 0, t, u0 + (u1 - u0) * (x + 1) / 2, v0 + (v1 - v0) * (z + 1) / 2), mid = at(0, 0), rim = [];
    for (let k = 0; k <= seg; k++) rim.push(at(Math.cos(k / seg * Math.PI * 2), Math.sin(k / seg * Math.PI * 2)));
    for (let k = 0; k < seg; k++) this.i.push(mid, rim[k + 1], rim[k]);
    return this;
  }
  data() { return { v: new Float32Array(this.v), i: new Uint32Array(this.i) }; }
}
