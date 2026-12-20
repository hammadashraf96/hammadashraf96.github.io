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
  const C = { 1: color("ch1"), 2: color("ch2"), 3: color("ch3"), 4: color("ch4"), grid: color("rule"), cursor: color("muted") };
  const DIV_X = 10, DIV_Y = 8;
  const TIME_PER_DIV = 0.005; // 5 ms/div, shown in the readout
  const on = { 1: true, 2: true, 3: true, 4: true };

  let w = 0, h = 0, mouseX = 0.62, targetX = 0.62, mouseInside = false;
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
    const dy = h / DIV_Y;

    // Ring-down after each step
    const y3 = h * 0.16, period = w / 2.2, shift = (t * 40) % period;
    trace(3, (x) => { const p = ((x + shift) % period) / period; return y3 - Math.exp(-p * 7) * Math.sin(p * 46) * dy * 0.9; });

    // Sine: its frequency follows the pointer
    const cycles = 1.5 + mouseX * 5.5, amp = dy * 1.15, y1 = h * 0.42;
    const sine = (x) => y1 - Math.sin((x / w) * cycles * Math.PI * 2 - t * 1.4) * amp;
    trace(1, sine);

    // Voice: a carrier inside a slow syllable envelope
    const y4 = h * 0.7;
    trace(4, (x) => { const u = x / w * 9 + t * 0.5; const env = Math.max(0, Math.sin(u * 1.3) * Math.sin(u * 0.47 + 1)); return y4 - env * Math.sin(u * 23) * Math.cos(u * 7.1) * dy * 0.85; });

    // CAN-style bit stream
    const y2 = h * 0.94, hi = dy * 0.6, bitW = Math.max(12, w / 46), edge = 2;
    const offset = (t * 50) % (bits.length * bitW);
    trace(2, (x) => {
      const p = (x + offset) / bitW, i = Math.floor(p) % bits.length, f = (p - Math.floor(p)) * bitW;
      const cur = bits[i] ? 0 : 1, prev = bits[(i - 1 + bits.length) % bits.length] ? 0 : 1;
      return y2 - (f < edge ? prev + (cur - prev) * (f / edge) : cur) * hi;
    });

    if (on[1]) {
      const cx = mouseX * w;
      ctx.strokeStyle = C.cursor; ctx.setLineDash([3, 5]); ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(cx, 0); ctx.lineTo(cx, h); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = C[1]; ctx.beginPath(); ctx.arc(cx, sine(cx), 4.5, 0, Math.PI * 2); ctx.fill();
    }
    freqEl.textContent = `${(cycles / (DIV_X * TIME_PER_DIV)).toFixed(1)} Hz`;
    vppEl.textContent = `${(2 * amp / dy).toFixed(2)} V`;
  }

  function loop(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now;
    t += dt;
    if (!mouseInside) targetX = 0.55 + Math.sin(t * 0.35) * 0.25; // idle sweep
    mouseX += (targetX - mouseX) * 0.08;
    draw();
    raf = requestAnimationFrame(loop);
  }
  function update() {
    cancelAnimationFrame(raf); raf = 0;
    if (!stopped && visible && !document.hidden) raf = requestAnimationFrame(loop);
    runBtn.textContent = stopped ? "Run" : "Stop";
  }

  // Mouse: the sine follows the pointer. Touch: a tap or a sideways drag sets it, and it stays there for a few seconds.
  let release = 0;
  function follow(e) {
    const r = canvas.getBoundingClientRect();
    targetX = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
    mouseInside = true; clearTimeout(release);
    if (stopped) { mouseX = targetX; draw(); }
  }
  canvas.addEventListener("pointerdown", follow);
  canvas.addEventListener("pointermove", (e) => { if (e.pointerType === "mouse" || e.buttons) follow(e); });
  canvas.addEventListener("pointerleave", (e) => {
    clearTimeout(release);
    if (e.pointerType === "mouse") mouseInside = false;
    else release = setTimeout(() => { mouseInside = false; }, 4000);
  });
  runBtn.addEventListener("click", () => { stopped = !stopped; update(); });
  document.querySelectorAll(".ch").forEach((b) => b.addEventListener("click", () => {
    on[b.dataset.ch] = !on[b.dataset.ch];
    b.setAttribute("aria-pressed", on[b.dataset.ch]);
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

  // The dish is on the contact page only
  const dishEl = document.getElementById("dish");
  if (dishEl) new IntersectionObserver(async ([e], io) => {
    if (!e.isIntersecting) return;
    io.disconnect();
    try { (await import("./vendor/hairline-dish.js")).dish(dishEl, { theme: "dark", label: "A dish antenna that turns toward the pointer." }); }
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
