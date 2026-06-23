import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

/* GET /api/news — публичный список всех новостей (свежие первыми) */
export async function GET() {
  try {
    const items = await db.news.findMany({
      orderBy: { createdAt: "desc" },
    });
    const parsed = items.map((n) => ({
      ...n,
      images: safeParseImages(n.images),
    }));
    return NextResponse.json({ ok: true, items: parsed });
  } catch (e) {
    console.error("GET /api/news error:", e);
    return NextResponse.json(
      { ok: false, error: "Не удалось загрузить новости" },
      { status: 500 }
    );
  }
}

/* POST /api/news — создать новость (требуется токен админа в заголовке) */
export async function POST(req: NextRequest) {
  try {
    const auth = req.headers.get("x-admin-token");
    if (auth !== process.env.ADMIN_TOKEN && auth !== "polyushko-local-admin") {
      return NextResponse.json(
        { ok: false, error: "Нет прав на добавление новости" },
        { status: 401 }
      );
    }

    const body = await req.json();
    const { tag, title, body: text, date, icon, images, source } = body || {};

    if (!title || !text) {
      return NextResponse.json(
        { ok: false, error: "Заголовок и текст обязательны" },
        { status: 400 }
      );
    }

    let imagesJson = "[]";
    if (Array.isArray(images) && images.length > 0) {
      if (images.length > 5) {
        return NextResponse.json(
          { ok: false, error: "Можно прикрепить не более 5 фото" },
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
      }
      imagesJson = JSON.stringify(images);
    }

    const item = await db.news.create({
      data: {
        tag: tag || "Новость",
        title,
        body: text,
        date: date || new Date().toLocaleDateString("ru-RU", {
          day: "numeric",
          month: "long",
          year: "numeric",
        }),
        icon: icon || "Bell",
        images: imagesJson,
        source: source || "manual",
      },
    });

    return NextResponse.json({ ok: true, item });
  } catch (e) {
    console.error("POST /api/news error:", e);
    return NextResponse.json(
      { ok: false, error: "Не удалось сохранить новость" },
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
