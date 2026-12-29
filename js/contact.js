// The contact form, and what you type as it would look on a wire: a start bit, eight data bits (lowest first), a stop bit.
import { screen, graticule, trace, css, still } from "./site.js";

/* ---------- Settings for the form (EmailJS) ----------
   From https://dashboard.emailjs.com: serviceId is under Email Services, templateId under Email Templates, publicKey under Account.
   The template's Subject is {{subject}}; its body can use {{from_name}}, {{from_email}}, {{subject}}, {{topic}} (the subject without the prefix) and {{message}}. Set Reply-To to {{from_email}}.
   The public key is meant to be seen in the browser. If any of the three is empty, the form opens the visitor's email app instead. */
const EMAILJS = { serviceId: "service_gq1458w", templateId: "contacthammad", publicKey: "bmRPBZ7IgVQGrJv_w" };
const PREFIX = "GITHUB-Portfolio: ", EMAIL = "hammadashraf96@gmail.com";

const form = document.getElementById("contact-form"), said = document.getElementById("form-status"), btn = document.getElementById("send-btn");
let sent = [], pos = 0, leaving = 0;
const bits = (c) => { const v = new TextEncoder().encode(c)[0] ?? 0; return [0, ...Array.from({ length: 8 }, (_, k) => (v >> k) & 1), 1]; };
const wake = screen(document.getElementById("wire"), (g, w, h, t) => {
  const cw = Math.max(96, Math.min(150, w / 4.2)), text = sent.length ? sent : [..."HELLO"], goal = Math.max(0, text.length * cw - w * .86);
  pos = still ? goal : pos + (goal + leaving * w * 1.6 - pos) * .1; graticule(g, w, h, 10, 5); const hi = h * .3, lo = h * .62, pts = [[-9, hi]]; g.textAlign = "center"; g.textBaseline = "middle";
  text.forEach((c, n) => { const x0 = n * cw + 12 - pos; if (x0 > w + cw || x0 < -cw * 2) return; const bw = cw * .92 / 10; bits(c).forEach((b, k) => { const x = x0 + k * bw, y = b ? hi : lo; pts.push([x, pts.at(-1)[1]], [x, y], [x + bw, y]); if (k && k < 9) { g.font = `400 ${Math.min(12, bw * 1.1)}px ${css("--mono")}`; g.fillStyle = "rgba(232,235,238,.62)"; g.fillText(b, x + bw / 2, h * .73); } }); pts.push([x0 + cw, hi]); g.font = `700 17px ${css("--mono")}`; g.fillStyle = sent.length ? css("--ch1") : "rgba(232,235,238,.62)"; g.fillText(c === " " ? "␣" : c === "\n" ? "↵" : c, x0 + cw * .46, h * .88); g.strokeStyle = "rgba(255,255,255,.2)"; g.lineWidth = 1; g.beginPath(); g.moveTo(x0, h * .16); g.lineTo(x0, h * .94); g.stroke(); });
  pts.push([w + 9, hi]); trace(g, pts, css("--ch1"), 2.2, sent.length ? 1 : .55); return Math.abs(goal + leaving * w * 1.6 - pos) > .3;
});
form.addEventListener("input", (e) => { const el = e.target; el.classList.remove("bad"); el.removeAttribute("aria-invalid"); if (said.classList.contains("err")) tell(""); if (el.name !== "email" && el.name !== "company_website") { sent = [...el.value].slice(-60); leaving = 0; wake(); } });

const tell = (msg, cls = "") => { said.textContent = msg; said.className = `said ${cls}`; };
// A link can fill in the subject, e.g. contact.html?subject=Permission%20for%20Linework
const topic = new URLSearchParams(location.search).get("subject"); if (topic && !form.elements.subject.value) { form.elements.subject.value = topic.replace(/\s+/g, " ").trim().slice(0, 150); sent = [...form.elements.subject.value].slice(-60); wake(); }

form.addEventListener("submit", async (e) => {
  e.preventDefault(); const d = Object.fromEntries([...new FormData(form)].map(([k, v]) => [k, v.trim()])); if (d.company_website) return; // only bots fill the hidden field
  const wrong = [...form.querySelectorAll("[required]")].filter((el) => { const ok = el.value.trim() && (el.type !== "email" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(el.value.trim())); el.classList.toggle("bad", !ok); el.setAttribute("aria-invalid", !ok); return !ok; });
  if (wrong.length) { tell(wrong[0].type === "email" && wrong[0].value ? "That email address doesn’t look right." : "Please fill in the marked fields.", "err"); wrong[0].focus(); return; }
  const subject = PREFIX + d.subject;
  if (!EMAILJS.serviceId || !EMAILJS.templateId || !EMAILJS.publicKey) { location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(`${d.message}\n\n${d.name} <${d.email}>`)}`; tell("Opening your email app."); return; }
  btn.disabled = true; btn.textContent = "Sending"; tell("");
  try {
    const res = await fetch("https://api.emailjs.com/api/v1.0/email/send", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ service_id: EMAILJS.serviceId, template_id: EMAILJS.templateId, user_id: EMAILJS.publicKey, template_params: { subject, topic: d.subject, from_name: d.name, from_email: d.email, reply_to: d.email, message: d.message } }) });
    if (!res.ok) throw new Error(await res.text());
    form.reset(); leaving = 1; wake(); tell("Your message arrived. I’ll reply by email.", "ok");
  } catch (err) { console.error("Contact form:", err); tell(`That didn’t send. Please email me at ${EMAIL}.`, "err"); }
  finally { btn.disabled = false; btn.textContent = "Send message"; }
});
