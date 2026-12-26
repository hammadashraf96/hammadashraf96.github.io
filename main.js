/* ==========================================================
   Hammad Ashraf, portfolio scripts
   1. Contact form settings (EmailJS)  ← fill these in
   2. Oscilloscope
   3. Project filters, line drawing, year
   4. Contact form
   ========================================================== */

/* ---------- 1. CONTACT FORM SETTINGS ----------
   From https://dashboard.emailjs.com :
     serviceId  → Email Services → your service ID   (service_xxxxxxx)
     templateId → Email Templates → your template ID (template_xxxxxxx)
     publicKey  → Account → General → Public Key
   In the template set:  Subject = {{subject}}
   Body can use: {{from_name}}, {{from_email}}, {{subject}}, {{topic}} (subject without prefix), {{message}}; set Reply-To = {{from_email}}.
   The public key is meant to be visible in browser code.
   Until all three are filled in, the form falls back to opening the visitor's email app. */
const EMAILJS = {
  serviceId: "service_gq1458w",
  templateId: "contacthammad",
  publicKey: "bmRPBZ7IgVQGrJv_w",
};
const SUBJECT_PREFIX = "GITHUB-Portfolio: ";
const CONTACT_EMAIL = "hammadashraf96@gmail.com";

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- 2. OSCILLOSCOPE ---------- */
(function scope() {
  const canvas = document.getElementById("scope");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const freqEl = document.getElementById("meas-freq");
  const vppEl = document.getElementById("meas-vpp");
  const runBtn = document.getElementById("scope-run");
  // Canvas colours. Safari's canvas ignores oklch() and draws black, so those are converted to rgb() here.
  const probe = document.createElement("span");
  probe.hidden = true; document.body.append(probe);
  function toRgb(c) {
    ctx.fillStyle = "#010203"; ctx.fillStyle = c;
    if (ctx.fillStyle !== "#010203") return c; // the canvas understood it
    const m = c.match(/oklch\(\s*([\d.]+)(%?)\s+([\d.]+)\s+([\d.]+)/);
    if (!m) return c;
    const L = +m[1] / (m[2] ? 100 : 1), C = +m[3], h = +m[4] * Math.PI / 180;
    const a = C * Math.cos(h), b = C * Math.sin(h);
    const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3, mm = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3, s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
    const lin = [4.0767416621 * l - 3.3077115913 * mm + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * mm - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * mm + 1.707614701 * s];
    const v = lin.map((x) => Math.round(255 * Math.min(1, Math.max(0, x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055))));
    return `rgb(${v.join(", ")})`;
  }
  const color = (name) => { probe.style.color = `var(--color-${name})`; return toRgb(getComputedStyle(probe).color); };
  const C = { 1: color("ch1"), 2: color("ch2"), 3: color("ch3"), 4: color("ch4"), grid: color("rule"), cursor: color("mark"), sheet: color("paper") };
  const DIV_X = 10, DIV_Y = 8;
  const TIME_PER_DIV = 0.005; // 5 ms/div, shown in the readout
  const on = { 1: true, 2: true, 3: true, 4: true };

  let w = 0, h = 0, mouseInside = false, active = 1;
  // Each channel has one setting from 0 to 1 that the pointer changes: sine frequency, CAN bit rate, ring frequency, voice pitch
  const pos = { 1: 0.62, 2: 0.5, 3: 0.5, 4: 0.5 }, target = { ...pos };
  const ROW = { 1: 0.42, 2: 0.9, 3: 0.16, 4: 0.7 }; // where each trace sits, as a share of the height
  const NAME = { 1: "Sine frequency", 2: "CAN bit rate", 3: "Ring frequency", 4: "Voice pitch" };
  const nameEl = document.getElementById("meas-name");
  let t = 0, last = 0, raf = 0, visible = true, stopped = reduceMotion;

  // A fixed pseudo-random CAN-style bit pattern
  const bits = [];
  let seed = 7;
  for (let i = 0; i < 256; i++) { seed = (seed * 1103515245 + 12345) & 0x7fffffff; bits.push((seed >> 16) & 1); }
  for (let i = 0; i < 256; i += 32) for (let j = 0; j < 6; j++) bits[i + j] = 1; // recessive gaps between frames

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const r = canvas.getBoundingClientRect();
    w = r.width; h = r.height;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw();
  }

  function graticule() {
    const dx = w / DIV_X, dy = h / DIV_Y;
    ctx.lineWidth = 1; ctx.strokeStyle = C.grid; ctx.globalAlpha = .6;
    ctx.beginPath();
    for (let i = 1; i < DIV_X; i++) { const x = Math.round(i * dx) + .5; ctx.moveTo(x, 0); ctx.lineTo(x, h); }
    for (let j = 1; j < DIV_Y; j++) { const y = Math.round(j * dy) + .5; ctx.moveTo(0, y); ctx.lineTo(w, y); }
    ctx.stroke(); ctx.globalAlpha = 1;
  }

  function trace(ch, fn) {
    if (!on[ch]) return;
    ctx.beginPath();
    for (let x = 0; x <= w; x += 1.25) { const y = fn(x); x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); }
    ctx.strokeStyle = C[ch]; ctx.lineWidth = 1.75; ctx.lineJoin = "round"; ctx.stroke();
  }

  function draw() {
    ctx.clearRect(0, 0, w, h);
    graticule();
    const dy = h / DIV_Y, screen = DIV_X * TIME_PER_DIV, f = {}, meas = {};

    // Ring-down after each step; the pointer sets how fast it rings
    const ringK = 20 + pos[3] * 70, period = w / 2.2, shift = (t * 40) % period;
    f[3] = (x) => { const p = ((x + shift) % period) / period; return h * ROW[3] - Math.exp(-p * 7) * Math.sin(p * ringK) * dy * 0.9; };
    meas[3] = [`${(ringK / (2 * Math.PI) / (screen / 2.2)).toFixed(0)} Hz`, "1.80 V"];

    // Sine; the pointer sets its frequency
    const cycles = 1.5 + pos[1] * 5.5, amp = dy * 1.15;
    f[1] = (x) => h * ROW[1] - Math.sin((x / w) * cycles * Math.PI * 2 - t * 1.4) * amp;
    meas[1] = [`${(cycles / screen).toFixed(1)} Hz`, `${(2 * amp / dy).toFixed(2)} V`];

    // Voice: a carrier inside a slow syllable envelope; the pointer sets the pitch
    const carrier = 12 + pos[4] * 28;
    f[4] = (x) => { const u = x / w * 9 + t * 0.5; const env = Math.max(0, Math.sin(u * 1.3) * Math.sin(u * 0.47 + 1)); return h * ROW[4] - env * Math.sin(u * carrier) * Math.cos(u * 7.1) * dy * 0.85; };
    meas[4] = [`${(carrier * 9 / (2 * Math.PI) / screen).toFixed(0)} Hz`, "1.70 V"];

    // CAN-style bit stream; the pointer sets the bit rate
    const y2 = h * 0.94, hi = dy * 0.6, perScreen = Math.min(20 + pos[2] * 70, w / 6), bitW = w / perScreen, edge = 2;
    const offset = (t * 50) % (bits.length * bitW);
    f[2] = (x) => {
      const p = (x + offset) / bitW, i = Math.floor(p) % bits.length, fr = (p - Math.floor(p)) * bitW;
      const cur = bits[i] ? 0 : 1, prev = bits[(i - 1 + bits.length) % bits.length] ? 0 : 1;
      return y2 - (fr < edge ? prev + (cur - prev) * (fr / edge) : cur) * hi;
    };
    meas[2] = [`${Math.round(perScreen / screen)} bit/s`, "0.60 V"];

    for (const ch of [3, 1, 4, 2]) trace(ch, f[ch]);

    if (on[active]) {
      const cx = pos[active] * w;
      ctx.strokeStyle = C.cursor; ctx.setLineDash([3, 5]); ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(cx, 0); ctx.lineTo(cx, h); ctx.stroke(); ctx.setLineDash([]);
      const cy = f[active](cx);
      ctx.fillStyle = C.cursor; ctx.beginPath(); ctx.arc(cx, cy, 4, 0, Math.PI * 2); ctx.fill();
      // Red-pencil dimensions, as on a drawing: extension lines, arrowheads and a reading knocked out of the traces
      const arrow = (x, y, dx, dy) => { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + dx * 9 - dy * 3.5, y + dy * 9 + dx * 3.5); ctx.lineTo(x + dx * 9 + dy * 3.5, y + dy * 9 - dx * 3.5); ctx.fill(); };
      const label = (txt, x, y) => {
        ctx.font = '700 15px "Barlow Condensed", sans-serif'; ctx.textBaseline = "middle";
        const m = ctx.measureText(txt).width, lx = Math.min(w - m / 2 - 6, Math.max(m / 2 + 6, x));
        ctx.fillStyle = C.sheet; ctx.fillRect(lx - m / 2 - 5, y - 10, m + 10, 20);
        ctx.fillStyle = C.cursor; ctx.textAlign = "center"; ctx.fillText(txt, lx, y + 1);
        ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
      };
      const dimH = (x1, x2, y, from, txt) => {
        ctx.strokeStyle = C.cursor; ctx.fillStyle = C.cursor; ctx.lineWidth = 1;
        ctx.font = '700 15px "Barlow Condensed", sans-serif';
        const narrow = ctx.measureText(txt).width + 24 > x2 - x1, ext = narrow ? 16 : 0;
        ctx.beginPath(); ctx.moveTo(x1, from); ctx.lineTo(x1, y - 5); ctx.moveTo(x2, from); ctx.lineTo(x2, y - 5); ctx.moveTo(x1 - ext, y); ctx.lineTo(x2 + ext, y); ctx.stroke();
        // a span too short for its reading: arrows outside the extension lines, reading above, as drafting does
        if (narrow) { arrow(x1, y, -1, 0); arrow(x2, y, 1, 0); label(txt, (x1 + x2) / 2, y - 16); }
        else { arrow(x1, y, 1, 0); arrow(x2, y, -1, 0); label(txt, (x1 + x2) / 2, y); }
      };
      const dimV = (x, y1, y2, txt) => {
        ctx.strokeStyle = C.cursor; ctx.fillStyle = C.cursor; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(x, y1); ctx.lineTo(x, y2); ctx.stroke();
        arrow(x, y1, 0, 1); arrow(x, y2, 0, -1); label(txt, x, (y1 + y2) / 2);
      };
      const near = (x0, p) => { let x = x0 + Math.floor((cx - x0) / p) * p; if (x + p > w - 4) x -= p; return Math.max(x, x0 % p); };
      if (active === 1) {
        const p = w / cycles, x0 = (((Math.PI / 2 + t * 1.4) / (2 * Math.PI)) * p) % p, xa = near(x0, p), top = h * ROW[1] - amp;
        dimH(xa, xa + p, Math.max(30, top - 16), top - 3, `T = ${(screen / cycles * 1000).toFixed(1)} ms · ${meas[1][0]}`);
        dimV(xa + p * 0.75, top, top + 2 * amp, meas[1][1] + "pp");
      } else if (active === 2) {
        const xb = Math.ceil((cx + offset) / bitW) * bitW - offset, x1 = xb + bitW > w - 4 ? xb - bitW : xb;
        dimH(x1, x1 + bitW, y2 - hi - 16, y2 - hi - 3, meas[2][0]);
      } else if (active === 3) {
        const x0 = (period - shift % period) % period, xa = near(x0, period), y = h * ROW[3] + dy * 1.05;
        dimH(xa, xa + period, y, h * ROW[3] + 4, meas[3][0]);
      } else {
        label(meas[4][0], cx, Math.max(14, cy - 30));
      }
      nameEl.textContent = NAME[active];
      [freqEl.textContent, vppEl.textContent] = meas[active];
    } else {
      nameEl.textContent = "Channel off"; freqEl.textContent = vppEl.textContent = "—";
    }
  }

  function loop(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now;
    t += dt;
    if (!mouseInside) target[1] = 0.55 + Math.sin(t * 0.35) * 0.25; // the sine sweeps by itself until someone takes over
    for (const ch in pos) pos[ch] += (target[ch] - pos[ch]) * 0.08;
    draw();
    raf = requestAnimationFrame(loop);
  }
  function update() {
    cancelAnimationFrame(raf); raf = 0;
    if (!stopped && visible && !document.hidden) raf = requestAnimationFrame(loop);
    runBtn.textContent = stopped ? "Run" : "Stop";
  }

  // Point at a trace, or touch it, to pick it; moving sideways changes its setting.
  // A touch drag keeps the trace it started on, and the setting stays for a few seconds after the finger lifts.
  let release = 0;
  function follow(e, pick) {
    const r = canvas.getBoundingClientRect();
    if (pick) {
      const y = (e.clientY - r.top) / r.height;
      const near = Object.keys(ROW).filter((ch) => on[ch]).sort((a, b) => Math.abs(ROW[a] - y) - Math.abs(ROW[b] - y))[0];
      if (near) active = +near;
    }
    target[active] = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
    mouseInside = true; clearTimeout(release);
    if (stopped) { pos[active] = target[active]; draw(); }
  }
  canvas.addEventListener("pointerdown", (e) => follow(e, true));
  canvas.addEventListener("pointermove", (e) => { if (e.pointerType === "mouse") follow(e, true); else if (e.buttons) follow(e, false); });
  canvas.addEventListener("pointerleave", (e) => {
    clearTimeout(release);
    if (e.pointerType === "mouse") mouseInside = false;
    else release = setTimeout(() => { mouseInside = false; }, 4000);
  });
  runBtn.addEventListener("click", () => { stopped = !stopped; update(); });
  document.querySelectorAll(".ch").forEach((b) => b.addEventListener("click", () => {
    on[b.dataset.ch] = !on[b.dataset.ch];
    b.setAttribute("aria-pressed", on[b.dataset.ch]);
    if (!on[active]) active = +(Object.keys(on).find((ch) => on[ch]) || active);
    draw();
  }));

  window.addEventListener("resize", resize);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; update(); }).observe(canvas);
  document.addEventListener("visibilitychange", update);
  resize(); update();
})();

/* ---------- 3. PROJECT FILTERS, LINE DRAWING, YEAR ---------- */
(function ui() {
  // Filters hide entries in the project picker; if the open one goes, the first match opens
  const buttons = document.querySelectorAll(".filter");
  const projects = [...document.querySelectorAll(".project")];
  const tabOf = (p) => document.getElementById(`${p.id}-tab`);
  buttons.forEach((b) => b.addEventListener("click", () => {
    buttons.forEach((x) => { x.classList.toggle("active", x === b); x.setAttribute("aria-pressed", x === b); });
    const f = b.dataset.filter;
    projects.forEach((p) => { tabOf(p).hidden = f !== "all" && !p.dataset.tags.split(" ").includes(f); });
    if (projects.some((p) => !p.hidden && tabOf(p).hidden)) tabOf(projects.find((p) => !tabOf(p).hidden)).click();
  }));

  // The transmitter drawing is on the contact page only
  const dishEl = document.getElementById("dish");
  if (dishEl) new IntersectionObserver(async ([e], io) => {
    if (!e.isIntersecting) return;
    io.disconnect();
    try { (await import("./vendor/drawings-contact.js?v=2")).transmitter(dishEl, { theme: "light", label: "A telegraph key wired to a radio mast: press it, and the signal goes out." }); }
    catch { dishEl.remove(); }
  }, { rootMargin: "300px" }).observe(dishEl);

  document.getElementById("year").textContent = new Date().getFullYear();
})();

/* ---------- 4. CONTACT FORM ---------- */
(function contact() {
  const form = document.getElementById("contact-form");
  if (!form) return;
  const status = document.getElementById("form-status");
  const btn = document.getElementById("send-btn");
  const configured = EMAILJS.serviceId && EMAILJS.templateId && EMAILJS.publicKey;

  const setStatus = (msg, cls = "") => { status.textContent = msg; status.className = `form-status ${cls}`; };

  // A link can fill in the subject, e.g. /?subject=Issue%3A%20My%20app#contact (the home page passes it on to contact.html)
  const topic = new URLSearchParams(location.search).get("subject");
  if (topic && !form.elements.subject.value) form.elements.subject.value = topic.replace(/\s+/g, " ").trim().slice(0, 150);

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(form));
    if (data.company_website) return; // honeypot: bots fill hidden fields

    let firstBad = null;
    form.querySelectorAll("input[required], textarea[required]").forEach((el) => {
      const ok = el.value.trim() && (el.type !== "email" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(el.value.trim()));
      el.classList.toggle("invalid", !ok);
      el.setAttribute("aria-invalid", !ok);
      if (!ok && !firstBad) firstBad = el;
    });
    if (firstBad) { setStatus("Check the highlighted fields", "err"); firstBad.focus(); return; }

    const subject = SUBJECT_PREFIX + data.subject.trim();

    if (!configured) {
      const body = `${data.message.trim()}\n\n— ${data.name.trim()} <${data.email.trim()}>`;
      window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      setStatus("Opening your email app");
      return;
    }

    btn.disabled = true; btn.textContent = "Sending";
    setStatus("Transmitting");
    try {
      const res = await fetch("https://api.emailjs.com/api/v1.0/email/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          service_id: EMAILJS.serviceId,
          template_id: EMAILJS.templateId,
          user_id: EMAILJS.publicKey,
          template_params: {
            subject,                        // "GITHUB-Portfolio: …" — used as the email subject in your inbox
            topic: data.subject.trim(),     // the visitor's subject without the prefix — for the auto-reply body
            from_name: data.name.trim(),
            from_email: data.email.trim(),
            reply_to: data.email.trim(),
            message: data.message.trim(),
          },
        }),
      });
      if (!res.ok) throw new Error(await res.text());
      form.reset();
      setStatus("Message received. I'll get back to you soon.", "ok");
    } catch (err) {
      console.error("Contact form error:", err);
      setStatus(`Couldn't send. Email me directly at ${CONTACT_EMAIL}`, "err");
    } finally {
      btn.disabled = false; btn.textContent = "Send message";
    }
  });

  form.addEventListener("input", (e) => { e.target.classList.remove("invalid"); e.target.removeAttribute("aria-invalid"); });
})();
