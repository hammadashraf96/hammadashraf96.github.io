// The front page: the board, the strip that reads it, and the round it makes by itself until someone takes over.
import { still, screen, graticule, trace, css } from "./site.js";
import { SIGNALS } from "./signals.js";

const bench = document.querySelector(".bench"), canvas = bench.querySelector(".board"), stage = bench.querySelector(".stage"), read = bench.querySelector(".readout"), tag = bench.querySelector(".tag");
const list = Object.fromEntries([...bench.querySelectorAll(".plain li")].map((li) => [li.dataset.part, li]));
const say = { ref: read.querySelector(".ref"), name: read.querySelector("h2 a"), line: read.querySelector("p:not(.ref)") }, playing = read.querySelector("[data-key=play]");
let signal = null, since = 0, clock = 0, board = null, run = !still, timer = 0;

const wake = screen(read.querySelector("canvas"), (g, w, h, t) => {
  clock = t; graticule(g, w, h, 10, 4); const on = signal ? Math.min(1, (t - since) * 1.6 + (still ? 1 : 0)) : 0, pts = [];
  for (let x = 0; x <= w; x += 1.5) { const live = x / w <= on; pts.push([x, h / 2 - (signal && live ? SIGNALS[signal](x / w, still ? 1 : t) : 0) * h * .36]); }
  trace(g, pts, css("--ch1"), 1.8, signal ? 1 : .5);
});
const next = (ms) => { clearTimeout(timer); if (run) timer = setTimeout(() => board.next(), ms); };
const hold = (yes) => { run = !yes; playing.setAttribute("aria-label", yes ? "Go round the board by itself" : "Stop going round"); playing.querySelector(".p").hidden = yes; playing.querySelector(".g").hidden = !yes; if (yes) clearTimeout(timer); else next(400); };

function pointed(part) {
  const li = list[part.id], a = li.querySelector("a"); signal = null; tag.textContent = part.name;
  say.ref.textContent = part.ref; say.name.textContent = part.name; say.name.href = a.href; say.line.textContent = li.querySelector("span").textContent;
}
function follow() { const narrow = canvas.clientWidth < 900; tag.classList.toggle("on", narrow); if (!narrow || board.active < 0) return; const [x, y] = board.place(board.active), w = tag.offsetWidth; tag.style.transform = `translate(${Math.min(canvas.clientWidth - w - 8, Math.max(8, x - w / 2)).toFixed(1)}px, ${(y - 58).toFixed(1)}px)`; }

async function start() {
  bench.classList.add("wait");
  try {
    const { mount } = await import("../board/board.js");
    board = await mount(canvas, stage, { still, onPoint: pointed, onReach: (part) => { signal = part.signal; since = clock; wake(); next(4600); }, onFrame: () => board && follow(), onOpen: (part) => { location.href = list[part.id].querySelector("a").href; } });
    bench.classList.replace("wait", "on"); board.fit(); setTimeout(() => { if (board.active < 0) board.go(3); }, still ? 0 : 900);
    canvas.addEventListener("boardlost", () => bench.classList.remove("on"));
    const mine = () => { if (run) hold(true); }; let entered = 0;
    canvas.addEventListener("pointermove", (e) => { if (e.pointerType === "mouse" && ++entered > 4) mine(); }); canvas.addEventListener("pointerdown", mine);
    read.addEventListener("click", (e) => { const k = e.target.closest("[data-key]")?.dataset.key; if (!k) return; if (k === "play") hold(run); else { mine(); board.next(k === "next" ? 1 : -1); } });
    Object.entries(list).forEach(([id, li]) => li.querySelector("a").addEventListener("focus", () => { mine(); board.go(board.parts.findIndex((p) => p.id === id)); }));
    hold(still); clearTimeout(timer);
  } catch (e) { bench.classList.remove("wait"); console.info("The board needs WebGL 2; showing the list instead.", e.message); }
}
start();
