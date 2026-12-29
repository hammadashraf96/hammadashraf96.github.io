// Shared by every page: tabs, copy buttons, the year and which way the page change goes.
export const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
export const css = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

// A canvas that knows its size in page pixels and is redrawn only while it is on screen.
// draw(g, w, h, seconds) returns false once nothing moves any more; wake() starts it again.
export function screen(canvas, draw) {
  const g = canvas.getContext("2d"); let w = 0, h = 0, raf = 0, seen = false, t = 0, last = 0;
  const frame = (now) => { t += Math.min(.05, (now - last) / 1000 || 0); last = now; const more = draw(g, w, h, t); raf = more !== false && !still && seen && !document.hidden ? requestAnimationFrame(frame) : 0; };
  const wake = () => { if (!w) return; if (still) { cancelAnimationFrame(raf); last = performance.now(); raf = requestAnimationFrame(frame); } else if (!raf && seen && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); } };
  new ResizeObserver(() => { const r = canvas.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2); if (!r.width) return; w = r.width; h = r.height; canvas.width = Math.round(w * d); canvas.height = Math.round(h * d); g.setTransform(d, 0, 0, d, 0, 0); draw(g, w, h, t); wake(); }).observe(canvas);
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; wake(); }).observe(canvas);
  document.addEventListener("visibilitychange", wake);
  return wake;
}
export function graticule(g, w, h, nx, ny) {
  g.clearRect(0, 0, w, h); g.lineWidth = 1; g.strokeStyle = "rgba(255,255,255,.085)"; g.beginPath();
  for (let i = 1; i < nx; i++) { const x = Math.round(i * w / nx) + .5; g.moveTo(x, 0); g.lineTo(x, h); }
  for (let j = 1; j < ny; j++) { const y = Math.round(j * h / ny) + .5; g.moveTo(0, y); g.lineTo(w, y); }
  g.stroke();
}
// A trace the way a scope shows it: a soft wide pass under a thin bright one
export function trace(g, points, color, width = 2, dim = 1) {
  g.lineJoin = g.lineCap = "round"; g.strokeStyle = color; g.beginPath(); points.forEach(([x, y], k) => g[k ? "lineTo" : "moveTo"](x, y));
  g.globalAlpha = .2 * dim; g.lineWidth = width * 3.4; g.stroke(); g.globalAlpha = dim; g.lineWidth = width; g.stroke(); g.globalAlpha = 1;
}

// Tabs: the children of a box that carry data-name each open behind their own button. Without this script they all simply show.
export function pick(box, { label = (item) => document.createTextNode(item.dataset.name), into = box, onPick = () => {}, hash = false } = {}) {
  const items = [...box.children].filter((c) => c.dataset.name), list = document.createElement("div");
  list.className = "tabs"; list.setAttribute("role", "tablist"); list.setAttribute("aria-label", box.dataset.pick);
  const tabs = items.map((item, k) => {
    const b = document.createElement("button"); item.id ||= `${box.id || "pick"}-${k + 1}`; b.type = "button"; b.className = "tab"; b.id = `${item.id}-tab`; b.append(label(item, k));
    b.setAttribute("role", "tab"); b.setAttribute("aria-controls", item.id); item.setAttribute("role", "tabpanel"); item.setAttribute("aria-labelledby", b.id); item.tabIndex = -1;
    b.addEventListener("click", () => open(k, true)); return b;
  });
  let at = -1;
  function open(k, asked = false) {
    if (k === at || !items[k]) return; at = k;
    tabs.forEach((b, i) => { b.setAttribute("aria-selected", i === k); b.tabIndex = i === k ? 0 : -1; items[i].hidden = i !== k; });
    if (asked && hash) history.replaceState(null, "", `#${items[k].id}`);
    onPick(items[k], k, asked);
  }
  list.addEventListener("keydown", (e) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key], shown = tabs.filter((b) => !b.hidden); if (!step && e.key !== "Home" && e.key !== "End") return;
    e.preventDefault(); const i = shown.indexOf(document.activeElement), b = step ? shown[(i + step + shown.length) % shown.length] : shown[e.key === "Home" ? 0 : shown.length - 1]; open(tabs.indexOf(b), true); b.focus();
  });
  tabs.forEach((b) => list.append(b)); into.prepend(list);
  const wanted = () => items.findIndex((i) => `#${i.id}` === location.hash); if (hash) addEventListener("hashchange", () => { const k = wanted(); if (k >= 0) open(k); });
  open(Math.max(0, hash ? wanted() : 0));
  return { open, tabs, items, list, get at() { return at; } };
}

document.querySelectorAll("[data-copy]").forEach((b) => b.addEventListener("click", async () => {
  const was = b.textContent; try { await navigator.clipboard.writeText(b.dataset.copy); b.textContent = "Copied"; } catch { b.textContent = "Couldn’t copy"; }
  setTimeout(() => { b.textContent = was; }, 1600);
}));
document.querySelectorAll("[data-year]").forEach((e) => { e.textContent = new Date().getFullYear(); });

// The camera crosshair over the portrait
document.querySelectorAll(".vision").forEach((v) => {
  const out = v.querySelector("output"); v.addEventListener("pointermove", (e) => { const r = v.getBoundingClientRect(), x = Math.min(78, Math.max(2, (e.clientX - r.left) / r.width * 100)), y = Math.min(98, Math.max(8, (e.clientY - r.top) / r.height * 100)); v.style.setProperty("--x", `${x}%`); v.style.setProperty("--y", `${y}%`); out.textContent = `X ${x.toFixed(1)}  Y ${y.toFixed(1)}`; });
});
