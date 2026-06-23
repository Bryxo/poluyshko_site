import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { hashPassword, setSessionCookie } from "@/lib/auth";

/* POST /api/auth/register — регистрация нового пользователя */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { username, password, name } = body || {};

    if (!username || !password || !name) {
      return NextResponse.json(
        { ok: false, error: "Заполните все поля" },
        { status: 400 }
      );
    }

    const u = String(username).trim().toLowerCase();
    const p = String(password);
    const n = String(name).trim();

    if (u.length < 3) {
      return NextResponse.json(
        { ok: false, error: "Логин должен быть не короче 3 символов" },
        { status: 400 }
      );
    }
    if (p.length < 6) {
      return NextResponse.json(
        { ok: false, error: "Пароль должен быть не короче 6 символов" },
        { status: 400 }
      );
    }
    if (n.length < 2) {
      return NextResponse.json(
        { ok: false, error: "Укажите имя (минимум 2 символа)" },
        { status: 400 }
      );
    }

    const existing = await db.user.findUnique({ where: { username: u } });
    if (existing) {
      return NextResponse.json(
        { ok: false, error: "Этот логин уже занят" },
        { status: 400 }
      );
    }

    // Первый зарегистрированный пользователь становится админом
    const userCount = await db.user.count();
    const role = userCount === 0 ? "ADMIN" : "USER";

    const user = await db.user.create({
      data: {
        username: u,
        passwordHash: hashPassword(p),
        name: n,
        role,
      },
    });

    await setSessionCookie(user.id);

    return NextResponse.json({
      ok: true,
      user: {
        id: user.id,
        username: user.username,
        name: user.name,
        role: user.role,
      },
    });
  } catch (e) {
    console.error("register error:", e);
    return NextResponse.json(
      { ok: false, error: "Не удалось зарегистрироваться" },
      { status: 500 }
    );
  }
}
