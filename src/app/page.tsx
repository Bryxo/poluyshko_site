"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import {
  Phone,
  TreePine,
  Newspaper,
  CreditCard,
  Bell,
  Users,
  Sun,
  FileText,
  MapPin,
  ArrowRight,
  CalendarDays,
  ShieldCheck,
  Sparkles,
  MessageSquare,
  ChevronRight,
} from "lucide-react";
import { AccessibilityWidget } from "@/components/accessibility-widget";
import { AdminPanel } from "@/components/admin-panel";
import { AuthModal } from "@/components/auth-modal";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import {
  SectionHeading,
  tagColorFor,
  iconFor,
  type NewsItem,
} from "@/lib/site-ui";
import { formatRuDate } from "@/lib/format";

const FALLBACK_NEWS: NewsItem[] = [
  {
    id: "fallback-1",
    tag: "Водопровод",
    title: "Плановое обслуживание водопровода 22 июня",
    body:
      "22 июня с 10:00 до 14:00 — плановое обслуживание. Сделайте запас воды заранее.",
    date: "20 июня 2026",
    icon: "Droplets",
  },
  {
    id: "fallback-2",
    tag: "Субботник",
    title: "Субботник у детской площадки",
    body:
      "Ждём всех в субботу в 11:00. С нас — чай из самовара и баранки!",
    date: "23 июня 2026",
    icon: "Sparkles",
  },
  {
    id: "fallback-3",
    tag: "Важно",
    title: "Срок оплаты взносов — до 10 июля",
    body:
      "Реквизиты можно скачать в разделе «Документы». Помощь с оплатой — у бухгалтера.",
    date: "1 июля 2026",
    icon: "Bell",
  },
];

export default function Page() {
  const [adminOpen, setAdminOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [news, setNews] = useState<NewsItem[]>(FALLBACK_NEWS);
  const [loading, setLoading] = useState(true);

  const loadNews = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/news", { cache: "no-store" });
      const data = await res.json();
      if (data.ok && Array.isArray(data.items) && data.items.length > 0) {
        setNews(data.items.slice(0, 3));
      }
    } catch {
      /* оставляем fallback */
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadNews();
  }, [loadNews]);

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[100] focus:rounded-xl focus:bg-pine focus:text-cream focus:px-4 focus:py-3 focus:font-sans focus:font-bold"
      >
        Перейти к основному содержимому
      </a>
      <div className="flex min-h-screen flex-col">
        <SiteHeader
          onOpenAdmin={() => setAdminOpen(true)}
          onOpenAuth={() => setAuthOpen(true)}
        />

        <main id="main-content" className="flex-1">
          {/* HERO */}
          <section id="top" className="bg-sun-meadow">
            <div className="mx-auto max-w-6xl px-4 sm:px-6 py-12 sm:py-20">
              <div className="grid gap-8 lg:grid-cols-[1.1fr_1fr] lg:gap-12 lg:items-center">
                <div>
                  <div className="inline-flex items-center gap-2 rounded-full bg-sage-light px-4 py-2 font-sans text-sm font-semibold text-pine">
                    <Sparkles size={18} className="text-sun" />
                    Добро пожаловать в наше товарищество
                  </div>

                  <h1 className="mt-6 font-serif text-4xl sm:text-5xl lg:text-6xl font-bold text-pine leading-tight">
                    СНТ «Полюшко» — пространство для жизни, отдыха и семейных традиций
                  </h1>

                  <p className="mt-6 font-sans text-xl text-ink leading-relaxed max-w-xl">
                    Тёплый сайт нашего товарищества: свежие новости, документы,
                    контакты правления и форум дачников. Сделано с заботой о каждом.
                  </p>

                  <div className="mt-8 flex flex-col sm:flex-row gap-4">
                    <Link
                      href="/news"
                      className="inline-flex items-center justify-center gap-3 rounded-2xl bg-sun px-8 py-5 font-sans text-lg sm:text-xl font-bold text-pine shadow-sun hover:bg-sun-soft transition-all hover:-translate-y-0.5"
                    >
                      <Newspaper size={24} />
                      Читать свежие новости
                    </Link>
                    <Link
                      href="/documents"
                      className="inline-flex items-center justify-center gap-3 rounded-2xl bg-paper border-2 border-pine px-8 py-5 font-sans text-lg sm:text-xl font-bold text-pine hover:bg-sage-light transition-all hover:-translate-y-0.5"
                    >
                      <CreditCard size={24} />
                      Как оплатить взносы
                    </Link>
                  </div>

                  <div className="mt-10 grid grid-cols-3 gap-4 border-t-2 border-soft pt-6">
                    {[
                      { icon: TreePine, v: "412", l: "семей на земле" },
                      { icon: CalendarDays, v: "39", l: "лет вместе" },
                      { icon: ShieldCheck, v: "24/7", l: "охрана посёлка" },
                    ].map((s) => {
                      const I = s.icon;
                      return (
                        <div key={s.l} className="text-center sm:text-left">
                          <I size={28} className="mx-auto sm:mx-0 text-pine/80 mb-1" />
                          <div className="font-serif text-2xl sm:text-3xl font-bold text-pine">
                            {s.v}
                          </div>
                          <div className="font-sans text-xs sm:text-sm text-ink/70">
                            {s.l}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="relative">
                  <div className="relative aspect-[4/5] sm:aspect-[5/4] overflow-hidden rounded-3xl shadow-soft-lg border-4 border-paper">
                    <div className="absolute inset-0 bg-gradient-to-b from-sky-200 via-sage-light to-sage" />
                    <div className="absolute top-8 right-10 h-20 w-20 rounded-full bg-sun shadow-sun" />
                    <div className="absolute bottom-0 left-0 right-0 h-2/3">
                      <div className="absolute bottom-0 left-6 h-40 w-40 rounded-full bg-pine/80" />
                      <div className="absolute bottom-0 left-20 h-32 w-32 rounded-full bg-pine/70" />
                      <div className="absolute bottom-0 right-8 h-44 w-44 rounded-full bg-pine/80" />
                      <div className="absolute bottom-0 right-24 h-36 w-36 rounded-full bg-pine/70" />
                    </div>
                    <div className="absolute bottom-0 left-1/2 h-24 w-2/3 -translate-x-1/2 bg-sun-soft/80 rounded-t-full" />
                    <div className="absolute bottom-0 left-0 right-0 bg-pine/85 text-cream p-4">
                      <p className="font-serif text-lg font-bold">
                        Аллея берёз центральной части посёлка
                      </p>
                      <p className="font-sans text-sm text-cream/85">
                        Фото: июль 2025 года
                      </p>
                    </div>
                  </div>
                  <div className="absolute -top-3 -left-3 rounded-2xl bg-sun px-4 py-3 shadow-soft-lg rotate-[-4deg]">
                    <div className="font-serif text-sm font-bold text-pine">
                      Сезон 2026
                    </div>
                    <div className="font-sans text-xs text-pine/80">открыт</div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Разделы сайта — плитка-навигация */}
          <section className="py-16 sm:py-20">
            <div className="mx-auto max-w-6xl px-4 sm:px-6">
              <SectionHeading
                eyebrow="Разделы сайта"
                icon={TreePine}
                title="Куда пойдём сегодня?"
                subtitle="Выберите раздел — каждый открывается на отдельной странице. Можно вернуться сюда в любой момент по логотипу."
              />

              <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {[
                  {
                    href: "/news",
                    icon: Newspaper,
                    title: "Новости и объявления",
                    desc: "Свежие события товарищества простым языком. С фильтром по категориям и обсуждением.",
                    accent: "bg-sun-soft",
                  },
                  {
                    href: "/about",
                    icon: Sun,
                    title: "О товариществе",
                    desc: "История с 1987 года, что входит во взносы, наши достижения и планы.",
                    accent: "bg-sage-light",
                  },
                  {
                    href: "/board",
                    icon: Users,
                    title: "Правление СНТ",
                    desc: "Председатель, бухгалтер, электрик. Кому звонить и когда обращаться.",
                    accent: "bg-sun-soft",
                  },
                  {
                    href: "/documents",
                    icon: FileText,
                    title: "Документы",
                    desc: "Устав, бланки, реквизиты для оплаты, расписание вывоза мусора.",
                    accent: "bg-sage-light",
                  },
                  {
                    href: "/forum",
                    icon: MessageSquare,
                    title: "Форум дачников",
                    desc: "Обсуждения, вопросы, помощь соседей. Зарегистрированные темы.",
                    accent: "bg-sun-soft",
                    badge: "новое",
                  },
                  {
                    href: "/contacts",
                    icon: MapPin,
                    title: "Контакты и схема проезда",
                    desc: "Все телефоны, адрес, как доехать. Важные контакты под рукой.",
                    accent: "bg-sage-light",
                  },
                ].map((card) => {
                  const I = card.icon;
                  return (
                    <Link
                      key={card.href}
                      href={card.href}
                      className="group bg-paper rounded-3xl p-6 shadow-soft hover-lift border border-soft relative overflow-hidden"
                    >
                      {card.badge && (
                        <span className="absolute top-4 right-4 bg-sun text-pine rounded-full px-2.5 py-0.5 font-sans text-xs font-bold">
                          {card.badge}
                        </span>
                      )}
                      <div className={`flex h-16 w-16 items-center justify-center rounded-2xl ${card.accent} mb-4 group-hover:scale-110 transition-transform`}>
                        <I size={32} className="text-pine" />
                      </div>
                      <h3 className="font-serif text-2xl font-bold text-pine leading-tight">
                        {card.title}
                      </h3>
                      <p className="mt-2 font-sans text-base text-ink/80 leading-relaxed">
                        {card.desc}
                      </p>
                      <div className="mt-4 inline-flex items-center gap-2 font-sans text-base font-semibold text-pine group-hover:text-sun transition-colors">
                        Открыть раздел
                        <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          </section>

          {/* Последние новости — анонс */}
          <section className="py-16 sm:py-20 bg-sage-light/40">
            <div className="mx-auto max-w-6xl px-4 sm:px-6">
              <div className="flex items-end justify-between flex-wrap gap-4">
                <SectionHeading
                  eyebrow="Анонс"
                  icon={Newspaper}
                  title="Последние новости"
                />
                <Link
                  href="/news"
                  className="inline-flex items-center gap-2 font-sans text-base font-bold text-pine hover:text-sun transition-colors"
                >
                  Все новости
                  <ChevronRight size={18} />
                </Link>
              </div>

              <div className="mt-8 grid gap-5 md:grid-cols-3">
                {loading ? (
                  [1, 2, 3].map((i) => (
                    <div
                      key={i}
                      className="bg-paper rounded-3xl p-6 shadow-soft border border-soft animate-pulse"
                    >
                      <div className="h-12 w-12 rounded-2xl bg-sage-light" />
                      <div className="mt-4 h-7 w-3/4 rounded bg-sage-light" />
                      <div className="mt-3 h-16 w-full rounded bg-sage-light/60" />
                    </div>
                  ))
                ) : (
                  news.slice(0, 3).map((n) => {
                    const I = iconFor(n.icon);
                    return (
                      <Link
                        key={n.id}
                        href={`/news/${n.id}`}
                        className="group bg-paper rounded-3xl p-6 shadow-soft hover-lift border border-soft flex flex-col"
                      >
                        <div className="flex items-center gap-3 mb-3">
                          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sage-light">
                            <I size={24} className="text-pine" />
                          </div>
                          <span
                            className={`rounded-full px-3 py-1 font-sans text-sm font-semibold ${tagColorFor(
                              n.tag
                            )}`}
                          >
                            {n.tag}
                          </span>
                        </div>
                        <h3 className="font-serif text-xl font-bold text-pine leading-snug flex-1">
                          {n.title}
                        </h3>
                        <p className="mt-2 font-sans text-base text-ink/80 line-clamp-3">
                          {n.body}
                        </p>
                        <div className="mt-4 flex items-center justify-between">
                          <span className="font-sans text-sm text-ink/60">
                            {n.date}
                          </span>
                          <span className="inline-flex items-center gap-1 font-sans text-sm font-semibold text-pine group-hover:text-sun transition-colors">
                            Читать и обсудить
                            <ArrowRight size={16} />
                          </span>
                        </div>
                      </Link>
                    );
                  })
                )}
              </div>
            </div>
          </section>

          {/* Форум-анонс */}
          <section className="py-16 sm:py-20">
            <div className="mx-auto max-w-6xl px-4 sm:px-6">
              <div className="bg-paper rounded-3xl border-2 border-sun p-8 sm:p-10 shadow-soft">
                <div className="grid gap-6 lg:grid-cols-[1fr_auto] lg:items-center">
                  <div>
                    <div className="inline-flex items-center gap-2 rounded-full bg-sage-light px-4 py-2 font-sans text-sm font-semibold text-pine mb-4">
                      <MessageSquare size={18} />
                      Форум дачников
                    </div>
                    <h2 className="font-serif text-3xl sm:text-4xl font-bold text-pine leading-tight">
                      Спросите соседа — он подскажет
                    </h2>
                    <p className="mt-4 font-sans text-lg text-ink/80 leading-relaxed max-w-2xl">
                      На форуме можно обсудить любой вопрос: от электрика для бани
                      до саженцев и пропавшей кошки. Здесь живут советы соседей и
                      объявления правления.
                    </p>
                  </div>
                  <Link
                    href="/forum"
                    className="inline-flex items-center justify-center gap-3 rounded-2xl bg-sun px-8 py-5 font-sans text-xl font-bold text-pine shadow-sun hover:bg-sun-soft transition-all hover:-translate-y-0.5 whitespace-nowrap"
                  >
                    <MessageSquare size={24} />
                    Открыть форум
                  </Link>
                </div>
              </div>
            </div>
          </section>
        </main>

        <SiteFooter />
      </div>

      <AccessibilityWidget />
      <AdminPanel
        open={adminOpen}
        onOpenChange={setAdminOpen}
        onNewsChanged={loadNews}
      />
      <AuthModal open={authOpen} onOpenChange={setAuthOpen} />
    </>
  );
}
