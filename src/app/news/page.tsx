"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { Newspaper, AlertTriangle, X, ArrowRight, MessageSquare } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { SectionHeading, Breadcrumbs, tagColorFor, iconFor, type NewsItem } from "@/lib/site-ui";

const FALLBACK_NEWS: NewsItem[] = [
  {
    id: "fallback-1",
    tag: "Водопровод",
    title: "Плановое обслуживание водопровода 22 июня",
    body:
      "22 июня с 10:00 до 14:00 мы проводим плановое обслуживание водопровода. Сделайте запас воды заранее.",
    date: "20 июня 2026",
    icon: "Droplets",
  },
  {
    id: "fallback-2",
    tag: "Субботник",
    title: "Субботник у детской площадки",
    body: "Ждём всех желающих в субботу в 11:00. С нас — чай из самовара и баранки!",
    date: "23 июня 2026",
    icon: "Sparkles",
  },
  {
    id: "fallback-3",
    tag: "Дороги",
    title: "Подсыпка щебня на центральной аллее",
    body: "25–26 июня — подсыпка щебня. Паркуйте машины на запасной площадке.",
    date: "25 июня 2026",
    icon: "Truck",
  },
  {
    id: "fallback-4",
    tag: "Важно",
    title: "Срок оплаты членских взносов — до 10 июля",
    body: "Реквизиты в разделе «Документы». Помощь с оплатой — у бухгалтера.",
    date: "1 июля 2026",
    icon: "Bell",
  },
];

export default function NewsListPage() {
  const [news, setNews] = useState<NewsItem[]>(FALLBACK_NEWS);
  const [loading, setLoading] = useState(true);
  const [usingFallback, setUsingFallback] = useState(false);
  const [activeTag, setActiveTag] = useState<string | null>(null);

  const loadNews = useCallback(async () => {
    setLoading(true);
    setUsingFallback(false);
    try {
      const res = await fetch("/api/news", { cache: "no-store" });
      const data = await res.json();
      if (data.ok && Array.isArray(data.items) && data.items.length > 0) {
        setNews(data.items);
      } else {
        setNews(FALLBACK_NEWS);
        setUsingFallback(true);
      }
    } catch {
      setNews(FALLBACK_NEWS);
      setUsingFallback(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadNews();
  }, [loadNews]);

  const tags = Array.from(new Set(news.map((n) => n.tag)));
  const visibleNews = activeTag ? news.filter((n) => n.tag === activeTag) : news;

  return (
    <AppShell>
      <div className="mx-auto max-w-3xl px-4 sm:px-6 py-12">
        <Breadcrumbs items={[{ label: "Главная", href: "/" }, { label: "Новости" }]} />
        <SectionHeading
          eyebrow="Информационное табло"
          icon={Newspaper}
          title="Все новости и объявления"
          subtitle="Свежие события нашего товарищества. Нажмите на категорию, чтобы отфильтровать. По стрелке справа — переход к обсуждению."
        />

        {usingFallback && (
          <div className="mt-6 flex items-start gap-3 rounded-2xl bg-sun-soft/70 border border-sun p-4">
            <AlertTriangle size={24} className="text-pine shrink-0 mt-0.5" />
            <div>
              <p className="font-sans text-base font-semibold text-pine">
                Не удалось загрузить свежие новости — показываем сохранённые.
              </p>
              <p className="font-sans text-sm text-pine/80 mt-1">
                Попробуйте обновить страницу через минуту.
              </p>
            </div>
          </div>
        )}

        {/* Фильтр */}
        {!loading && news.length > 0 && (
          <div className="mt-8 flex flex-wrap items-center gap-2 rounded-2xl bg-sage-light/60 p-3 border border-soft">
            <span className="font-sans text-sm font-semibold text-pine/80 mr-1 pl-1">
              Категории:
            </span>
            <button
              onClick={() => setActiveTag(null)}
              aria-pressed={activeTag === null}
              className={`rounded-full px-4 py-2 font-sans text-sm font-bold transition-colors ${
                activeTag === null
                  ? "bg-pine text-cream"
                  : "bg-paper text-pine hover:bg-sun-soft border border-soft"
              }`}
            >
              Все ({news.length})
            </button>
            {tags.map((t) => {
              const count = news.filter((n) => n.tag === t).length;
              const isActive = activeTag === t;
              return (
                <button
                  key={t}
                  onClick={() => setActiveTag(isActive ? null : t)}
                  aria-pressed={isActive}
                  className={`rounded-full px-4 py-2 font-sans text-sm font-bold transition-colors ${
                    isActive
                      ? "bg-sun text-pine ring-2 ring-pine ring-offset-2 ring-offset-cream"
                      : tagColorFor(t) + " hover:opacity-85"
                  }`}
                >
                  {t} ({count})
                </button>
              );
            })}
          </div>
        )}

        {activeTag && (
          <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl bg-sun-soft border-2 border-sun p-3">
            <span className="font-sans text-base font-bold text-pine">
              Показаны новости категории «{activeTag}» — {visibleNews.length} шт.
            </span>
            <button
              onClick={() => setActiveTag(null)}
              className="flex items-center gap-2 rounded-xl bg-pine text-cream px-4 py-2 font-sans text-sm font-bold hover:bg-pine-soft transition-colors"
            >
              <X size={16} strokeWidth={2.5} />
              Снять фильтр
            </button>
          </div>
        )}

        {/* Список */}
        {loading ? (
          <div className="mt-8 grid gap-6">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="bg-paper rounded-3xl p-6 sm:p-7 shadow-soft border border-soft animate-pulse"
              >
                <div className="h-12 w-12 rounded-2xl bg-sage-light" />
                <div className="mt-4 h-7 w-3/4 rounded bg-sage-light" />
                <div className="mt-3 h-24 w-full rounded bg-sage-light/60" />
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-8 grid gap-6">
            {visibleNews.map((n) => {
              const I = iconFor(n.icon);
              return (
                <article
                  key={n.id}
                  className="bg-paper rounded-3xl p-6 sm:p-8 shadow-soft border border-soft transition-all duration-300 hover:shadow-soft-lg hover:border-sun hover:-translate-y-1 hover:scale-[1.01] origin-left flex flex-col sm:flex-row gap-4"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-4">
                      <button
                        onClick={() =>
                          setActiveTag(activeTag === n.tag ? null : n.tag)
                        }
                        className={`flex items-center gap-3 rounded-2xl px-3 py-2 transition-all hover:scale-[1.03] ${
                          activeTag === n.tag
                            ? "bg-pine ring-2 ring-sun"
                            : "bg-sage-light hover:bg-sun-soft"
                        }`}
                      >
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-paper">
                          <I size={22} className="text-pine" />
                        </div>
                        <span
                          className={`rounded-full px-3 py-1 font-sans text-sm font-bold ${tagColorFor(
                            n.tag
                          )}`}
                        >
                          {n.tag}
                        </span>
                      </button>
                      <span className="font-sans text-sm text-ink/60 whitespace-nowrap mt-2">
                        {n.date}
                      </span>
                    </div>

                    <h3 className="mt-4 font-serif text-2xl sm:text-3xl font-bold text-pine leading-snug">
                      {n.title}
                    </h3>
                    <p className="mt-3 font-sans text-lg text-ink/85 leading-relaxed whitespace-pre-line">
                      {n.body}
                    </p>
                  </div>

                  {/* Кнопка-стрелка: переход к обсуждению */}
                  <Link
                    href={`/news/${n.id}`}
                    className="shrink-0 self-stretch flex sm:flex-col items-center justify-center gap-2 rounded-2xl bg-pine text-cream px-5 py-4 hover:bg-sun hover:text-pine transition-colors min-w-[120px]"
                    aria-label={`Перейти к обсуждению новости: ${n.title}`}
                  >
                    <MessageSquare size={28} strokeWidth={2} />
                    <span className="font-sans text-sm font-bold leading-tight text-center">
                      Читать
                      <br />
                      и обсудить
                    </span>
                    <ArrowRight size={20} className="hidden sm:block" />
                  </Link>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </AppShell>
  );
}
