import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

/* POST /api/user/telegram/bind-code — сгенерировать код для привязки Telegram.
   Пользователь отправляет этот код боту в Telegram, бот привязывает его tgId. */
export async function POST() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { ok: false, error: "Необходимо войти" },
        { status: 401 }
      );
    }

    // Генерируем код вида POLY-XXXX
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let code = "POLY-";
    for (let i = 0; i < 4; i++) {
      code += chars[Math.floor(Math.random() * chars.length)];
    }

    const expires = new Date(Date.now() + 10 * 60 * 1000); // 10 минут

    await db.user.update({
      where: { id: user.id },
      data: { tgBindCode: code, tgBindCodeExpires: expires },
    });

    return NextResponse.json({ ok: true, code, expiresAt: expires.toISOString() });
  } catch (e) {
    console.error("POST bind-code error:", e);
    return NextResponse.json(
      { ok: false, error: "Не удалось сгенерировать код" },
      { status: 500 }
    );
  }
}
