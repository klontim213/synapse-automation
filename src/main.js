// Синапс34 — интерактив сайта

// ============ настройки (меняйте здесь) ============
const TG_URL = "https://t.me/synaps34_bot?start=site_form";
// Конечная точка приёма заявок (Cloudflare Worker / Telegram Bot API и т.п.).
// Пока пусто — форма работает в fallback-режиме: заявка сохраняется локально
// и предлагается продублировать её в Telegram.
const WEBHOOK_URL = "https://synapse34-bot.timfarazi134.workers.dev";

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- год в подвале ---------- */
$("#year").textContent = new Date().getFullYear();

/* ---------- прогресс-бар, шапка, кнопка «наверх» ---------- */
const header = $("#site-header");
const toTop = $("#to-top");
const progress = $("#progress");
const onScroll = () => {
  header.classList.toggle("scrolled", scrollY > 12);
  toTop.classList.toggle("show", scrollY > 600);
  const h = document.documentElement;
  const max = h.scrollHeight - h.clientHeight;
  progress.style.width = (max > 0 ? (scrollY / max) * 100 : 0) + "%";
};
addEventListener("scroll", onScroll, { passive: true });
onScroll();

/* старт строго сверху: без якоря в адресной строке сбрасываем позицию скролла */
if (!location.hash) {
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  window.scrollTo(0, 0);
}

/* ---------- мобильное меню ---------- */
const burger = $("#burger");
const menu = $("#mobile-menu");
const setMenu = (open) => {
  menu.classList.toggle("open", open);
  burger.setAttribute("aria-expanded", String(open));
};
burger.addEventListener("click", () => setMenu(!menu.classList.contains("open")));
$$("a", menu).forEach((a) => a.addEventListener("click", () => setMenu(false)));
addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });

/* ---------- бегущая строка: дублируем ленту для бесшовного цикла ---------- */
const track = $("#marquee-track");
track.innerHTML += track.innerHTML;

/* ---------- заголовок: статичный текст в разметке, печать поверх ---------- */
const heroTitle = $("#hero-title");
const typer = $("#typer");
if (!reduced && typer) {
  const words = ["работает без рутины", "работает сам", "круглый год"];
  heroTitle.classList.add("typing");
  let wi = 0, ci = words[0].length, del = true;
  const tick = () => {
    const word = words[wi];
    typer.textContent = word.slice(0, ci);
    let t = del ? 45 : 95;
    if (!del && ci === word.length) { t = 2100; del = true; }
    else if (del && ci === 0) { del = false; wi = (wi + 1) % words.length; t = 420; }
    else ci += del ? -1 : 1;
    setTimeout(tick, t);
  };
  // первое слово совпадает с текстом из разметки — начинаем с удаления
  setTimeout(tick, 1800);
}

/* ---------- появление блоков при прокрутке ---------- */
const io = new IntersectionObserver((entries) => {
  for (const en of entries) {
    if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
  }
}, { threshold: 0.12 });
$$(".reveal").forEach((el) => io.observe(el));

/* ---------- анимированные счётчики ---------- */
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

/* ---------- подсветка за курсором ---------- */
const glow = $("#glow");
if (glow && matchMedia("(hover: hover)").matches) {
  addEventListener("mousemove", (e) => {
    glow.style.left = e.clientX + "px";
    glow.style.top = e.clientY + "px";
  }, { passive: true });
}

/* ---------- калькулятор ---------- */
const fmt = (n) => n.toLocaleString("ru-RU");

const calcState = { services: new Set(), size: "1–5", k: 1 };
const sumEl = $("#calc-sum");
const termEl = $("#calc-term");

const sizeLabel = { "1": "1–5", "1.3": "6–20", "1.7": "21–100", "2.3": "100+" };

const termFor = (min) => {
  if (min >= 180) return "Срок запуска: 6–10 недель";
  if (min >= 80) return "Срок запуска: 3–6 недель";
  return "Срок запуска: 1–2 недели";
};

const calcSummary = () => {
  const items = [...calcState.services].map((b) => ({ min: +b.dataset.min, max: +b.dataset.max }));
  if (!items.length) {
    return {
      min: Math.round(30 * calcState.k),
      max: Math.round(60 * calcState.k),
      term: "Срок: после бесплатной консультации",
    };
  }
  const min = Math.round(items.reduce((s, i) => s + i.min, 0) * calcState.k / 10) * 10;
  const max = Math.round(items.reduce((s, i) => s + i.max, 0) * calcState.k / 10) * 10;
  return { min, max, term: termFor(min) };
};

let calcMsg = "Здравствуйте! Хочу автоматизировать процессы в компании. Прошу проконсультировать.";
const recalc = () => {
  const { min, max, term } = calcSummary();
  sumEl.textContent = `от ${fmt(min * 1000)} до ${fmt(max * 1000)} ₽`;
  termEl.textContent = term;
  const list = calcState.services.size
    ? [...calcState.services].map((b) => b.textContent.trim()).join("; ")
    : "пока не выбрано";
  calcMsg = [
    "Здравствуйте! Проконсультируйте по автоматизации.",
    `Что нужно: ${list}.`,
    `Сотрудников затронет: ${calcState.size}.`,
    `Оценка с сайта: от ${fmt(min * 1000)} до ${fmt(max * 1000)} ₽ (${term.toLowerCase()}).`,
    "Хотел(а) бы обсудить детали.",
  ].join("\n");
};
recalc();

$$("#calc-services .chip").forEach((chip) => {
  chip.addEventListener("click", () => {
    chip.classList.toggle("on");
    chip.classList.contains("on") ? calcState.services.add(chip) : calcState.services.delete(chip);
    recalc();
  });
});
$$("#calc-size .chip").forEach((chip) => {
  chip.addEventListener("click", () => {
    $$("#calc-size .chip").forEach((c) => c.classList.remove("on"));
    chip.classList.add("on");
    calcState.k = parseFloat(chip.dataset.k);
    calcState.size = sizeLabel[chip.dataset.k] || chip.textContent.trim();
    recalc();
  });
});

/* связка калькулятора с формой: плавный скролл + подстановка расчёта */
const fillFormWith = (text) => {
  const msg = $("#f-message");
  msg.value = text;
  msg.dispatchEvent(new Event("input"));
  $("#contact").scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
  setTimeout(() => msg.focus({ preventScroll: true }), reduced ? 0 : 700);
};
$("#calc-cta").addEventListener("click", (e) => {
  e.preventDefault();
  fillFormWith(calcMsg);
});

/* ---------- демо-чат ---------- */
const log = $("#chat-log");
const quick = $("#chat-quick");
const chatForm = $("#chat-form");
const chatIn = $("#chat-in");

const replies = [
  {
    keys: ["стоит", "цена", "цен", "сколько", "бюджет", "руб", "дорого", "дешев"],
    text: "Пилотные проекты — от 30 000 ₽, средний чек полного внедрения — 80–180 тысяч. Точную смету даём после короткой консультации, а на сайте есть калькулятор в разделе «Цены».",
  },
  {
    keys: ["занимаетесь", "услуг", "чем вы", "делаете", "помощь", "поможете"],
    text: "Мы автоматизируем бизнес-процессы: чат-боты и ИИ-ассистенты, интеграции CRM и 1С, автоматическую отчётность и аналитику. Начинаем с бесплатного аудита — находим, где вы теряете время и деньги.",
  },
  {
    keys: ["быстр", "срок", "когда", "запуст"],
    text: "Прототип показываем через 14 дней, полный запуск — от 1 до 6 недель в зависимости от масштаба. Срочные задачи берём вне очереди.",
  },
  {
    keys: ["1с", "1с:", "битрикс", "crm", "erp", "интеграц", "учётн", "учетн", "amo"],
    text: "Интегрируем 1С (обмен по API), Битрикс24 и amoCRM: синхронизация контрагентов, документов и заявок без двойного ввода. Если готовой интеграции нет — строим обмен через API, вебхуки или RPA.",
  },
  {
    keys: ["telegram", "телеграм", "бот", "whatsapp", "мессенджер"],
    text: "Делаем ботов в Telegram и WhatsApp: приём заявок, ответы из базы знаний, уведомления менеджерам. Например, заявка из чата сразу становится задачей в CRM.",
  },
  {
    keys: ["безопас", "данн", "152", "nda", "секрет", "персональн"],
    text: "Работаем строго по 152-ФЗ: серверы в РФ (Selectel, Timeweb Cloud), ИИ — YandexGPT, GigaChat или локальные модели в вашем контуре. Данные не уходят за рубеж. NDA подписываем до старта работ.",
  },
  {
    keys: ["аудит", "начать", "с чего"],
    text: "Начинаем с бесплатного аудита: за 1–2 недели разбираем процессы, считаем стоимость ручного труда и предлагаем дорожную карту. Платите только за внедрение.",
  },
  {
    keys: ["связ", "контакт", "телефон", "заявк", "звон", "встреч"],
    text: "Напишите нам в Telegram — отвечаем быстрее всего. Или позвоните Тимуру: +7 (905) 063-96-69. Можно оставить заявку в форме ниже, перезвоним в течение рабочего дня.",
  },
  {
    keys: ["волгоград", "город", "адрес", "где"],
    text: "Мы в Волгограде, работаем по всей России онлайн. Встретиться можно в центре города — договоримся по телефону.",
  },
];
const fallback = "Хороший вопрос — его лучше обсудить со специалистом. Нажмите «Передать задачу специалисту» под чатом — и я перенесу наш диалог в форму заявки. А я подскажу про услуги, цены, сроки и безопасность.";

const addMsg = (text, who) => {
  const d = document.createElement("div");
  d.className = "msg " + who;
  d.textContent = text;
  log.appendChild(d);
  log.scrollTop = log.scrollHeight;
  return d;
};

const botAnswer = (q) => {
  const low = q.toLowerCase();
  const hit = replies.find((r) => r.keys.some((k) => low.includes(k)));
  return hit ? hit.text : fallback;
};

const ask = (q) => {
  if (!q.trim()) return;
  addMsg(q.trim(), "user");
  chatIn.value = "";
  const typing = document.createElement("div");
  typing.className = "msg bot typing";
  typing.innerHTML = "<i></i><i></i><i></i>";
  log.appendChild(typing);
  log.scrollTop = log.scrollHeight;
  setTimeout(() => {
    typing.remove();
    addMsg(botAnswer(q), "bot");
  }, reduced ? 60 : 700 + Math.random() * 600);
};

quick.addEventListener("click", (e) => {
  const b = e.target.closest("button[data-q]");
  if (b) ask(b.dataset.q);
});
chatForm.addEventListener("submit", (e) => {
  e.preventDefault();
  ask(chatIn.value);
});
setTimeout(() => addMsg("Здравствуйте! Я демо-ассистент Синапс34. Спросите меня о наших услугах, ценах, сроках, интеграциях с 1С и Битрикс24 — или напишите своими словами.", "bot"), reduced ? 0 : 800);

/* передача диалога специалисту: контекст переносится в форму заявки */
$("#chat-handoff").addEventListener("click", () => {
  const lines = $$(".msg", log)
    .filter((m) => !m.classList.contains("typing") && !m.classList.contains("status"))
    .map((m) => {
      const who = m.classList.contains("user") ? "Клиент" : "Ассистент";
      return `${who}: ${m.textContent}`;
    });
  if (!lines.length) return;
  const text = [
    "Здравствуйте! Общался(ась) с демо-ассистентом на сайте, прошу специалиста.",
    "",
    ...lines.slice(-10),
  ].join("\n");
  addMsg("Перенёс наш диалог в форму заявки — осталось оставить контакты, и специалист подключится.", "status");
  fillFormWith(text);
});

/* ---------- модальное окно с политикой ---------- */
const modal = $("#policy-modal");
const openModal = (e) => {
  if (e) e.preventDefault();
  modal.classList.add("open");
  document.body.style.overflow = "hidden";
};
const closeModal = () => {
  modal.classList.remove("open");
  document.body.style.overflow = "";
};
$$(".policy-link").forEach((a) => a.addEventListener("click", openModal));
$("#policy-close").addEventListener("click", closeModal);
modal.addEventListener("click", (e) => { if (e.target === modal) closeModal(); });
addEventListener("keydown", (e) => { if (e.key === "Escape") closeModal(); });

/* ---------- форма: валидация и отправка ---------- */
const form = $("#contact-form");
const wrap = $("#form-wrap");
const consent = $("#f-consent");
const consentLabel = $("#consent-label");
const consentErr = $("#consent-err");

const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
const isPhone = (v) => /^[+()\-.\s\d]{10,18}$/.test(v);

const setInvalid = (input, bad) => input.closest("label").classList.toggle("invalid", bad);
const setConsentInvalid = (bad) => {
  consentLabel.classList.toggle("invalid", bad);
  consentErr.style.display = bad ? "block" : "none";
};

consent.addEventListener("change", () => setConsentInvalid(false));
["f-name", "f-contact", "f-message"].forEach((id) => {
  $("#" + id).addEventListener("input", (e) => setInvalid(e.target, false));
});

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const name = $("#f-name").value.trim();
  const contact = $("#f-contact").value.trim();
  const message = $("#f-message").value.trim();

  const badName = name.length < 2;
  const badContact = !(isEmail(contact) || isPhone(contact));
  const badMsg = message.length < 10;
  const badConsent = !consent.checked;

  setInvalid($("#f-name"), badName);
  setInvalid($("#f-contact"), badContact);
  setInvalid($("#f-message"), badMsg);
  setConsentInvalid(badConsent);

  if (badName || badContact || badMsg || badConsent) {
    const first = badName ? $("#f-name") : badContact ? $("#f-contact") : badMsg ? $("#f-message") : null;
    if (first) first.focus();
    else consent.focus();
    return;
  }

  const text = `Здравствуйте! Меня зовут ${name}.\n${message}\nСвязь со мной: ${contact}`;
  const payload = { name, contact, message, page: location.href, sentAt: new Date().toISOString() };

  // дублирование в Telegram доступно в любом случае
  $("#tg-duplicate").href = "https://t.me/share/url?url=" + encodeURIComponent("https://klontim213.github.io/synapse-automation/") + "&text=" + encodeURIComponent(text);

  if (WEBHOOK_URL) {
    try {
      const res = await fetch(WEBHOOK_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
    } catch (err) {
      // сеть или endpoint недоступен — всё равно показываем успех с дублированием
      console.warn("Webhook недоступен, заявка останется в локальном режиме:", err);
    }
  }
  wrap.classList.add("sent");
});

/* ---------- нейросеть на канвасе в шапке ---------- */
const canvas = $("#net");
if (canvas && !reduced) {
  const ctx = canvas.getContext("2d");
  let w = 0, h = 0, nodes = [], raf = 0;
  const mouse = { x: -9999, y: -9999 };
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
      const dx = p.x - mouse.x, dy = p.y - mouse.y;
      const md = Math.hypot(dx, dy);
      if (md < 140 && md > 0.1) {
        p.vx += (dx / md) * 0.06;
        p.vy += (dy / md) * 0.06;
      }
      p.vx *= 0.985; p.vy *= 0.985;
      if (Math.abs(p.vx) < 0.08) p.vx += (Math.random() - 0.5) * 0.02;
      if (Math.abs(p.vy) < 0.08) p.vy += (Math.random() - 0.5) * 0.02;
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > w) p.vx *= -1;
      if (p.y < 0 || p.y > h) p.vy *= -1;
    }
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const a = nodes[i], b = nodes[j];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < LINK) {
          ctx.strokeStyle = `rgba(214, 82, 30, ${(1 - d / LINK) * 0.28})`;
          ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        }
      }
    }
    for (const p of nodes) {
      ctx.fillStyle = "rgba(26, 29, 42, 0.4)";
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
    }
    raf = requestAnimationFrame(draw);
  };

  resize();
  draw();
  addEventListener("resize", resize);
  canvas.parentElement.addEventListener("mousemove", (e) => {
    const r = canvas.getBoundingClientRect();
    mouse.x = e.clientX - r.left;
    mouse.y = e.clientY - r.top;
  });
  canvas.parentElement.addEventListener("mouseleave", () => { mouse.x = -9999; mouse.y = -9999; });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) cancelAnimationFrame(raf);
    else draw();
  });
}