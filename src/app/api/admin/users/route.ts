import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

/* GET /api/admin/users — список всех пользователей (только админ) */
export async function GET(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== "ADMIN") {
      return NextResponse.json(
        { ok: false, error: "Только для администратора" },
        { status: 403 }
      );
    }

    const users = await db.user.findMany({
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        username: true,
        name: true,
        role: true,
        createdAt: true,
      },
    });

    return NextResponse.json({ ok: true, items: users });
  } catch (e) {
    console.error("GET /api/admin/users error:", e);
    return NextResponse.json(
      { ok: false, error: "Не удалось загрузить пользователей" },
      { status: 500 }
    );
  }
}
