/**
 * Синапс34 — полноценный бот-приложение:
 * КЛИЕНТЫ: визуальное меню, услуги, кейсы, калькулятор, демо ИИ-ассистента,
 * мини-приложение (WebApp), пошаговая заявка, «Мои заявки» с статусами.
 * АДМИН: /stats (полная аналитика), /leads (журнал заявок), /users,
 * /broadcast (рассылка), кнопки смены статуса заявок, уведомления.
 * САЙТ: POST-заявки с сайта и мини-приложения → админу + в журнал.
 *
 * Настройка: @BotFather → токен; секреты BOT_TOKEN, ADMIN_CHAT_ID;
 * KV SYNAPSE_KV; вебхук /tg. Подробно в README.md.
 */

const SITE_URL ="https://klontim213.github.io/synapse-automation/";
const MINIAPP_URL ="https://synapse34-bot.timfarazi134.workers.dev/app";
const PHONE ="+7 (905) 063-96-69";
const PHONE_TEL ="tel:+79050639669";
const EMAIL ="timfarazi@mail.ru";
const BRAND ="Синапс34";
const MAX_LEADS = 500;

const CORS = {
"Access-Control-Allow-Origin":"*",
"Access-Control-Allow-Methods":"POST, OPTIONS",
"Access-Control-Allow-Headers":"Content-Type",
};

const esc = (s) =>
  String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");

const ik = (rows) => ({ reply_markup: { inline_keyboard: rows } });

/* ================= клавиатуры ================= */

const mainMenu = (env) => ik([
  [{ text:"Открыть приложение Синапс34", web_app: { url: MINIAPP_URL } }],
  [
    { text:"Калькулятор выгоды", web_app: { url: MINIAPP_URL + "?tab=calc" } },
    { text:"Демо ИИ", web_app: { url: MINIAPP_URL + "?tab=demo" } },
  ],
  [
    { text:"Услуги и цены", callback_data:"services" },
    { text:"Кейсы", callback_data:"cases" },
  ],
  [
    { text:"Оставить заявку в чате", callback_data:"lead_start" },
    { text:"Написать Тимуру", url:"tg://user?id=" + String(env.ADMIN_CHAT_ID || "") },
  ],
  [
    { text:"Мои заявки", callback_data:"myleads" },
    { text:"Безопасность и 152-ФЗ", callback_data:"security" },
  ],
]);

const backMenu = ik([
  [{ text:"Главное меню", callback_data:"home" }],
  [{ text:"Оставить заявку", callback_data:"lead" }],
]);

const servicesMenu = ik([
  [{ text:"ИИ-боты и ассистенты", callback_data:"svc_bots" }],
  [{ text:"Интеграции CRM / 1С", callback_data:"svc_int" }],
  [{ text:"Документы и отчёты", callback_data:"svc_docs" }],
  [{ text:"Аналитика и дашборды", callback_data:"svc_an" }],
  [{ text:"Сколько стоит?", callback_data:"price" }],
  [{ text:"Главное меню", callback_data:"home" }],
]);

const casesMenu = ik([
  [{ text:"Производство", callback_data:"case_1" }],
  [{ text:"Розница и e-commerce", callback_data:"case_2" }],
  [{ text:"Логистика", callback_data:"case_3" }],
  [{ text:"Главное меню", callback_data:"home" }],
]);

const leadCancelMenu = ik([[{ text:"Отменить заявку", callback_data:"lead_cancel" }]]);

const afterLeadMenu = ik([
  [{ text:"Мои заявки", callback_data:"myleads" }],
  [{ text:"Сайт студии", url: SITE_URL }],
  [{ text:"Главное меню", callback_data:"home" }],
]);

const myLeadsMenu = ik([[{ text:"Главное меню", callback_data:"home" }]]);

/* ================= тексты ================= */

const WELCOME_CLIENT = (name) =>
`<b>Здравствуйте${name ? ", " + esc(name) : ""}!</b>\n\n ` +
`Я — бот студии <b>${BRAND}</b>. Мы автоматизируем бизнес-процессы ` +
`и внедряем искусственный интеллект.\n\n ` +
`<blockquote>Рабочий прототип — за 14 дней. Данные — на серверах в РФ, по 152-ФЗ.</blockquote>\n\n ` +
`Здесь можно посмотреть услуги, прикинуть бюджет на калькуляторе, ` +
`поиграть с демо ИИ-ассистентом и оставить заявку.\n\n ` +
`<i>Мы на связи в MAX и Telegram — выбирайте удобный мессенджер.</i>`;

const WELCOME_ADMIN =
`<b>Административный режим</b>\n\n ` +
`Привет, Тимур! Бот ${BRAND} на связи.\n\n ` +
`Команды:\n ` +
`• /stats — аналитика: переходы, заявки, клиенты\n ` +
`• /leads — журнал заявок\n ` +
`• /users — список клиентов бота\n ` +
`• /broadcast текст — рассылка всем клиентам\n ` +
`• /menu — клиентское меню`;

const WELCOME_BACK = (name) =>
`<b>С возвращением${name ? ", " + esc(name) : ""}!</b>\n\n ` +
`Что интересно сегодня: подбор решения, калькулятор бюджета, ` +
`статус заявки — или задать вопрос? Меню ниже.`;

const HELP_TEXT =
`<b>Что умеет этот бот</b>\n\n ` +
`• Услуги — направления, состав работ, цены\n ` +
`• Калькулятор — ориентировочная смета за 2 вопроса\n ` +
`• Подбор решения — расскажите, что отнимает время, предложим, что автоматизировать\n ` +
`• Кейсы — как это работает на практике\n ` +
`• Демо ИИ — потестируйте ассистента на вопросах про сроки и цены\n ` +
`• Заявка — имя, контакт, задача; ответ в течение рабочего дня\n ` +
`• Мои заявки — статусы в реальном времени\n\n ` +
`Можно просто написать вопрос — например «сколько стоит бот» или «какие сроки», ` +
`я отвечу сразу. ${PHONE} · ${EMAIL}`;

const ANSWERS = {
  svc:
`<b>Направления студии</b>\n\n ` +
`Выберите направление — расскажу, что входит и сколько стоит`,
  svc_bots:
`<b>ИИ-боты и ассистенты</b>\n\n ` +
`• Чат-боты для Telegram, WhatsApp, VK, сайта\n ` +
`• Голосовые ассистенты для приёма звонков\n ` +
`• Ответы на типовые вопросы клиентов 24/7\n ` +
`• Квалификация лидов и запись на консультацию\n\n ` +
`<b>от 60 000 ₽</b>, запуск от 2 недель`,
  svc_int:
`<b>Интеграции</b>\n\n ` +
`• CRM: Битрикс24, amoCRM — заявки, сделки, напоминания\n ` +
`• 1С: накладные, счета, синхронизация остатков\n ` +
`• Телефония, почта, мессенджеры — всё в одном окне\n\n ` +
`<b>от 80 000 ₽</b>, запуск от 3 недель`,
  svc_docs:
`<b>Документы и отчёты</b>\n\n ` +
`• Договоры, акты, счета — автоматически из шаблонов\n ` +
`• Сверки и отчёты без ручной работы в Excel\n ` +
`• Распознавание входящих документов (ИИ)\n\n ` +
`<b>от 50 000 ₽</b>, запуск от 2 недель`,
  svc_an:
`<b>Аналитика и дашборды</b>\n\n ` +
`• Единый дашборд бизнеса в реальном времени\n ` +
`• Автоотчёты в Telegram каждое утро\n ` +
`• Прогнозы продаж на основе истории (ИИ)\n\n ` +
`<b>от 70 000 ₽</b>, запуск от 3 недель`,
  price:
`<b>Ориентиры по бюджету</b>\n\n ` +
`• Аудит процессов — <b>от 30 000 ₽</b>\n ` +
`• Чат-бот / ИИ-ассистент — <b>от 60 000 ₽</b>\n ` +
`• Интеграция CRM / 1С — <b>от 80 000 ₽</b>\n ` +
`• Полное внедрение под ключ — <b>80–180 тыс. ₽</b>\n\n ` +
`Точную смету даст калькулятор или короткая консультация`,
  cases:
`<b>Кейсы студии</b>\n\n ` +
`Примеры задач, которые мы решаем. Выберите отрасль`,
  case_1:
`<b>Кейс: производство</b>\n\n ` +
`<b>Задача:</b> менеджеры тратили 3 часа в день на заявки и счета.\n ` +
`<b>Решение:</b> ИИ-бот принимает заявки, считает смету, выставляет счёт в 1С.\n ` +
`<b>Результат:</b> обработка заявки — за 4 минуты вместо 40, +22% к повторным продажам.`,
  case_2:
`<b>Кейс: розница и e-commerce</b>\n\n ` +
`<b>Задача:</b> 300 одинаковых вопросов в день в мессенджерах.\n ` +
`<b>Решение:</b> ассистент отвечает клиентам 24/7, подбирает товары, принимает заказ.\n ` +
`<b>Результат:</b> конверсия в заказ выросла на 35%, нагрузка на операторов упала вдвое.`,
  case_3:
`<b>Кейс: логистика</b>\n\n ` +
`<b>Задача:</b> водители и заказчики звонили уточнить статус доставки.\n ` +
`<b>Решение:</b> бот сам сообщает статус, собирает документы, напоминает о оплате.\n ` +
`<b>Результат:</b> минус 70% звонков, оплаты стали поступать в срок.`,
  faq:
`<b>Частые вопросы</b>\n\n ` +
`• <b>Данные в безопасности?</b> Да, работаем по 152-ФЗ, серверы в РФ\n ` +
`• <b>Работаете по договору?</b> Да, с юрлицами и ИП\n ` +
`• <b>Подписываете NDA?</b> Да, до старта работ\n ` +
`• <b>Как начать?</b> Оставьте заявку — Тимур свяжется в течение рабочего дня\n\n ` +
` ${EMAIL} · ${PHONE}`,
  lead_name:`<b>Новая заявка</b> — шаг 1 из 3\n\nКак к вам обращаться? (имя или название компании)`,
  lead_contact: (name) =>
`<b>Шаг 2 из 3</b>\n\nПриятно познакомиться, ${esc(name)}!\nТеперь укажите телефон или @username — как с вами связаться:`,
  lead_task:`<b>Шаг 3 из 3</b>\n\nОпишите задачу: что нужно автоматизировать, что сейчас отнимает больше всего времени?`,
  lead_cancelled:`Заявка отменена. Если передумаете — меню в один клик`,
  demo_intro:
`<b>Демо ИИ-ассистента</b>\n\n ` +
`Это демонстрация: ассистент отвечает по готовым сценариям, ` +
`как он будет отвечать вашим клиентам.\n\n ` +
`Спросите что-нибудь про <b>сроки</b>, <b>цены</b> или <b>возможности</b> — ` +
`или напишите любой вопрос. Выключить демо: кнопка ниже.`,
  security:
`<b>Безопасность и 152-ФЗ</b>

 ` +
`• Данные клиентов храним на серверах в РФ
 ` +
`• Передача — только по шифрованным каналам
 ` +
`• Работаем по 152-ФЗ «О персональных данных», подписываем NDA до старта
 ` +
`• Доступ к заявкам — только у администратора студии

 ` +
`Оператор ПДн: самозанятый Фарази Т. А., ИНН 340347381067, ${EMAIL}`,
  free_text:
`Я пока отвечаю по готовым сценариям \n ` +
`Выберите раздел меню — или нажмите «Оставить заявку», и Тимур ответит лично.`,
};

const STATUS_LABEL = { new:" Новая", work:" В работе", done:" Завершена" };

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
  const t = await kvGet(env,"transitions", {});
  const src = source ||"direct";
  t[src] = (t[src] || 0) + 1;
  t.__total = (t.__total || 0) + 1;
  await kvPut(env,"transitions", t);
}

async function logLead(env, lead) {
  const leads = await kvGet(env,"leads", []);
  leads.push(lead);
  if (leads.length > MAX_LEADS) leads.splice(0, leads.length - MAX_LEADS);
  await kvPut(env,"leads", leads);
}

async function getUsers(env) {
  return kvGet(env,"users", {});
}

async function registerUser(env, from, src) {
  const users = await getUsers(env);
  const id = String(from.id);
  if (!users[id]) {
    users[id] = {
      name: from.first_name ||"",
      username: from.username ||"",
      at: new Date().toISOString(),
      src: src ||"direct",
    };
    await kvPut(env,"users", users);
    return true; // новый пользователь
  }
  return false;
}

async function getState(env, chatId) {
  return (await kvGet(env,"state:" + chatId, null)) || {};
}

async function setState(env, chatId, state) {
  await kvPut(env,"state:" + chatId, state);
}

/* ================= сетевые вызовы с таймаутом ================= */

async function safeFetch(url, options = {}, timeoutMs = 8000) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: ctrl.signal });
  } catch (err) {
    console.error("safeFetch failed:", url.slice(0, 80), err && err.message);
    return null;
  } finally {
    clearTimeout(timer);
  }
}

/* ================= Telegram API ================= */

async function tg(env, method, payload) {
  try {
    const res = await safeFetch(`https://api.telegram.org/bot${env.BOT_TOKEN}/${method}`, {
      method:"POST",
      headers: {"Content-Type":"application/json" },
      body: JSON.stringify(payload),
    });
    if (!res) return null;
    return await res.json().catch(() => null);
  } catch (err) {
    console.error("tg error:", method, err && err.message);
    return null;
  }
}

/* ================= MAX (МАКС) Bot API =================
 * Внутренний идентификатор пользователя MAX:"max:" + user_id.
 * Все сценарии общие с Telegram — sendMessage/answer маршрутизируют по префиксу.
 * API: https://platform-api2.max.ru, токен — в MAX_BOT_TOKEN.
 */

const MAX_BASE = (env) => env.MAX_API_BASE ||"https://platform-api.max.ru";
const MAX_BOT_USERNAME ="se15223537_bot";

function isMaxId(chatId) {
  return String(chatId).startsWith("max");
}

// конвертация Telegram-клавиатуры в attachment inline_keyboard MAX
function tgKeyboardToMax(extra) {
  const rows = extra && extra.reply_markup && extra.reply_markup.inline_keyboard;
  if (!rows || !rows.length) return null;
  const buttons = rows
    .map((row) =>
      row
        .map((b) => {
          if (b.callback_data) return { type:"callback", text: b.text, payload: String(b.callback_data) };
          if (b.url) {
            // MAX принимает только http(s)-ссылки; tg://user заменяем на экран контактов
            if (!/^https?:\/\//.test(b.url)) return { type:"callback", text: b.text, payload:"contacts" };
            return { type:"link", text: b.text, url: b.url };
          }
          // в MAX open_app указывает на мини-приложение бота по его публичному имени
          if (b.web_app && b.web_app.url) return { type:"open_app", text: b.text, web_app: MAX_BOT_USERNAME };
          return null;
        })
        .filter(Boolean)
    )
    .filter((r) => r.length);
  if (!buttons.length) return null;
  return [{ type:"inline_keyboard", payload: { buttons } }];
}

async function maxApi(env, method, path, body) {
  try {
    const res = await safeFetch(`${MAX_BASE(env)}${path}`, {
      method,
      headers: {
"Content-Type":"application/json",
        Authorization: env.MAX_BOT_TOKEN,
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    if (!res) return null;
    const data = await res.json().catch(() => null);
    if (!res.ok || (data && data.success === false)) {
      console.error(`MAX API ${method} ${path} failed:`, res.status, JSON.stringify(data).slice(0, 300));
    }
    return data;
  } catch (err) {
    console.error("maxApi error:", method, path, err && err.message);
    return null;
  }
}

async function maxSend(env, chatId, text, extra = {}) {
  const userId = String(chatId).slice(4); // убрать"max:"
  const body = {
    // MAX поддерживает ограниченный HTML — blockquote заменяем курсивом
    text: String(text).replace(/<blockquote>/g,"<i>").replace(/<\/blockquote>/g,"</i>").slice(0, 3900),
    format:"html",
    notify: true,
  };
  const kb = tgKeyboardToMax(extra);
  if (kb) body.attachments = kb;
  let res = await maxApi(env,"POST",`/messages?user_id=${encodeURIComponent(userId)}`, body);
  // если MAX отклонил сообщение из-за кнопок/разметки — всегда доставляем текст без клавиатуры
  if (!res || res.success === false) {
    console.error("maxSend: повтор без attachments");
    delete body.attachments;
    body.text = body.text.replace(/<[^>]+>/g,"").slice(0, 3900);
    delete body.format;
    res = await maxApi(env,"POST",`/messages?user_id=${encodeURIComponent(userId)}`, body);
  }
  try { await kvPut(env,"debug:max:send:" + Date.now(), JSON.stringify({ userId, res }).slice(0, 1500)); } catch (e) {}
  return res;
}

async function sendMessage(env, chatId, text, extra = {}) {
  if (isMaxId(chatId)) return maxSend(env, chatId, text, extra);
  const r = await tg(env,"sendMessage", {
    chat_id: chatId,
    text,
    parse_mode:"HTML",
    disable_web_page_preview: true,
    ...extra,
  });
  if (!r || !r.ok) console.error("sendMessage failed:", JSON.stringify(r).slice(0, 400));
  return r;
}

async function answer(env, cq, text, extra = {}) {
  if (isMaxId(cq.message.chat.id)) {
    // подтверждение нажатия кнопки в MAX
    if (cq.id) await maxApi(env,"POST",`/answers?callback_id=${encodeURIComponent(cq.id)}`, {});
    if (text) return maxSend(env, cq.message.chat.id, text, extra);
    return null;
  }
  await tg(env,"answerCallbackQuery", { callback_query_id: cq.id });
  if (text) return sendMessage(env, cq.message.chat.id, text, extra);
  return null;
}

/* ================= подбор решения (квиз) ================= */

const QUIZ = {
  text:
`<b>Подбор решения</b>\n\n ` +
`Ответьте на один вопрос — подскажем, что принесёт больше пользы быстрее всего.\n\n ` +
`<b>Что сейчас больше всего отнимает время?</b>`,
  options: [
    [{ text:"Заявки, звонки, переписка с клиентами", cb:"quiz:leads" }],
    [{ text:"Документы, счета, отчёты", cb:"quiz:docs" }],
    [{ text:"Перенос данных между программами", cb:"quiz:sync" }],
    [{ text:"Не вижу цифр по бизнесу", cb:"quiz:an" }],
  ],
};

const QUIZ_RESULT = {
  leads: {
    title:" Вам подойдёт ИИ-бот / ассистент",
    body:
`Он примет на себя первичные обращения: ответит на типовые вопросы, ` +
`квалифицирует заявку и запишет клиента на консультацию — 24/7, без выходных.\n\n ` +
` Ориентир: <b>от 60 000 ₽</b>, запуск от 2 неделей.`,
    calc:"calc:q2:bots",
  },
  docs: {
    title:" Вам подойдёт автоматизация документов",
    body:
`Договоры, акты, счета и отчёты будут формироваться сами из шаблонов, ` +
`а входящие документы распознает ИИ — без ручной работы в Word и Excel.\n\n ` +
` Ориентир: <b>от 50 000 ₽</b>, запуск от 2 недель.`,
    calc:"calc:q2:docs",
  },
  sync: {
    title:" Вам подойдёт интеграция систем",
    body:
`Свяжем CRM (Битрикс24, amoCRM), 1С, телефонию и почту: данные будут ` +
`переходить между системами автоматически, без двойного ввода.\n\n ` +
` Ориентир: <b>от 80 000 ₽</b>, запуск от 3 недель.`,
    calc:"calc:q2:int",
  },
  an: {
    title:" Вам подойдёт аналитика и дашборд",
    body:
`Соберём ключевые цифры бизнеса в один экран в реальном времени ` +
`и настроим автоотчёты каждое утро. Прогнозы продаж — по желанию.\n\n ` +
` Ориентир: <b>от 70 000 ₽</b>, запуск от 3 недель.`,
    calc:"calc:q2:an",
  },
};

function quizMenuFor(key) {
  const r = QUIZ_RESULT[key];
  return ik([
    [{ text:"Оставить заявку", callback_data:"lead" }],
    [{ text:"Посчитать на калькуляторе", callback_data: r.calc }],
    [{ text:"Главное меню", callback_data:"home" }],
  ]);
}

/* ================= быстрые ответы на вопросы ================= */

function quickReply(text) {
  const t = text.toLowerCase();
  if (/(цен|стоим|сколько|бюджет|дорого|прайс|тариф)/.test(t))
    return {
      text:
`<b>По ценам коротко:</b>\n\n ` +
`• Аудит процессов — от 30 000 ₽\n ` +
`• Чат-бот / ИИ-ассистент — от 60 000 ₽\n ` +
`• Интеграция CRM / 1С — от 80 000 ₽\n ` +
`• Под ключ — 80–180 тыс. ₽\n\n ` +
`Точную смету посчитает калькулятор или короткая консультация`,
      menu: ik([
        [{ text:"Калькулятор", callback_data:"calc" }],
        [{ text:"Оставить заявку", callback_data:"lead" }],
        [{ text:"Меню", callback_data:"home" }],
      ]),
    };
  if (/(срок|быстр|когда|долго|время)/.test(t))
    return {
      text:
`⏱ <b>По срокам:</b>\n\n ` +
`• Прототип — 14 дней\n ` +
`• Чат-бот / ассистент — 2–3 недели\n ` +
`• Интеграция CRM / 1С — 3–5 недель\n ` +
`• Полное внедрение — от 6 недель\n\n ` +
`Срочные задачи берём вне очереди`,
      menu: ik([
        [{ text:"Оставить заявку", callback_data:"lead" }],
        [{ text:"Меню", callback_data:"home" }],
      ]),
    };
  if (/(договор|юрлиц|ип|оферт|nds|ндс|оплат)/.test(t))
    return {
      text:
`<b>Формальности — без сюрпризов:</b>\n\n ` +
`• Работаем по договору с юрлицами и ИП\n ` +
`• Подписываем NDA до старта работ\n ` +
`• Оплата поэтапная: 50% / 50% или по вехам\n ` +
`• Данные — по 152-ФЗ, серверы в РФ`,
      menu: ik([
        [{ text:"Оставить заявку", callback_data:"lead" }],
        [{ text:"Меню", callback_data:"home" }],
      ]),
    };
  if (/(гаранти|поддерж|обслуж|слом|не работает)/.test(t))
    return {
      text:
`<b>Гарантии и поддержка:</b>\n\n ` +
`• Гарантия на работу бота — 3 месяца\n ` +
`• Первый месяц поддержки — бесплатно\n ` +
`• Дальше — пакет поддержки от 10 000 ₽/мес или по факту\n ` +
`• Реакция на сбои — в течение рабочего дня`,
      menu: ik([
        [{ text:"Оставить заявку", callback_data:"lead" }],
        [{ text:"Меню", callback_data:"home" }],
      ]),
    };
  if (/(город|адрес|волгоград|офис|встрет|находит|где вы)/.test(t))
    return {
      text:
`<b>Где мы:</b>\n\n ` +
`Студия в Волгограде, работаем по всей России — онлайн.\n ` +
`Личная встреча возможна в Волгограде, в остальных случаях — созвон в удобное время.\n\n ` +
` ${PHONE} · ${EMAIL}`,
      menu: ik([
        [{ text:"Оставить заявку", callback_data:"lead" }],
        [{ text:"Меню", callback_data:"home" }],
      ]),
    };
  if (/(телефон|позвон|связь|контакт|почт|email)/.test(t))
    return {
      text:
`<b>Контакты студии ${BRAND}</b>\n\n ` +
`Телефон: <b>${PHONE}</b>\nПочта: ${EMAIL}\nСайт: ${SITE_URL}\n\n ` +
`Быстрее всего — заявка прямо здесь: Тимур ответит в течение рабочего дня.`,
      menu: ik([
        [{ text:"Оставить заявку", callback_data:"lead" }],
        [{ text:"Меню", callback_data:"home" }],
      ]),
    };
  return null;
}

/* ================= заявки ================= */

function fmtLeadShort(l) {
  return (
`<b>Заявка #${l.id}</b> — ${STATUS_LABEL[l.status] || l.status}\n ` +
` ${esc(l.name ||"—")} · ${esc(l.contact ||"—")}\n ` +
` ${esc((l.message ||"").slice(0, 80))}`
  );
}

function adminLeadKeyboard(leadId) {
  return ik([
    [
      { text:"В работу", callback_data:`st:work:${leadId}` },
      { text:"Завершена", callback_data:`st:done:${leadId}` },
    ],
  ]);
}

function adminLeadText(l) {
  const time = new Date(l.at).toLocaleString("ru-RU", { timeZone:"Europe/Moscow" });
  return [
" <b>Новая заявка</b>",
"",
`<b>Заявка #${l.id}</b>`,
`<b>Имя:</b> ${esc(l.name ||"—")}`,
`<b>Связь:</b> ${esc(l.contact ||"—")}`,
`<b>Задача:</b> ${esc(l.message ||"—")}`,
    l.source ?`<b>Источник:</b> ${esc(l.source)}` :"",
    l.page ?`<b>Страница:</b> ${esc(l.page)}` :"",
`<i>${time} (МСК)</i>`,
  ]
    .filter(Boolean)
    .join("\n");
}

async function notifyAdminNewLead(env, lead) {
  await sendMessage(env, env.ADMIN_CHAT_ID, adminLeadText(lead), adminLeadKeyboard(lead.id));
}

async function setLeadStatus(env, leadId, status, adminChat) {
  const leads = await kvGet(env,"leads", []);
  const l = leads.find((x) => String(x.id) === String(leadId));
  if (!l) return { ok: false, reason:"not_found" };
  l.status = status;
  l.statusAt = new Date().toISOString();
  await kvPut(env,"leads", leads);
  const label = STATUS_LABEL[status] || status;
  await sendMessage(env, adminChat,` Заявка #${l.id}: ${label}`);
  if (l.uid && String(l.uid) !== String(adminChat)) {
    const msg =
      status ==="work"
        ?`<b>Заявка #${l.id} принята в работу!</b>\n\nТимур изучает вашу задачу и скоро свяжется.`
        :`<b>Заявка #${l.id} завершена.</b>\n\nСпасибо за обращение! Если появится ещё задача — будем рады помочь`;
    await sendMessage(env, l.uid, msg, myLeadsMenu);
  }
  return { ok: true, lead: l };
}

/* ================= демо-ассистент ================= */

function demoReply(text) {
  const t = text.toLowerCase();
  if (/(срок|быстр|когда|долго)/.test(t))
    return (
`<b>Демо-ассистент:</b> прототип запускаем за 14 дней, пилот — за 1–2 недели, ` +
`полное внедрение занимает от 3 до 6 недель. Срочные задачи берём вне очереди`
    );
  if (/(цен|стоим|сколько|бюджет|дорого|деньг)/.test(t))
    return (
`<b>Демо-ассистент:</b> чат-бот — от 60 000 ₽, интеграция CRM/1С — от 80 000 ₽, ` +
`аудит — от 30 000 ₽. Точную смету считаем после короткой консультации — оставить заявку?`
    );
  if (/(бот|ассистент|ии|искусственн|нейросет|автоматиз)/.test(t))
    return (
`<b>Демо-ассистент:</b> я отвечаю клиентам 24/7, квалифицирую заявки и передаю менеджеру ` +
`только готовых клиентов. Именно такой ассистент может работать на ваш бизнес.`
    );
  if (/(звонок|телефон|связаться|консультац)/.test(t))
    return (
`<b>Демо-ассистент:</b> консультация занимает 20–30 минут: разбираем ваш процесс и считаем смету. ` +
`Оставьте заявку — Тимур перезвонит в течение рабочего дня`
    );
  return (
`<b>Демо-ассистент:</b> хороший вопрос! В рабочей версии я отвечаю на базе знаний вашей компании ` +
`и умею записывать клиента на консультацию. Хотите такого же для своего бизнеса — жмите «Оставить заявку»`
  );
}

/* ================= калькулятор ================= */

const CALC = {
  step:"q1",
  q1: {
    text:
`<b>Калькулятор стоимости</b> — вопрос 1 из 2\n\n ` +
`Что нужно автоматизировать?`,
    options: [
      [{ text:"Бот / ИИ-ассистент", cb:"calc:q2:bots" }],
      [{ text:"Интеграция CRM / 1С", cb:"calc:q2:int" }],
      [{ text:"Документы и отчёты", cb:"calc:q2:docs" }],
      [{ text:"Аналитика / дашборд", cb:"calc:q2:an" }],
    ],
  },
  q2: {
    text:
`<b>Вопрос 2 из 2</b>\n\nКакой объём задачи?`,
    options: [
      [{ text:"Одна небольшая задача", cb:"calc:res:s" }],
      [{ text:"Процесс целиком", cb:"calc:res:m" }],
      [{ text:"Несколько отделов / компания", cb:"calc:res:l" }],
    ],
  },
};

const CALC_BASE = { bots: 60000, int: 80000, docs: 50000, an: 70000 };
const CALC_MULT = { s: [1, 1.4], m: [1.5, 2.2], l: [2.5, 4] };

function calcResult(area, size) {
  const base = CALC_BASE[area] || 60000;
  const [lo, hi] = CALC_MULT[size] || [1, 1.5];
  const areaName = { bots:"бот / ИИ-ассистент", int:"интеграция", docs:"документооборот", an:"аналитика" }[area];
  const fmt = (n) => n.toLocaleString("ru-RU");
  return (
`<b>Ориентировочная смета</b>\n\n ` +
`Задача: <b>${areaName}</b>\n ` +
`Бюджет: <b>от ${fmt(Math.round(base * lo / 1000) * 1000)} ₽ до ${fmt(Math.round(base * hi / 1000) * 1000)} ₽</b>\n ` +
`Срок: ${size ==="s" ?"2–3 недели" : size ==="m" ?"3–5 недель" :"от 6 недель"}\n\n ` +
`Точную смету зафиксируем после бесплатной консультации. Оставьте заявку — посчитаем под вашу задачу`
  );
}

/* ================= сценарии ================= */

async function startLeadFlow(env, chatId) {
  await setState(env, chatId, { flow:"lead", step:"name" });
  return sendMessage(env, chatId, ANSWERS.lead_name, leadCancelMenu);
}

async function handleLeadStep(env, msg, state) {
  const chatId = msg.chat.id;
  const text = (msg.text ||"").trim().slice(0, 1000);
  if (!text) return null;

  if (state.step ==="name") {
    await setState(env, chatId, { flow:"lead", step:"contact", name: text });
    return sendMessage(env, chatId, ANSWERS.lead_contact(text), leadCancelMenu);
  }
  if (state.step ==="contact") {
    await setState(env, chatId, { flow:"lead", step:"task", name: state.name, contact: text });
    return sendMessage(env, chatId, ANSWERS.lead_task, leadCancelMenu);
  }
  if (state.step ==="task") {
    await setState(env, chatId, {});
    const leads = await kvGet(env,"leads", []);
    const lead = {
      id: Date.now().toString(36),
      uid: chatId,
      name: state.name,
      contact: state.contact,
      message: text,
      source:"telegram",
      status:"new",
      at: new Date().toISOString(),
    };
    await logLead(env, lead);
    await notifyAdminNewLead(env, lead);
    await sendMessage(
      env,
      chatId,
`<b>Заявка #${lead.id} принята!</b>\n\n ` +
`Тимур свяжется с вами в течение рабочего дня. ` +
`Статус заявки можно посмотреть в разделе « Мои заявки». ` +
`Если вопрос срочный — звоните: ${PHONE}`,
      afterLeadMenu
    );
    return null;
  }
  return null;
}

async function handleStart(env, msg, payload) {
  const chatId = msg.chat.id;
  const name = msg.from.first_name ||"";
  const isAdmin = String(chatId) === String(env.ADMIN_CHAT_ID);
  await logTransition(env, payload);

  if (isAdmin) {
    await sendMessage(env, chatId, WELCOME_ADMIN, mainMenu(env));
    return;
  }

  const isNew = await registerUser(env, msg.from, payload);
  await sendMessage(
    env,
    chatId,
    isNew ? WELCOME_CLIENT(name) : WELCOME_BACK(name),
    mainMenu(env)
  );

  if (isNew) {
    const uname = msg.from.username ?"@" + msg.from.username :"без username";
    await sendMessage(
      env,
      env.ADMIN_CHAT_ID,
`<b>Новый пользователь бота</b>\n\n ` +
`Имя: ${esc(name ||"—")}\n ` +
`Аккаунт: ${esc(uname)}\n ` +
`Источник: ${esc(payload ||"прямой переход")}`
    );
  }
}

async function showMyLeads(env, chatId) {
  const leads = (await kvGet(env,"leads", [])).filter(
    (l) => String(l.uid) === String(chatId)
  );
  if (!leads.length) {
    return sendMessage(
      env,
      chatId,
`<b>Мои заявки</b>\n\nУ вас пока нет заявок. Нажмите «Оставить заявку» — и Тимур подключится.`,
      backMenu
    );
  }
  const rows = leads
    .slice(-5)
    .reverse()
    .map((l) => {
      const d = new Date(l.at).toLocaleDateString("ru-RU", { timeZone:"Europe/Moscow" });
      return`• <b>#${l.id}</b> (${d}) — ${STATUS_LABEL[l.status] || l.status}\n ${esc((l.message ||"").slice(0, 60))}`;
    });
  return sendMessage(
    env,
    chatId,
`<b>Ваши заявки:</b>\n\n${rows.join("\n\n")}`,
    myLeadsMenu
  );
}

/* ================= админ-команды ================= */

async function cmdStats(env, chatId) {
  const t = await kvGet(env,"transitions", {});
  const leads = await kvGet(env,"leads", []);
  const users = await getUsers(env);
  const total = t.__total || 0;

  const srcLabel = {
    site_fab:"Плавающая кнопка сайта",
    site_contact:"Раздел «Контакты»",
    site_form:"Кнопка «Дублировать в Telegram»",
    direct:"Прямой переход",
    telegram:"Заявка из Telegram",
    max:"Переход из MAX",
    site_form_lead:"Форма на сайте",
    miniapp:"Мини-приложение",
    site_max:"Сайт → MAX",
  };
  const rows = Object.entries(t)
    .filter(([k]) => k !=="__total")
    .sort((a, b) => b[1] - a[1])
    .map(([k, v]) =>`• ${esc(srcLabel[k] || k)} — <b>${v}</b>`);

  const byStatus = { new: 0, work: 0, done: 0 };
  leads.forEach((l) => { byStatus[l.status] = (byStatus[l.status] || 0) + 1; });
  const today = new Date().toISOString().slice(0, 10);
  const todayLeads = leads.filter((l) => String(l.at).slice(0, 10) === today).length;

  return sendMessage(
    env,
    chatId,
    [
" <b>Аналитика бота</b>",
"",
`<b>Пользователей бота:</b> ${Object.keys(users).length}`,
`<b>Переходов всего:</b> ${total}`,
      ...rows,
"",
`<b>Заявок всего:</b> ${leads.length}`,
` новых: ${byStatus.new || 0} · в работе: ${byStatus.work || 0} · завершено: ${byStatus.done || 0}`,
`<b>Сегодня заявок:</b> ${todayLeads}`,
"",
"<i>Команды: /leads — журнал, /users — клиенты, /broadcast — рассылка</i>",
    ].join("\n")
  );
}

async function cmdLeads(env, chatId) {
  const leads = await kvGet(env,"leads", []);
  if (!leads.length) {
    return sendMessage(env, chatId," Заявок пока нет.");
  }
  const rows = leads
    .slice(-10)
    .reverse()
    .map((l) => {
      const d = new Date(l.at).toLocaleString("ru-RU", { timeZone:"Europe/Moscow" });
      return (
`<b>#${l.id}</b> — ${STATUS_LABEL[l.status] || l.status}\n ` +
` ${esc(l.name ||"—")} · ${esc(l.contact ||"—")}\n ` +
` ${esc((l.message ||"").slice(0, 100))}\n ` +
`<i>${d} · ${esc(l.source ||"—")}</i>`
      );
    });
  // кнопки статусов для последних 5 заявок
  const kb = [];
  leads.slice(-5).reverse().forEach((l) => {
    kb.push([
      { text:`#${l.id}`, callback_data:`st:work:${l.id}` },
      { text:`#${l.id}`, callback_data:`st:done:${l.id}` },
    ]);
  });
  kb.push([{ text:"Меню", callback_data:"home" }]);
  return sendMessage(env, chatId,`<b>Последние заявки:</b>\n\n${rows.join("\n\n")}`, ik(kb));
}

async function cmdUsers(env, chatId) {
  const users = await getUsers(env);
  const ids = Object.keys(users);
  if (!ids.length) return sendMessage(env, chatId," Пользователей пока нет.");
  const rows = ids.slice(-20).reverse().map((id) => {
    const u = users[id];
    const d = new Date(u.at).toLocaleDateString("ru-RU", { timeZone:"Europe/Moscow" });
    return`• ${esc(u.name ||"—")} ${u.username ?"(@" + esc(u.username) +")" :""} — <i>${d}</i>`;
  });
  return sendMessage(
    env,
    chatId,
`<b>Клиенты бота (${ids.length}):</b>\n\n${rows.join("\n")}`
  );
}

async function cmdBroadcast(env, chatId, text) {
  const users = await getUsers(env);
  const ids = Object.keys(users).filter((id) => String(id) !== String(env.ADMIN_CHAT_ID));
  if (!ids.length) return sendMessage(env, chatId," Некому рассылать — клиентов пока нет.");
  let ok = 0, fail = 0;
  for (const id of ids) {
    const r = await sendMessage(env, id, text);
    if (r && r.ok) ok++; else fail++;
    await new Promise((r2) => setTimeout(r2, 35)); // бережём лимиты Telegram
  }
  return sendMessage(env, chatId,`<b>Рассылка завершена.</b>\n\nДоставлено: ${ok}\nНе доставлено: ${fail}`);
}

/* ================= обработчики ================= */

async function handleCallback(env, cq) {
  const chatId = cq.message.chat.id;
  const data = cq.data ||"";
  const isAdmin = String(chatId) === String(env.ADMIN_CHAT_ID);

  // смена статуса заявки (админ)
  if (data.startsWith("st:")) {
    const [, status, leadId] = data.split(":");
    if (!isAdmin) return answer(env, cq);
    await answer(env, cq);
    const r = await setLeadStatus(env, leadId, status, chatId);
    if (!r.ok) await sendMessage(env, chatId," Заявка не найдена (возможно, очищена).");
    return null;
  }

  // калькулятор
  if (data.startsWith("calc:")) {
    await answer(env, cq);
    const [, step, val] = data.split(":");
    if (step ==="q2") {
      await setState(env, chatId, { calc: val });
      return sendMessage(env, chatId, CALC.q2.text, ik(CALC.q2.options));
    }
    if (step ==="res") {
      const state = await getState(env, chatId);
      await setState(env, chatId, {});
      return sendMessage(env, chatId, calcResult(state.calc, val), backMenu);
    }
    return null;
  }

  // подбор решения
  if (data.startsWith("quiz:")) {
    await answer(env, cq);
    const key = data.split(":")[1];
    const r = QUIZ_RESULT[key];
    if (!r) return null;
    await setState(env, chatId, {});
    return sendMessage(
      env,
      chatId,
`${r.title}\n\n${r.body}`,
      quizMenuFor(key)
    );
  }

  await answer(env, cq);

  switch (data) {
    case"home":
      await setState(env, chatId, {});
      return sendMessage(env, chatId, WELCOME_CLIENT(cq.from.first_name ||""), mainMenu(env));
    case"quiz":
      return sendMessage(env, chatId, QUIZ.text, ik(QUIZ.options));
    case"svc":
    case"services":
      return sendMessage(env, chatId, ANSWERS.svc, servicesMenu);
    case"svc_bots":
      return sendMessage(env, chatId, ANSWERS.svc_bots, backMenu);
    case"svc_int":
      return sendMessage(env, chatId, ANSWERS.svc_int, backMenu);
    case"svc_docs":
      return sendMessage(env, chatId, ANSWERS.svc_docs, backMenu);
    case"svc_an":
      return sendMessage(env, chatId, ANSWERS.svc_an, backMenu);
    case"price":
      return sendMessage(env, chatId, ANSWERS.price, backMenu);
    case"cases":
      return sendMessage(env, chatId, ANSWERS.cases, casesMenu);
    case"case_1":
      return sendMessage(env, chatId, ANSWERS.case_1, casesMenu);
    case"case_2":
      return sendMessage(env, chatId, ANSWERS.case_2, casesMenu);
    case"case_3":
      return sendMessage(env, chatId, ANSWERS.case_3, casesMenu);
    case"faq":
      return sendMessage(env, chatId, ANSWERS.faq, backMenu);
    case"security":
      return sendMessage(env, chatId, ANSWERS.security, backMenu);
    case"contacts":
      return sendMessage(
        env,
        chatId,
`<b>Контакты студии ${BRAND}</b>\n\n ` +
`Телефон: <b>${PHONE}</b> (нажмите, чтобы скопировать)\n ` +
`Почта: ${EMAIL}\n ` +
`Сайт: ${SITE_URL}\n\n ` +
`Или просто напишите Тимуру через заявку — ответит в течение рабочего дня.`,
        backMenu
      );
    case"lead":
    case"lead_start":
    case"audit":
      return startLeadFlow(env, chatId);
    case"lead_cancel":
      await setState(env, chatId, {});
      return sendMessage(env, chatId, ANSWERS.lead_cancelled, mainMenu(env));
    case"myleads":
      return showMyLeads(env, chatId);
    case"demo_on":
      await setState(env, chatId, { demo: true });
      return sendMessage(
        env,
        chatId,
        ANSWERS.demo_intro,
        ik([[{ text:"⏹ Выйти из демо", callback_data:"demo_off" }]])
      );
    case"demo_off":
      await setState(env, chatId, {});
      return sendMessage(env, chatId,`Демо-режим выключен. Главное меню`, mainMenu(env));
    default:
      return null;
  }
}

async function handleText(env, msg) {
  const chatId = msg.chat.id;
  const text = (msg.text ||"").trim();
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
    const body = text.replace("/broadcast","").trim();
    if (!body) return sendMessage(env, chatId,"Формат: /broadcast ваш текст");
    return cmdBroadcast(env, chatId, body);
  }
  if (text.startsWith("/menu") || text.startsWith("/start")) {
    return sendMessage(env, chatId, WELCOME_CLIENT(msg.from.first_name ||""), mainMenu(env));
  }
  if (text.startsWith("/help")) {
    return sendMessage(env, chatId, HELP_TEXT, ik([[{ text:"Меню", callback_data:"home" }]]));
  }
  if (text.startsWith("/services")) {
    return sendMessage(env, chatId, ANSWERS.svc, servicesMenu);
  }
  if (text.startsWith("/cases")) {
    return sendMessage(env, chatId, ANSWERS.cases, casesMenu);
  }
  if (text.startsWith("/audit")) {
    return startLeadFlow(env, chatId);
  }
  if (text.startsWith("/contacts")) {
    return sendMessage(
      env,
      chatId,
`<b>Контакты Тимура</b>\n\n ` +
`Телефон: <b>${PHONE}</b>\n ` +
`Почта: ${EMAIL}\n ` +
`Сайт: ${SITE_URL}`,
      backMenu
    );
  }

  const state = await getState(env, chatId);

  // пошаговая заявка
  if (state.flow ==="lead") {
    return handleLeadStep(env, msg, state);
  }

  // демо-ассистент
  if (state.demo) {
    return sendMessage(
      env,
      chatId,
      demoReply(text),
      ik([[{ text:"⏹ Выйти из демо", callback_data:"demo_off" }]])
    );
  }

  // быстрые ответы на частые вопросы
  const qr = quickReply(text);
  if (qr) return sendMessage(env, chatId, qr.text, qr.menu);

  // свободный текст в MAX — это лид: пересылаем Тимуру и даём прямые контакты
  if (isMaxId(chatId) && env.ADMIN_CHAT_ID) {
    const u = msg.from || {};
    const profile = u.username ? "@" + u.username : "id " + String(u.id || "").replace("max", "");
    await tg(env,"sendMessage", {
      chat_id: env.ADMIN_CHAT_ID,
      text:
`<b>[Лид из MAX]</b>\n` +
`От: ${esc(u.first_name ||"Клиент")} (${esc(profile)})\n` +
`Текст: ${esc(text).slice(0, 1500)}`,
      parse_mode:"HTML",
    });
    return sendMessage(
      env,
      chatId,
`Спасибо за обращение! Я передал ваше сообщение Тимуру — он ответит в течение рабочего дня.\n\n` +
`Если удобнее напрямую: <b>${PHONE}</b> · ${EMAIL}`,
      mainMenu(env)
    );
  }

  return sendMessage(env, chatId, ANSWERS.free_text, mainMenu(env));
}

async function handleTelegramUpdate(env, update) {
  try {
    if (update.message) {
      const msg = update.message;
      if (msg.text && msg.text.startsWith("/start")) {
        const payload = msg.text.split(/\s+/)[1] ||"";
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

/* ================= входящие события MAX ================= */

async function handleMaxUpdate(env, update) {
  // диагностика: последние события и результаты отправок (читаются через /debug)
  try {
    await kvPut(env,"debug:max:" + Date.now(), JSON.stringify(update).slice(0, 2000));
    const keys = await kvGet(env,"debug:max:index", []);
    keys.push(Date.now());
    await kvPut(env,"debug:max:index", keys.slice(-20));
  } catch (e) { console.error("debug log:", e && e.message); }
  if (!env.MAX_BOT_TOKEN) {
    console.error("MAX update без MAX_BOT_TOKEN — игнор");
    return;
  }
  const type = update.update_type;

  // единый способ собрать профиль пользователя из разных типов событий
  const pickUser = (u) => ({
    id: u && (u.user_id || u.id),
    first_name: (u && (u.first_name || u.name)) ||"",
    username: (u && u.username) ||"",
  });

  if (type ==="bot_started") {
    const user = pickUser(update.user || { user_id: update.user_id, first_name: update.first_name, username: update.username });
    if (!user.id) return null;
    const chatId ="max:" + user.id;
    return handleStart(env, { chat: { id: chatId }, from: user },"max");
  }

  if (type ==="message_created") {
    const msg = update.message || {};
    const sender = msg.sender || {};
    if (sender.is_bot) return null; // свои же сообщения игнорируем
    const user = pickUser(sender.id || sender.user_id ? sender : update.user || { user_id: update.user_id });
    if (!user.id) return null;
    const chatId ="max:" + user.id;
    const text = (msg.body && msg.body.text) ||"";
    // в диалоге можно написать /start или /help текстом
    if (text.startsWith("/start")) {
      return handleStart(env, { chat: { id: chatId }, from: user },"max");
    }
    return handleText(env, { chat: { id: chatId }, from: user, text });
  }

  if (type ==="message_callback") {
    const cb = update.callback || {};
    const user = pickUser(cb.user || update.user || {});
    const chatId ="max:" + (user.id || update.user_id ||"");
    const cq = {
      id: cb.callback_id,
      data: cb.payload ||"",
      from: user.id ? user : { id: chatId, first_name:"", username:"" },
      message: { chat: { id: chatId } },
    };
    return handleCallback(env, cq);
  }
  return null;
}

/* ================= мини-приложение ================= */

const MINI_APP_HTML =`<!DOCTYPE html>
<!DOCTYPE html>
<html lang="ru">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Синапс34 — автоматизация и ИИ</title>
<meta name="description" content="Синапс34 — ИТ-автоматизация бизнес-процессов и внедрение ИИ. Волгоград, работаем по всей России.">
<script src="https://telegram.org/js/telegram-web-app.js"></script>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Unbounded:wght@400;500;600;700&family=Manrope:wght@400;500;600;700;800&family=JetBrains+Mono:wght@500;700&display=swap" rel="stylesheet">
<style>
:root{
  --paper: #f5f1e6;
  --paper-2: #ede8d8;
  --card: #fdfbf5;
  --ink: #33302a;
  --ink-2: #57534a;
  --ink-3: #6e695e;
  --accent: #d6521e;
  --accent-deep: #b23f12;
  --accent-soft: #f7e3d4;
  --ok: #1e8a52;
  --line: #ddd6c2;
  --radius: 16px;
  --sat: env(safe-area-inset-top, 0px);
  --sab: env(safe-area-inset-bottom, 0px);
  --font-display:"Unbounded","Manrope",sans-serif;
  --font-body:"Manrope",ui-sans-serif,system-ui,sans-serif;
  --font-mono:"JetBrains Mono",ui-monospace,monospace;
}
*{box-sizing:border-box;margin:0;padding:0}
html{overflow-x:clip;max-width:100%}
body{
  font:16px/1.6 var(--font-body);
  color:var(--ink);
  background:var(--paper);
  -webkit-font-smoothing:antialiased;
  -webkit-text-size-adjust:100%;
  text-size-adjust:100%;
  overflow-x:clip;
  max-width:100%;
  min-height:100vh;
  min-height:100dvh;
}
button{font:inherit;cursor:pointer;color:inherit;border:0;background:none;-webkit-tap-highlight-color:transparent;touch-action:manipulation}
input,textarea,select{font:inherit;color:inherit}
a{color:inherit;text-decoration:none}
::selection{background:var(--accent);color:var(--card)}

.app{max-width:560px;margin:0 auto;min-height:100dvh;display:flex;flex-direction:column}

/* ---------- шапка ---------- */
.topbar{
  position:sticky;top:0;z-index:20;
  padding:calc(10px + var(--sat)) 16px 10px;
  background:rgba(245,241,230,.9);
  backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);
  border-bottom:1px solid var(--line);
}
.topbar-in{display:flex;align-items:center;gap:10px;max-width:560px;margin:0 auto}
.brandmark{width:38px;height:38px;flex:none}
.brandname{font-family:var(--font-display);font-weight:700;font-size:17px;letter-spacing:.02em;display:flex;align-items:center;gap:7px}
.brandbadge{font-family:var(--font-mono);font-size:11px;font-weight:700;background:var(--accent);color:#fff;border-radius:7px;padding:2px 6px;letter-spacing:.06em}
.brandsub{font-size:11.5px;color:var(--ink-3);margin-top:1px}
.online{margin-left:auto;display:flex;align-items:center;gap:6px;font-size:11.5px;font-weight:700;color:var(--ok);white-space:nowrap}
.online .dot{width:8px;height:8px;border-radius:50%;background:var(--ok);box-shadow:0 0 0 0 rgba(30,138,82,.5);animation:pulse 2.2s infinite}
@keyframes pulse{0%{box-shadow:0 0 0 0 rgba(30,138,82,.45)}70%{box-shadow:0 0 0 8px rgba(30,138,82,0)}100%{box-shadow:0 0 0 0 rgba(30,138,82,0)}}

/* ---------- контент ---------- */
main{flex:1;padding:18px 16px 24px;max-width:560px;width:100%;margin:0 auto}
.tabpane{display:none;animation:fadein .28s ease}
.tabpane.active{display:block}
@keyframes fadein{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}

.eyebrow{font-family:var(--font-mono);font-size:11px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:var(--accent-deep)}
h1{font-family:var(--font-display);font-weight:600;font-size:23px;line-height:1.2;margin:8px 0 10px;letter-spacing:-.01em;text-wrap:balance}
h2{font-family:var(--font-display);font-weight:600;font-size:19px;line-height:1.25;margin:8px 0 8px;letter-spacing:-.01em}
.lead{color:var(--ink-2);font-size:14.5px}

/* ---------- кнопки ---------- */
.btn{
  display:flex;align-items:center;justify-content:center;gap:9px;
  min-height:48px;padding:12px 18px;border-radius:14px;
  font-weight:800;font-size:15px;letter-spacing:.01em;
  transition:transform .12s ease, box-shadow .12s ease, background .12s ease;
  user-select:none;-webkit-user-select:none;
}
.btn:active{transform:scale(.965)}
.btn svg{width:19px;height:19px;stroke-width:1.75}
.btn-primary{background:var(--accent);color:#fff;box-shadow:0 6px 18px rgba(214,82,30,.32)}
.btn-primary:active{background:var(--accent-deep)}
.btn-ghost{background:var(--card);color:var(--ink);border:1.5px solid var(--line)}
.btn-ghost:active{background:var(--paper-2)}
.btn-block{width:100%}
.btnrow{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:16px 0 6px}
@media (max-width:380px){.btnrow{grid-template-columns:1fr}}

/* ---------- чипсы ---------- */
.chips{display:flex;gap:8px;flex-wrap:wrap;margin:14px 0 4px}
.chip{
  padding:9px 14px;border-radius:999px;border:1.5px solid var(--line);
  background:var(--card);font-size:13px;font-weight:700;color:var(--ink-2);
  transition:all .15s ease;min-height:38px;
}
.chip.on{background:var(--ink);border-color:var(--ink);color:var(--paper)}
.chip:active{transform:scale(.95)}

/* ---------- bento ---------- */
.bento{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:14px}
.bcard{
  background:var(--card);border:1px solid var(--line);border-radius:var(--radius);
  padding:15px 14px;transition:transform .15s ease, box-shadow .15s ease;
}
.bcard:active{transform:scale(.98)}
.bcard .num{overflow-wrap:break-word;font-family:var(--font-display);font-size:24px;font-weight:700;color:var(--accent-deep);letter-spacing:-.02em}
.bcard .cap{font-size:12px;color:var(--ink-2);margin-top:4px;line-height:1.45}
.bcard.wide{grid-column:1/-1;display:flex;align-items:center;gap:13px;flex-wrap:wrap}
.bcard.wide>div{min-width:0;flex:1}
.bcard.wide .num{font-size:26px;white-space:normal;overflow-wrap:break-word;line-height:1.25}
.bcard svg{width:22px;height:22px;stroke-width:1.75;color:var(--accent-deep);flex:none}
.bcard.hide{display:none}

.stack{
  margin-top:12px;background:var(--ink);color:var(--paper);border-radius:var(--radius);
  padding:14px 16px;font-family:var(--font-mono);font-size:12px;font-weight:500;
  letter-spacing:.03em;line-height:1.9;
}
.stack b{color:#ffb48f}
.law{
  margin-top:12px;display:flex;gap:11px;align-items:flex-start;
  background:var(--accent-soft);border:1px solid #ecc9ae;border-radius:var(--radius);padding:13px 14px;
  font-size:12.5px;line-height:1.55;color:#6b3410;
}
.law svg{width:20px;height:20px;stroke-width:1.75;flex:none;color:var(--accent-deep);margin-top:1px}

/* ---------- демо ---------- */
.demo-card{
  background:var(--card);border:1px solid var(--line);border-radius:var(--radius);
  padding:15px;margin-top:12px;
}
.demo-card h3{font-size:15.5px;font-weight:800;display:flex;align-items:center;gap:9px}
.demo-card h3 svg{width:20px;height:20px;stroke-width:1.75;color:var(--accent-deep);flex:none}
.demo-card p{font-size:13px;color:var(--ink-2);margin-top:5px;line-height:1.55}
.timeline{margin-top:12px;display:flex;flex-direction:column;gap:0}
.tstep{display:flex;gap:11px;position:relative;padding-bottom:14px}
.tstep:last-child{padding-bottom:2px}
.tstep::before{
  content:"";position:absolute;left:11px;top:26px;bottom:0;width:2px;background:var(--line);
}
.tstep:last-child::before{display:none}
.tdot{
  width:23px;height:23px;border-radius:50%;flex:none;z-index:1;
  border:2px solid var(--line);background:var(--card);
  display:flex;align-items:center;justify-content:center;
}
.tstep.done .tdot{border-color:var(--ok);background:var(--ok)}
.tstep.done .tdot svg{width:12px;height:12px;stroke:#fff;stroke-width:3}
.tstep.ai .tdot{border-color:var(--accent);background:var(--accent)}
.tstep.ai .tdot::after{content:"";width:8px;height:8px;border-radius:50%;background:#fff;animation:blink .5s infinite alternate}
@keyframes blink{from{opacity:.35}to{opacity:1}}
.tstep.wait .tdot{border-style:dashed}
.tbody{flex:1;min-width:0}
.tname{font-size:13.5px;font-weight:800}
.tdesc{font-size:12.5px;color:var(--ink-2);margin-top:2px;line-height:1.5}
.demo-run{margin-top:10px;width:100%}
.demolog{
  margin-top:10px;background:var(--ink);color:#d8f5e2;border-radius:12px;padding:12px 13px;
  font-family:var(--font-mono);font-size:11.5px;line-height:1.8;display:none;white-space:pre-wrap;word-break:break-word;
}
.demolog.show{display:block;animation:fadein .3s ease}
.demolog .hl{color:#ffb48f}

/* ---------- калькулятор ---------- */
.calc-box{background:var(--card);border:1px solid var(--line);border-radius:var(--radius);padding:16px;margin-top:14px}
.calc-row{margin-bottom:18px}
.calc-row:last-child{margin-bottom:2px}
.calc-lbl{display:flex;justify-content:space-between;font-size:13.5px;font-weight:800;margin-bottom:9px}
.calc-lbl output{font-family:var(--font-mono);color:var(--accent-deep);font-size:13px}
input[type=range]{
  -webkit-appearance:none;appearance:none;width:100%;height:30px;background:transparent;
}
input[type=range]::-webkit-slider-runnable-track{height:6px;border-radius:3px;background:linear-gradient(to right,var(--accent) var(--fill,50%),var(--paper-2) var(--fill,50%))}
input[type=range]::-webkit-slider-thumb{
  -webkit-appearance:none;width:26px;height:26px;border-radius:50%;margin-top:-10px;
  background:var(--card);border:3px solid var(--accent);box-shadow:0 2px 8px rgba(0,0,0,.18);
}
input[type=range]::-moz-range-track{height:6px;border-radius:3px;background:var(--paper-2)}
input[type=range]::-moz-range-progress{height:6px;border-radius:3px;background:var(--accent)}
input[type=range]::-moz-range-thumb{width:20px;height:20px;border-radius:50%;background:var(--card);border:3px solid var(--accent)}
.calc-result{
  margin-top:14px;background:var(--ink);color:var(--paper);border-radius:var(--radius);padding:16px;
}
.calc-result .lbl{font-family:var(--font-mono);font-size:11px;font-weight:700;letter-spacing:.13em;text-transform:uppercase;color:#a39e8f}
.calc-result .sum{font-family:var(--font-display);font-size:27px;font-weight:700;color:#ffb48f;letter-spacing:-.02em;margin-top:3px}
.calc-grid{display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;margin-top:13px}
.calc-grid .cell{background:rgba(255,255,255,.07);border-radius:11px;padding:9px 10px}
.calc-grid .v{font-family:var(--font-mono);font-size:13.5px;font-weight:700;color:#fff}
.calc-grid .k{font-size:10.5px;color:#a39e8f;margin-top:2px}

/* ---------- форма ---------- */
.field{margin-top:13px}
.field label{display:block;font-size:13px;font-weight:800;margin-bottom:6px}
.field input,.field textarea{
  width:100%;border:1.5px solid var(--line);border-radius:13px;background:var(--card);
  padding:13px 14px;font-size:16px;min-height:48px;outline:none;
  transition:border-color .15s ease;
}
.field textarea{min-height:104px;resize:vertical;line-height:1.55}
.field input:focus,.field textarea:focus{border-color:var(--accent)}
.field .err{border-color:#c22}
.consent{
  margin-top:15px;display:flex;gap:11px;align-items:flex-start;
  background:var(--paper-2);border-radius:13px;padding:12px 13px;font-size:12px;line-height:1.55;color:var(--ink-2);
}
.consent input{width:20px;height:20px;flex:none;margin-top:1px;accent-color:var(--accent)}
.consent a{color:var(--accent-deep);font-weight:700;text-decoration:underline}
.form-note{margin-top:10px;font-size:11.5px;color:var(--ink-3);text-align:center}

/* ---------- успех ---------- */
.success{display:none;text-align:center;padding:34px 8px 10px}
.success.show{display:block}
.checkwrap{width:86px;height:86px;margin:0 auto 18px}
.checkwrap circle{fill:none;stroke:var(--ok);stroke-width:3;stroke-dasharray:260;stroke-dashoffset:260;animation:draw .7s ease forwards}
.checkwrap path{fill:none;stroke:var(--ok);stroke-width:4;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:60;stroke-dashoffset:60;animation:draw .5s ease .45s forwards}
@keyframes draw{to{stroke-dashoffset:0}}
.success .acts{display:flex;flex-direction:column;gap:10px;margin-top:22px}

/* ---------- нижняя навигация ---------- */
.navbar{
  position:sticky;bottom:0;z-index:20;
  padding:8px 10px calc(8px + var(--sab));
  background:rgba(245,241,230,.94);
  backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);
  border-top:1px solid var(--line);
}
.navbar-in{display:flex;max-width:560px;margin:0 auto}
.navbtn{
  flex:1;display:flex;flex-direction:column;align-items:center;gap:3px;
  padding:7px 2px 5px;border-radius:12px;color:var(--ink-3);
  font-size:10.5px;font-weight:800;letter-spacing:.02em;
  transition:color .15s ease, transform .1s ease;min-height:50px;justify-content:center;
}
.navbtn:active{transform:scale(.93)}
.navbtn svg{width:22px;height:22px;stroke-width:1.75}
.navbtn.on{color:var(--accent-deep)}
.toast{
  position:fixed;left:50%;transform:translateX(-50%);
  bottom:calc(92px + var(--sab));z-index:50;
  background:var(--ink);color:var(--paper);border-radius:12px;
  padding:11px 18px;font-size:13px;font-weight:700;box-shadow:0 8px 24px rgba(0,0,0,.25);
  opacity:0;pointer-events:none;transition:opacity .25s ease, transform .25s ease;
  max-width:86%;text-align:center;
}
.toast.show{opacity:1;transform:translateX(-50%) translateY(-6px)}

/* ---------- узкие телефоны ---------- */
@media (max-width:360px){
  h1{font-size:20px}
  h2{font-size:17px}
  .bento{grid-template-columns:1fr}
  .bcard.wide{flex-wrap:wrap}
  .calc-result .sum{font-size:23px}
  .calc-grid{grid-template-columns:1fr 1fr}
  .brandsub{font-size:10.5px}
  .online{font-size:10.5px}
  .btn{font-size:14px;padding:12px 12px}
  main{padding:14px 12px 20px}
}
@media (min-width:561px){
  main{padding:22px 20px 28px}
}
img,svg{max-width:100%}
.demolog{overflow-wrap:anywhere}
.bcard .num,.calc-result .sum{overflow-wrap:break-word}
</style>
</head>
<body>
<div class="app">

  <header class="topbar">
    <div class="topbar-in">
      <svg class="brandmark" viewBox="0 0 40 40" aria-hidden="true">
        <rect x="1.5" y="1.5" width="37" height="37" rx="11" fill="#d6521e"/>
        <circle cx="14" cy="20" r="3.4" fill="#faf6ec"/>
        <circle cx="26" cy="13" r="2.7" fill="#faf6ec"/>
        <circle cx="26" cy="27" r="2.7" fill="#faf6ec"/>
        <path d="M16.8 18.3 23.4 14.4M16.8 21.7 23.4 25.6" stroke="#faf6ec" stroke-width="1.8" stroke-linecap="round"/>
      </svg>
      <div>
        <div class="brandname">Синапс <span class="brandbadge">34</span></div>
        <div class="brandsub">ИТ-автоматизация и ИИ · Волгоград</div>
      </div>
      <div class="online"><span class="dot"></span>Онлайн</div>
    </div>
  </header>

  <main>
    <!-- ============ СТУДИЯ ============ -->
    <section class="tabpane active" id="tab-studio">
      <div class="eyebrow">Студия автоматизации</div>
      <h1>Убираем рутину и внедряем ИИ в бизнес за 14 дней</h1>
      <p class="lead">Аудируем процессы, собираем прототип и подключаем его к вашим 1С, CRM и мессенджерам. Вы видите результат в цифрах.</p>
      <div class="btnrow">
        <button class="btn btn-primary" id="goCalc">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="2.5" width="16" height="19" rx="2.5"/><path d="M8 7h8M8 11h3M8 15h3"/><path d="M14.5 14.5l4 4M18.5 14.5l-4 4"/></svg>
          Рассчитать выгоду
        </button>
        <button class="btn btn-ghost" id="goDemo">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.8 4.6L18.5 9l-4.7 1.4L12 15l-1.8-4.6L5.5 9l4.7-1.4z"/><path d="M18.5 15.5l.9 2.3 2.3.7-2.3.7-.9 2.3-.9-2.3-2.3-.7 2.3-.7z"/></svg>
          Запустить демо ИИ
        </button>
      </div>

      <div class="chips" id="nicheChips">
        <button class="chip on" data-n="all">Все</button>
        <button class="chip" data-n="retail">Торговля и 1С</button>
        <button class="chip" data-n="services">Услуги и CRM</button>
        <button class="chip" data-n="logistics">Логистика</button>
      </div>

      <div class="bento" id="bento">
        <div class="bcard wide" data-n="all retail">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M3 17l5-6 4 3 6-8"/><path d="M14 6h4v4"/></svg>
          <div><div class="num">−38% ручных операций</div><div class="cap">в среднем уходит рутины у клиента после первого этапа внедрения</div></div>
        </div>
        <div class="bcard" data-n="all retail">
          <div class="num">14 дней</div>
          <div class="cap">до работающего прототипа с реальными данными</div>
        </div>
        <div class="bcard" data-n="all services">
          <div class="num">24/7</div>
          <div class="cap">ИИ-консультант отвечает клиентам даже ночью</div>
        </div>
        <div class="bcard" data-n="all services">
          <div class="num">+22%</div>
          <div class="cap">к конверсии заявок за счёт мгновенных ответов</div>
        </div>
        <div class="bcard" data-n="all logistics">
          <div class="num">−7 ч/день</div>
          <div class="cap">экономия менеджера на сводках и отчётах</div>
        </div>
        <div class="bcard" data-n="all retail services logistics">
          <div class="num">3–4 мес</div>
          <div class="cap">типичная окупаемость проекта</div>
        </div>
      </div>

      <div class="stack">Python · n8n · YandexGPT · GigaChat · 1С · Битрикс24</div>

      <div class="law">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l7 3v5.5c0 4.5-3 8-7 9.5-4-1.5-7-5-7-9.5V6z"/><path d="M9 12l2 2 4-4.5"/></svg>
        <div>Работаем по 152-ФЗ «О персональных данных»: данные клиентов храним на серверах в РФ, передаём по шифрованному каналу и не передаём третьим лицам.</div>
      </div>
    </section>

    <!-- ============ ДЕМО ИИ ============ -->
    <section class="tabpane" id="tab-demo">
      <div class="eyebrow">Живое демо</div>
      <h2>Три сценария, которые уже экономят деньги</h2>
      <p class="lead">Нажмите «Запустить» — покажем, как ИИ обрабатывает обращение, шаг за шагом.</p>

      <div class="demo-card">
        <h3>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M21 4L3 11l6 2.5M21 4l-4 17-6.5-7.5M21 4L9 13.5"/></svg>
          Заявка из Telegram / MAX → ИИ → CRM
        </h3>
        <p>Клиент пишет в мессенджер, ИИ квалифицирует обращение и сам ставит задачу менеджеру в CRM.</p>
        <div class="timeline" data-demo="0"></div>
        <button class="btn btn-primary demo-run" data-demo="0">
          <svg viewBox="0 0 24 24" fill="currentColor" stroke="none"><path d="M8 5.5v13l11-6.5z"/></svg>
          Запустить сценарий
        </button>
        <div class="demolog" data-demo="0"></div>
        <button class="btn btn-ghost btn-block" style="margin-top:10px" data-want="Хочу автоматизацию: заявка из мессенджера → ИИ → CRM">
          Хочу так же
        </button>
      </div>

      <div class="demo-card">
        <h3>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a8 8 0 1 1-3.2-6.4L21 5l-.9 3.2A7.9 7.9 0 0 1 21 12z"/><path d="M8.5 12h.01M12 12h.01M15.5 12h.01"/></svg>
          ИИ-консультант по базе знаний
        </h3>
        <p>Отвечает на вопросы клиентов по вашим документам: цены, условия, статус заказа — без участия менеджера.</p>
        <div class="timeline" data-demo="1"></div>
        <button class="btn btn-primary demo-run" data-demo="1">
          <svg viewBox="0 0 24 24" fill="currentColor" stroke="none"><path d="M8 5.5v13l11-6.5z"/></svg>
          Запустить сценарий
        </button>
        <div class="demolog" data-demo="1"></div>
        <button class="btn btn-ghost btn-block" style="margin-top:10px" data-want="Хочу автоматизацию: ИИ-консультант по базе знаний">
          Хочу так же
        </button>
      </div>

      <div class="demo-card">
        <h3>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20V10M10 20V4M16 20v-8M22 20H2"/></svg>
          Утренняя сводка из 1С
        </h3>
        <p>Каждое утро в 8:00 собственник получает в мессенджере выручку, дебиторку и отклонения за вчера.</p>
        <div class="timeline" data-demo="2"></div>
        <button class="btn btn-primary demo-run" data-demo="2">
          <svg viewBox="0 0 24 24" fill="currentColor" stroke="none"><path d="M8 5.5v13l11-6.5z"/></svg>
          Запустить сценарий
        </button>
        <div class="demolog" data-demo="2"></div>
        <button class="btn btn-ghost btn-block" style="margin-top:10px" data-want="Хочу автоматизацию: утренняя сводка из 1С в мессенджер">
          Хочу так же
        </button>
      </div>
    </section>

    <!-- ============ ВЫГОДА И ЦЕНА ============ -->
    <section class="tabpane" id="tab-calc">
      <div class="eyebrow">Калькулятор выгоды</div>
      <h2>Сколько стоит рутина каждый месяц</h2>
      <p class="lead">Двигайте ползунки — расчёт обновляется сразу.</p>

      <div class="calc-box">
        <div class="calc-row">
          <div class="calc-lbl"><span>Заявок и документов в день</span><output id="volOut">30</output></div>
          <input type="range" id="vol" min="5" max="200" step="5" value="30">
        </div>
        <div class="calc-row">
          <div class="calc-lbl"><span>Минут на одну задачу</span><output id="minOut">15</output></div>
          <input type="range" id="mins" min="5" max="60" step="5" value="15">
        </div>
        <div class="chips" id="toolChips" style="margin-top:2px">
          <button class="chip on" data-t="1С">1С</button>
          <button class="chip on" data-t="CRM">CRM</button>
          <button class="chip" data-t="Telegram">Telegram</button>
          <button class="chip" data-t="MAX">MAX</button>
          <button class="chip" data-t="Excel">Excel</button>
        </div>
      </div>

      <div class="calc-result">
        <div class="lbl">Потери на рутине в месяц</div>
        <div class="sum" id="sumMoney">≈ 0 ₽</div>
        <div class="calc-grid">
          <div class="cell"><div class="v" id="sumHours">0 ч</div><div class="k">часов работы</div></div>
          <div class="cell"><div class="v" id="sumDays">0 дн</div><div class="k">рабочих дней</div></div>
          <div class="cell"><div class="v" id="sumStaff">0</div><div class="k">сотрудников занято</div></div>
        </div>
      </div>

      <div class="bento" style="margin-top:12px">
        <div class="bcard"><div class="num">от 30 000 ₽</div><div class="cap">бюджет типового проекта автоматизации</div></div>
        <div class="bcard"><div class="num">14 дней</div><div class="cap">до запуска первого рабочего сценария</div></div>
        <div class="bcard"><div class="num" id="payback">3–4 мес</div><div class="cap">окупаемость при вашем объёме</div></div>
        <div class="bcard"><div class="num">0 ₽</div><div class="cap">стоит первичная консультация и аудит процессов</div></div>
      </div>

      <button class="btn btn-primary btn-block" id="fixCalc" style="margin-top:14px">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M5 13l4 4L19 7"/></svg>
        Зафиксировать расчёт и обсудить
      </button>
    </section>

    <!-- ============ ЗАЯВКА ============ -->
    <section class="tabpane" id="tab-form">
      <div id="formBody">
        <div class="eyebrow">Заявка</div>
        <h2>Расскажите о задаче — вернёмся с планом</h2>
        <p class="lead">Ответим в течение рабочего дня. Консультация и аудит — бесплатно.</p>
        <form id="leadForm" novalidate>
          <div class="field">
            <label for="fName">Имя</label>
            <input id="fName" name="name" type="text" autocomplete="name" placeholder="Как к вам обращаться">
          </div>
          <div class="field">
            <label for="fContact">Контакт</label>
            <input id="fContact" name="contact" type="text" autocomplete="tel" placeholder="Телефон, @username или email">
          </div>
          <div class="field">
            <label for="fTask">Задача</label>
            <textarea id="fTask" name="message" placeholder="Например: заявки из Telegram падают в таблицу, хотим ИИ-консультанта и сводку из 1С"></textarea>
          </div>
          <label class="consent">
            <input type="checkbox" id="fAgree">
            <span>Соглашаюсь на обработку персональных данных. Оператор — самозанятый <a href="mailto:timfarazi@mail.ru">Фарази Т. А.</a>, ИНН 340347381067, <a href="mailto:timfarazi@mail.ru">timfarazi@mail.ru</a></span>
          </label>
          <button class="btn btn-primary btn-block" type="submit" id="sendBtn" style="margin-top:16px">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M21 4L3 11l6 2.5M21 4l-4 17-6.5-7.5M21 4L9 13.5"/></svg>
            Отправить заявку
          </button>
          <div class="form-note">Нажимая кнопку, вы отправляете заявку студии Синапс34</div>
        </form>
      </div>

      <div class="success" id="formSuccess">
        <svg class="checkwrap" viewBox="0 0 90 90">
          <circle cx="45" cy="45" r="40"/>
          <path d="M28 46l12 12 22-25"/>
        </svg>
        <h2>Заявка отправлена</h2>
        <p class="lead">Тимур свяжется с вами в течение рабочего дня. А пока можно сразу написать или позвонить.</p>
        <div class="acts">
          <a class="btn btn-primary btn-block" href="https://t.me/se15223537_bot" target="_blank" rel="noopener">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M21 4L3 11l6 2.5M21 4l-4 17-6.5-7.5M21 4L9 13.5"/></svg>
            Написать Тимуру в Telegram
          </a>
          <a class="btn btn-ghost btn-block" href="tel:+79050639669">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M5 4h4l2 5-2.5 1.5a12 12 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/></svg>
            Позвонить +7 (905) 063-96-69
          </a>
          <a class="btn btn-ghost btn-block" href="https://klontim213.github.io/synapse-automation/" target="_blank" rel="noopener">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.7 3.8 9S14.5 18.4 12 21c-2.5-2.6-3.8-5.7-3.8-9S9.5 5.6 12 3z"/></svg>
            Открыть полный сайт
          </a>
        </div>
      </div>
    </section>
  </main>

  <nav class="navbar">
    <div class="navbar-in">
      <button class="navbtn on" data-tab="studio">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5L12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M9.5 21v-6h5v6"/></svg>
        Студия
      </button>
      <button class="navbtn" data-tab="demo">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.8 4.6L18.5 9l-4.7 1.4L12 15l-1.8-4.6L5.5 9l4.7-1.4z"/><path d="M18.5 15.5l.9 2.3 2.3.7-2.3.7-.9 2.3-.9-2.3-2.3-.7 2.3-.7z"/></svg>
        Демо ИИ
      </button>
      <button class="navbtn" data-tab="calc">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="2.5" width="16" height="19" rx="2.5"/><path d="M8 7h8M8 11h3M8 15h3"/><path d="M14.5 14.5l4 4M18.5 14.5l-4 4"/></svg>
        Выгода
      </button>
      <button class="navbtn" data-tab="form">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M21 4L3 11l6 2.5M21 4l-4 17-6.5-7.5M21 4L9 13.5"/></svg>
        Заявка
      </button>
    </div>
  </nav>
</div>

<div class="toast" id="toast"></div>

<script>
(function(){
"use strict";

var tg = (window.Telegram && window.Telegram.WebApp) ? window.Telegram.WebApp : null;
var max = window.WebApp || null;

function haptic(style){
  try{
    if(tg && tg.HapticFeedback){ tg.HapticFeedback.impactOccurred(style ||"light"); return; }
    if(max && max.HapticFeedback){ max.HapticFeedback.impactOccurred(style ||"light"); }
  }catch(e){}
}
function notify(type){
  try{
    if(tg && tg.HapticFeedback){ tg.HapticFeedback.notificationOccurred(type); return; }
    if(max && max.HapticFeedback){ max.HapticFeedback.notificationOccurred(type); }
  }catch(e){}
}

try{
  if(tg){ tg.ready(); tg.expand(); if(tg.setHeaderColor){ tg.setHeaderColor("#f5f1e6"); } if(tg.setBackgroundColor){ tg.setBackgroundColor("#f5f1e6"); } }
  else if(max && max.ready){ max.ready(); if(max.expand){ max.expand(); } }
}catch(e){}

function $(s){ return document.querySelector(s); }
function $all(s){ return Array.prototype.slice.call(document.querySelectorAll(s)); }

var toastEl = $("#toast"), toastTimer = null;
function toast(msg){
  toastEl.textContent = msg;
  toastEl.classList.add("show");
  if(toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(function(){ toastEl.classList.remove("show"); }, 2600);
}

/* ---------- навигация ---------- */
function showTab(name){
  $all(".tabpane").forEach(function(p){ p.classList.remove("active"); });
  var pane = $("#tab-" + name);
  if(pane) pane.classList.add("active");
  $all(".navbtn").forEach(function(b){ b.classList.toggle("on", b.getAttribute("data-tab") === name); });
  window.scrollTo(0, 0);
}
$all(".navbtn").forEach(function(b){
  b.addEventListener("click", function(){
    haptic("light");
    showTab(b.getAttribute("data-tab"));
  });
});
$("#goCalc").addEventListener("click", function(){ haptic("medium"); showTab("calc"); });
$("#goDemo").addEventListener("click", function(){ haptic("medium"); showTab("demo"); });

// прямые ссылки из бота: /app?tab=calc, /app?tab=demo, /app?tab=form
try{
  var initialTab = new URLSearchParams(location.search).get("tab");
  if(initialTab && document.getElementById("tab-" + initialTab)) showTab(initialTab);
}catch(e){}

/* ---------- автозаполнение из мессенджера ---------- */
try{
  var u = null;
  if(tg && tg.initDataUnsafe && tg.initDataUnsafe.user) u = tg.initDataUnsafe.user;
  else if(max && max.initDataUnsafe && max.initDataUnsafe.user) u = max.initDataUnsafe.user;
  if(u){
    var un = u.username ?"@" + u.username :"";
    if(u.first_name && !$("#fName").value) $("#fName").value = (u.first_name + (u.last_name ?"" + u.last_name :"")).trim();
    if(un && !$("#fContact").value) $("#fContact").value = un;
  }
}catch(e){}

/* ---------- фильтр ниш ---------- */
$("#nicheChips").addEventListener("click", function(e){
  var chip = e.target.closest ? e.target.closest(".chip") : null;
  if(!chip) return;
  haptic("light");
  $all("#nicheChips .chip").forEach(function(c){ c.classList.remove("on"); });
  chip.classList.add("on");
  var n = chip.getAttribute("data-n");
  $all("#bento .bcard").forEach(function(card){
    var show = n ==="all" || (card.getAttribute("data-n") ||"").split("").indexOf(n) !== -1;
    card.classList.toggle("hide", !show);
  });
});

/* ---------- калькулятор ---------- */
var RATE = 500;
function fmt(n){
  var s = String(Math.round(n)), out ="", i = 0;
  for(var k = s.length - 1; k >= 0; k--){ out = s.charAt(k) + out; if(++i % 3 === 0 && k > 0) out ="" + out; }
  return out;
}
function paintRange(r){
  var min = +r.min, maxv = +r.max, v = +r.value;
  r.style.setProperty("--fill", ((v - min) / (maxv - min) * 100) +"%");
}
function recalc(){
  var vol = +$("#vol").value, mins = +$("#mins").value;
  var days = 21;
  var hoursMonth = vol * mins / 60 * days;
  var money = hoursMonth * RATE;
  $("#volOut").textContent = vol;
  $("#minOut").textContent = mins;
  $("#sumHours").textContent = Math.round(hoursMonth) +" ч";
  $("#sumMoney").textContent ="≈" + fmt(money) +" ₽";
  $("#sumDays").textContent = (hoursMonth / 8).toFixed(1).replace(".",",") +" дн";
  $("#sumStaff").textContent = Math.max(1, Math.round(hoursMonth / 168));
  var months = money > 0 ? Math.max(1, Math.ceil(30000 * 3 / money)) : 4;
  $("#payback").textContent = months <= 2 ?"1–2 мес" : months +" мес";
}
["vol","mins"].forEach(function(id){
  var r = $("#" + id);
  paintRange(r);
  r.addEventListener("input", function(){ paintRange(r); recalc(); haptic("light"); });
});
recalc();

$("#toolChips").addEventListener("click", function(e){
  var chip = e.target.closest ? e.target.closest(".chip") : null;
  if(!chip) return;
  haptic("light");
  chip.classList.toggle("on");
});

function calcSummary(){
  var vol = $("#vol").value, mins = $("#mins").value;
  var tools = $all("#toolChips .chip.on").map(function(c){ return c.getAttribute("data-t"); });
  return"Расчёт из мини-приложения:" + vol +" заявок/документов в день," + mins +" мин на задачу" +
    (tools.length ?". Инструменты:" + tools.join(",") :"") +
". Потери ≈" + $("#sumMoney").textContent.replace("≈","") +" в месяц (" + $("#sumHours").textContent +").";
}
$("#fixCalc").addEventListener("click", function(){
  haptic("medium");
  $("#fTask").value = calcSummary();
  showTab("form");
  toast("Расчёт перенесён в заявку");
});

/* ---------- демо-сценарии ---------- */
var DEMOS = [
  {
    steps: [
      { name:"Клиент пишет в мессенджер", desc:"«Нужна автоматизация склада, сколько стоит?»", log:"tg/max: входящее сообщение" },
      { name:"ИИ анализирует обращение", desc:"YandexGPT определяет намерение и срочность", ai: true, log:"ИИ: намерение = коммерческий запрос, срочность = высокая" },
      { name:"Создаётся лид в CRM", desc:"Битрикс24: сделка с тегом и дедлайном", log:"crm: лид создан, ответственный назначен" },
      { name:"Клиенту — мгновенный ответ", desc:"«Принял! Тимур свяжется с вами сегодня»", log:"tg/max: клиент получил ответ за 0.8 c" },
      { name:"Менеджеру — задача", desc:"Уведомление с контекстом диалога", log:"crm: задача поставлена" }
    ]
  },
  {
    steps: [
      { name:"Вопрос клиента", desc:"«Какие условия доставки по Волгограду?»", log:"chat: вопрос клиента" },
      { name:"Поиск в базе знаний", desc:"Проверка регламента доставки", log:"kb: найдено 2 документа" },
      { name:"ИИ формирует ответ", desc:"Точный ответ со ссылкой на регламент", ai: true, log:"ИИ: ответ собран, уверенность 0.94" },
      { name:"Отправка клиенту", desc:"Ответ ушёл за 0.8 секунды", log:"chat: ответ отправлен" }
    ]
  },
  {
    steps: [
      { name:"8:00 — триггер расписания", desc:"n8n запускает сценарий по cron", log:"n8n: cron сработал" },
      { name:"Запрос данных из 1С", desc:"Выручка, дебиторка, остатки за вчера", log:"1c: данные получены за 1.2 c" },
      { name:"ИИ готовит сводку", desc:"Выводы, отклонения от нормы, рекомендации", ai: true, log:"ИИ: сводка готова, 2 отклонения" },
      { name:"Сводка у собственника", desc:"Сообщение в Telegram/MAX", log:"tg/max: сводка доставлена" }
    ]
  }
];
var demoTimers = [null, null, null];

function runDemo(i){
  if(demoTimers[i]) demoTimers[i].forEach(function(t){ clearTimeout(t); });
  var timers = [];
  demoTimers[i] = timers;
  var timeline = document.querySelector('.timeline[data-demo="' + i +'"]');
  var logEl = document.querySelector('.demolog[data-demo="' + i +'"]');
  var steps = DEMOS[i].steps;
  timeline.innerHTML ="";
  logEl.textContent ="";
  logEl.classList.add("show");
  haptic("medium");

  var d = 0;
  steps.forEach(function(st, idx){
    timers.push(setTimeout(function(){
      var prev = timeline.querySelectorAll(".tstep");
      for(var k = 0; k < prev.length; k++) prev[k].className ="tstep done";
      var el = document.createElement("div");
      el.className ="tstep ai";
      el.innerHTML ='<div class="tdot"></div><div class="tbody"><div class="tname"></div><div class="tdesc"></div></div>';
      el.querySelector(".tname").textContent = st.name;
      el.querySelector(".tdesc").textContent = st.desc;
      timeline.appendChild(el);
      haptic("light");
      timers.push(setTimeout(function(){
        el.className ="tstep done";
        var t = document.createElement("div");
        t.className = st.ai ?"demoline hl" :"demoline";
        logEl.textContent += st.log +"\\n";
        if(idx === steps.length - 1){
          notify("success");
          toast("Сценарий завершён");
        }
      }, st.ai ? 800 : 450));
    }, d));
    d += (st.ai ? 800 : 450) + 620;
  });
}
$all(".demo-run").forEach(function(b){
  b.addEventListener("click", function(){ runDemo(+b.getAttribute("data-demo")); });
});
$all("[data-want]").forEach(function(b){
  b.addEventListener("click", function(){
    haptic("medium");
    $("#fTask").value = b.getAttribute("data-want");
    showTab("form");
    toast("Сценарий добавлен в заявку");
  });
});

/* ---------- форма ---------- */
var form = $("#leadForm");
form.addEventListener("submit", function(e){
  e.preventDefault();
  var name = $("#fName").value.trim();
  var contact = $("#fContact").value.trim();
  var message = $("#fTask").value.trim();
  var agree = $("#fAgree").checked;

  $("#fName").classList.remove("err"); $("#fContact").classList.remove("err"); $("#fTask").classList.remove("err");

  var bad = null;
  if(!name){ $("#fName").classList.add("err"); bad = bad ||"Укажите имя"; }
  if(!contact){ $("#fContact").classList.add("err"); bad = bad ||"Укажите контакт"; }
  if(!message){ $("#fTask").classList.add("err"); bad = bad ||"Опишите задачу"; }
  if(!agree){ bad = bad ||"Подтвердите согласие на обработку ПДн"; }
  if(bad){ notify("error"); toast(bad); return; }

  var btn = $("#sendBtn");
  btn.disabled = true;
  btn.style.opacity ="0.6";
  haptic("medium");

  fetch("/", {
    method:"POST",
    headers: {"Content-Type":"application/json" },
    body: JSON.stringify({ name: name, contact: contact, message: message, page:"/miniapp", source:"miniapp" })
  }).then(function(r){
    if(!r.ok) throw new Error("http" + r.status);
    notify("success");
    haptic("heavy");
    $("#formBody").style.display ="none";
    var s = $("#formSuccess");
    s.classList.add("show");
    s.scrollIntoView({ behavior:"smooth", block:"center" });
  }).catch(function(){
    notify("error");
    btn.disabled = false;
    btn.style.opacity ="1";
    toast("Не удалось отправить. Попробуйте позже или позвоните нам.");
  });
});

})();
</script>
</body>
</html>`;

/* ================= HTTP-вход ================= */

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    try {

    if (request.method ==="OPTIONS") {
      return new Response(null, { status: 204, headers: CORS });
    }

    const missing = [];
    if (!env.BOT_TOKEN) missing.push("BOT_TOKEN");
    if (!env.ADMIN_CHAT_ID) missing.push("ADMIN_CHAT_ID");
    if (missing.length) {
      const body = { ok: false, error:"Не заданы секреты:" + missing.join(",") };
      return Response.json(body, { status: 500 });
    }

    // защищённая одноразовая настройка: вебхуки, команды, кнопка меню
    if (url.pathname ==="/setup") {
      const key = url.searchParams.get("key") ||"";
      if (!env.SETUP_KEY || key !== env.SETUP_KEY) {
        return Response.json({ ok: false, error:"Нужен ?key=..., совпадающий с секретом SETUP_KEY" }, { status: 403 });
      }
      const base = url.origin;
      const results = {};
      results.tg_webhook = await tg(env,"setWebhook", {
        url: base + "/tg",
        allowed_updates: ["message", "callback_query"],
        drop_pending_updates: false,
      });
      results.tg_commands = await tg(env,"setMyCommands", {
        commands: [
          { command:"start", description:"Главное меню" },
          { command:"services", description:"Услуги и цены" },
          { command:"cases", description:"Кейсы в цифрах" },
          { command:"audit", description:"Записаться на аудит" },
          { command:"contacts", description:"Контакты Тимура" },
          { command:"help", description:"Что умеет бот" },
        ],
      });
      results.tg_menu_button = await tg(env,"setChatMenuButton", {
        menu_button: { type:"web_app", text:"Синапс34", web_app: { url: MINIAPP_URL } },
      });
      if (env.MAX_BOT_TOKEN) {
        const r = await safeFetch("https://platform-api.max.ru/subscriptions", {
          method:"POST",
          headers: {"Content-Type":"application/json", Authorization: env.MAX_BOT_TOKEN },
          body: JSON.stringify({
            url: base + "/max",
            update_types: ["bot_started", "message_created", "message_callback"],
          }),
        });
        results.max_webhook = r ? await r.json().catch(() => null) : null;
      }
      return Response.json({ ok: true, results });
    }

    if (url.pathname ==="/tg" && request.method ==="POST") {
      const update = await request.json().catch(() => null);
      if (!update) return Response.json({ ok: false }, { status: 400 });
      await handleTelegramUpdate(env, update);
      return Response.json({ ok: true });
    }

    if (url.pathname ==="/max" && request.method ==="POST") {
      // Вебхук MAX. Всегда отвечаем 200 — иначе платформа отписывает бота.
      const update = await request.json().catch(() => null);
      if (update) {
        try {
          await handleMaxUpdate(env, update);
        } catch (err) {
          console.error("max update error:", err && err.message);
        }
      }
      return Response.json({ ok: true });
    }

    // отслеживаемый переход с сайта в MAX: счётчик + редирект
    if (url.pathname ==="/go/max") {
      try {
        const t = (await kvGet(env,"transitions", {})) || {};
        t.site_max = (t.site_max || 0) + 1;
        t.__total = (t.__total || 0) + 1;
        await kvPut(env,"transitions", t);
      } catch (err) {
        console.error("go/max counter:", err && err.message);
      }
      return Response.redirect("https://max.ru/se15223537_bot", 302);
    }

    // защищённая диагностика MAX: последние события и ответы API
    if (url.pathname ==="/debug") {
      const key = url.searchParams.get("key") ||"";
      if (!env.SETUP_KEY || key !== env.SETUP_KEY) return Response.json({ ok: false }, { status: 403 });
      const idx = (await kvGet(env,"debug:max:index", [])) || [];
      const events = [];
      for (const ts of idx.slice(-10)) {
        events.push(await kvGet(env,"debug:max:" + ts, null));
      }
      const sendKeys = (await env.SYNAPSE_KV.list({ prefix:"debug:max:send:", limit: 10 })).keys.map((k) => k.name);
      const sends = [];
      for (const k of sendKeys.slice(-10)) sends.push(await env.SYNAPSE_KV.get(k));
      // живой прогон сети из воркера до обоих хостов MAX
      const probes = {};
      for (const h of ["https://platform-api.max.ru", "https://platform-api2.max.ru"]) {
        const r = await safeFetch(h + "/me", { headers: { Authorization: env.MAX_BOT_TOKEN || "" } }, 6000);
        probes[h] = r ? { status: r.status, body: (await r.text()).slice(0, 200) } : "network-error";
      }
      return Response.json({ ok: true, events, sends, probes });
    }

    if (url.pathname ==="/app") {
      return new Response(MINI_APP_HTML, {
        headers: {"Content-Type":"text/html; charset=utf-8","Cache-Control":"no-cache" },
      });
    }

    if (request.method ==="POST") {
      const data = await request.json().catch(() => null);
      if (!data) {
        return Response.json({ ok: false, error:"Ожидался JSON" }, { status: 400, headers: CORS });
      }
      const lead = {
        id: Date.now().toString(36),
        uid: null,
        name: (data.name ||"—").slice(0, 100),
        contact: (data.contact ||"—").slice(0, 100),
        message: (data.message ||"—").slice(0, 2000),
        page: (data.page ||"").slice(0, 200),
        source: (data.source ||"site_form_lead").slice(0, 50),
        status:"new",
        at: new Date().toISOString(),
      };
      await logLead(env, lead);
      await notifyAdminNewLead(env, lead);
      return Response.json({ ok: true }, { headers: CORS });
    }

    return new Response("Синапс34: бот жив. POST — заявка с сайта, /tg — вебхук Telegram.", {
      status: 200,
    });

    } catch (err) {
      // Вебхукам всегда отвечаем 200 — иначе мессенджеры устраивают retry-шторм
      console.error("worker fetch error:", err && (err.stack || err.message));
      if (url.pathname ==="/tg" || url.pathname ==="/max") {
        return new Response("OK", { status: 200 });
      }
      return Response.json({ ok: false, error:"Внутренняя ошибка" }, { status: 500, headers: CORS });
    }
  },
};