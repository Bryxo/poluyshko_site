import { db } from "@/lib/db";

/* Ставит оповещение в очередь — отправится обработчиком очереди */
export async function enqueueNotification(params: {
  userId: string;
  channel: "email" | "telegram";
  subject: string;
  body: string;
  link?: string;
}): Promise<void> {
  await db.notificationQueue.create({
    data: {
      userId: params.userId,
      channel: params.channel,
      subject: params.subject,
      body: params.body,
      link: params.link,
    },
  });
}

/* Уведомить подписчиков темы о новом ответе */
export async function notifyTopicReply(params: {
  topicId: string;
  topicTitle: string;
  replyAuthor: string;
  replyBody: string;
  replyUserId: string; // не уведомлять самого себя
}): Promise<void> {
  const { topicId, topicTitle, replyAuthor, replyBody, replyUserId } = params;

  // Находим автора темы
  const topic = await db.forumTopic.findUnique({ where: { id: topicId } });
  if (!topic || topic.userId === replyUserId) return;

  const link = `https://polyushko-snt.ru/forum/${topicId}`;
  const subject = `Новый ответ в теме «${topicTitle}»`;
  const body = `${replyAuthor} ответил(а) в вашей теме:\n\n${replyBody.slice(0, 300)}${replyBody.length > 300 ? "…" : ""}`;

  // Автор темы
  const topicAuthor = await db.user.findUnique({ where: { id: topic.userId } });
  if (topicAuthor) {
    if (topicAuthor.emailNotifications && topicAuthor.email) {
      await enqueueNotification({
        userId: topicAuthor.id,
        channel: "email",
        subject,
        body,
        link,
      });
    }
    if (topicAuthor.telegramNotifications && topicAuthor.telegramId) {
      await enqueueNotification({
        userId: topicAuthor.id,
        channel: "telegram",
        subject,
        body,
        link,
      });
    }
  }

  // Все, кто отвечал в теме (кроме автора и текущего отвечающего) — тоже получают уведомление
  const participants = await db.forumPost.findMany({
    where: { topicId, userId: { notIn: [replyUserId, topic.userId] } },
    select: { userId: true },
    distinct: ["userId"],
  });

  for (const p of participants) {
    const user = await db.user.findUnique({ where: { id: p.userId } });
    if (!user) continue;
    if (user.emailNotifications && user.email) {
      await enqueueNotification({
        userId: user.id,
        channel: "email",
        subject,
        body,
        link,
      });
    }
    if (user.telegramNotifications && user.telegramId) {
      await enqueueNotification({
        userId: user.id,
        channel: "telegram",
        subject,
        body,
        link,
      });
    }
  }
}

/* Уведомить подписчиков новости о новом комментарии */
export async function notifyNewsComment(params: {
  newsId: string;
  newsTitle: string;
  commentAuthor: string;
  commentBody: string;
  commentUserId: string;
}): Promise<void> {
  const { newsId, newsTitle, commentAuthor, commentBody, commentUserId } = params;

  const link = `https://polyushko-snt.ru/news/${newsId}`;
  const subject = `Новый комментарий к новости «${newsTitle}»`;
  const body = `${commentAuthor} написал(а) комментарий:\n\n${commentBody.slice(0, 300)}${commentBody.length > 300 ? "…" : ""}`;

  // Все, кто уже комментировал эту новость (кроме текущего автора)
  const participants = await db.newsComment.findMany({
    where: { newsId, userId: { not: null, notIn: [commentUserId] } },
    select: { userId: true },
    distinct: ["userId"],
  });

  for (const p of participants) {
    if (!p.userId) continue;
    const user = await db.user.findUnique({ where: { id: p.userId } });
    if (!user) continue;
    if (user.emailNotifications && user.email) {
      await enqueueNotification({
        userId: user.id,
        channel: "email",
        subject,
        body,
        link,
      });
    }
    if (user.telegramNotifications && user.telegramId) {
      await enqueueNotification({
        userId: user.id,
        channel: "telegram",
        subject,
        body,
        link,
      });
    }
  }
}
