import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

function checkAuth(req: NextRequest) {
  const auth = req.headers.get("x-admin-token");
  return auth === process.env.ADMIN_TOKEN || auth === "polyushko-local-admin";
}

/* PUT /api/news/[id] — обновить новость */
export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    if (!checkAuth(req)) {
      return NextResponse.json(
        { ok: false, error: "Нет прав на редактирование" },
        { status: 401 }
      );
    }

    const { id } = await params;
    const body = await req.json();
    const { tag, title, body: text, date, icon } = body || {};

    if (!title || !text) {
      return NextResponse.json(
        { ok: false, error: "Заголовок и текст обязательны" },
        { status: 400 }
      );
    }

    const item = await db.news.update({
      where: { id },
      data: {
        tag: tag ?? "Новость",
        title,
        body: text,
        date: date ?? undefined,
        icon: icon ?? "Bell",
      },
    });

    return NextResponse.json({ ok: true, item });
  } catch (e) {
    console.error("PUT /api/news/[id] error:", e);
    return NextResponse.json(
      { ok: false, error: "Не удалось обновить новость" },
      { status: 500 }
    );
  }
}

/* DELETE /api/news/[id] — удалить новость */
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    if (!checkAuth(req)) {
      return NextResponse.json(
        { ok: false, error: "Нет прав на удаление" },
        { status: 401 }
      );
    }

    const { id } = await params;
    await db.news.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("DELETE /api/news/[id] error:", e);
    return NextResponse.json(
      { ok: false, error: "Не удалось удалить новость" },
      { status: 500 }
    );
  }
}
