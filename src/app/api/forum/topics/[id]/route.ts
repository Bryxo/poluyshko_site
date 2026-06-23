import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

/* GET /api/forum/topics/[id] — получить тему со всеми сообщениями */
export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const topic = await db.forumTopic.findUnique({
      where: { id },
      include: {
        posts: {
          orderBy: { createdAt: "asc" },
        },
        likes: { select: { userId: true } },
      },
    });

    if (!topic) {
      return NextResponse.json(
        { ok: false, error: "Тема не найдена" },
        { status: 404 }
      );
    }

    // Увеличиваем счётчик просмотров
    await db.forumTopic.update({
      where: { id },
      data: { views: { increment: 1 } },
    });

    // Собираем лайки постов
    const postIds = topic.posts.map((p) => p.id);
    const postLikes = await db.forumLike.findMany({
      where: { postId: { in: postIds } },
      select: { postId: true, userId: true },
    });
    const postLikesMap = new Map<string, string[]>();
    for (const l of postLikes) {
      if (!l.postId) continue;
      const arr = postLikesMap.get(l.postId) || [];
      arr.push(l.userId);
      postLikesMap.set(l.postId, arr);
    }

    // Парсим images из JSON + добавляем лайки
    const item = {
      ...topic,
      images: safeParseImages(topic.images),
      likeCount: topic.likes.length,
      likedBy: topic.likes.map((l) => l.userId),
      posts: topic.posts.map((p) => ({
        ...p,
        images: safeParseImages(p.images),
        likeCount: (postLikesMap.get(p.id) || []).length,
        likedBy: postLikesMap.get(p.id) || [],
      })),
    };

    return NextResponse.json({ ok: true, item });
  } catch (e) {
    console.error("GET /api/forum/topics/[id] error:", e);
    return NextResponse.json(
      { ok: false, error: "Не удалось загрузить тему" },
      { status: 500 }
    );
  }
}

/* DELETE /api/forum/topics/[id] — удалить тему (автор или админ) */
export async function DELETE(
  req: NextRequest,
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
    const topic = await db.forumTopic.findUnique({ where: { id } });
    if (!topic) {
      return NextResponse.json(
        { ok: false, error: "Тема не найдена" },
        { status: 404 }
      );
    }

    // Удалить может админ или автор темы
    if (user.role !== "ADMIN" && topic.userId !== user.id) {
      return NextResponse.json(
        { ok: false, error: "Нет прав на удаление" },
        { status: 403 }
      );
    }

    await db.forumTopic.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("DELETE topic error:", e);
    return NextResponse.json(
      { ok: false, error: "Не удалось удалить тему" },
      { status: 500 }
    );
  }
}

/* PATCH /api/forum/topics/[id] — закрепить/открепить (только админ) */
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== "ADMIN") {
      return NextResponse.json(
        { ok: false, error: "Только администратор может закреплять темы" },
        { status: 403 }
      );
    }

    const { id } = await params;
    const body = await req.json();
    const topic = await db.forumTopic.findUnique({ where: { id } });
    if (!topic) {
      return NextResponse.json(
        { ok: false, error: "Тема не найдена" },
        { status: 404 }
      );
    }
    const updated = await db.forumTopic.update({
      where: { id },
      data: { pinned: body.pinned ?? !topic.pinned },
    });
    return NextResponse.json({ ok: true, item: updated });
  } catch (e) {
    console.error("PATCH topic error:", e);
    return NextResponse.json(
      { ok: false, error: "Не удалось обновить тему" },
      { status: 500 }
    );
  }
}

function safeParseImages(s: string | null | undefined): string[] {
  if (!s) return [];
  try {
    const arr = JSON.parse(s);
    return Array.isArray(arr) ? arr.filter((x) => typeof x === "string") : [];
  } catch {
    return [];
  }
}
