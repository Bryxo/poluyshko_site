import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

/* POST /api/notifications/mark-sent — бот сообщает, что отправил оповещение.
   Тело: { id, success, error? } */
export async function POST(req: NextRequest) {
  const secret = req.headers.get("x-bot-secret");
  const expected = process.env.BOT_SECRET || "polyushko-bot-secret-2026";
  if (secret !== expected) {
    return NextResponse.json(
      { ok: false, error: "Неверный секрет" },
      { status: 401 }
    );
  }

  const body = await req.json();
  const { id, success, error } = body || {};
  if (!id) {
    return NextResponse.json(
      { ok: false, error: "id обязателен" },
      { status: 400 }
    );
  }

  await db.notificationQueue.update({
    where: { id },
    data: success
      ? { sent: true, sentAt: new Date() }
      : { error: error || "send failed" },
  });

  return NextResponse.json({ ok: true });
}
