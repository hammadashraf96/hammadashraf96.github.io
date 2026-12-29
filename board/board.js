// The board under test: thirteen projects soldered to one circuit board, and two flying probes that go to whichever you point at.
// Everything is made here in the page: the parts (parts.js), the copper between them (wires.js, found by wire.mjs) and the light. No library.
import { Mesh, STRIDE, mat } from "./mesh.js";
import { WIRES } from "./wires.js";
import { PARTS, FILL, BOARD, filler, labels } from "./parts.js";

const { w: BW, d: BD } = BOARD, FLOOR = -.62;
const mono = '"B612 Mono", ui-monospace, monospace';
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, smooth = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };

/* ---------- Shaders ---------- */
const VERT = `#version 300 es
layout(location=0) in vec3 aPos; layout(location=1) in vec3 aNor; layout(location=2) in vec3 aCol; layout(location=3) in vec3 aMat; layout(location=4) in vec2 aUv;
uniform mat4 uView, uSun; uniform vec3 uMove, uSize;
out vec3 vPos, vNor, vCol; out vec2 vUv, vMr; flat out float vPart; out vec4 vSun;
void main(){ vec3 p = aPos * uSize + uMove; vPos = p; vNor = aNor; vCol = aCol; vMr = aMat.xy; vPart = aMat.z; vUv = aUv; vSun = uSun * vec4(p + aNor * .012, 1.); gl_Position = uView * vec4(p, 1.); }`;
const FRAG = `#version 300 es
precision highp float; precision highp sampler2DShadow;
in vec3 vPos, vNor, vCol; in vec2 vUv, vMr; flat in float vPart; in vec4 vSun;
uniform sampler2D uCopper, uUnder, uNets, uLabels; uniform sampler2DShadow uShade;
uniform vec3 uEye, uLight; uniform vec2 uTexel; uniform float uActive, uTime, uGrow, uPulse, uFloor;
out vec4 frag;
const vec2 P[12] = vec2[](vec2(-.33,-.41),vec2(-.84,-.07),vec2(-.7,.46),vec2(-.2,.62),vec2(.96,-.19),vec2(.47,-.48),vec2(.52,.77),vec2(.19,-.89),vec2(.51,.06),vec2(.9,.41),vec2(-.32,-.93),vec2(-.79,-.6));
float shade(float r, float b){ vec3 q = vSun.xyz / vSun.w * .5 + .5; float s = 0.; float a = fract(52.98 * fract(dot(gl_FragCoord.xy, vec2(.0671, .00584)))) * 6.283; mat2 m = mat2(cos(a), sin(a), -sin(a), cos(a)); for (int i = 0; i < 12; i++) s += texture(uShade, vec3(q.xy + m * P[i] * r, q.z - b)); return max(s / 12., step(.5, max(abs(q.x - .5), abs(q.y - .5)))); }
// The room the metal reflects: a pale wall, a dark bench and two long lamps
vec3 room(vec3 d, float r){ float e = .02 + r * .55; vec3 c = mix(vec3(.07,.075,.085), vec3(.42,.44,.47), smoothstep(-.25 - e, .55 + e, d.y));
  float a = smoothstep(.1 + e, 0., abs(d.x * .8 + d.z * .55 - .42) - .16) * smoothstep(-.1, .5, d.y), b = smoothstep(.08 + e, 0., abs(d.z - .62 * d.x + .18) - .08) * smoothstep(0., .5, d.y);
  return c + vec3(1.9,1.88,1.8) * a * (1. - r * .7) + vec3(1.2,1.3,1.45) * b * (1. - r * .7); }
void main(){
  vec3 n = normalize(vNor), v = normalize(uEye - vPos), base = vCol, glow = vec3(0.); float metal = vMr.x, rough = vMr.y, open = 1.;
  if (vPart > 252.5 && vPart < 253.5) { // the bench: only the shadow shows
    float s = 1. - shade(.011, .006), e = length(max(abs(vPos.xz - vec2(0., .1)) - vec2(4.6, 3.6), 0.)); float a = max(s * .34, .26 * exp(-e * 2.1)); a *= smoothstep(9.5, 4.5, length(vPos.xz * vec2(.72, 1.)));
    frag = vec4(vec3(.10,.11,.14) * a, a); return; }
  if (vPart > 254. && n.y > .9) { // the board: what the maps say
    vec2 u = vUv, px = 1. / vec2(textureSize(uCopper, 0)); vec4 c = texture(uCopper, u), g = texture(uUnder, u), t = texture(uNets, u);
    float id = floor(t.r * 255. / 16. + .5), along = t.g, grown = smoothstep(0., .04, uGrow * 1.06 - along), tr = c.b * mix(.0, 1., t.b > .5 ? grown : uGrow);
    vec3 ha = texture(uCopper, u + vec2(px.x * 1.5, 0.)).rgb, hb = texture(uCopper, u + vec2(0., px.y * 1.5)).rgb; vec3 k = vec3(.9, .7, .8);
    n = normalize(vec3(dot(c.rgb - ha, k), 3.2, dot(c.rgb - hb, k)));
    vec3 mask = mix(vec3(.36,.006,.015), vec3(.13,.001,.006), g.r); mask = mix(mask, vec3(.55,.026,.032), tr);
    base = mix(mask, vec3(.86,.86,.83), c.g); base = mix(base, vec3(.95,.66,.27), c.r); base = mix(base, vec3(.02), g.b);
    metal = c.r * (1. - g.b); rough = mix(mix(.3, .75, c.g), .24, c.r); open = 1. - g.g * .72;
    if (t.b > .5 && abs(id - uActive) < .5) { float q = fract(along * 1.15 - uTime * .55), w = smoothstep(.0, .05, q) * smoothstep(.34, .05, q); glow = vec3(1.,.74,.30) * c.b * (w * 1.9 + .3) * uPulse; } }
  else if (vUv.x >= 0.) { vec4 l = texture(uLabels, vUv); base = mix(base, l.rgb * l.rgb, l.a); metal *= 1. - l.a; if (vPart < 252. && rough < .1) glow = l.rgb * l.a * .5; rough = mix(rough, max(rough, .4), l.a); }
  float nl = max(dot(n, uLight), 0.), nv = max(dot(n, v), .02), s = nl > 0. ? shade(.0022, .0012) : 0.;
  vec3 h = normalize(uLight + v), f0 = mix(vec3(.045), base, metal); float a = rough * rough, nh = max(dot(n, h), 0.), d = nh * nh * (a * a - 1.) + 1., D = a * a / (3.1416 * d * d), k = a * .5, G = .25 / ((nl * (1. - k) + k) * (nv * (1. - k) + k));
  vec3 F = f0 + (1. - f0) * pow(1. - max(dot(h, v), 0.), 5.);
  vec3 sun = vec3(1.,.975,.93) * 2.55, sky = mix(vec3(.40,.41,.44), vec3(.92,.95,1.), n.y * .5 + .5);
  vec3 col = (base * (1. - metal) * .3183 * 1.35 + min(D, 60.) * G * F * mix(.22, 1., metal)) * sun * nl * s;
  col += base * (1. - metal) * sky * .5 * open;
  vec3 r = reflect(-v, n); vec4 q = rough * vec4(-1., -.0275, -.572, .022) + vec4(1., .0425, 1.04, -.04); float z = min(q.x * q.x, exp2(-9.28 * nv)) * q.x + q.y; vec2 ab = vec2(-1.04, 1.04) * z + q.zw;
  col += room(r, rough) * (f0 * ab.x + ab.y) * mix(open, 1., .3) * mix(.55, 1., s) * mix(vPart > 254. ? .62 : 1., 1.4, metal) + glow;
  col = max(col - .004, 0.) * 1.18; col = (col * (2.51 * col + .03)) / (col * (2.43 * col + .59) + .14); frag = vec4(pow(col, vec3(.4545)), 1.);
}`;
const DEPTH = `#version 300 es
precision mediump float; void main(){}`;

/* ---------- Small matrix maths ---------- */
const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; };
const norm = (v) => { const l = Math.hypot(...v); return v.map((x) => x / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const look = (eye, to) => { const z = norm(eye.map((v, k) => v - to[k])), x = norm(cross([0, 1, 0], z)), y = cross(z, x); return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, eye), -dot(y, eye), -dot(z, eye), 1]); };
const lens = (f, aspect, near, far, sx, sy) => new Float32Array([f / aspect, 0, 0, 0, 0, f, 0, 0, -sx, -sy, (far + near) / (near - far), -1, 0, 0, 2 * far * near / (near - far), 0]);
const flat = (w, h, near, far) => new Float32Array([1 / w, 0, 0, 0, 0, 1 / h, 0, 0, 0, 0, -2 / (far - near), 0, 0, 0, -(far + near) / (far - near), 1]);

/* ---------- The board itself: parts, copper, print ---------- */
function build(size) {
  const sheet = labels(mono), m = new Mesh(), pads = [];
  PARTS.forEach((p, k) => {
    m.part = k + 1; m.save().move(p.x, 0, p.z);
    const own = p.build(m, sheet.map).map((q) => ({ ...q, x: q.x + p.x, z: q.z + p.z, part: k }));
    m.restore(); p.pads = own; pads.push(...own);
    p.points = p.tp.map(([x, z]) => ({ x: x + p.x, z: z + p.z, w: .19, d: .19, r: 1, part: k, tp: true })); pads.push(...p.points);
  });
  m.part = 200; const loose = FILL.map((f) => filler(m, f)); loose.forEach((q) => pads.push(...q));

  // Slab, screws, standoffs and the bench
  m.part = 255; const ring = [], R = BOARD.r, fr4 = mat("#c8a95c", .8), hw = BW / 2, hd = BD / 2;
  [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]].forEach(([a, b, q]) => { for (let k = 0; k <= 8; k++) { const t = (q + k / 8) * Math.PI / 2; ring.push([a * (hw - R) + Math.cos(t) * R, b * (hd - R) + Math.sin(t) * R]); } });
  const mid = m.vert(0, 0, 0, 0, 1, 0, fr4, .5, .5), rim = ring.map(([x, z]) => m.vert(x, 0, z, 0, 1, 0, fr4, x / BW + .5, z / BD + .5));
  rim.forEach((r, k) => m.i.push(mid, rim[(k + 1) % rim.length], r));
  m.part = 254; ring.forEach(([x, z], k) => { const [a, b] = ring[(k + 1) % ring.length], l = Math.hypot(a - x, b - z) || 1, nx = (b - z) / l, nz = -(a - x) / l; m.quad(m.vert(x, 0, z, nx, 0, nz, fr4), m.vert(a, 0, b, nx, 0, nz, fr4), m.vert(a, -BOARD.h, b, nx, 0, nz, fr4), m.vert(x, -BOARD.h, z, nx, 0, nz, fr4)); });
  const screws = [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => [a * (hw - .33), b * (hd - .33)]), steel = mat("#d3d6da", .28, 1);
  screws.forEach(([x, z]) => { m.at(x, .005, z, (q) => q.lathe([[.2, 0, 0], [.2, .05, 0], [.15, .1, 0], [.09, .11, 1], [.09, .05, 1], [0, .05, 1]], steel, 32)); m.at(x, FLOOR, z, (q) => q.lathe([[.15, 0, 1], [.15, .46, 1]], steel, 24)); });

  // The gantry the probes ride on
  m.part = 201; const rail = mat("#34373d", .42, .4), dark = mat("#1c1e22", .5);
  m.at(0, 1.3, -4.9, (q) => q.box(11.4, .34, .34, rail, .04)); m.at(0, 1.4, -4.715, (q) => q.box(11.3, .05, .03, dark)); m.at(0, 1.52, -4.715, (q) => q.box(11.3, .05, .03, dark));
  for (const s of [-1, 1]) m.at(s * 5.7, FLOOR, -4.9, (q) => q.box(.46, 2.32, .6, dark, .08));
  m.part = 253; const fl = [[-24, -16], [24, -16], [24, 16], [-24, 16]].map(([x, z]) => m.vert(x, FLOOR, z, 0, 1, 0, dark)); m.quad(...fl);

  // Paint the maps. Copper: gold, print, traces. Under: gaps, contact shade, holes. Nets: whose wire it is and how far along
  const px = size / BW, H = Math.round(BD * px), page = () => { const c = document.createElement("canvas"); c.width = size; c.height = H; const g = c.getContext("2d"); g.fillStyle = "#000"; g.fillRect(0, 0, size, H); g.setTransform(px, 0, 0, px, size / 2, H / 2); g.lineCap = g.lineJoin = "round"; return g; };
  const cu = page(), un = page(), ne = page(); cu.globalCompositeOperation = un.globalCompositeOperation = "lighter";
  const line = (g, pts, w, c) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); pts.forEach(([x, z], k) => g[k ? "lineTo" : "moveTo"](x, z)); g.stroke(); };
  const land = (g, p, grow, c) => { g.fillStyle = c; g.beginPath(); if (p.r) g.arc(p.x, p.z, p.w / 2 + grow, 0, 7); else g.roundRect(p.x - p.w / 2 - grow, p.z - p.d / 2 - grow, p.w + grow * 2, p.d + grow * 2, .02 + grow); g.fill(); };
  un.globalCompositeOperation = "lighten";
  for (const [part, ...packed] of WIRES) {
    const runs = packed.map(([back, ...n]) => ({ back, pts: Array.from({ length: n.length / 2 }, (_, k) => [n[k * 2] / 100, n[k * 2 + 1] / 100]) })); let total = 0, gone = 0; const len = (q) => q.reduce((s, p, k) => s + (k ? Math.hypot(p[0] - q[k - 1][0], p[1] - q[k - 1][1]) : 0), 0); runs.forEach((s) => total += len(s.pts));
    runs.forEach((run, k) => {
      if (!run.back) {
        line(un, run.pts, .125, "#f00"); cu.globalCompositeOperation = "lighten"; line(cu, run.pts, .056, "#00f");
        for (let i = 1; i < run.pts.length; i++) { const [x0, z0] = run.pts[i - 1], [x1, z1] = run.pts[i], l = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.ceil(l / .09)); for (let s = 0; s < n; s++) { ne.strokeStyle = `rgb(${(part + 1) * 16} ${Math.round(clamp((gone + l * (s + .5) / n) / total) * 255)} 255)`; ne.lineWidth = .12; ne.beginPath(); ne.moveTo(mix(x0, x1, s / n), mix(z0, z1, s / n)); ne.lineTo(mix(x0, x1, (s + 1) / n), mix(z0, z1, (s + 1) / n)); ne.stroke(); } gone += l; }
      } else gone += len(run.pts);
      if (k) { const [x, z] = run.pts[0]; un.fillStyle = "#f00"; un.beginPath(); un.arc(x, z, .1, 0, 7); un.fill(); cu.fillStyle = "#00f"; cu.beginPath(); cu.arc(x, z, .07, 0, 7); cu.fill(); un.fillStyle = "#00f"; un.beginPath(); un.arc(x, z, .026, 0, 7); un.fill(); }
    });
  }
  for (const p of pads) { land(un, p, .035, "#f00"); land(cu, p, 0, "#f00"); }
  for (const [x, z] of screws) land(cu, { x, z, w: .56, r: 1 }, 0, "#f00");
  // Soft shade where a part meets the board
  un.save(); un.shadowColor = "#0f0"; un.shadowBlur = .16 * px; un.shadowOffsetX = size * 2; un.fillStyle = "#0f0"; un.setTransform(px, 0, 0, px, size / 2 - size * 2, H / 2);
  for (const p of PARTS) { un.beginPath(); if (p.id === "daylong" || p.id === "utter" || p.id === "human-snap-tracker") un.arc(p.x, p.z, p.w * .43, 0, 7); else un.rect(p.x - p.w * .44, p.z - p.d * .44, p.w * .88, p.d * .88); un.fill(); } un.restore();
  // Silkscreen: names, part numbers, test-point rings, the title in the corner
  cu.globalCompositeOperation = "lighten"; const say = (t, x, z, s, al = "center", wt = 700) => { cu.font = `${wt} ${s}px ${mono}`; cu.textAlign = al; cu.textBaseline = "middle"; cu.fillStyle = "#0f0"; cu.save(); cu.translate(x, z); cu.scale(.01, .01); cu.font = `${wt} ${s * 100}px ${mono}`; cu.fillText(t, 0, 0); cu.restore(); };
  for (const p of PARTS) {
    say(p.print, p.x + p.silk[0], p.z + p.silk[1], .165, p.silk[2]);
    cu.strokeStyle = "#0f0"; cu.lineWidth = .022; for (const t of p.points) { cu.beginPath(); cu.arc(t.x, t.z, .165, 0, 7); cu.stroke(); }
  }
  for (const [kind, x, z, t] of FILL) { cu.strokeStyle = "#0f0"; cu.lineWidth = .018; const a = kind === "x" || kind === "l" ? [.42, kind === "l" ? .38 : .22] : [.26, .15], [w, d] = t ? [a[1], a[0]] : a; for (const s of [-1, 1]) { cu.beginPath(); if (t) { cu.moveTo(x + s * w, z - d * .5); cu.lineTo(x + s * w, z + d * .5); } else { cu.moveTo(x - w * .5, z + s * d); cu.lineTo(x + w * .5, z + s * d); } cu.stroke(); } }
  return { mesh: m.data(), sheet: sheet.canvas, copper: cu.canvas, under: un.canvas, nets: ne.canvas };
}

// The moving pieces, each around its own origin
function movers() {
  const out = {}, make = (name, f) => { const m = new Mesh(); m.part = 202; f(m); out[name] = m.data(); };
  const body = mat("#eceded", .38), dark = mat("#222429", .45), steel = mat("#d8dbdf", .2, 1), red = mat("#c4141f", .4), gold = mat("#e9b650", .24, 1);
  make("carriage", (m) => m.at(0, 1.18, -4.9, (q) => q.box(.62, .6, .62, body, .07).at(0, .18, .315, (k) => k.box(.3, .2, .02, red, .01))));
  make("arm", (m) => m.at(0, -.06, .5, (q) => q.box(.13, .12, 1, dark)));
  make("head", (m) => { m.at(0, -.2, 0, (q) => q.box(.26, .34, .34, body, .05)); m.at(0, -.09, .172, (q) => q.box(.12, .12, .012, red)); m.at(0, -.42, 0, (q) => q.lathe([[.045, 0, 0], [.085, .06, 0], [.085, .24, 1]], dark, 20)); });
  make("needle", (m) => m.lathe([[.004, 0, 0], [.022, .09, 0], [.026, .5, 0], [.03, .52, 0], [.03, 1, 1]], gold, 14).at(0, .52, 0, (q) => q.lathe([[.04, 0, 1], [.04, .3, 1]], steel, 14)));
  return out;
}

/* ---------- Put it on the page ---------- */
export async function mount(canvas, frame, { still = false, onReach = () => {}, onPoint = () => {}, onOpen = () => {}, onFrame = () => {} } = {}) {
  const gl = canvas.getContext("webgl2", { antialias: true, alpha: true, premultipliedAlpha: true, powerPreference: "high-performance" });
  if (!gl) throw new Error("no webgl2");
  await Promise.race([document.fonts.load(`700 20px ${mono}`), new Promise((r) => setTimeout(r, 1500))]);
  const program = (vs, fs) => { const p = gl.createProgram(); for (const [k, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const h = gl.createShader(k); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); } gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); const u = {}; for (let k = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); k < n; k++) { const a = gl.getActiveUniform(p, k); u[a.name] = gl.getUniformLocation(p, a.name); } return { p, u }; };
  const lit = program(VERT, FRAG), deep = program(VERT, DEPTH);
  const small = Math.min(innerWidth, innerHeight) < 700, made = build(small ? 1536 : 2048);
  const upload = ({ v, i }) => { const vao = gl.createVertexArray(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, v, gl.STATIC_DRAW); [[0, 3, 0], [1, 3, 3], [2, 3, 6], [3, 3, 9], [4, 2, 12]].forEach(([l, n, o]) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, STRIDE * 4, o * 4); }); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, i, gl.STATIC_DRAW); return { vao, n: i.length }; };
  const world = upload(made.mesh), moving = Object.fromEntries(Object.entries(movers()).map(([k, m]) => [k, upload(m)]));
  const aniso = gl.getExtension("EXT_texture_filter_anisotropic");
  const picture = (unit, src, soft = true) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, soft ? gl.LINEAR : gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, soft ? gl.LINEAR_MIPMAP_LINEAR : gl.NEAREST); if (soft) { gl.generateMipmap(gl.TEXTURE_2D); if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 8); } };
  picture(0, made.copper); picture(1, made.under); picture(2, made.nets, false); picture(3, made.sheet);
  const SH = small ? 1536 : 2048, shadow = gl.createTexture(), fb = gl.createFramebuffer(); gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, shadow); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, SH, SH);
  [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(([a, b]) => gl.texParameteri(gl.TEXTURE_2D, a, b));
  gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, shadow, 0); gl.bindFramebuffer(gl.FRAMEBUFFER, null);

  const light = norm([-.62, .9, -.2]), sun = mul(flat(8.2, 7.6, 1, 30), look(light.map((v) => v * 15), [0, 0, 0]));
  const F = 1 / Math.tan(13.5 * Math.PI / 180); // a long lens keeps the board calm
  let W = 1, H = 1, view = null, eye = [0, 0, 0], reach = 20, shift = [0, 0], yaw = -.3, pitch = .86, lean = [0, 0], want = [0, 0], spin = 0, spinV = 0;
  const camera = () => { const a = yaw + lean[0] + spin, b = clamp(pitch + lean[1], .35, 1.35), to = [.1, 0, -.12]; eye = [to[0] + Math.sin(a) * Math.cos(b) * reach, Math.sin(b) * reach, to[2] + Math.cos(a) * Math.cos(b) * reach]; view = mul(lens(F, W / H, reach * .3, reach * 2.4, shift[0], shift[1]), look(eye, to)); };
  const project = (x, y, z) => { const p = [0, 1, 3].map((r) => view[r] * x + view[4 + r] * y + view[8 + r] * z + view[12 + r]); return [(p[0] / p[2] * .5 + .5) * W, (.5 - p[1] / p[2] * .5) * H]; };
  function fit() { // stand back until the board fills the frame it was given
    const c = canvas.getBoundingClientRect(), f = frame.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2); W = c.width; H = c.height;
    canvas.width = Math.round(W * d); canvas.height = Math.round(H * d);
    const keep = [lean, spin]; lean = [0, 0]; spin = 0; shift = [0, 0]; let lo = 8, hi = 90; const pts = []; for (const x of [-5, 5.35]) for (const y of [-.4, .5]) for (const z of [-4, 4]) pts.push([x, y, z]);
    const span = () => { camera(); const q = pts.map((p) => project(...p)), X = q.map((p) => p[0]), Y = q.map((p) => p[1]); return [Math.min(...X), Math.max(...X), Math.min(...Y), Math.max(...Y)]; };
    for (let k = 0; k < 22; k++) { reach = (lo + hi) / 2; const [a, b, t, u] = span(); if (b - a > f.width || u - t > f.height) lo = reach; else hi = reach; }
    reach = hi; const [a, b, t, u] = span(); shift = [((f.left - c.left + f.width / 2) - (a + b) / 2) / W * 2, -((f.top - c.top + f.height / 2) - (t + u) / 2) / H * 2]; [lean, spin] = keep; dirty = true;
  }

  // Two probes. Each lifts, travels along the gantry and comes down on its test point
  const HIGH = .62, probes = [{ x: -2.4, z: -2.6 }, { x: 2.4, z: -2.6 }].map((p) => ({ ...p, y: HIGH, from: null, to: { ...p, y: HIGH }, t0: 0, dur: 1 }));
  let active = -1, reached = true, pulse = 0, grow = still ? 1 : 0, born = performance.now(), dirty = true, time = 0;
  function go(k) {
    if (k === active || !PARTS[k]) return; active = k; reached = false; const now = performance.now(), t = [...PARTS[k].points].sort((a, b) => a.x - b.x);
    probes.forEach((p, i) => { p.from = { x: p.x, y: p.y, z: p.z }; p.to = { x: t[i].x, y: 0, z: t[i].z }; p.t0 = now + i * 70; p.dur = still ? 1 : 380 + 75 * Math.hypot(p.to.x - p.x, p.to.z - p.z); });
    onPoint(PARTS[k], k); dirty = true; wake();
  }
  function step(now, dt) {
    let busy = false;
    for (const p of probes) if (p.from) { const q = clamp((now - p.t0) / p.dur), e = smooth((q - .1) / .72); p.x = mix(p.from.x, p.to.x, e); p.z = mix(p.from.z, p.to.z, e); p.y = q < .5 ? mix(p.from.y, HIGH, smooth(q / .2)) : HIGH * (1 - smooth((q - .78) / .22)); if (q < 1) busy = true; else p.from = null; }
    if (!busy && !reached) { reached = true; onReach(PARTS[active], active); }
    pulse += ((reached && active >= 0 ? 1 : 0) - pulse) * (1 - Math.exp(-dt * 9));
    grow = still ? 1 : clamp((now - born - 250) / 1500); grow = 1 - (1 - grow) ** 2;
    const ease = 1 - Math.exp(-dt * 5); lean = lean.map((v, k) => v + (want[k] - v) * ease); if (!drag) { spinV *= Math.exp(-dt * 3.2); spin += spinV * dt; spin *= Math.exp(-dt * .5); }
    if (reached && active >= 0 && !still) time += dt;
    return busy || grow < 1 || drag || Math.abs(want[0] - lean[0]) + Math.abs(want[1] - lean[1]) > .0004 || Math.abs(spin) > .0006 || (active >= 0 && !still) || pulse < .99 && active >= 0;
  }
  const pieces = (u) => { const draw = (o, mv = [0, 0, 0], sz = [1, 1, 1]) => { gl.uniform3fv(u.uMove, mv); gl.uniform3fv(u.uSize, sz); gl.bindVertexArray(o.vao); gl.drawElements(gl.TRIANGLES, o.n, gl.UNSIGNED_INT, 0); }; draw(world);
    for (const p of probes) { draw(moving.carriage, [p.x, 0, 0]); draw(moving.arm, [p.x, 1.46, -5.6], [1, 1, p.z + 5.6]); draw(moving.head, [p.x, 1.4, p.z]); draw(moving.needle, [p.x, p.y, p.z], [1, 1.06 - p.y, 1]); } };
  function paint() {
    camera(); gl.enable(gl.DEPTH_TEST);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, SH, SH); gl.clear(gl.DEPTH_BUFFER_BIT); gl.useProgram(deep.p); gl.uniformMatrix4fv(deep.u.uView, false, sun); gl.disable(gl.BLEND); pieces(deep.u);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.useProgram(lit.p); const u = lit.u;
    gl.uniformMatrix4fv(u.uView, false, view); gl.uniformMatrix4fv(u.uSun, false, sun); gl.uniform3fv(u.uEye, eye); gl.uniform3fv(u.uLight, light); gl.uniform1i(u.uCopper, 0); gl.uniform1i(u.uUnder, 1); gl.uniform1i(u.uNets, 2); gl.uniform1i(u.uLabels, 3); gl.uniform1i(u.uShade, 4);
    gl.uniform1f(u.uActive, active + 1); gl.uniform1f(u.uTime, still ? .3 : time); gl.uniform1f(u.uGrow, grow); gl.uniform1f(u.uPulse, pulse); pieces(u);
  }

  // Draw only while something moves and the board can be seen
  let raf = 0, last = 0, seen = true, drag = null;
  const frameLoop = (now) => { const dt = Math.min(.05, (now - last) / 1000 || .016); last = now; const more = step(now, dt); paint(); onFrame(); dirty = false; raf = more && seen && !document.hidden ? requestAnimationFrame(frameLoop) : 0; };
  function wake() { if (!raf && seen && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(frameLoop); } }
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) wake(); else { cancelAnimationFrame(raf); raf = 0; } }).observe(canvas);
  document.addEventListener("visibilitychange", wake); new ResizeObserver(() => { fit(); wake(); }).observe(canvas);
  const under = (e) => { const c = canvas.getBoundingClientRect(), x = e.clientX - c.left, y = e.clientY - c.top; let best = -1, far = Infinity; const unit = Math.abs(project(1, 0, 0)[0] - project(0, 0, 0)[0]); PARTS.forEach((p, k) => { const [a, b] = project(p.x, .15, p.z), l = Math.hypot((x - a) / (p.w * .5 + .35), (y - b) / (p.d * .42 + .3)) / unit; if (l < far) { far = l; best = k; } }); return far < 1.25 ? best : -1; };
  canvas.addEventListener("pointermove", (e) => {
    if (drag) { const dx = e.clientX - drag.x; if (Math.abs(dx) > 6) drag.moved = true; if (drag.moved) { spin = clamp(drag.spin + dx * .004, -.9, .9); spinV = (e.movementX || 0) * .06; wake(); } return; }
    if (e.pointerType !== "mouse") return; const c = canvas.getBoundingClientRect(); if (!still) want = [((e.clientX - c.left) / c.width - .5) * -.16, ((e.clientY - c.top) / c.height - .5) * .1]; const k = under(e); canvas.style.cursor = k >= 0 ? "pointer" : "grab"; if (k >= 0) go(k); wake();
  });
  canvas.addEventListener("pointerdown", (e) => { drag = { x: e.clientX, spin, moved: false }; if (e.pointerType === "mouse") canvas.setPointerCapture(e.pointerId); });
  const drop = (e) => { const d = drag; drag = null; if (!d || d.moved || e.type !== "pointerup") return wake(); const k = under(e); if (k < 0) return; if (e.pointerType === "mouse") onOpen(PARTS[k]); else go(k); }; // a mouse has already picked the part by pointing at it
  canvas.addEventListener("pointerup", drop); canvas.addEventListener("pointercancel", drop); canvas.addEventListener("pointerleave", () => { want = [0, 0]; wake(); });
  canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); cancelAnimationFrame(raf); raf = 0; canvas.dispatchEvent(new CustomEvent("boardlost")); });

  fit(); paint(); born = performance.now(); wake();
  return { go, fit: () => { fit(); wake(); }, next: (d = 1) => go((active + d + PARTS.length) % PARTS.length), get active() { return active; }, parts: PARTS, place: (k) => { const p = PARTS[k]; return project(p.x, .5, p.z); }, redraw: () => { dirty = true; wake(); } };
}
