import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

/* POST /api/user/telegram/unbind — отвязать Telegram от текущего пользователя */
export async function POST() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { ok: false, error: "Необходимо войти" },
        { status: 401 }
      );
    }

    await db.user.update({
      where: { id: user.id },
      data: {
        telegramId: null,
        telegramNotifications: false,
        tgBindCode: null,
        tgBindCodeExpires: null,
      },
    });

    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("POST unbind error:", e);
    return NextResponse.json(
      { ok: false, error: "Не удалось отвязать Telegram" },
      { status: 500 }
    );
  }
}
