/**
 * Синапс34 — полноценный бот-приложение:
 *   КЛИЕНТЫ: визуальное меню, услуги, кейсы, калькулятор, демо ИИ-ассистента,
 *            пошаговая заявка, «Мои заявки» с статусами.
 *   АДМИН:   /stats (полная аналитика), /leads (журнал заявок), /users,
 *            /broadcast (рассылка), кнопки смены статуса заявок, уведомления.
 *   САЙТ:    POST-заявки с сайта → админу + в журнал.
 *
 * Настройка: @BotFather → токен; секреты BOT_TOKEN, ADMIN_CHAT_ID;
 * KV SYNAPSE_KV; вебхук /tg. Подробно в README.md.
 */

const SITE_URL = "https://klontim213.github.io/synapse-automation/";
const PHONE = "+7 (905) 063-96-69";
const PHONE_TEL = "tel:+79050639669";
const EMAIL = "timfarazi@mail.ru";
const BRAND = "Синапс34";
const MAX_LEADS = 500;

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

const esc = (s) =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const ik = (rows) => ({ reply_markup: { inline_keyboard: rows } });

/* ================= клавиатуры ================= */

const mainMenu = ik([
  [{ text: "🧩 Услуги студии", callback_data: "svc" }],
  [{ text: "🧮 Калькулятор стоимости", callback_data: "calc" }],
  [{ text: "🏆 Кейсы и результаты", callback_data: "cases" }],
  [{ text: "🎮 Демо ИИ-ассистента", callback_data: "demo_on" }],
  [{ text: "❓ Частые вопросы", callback_data: "faq" }],
  [{ text: "📝 Оставить заявку", callback_data: "lead" }],
  [{ text: "📋 Мои заявки", callback_data: "myleads" }],
  [
    { text: "🌐 Сайт и калькулятор", url: SITE_URL },
    { text: "📞 Контакты", callback_data: "contacts" },
  ],
]);

const backMenu = ik([
  [{ text: "⬅️ Главное меню", callback_data: "home" }],
  [{ text: "📝 Оставить заявку", callback_data: "lead" }],
]);

const servicesMenu = ik([
  [{ text: "🤖 ИИ-боты и ассистенты", callback_data: "svc_bots" }],
  [{ text: "🔌 Интеграции CRM / 1С", callback_data: "svc_int" }],
  [{ text: "📄 Документы и отчёты", callback_data: "svc_docs" }],
  [{ text: "📊 Аналитика и дашборды", callback_data: "svc_an" }],
  [{ text: "💰 Сколько стоит?", callback_data: "price" }],
  [{ text: "⬅️ Главное меню", callback_data: "home" }],
]);

const casesMenu = ik([
  [{ text: "🏭 Производство", callback_data: "case_1" }],
  [{ text: "🛍 Розница и e-commerce", callback_data: "case_2" }],
  [{ text: "🚚 Логистика", callback_data: "case_3" }],
  [{ text: "⬅️ Главное меню", callback_data: "home" }],
]);

const leadCancelMenu = ik([[{ text: "❌ Отменить заявку", callback_data: "lead_cancel" }]]);

const afterLeadMenu = ik([
  [{ text: "📋 Мои заявки", callback_data: "myleads" }],
  [{ text: "🌐 Сайт студии", url: SITE_URL }],
  [{ text: "⬅️ Главное меню", callback_data: "home" }],
]);

const myLeadsMenu = ik([[{ text: "⬅️ Главное меню", callback_data: "home" }]]);

/* ================= тексты ================= */

const WELCOME_CLIENT = (name) =>
  `👋 <b>Здравствуйте${name ? ", " + esc(name) : ""}!</b>\n\n` +
  `Я — бот студии <b>${BRAND}</b>. Мы автоматизируем бизнес-процессы ` +
  `и внедряем искусственный интеллект.\n\n` +
  `Здесь можно посмотреть услуги, прикинуть бюджет на калькуляторе, ` +
  `поиграть с демо ИИ-ассистентом и оставить заявку 👇`;

const WELCOME_ADMIN =
  `⚙️ <b>Административный режим</b>\n\n` +
  `Привет, Тимур! Бот ${BRAND} на связи.\n\n` +
  `Команды:\n` +
  `• /stats — аналитика: переходы, заявки, клиенты\n` +
  `• /leads — журнал заявок\n` +
  `• /users — список клиентов бота\n` +
  `• /broadcast текст — рассылка всем клиентам\n` +
  `• /menu — клиентское меню`;

const ANSWERS = {
  svc:
    `🧩 <b>Направления студии</b>\n\n` +
    `Выберите направление — расскажу, что входит и сколько стоит 👇`,
  svc_bots:
    `🤖 <b>ИИ-боты и ассистенты</b>\n\n` +
    `• Чат-боты для Telegram, WhatsApp, VK, сайта\n` +
    `• Голосовые ассистенты для приёма звонков\n` +
    `• Ответы на типовые вопросы клиентов 24/7\n` +
    `• Квалификация лидов и запись на консультацию\n\n` +
    `💰 <b>от 60 000 ₽</b>, запуск от 2 недель`,
  svc_int:
    `🔌 <b>Интеграции</b>\n\n` +
    `• CRM: Битрикс24, amoCRM — заявки, сделки, напоминания\n` +
    `• 1С: накладные, счета, синхронизация остатков\n` +
    `• Телефония, почта, мессенджеры — всё в одном окне\n\n` +
    `💰 <b>от 80 000 ₽</b>, запуск от 3 недель`,
  svc_docs:
    `📄 <b>Документы и отчёты</b>\n\n` +
    `• Договоры, акты, счета — автоматически из шаблонов\n` +
    `• Сверки и отчёты без ручной работы в Excel\n` +
    `• Распознавание входящих документов (ИИ)\n\n` +
    `💰 <b>от 50 000 ₽</b>, запуск от 2 недель`,
  svc_an:
    `📊 <b>Аналитика и дашборды</b>\n\n` +
    `• Единый дашборд бизнеса в реальном времени\n` +
    `• Автоотчёты в Telegram каждое утро\n` +
    `• Прогнозы продаж на основе истории (ИИ)\n\n` +
    `💰 <b>от 70 000 ₽</b>, запуск от 3 недель`,
  price:
    `💰 <b>Ориентиры по бюджету</b>\n\n` +
    `• Аудит процессов — <b>от 30 000 ₽</b>\n` +
    `• Чат-бот / ИИ-ассистент — <b>от 60 000 ₽</b>\n` +
    `• Интеграция CRM / 1С — <b>от 80 000 ₽</b>\n` +
    `• Полное внедрение под ключ — <b>80–180 тыс. ₽</b>\n\n` +
    `Точную смету даст калькулятор или короткая консультация 👇`,
  cases:
    `🏆 <b>Кейсы студии</b>\n\n` +
    `Примеры задач, которые мы решаем. Выберите отрасль 👇`,
  case_1:
    `🏭 <b>Кейс: производство</b>\n\n` +
    `<b>Задача:</b> менеджеры тратили 3 часа в день на заявки и счета.\n` +
    `<b>Решение:</b> ИИ-бот принимает заявки, считает смету, выставляет счёт в 1С.\n` +
    `<b>Результат:</b> обработка заявки — за 4 минуты вместо 40, +22% к повторным продажам.`,
  case_2:
    `🛍 <b>Кейс: розница и e-commerce</b>\n\n` +
    `<b>Задача:</b> 300 одинаковых вопросов в день в мессенджерах.\n` +
    `<b>Решение:</b> ассистент отвечает клиентам 24/7, подбирает товары, принимает заказ.\n` +
    `<b>Результат:</b> конверсия в заказ выросла на 35%, нагрузка на операторов упала вдвое.`,
  case_3:
    `🚚 <b>Кейс: логистика</b>\n\n` +
    `<b>Задача:</b> водители и заказчики звонили уточнить статус доставки.\n` +
    `<b>Решение:</b> бот сам сообщает статус, собирает документы, напоминает о оплате.\n` +
    `<b>Результат:</b> минус 70% звонков, оплаты стали поступать в срок.`,
  faq:
    `❓ <b>Частые вопросы</b>\n\n` +
    `• <b>Данные в безопасности?</b> Да, работаем по 152-ФЗ, серверы в РФ\n` +
    `• <b>Работаете по договору?</b> Да, с юрлицами и ИП\n` +
    `• <b>Подписываете NDA?</b> Да, до старта работ\n` +
    `• <b>Как начать?</b> Оставьте заявку — Тимур свяжется в течение рабочего дня\n\n` +
    `📧 ${EMAIL} · 📞 ${PHONE}`,
  lead_name: `📝 <b>Новая заявка</b> — шаг 1 из 3\n\nКак к вам обращаться? (имя или название компании)`,
  lead_contact: (name) =>
    `📝 <b>Шаг 2 из 3</b>\n\nПриятно познакомиться, ${esc(name)}!\nТеперь укажите телефон или @username — как с вами связаться:`,
  lead_task: `📝 <b>Шаг 3 из 3</b>\n\nОпишите задачу: что нужно автоматизировать, что сейчас отнимает больше всего времени?`,
  lead_cancelled: `Заявка отменена. Если передумаете — меню в один клик 👇`,
  demo_intro:
    `🎮 <b>Демо ИИ-ассистента</b>\n\n` +
    `Это демонстрация: ассистент отвечает по готовым сценариям, ` +
    `как он будет отвечать вашим клиентам.\n\n` +
    `Спросите что-нибудь про <b>сроки</b>, <b>цены</b> или <b>возможности</b> — ` +
    `или напишите любой вопрос. Выключить демо: кнопка ниже.`,
  free_text:
    `Я пока отвечаю по готовым сценариям 🙂\n` +
    `Выберите раздел меню — или нажмите «📝 Оставить заявку», и Тимур ответит лично.`,
};

const STATUS_LABEL = { new: "🆕 Новая", work: "⚙️ В работе", done: "✅ Завершена" };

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
  leads.push(lead);
  if (leads.length > MAX_LEADS) leads.splice(0, leads.length - MAX_LEADS);
  await kvPut(env, "leads", leads);
}

async function getUsers(env) {
  return kvGet(env, "users", {});
}

async function registerUser(env, from, src) {
  const users = await getUsers(env);
  const id = String(from.id);
  if (!users[id]) {
    users[id] = {
      name: from.first_name || "",
      username: from.username || "",
      at: new Date().toISOString(),
      src: src || "direct",
    };
    await kvPut(env, "users", users);
    return true; // новый пользователь
  }
  return false;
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
  const r = await tg(env, "sendMessage", {
    chat_id: chatId,
    text,
    parse_mode: "HTML",
    disable_web_page_preview: true,
    ...extra,
  });
  if (!r || !r.ok) console.error("sendMessage failed:", JSON.stringify(r).slice(0, 400));
  return r;
}

async function answer(env, cq, text, extra = {}) {
  await tg(env, "answerCallbackQuery", { callback_query_id: cq.id });
  if (text) return sendMessage(env, cq.message.chat.id, text, extra);
  return null;
}

/* ================= заявки ================= */

function fmtLeadShort(l) {
  return (
    `<b>Заявка #${l.id}</b> — ${STATUS_LABEL[l.status] || l.status}\n` +
    `👤 ${esc(l.name || "—")} · ${esc(l.contact || "—")}\n` +
    `💬 ${esc((l.message || "").slice(0, 80))}`
  );
}

function adminLeadKeyboard(leadId) {
  return ik([
    [
      { text: "⚙️ В работу", callback_data: `st:work:${leadId}` },
      { text: "✅ Завершена", callback_data: `st:done:${leadId}` },
    ],
  ]);
}

function adminLeadText(l) {
  const time = new Date(l.at).toLocaleString("ru-RU", { timeZone: "Europe/Moscow" });
  return [
    "🔔 <b>Новая заявка</b>",
    "",
    `<b>Заявка #${l.id}</b>`,
    `👤 <b>Имя:</b> ${esc(l.name || "—")}`,
    `☎️ <b>Связь:</b> ${esc(l.contact || "—")}`,
    `💬 <b>Задача:</b> ${esc(l.message || "—")}`,
    l.source ? `🏷 <b>Источник:</b> ${esc(l.source)}` : "",
    l.page ? `📄 <b>Страница:</b> ${esc(l.page)}` : "",
    `<i>${time} (МСК)</i>`,
  ]
    .filter(Boolean)
    .join("\n");
}

async function notifyAdminNewLead(env, lead) {
  await sendMessage(env, env.ADMIN_CHAT_ID, adminLeadText(lead), adminLeadKeyboard(lead.id));
}

async function setLeadStatus(env, leadId, status, adminChat) {
  const leads = await kvGet(env, "leads", []);
  const l = leads.find((x) => String(x.id) === String(leadId));
  if (!l) return { ok: false, reason: "not_found" };
  l.status = status;
  l.statusAt = new Date().toISOString();
  await kvPut(env, "leads", leads);
  const label = STATUS_LABEL[status] || status;
  await sendMessage(env, adminChat, `📌 Заявка #${l.id}: ${label}`);
  if (l.uid && String(l.uid) !== String(adminChat)) {
    const msg =
      status === "work"
        ? `⚙️ <b>Заявка #${l.id} принята в работу!</b>\n\nТимур изучает вашу задачу и скоро свяжется.`
        : `✅ <b>Заявка #${l.id} завершена.</b>\n\nСпасибо за обращение! Если появится ещё задача — будем рады помочь 🚀`;
    await sendMessage(env, l.uid, msg, myLeadsMenu);
  }
  return { ok: true, lead: l };
}

/* ================= демо-ассистент ================= */

function demoReply(text) {
  const t = text.toLowerCase();
  if (/(срок|быстр|когда|долго)/.test(t))
    return (
      `🤖 <b>Демо-ассистент:</b> прототип запускаем за 14 дней, пилот — за 1–2 недели, ` +
      `полное внедрение занимает от 3 до 6 недель. Срочные задачи берём вне очереди ⚡`
    );
  if (/(цен|стоим|сколько|бюджет|дорого|деньг)/.test(t))
    return (
      `🤖 <b>Демо-ассистент:</b> чат-бот — от 60 000 ₽, интеграция CRM/1С — от 80 000 ₽, ` +
      `аудит — от 30 000 ₽. Точную смету считаем после короткой консультации — оставить заявку?`
    );
  if (/(бот|ассистент|ии|искусственн|нейросет|автоматиз)/.test(t))
    return (
      `🤖 <b>Демо-ассистент:</b> я отвечаю клиентам 24/7, квалифицирую заявки и передаю менеджеру ` +
      `только готовых клиентов. Именно такой ассистент может работать на ваш бизнес.`
    );
  if (/(звонок|телефон|связаться|консультац)/.test(t))
    return (
      `🤖 <b>Демо-ассистент:</b> консультация занимает 20–30 минут: разбираем ваш процесс и считаем смету. ` +
      `Оставьте заявку — Тимур перезвонит в течение рабочего дня 📞`
    );
  return (
    `🤖 <b>Демо-ассистент:</b> хороший вопрос! В рабочей версии я отвечаю на базе знаний вашей компании ` +
    `и умею записывать клиента на консультацию. Хотите такого же для своего бизнеса — жмите «📝 Оставить заявку» 👇`
  );
}

/* ================= калькулятор ================= */

const CALC = {
  step: "q1",
  q1: {
    text:
      `🧮 <b>Калькулятор стоимости</b> — вопрос 1 из 2\n\n` +
      `Что нужно автоматизировать?`,
    options: [
      [{ text: "🤖 Бот / ИИ-ассистент", cb: "calc:q2:bots" }],
      [{ text: "🔌 Интеграция CRM / 1С", cb: "calc:q2:int" }],
      [{ text: "📄 Документы и отчёты", cb: "calc:q2:docs" }],
      [{ text: "📊 Аналитика / дашборд", cb: "calc:q2:an" }],
    ],
  },
  q2: {
    text:
      `🧮 <b>Вопрос 2 из 2</b>\n\nКакой объём задачи?`,
    options: [
      [{ text: "🌱 Одна небольшая задача", cb: "calc:res:s" }],
      [{ text: "⚙️ Процесс целиком", cb: "calc:res:m" }],
      [{ text: "🏢 Несколько отделов / компания", cb: "calc:res:l" }],
    ],
  },
};

const CALC_BASE = { bots: 60000, int: 80000, docs: 50000, an: 70000 };
const CALC_MULT = { s: [1, 1.4], m: [1.5, 2.2], l: [2.5, 4] };

function calcResult(area, size) {
  const base = CALC_BASE[area] || 60000;
  const [lo, hi] = CALC_MULT[size] || [1, 1.5];
  const areaName = { bots: "бот / ИИ-ассистент", int: "интеграция", docs: "документооборот", an: "аналитика" }[area];
  const fmt = (n) => n.toLocaleString("ru-RU");
  return (
    `🧮 <b>Ориентировочная смета</b>\n\n` +
    `Задача: <b>${areaName}</b>\n` +
    `Бюджет: <b>от ${fmt(Math.round(base * lo / 1000) * 1000)} ₽ до ${fmt(Math.round(base * hi / 1000) * 1000)} ₽</b>\n` +
    `Срок: ${size === "s" ? "2–3 недели" : size === "m" ? "3–5 недель" : "от 6 недель"}\n\n` +
    `Точную смету зафиксируем после бесплатной консультации. Оставьте заявку — посчитаем под вашу задачу 👇`
  );
}

/* ================= сценарии ================= */

async function startLeadFlow(env, chatId) {
  await setState(env, chatId, { flow: "lead", step: "name" });
  return sendMessage(env, chatId, ANSWERS.lead_name, leadCancelMenu);
}

async function handleLeadStep(env, msg, state) {
  const chatId = msg.chat.id;
  const text = (msg.text || "").trim().slice(0, 1000);
  if (!text) return null;

  if (state.step === "name") {
    await setState(env, chatId, { flow: "lead", step: "contact", name: text });
    return sendMessage(env, chatId, ANSWERS.lead_contact(text), leadCancelMenu);
  }
  if (state.step === "contact") {
    await setState(env, chatId, { flow: "lead", step: "task", name: state.name, contact: text });
    return sendMessage(env, chatId, ANSWERS.lead_task, leadCancelMenu);
  }
  if (state.step === "task") {
    await setState(env, chatId, {});
    const leads = await kvGet(env, "leads", []);
    const lead = {
      id: Date.now().toString(36),
      uid: chatId,
      name: state.name,
      contact: state.contact,
      message: text,
      source: "telegram",
      status: "new",
      at: new Date().toISOString(),
    };
    await logLead(env, lead);
    await notifyAdminNewLead(env, lead);
    await sendMessage(
      env,
      chatId,
      `✅ <b>Заявка #${lead.id} принята!</b>\n\n` +
        `Тимур свяжется с вами в течение рабочего дня. ` +
        `Статус заявки можно посмотреть в разделе «📋 Мои заявки». ` +
        `Если вопрос срочный — звоните: ${PHONE}`,
      afterLeadMenu
    );
    return null;
  }
  return null;
}

async function handleStart(env, msg, payload) {
  const chatId = msg.chat.id;
  const name = msg.from.first_name || "";
  const isAdmin = String(chatId) === String(env.ADMIN_CHAT_ID);
  await logTransition(env, payload);

  if (isAdmin) {
    await sendMessage(env, chatId, WELCOME_ADMIN, mainMenu);
    return;
  }

  const isNew = await registerUser(env, msg.from, payload);
  await sendMessage(env, chatId, WELCOME_CLIENT(name), mainMenu);

  if (isNew) {
    const uname = msg.from.username ? "@" + msg.from.username : "без username";
    await sendMessage(
      env,
      env.ADMIN_CHAT_ID,
      `👋 <b>Новый пользователь бота</b>\n\n` +
        `Имя: ${esc(name || "—")}\n` +
        `Аккаунт: ${esc(uname)}\n` +
        `Источник: ${esc(payload || "прямой переход")}`
    );
  }
}

async function showMyLeads(env, chatId) {
  const leads = (await kvGet(env, "leads", [])).filter(
    (l) => String(l.uid) === String(chatId)
  );
  if (!leads.length) {
    return sendMessage(
      env,
      chatId,
      `📋 <b>Мои заявки</b>\n\nУ вас пока нет заявок. Нажмите «📝 Оставить заявку» — и Тимур подключится.`,
      backMenu
    );
  }
  const rows = leads
    .slice(-5)
    .reverse()
    .map((l) => {
      const d = new Date(l.at).toLocaleDateString("ru-RU", { timeZone: "Europe/Moscow" });
      return `• <b>#${l.id}</b> (${d}) — ${STATUS_LABEL[l.status] || l.status}\n  ${esc((l.message || "").slice(0, 60))}`;
    });
  return sendMessage(
    env,
    chatId,
    `📋 <b>Ваши заявки:</b>\n\n${rows.join("\n\n")}`,
    myLeadsMenu
  );
}

/* ================= админ-команды ================= */

async function cmdStats(env, chatId) {
  const t = await kvGet(env, "transitions", {});
  const leads = await kvGet(env, "leads", []);
  const users = await getUsers(env);
  const total = t.__total || 0;

  const srcLabel = {
    site_fab: "Плавающая кнопка сайта",
    site_contact: "Раздел «Контакты»",
    site_form: "Кнопка «Дублировать в Telegram»",
    direct: "Прямой переход",
    telegram: "Заявка из Telegram",
    site_form_lead: "Форма на сайте",
  };
  const rows = Object.entries(t)
    .filter(([k]) => k !== "__total")
    .sort((a, b) => b[1] - a[1])
    .map(([k, v]) => `• ${esc(srcLabel[k] || k)} — <b>${v}</b>`);

  const byStatus = { new: 0, work: 0, done: 0 };
  leads.forEach((l) => { byStatus[l.status] = (byStatus[l.status] || 0) + 1; });
  const today = new Date().toISOString().slice(0, 10);
  const todayLeads = leads.filter((l) => String(l.at).slice(0, 10) === today).length;

  return sendMessage(
    env,
    chatId,
    [
      "📊 <b>Аналитика бота</b>",
      "",
      `👥 <b>Пользователей бота:</b> ${Object.keys(users).length}`,
      `🔗 <b>Переходов всего:</b> ${total}`,
      ...rows,
      "",
      `📨 <b>Заявок всего:</b> ${leads.length}`,
      `   🆕 новых: ${byStatus.new || 0} · ⚙️ в работе: ${byStatus.work || 0} · ✅ завершено: ${byStatus.done || 0}`,
      `📅 <b>Сегодня заявок:</b> ${todayLeads}`,
      "",
      "<i>Команды: /leads — журнал, /users — клиенты, /broadcast — рассылка</i>",
    ].join("\n")
  );
}

async function cmdLeads(env, chatId) {
  const leads = await kvGet(env, "leads", []);
  if (!leads.length) {
    return sendMessage(env, chatId, "📨 Заявок пока нет.");
  }
  const rows = leads
    .slice(-10)
    .reverse()
    .map((l) => {
      const d = new Date(l.at).toLocaleString("ru-RU", { timeZone: "Europe/Moscow" });
      return (
        `<b>#${l.id}</b> — ${STATUS_LABEL[l.status] || l.status}\n` +
        `👤 ${esc(l.name || "—")} · ${esc(l.contact || "—")}\n` +
        `💬 ${esc((l.message || "").slice(0, 100))}\n` +
        `<i>${d} · ${esc(l.source || "—")}</i>`
      );
    });
  // кнопки статусов для последних 5 заявок
  const kb = [];
  leads.slice(-5).reverse().forEach((l) => {
    kb.push([
      { text: `#${l.id} ⚙️`, callback_data: `st:work:${l.id}` },
      { text: `#${l.id} ✅`, callback_data: `st:done:${l.id}` },
    ]);
  });
  kb.push([{ text: "⬅️ Меню", callback_data: "home" }]);
  return sendMessage(env, chatId, `📨 <b>Последние заявки:</b>\n\n${rows.join("\n\n")}`, ik(kb));
}

async function cmdUsers(env, chatId) {
  const users = await getUsers(env);
  const ids = Object.keys(users);
  if (!ids.length) return sendMessage(env, chatId, "👥 Пользователей пока нет.");
  const rows = ids.slice(-20).reverse().map((id) => {
    const u = users[id];
    const d = new Date(u.at).toLocaleDateString("ru-RU", { timeZone: "Europe/Moscow" });
    return `• ${esc(u.name || "—")} ${u.username ? "(@" + esc(u.username) + ")" : ""} — <i>${d}</i>`;
  });
  return sendMessage(
    env,
    chatId,
    `👥 <b>Клиенты бота (${ids.length}):</b>\n\n${rows.join("\n")}`
  );
}

async function cmdBroadcast(env, chatId, text) {
  const users = await getUsers(env);
  const ids = Object.keys(users).filter((id) => String(id) !== String(env.ADMIN_CHAT_ID));
  if (!ids.length) return sendMessage(env, chatId, "👥 Некому рассылать — клиентов пока нет.");
  let ok = 0, fail = 0;
  for (const id of ids) {
    const r = await sendMessage(env, id, text);
    if (r && r.ok) ok++; else fail++;
    await new Promise((r2) => setTimeout(r2, 35)); // бережём лимиты Telegram
  }
  return sendMessage(env, chatId, `📣 <b>Рассылка завершена.</b>\n\nДоставлено: ${ok}\nНе доставлено: ${fail}`);
}

/* ================= обработчики ================= */

async function handleCallback(env, cq) {
  const chatId = cq.message.chat.id;
  const data = cq.data || "";
  const isAdmin = String(chatId) === String(env.ADMIN_CHAT_ID);

  // смена статуса заявки (админ)
  if (data.startsWith("st:")) {
    const [, status, leadId] = data.split(":");
    if (!isAdmin) return tg(env, "answerCallbackQuery", { callback_query_id: cq.id });
    await tg(env, "answerCallbackQuery", { callback_query_id: cq.id });
    const r = await setLeadStatus(env, leadId, status, chatId);
    if (!r.ok) await sendMessage(env, chatId, "⚠️ Заявка не найдена (возможно, очищена).");
    return null;
  }

  // калькулятор
  if (data.startsWith("calc:")) {
    await tg(env, "answerCallbackQuery", { callback_query_id: cq.id });
    const [, step, val] = data.split(":");
    if (step === "q2") {
      await setState(env, chatId, { calc: val });
      return sendMessage(env, chatId, CALC.q2.text, ik(CALC.q2.options));
    }
    if (step === "res") {
      const state = await getState(env, chatId);
      await setState(env, chatId, {});
      return sendMessage(env, chatId, calcResult(state.calc, val), backMenu);
    }
    return null;
  }

  await tg(env, "answerCallbackQuery", { callback_query_id: cq.id });

  switch (data) {
    case "home":
      await setState(env, chatId, {});
      return sendMessage(env, chatId, WELCOME_CLIENT(cq.from.first_name || ""), mainMenu);
    case "svc":
      return sendMessage(env, chatId, ANSWERS.svc, servicesMenu);
    case "svc_bots":
      return sendMessage(env, chatId, ANSWERS.svc_bots, backMenu);
    case "svc_int":
      return sendMessage(env, chatId, ANSWERS.svc_int, backMenu);
    case "svc_docs":
      return sendMessage(env, chatId, ANSWERS.svc_docs, backMenu);
    case "svc_an":
      return sendMessage(env, chatId, ANSWERS.svc_an, backMenu);
    case "price":
      return sendMessage(env, chatId, ANSWERS.price, backMenu);
    case "cases":
      return sendMessage(env, chatId, ANSWERS.cases, casesMenu);
    case "case_1":
      return sendMessage(env, chatId, ANSWERS.case_1, casesMenu);
    case "case_2":
      return sendMessage(env, chatId, ANSWERS.case_2, casesMenu);
    case "case_3":
      return sendMessage(env, chatId, ANSWERS.case_3, casesMenu);
    case "faq":
      return sendMessage(env, chatId, ANSWERS.faq, backMenu);
    case "contacts":
      return sendMessage(
        env,
        chatId,
        `📞 <b>Контакты студии ${BRAND}</b>\n\n` +
          `Телефон: <b>${PHONE}</b> (нажмите, чтобы скопировать)\n` +
          `Почта: ${EMAIL}\n` +
          `Сайт: ${SITE_URL}\n\n` +
          `Или просто напишите Тимуру через заявку — ответит в течение рабочего дня.`,
        backMenu
      );
    case "lead":
      return startLeadFlow(env, chatId);
    case "lead_cancel":
      await setState(env, chatId, {});
      return sendMessage(env, chatId, ANSWERS.lead_cancelled, mainMenu);
    case "myleads":
      return showMyLeads(env, chatId);
    case "demo_on":
      await setState(env, chatId, { demo: true });
      return sendMessage(
        env,
        chatId,
        ANSWERS.demo_intro,
        ik([[{ text: "⏹ Выйти из демо", callback_data: "demo_off" }]])
      );
    case "demo_off":
      await setState(env, chatId, {});
      return sendMessage(env, chatId, `Демо-режим выключен. Главное меню 👇`, mainMenu);
    default:
      return null;
  }
}

async function handleText(env, msg) {
  const chatId = msg.chat.id;
  const text = (msg.text || "").trim();
  const isAdmin = String(chatId) === String(env.ADMIN_CHAT_ID);

  if (text.startsWith("/stats")) {
    if (!isAdmin) return null;
    return cmdStats(env, chatId);
  }
  if (text.startsWith("/leads")) {
    if (!isAdmin) return null;
    return cmdLeads(env, chatId);
  }
  if (text.startsWith("/users")) {
    if (!isAdmin) return null;
    return cmdUsers(env, chatId);
  }
  if (text.startsWith("/broadcast")) {
    if (!isAdmin) return null;
    const body = text.replace("/broadcast", "").trim();
    if (!body) return sendMessage(env, chatId, "Формат: /broadcast ваш текст");
    return cmdBroadcast(env, chatId, body);
  }
  if (text.startsWith("/menu") || text.startsWith("/start")) {
    return sendMessage(env, chatId, WELCOME_CLIENT(msg.from.first_name || ""), mainMenu);
  }

  const state = await getState(env, chatId);

  // пошаговая заявка
  if (state.flow === "lead") {
    return handleLeadStep(env, msg, state);
  }

  // демо-ассистент
  if (state.demo) {
    return sendMessage(
      env,
      chatId,
      demoReply(text),
      ik([[{ text: "⏹ Выйти из демо", callback_data: "demo_off" }]])
    );
  }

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
      return Response.json(body, { status: 500 });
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
        id: Date.now().toString(36),
        uid: null,
        name: (data.name || "—").slice(0, 100),
        contact: (data.contact || "—").slice(0, 100),
        message: (data.message || "—").slice(0, 2000),
        page: (data.page || "").slice(0, 200),
        source: "site_form_lead",
        status: "new",
        at: new Date().toISOString(),
      };
      await logLead(env, lead);
      await notifyAdminNewLead(env, lead);
      return Response.json({ ok: true }, { headers: CORS });
    }

    return new Response("Синапс34: бот жив. POST — заявка с сайта, /tg — вебхук Telegram.", {
      status: 200,
    });
  },
};