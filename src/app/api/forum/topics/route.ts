import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

const VALID_CATEGORIES = [
  "Общее",
  "Электричество",
  "Вода",
  "Дороги",
  "Садоводство",
  "Помощь",
  "Дети",
];

const MAX_IMAGES = 3;
const MAX_IMAGE_SIZE = 1_500_000; // ~1.5 МБ base64

/* GET /api/forum/topics — список тем с фильтром по категории и поиском */
export async function GET(req: NextRequest) {
  try {
    const url = new URL(req.url);
    const category = url.searchParams.get("category");
    const q = url.searchParams.get("q")?.trim();

    const where: {
      category?: string;
      OR?: Array<Record<string, unknown>>;
    } = {};
    if (category && category !== "Все" && VALID_CATEGORIES.includes(category)) {
      where.category = category;
    }
    if (q) {
      where.OR = [
        { title: { contains: q } },
        { body: { contains: q } },
        { author: { contains: q } },
      ];
    }

    const topics = await db.forumTopic.findMany({
      where,
      orderBy: [{ pinned: "desc" }, { updatedAt: "desc" }],
      include: {
        posts: {
          orderBy: { createdAt: "desc" },
          take: 1,
          select: { createdAt: true },
        },
        _count: { select: { posts: true, likes: true } },
      },
    });

    const items = topics.map((t) => ({
      id: t.id,
      title: t.title,
      body: t.body,
      author: t.author,
      category: t.category,
      pinned: t.pinned,
      views: t.views,
      createdAt: t.createdAt,
      updatedAt: t.updatedAt,
      postsCount: t._count.posts,
      likeCount: t._count.likes,
      lastPostAt: t.posts[0]?.createdAt || t.updatedAt,
    }));

    return NextResponse.json({ ok: true, items });
  } catch (e) {
    console.error("GET /api/forum/topics error:", e);
    return NextResponse.json(
      { ok: false, error: "Не удалось загрузить темы" },
      { status: 500 }
    );
  }
}

/* POST /api/forum/topics — создать тему (только зарегистрированные) */
export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { ok: false, error: "Необходимо войти на сайт, чтобы создавать темы" },
        { status: 401 }
      );
    }

    const body = await req.json();
    const { title, body: text, category, images } = body || {};

    if (!title || !String(title).trim()) {
      return NextResponse.json(
        { ok: false, error: "Заголовок темы обязателен" },
        { status: 400 }
      );
    }
    if (!text || !String(text).trim()) {
      return NextResponse.json(
        { ok: false, error: "Текст темы обязателен" },
        { status: 400 }
      );
    }
    if (!category || !VALID_CATEGORIES.includes(category)) {
      return NextResponse.json(
        { ok: false, error: "Выберите категорию темы" },
        { status: 400 }
      );
    }

    // Валидация изображений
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

    const topic = await db.forumTopic.create({
      data: {
        title: String(title).trim().slice(0, 300),
        body: String(text).trim().slice(0, 5000),
        userId: user.id,
        author: user.name,
        category: String(category),
        images: imagesJson,
      },
    });

    return NextResponse.json({ ok: true, item: topic });
  } catch (e) {
    console.error("POST /api/forum/topics error:", e);
    return NextResponse.json(
      { ok: false, error: "Не удалось создать тему" },
      { status: 500 }
    );
  }
}
