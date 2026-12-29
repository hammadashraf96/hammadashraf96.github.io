// A small autorouter. It joins pairs of points with copper that only turns by 45 degrees, keeps its distance from other nets,
// and drops through a via to the back of the board when the front is full. The search is A* over a two-layer grid.
const DIRS = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];

export function router(width, depth, step) {
  const W = Math.round(width / step) + 1, H = Math.round(depth / step) + 1, N = W * H;
  const owner = new Int16Array(N * 2).fill(-1); // -1 free, -2 blocked for everyone, otherwise the net that has it
  const cell = (x, z) => Math.max(0, Math.min(W - 1, Math.round((x + width / 2) / step))) + W * Math.max(0, Math.min(H - 1, Math.round((z + depth / 2) / step)));
  const place = (c) => [(c % W) * step - width / 2, Math.floor(c / W) * step - depth / 2];
  const cost = new Float32Array(N * 2 * 9), from = new Int32Array(N * 2 * 9);

  // Keep copper out of a rectangle, on the front or on both sides
  function block(x, z, w, d, both = false) {
    const a = cell(x - w / 2, z - d / 2), b = cell(x + w / 2, z + d / 2);
    for (let j = Math.floor(a / W); j <= Math.floor(b / W); j++) for (let i = a % W; i <= b % W; i++) { owner[j * W + i] = -2; if (both) owner[N + j * W + i] = -2; }
  }
  // Give a pad and the ring around it to a net
  function claim(x, z, net, ring = 1) {
    const c = cell(x, z), i = c % W, j = Math.floor(c / W);
    for (let b = -ring; b <= ring; b++) for (let a = -ring; a <= ring; a++) if (i + a >= 0 && i + a < W && j + b >= 0 && j + b < H) owner[(j + b) * W + i + a] = net;
  }

  function route(x0, z0, x1, z1, net) {
    const start = cell(x0, z0), goal = cell(x1, z1), gi = goal % W, gj = Math.floor(goal / W);
    const open = (c) => {
      if (owner[c] !== -1 && owner[c] !== net) return false;
      const l = c >= N ? N : 0, i = (c - l) % W, j = Math.floor((c - l) / W);
      for (const [a, b] of DIRS) { const x = i + a, y = j + b; if (x < 0 || y < 0 || x >= W || y >= H) return false; const o = owner[l + y * W + x]; if (o >= 0 && o !== net) return false; }
      return true;
    };
    const far = (c) => { const k = c % N, a = Math.abs(k % W - gi), b = Math.abs(Math.floor(k / W) - gj); return Math.max(a, b) + .414 * Math.min(a, b); };
    cost.fill(Infinity);
    // Buckets stand in for a priority queue: the costs are small and close together
    const heap = [[]], push = (p, s) => { const k = Math.floor(p * 4); while (heap.length <= k) heap.push([]); heap[k].push(s); };
    const first = start * 9 + 8; cost[first] = 0; from[first] = -1; push(far(start), first);
    for (let k = 0; k < heap.length; k++) while (heap[k].length) {
      const s = heap[k].pop(), c = Math.floor(s / 9), d = s % 9, g = cost[s];
      if (g + far(c) > (k + 1.01) / 4) continue;
      if (c === goal) return trace(s, net);
      const l = c >= N ? N : 0, i = (c - l) % W, j = Math.floor((c - l) / W);
      for (let t = 0; t < 8; t++) {
        const bend = d === 8 ? 0 : Math.min((t - d + 8) % 8, (d - t + 8) % 8);
        if (bend > 1) continue;
        const x = i + DIRS[t][0], y = j + DIRS[t][1];
        if (x < 1 || y < 1 || x >= W - 1 || y >= H - 1) continue;
        const e = l + y * W + x;
        if (e !== goal && !open(e)) continue;
        const q = g + (t % 2 ? 1.414 : 1) + bend * .9 + (l ? .15 : 0), n = e * 9 + t;
        if (q < cost[n]) { cost[n] = q; from[n] = s; push(q + far(e), n); }
      }
      const other = l ? c - N : c + N, n = other * 9 + 8;
      if (open(other) && open(c) && g + 14 < cost[n]) { cost[n] = g + 14; from[n] = s; push(g + 14 + far(other), n); }
    }
    return null;
  }

  // Walk back along the search, take the cells, and return runs of points with the layer they are on
  function trace(s, net) {
    const cells = [];
    for (; s !== -1; s = from[s]) cells.push(Math.floor(s / 9));
    cells.reverse();
    const runs = []; let run = null;
    cells.forEach((c, k) => {
      owner[c] = net;
      const back = c >= N, p = place(c % N);
      if (!run || run.back !== back) runs.push(run = { back, pts: [] });
      const q = run.pts, n = q.length;
      if (n > 1 && Math.abs((q[n - 1][0] - q[n - 2][0]) * (p[1] - q[n - 1][1]) - (q[n - 1][1] - q[n - 2][1]) * (p[0] - q[n - 1][0])) < 1e-6) q[n - 1] = p;
      else q.push(p);
    });
    return runs;
  }
  return { block, claim, route };
}
