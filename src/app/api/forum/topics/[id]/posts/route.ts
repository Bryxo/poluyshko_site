import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { notifyTopicReply } from "@/lib/notifications";

const MAX_IMAGES = 3;
const MAX_IMAGE_SIZE = 1_500_000;

/* POST /api/forum/topics/[id]/posts — добавить ответ в тему (только зарегистрированные) */
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { ok: false, error: "Необходимо войти на сайт, чтобы отвечать" },
        { status: 401 }
      );
    }

    const { id } = await params;
    const body = await req.json();
    const { body: text, images, parentPostId } = body || {};

    if (!text || !String(text).trim()) {
      return NextResponse.json(
        { ok: false, error: "Текст ответа обязателен" },
        { status: 400 }
      );
    }

    const topic = await db.forumTopic.findUnique({ where: { id } });
    if (!topic) {
      return NextResponse.json(
        { ok: false, error: "Тема не найдена" },
        { status: 404 }
      );
    }

    // Проверяем parentPostId если передан
    let validatedParentId: string | null = null;
    if (parentPostId && typeof parentPostId === "string") {
      const parent = await db.forumPost.findUnique({ where: { id: parentPostId } });
      if (parent && parent.topicId === id) {
        validatedParentId = parent.id;
      }
    }

    let imagesJson = "[]";
    if (Array.isArray(images) && images.length > 0) {
      if (images.length > MAX_IMAGES) {
        return NextResponse.json(
          { ok: false, error: `Можно прикрепить не более ${MAX_IMAGES} фотографий` },
          { status: 400 }
        );
      }
      for (const img of images) {
        if (typeof img !== "string" || !img.startsWith("data:image/")) {
          return NextResponse.json(
            { ok: false, error: "Некорректный формат изображения" },
            { status: 400 }
          );
        }
        if (img.length > MAX_IMAGE_SIZE) {
          return NextResponse.json(
            { ok: false, error: "Каждое изображение должно быть не более 1 МБ" },
            { status: 400 }
          );
        }
      }
      imagesJson = JSON.stringify(images);
    }

    const post = await db.forumPost.create({
      data: {
        topicId: id,
        userId: user.id,
        author: user.name,
        body: String(text).trim().slice(0, 3000),
        images: imagesJson,
        parentPostId: validatedParentId,
      },
    });

    // Обновляем updatedAt темы
    await db.forumTopic.update({
      where: { id },
      data: { updatedAt: new Date() },
    });

    // Триггерим оповещения подписчикам (e-mail + Telegram)
    try {
      await notifyTopicReply({
        topicId: id,
        topicTitle: topic.title,
        replyAuthor: user.name,
        replyBody: String(text).trim(),
        replyUserId: user.id,
      });
    } catch (e) {
      console.error("notify error:", e);
    }

    return NextResponse.json({
      ok: true,
      item: {
        ...post,
        images: images ? images : [],
      },
    });
  } catch (e) {
    console.error("POST post error:", e);
    return NextResponse.json(
      { ok: false, error: "Не удалось добавить ответ" },
      { status: 500 }
    );
  }
}

/* DELETE /api/forum/topics/[id]/posts?postId=... — удалить ответ (автор или админ) */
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
    const url = new URL(req.url);
    const postId = url.searchParams.get("postId");
    if (!postId) {
      return NextResponse.json(
        { ok: false, error: "postId обязателен" },
        { status: 400 }
      );
    }

    const post = await db.forumPost.findUnique({ where: { id: postId } });
    if (!post) {
      return NextResponse.json(
        { ok: false, error: "Ответ не найден" },
        { status: 404 }
      );
    }

    if (user.role !== "ADMIN" && post.userId !== user.id) {
      return NextResponse.json(
        { ok: false, error: "Нет прав на удаление" },
        { status: 403 }
      );
    }

    // Рекурсивно удаляем дочерние посты
    await deletePostRecursive(postId);

    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("DELETE post error:", e);
    return NextResponse.json(
      { ok: false, error: "Не удалось удалить ответ" },
      { status: 500 }
    );
  }
}

async function deletePostRecursive(postId: string) {
  const children = await db.forumPost.findMany({
    where: { parentPostId: postId },
    select: { id: true },
  });
  for (const c of children) {
    await deletePostRecursive(c.id);
  }
  await db.forumPost.delete({ where: { id: postId } });
}
