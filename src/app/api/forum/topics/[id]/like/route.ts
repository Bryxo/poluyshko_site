import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

/* POST /api/forum/topics/[id]/like — поставить лайк теме */
export async function POST(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { ok: false, error: "Необходимо войти, чтобы ставить лайки" },
        { status: 401 }
      );
    }

    const { id } = await params;
    const topic = await db.forumTopic.findUnique({ where: { id } });
    if (!topic) {
      return NextResponse.json(
        { ok: false, error: "Тема не найдена" },
        { status: 404 }
      );
    }

    // Проверяем, есть ли уже лайк
    const existing = await db.forumLike.findFirst({
      where: { userId: user.id, topicId: id },
    });
    if (existing) {
      return NextResponse.json({ ok: true, liked: true, count: await countLikes(id) });
    }

    await db.forumLike.create({
      data: { userId: user.id, topicId: id },
    });

    return NextResponse.json({ ok: true, liked: true, count: await countLikes(id) });
  } catch (e) {
    console.error("POST like error:", e);
    return NextResponse.json(
      { ok: false, error: "Не удалось поставить лайк" },
      { status: 500 }
    );
  }
}

/* DELETE /api/forum/topics/[id]/like — снять лайк */
export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { ok: false, error: "Необходимо войти" },
        { status: 401 }
      );
    }

    const { id } = await params;
    await db.forumLike.deleteMany({
      where: { userId: user.id, topicId: id },
    });

    return NextResponse.json({ ok: true, liked: false, count: await countLikes(id) });
  } catch (e) {
    console.error("DELETE like error:", e);
    return NextResponse.json(
      { ok: false, error: "Не удалось снять лайк" },
      { status: 500 }
    );
  }
}

async function countLikes(topicId: string): Promise<number> {
  return db.forumLike.count({ where: { topicId } });
}
