/**
 * Telegram-бот для СНТ «Полюшко»
 *
 * Возможности:
 *   - /start — приветствие
 *   - /help — список команд
 *   - /news — последние 5 новостей с сайта
 *   - /add <текст> — добавить новость (только админ)
 *   - /bind <код> — привязать аккаунт сайта к Telegram
 *   - Приём фото от админа — создаёт новость с фото (подпись становится текстом)
 *   - Периодический опрос API: отправляет Telegram-оповещения из очереди
 *
 * Запуск:
 *   TG_BOT_TOKEN=... ALLOWED_TG_IDS=123456789 BOT_SECRET=polyushko-bot-secret-2026 \
 *   SITE_URL=http://localhost:3000 bun run dev
 */

const TG_BOT_TOKEN = process.env.TG_BOT_TOKEN || "";
const ALLOWED_TG_IDS = (process.env.ALLOWED_TG_IDS || "")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);
const BOT_SECRET = process.env.BOT_SECRET || "polyushko-bot-secret-2026";
const SITE_URL = process.env.SITE_URL || "http://localhost:3000";

if (!TG_BOT_TOKEN) {
  console.error("❌ TG_BOT_TOKEN не задан. Получите токен у @BotFather и запустите:");
  console.error("   TG_BOT_TOKEN=123:abc ALLOWED_TG_IDS=123456789 bun run dev");
  process.exit(1);
}

const API_BASE = `https://api.telegram.org/bot${TG_BOT_TOKEN}`;

import { PrismaClient } from "@prisma/client";
const db = new PrismaClient();

interface TgUpdate {
  update_id: number;
  message?: {
    message_id: number;
    from: { id: number; first_name?: string; username?: string };
    chat: { id: number; type: string };
    text?: string;
    caption?: string;
    photo?: Array<{ file_id: string; file_size: number; width: number; height: number }>;
  };
}

let lastUpdateId = 0;
let running = true;

async function tg(method: string, params: Record<string, unknown> = {}) {
  const res = await fetch(`${API_BASE}/${method}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(params),
  });
  return res.json();
}

async function sendMessage(chatId: number, text: string, replyTo?: number) {
  return tg("sendMessage", {
    chat_id: chatId,
    text,
    parse_mode: "HTML",
    reply_to_message_id: replyTo,
  });
}

async function downloadTgFile(fileId: string): Promise<string | null> {
  try {
    const info = await fetch(`${API_BASE}/getFile?file_id=${fileId}`).then((r) => r.json());
    if (!info.ok) return null;
    const filePath = info.result.file_path;
    const url = `https://api.telegram.org/file/bot${TG_BOT_TOKEN}/${filePath}`;
    const buf = await fetch(url).then((r) => r.arrayBuffer());
    const bytes = new Uint8Array(buf);
    // Определяем mime-тип
    let mime = "image/jpeg";
    if (bytes[0] === 0x89 && bytes[1] === 0x50) mime = "image/png";
    else if (bytes[0] === 0x47 && bytes[1] === 0x49) mime = "image/gif";
    // Конвертируем в base64
    let binary = "";
    for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
    const base64 = btoa(binary);
    return `data:${mime};base64,${base64}`;
  } catch (e) {
    console.error("downloadTgFile error:", e);
    return null;
  }
}

function isAdmin(tgId: number): boolean {
  return ALLOWED_TG_IDS.includes(String(tgId));
}

async function handleUpdate(update: TgUpdate) {
  if (!update.message) return;
  const { chat, from, text, caption, photo } = update.message;
  const msg = update.message;

  // /bind <код> — привязка аккаунта сайта
  if (text && text.startsWith("/bind ")) {
    const code = text.slice(6).trim().toUpperCase();
    if (!code.startsWith("POLY-")) {
      await sendMessage(chat.id, "❌ Неверный формат кода. Код выглядит так: POLY-XXXX");
      return;
    }
    const user = await db.user.findFirst({
      where: { tgBindCode: code, tgBindCodeExpires: { gt: new Date() } },
    });
    if (!user) {
      await sendMessage(chat.id, "❌ Код не найден или истёк. Сгенерируйте новый в профиле на сайте.");
      return;
    }
    await db.user.update({
      where: { id: user.id },
      data: {
        telegramId: String(from.id),
        tgBindCode: null,
        tgBindCodeExpires: null,
        telegramNotifications: true,
      },
    });
    await sendMessage(
      chat.id,
      `✅ Telegram привязан к аккаунту <b>${escapeHtml(user.name)}</b>!\n\nТеперь вы будете получать уведомления о новых ответах в ваших темах. Настроить можно в профиле на сайте: ${SITE_URL}/profile`,
    );
    return;
  }

  if (text === "/start") {
    const binded = await db.user.findFirst({ where: { telegramId: String(from.id) } });
    await sendMessage(
      chat.id,
      `Здравствуйте, ${from.first_name || "сосед"}! 🌲\n\n` +
        `Я — бот СНТ «Полюшко».\n\n` +
        `<b>Команды:</b>\n` +
        `/help — подробная справка\n` +
        `/news — последние новости с сайта\n` +
        `/bind POLY-XXXX — привязать ваш аккаунт сайта\n` +
        (isAdmin(from.id) ? `/add или просто пришлите текст — добавить новость\n` : "") +
        (isAdmin(from.id) ? `Пришлите фото с подписью — новость с фото\n` : "") +
        `\n` +
        (binded
          ? `✅ Ваш аккаунт: <b>${escapeHtml(binded.name)}</b>`
          : `ℹ Чтобы получать уведомления — привяжите аккаунт командой /bind (код берётся в профиле сайта).`),
    );
    return;
  }

  if (text === "/help") {
    await sendMessage(
      chat.id,
      `<b>Справка по боту СНТ «Полюшко»</b>\n\n` +
        `<b>/news</b> — последние 5 новостей\n` +
        `<b>/bind POLY-XXXX</b> — привязать ваш аккаунт сайта (код берётся в профиле)\n` +
        (isAdmin(from.id)
          ? `<b>/add Заголовок | текст</b> — добавить новость\n` +
            `<b>Фото с подписью</b> — новость с фото\n` +
            `Подпись в формате: <pre>Заголовок\n---\nТекст</pre> или <pre>Заголовок | текст</pre>\n` +
            `В начале можно указать категорию: #Важно #Водопровод #Субботник #Дороги #Праздник #Общее\n`
          : ``) +
        `\n<b>Кто может публиковать:</b> только администраторы.`,
    );
    return;
  }

  if (text === "/news") {
    const items = await db.news.findMany({ orderBy: { createdAt: "desc" }, take: 5 });
    if (items.length === 0) {
      await sendMessage(chat.id, "Пока нет ни одной новости.");
      return;
    }
    const formatted = items
      .map(
        (n, i) =>
          `${i + 1}. <b>${escapeHtml(n.title)}</b>\n` +
          `   [${escapeHtml(n.tag)}] от ${escapeHtml(n.date)}\n` +
          `   ${escapeHtml(n.body.slice(0, 120))}${n.body.length > 120 ? "…" : ""}`,
      )
      .join("\n\n");
    await sendMessage(chat.id, `📰 Последние новости:\n\n${formatted}`);
    return;
  }

  // Фото с подписью от админа — новость с фото
  if (photo && isAdmin(from.id)) {
    const captionText = caption || "";
    if (!captionText.trim()) {
      await sendMessage(chat.id, "❌ Добавьте подпись к фото — она станет текстом новости. Формат: «Заголовок | текст»");
      return;
    }
    // Берём самое большое фото
    const largest = photo[photo.length - 1];
    const base64 = await downloadTgFile(largest.file_id);
    if (!base64) {
      await sendMessage(chat.id, "❌ Не удалось скачать фото. Попробуйте ещё раз.");
      return;
    }
    await tryAddNews(chat.id, captionText, from.first_name || "Telegram", [base64]);
    return;
  }

  // /add Заголовок | текст
  if (text && text.startsWith("/add ")) {
    if (!isAdmin(from.id)) {
      await sendMessage(chat.id, "❌ У вас нет прав на добавление новостей.");
      return;
    }
    await tryAddNews(chat.id, text.slice(5).trim(), from.first_name || "Telegram");
    return;
  }

  // Произвольное сообщение от админа — пытаемся распарсить как новость
  if (text && isAdmin(from.id)) {
    await tryAddNews(chat.id, text, from.first_name || "Telegram");
    return;
  }

  if (text) {
    await sendMessage(
      chat.id,
      `Не понимаю команду. Используйте /help для списка команд.\n\nЕсли хотите привязать аккаунт — /bind POLY-XXXX (код берётся в профиле сайта).`,
    );
  }
}

async function tryAddNews(chatId: number, payload: string, source: string, images: string[] = []) {
  if (!payload.trim()) {
    await sendMessage(chatId, "Пустой текст. Пришлите новость в формате:\n\nЗаголовок\n---\nТекст новости");
    return;
  }

  let title = "";
  let body = "";
  let tag = "Общее";

  const tagMatch = payload.match(/^#(Важно|Водопровод|Субботник|Дороги|Праздник|Общее)\s*/);
  let rest = payload;
  if (tagMatch) {
    tag = tagMatch[1];
    rest = payload.slice(tagMatch[0].length);
  }

  if (rest.includes("|")) {
    const [t, ...b] = rest.split("|");
    title = t.trim();
    body = b.join("|").trim();
  } else if (rest.includes("\n---\n")) {
    const [t, ...b] = rest.split("\n---\n");
    title = t.trim();
    body = b.join("\n---\n").trim();
  } else if (rest.includes("\n")) {
    const idx = rest.indexOf("\n");
    title = rest.slice(0, idx).trim();
    body = rest.slice(idx + 1).trim();
  } else {
    title = rest.trim();
    body = rest.trim();
  }

  if (!title) {
    await sendMessage(chatId, "Не удалось определить заголовок. Проверьте формат.");
    return;
  }

  const date = new Date().toLocaleDateString("ru-RU", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Europe/Moscow",
  });

  const news = await db.news.create({
    data: {
      title: title.slice(0, 300),
      body: body.slice(0, 5000),
      tag,
      date,
      icon: tag === "Водопровод" ? "Droplets" : tag === "Субботник" ? "Sparkles" : tag === "Дороги" ? "Truck" : "Bell",
      source: "telegram",
      images: images.length > 0 ? JSON.stringify(images) : "[]",
    },
  });

  await sendMessage(
    chatId,
    `✅ Новость опубликована!\n\n` +
      `<b>Заголовок:</b> ${escapeHtml(news.title)}\n` +
      `<b>Категория:</b> ${escapeHtml(news.tag)}\n` +
      `<b>Дата:</b> ${escapeHtml(news.date)}\n` +
      (images.length > 0 ? `<b>Фото:</b> ${images.length} шт.\n` : "") +
      `<b>Кто добавил:</b> ${escapeHtml(source)}\n\n` +
      `Открыть на сайте: ${SITE_URL}/news/${news.id}`,
  );
}

/* Периодически опрашиваем очередь Telegram-оповещений */
async function processNotificationQueue() {
  try {
    const res = await fetch(`${SITE_URL}/api/notifications/telegram-pending`, {
      headers: { "x-bot-secret": BOT_SECRET },
    });
    const data = await res.json();
    if (!data.ok || !data.items || data.items.length === 0) return;

    for (const item of data.items) {
      if (!item.telegramId) continue;
      const text =
        `🔔 <b>${escapeHtml(item.subject)}</b>\n\n` +
        escapeHtml(item.body).slice(0, 1000) +
        (item.link ? `\n\n👉 <a href="${escapeHtml(item.link)}">Открыть на сайте</a>` : "");

      try {
        const r = await tg("sendMessage", {
          chat_id: item.telegramId,
          text,
          parse_mode: "HTML",
        });
        await fetch(`${SITE_URL}/api/notifications/mark-sent`, {
          method: "POST",
          headers: { "Content-Type": "application/json", "x-bot-secret": BOT_SECRET },
          body: JSON.stringify({ id: item.id, success: !!r.ok, error: r.ok ? undefined : JSON.stringify(r) }),
        });
      } catch (e) {
        await fetch(`${SITE_URL}/api/notifications/mark-sent`, {
          method: "POST",
          headers: { "Content-Type": "application/json", "x-bot-secret": BOT_SECRET },
          body: JSON.stringify({ id: item.id, success: false, error: String(e) }),
        });
      }
    }
  } catch (e) {
    console.error("notification queue poll error:", e);
  }
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

async function pollLoop() {
  console.log(`🤖 Бот запущен. ALLOWED_TG_IDS: [${ALLOWED_TG_IDS.join(", ")}]`);
  console.log(`🌐 SITE_URL: ${SITE_URL}`);
  console.log(`🔔 Опрос очереди оповещений: каждые 10 секунд`);
  let notifTick = 0;

  while (running) {
    try {
      const res = await fetch(
        `${API_BASE}/getUpdates?offset=${lastUpdateId + 1}&timeout=30`,
      );
      const data = await res.json();
      if (!data.ok) {
        console.error("Telegram API error:", data);
        await new Promise((r) => setTimeout(r, 3000));
        continue;
      }
      const updates: TgUpdate[] = data.result || [];
      for (const u of updates) {
        if (u.update_id > lastUpdateId) lastUpdateId = u.update_id;
        try {
          await handleUpdate(u);
        } catch (e) {
          console.error("handleUpdate error:", e);
        }
      }

      // Каждые ~30 секунд (3 итерации по 10с timeout) опрашиваем очередь оповещений
      notifTick++;
      if (notifTick >= 1) {
        notifTick = 0;
        await processNotificationQueue();
      }
    } catch (e) {
      console.error("poll error:", e);
      await new Promise((r) => setTimeout(r, 5000));
    }
  }
}

process.on("SIGINT", () => {
  console.log("\n👋 Бот останавливается…");
  running = false;
  setTimeout(() => process.exit(0), 500);
});
process.on("SIGTERM", () => {
  running = false;
  setTimeout(() => process.exit(0), 500);
});

pollLoop().catch((e) => {
  console.error("Fatal:", e);
  process.exit(1);
});
