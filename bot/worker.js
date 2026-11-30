/**
 * Синапс34 — бот: клиентский интерфейс + приём заявок + учёт переходов.
 *
 * Возможности:
 *   1. POST от сайта (форма заявки) → пересылка админу + сохранение в KV.
 *   2. Клиенты в Telegram: красивое меню (услуги, цены, сроки, FAQ, заявка).
 *   3. Учёт переходов: метки ?start=site_fab и др. в ссылках на бота.
 *   4. /stats — статистика переходов и заявок (только для ADMIN_CHAT_ID).
 *
 * Настройка (подробно в README.md этой папки):
 *   1. @BotFather → создать бота, получить токен.
 *   2. Узнать свой chat_id через getUpdates.
 *   3. Cloudflare: Worker + секреты BOT_TOKEN, ADMIN_CHAT_ID + KV SYNAPSE_KV.
 *   4. Вебхук: https://api.telegram.org/bot<ТОКЕН>/setWebhook?url=https://<ВОРКЕР>/tg
 */

const SITE_URL = "https://klontim213.github.io/synapse-automation/";
const PHONE = "+7 (905) 063-96-69";
const PHONE_TEL = "tel:+79050639669";
const EMAIL = "timfarazi@mail.ru";
const BRAND = "Синапс34";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

const esc = (s) =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/* ================= клавиатуры ================= */

// главное меню — компактно, по две кнопки в ряду
const mainMenu = {
  reply_markup: {
    inline_keyboard: [
      [
        { text: "🧩 Услуги и автоматизация", callback_data: "svc" },
        { text: "💰 Сколько стоит?", callback_data: "price" },
      ],
      [
        { text: "⏱ Сроки запуска", callback_data: "terms" },
        { text: "❓ Частые вопросы", callback_data: "faq" },
      ],
      [{ text: "📝 Оставить заявку", callback_data: "lead" }],
      [
        { text: "🌐 Открыть сайт", url: SITE_URL },
        { text: "📞 Позвонить Тимуру", url: PHONE_TEL },
      ],
    ],
  },
};

// меню возврата в конце ответов
const backMenu = {
  reply_markup: {
    inline_keyboard: [
      [{ text: "⬅️ Главное меню", callback_data: "home" }],
      [{ text: "📝 Оставить заявку", callback_data: "lead" }],
    ],
  },
};

const leadMenu = {
  reply_markup: {
    inline_keyboard: [
      [{ text: "⬅️ Главное меню", callback_data: "home" }],
    ],
  },
};

const afterLeadMenu = {
  reply_markup: {
    inline_keyboard: [
      [{ text: "🌐 Посмотреть сайт и калькулятор", url: SITE_URL }],
      [{ text: "⬅️ Главное меню", callback_data: "home" }],
    ],
  },
};

/* ================= тексты ================= */

const WELCOME_CLIENT = (name) =>
  `👋 <b>Здравствуйте${name ? ", " + esc(name) : ""}!</b>\n\n` +
  `Я бот студии <b>${BRAND}</b> — автоматизируем бизнес-процессы ` +
  `и внедряем искусственный интеллект.\n\n` +
  `Выберите, что вас интересует 👇 или просто напишите сообщением.`;

const WELCOME_ADMIN =
  `⚙️ <b>Административный режим</b>\n\n` +
  `Привет, Тимур! Бот заявок ${BRAND} на связи.\n` +
  `Команды:\n` +
  `• /stats — статистика переходов и заявок\n` +
  `• /menu — показать клиентское меню`;

const ANSWERS = {
  svc:
    `🧩 <b>Что мы автоматизируем</b>\n\n` +
    `• <b>ИИ-ассистенты и чат-боты</b> — Telegram, WhatsApp, сайт\n` +
    `• <b>Интеграции</b> — 1С, Битрикс24, amoCRM, телефония\n` +
    `• <b>Документы и отчёты</b> — договоры, акты, сверки без ручного труда\n` +
    `• <b>Аналитика и дашборды</b> — цифры бизнеса в реальном времени\n` +
    `• <b>Внедрение ИИ</b> — YandexGPT, GigaChat, локальные модели\n\n` +
    `Начинаем с бесплатного аудита — напишите, что хотите автоматизировать 🚀`,
  price:
    `💰 <b>Ориентиры по бюджету</b>\n\n` +
    `• Аудит процессов — <b>от 30 000 ₽</b>\n` +
    `• Чат-бот / ИИ-ассистент — <b>от 60 000 ₽</b>\n` +
    `• Интеграция CRM / 1С — <b>от 80 000 ₽</b>\n` +
    `• Полное внедрение — <b>80–180 тыс. ₽</b>\n\n` +
    `Точную смету считаем после короткой консультации. ` +
    `На сайте есть удобный калькулятор 👇`,
  terms:
    `⏱ <b>Сроки запуска</b>\n\n` +
    `• Прототип — через <b>14 дней</b>\n` +
    `• Пилотный запуск — <b>1–2 недели</b>\n` +
    `• Полное внедрение — <b>от 3 до 6 недель</b>\n\n` +
    `Срочные задачи берём вне очереди ⚡`,
  faq:
    `❓ <b>Частые вопросы</b>\n\n` +
    `• <b>Данные в безопасности?</b> Работаем по 152-ФЗ, серверы в РФ (Selectel, Timeweb Cloud)\n` +
    `• <b>Работаете по договору?</b> Да, с юрлицами и ИП\n` +
    `• <b>Подписываете NDA?</b> Да, до старта работ\n` +
    `• <b>Почта:</b> ${EMAIL}`,
  lead_prompt:
    `📝 <b>Оставить заявку</b>\n\n` +
    `Опишите одним сообщением вашу задачу: что нужно автоматизировать ` +
    `и как с вами связаться (телефон или @username).\n\n` +
    `Перешлю Тимуру — он ответит в течение рабочего дня 📨`,
  lead_received:
    `✅ <b>Заявка принята!</b>\n\n` +
    `Тимур свяжется с вами в течение рабочего дня. ` +
    `Если вопрос срочный — звоните: ${PHONE}`,
  free_text:
    `Я пока отвечаю по готовым сценариям 🙂\n` +
    `Выберите раздел меню — или нажмите «📝 Оставить заявку», ` +
    `и Тимур ответит лично.`,
};

/* ================= хранилище (KV) ================= */

async function kvGet(env, key, fallback) {
  try {
    const raw = await env.SYNAPSE_KV.get(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

async function kvPut(env, key, value) {
  await env.SYNAPSE_KV.put(key, JSON.stringify(value));
}

async function logTransition(env, source) {
  const t = await kvGet(env, "transitions", {});
  const src = source || "direct";
  t[src] = (t[src] || 0) + 1;
  t.__total = (t.__total || 0) + 1;
  await kvPut(env, "transitions", t);
}

async function logLead(env, lead) {
  const leads = await kvGet(env, "leads", []);
  leads.push({ ...lead, at: new Date().toISOString() });
  if (leads.length > 500) leads.splice(0, leads.length - 500);
  await kvPut(env, "leads", leads);
}

async function getState(env, chatId) {
  return (await kvGet(env, "state:" + chatId, null)) || {};
}

async function setState(env, chatId, state) {
  await kvPut(env, "state:" + chatId, state);
}

/* ================= Telegram API ================= */

async function tg(env, method, payload) {
  const res = await fetch(`https://api.telegram.org/bot${env.BOT_TOKEN}/${method}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return res.json();
}

async function sendMessage(env, chatId, text, extra = {}) {
  return tg(env, "sendMessage", {
    chat_id: chatId,
    text,
    parse_mode: "HTML",
    disable_web_page_preview: true,
    ...extra,
  });
}

function leadText(lead) {
  const time = new Date().toLocaleString("ru-RU", { timeZone: "Europe/Moscow" });
  return [
    "🔔 <b>Новая заявка</b>",
    "",
    `👤 <b>Имя:</b> ${esc(lead.name || "—")}`,
    `☎️ <b>Связь:</b> ${esc(lead.contact || "—")}`,
    `💬 <b>Задача:</b> ${esc(lead.message || "—")}`,
    lead.source ? `🏷 <b>Источник:</b> ${esc(lead.source)}` : "",
    lead.page ? `📄 <b>Страница:</b> ${esc(lead.page)}` : "",
    `<i>${time} (МСК)</i>`,
  ]
    .filter(Boolean)
    .join("\n");
}

async function forwardLeadToAdmin(env, lead) {
  await sendMessage(env, env.ADMIN_CHAT_ID, leadText(lead));
}

/* ================= обработчики Telegram ================= */

async function handleStart(env, msg, payload) {
  const chatId = msg.chat.id;
  const name = msg.from.first_name || "";
  const isAdmin = String(chatId) === String(env.ADMIN_CHAT_ID);
  await logTransition(env, payload);

  if (isAdmin) {
    await sendMessage(env, chatId, WELCOME_ADMIN, mainMenu);
    return;
  }

  await sendMessage(env, chatId, WELCOME_CLIENT(name), mainMenu);

  // уведомление админу о новом пользователе бота
  const src = payload || "прямой переход";
  const uname = msg.from.username ? "@" + msg.from.username : "без username";
  await sendMessage(
    env,
    env.ADMIN_CHAT_ID,
    `👋 <b>Новый пользователь бота</b>\n\n` +
      `Имя: ${esc(name || "—")}\n` +
      `Аккаунт: ${esc(uname)}\n` +
      `Источник: ${esc(src)}`
  );
}

async function handleCallback(env, cq) {
  const chatId = cq.message.chat.id;
  const data = cq.data;
  await tg(env, "answerCallbackQuery", { callback_query_id: cq.id });

  switch (data) {
    case "home":
      return sendMessage(env, chatId, WELCOME_CLIENT(cq.from.first_name || ""), mainMenu);
    case "svc":
      return sendMessage(env, chatId, ANSWERS.svc, backMenu);
    case "price":
      return sendMessage(env, chatId, ANSWERS.price, backMenu);
    case "terms":
      return sendMessage(env, chatId, ANSWERS.terms, backMenu);
    case "faq":
      return sendMessage(env, chatId, ANSWERS.faq, backMenu);
    case "lead":
      await setState(env, chatId, { awaitingLead: true });
      return sendMessage(env, chatId, ANSWERS.lead_prompt, leadMenu);
    default:
      return null;
  }
}

async function handleText(env, msg) {
  const chatId = msg.chat.id;
  const text = (msg.text || "").trim();

  if (text.startsWith("/stats")) {
    if (String(chatId) !== String(env.ADMIN_CHAT_ID)) return null;
    const t = await kvGet(env, "transitions", {});
    const leads = await kvGet(env, "leads", []);
    const total = t.__total || 0;

    const srcLabel = {
      site_fab: "Плавающая кнопка сайта",
      site_contact: "Раздел «Контакты»",
      site_form: "Кнопка «Дублировать в Telegram»",
      direct: "Прямой переход (без метки)",
      telegram: "Заявка из Telegram",
      site_form_lead: "Форма на сайте",
    };
    const rows = Object.entries(t)
      .filter(([k]) => k !== "__total")
      .sort((a, b) => b[1] - a[1])
      .map(([k, v]) => `• ${esc(srcLabel[k] || k)} — <b>${v}</b>`);

    const last = leads
      .slice(-5)
      .reverse()
      .map((l) => {
        const d = new Date(l.at).toLocaleDateString("ru-RU", { timeZone: "Europe/Moscow" });
        const tm = new Date(l.at).toLocaleTimeString("ru-RU", { timeZone: "Europe/Moscow", hour: "2-digit", minute: "2-digit" });
        return `• ${d} ${tm} — ${esc(l.name || "—")} (${esc(l.contact || "—")})`;
      });

    return sendMessage(
      env,
      chatId,
      [
        "📊 <b>Статистика бота</b>",
        "",
        `👥 <b>Переходов в бота всего:</b> ${total}`,
        ...rows.map((r) => r),
        "",
        `📨 <b>Заявок всего:</b> ${leads.length}`,
        ...(last.length ? ["", "<b>Последние заявки:</b>", ...last] : ["", "<i>Заявок пока нет</i>"]),
      ]
        .filter(Boolean)
        .join("\n")
    );
  }

  if (text.startsWith("/menu") || text.startsWith("/start")) {
    return sendMessage(env, chatId, WELCOME_CLIENT(msg.from.first_name || ""), mainMenu);
  }

  const state = await getState(env, chatId);
  if (state.awaitingLead) {
    await setState(env, chatId, {});
    const lead = {
      name: msg.from.first_name || (msg.from.username ? "@" + msg.from.username : "Клиент Telegram"),
      contact: msg.from.username ? "@" + msg.from.username : "Telegram",
      message: text.slice(0, 2000),
      source: "telegram",
    };
    await logLead(env, lead);
    await forwardLeadToAdmin(env, lead);
    await sendMessage(env, chatId, ANSWERS.lead_received, afterLeadMenu);
    return null;
  }

  // свободное сообщение — подсказываем меню
  return sendMessage(env, chatId, ANSWERS.free_text, mainMenu);
}

async function handleTelegramUpdate(env, update) {
  try {
    if (update.message) {
      const msg = update.message;
      if (msg.text && msg.text.startsWith("/start")) {
        const payload = msg.text.split(/\s+/)[1] || "";
        return handleStart(env, msg, payload);
      }
      if (msg.text) return handleText(env, msg);
    }
    if (update.callback_query) return handleCallback(env, update.callback_query);
  } catch (err) {
    console.error("update error:", err);
  }
  return null;
}

/* ================= HTTP-вход ================= */

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: CORS });
    }

    const missing = [];
    if (!env.BOT_TOKEN) missing.push("BOT_TOKEN");
    if (!env.ADMIN_CHAT_ID) missing.push("ADMIN_CHAT_ID");
    if (missing.length) {
      const body = { ok: false, error: "Не заданы секреты: " + missing.join(", ") };
      return url.pathname === "/tg"
        ? Response.json(body, { status: 500 })
        : Response.json(body, { status: 500, headers: CORS });
    }

    if (url.pathname === "/tg" && request.method === "POST") {
      const update = await request.json().catch(() => null);
      if (!update) return Response.json({ ok: false }, { status: 400 });
      await handleTelegramUpdate(env, update);
      return Response.json({ ok: true });
    }

    if (request.method === "POST") {
      const data = await request.json().catch(() => null);
      if (!data) {
        return Response.json({ ok: false, error: "Ожидался JSON" }, { status: 400, headers: CORS });
      }
      const lead = {
        name: (data.name || "—").slice(0, 100),
        contact: (data.contact || "—").slice(0, 100),
        message: (data.message || "—").slice(0, 2000),
        page: (data.page || "").slice(0, 200),
        source: "site_form_lead",
      };
      await logLead(env, lead);
      await forwardLeadToAdmin(env, lead);
      return Response.json({ ok: true }, { headers: CORS });
    }

    return new Response("Синапс34: бот жив. POST — заявка с сайта, /tg — вебхук Telegram.", {
      status: 200,
    });
  },
};