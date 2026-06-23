import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

/* GET /api/notifications/telegram-pending — бот забирает unsent telegram-оповещения.
   Защита: только если передан правильный BOT_SECRET (в заголовке x-bot-secret). */
export async function GET(req: NextRequest) {
  const secret = req.headers.get("x-bot-secret");
  const expected = process.env.BOT_SECRET || "polyushko-bot-secret-2026";
  if (secret !== expected) {
    return NextResponse.json(
      { ok: false, error: "Неверный секрет" },
      { status: 401 }
    );
  }

  const pending = await db.notificationQueue.findMany({
    where: { channel: "telegram", sent: false },
    take: 30,
    orderBy: { createdAt: "asc" },
  });

  // Заодно подтягиваем telegramId получателей
  const items = await Promise.all(
    pending.map(async (n) => {
      const user = await db.user.findUnique({
        where: { id: n.userId },
        select: { telegramId: true, name: true },
      });
      return {
        id: n.id,
        telegramId: user?.telegramId || null,
        userName: user?.name || null,
        subject: n.subject,
        body: n.body,
        link: n.link,
      };
    })
  );

  return NextResponse.json({ ok: true, items: items.filter((i) => i.telegramId) });
}
