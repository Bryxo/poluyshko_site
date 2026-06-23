/* Seed начальных данных: 1 админ User + новости + темы форума */
import { db } from "../src/lib/db";
import { hashPassword } from "../src/lib/auth";

async function main() {
  // Создаём/обновляем админа в новой таблице User
  const adminUsername = "admin";
  const adminPassword = "polyushko2026";

  await db.user.upsert({
    where: { username: adminUsername },
    update: {},
    create: {
      username: adminUsername,
      passwordHash: hashPassword(adminPassword),
      name: "Правление СНТ «Полюшко»",
      role: "ADMIN",
      email: "office@polyushko-snt.ru",
      emailNotifications: false,
      telegramNotifications: false,
    },
  });

  console.log("Admin user created:", adminUsername, "(password:", adminPassword + ")");

  // Старая AdminUser — для совместимости
  await db.adminUser.upsert({
    where: { username: adminUsername },
    update: {},
    create: {
      username: adminUsername,
      password: adminPassword,
      name: "Правление СНТ «Полюшко»",
    },
  });

  // Чистим старые новости (если есть) и засеваем 4 начальные
  await db.news.deleteMany({});

  const news = [
    {
      tag: "Водопровод",
      title: "Плановое обслуживание водопровода 22 июня",
      body:
        "22 июня с 10:00 до 14:00 мы проводим плановое обслуживание водопровода. Пожалуйста, сделайте запас воды заранее — наберите в канистры и баки. Если вода понадобится срочно, позвоните электрику или председателю.",
      date: "20 июня 2026",
      icon: "Droplets",
    },
    {
      tag: "Субботник",
      title: "Субботник у детской площадки",
      body:
        "Ждём всех желающих в субботу в 11:00 у детской площадки. Будем наводить порядок, подкрашивать качели и сажать цветы. С нас — чай из самовара и баранки! Приходите с детьми, сделаем вместе что-то хорошее.",
      date: "23 июня 2026",
      icon: "Sparkles",
    },
    {
      tag: "Дороги",
      title: "Подсыпка щебня на центральной аллее",
      body:
        "В четверг и пятницу (25–26 июня) будет производиться подсыпка щебня на центральной аллее. Просим в эти часы парковать машины на запасной площадке. После работ проезд станет ровнее и удобнее для всех.",
      date: "25 июня 2026",
      icon: "Truck",
    },
    {
      tag: "Важно",
      title: "Срок оплаты членских взносов — до 10 июля",
      body:
        "Напоминаем, что членские взносы за второе полугодие нужно оплатить до 10 июля. Реквизиты можно скачать в разделе «Документы». Если нужна помощь с оплатой через Сбербанк Онлайн — позвоните бухгалтеру, Анне Николаевне, она подскажет.",
      date: "1 июля 2026",
      icon: "Bell",
    },
  ];

  for (const n of news) {
    await db.news.create({ data: n });
  }

  console.log("Seeded", news.length, "news items");

  // Форум: 3 начальные темы + ответы
  await db.forumTopic.deleteMany({});
  await db.forumPost.deleteMany({});

  // Берём id админ-пользователя как автора всех тем
  const adminUser = await db.user.findUnique({ where: { username: "admin" } });
  const adminId = adminUser!.id;

  const topics = [
    {
      title: "Кто подскажет хорошего электрика для подключения бани?",
      body:
        "Собираюсь проводить электричество в баню на участке №118. Нужен проверенный мастер с допуском. Поделитесь контактами, пожалуйста!",
      author: "Анна Л.",
      category: "Электричество",
      pinned: true,
    },
    {
      title: "Субботник 23 июня — кто придёт?",
      body:
        "Обсуждаем субботник у детской площадки. Возьму с собой лишние перчатки и грабли. Кто ещё чем поможет?",
      author: "Сергей М.",
      category: "Общее",
      pinned: false,
    },
    {
      title: "Где лучше всего покупать саженцы в этом сезоне?",
      body:
        "Хочу посадить пару яблонь и куст смородины. В питомнике на 30 км дорого, может, есть варианты поближе и подешевле?",
      author: "Мария П.",
      category: "Садоводство",
      pinned: false,
    },
    {
      title: "Пропала кошка возле участка №42",
      body:
        "Серая, пушистая, отвечает на имя Муся. Ушла вчера утром, не возвращается. Если видели — позвоните 8-916-XXX-XX-XX.",
      author: "Иван К.",
      category: "Помощь",
      pinned: false,
    },
    {
      title: "Идея: общая коптильня на территории",
      body:
        "Думаю, многим было бы удобно иметь общую коптильню у хозяйственной зоны. Готов скинуться на материалы и стройку. Кто за?",
      author: "Дмитрий В.",
      category: "Общее",
      pinned: false,
    },
  ];

  for (const t of topics) {
    const created = await db.forumTopic.create({
      data: { ...t, userId: adminId, images: "[]" },
    });
    // По 1-2 ответа в каждой теме
    const replies: Array<{ author: string; body: string }> =
      t.title.includes("электрика")
        ? [
            { author: "Соколов М. А.", body: "Можем подключить через электрослужбу СНТ. Позвоните мне в рабочее время, обсудим." },
            { author: "Анна Л.", body: "Спасибо большое, обязательно позвоню!" },
          ]
        : t.title.includes("Субботник")
        ? [{ author: "Петрова А. Н.", body: "Я принесу баранки и самовар. До встречи!" }]
        : t.title.includes("саженцы")
        ? [
            { author: "Галина С.", body: "На рынке в Истре по субботам хороший выбор, цены в два раза ниже." },
            { author: "Олег В.", body: "Подтверждаю, брал там прошлой весной, всё прижилось." },
          ]
        : t.title.includes("кошка")
        ? [{ author: "Светлана", body: "Видели похожую у участка №38, проверьте!" }]
        : [
            { author: "Иванов С. П.", body: "Отличная идея, обсудим на ближайшем собрании правления." },
            { author: "Елена", body: "Готова скинуться 5000 рублей." },
          ];
    for (const r of replies) {
      await db.forumPost.create({
        data: { ...r, topicId: created.id, userId: adminId, images: "[]" },
      });
    }
  }

  console.log("Seeded", topics.length, "forum topics with replies");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });
