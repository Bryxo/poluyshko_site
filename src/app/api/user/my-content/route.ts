import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

/* GET /api/user/my-content — темы и ответы текущего пользователя */
export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { ok: false, error: "Необходимо войти" },
        { status: 401 }
      );
    }

    const topics = await db.forumTopic.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      take: 50,
      include: { _count: { select: { posts: true } } },
    });

    const posts = await db.forumPost.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      take: 50,
      include: { topic: { select: { id: true, title: true } } },
    });

    return NextResponse.json({
      ok: true,
      topics: topics.map((t) => ({
        id: t.id,
        title: t.title,
        createdAt: t.createdAt,
        postsCount: t._count.posts,
      })),
      posts: posts.map((p) => ({
        id: p.id,
        body: p.body,
        createdAt: p.createdAt,
        topicId: p.topic.id,
        topicTitle: p.topic.title,
      })),
    });
  } catch (e) {
    console.error("GET /api/user/my-content error:", e);
    return NextResponse.json(
      { ok: false, error: "Не удалось загрузить" },
      { status: 500 }
    );
  }
}
