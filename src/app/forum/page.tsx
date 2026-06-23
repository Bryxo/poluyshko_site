"use client";

import { useEffect, useState, useCallback, Suspense } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import {
  MessageSquare,
  Pin,
  Eye,
  Reply,
  Plus,
  X,
  Clock,
  Send,
  Search,
  Lock,
} from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { SectionHeading, Breadcrumbs, FORUM_CATEGORIES } from "@/lib/site-ui";
import { formatRuDateTime, timeAgo, formatRuDate } from "@/lib/format";
import { useAuth } from "@/lib/auth-context";
import { AuthModal } from "@/components/auth-modal";
import { ImageUploader } from "@/components/image-uploader";

type Topic = {
  id: string;
  title: string;
  body: string;
  author: string;
  category: string;
  pinned: boolean;
  views: number;
  createdAt: string;
  updatedAt: string;
  postsCount: number;
  lastPostAt: string;
};

function ForumListInner() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const initialCategory = searchParams.get("category") || "Все";
  const initialQuery = searchParams.get("q") || "";

  const { user, loading: authLoading } = useAuth();

  const [topics, setTopics] = useState<Topic[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState(initialCategory);
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [showForm, setShowForm] = useState(false);

  const [form, setForm] = useState({
    title: "",
    body: "",
    category: "Общее",
    images: [] as string[],
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [authOpen, setAuthOpen] = useState(false);
  const [authReason, setAuthReason] = useState("");

  const loadTopics = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (activeCategory && activeCategory !== "Все") {
        params.set("category", activeCategory);
      }
      if (searchQuery.trim()) {
        params.set("q", searchQuery.trim());
      }
      const url = `/api/forum/topics${params.toString() ? "?" + params.toString() : ""}`;
      const res = await fetch(url, { cache: "no-store" });
      const data = await res.json();
      if (data.ok) setTopics(data.items);
    } catch {
      /* ignore */
    } finally {
      setLoading(false);
    }
  }, [activeCategory, searchQuery]);

  useEffect(() => {
    void loadTopics();
  }, [loadTopics]);

  // Дебаунс поиска — обновляем URL и список
  useEffect(() => {
    const t = setTimeout(() => {
      const params = new URLSearchParams();
      if (activeCategory !== "Все") params.set("category", activeCategory);
      if (searchQuery.trim()) params.set("q", searchQuery.trim());
      const qs = params.toString();
      router.replace(qs ? `/forum?${qs}` : "/forum");
      void loadTopics();
    }, 300);
    return () => clearTimeout(t);
     
  }, [searchQuery]);

  function requireAuth(reason: string): boolean {
    if (!user) {
      setAuthReason(reason);
      setAuthOpen(true);
      return false;
    }
    return true;
  }

  function startCreateTopic() {
    if (!requireAuth("Чтобы создавать темы на форуме, нужно войти или зарегистрироваться.")) {
      return;
    }
    setShowForm((v) => !v);
  }

  async function submitTopic(e: React.FormEvent) {
    e.preventDefault();
    if (!form.title.trim() || !form.body.trim() || !form.category) {
      setError("Заполните заголовок, текст и категорию");
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      const res = await fetch("/api/forum/topics", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: form.title.trim(),
          body: form.body.trim(),
          category: form.category,
          images: form.images,
        }),
      });
      const data = await res.json();
      if (data.ok) {
        setShowForm(false);
        setForm({ title: "", body: "", category: "Общее", images: [] });
        await loadTopics();
      } else {
        setError(data.error || "Не удалось создать тему");
        if (res.status === 401) {
          setAuthReason("Время сессии истекло, войдите снова");
          setAuthOpen(true);
        }
      }
    } catch {
      setError("Сеть недоступна");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AppShell>
      <AuthModal open={authOpen} onOpenChange={setAuthOpen} reason={authReason} />
      <div className="mx-auto max-w-4xl px-4 sm:px-6 py-12">
        <Breadcrumbs items={[{ label: "Главная", href: "/" }, { label: "Форум" }]} />
        <SectionHeading
          eyebrow="Форум дачников"
          icon={MessageSquare}
          title="Спросите соседа — он подскажет"
          subtitle="Здесь живут советы соседей, объявления правления, вопросы и помощь. Создайте новую тему или присоединитесь к обсуждению."
        />

        {/* Поиск + новая тема */}
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search
              size={20}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-pine/50"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Поиск по темам…"
              className="w-full h-12 pl-11 pr-10 rounded-2xl bg-paper border-2 border-soft font-sans text-base text-ink outline-none focus:border-sun"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-pine/50 hover:text-pine"
                aria-label="Очистить поиск"
              >
                <X size={20} />
              </button>
            )}
          </div>
          <button
            onClick={startCreateTopic}
            className="inline-flex items-center gap-2 bg-sun text-pine px-5 py-3 rounded-2xl font-sans text-lg font-bold hover:bg-sun-soft transition-colors whitespace-nowrap"
          >
            {showForm ? <X size={22} /> : <Plus size={22} />}
            {showForm ? "Отменить" : "Новая тема"}
          </button>
        </div>

        {/* Фильтр по категориям */}
        <div className="mt-4 flex flex-wrap gap-2">
          {FORUM_CATEGORIES.map((c) => (
            <button
              key={c}
              onClick={() => setActiveCategory(c)}
              aria-pressed={activeCategory === c}
              className={`rounded-full px-3 py-1.5 font-sans text-sm font-bold transition-colors ${
                activeCategory === c
                  ? "bg-pine text-cream"
                  : "bg-paper text-pine hover:bg-sun-soft border border-soft"
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        {/* Подсказка о регистрации */}
        {!authLoading && !user && (
          <div className="mt-6 flex items-center gap-3 rounded-2xl bg-sun-soft/70 border border-sun p-4">
            <Lock size={22} className="text-pine shrink-0" />
            <div className="flex-1">
              <p className="font-sans text-base font-semibold text-pine">
                Чтобы писать на форуме — нужно зарегистрироваться.
              </p>
              <p className="font-sans text-sm text-pine/80">
                Это защищает нас от спама и ботов. Чтение тем открыто всем.
              </p>
            </div>
            <button
              onClick={() => {
                setAuthReason("Зарегистрируйтесь, чтобы создавать темы и оставлять ответы.");
                setAuthOpen(true);
              }}
              className="rounded-xl bg-pine text-cream px-4 py-2 font-sans font-bold hover:bg-pine-soft transition-colors whitespace-nowrap"
            >
              Войти
            </button>
          </div>
        )}

        {/* Форма новой темы */}
        {showForm && user && (
          <form
            onSubmit={submitTopic}
            className="mt-6 bg-paper rounded-3xl p-5 sm:p-6 shadow-soft border border-soft"
          >
            <h3 className="font-serif text-xl font-bold text-pine mb-3">
              Создать новую тему
            </h3>
            <div className="space-y-3">
              <div className="font-sans text-sm text-ink/70">
                От имени: <span className="font-bold text-pine">{user.name}</span> (@{user.username})
              </div>
              <input
                type="text"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="Заголовок темы *"
                className="w-full h-12 px-4 rounded-xl bg-cream border border-soft font-sans text-base text-ink outline-none focus:border-sun"
                required
                maxLength={300}
              />
              <div>
                <label className="block font-sans text-sm font-semibold text-pine mb-1">
                  Категория * (обязательно)
                </label>
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="w-full h-12 px-4 rounded-xl bg-cream border border-soft font-sans text-base text-ink outline-none focus:border-sun"
                  required
                >
                  {FORUM_CATEGORIES.filter((c) => c !== "Все").map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <textarea
                value={form.body}
                onChange={(e) => setForm({ ...form, body: e.target.value })}
                placeholder="Текст темы — подробно опишите вопрос *"
                rows={5}
                className="w-full p-4 rounded-xl bg-cream border border-soft font-sans text-base text-ink outline-none focus:border-sun resize-none"
                required
                maxLength={5000}
              />
              <ImageUploader
                images={form.images}
                onChange={(images) => setForm({ ...form, images })}
                max={3}
                label="Прикрепить фото к теме"
              />
            </div>
            {error && (
              <p className="font-sans text-sm text-destructive bg-destructive/10 rounded-xl p-3 mt-3">
                {error}
              </p>
            )}
            <button
              type="submit"
              disabled={submitting}
              className="mt-4 inline-flex items-center gap-2 bg-pine text-cream px-6 py-3 rounded-2xl font-sans text-lg font-bold hover:bg-pine-soft transition-colors disabled:opacity-50"
            >
              <Send size={20} />
              {submitting ? "Создаём…" : "Опубликовать тему"}
            </button>
          </form>
        )}

        {/* Список тем */}
        <div className="mt-8 space-y-3">
          {loading ? (
            [1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="bg-paper rounded-2xl p-5 shadow-soft border border-soft animate-pulse"
              >
                <div className="h-7 w-2/3 rounded bg-sage-light" />
                <div className="mt-3 h-4 w-1/2 rounded bg-sage-light/60" />
              </div>
            ))
          ) : topics.length === 0 ? (
            <div className="bg-sage-light/40 rounded-3xl p-8 text-center">
              <MessageSquare size={40} className="mx-auto text-sage mb-3" />
              <p className="font-sans text-lg text-pine/80">
                {searchQuery
                  ? "По вашему запросу ничего не найдено."
                  : "В этой категории пока нет тем."}
              </p>
              <p className="font-sans text-sm text-ink/60 mt-1">
                {searchQuery
                  ? "Попробуйте изменить запрос или сбросить фильтры."
                  : "Будьте первым — создайте новую тему!"}
              </p>
            </div>
          ) : (
            topics.map((t) => (
              <Link
                key={t.id}
                href={`/forum/${t.id}`}
                className="block bg-paper rounded-2xl p-5 shadow-soft hover-lift border border-soft group"
              >
                <div className="flex items-start gap-4">
                  {t.pinned && (
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sun-soft shrink-0">
                      <Pin size={18} className="text-pine" />
                    </span>
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2 flex-wrap">
                      <h3 className="font-serif text-xl sm:text-2xl font-bold text-pine group-hover:text-sun transition-colors leading-snug">
                        {t.title}
                      </h3>
                      <span className="rounded-full bg-sage-light text-pine px-3 py-1 font-sans text-xs font-bold whitespace-nowrap">
                        {t.category}
                      </span>
                    </div>
                    <p className="mt-2 font-sans text-base text-ink/80 line-clamp-2">
                      {t.body}
                    </p>
                    <div className="mt-3 flex flex-wrap items-center gap-4 font-sans text-sm text-ink/60">
                      <span className="font-semibold text-pine">{t.author}</span>
                      <span className="flex items-center gap-1 whitespace-nowrap" title={formatRuDateTime(t.createdAt)}>
                        <Clock size={14} />
                        Создана: {timeAgo(t.createdAt)}
                      </span>
                      <span className="flex items-center gap-1 whitespace-nowrap" title={formatRuDateTime(t.lastPostAt)}>
                        <Reply size={14} />
                        {t.postsCount > 0
                          ? `Последний ответ: ${timeAgo(t.lastPostAt)}`
                          : "Ответов ещё нет"}
                      </span>
                      <span className="flex items-center gap-1 whitespace-nowrap">
                        <Reply size={14} />
                        {t.postsCount} {plural(t.postsCount, "ответ", "ответа", "ответов")}
                      </span>
                      <span className="flex items-center gap-1 whitespace-nowrap">
                        <Eye size={14} />
                        {t.views}
                      </span>
                    </div>
                  </div>
                </div>
              </Link>
            ))
          )}
        </div>

        {/* Подсказка по датам */}
        {!loading && topics.length > 0 && (
          <p className="mt-6 font-sans text-xs text-ink/50 text-center">
            Наведите курсор на время, чтобы увидеть точную дату и время.
          </p>
        )}
      </div>
    </AppShell>
  );
}

export default function ForumPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-4xl px-4 py-12">Загрузка…</div>}>
      <ForumListInner />
    </Suspense>
  );
}

function plural(n: number, one: string, few: string, many: string): string {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return one;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) return few;
  return many;
}
