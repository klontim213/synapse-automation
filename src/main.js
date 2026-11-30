// Синапс — interactions: header, menu, reveal, counters, form, canvas, to-top

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- footer year ---------- */
$("#year").textContent = new Date().getFullYear();

/* ---------- sticky header + back-to-top ---------- */
const header = $("#site-header");
const toTop = $("#to-top");
const onScroll = () => {
  header.classList.toggle("scrolled", scrollY > 12);
  toTop.classList.toggle("show", scrollY > 600);
};
addEventListener("scroll", onScroll, { passive: true });
onScroll();

/* ---------- mobile menu ---------- */
const burger = $("#burger");
const menu = $("#mobile-menu");
const setMenu = (open) => {
  menu.classList.toggle("open", open);
  burger.setAttribute("aria-expanded", String(open));
};
burger.addEventListener("click", () => setMenu(!menu.classList.contains("open")));
$$("a", menu).forEach((a) => a.addEventListener("click", () => setMenu(false)));
addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });

/* ---------- marquee: duplicate track for seamless loop ---------- */
const track = $("#marquee-track");
track.innerHTML += track.innerHTML;

/* ---------- reveal on scroll ---------- */
const io = new IntersectionObserver((entries) => {
  for (const en of entries) {
    if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
  }
}, { threshold: 0.12 });
$$(".reveal").forEach((el) => io.observe(el));

/* ---------- animated counters ---------- */
const animateCount = (el) => {
  const target = Number(el.dataset.count);
  const prefix = el.dataset.prefix || "";
  const suffix = el.dataset.suffix || "";
  if (reduced) { el.textContent = prefix + target + suffix; return; }
  const t0 = performance.now(), dur = 1200;
  const tick = (t) => {
    const p = Math.min((t - t0) / dur, 1);
    const eased = 1 - Math.pow(1 - p, 3);
    el.textContent = prefix + Math.round(target * eased) + suffix;
    if (p < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
};
const cio = new IntersectionObserver((entries) => {
  for (const en of entries) {
    if (en.isIntersecting) { animateCount(en.target); cio.unobserve(en.target); }
  }
}, { threshold: 0.5 });
$$("[data-count]").forEach((el) => cio.observe(el));

/* ---------- contact form ---------- */
const form = $("#contact-form");
const wrap = $("#form-wrap");

const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
const isPhone = (v) => /^[+()\-.\s\d]{10,18}$/.test(v);

const fieldOf = (input) => input.closest("label");
const setInvalid = (input, bad) => fieldOf(input).classList.toggle("invalid", bad);

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const name = $("#f-name").value.trim();
  const contact = $("#f-contact").value.trim();
  const message = $("#f-message").value.trim();

  const badName = name.length < 2;
  const badContact = !(isEmail(contact) || isPhone(contact));
  const badMsg = message.length < 10;

  setInvalid($("#f-name"), badName);
  setInvalid($("#f-contact"), badContact);
  setInvalid($("#f-message"), badMsg);

  if (badName || badContact || badMsg) {
    (badName ? $("#f-name") : badContact ? $("#f-contact") : $("#f-message")).focus();
    return;
  }
  // Frontend-only scaffold: no backend attached — confirm locally and keep data in-page.
  wrap.classList.add("sent");
  $("#form-success").querySelector("p").textContent =
    `Спасибо, ${name}! Заявка «${message.slice(0, 60)}${message.length > 60 ? "…" : ""}» зафиксирована. Мы свяжемся с вами по ${contact} в течение рабочего дня.`;
});

["f-name", "f-contact", "f-message"].forEach((id) => {
  $("#" + id).addEventListener("input", (e) => setInvalid(e.target, false));
});

/* ---------- hero neural-net canvas ---------- */
const canvas = $("#net");
if (canvas && !reduced) {
  const ctx = canvas.getContext("2d");
  let w = 0, h = 0, nodes = [], raf = 0;
  const DPR = Math.min(devicePixelRatio || 1, 2);

  const resize = () => {
    const r = canvas.parentElement.getBoundingClientRect();
    w = r.width; h = r.height;
    canvas.width = w * DPR; canvas.height = h * DPR;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    const n = Math.min(90, Math.floor((w * h) / 16000));
    nodes = Array.from({ length: n }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.35,
      vy: (Math.random() - 0.5) * 0.35,
      r: Math.random() * 1.6 + 0.8,
    }));
  };

  const LINK = 130;
  const draw = () => {
    ctx.clearRect(0, 0, w, h);
    for (const p of nodes) {
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > w) p.vx *= -1;
      if (p.y < 0 || p.y > h) p.vy *= -1;
    }
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const a = nodes[i], b = nodes[j];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < LINK) {
          ctx.strokeStyle = `rgba(178, 242, 78, ${(1 - d / LINK) * 0.16})`;
          ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        }
      }
    }
    for (const p of nodes) {
      ctx.fillStyle = "rgba(178, 242, 78, 0.5)";
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
    }
    raf = requestAnimationFrame(draw);
  };

  resize();
  draw();
  addEventListener("resize", resize);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) cancelAnimationFrame(raf);
    else draw();
  });
}

console.log("[synapse] ready");
