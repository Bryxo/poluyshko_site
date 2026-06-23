import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

/* PATCH /api/admin/users/[id] — сменить роль (только админ) */
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser || currentUser.role !== "ADMIN") {
      return NextResponse.json(
        { ok: false, error: "Только для администратора" },
        { status: 403 }
      );
    }

    const { id } = await params;
    const body = await req.json();
    const { role } = body || {};

    if (role !== "USER" && role !== "ADMIN") {
      return NextResponse.json(
        { ok: false, error: "Некорректная роль" },
        { status: 400 }
      );
    }

    // Нельзя понизить самого себя
    if (id === currentUser.id && role !== "ADMIN") {
      return NextResponse.json(
        { ok: false, error: "Нельзя снять права с самого себя" },
        { status: 400 }
      );
    }

    const updated = await db.user.update({
      where: { id },
      data: { role },
      select: { id: true, username: true, name: true, role: true, createdAt: true },
    });

    return NextResponse.json({ ok: true, item: updated });
  } catch (e) {
    console.error("PATCH /api/admin/users/[id] error:", e);
    return NextResponse.json(
      { ok: false, error: "Не удалось обновить пользователя" },
      { status: 500 }
    );
  }
}

/* DELETE /api/admin/users/[id] — удалить пользователя (только админ) */
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser || currentUser.role !== "ADMIN") {
      return NextResponse.json(
        { ok: false, error: "Только для администратора" },
        { status: 403 }
      );
    }

    const { id } = await params;

    // Нельзя удалить самого себя
    if (id === currentUser.id) {
      return NextResponse.json(
        { ok: false, error: "Нельзя удалить самого себя" },
        { status: 400 }
      );
    }

    await db.user.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("DELETE /api/admin/users/[id] error:", e);
    return NextResponse.json(
      { ok: false, error: "Не удалось удалить пользователя" },
      { status: 500 }
    );
  }
}
