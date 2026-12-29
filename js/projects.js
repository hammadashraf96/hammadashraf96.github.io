// The project bay: pick a part and it opens in its own colours. A link such as projects.html#utter opens that one.
import { pick } from "./site.js";
const bay = document.getElementById("bay");
const tabs = pick(bay, { hash: true, label: (item) => { const f = document.createDocumentFragment(), i = new Image(68, 68), s = document.createElement("span"); i.src = `img/parts/${item.id}.webp`; i.alt = ""; i.loading = "lazy"; s.textContent = item.dataset.name; f.append(i, s); return f; },
  onPick: (item, k, asked) => { const b = document.getElementById(`${item.id}-tab`); if (asked && b && innerWidth < 960) b.parentElement.scrollTo({ left: b.offsetLeft - b.parentElement.clientWidth / 2 + b.offsetWidth / 2, behavior: "smooth" }); } });
const filters = [...document.querySelectorAll("[data-filter]")];
filters.forEach((b) => b.addEventListener("click", () => {
  filters.forEach((x) => x.setAttribute("aria-pressed", x === b)); const f = b.dataset.filter; tabs.tabs.forEach((t, k) => { t.hidden = f !== "all" && !tabs.items[k].dataset.tags.split(" ").includes(f); });
  if (tabs.tabs[tabs.at].hidden) tabs.open(tabs.tabs.findIndex((t) => !t.hidden), true);
}));
const first = tabs.tabs[tabs.at]; if (innerWidth < 960 && location.hash) first.parentElement.scrollLeft = first.offsetLeft - first.parentElement.clientWidth / 2 + first.offsetWidth / 2;
