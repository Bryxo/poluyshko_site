import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { hashPassword, setSessionCookie } from "@/lib/auth";

/* POST /api/auth/login — вход по логину и паролю */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { username, password } = body || {};

    if (!username || !password) {
      return NextResponse.json(
        { ok: false, error: "Введите логин и пароль" },
        { status: 400 }
      );
    }

    const u = String(username).trim().toLowerCase();
    const user = await db.user.findUnique({ where: { username: u } });

    if (!user || user.passwordHash !== hashPassword(String(password))) {
      return NextResponse.json(
        { ok: false, error: "Неверный логин или пароль" },
        { status: 401 }
      );
    }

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
    console.error("login error:", e);
    return NextResponse.json(
      { ok: false, error: "Не удалось войти" },
      { status: 500 }
    );
  }
}
