/**
 * Синапс34 — приём заявок с сайта и пересылка в Telegram.
 *
 * Как это работает:
 *   1. Сайт отправляет POST-заявку на URL этого воркера (WEBHOOK_URL в main.js).
 *   2. Воркер форматирует заявку и шлёт её через Telegram Bot API в чат Тимура.
 *
 * Развёртывание (Cloudflare Workers, бесплатно):
 *   1. Создайте бота через @BotFather в Telegram → получите токен вида 123456:ABC-...
 *   2. Узнайте свой chat_id (напишите боту, затем откройте
 *      https://api.telegram.org/bot<ТОКЕН>/getUpdates — поле "chat" → "id").
 *   3. В папке с этим файлом выполните:
 *        npm create cloudflare@latest        (или используйте dashboard.cloudflare.com)
 *        npx wrangler deploy
 *      и задайте секреты:
 *        npx wrangler secret put BOT_TOKEN
 *        npx wrangler secret put CHAT_ID
 *   4. Вставьте полученный URL воркера в src/main.js сайта (константа WEBHOOK_URL).
 *
 * Альтернатива без консоли: откройте workers.cloudflare.com → Create Worker →
 * вставьте этот код → Settings → Variables and Secrets → добавьте BOT_TOKEN и CHAT_ID.
 */

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

const escapeHtml = (s) =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export default {
  async fetch(request, env) {
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }
    if (request.method !== "POST") {
      return new Response("Синапс34: жив. Жду POST с заявкой.", { status: 200 });
    }

    const missing = [];
    if (!env.BOT_TOKEN) missing.push("BOT_TOKEN");
    if (!env.CHAT_ID) missing.push("CHAT_ID");
    if (missing.length) {
      return Response.json(
        { ok: false, error: `Не заданы секреты: ${missing.join(", ")}` },
        { status: 500, headers: CORS_HEADERS }
      );
    }

    let data;
    try {
      data = await request.json();
    } catch {
      return Response.json(
        { ok: false, error: "Ожидался JSON" },
        { status: 400, headers: CORS_HEADERS }
      );
    }

    const name = escapeHtml((data.name || "—").slice(0, 100));
    const contact = escapeHtml((data.contact || "—").slice(0, 100));
    const message = escapeHtml((data.message || "—").slice(0, 2000));
    const page = escapeHtml((data.page || "").slice(0, 200));
    const time = data.sentAt
      ? new Date(data.sentAt).toLocaleString("ru-RU", { timeZone: "Europe/Moscow" })
      : new Date().toLocaleString("ru-RU", { timeZone: "Europe/Moscow" });

    const text = [
      "<b>Новая заявка с сайта Синапс34</b>",
      "",
      `<b>Имя:</b> ${name}`,
      `<b>Связь:</b> ${contact}`,
      `<b>Задача:</b> ${message}`,
      page ? `<b>Страница:</b> ${page}` : "",
      `<i>${time} (МСК)</i>`,
    ]
      .filter(Boolean)
      .join("\n");

    const tg = await fetch(
      `https://api.telegram.org/bot${env.BOT_TOKEN}/sendMessage`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: env.CHAT_ID,
          text,
          parse_mode: "HTML",
          disable_web_page_preview: true,
        }),
      }
    );

    if (!tg.ok) {
      const err = await tg.text();
      return Response.json(
        { ok: false, error: `Telegram API: ${err}` },
        { status: 502, headers: CORS_HEADERS }
      );
    }
    return Response.json({ ok: true }, { headers: CORS_HEADERS });
  },
};
