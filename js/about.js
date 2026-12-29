// One line, drawn without lifting the pen: a probe, the signal it picks up, five whys down to the cause, a script, and the database at the end.
import { pick } from "./site.js";
const wave = Array.from({ length: 61 }, (_, k) => `L${(205 + k * 3.1).toFixed(1)} ${(150 - 58 * Math.sin(k / 60 * Math.PI * 4)).toFixed(1)}`).join("");
const LINE = [
  "M60 150L51 112V80L30 60V22H90V60L69 80V112L60 150H150",
  `H205${wave}H415`,
  "V44H446V72H477V100H508V128H539V156H570V184A14 14 0 1 0 584 198A14 14 0 0 0 570 184A14 14 0 0 1 584 198H590V150H625",
  "H640V92A12 12 0 0 1 652 80H748A12 12 0 0 1 760 92V178A12 12 0 0 1 748 190H652A12 12 0 0 1 640 178V150H664L690 128L664 106L690 128L664 150H725H790",
  "H835V74A55 17 0 0 1 945 74A55 17 0 0 1 835 74V186A55 17 0 0 0 945 186V74V111A55 17 0 0 1 835 111V148A55 17 0 0 0 945 148",
];
const box = document.getElementById("path"), svg = box.querySelector("svg"), NS = "http://www.w3.org/2000/svg";
const path = (d, c) => { const p = document.createElementNS(NS, "path"); p.setAttribute("d", d); p.setAttribute("class", c); svg.append(p); return p; };
path(LINE.join(""), "wire"); const live = path(LINE.join(""), "live"), ends = LINE.map((_, k) => { live.setAttribute("d", LINE.slice(0, k + 1).join("")); return live.getTotalLength(); }); live.setAttribute("d", LINE.join(""));
const stops = pick(document.getElementById("stops"), { onPick: (_, k) => { box.style.setProperty("--at", k); live.style.strokeDasharray = `${k === LINE.length - 1 ? ends[k] + 5 : ends[k]} 9999`; } });
stops.list.classList.add("stops"); live.getBoundingClientRect(); live.style.transition = "stroke-dasharray .7s cubic-bezier(.4, 0, .2, 1)";
svg.addEventListener("click", (e) => { const r = svg.getBoundingClientRect(); stops.open(Math.min(4, Math.floor((e.clientX - r.left) / r.width * 5)), true); });
pick(document.getElementById("me"));
