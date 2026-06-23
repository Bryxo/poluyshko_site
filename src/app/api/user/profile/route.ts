import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

/* PATCH /api/user/profile — обновить профиль текущего пользователя */
export async function PATCH(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { ok: false, error: "Необходимо войти" },
        { status: 401 }
      );
    }

    const body = await req.json();
    const { name, email, emailNotifications, telegramNotifications } = body || {};

    const data: {
      name?: string;
      email?: string | null;
      emailNotifications?: boolean;
      telegramNotifications?: boolean;
    } = {};

    if (typeof name === "string" && name.trim().length >= 2) {
      data.name = name.trim().slice(0, 100);
    }
    if (typeof email === "string") {
      // Простая валидация e-mail
      if (email.trim() === "") {
        data.email = null;
      } else if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
        data.email = email.trim().toLowerCase();
      } else {
        return NextResponse.json(
          { ok: false, error: "Некорректный e-mail" },
          { status: 400 }
        );
      }
    }
    if (typeof emailNotifications === "boolean") {
      data.emailNotifications = emailNotifications;
    }
    if (typeof telegramNotifications === "boolean") {
      data.telegramNotifications = telegramNotifications;
    }

    const updated = await db.user.update({
      where: { id: user.id },
      data,
      select: {
        id: true,
        username: true,
        name: true,
        email: true,
        emailNotifications: true,
        telegramId: true,
        telegramNotifications: true,
        role: true,
      },
    });

    return NextResponse.json({ ok: true, user: updated });
  } catch (e) {
    console.error("PATCH /api/user/profile error:", e);
    return NextResponse.json(
      { ok: false, error: "Не удалось сохранить профиль" },
      { status: 500 }
    );
  }
}
