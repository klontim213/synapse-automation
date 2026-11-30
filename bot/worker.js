/**
 * Синапс34 — полноценный бот: клиентское меню + приём заявок + учёт переходов.
 *
 * Возможности:
 *   1. POST от сайта (форма заявки) → пересылка вам + сохранение в KV.
 *   2. Клиенты в Telegram: /start с меню (услуги, цены, FAQ, заявка).
 *   3. Учёт переходов: метки ?start=site_fab и др. в ссылках на бота.
 *   4. /stats — статистика переходов и заявок (только для вашего chat_id).
 *
 * Настройка (подробно в README.md этой папки):
 *   1. @BotFather → создать бота, получить токен.
 *   2. Узнать свой chat_id через getUpdates.
 *   3. Cloudflare: создать Worker, вставить код, добавить секреты
 *      BOT_TOKEN и ADMIN_CHAT_ID и привязать KV-неймспейс SYNAPSE_KV.
 *   4. Указать вебхук:
 *      https://api.telegram.org/bot<ТОКЕН>/setWebhook?url=https://<ВАШ-ВОРКЕР>/tg
 *   5. В src/main.js сайта прописать URL воркера в WEBHOOK_URL.
 */

const SITE_URL = "https://klontim213.github.io/synapse-automation/";
const PHONE = "+7 (905) 063-96-69";
const EMAIL = "timfarazi@mail.ru";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

const esc = (s) =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/* ================= клиентское меню ================= */

const MENU = {
  reply_markup: {
    inline_keyboard: [
      [{ text: "Услуги и автоматизация", callback_data: "svc" }],
      [{ text: "Сколько стоит?", callback_data: "price" }],
      [{ text: "Сроки запуска", callback_data: "terms" }],
      [{ text: "Оставить заявку", callback_data: "lead" }],
      [{ text: "Сайт с калькулятором и демо-ИИ", url: SITE_URL }],
      [{ text: "Позвонить Тимуру", url: "tel:" + PHONE.replace(/[^+\d]/g, "") }],
    ],
  },
};

const ANSWERS = {
  svc:
    "Мы автоматизируем бизнес-процессы:\n" +
    "• ИИ-ассистенты и чат-боты (Telegram, WhatsApp)\n" +
    "• Интеграции 1С, Битрикс24, amoCRM\n" +
    "• Документы, отчёты, сверки без ручного труда\n" +
    "• Аналитика и дашборды\n" +
    "• Внедрение ИИ: YandexGPT, GigaChat, локальные модели\n\n" +
    "Начинаем с бесплатного аудита — напишите, что хотите автоматизировать.",
  price:
    "Ориентиры по бюджету:\n" +
    "• Аудит процессов — от 30 000 ₽\n" +
    "• Чат-бот / ИИ-ассистент — от 60 000 ₽\n" +
    "• Интеграция CRM / 1С — от 80 000 ₽\n" +
    "• Полное внедрение — 80–180 тыс. ₽\n\n" +
    "Точную смету считаем после короткой консультации. На сайте есть калькулятор — " +
    SITE_URL,
  terms:
    "Сроки:\n" +
    "• Прототип — через 14 дней\n" +
    "• Пилотный запуск — 1–2 недели\n" +
    "• Полное внедрение — от 3 до 6 недель\n\nСрочные задачи берём вне очереди.",
  faq:
    "Частые вопросы:\n" +
    "• Данные — в рамках 152-ФЗ, серверы в РФ (Selectel, Timeweb Cloud)\n" +
    "• Работаем по договору с юрлицами и ИП\n" +
    "• NDA подписываем до старта работ\n" +
    `• Почта: ${EMAIL}`,
  lead_prompt:
    "Опишите одним сообщением вашу задачу: что нужно автоматизировать и как с вами связаться. " +
    "Перешлю Тимуру — он ответит в течение рабочего дня.",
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
  return tg(env, "sendMessage", { chat_id: chatId, text, ...extra });
}

async function forwardLeadToAdmin(env, lead) {
  const time = new Date().toLocaleString("ru-RU", { timeZone: "Europe/Moscow" });
  const text = [
    "<b>Новая заявка (Синапс34)</b>",
    "",
    `<b>Имя:</b> ${esc(lead.name || "—")}`,
    `<b>Связь:</b> ${esc(lead.contact || "—")}`,
    `<b>Задача:</b> ${esc(lead.message || "—")}`,
    lead.source ? `<b>Источник:</b> ${esc(lead.source)}` : "",
    lead.page ? `<b>Страница:</b> ${esc(lead.page)}` : "",
    `<i>${time} (МСК)</i>`,
  ]
    .filter(Boolean)
    .join("\n");
  await sendMessage(env, env.ADMIN_CHAT_ID, text, { parse_mode: "HTML" });
}

/* ================= обработка обновлений Telegram ================= */

async function handleStart(env, msg, payload) {
  const chatId = msg.chat.id;
  const name = msg.from.first_name || "";
  await logTransition(env, payload);
  if (String(chatId) === String(env.ADMIN_CHAT_ID)) {
    await sendMessage(env, chatId, "Привет, Тимур! Это твой бот заявок.\n/stats — статистика переходов и лидов.", MENU);
    return;
  }
  await sendMessage(
    env,
    chatId,
    `Здравствуйте, ${name ? esc(name) + "!" : "добрый день!"}\n\n` +
      "Я бот студии Синапс34: автоматизация бизнес-процессов и внедрение ИИ. " +
      "Выберите, что вас интересует — или сразу опишите задачу сообщением.",
    MENU
  );
}

async function handleCallback(env, cq) {
  const chatId = cq.message.chat.id;
  const data = cq.data;
  await tg(env, "answerCallbackQuery", { callback_query_id: cq.id });
  if (data === "svc") return sendMessage(env, chatId, ANSWERS.svc, MENU);
  if (data === "price") return sendMessage(env, chatId, ANSWERS.price, MENU);
  if (data === "terms") return sendMessage(env, chatId, ANSWERS.terms, MENU);
  if (data === "faq") return sendMessage(env, chatId, ANSWERS.faq, MENU);
  if (data === "lead") {
    await setState(env, chatId, { awaitingLead: true });
    return sendMessage(env, chatId, ANSWERS.lead_prompt);
  }
  return null;
}

async function handleText(env, msg) {
  const chatId = msg.chat.id;
  const text = (msg.text || "").trim();

  if (text.startsWith("/stats")) {
    if (String(chatId) !== String(env.ADMIN_CHAT_ID)) return null;
    const t = await kvGet(env, "transitions", {});
    const leads = await kvGet(env, "leads", []);
    const rows = Object.entries(t)
      .filter(([k]) => k !== "__total")
      .sort((a, b) => b[1] - a[1])
      .map(([k, v]) => `• ${k}: ${v}`)
      .join("\n");
    const last = leads
      .slice(-5)
      .reverse()
      .map((l) => {
        const d = new Date(l.at).toLocaleDateString("ru-RU", { timeZone: "Europe/Moscow" });
        return `• ${d} — ${esc(l.name || "—")} (${esc(l.contact || "—")})`;
      })
      .join("\n");
    return sendMessage(
      env,
      chatId,
      [
        "<b>Статистика бота</b>",
        "",
        "<b>Переходы в бота:</b> " + (t.__total || 0),
        rows || "• данных пока нет",
        "",
        "<b>Заявок всего:</b> " + leads.length,
        last ? "\n<b>Последние заявки:</b>\n" + last : "",
      ]
        .filter(Boolean)
        .join("\n"),
      { parse_mode: "HTML" }
    );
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
    await sendMessage(
      env,
      chatId,
      "Заявка принята! Тимур свяжется с вами в течение рабочего дня. Если срочно — звоните: " + PHONE,
      MENU
    );
    return null;
  }

  // свободное сообщение: подсказываем меню
  return sendMessage(
    env,
    chatId,
    "Я пока отвечаю по готовым сценариям. Выберите раздел меню — или нажмите «Оставить заявку», и Тимур ответит лично.",
    MENU
  );
}

async function handleTelegramUpdate(env, update) {
  if (update.message) {
    const msg = update.message;
    if (msg.text && msg.text.startsWith("/start")) {
      const payload = msg.text.split(/\s+/)[1] || "";
      return handleStart(env, msg, payload);
    }
    if (msg.text) return handleText(env, msg);
  }
  if (update.callback_query) return handleCallback(env, update.callback_query);
  return null;
}

/* ================= входящие запросы ================= */

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: CORS });
    }

    if (url.pathname === "/tg" && request.method === "POST") {
      const missing = [];
      if (!env.BOT_TOKEN) missing.push("BOT_TOKEN");
      if (!env.ADMIN_CHAT_ID) missing.push("ADMIN_CHAT_ID");
      if (missing.length) {
        return Response.json({ ok: false, error: "Не заданы секреты: " + missing.join(", ") });
      }
      const update = await request.json().catch(() => null);
      if (!update) return Response.json({ ok: false }, { status: 400 });
      await handleTelegramUpdate(env, update);
      return Response.json({ ok: true });
    }

    if (request.method === "POST") {
      const missing = [];
      if (!env.BOT_TOKEN) missing.push("BOT_TOKEN");
      if (!env.ADMIN_CHAT_ID) missing.push("ADMIN_CHAT_ID");
      if (missing.length) {
        return Response.json(
          { ok: false, error: `Не заданы секреты: ${missing.join(", ")}` },
          { status: 500, headers: CORS }
        );
      }
      const data = await request.json().catch(() => null);
      if (!data) {
        return Response.json({ ok: false, error: "Ожидался JSON" }, { status: 400, headers: CORS });
      }
      const lead = {
        name: (data.name || "—").slice(0, 100),
        contact: (data.contact || "—").slice(0, 100),
        message: (data.message || "—").slice(0, 2000),
        page: (data.page || "").slice(0, 200),
        source: "site_form",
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