import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { notifyNewsComment } from "@/lib/notifications";

const MAX_IMAGES = 2;
const MAX_IMAGE_SIZE = 1_500_000;

/* GET /api/news/[id]/comments — список комментариев к новости */
export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const comments = await db.newsComment.findMany({
      where: { newsId: id },
      orderBy: { createdAt: "asc" },
    });

    const items = comments.map((c) => ({
      ...c,
      images: safeParseImages(c.images),
    }));

    return NextResponse.json({ ok: true, items });
  } catch (e) {
    console.error("GET comments error:", e);
    return NextResponse.json(
      { ok: false, error: "Не удалось загрузить комментарии" },
      { status: 500 }
    );
  }
}

/* POST /api/news/[id]/comments — добавить комментарий (только зарегистрированные) */
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { ok: false, error: "Необходимо войти на сайт, чтобы оставлять комментарии" },
        { status: 401 }
      );
    }

    const { id } = await params;
    const body = await req.json();
    const { body: text, images } = body || {};

    if (!text || !String(text).trim()) {
      return NextResponse.json(
        { ok: false, error: "Текст комментария обязателен" },
        { status: 400 }
      );
    }

    const news = await db.news.findUnique({ where: { id } });
    if (!news) {
      return NextResponse.json(
        { ok: false, error: "Новость не найдена" },
        { status: 404 }
      );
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

    const comment = await db.newsComment.create({
      data: {
        newsId: id,
        userId: user.id,
        author: user.name,
        body: String(text).trim().slice(0, 2000),
        images: imagesJson,
      },
    });

    // Триггерим оповещения другим комментаторам новости
    try {
      await notifyNewsComment({
        newsId: id,
        newsTitle: news.title,
        commentAuthor: user.name,
        commentBody: String(text).trim(),
        commentUserId: user.id,
      });
    } catch (e) {
      console.error("notify news comment error:", e);
    }

    return NextResponse.json({
      ok: true,
      item: { ...comment, images: images ? images : [] },
    });
  } catch (e) {
    console.error("POST comment error:", e);
    return NextResponse.json(
      { ok: false, error: "Не удалось добавить комментарий" },
      { status: 500 }
    );
  }
}

/* DELETE /api/news/[id]/comments?commentId=... — удалить (автор или админ) */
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
    const commentId = url.searchParams.get("commentId");
    if (!commentId) {
      return NextResponse.json(
        { ok: false, error: "commentId обязателен" },
        { status: 400 }
      );
    }
    const comment = await db.newsComment.findUnique({ where: { id: commentId } });
    if (!comment) {
      return NextResponse.json(
        { ok: false, error: "Комментарий не найден" },
        { status: 404 }
      );
    }
    if (user.role !== "ADMIN" && comment.userId !== user.id) {
      return NextResponse.json(
        { ok: false, error: "Нет прав на удаление" },
        { status: 403 }
      );
    }
    await db.newsComment.delete({ where: { id: commentId } });
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("DELETE comment error:", e);
    return NextResponse.json(
      { ok: false, error: "Не удалось удалить комментарий" },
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
