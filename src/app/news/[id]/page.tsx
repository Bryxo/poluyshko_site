"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  Newspaper,
  AlertTriangle,
  ArrowLeft,
  MessageSquare,
  Send,
  Clock,
  User,
  Lock,
  Trash2,
} from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { Breadcrumbs, tagColorFor, iconFor, type NewsItem } from "@/lib/site-ui";
import { formatRuDateTime, timeAgo } from "@/lib/format";
import { useAuth } from "@/lib/auth-context";
import { AuthModal } from "@/components/auth-modal";
import { ImageUploader } from "@/components/image-uploader";

type Comment = {
  id: string;
  author: string;
  userId: string | null;
  body: string;
  images: string[];
  createdAt: string;
};

export default function NewsDetailPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const { user, loading: authLoading } = useAuth();

  const [news, setNews] = useState<NewsItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  const [comments, setComments] = useState<Comment[]>([]);
  const [loadingComments, setLoadingComments] = useState(true);

  const [body, setBody] = useState("");
  const [images, setImages] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [authOpen, setAuthOpen] = useState(false);
  const [authReason, setAuthReason] = useState("");

  const loadNews = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/news", { cache: "no-store" });
      const data = await res.json();
      if (data.ok) {
        const found = data.items.find((n: NewsItem) => n.id === id);
        if (found) {
          setNews(found);
        } else {
          setNotFound(true);
        }
      } else {
        setNotFound(true);
      }
    } catch {
      setNotFound(true);
    } finally {
      setLoading(false);
    }
  }, [id]);

  const loadComments = useCallback(async () => {
    setLoadingComments(true);
    try {
      const res = await fetch(`/api/news/${id}/comments`, { cache: "no-store" });
      const data = await res.json();
      if (data.ok) setComments(data.items);
    } catch {
      /* ignore */
    } finally {
      setLoadingComments(false);
    }
  }, [id]);

  useEffect(() => {
    void loadNews();
    void loadComments();
  }, [loadNews, loadComments]);

  async function submitComment(e: React.FormEvent) {
    e.preventDefault();
    if (!user) {
      setAuthReason("Чтобы оставлять комментарии, нужно войти или зарегистрироваться.");
      setAuthOpen(true);
      return;
    }
    if (!body.trim()) return;
    setSubmitting(true);
    setError("");
    try {
      const res = await fetch(`/api/news/${id}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ body: body.trim(), images }),
      });
      const data = await res.json();
      if (data.ok) {
        setBody("");
        setImages([]);
        await loadComments();
      } else {
        setError(data.error || "Не удалось отправить");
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

  async function deleteComment(commentId: string) {
    if (!confirm("Удалить этот комментарий?")) return;
    try {
      const res = await fetch(`/api/news/${id}/comments?commentId=${commentId}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (data.ok) {
        await loadComments();
      }
    } catch {
      /* ignore */
    }
  }

  if (loading) {
    return (
      <AppShell>
        <div className="mx-auto max-w-3xl px-4 sm:px-6 py-16">
          <div className="bg-paper rounded-3xl p-8 shadow-soft border border-soft animate-pulse">
            <div className="h-8 w-32 rounded bg-sage-light" />
            <div className="mt-4 h-10 w-3/4 rounded bg-sage-light" />
            <div className="mt-6 h-40 w-full rounded bg-sage-light/60" />
          </div>
        </div>
      </AppShell>
    );
  }

  if (notFound || !news) {
    return (
      <AppShell>
        <div className="mx-auto max-w-3xl px-4 sm:px-6 py-16 text-center">
          <AlertTriangle size={64} className="mx-auto text-sun mb-4" />
          <h1 className="font-serif text-3xl font-bold text-pine mb-2">
            Новость не найдена
          </h1>
          <p className="font-sans text-lg text-ink/70 mb-6">
            Возможно, она была удалена или ссылка устарела.
          </p>
          <Link
            href="/news"
            className="inline-flex items-center gap-2 bg-sun text-pine px-6 py-3 rounded-2xl font-bold hover:bg-sun-soft transition-colors"
          >
            <ArrowLeft size={20} />
            Все новости
          </Link>
        </div>
      </AppShell>
    );
  }

  const I = iconFor(news.icon);

  return (
    <AppShell>
      <AuthModal open={authOpen} onOpenChange={setAuthOpen} reason={authReason} />
      <div className="mx-auto max-w-3xl px-4 sm:px-6 py-12">
        <Breadcrumbs
          items={[
            { label: "Главная", href: "/" },
            { label: "Новости", href: "/news" },
            { label: news.title },
          ]}
        />

        <Link
          href="/news"
          className="inline-flex items-center gap-2 font-sans text-base font-semibold text-pine hover:text-sun transition-colors mb-6"
        >
          <ArrowLeft size={20} />
          Все новости
        </Link>

        {/* Карточка новости */}
        <article className="bg-paper rounded-3xl p-6 sm:p-8 shadow-soft border border-soft">
          <div className="flex items-center gap-3 mb-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sage-light">
              <I size={24} className="text-pine" />
            </div>
            <span
              className={`rounded-full px-3 py-1 font-sans text-sm font-semibold ${tagColorFor(
                news.tag
              )}`}
            >
              {news.tag}
            </span>
            <span className="ml-auto font-sans text-sm text-ink/60 whitespace-nowrap flex items-center gap-1">
              <Clock size={14} />
              {news.date}
            </span>
          </div>

          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-pine leading-tight">
            {news.title}
          </h1>

          <div className="mt-6 font-sans text-lg text-ink/90 leading-relaxed whitespace-pre-line">
            {news.body}
          </div>
        </article>

        {/* Обсуждение */}
        <section className="mt-10">
          <div className="flex items-center gap-3 mb-6">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sun-soft">
              <MessageSquare size={24} className="text-pine" />
            </span>
            <div>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-pine leading-tight">
                Обсуждение
              </h2>
              <p className="font-sans text-sm text-ink/60">
                {comments.length} {plural(comments.length, "комментарий", "комментария", "комментариев")}
              </p>
            </div>
          </div>

          {/* Форма нового комментария */}
          {!authLoading && !user ? (
            <div className="bg-sun-soft/70 border border-sun rounded-3xl p-6 text-center mb-6">
              <Lock size={32} className="mx-auto text-pine mb-2" />
              <p className="font-sans text-lg font-semibold text-pine mb-3">
                Чтобы оставлять комментарии — войдите или зарегистрируйтесь
              </p>
              <button
                onClick={() => {
                  setAuthReason("Чтобы оставлять комментарии под новостями, нужно войти или зарегистрироваться.");
                  setAuthOpen(true);
                }}
                className="inline-flex items-center gap-2 bg-pine text-cream px-6 py-3 rounded-2xl font-sans text-lg font-bold hover:bg-pine-soft transition-colors"
              >
                Войти / Зарегистрироваться
              </button>
            </div>
          ) : (
            <form
              onSubmit={submitComment}
              className="bg-paper rounded-3xl p-5 sm:p-6 shadow-soft border border-soft mb-6"
            >
              <h3 className="font-serif text-xl font-bold text-pine mb-1">
                Оставить комментарий
              </h3>
              <p className="font-sans text-sm text-ink/60 mb-3">
                От имени: <span className="font-bold text-pine">{user?.name}</span>
              </p>
              <textarea
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="Напишите свой комментарий..."
                rows={4}
                required
                className="w-full p-4 rounded-xl bg-cream border border-soft font-sans text-base text-ink outline-none focus:border-sun resize-none mb-3"
              />
              <ImageUploader
                images={images}
                onChange={setImages}
                max={2}
                label="Прикрепить фото (необязательно)"
              />
              {error && (
                <p className="font-sans text-sm text-destructive bg-destructive/10 rounded-xl p-3 mt-3">
                  {error}
                </p>
              )}
              <button
                type="submit"
                disabled={submitting || !body.trim()}
                className="mt-4 inline-flex items-center gap-2 bg-sun text-pine px-6 py-3 rounded-2xl font-sans text-lg font-bold hover:bg-sun-soft transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Send size={20} />
                {submitting ? "Отправляем…" : "Отправить"}
              </button>
            </form>
          )}

          {/* Список комментариев */}
          {loadingComments ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="bg-paper rounded-2xl p-4 shadow-soft border border-soft animate-pulse"
                >
                  <div className="h-6 w-32 rounded bg-sage-light" />
                  <div className="mt-3 h-16 w-full rounded bg-sage-light/60" />
                </div>
              ))}
            </div>
          ) : comments.length === 0 ? (
            <div className="bg-sage-light/40 rounded-3xl p-8 text-center">
              <MessageSquare size={40} className="mx-auto text-sage mb-3" />
              <p className="font-sans text-lg text-pine/80">
                Пока нет ни одного комментария.
              </p>
              <p className="font-sans text-sm text-ink/60 mt-1">
                Будьте первым — напишите что думаете!
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {comments.map((c) => (
                <div
                  key={c.id}
                  className="bg-paper rounded-2xl p-4 sm:p-5 shadow-soft border border-soft"
                >
                  <div className="flex items-center gap-2 mb-2">
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-sage-light">
                      <User size={18} className="text-pine" />
                    </span>
                    <span className="font-sans font-bold text-pine">{c.author}</span>
                    <span className="font-sans text-xs text-ink/50 ml-auto whitespace-nowrap">
                      {timeAgo(c.createdAt)} · {formatRuDateTime(c.createdAt)}
                    </span>
                  </div>
                  <p className="font-sans text-base text-ink/90 leading-relaxed whitespace-pre-line pl-11">
                    {c.body}
                  </p>
                  {c.images.length > 0 && (
                    <div className="pl-11 mt-3 flex gap-3 flex-wrap">
                      {c.images.map((img, j) => (
                        <a key={j} href={img} target="_blank" rel="noopener noreferrer">
                          { }
                          <img
                            src={img}
                            alt={`Фото ${j + 1}`}
                            className="h-24 w-24 object-cover rounded-xl border-2 border-soft hover:scale-105 transition-transform"
                          />
                        </a>
                      ))}
                    </div>
                  )}
                  {user && (user.role === "ADMIN" || (c.userId && user.id === c.userId)) && (
                    <div className="pl-11 mt-2">
                      <button
                        onClick={() => deleteComment(c.id)}
                        className="flex items-center gap-1 text-destructive hover:bg-destructive/10 px-2 py-1 rounded-lg text-xs font-bold"
                      >
                        <Trash2 size={14} />
                        Удалить комментарий
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </AppShell>
  );
}

function plural(n: number, one: string, few: string, many: string): string {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return one;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) return few;
  return many;
}
