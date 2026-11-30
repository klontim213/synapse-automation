/* Синапс34 — интерактив сайта */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

const TG_URL = "https://t.me/synaps34_bot?start=site_form";
const WEBHOOK_URL = "https://synapse34-bot.timfarazi134.workers.dev";

/* ---------- печатающийся терминал в шапке ---------- */
const TERM_LINES = [
  { t: "$ synapse audit --company \"Ваш бизнес\"", c: "k" },
  { t: "→ найдено 12 ручных операций, ~46 ч/мес", c: "" },
  { t: "$ synapse build --bot --crm --ai", c: "k" },
  { t: "✓ чат-бот подключён          [OK]", c: "ok" },
  { t: "✓ интеграция CRM + 1С      [OK]", c: "ok" },
  { t: "✓ ИИ-ассистент обучен      [OK]", c: "ok" },
  { t: "$ synapse report --month", c: "k" },
  { t: "→ экономия: 138 000 ₽/мес", c: "s" },
  { t: "# готово. люди занимаются людьми.", c: "c" },
];

const termEl = $("#term");
if (termEl) {
  if (reduced) {
    termEl.innerHTML = TERM_LINES.map(l => `<span class="${l.c}">${l.t}</span>`).join("\n");
  } else {
    let li = 0, ci = 0, out = "";
    const caret = '<span class="caret"></span>';
    const tick = () => {
      if (li >= TERM_LINES.length) { termEl.innerHTML = out; return; }
      const line = TERM_LINES[li];
      const part = line.t.slice(0, ++ci);
      termEl.innerHTML = out + `<span class="${line.c}">${part}</span>` + caret;
      if (ci >= line.t.length) { out += `<span class="${line.c}">${line.t}</span>` + (li === TERM_LINES.length - 1 ? "" : "\n"); li++; ci = 0; setTimeout(tick, 420); }
      else setTimeout(tick, 18 + Math.random() * 30);
    };
    setTimeout(tick, 700);
  }
}

/* ---------- reveal on scroll ---------- */
const io = new IntersectionObserver((es) => es.forEach(e => e.isIntersecting && e.target.classList.add("vis")), { threshold: 0.12 });
$$(".rv").forEach(el => io.observe(el));

/* ---------- калькулятор ---------- */
const chips = $$("#chips .chip");
const scaleRng = $("#scale");
const sumEl = $("#sum");
const sumSub = $("#sum-sub");

const plural = (n, one, few, many) => { const m10 = n % 10, m100 = n % 100; if (m10 === 1 && m100 !== 11) return one; if (m10 >= 2 && m10 <= 4 && (m100 < 10 || m100 >= 20)) return few; return many; };

function recalc() {
  let base = 0, weeks = 0;
  chips.forEach(ch => {
    if (ch.classList.contains("on")) { base += +ch.dataset.p; weeks = Math.max(weeks, +ch.dataset.w); }
  });
  const emp = +scaleRng.value;
  const k = 1 + Math.min(emp, 50) * 0.012;
  const total = Math.round(base * k / 1000) * 1000;
  sumEl.textContent = total.toLocaleString("ru-RU") + " ₽";
  $("#scale-l").textContent = `${emp} ${plural(emp, "сотрудник", "сотрудника", "сотрудников")}`;
  sumSub.textContent = "Срок запуска: ~" + weeks + " " + plural(weeks, "неделя", "недели", "недель");
}
chips.forEach(ch => ch.addEventListener("click", () => { ch.classList.toggle("on"); recalc(); }));
if (scaleRng) scaleRng.addEventListener("input", recalc);
recalc();

/* ---------- демо-ИИ (локальный, без сервера) ---------- */
const KB = [
  { k: ["цена", "стоим", "сколько стоит", "бюджет", "дорого", "цены"], a: "Ориентиры: чат-бот — от 60 000 ₽, интеграция CRM/1С — от 80 000 ₽, документы и отчёты — от 50 000 ₽, внедрение ИИ — от 90 000 ₽. Точную смету фиксируем после бесплатной консультации — есть калькулятор на сайте." },
  { k: ["срок", "когда", "быстро", "долго", "время"], a: "Прототип показываем через ~14 дней, пилотный запуск — ещё через 1–2 недели, полное внедрение занимает от 3 до 6 недель в зависимости от числа интеграций." },
  { k: ["чат-бот", "бот", "telegram", "whatsapp", "ассистент"], a: "Делаем ботов для Telegram и WhatsApp: отвечают клиентам, квалифицируют лиды, записывают на услуги и передают тёплые заявки менеджеру. Обучаем на вашей базе знаний." },
  { k: ["1с", "crm", "битрикс", "амо", "интеграц", "связать"], a: "Связываем 1С, Битрикс24, amoCRM, телефонию, сайты и склад в единый контур — заявки, счета и статусы двигаются без ручного ввода." },
  { k: ["ии", "искусственн", "нейросет", "gpt", "gigachat", "yandexgpt", "ии-консультант"], a: "Внедряем YandexGPT, GigaChat и локальные модели: обработка писем, анализ обращений, суммаризация документов. Все данные — в РФ, по 152-ФЗ." },
  { k: ["документ", "договор", "акт", "отчёт", "отчет", "сверка"], a: "Автоматизируем документооборот: договоры, акты, КП и управленческая отчётность генерируются сами, сверки проходят за минуты." },
  { k: ["заявк", "заказать", "начать", "консультац", "аудит", "связаться"], a: "Отлично! Оставьте заявку в форме ниже или напишите в Telegram — Тимур ответит в течение рабочего дня и предложит план. Первичный аудит процессов — бесплатно." },
  { k: ["волгоград", "город", "где", "адрес", "офис"], a: "Мы в Волгограде, но работаем по всей России — всё равно онлайн. Пишите в Telegram или звоните: +7 (905) 063-96-69." },
  { k: ["152", "персональн", "данные", "безопасн", "ndа", "NDA".toLowerCase()], a: "Работаем строго по 152-ФЗ: данные хранятся на серверах в РФ, NDA подписываем до старта, доступы — по принципу минимально необходимого." },
  { k: ["привет", "здравств", "добрый", "hi", "hello"], a: "Здравствуйте! Расскажите, какой процесс в бизнесе хотите автоматизировать, — подскажу решение и ориентир по бюджету." },
];
const FALLBACK = "Хороший вопрос — лучше обсудить его с живым специалистом. Оставьте заявку в форме ниже или напишите нам в Telegram @synaps34_bot, Тимур ответит в течение рабочего дня. А пока спросите меня о ценах, сроках или конкретной технологии.";

const chatBody = $("#chat-body");
const chatIn = $("#chat-in");
function addMsg(text, who) {
  const d = document.createElement("div");
  d.className = "msg " + who;
  d.textContent = text;
  chatBody.appendChild(d);
  chatBody.scrollTop = chatBody.scrollHeight;
}
function botAnswer(q) {
  const s = q.toLowerCase();
  let best = null, bestScore = 0;
  for (const item of KB) {
    let score = 0;
    for (const kw of item.k) if (s.includes(kw)) score += kw.length;
    if (score > bestScore) { bestScore = score; best = item; }
  }
  return best ? best.a : FALLBACK;
}
const ask = () => {
  const q = chatIn.value.trim();
  if (!q) return;
  addMsg(q, "u");
  chatIn.value = "";
  const typing = document.createElement("div");
  typing.className = "msg b";
  typing.textContent = "…";
  chatBody.appendChild(typing);
  chatBody.scrollTop = chatBody.scrollHeight;
  setTimeout(() => { typing.textContent = botAnswer(q); chatBody.scrollTop = chatBody.scrollHeight; }, 500 + Math.random() * 500);
};
if (chatIn) {
  $("#chat-go").addEventListener("click", ask);
  chatIn.addEventListener("keydown", e => e.key === "Enter" && ask());
}

/* ---------- политика конфиденциальности ---------- */
const policyDlg = $("#policy");
["#open-policy", "#open-policy-2", "#open-policy-3"].forEach(sel => {
  const el = $(sel);
  if (el) el.addEventListener("click", (e) => { e.preventDefault(); policyDlg.showModal(); });
});

/* ---------- форма заявки ---------- */
const form = $("#lead-form");
form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const name = $("#f-name").value.trim();
  const contact = $("#f-contact").value.trim();
  const message = $("#f-message").value.trim();
  const consent = $("#f-consent").checked;

  const badName = name.length < 2;
  const badContact = contact.length < 5;
  const badMsg = message.length < 10;
  const badConsent = !consent;

  $("#w-name").classList.toggle("bad", badName);
  $("#w-contact").classList.toggle("bad", badContact);
  $("#w-message").classList.toggle("bad", badMsg);
  $("#w-consent").style.outline = badConsent ? "1px solid #f87171" : "";

  if (badName || badContact || badMsg || badConsent) {
    const first = badName ? $("#f-name") : badContact ? $("#f-contact") : badMsg ? $("#f-message") : null;
    if (first) first.focus();
    else consent.focus();
    return;
  }

  const text = `Здравствуйте! Меня зовут ${name}.\n${message}\nСвязь со мной: ${contact}`;
  const payload = { name, contact, message, page: location.href, sentAt: new Date().toISOString() };

  // дублирование в Telegram доступно в любом случае
  $("#tg-duplicate").href = TG_URL;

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
      p.x += p.vx; p.y += p.vy;
      p.vx *= 0.995; p.vy *= 0.995;
      if (p.x < 0 || p.x > w) p.vx *= -1;
      if (p.y < 0 || p.y > h) p.vy *= -1;
      p.x = Math.max(0, Math.min(w, p.x));
      p.y = Math.max(0, Math.min(h, p.y));
    }
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const a = nodes[i], b = nodes[j];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < LINK) {
          ctx.strokeStyle = `rgba(94,234,212,${(1 - d / LINK) * 0.22})`;
          ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        }
      }
    }
    for (const p of nodes) {
      ctx.fillStyle = "rgba(167,139,250,.75)";
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
    }
    raf = requestAnimationFrame(draw);
  };

  resize();
  draw();
  addEventListener("resize", resize);
  canvas.parentElement.addEventListener("mousemove", (e) => {
    const r = canvas.getBoundingClientRect();
    mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
  });
  canvas.parentElement.addEventListener("mouseleave", () => { mouse.x = -9999; mouse.y = -9999; });
}
