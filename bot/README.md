# Бот приёма заявок Синапс34

Код в этой папке принимает заявки из формы на сайте (POST JSON) и пересылает их в личный Telegram Тимура через Telegram Bot API.

## Архитектура

```
Сайт (форма) → POST JSON → Cloudflare Worker (этот код) → Telegram Bot API → чат Тимура
```

Хостинг — [Cloudflare Workers](https://workers.cloudflare.com): бесплатно, без сервера, работает 24/7. Секреты (токен и chat_id) хранятся в зашифрованных переменных воркера и в код не попадают.

## Запуск за 10 минут

1. **Создайте бота.** В Telegram откройте [@BotFather](https://t.me/BotFather) → `/newbot` → придумайте имя и username (например, `synapse34_bot`). Сохраните токен вида `123456:ABC-DEF...`.
2. **Узнайте свой chat_id.** Напишите новому боту любое сообщение, затем откройте в браузере:
   `https://api.telegram.org/bot<ТОКЕН>/getUpdates` — найдите `"chat":{"id":123456789}`.
3. **Разверните воркер** (вариант без консоли):
   - Откройте [workers.cloudflare.com](https://workers.cloudflare.com) → **Create Worker** → Deploy.
   - В редакторе замените код на содержимое `worker.js` из этой папки → **Deploy**.
   - **Settings → Variables and Secrets → Add secret**: `BOT_TOKEN` = токен из шага 1, `CHAT_ID` = id из шага 2.
   - Скопируйте URL воркера вида `https://synapse34-bot.<ваш-субдомен>.workers.dev`.
4. **Подключите к сайту.** В файле `src/main.js` сайта заполните константу:
   ```js
   const WEBHOOK_URL = "https://synapse34-bot.<ваш-субдомин>.workers.dev";
   ```
   и опубликуйте изменение на GitHub Pages.

После этого заявки из формы будут приходить вам в Telegram мгновенно, а посетителю на сайте показывается «Заявка принята». Кнопка «Дублировать в Telegram» продолжит работать как запасной канал.

## Быстрая проверка

```bash
curl -X POST https://<URL-воркера> \
  -H "Content-Type: application/json" \
  -d '{"name":"Тест","contact":"+7 900 000-00-00","message":"Проверка связи с ботом"}'
```

Ожидается `{"ok":true}` и сообщение в Telegram.
