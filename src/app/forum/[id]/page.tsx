"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  MessageSquare,
  AlertTriangle,
  ArrowLeft,
  Send,
  User,
  Eye,
  Clock,
  Pin,
  Lock,
  Trash2,
  Heart,
  Reply,
} from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { Breadcrumbs } from "@/lib/site-ui";
import { formatRuDateTime, timeAgo } from "@/lib/format";
import { useAuth } from "@/lib/auth-context";
import { AuthModal } from "@/components/auth-modal";
import { ImageUploader } from "@/components/image-uploader";

type Post = {
  id: string;
  author: string;
  userId: string;
  body: string;
  images: string[];
  parentPostId: string | null;
  createdAt: string;
  likeCount: number;
  likedBy: string[];
};

type Topic = {
  id: string;
  title: string;
  body: string;
  author: string;
  userId: string;
  category: string;
  pinned: boolean;
  views: number;
  createdAt: string;
  updatedAt: string;
  images: string[];
  likeCount: number;
  likedBy: string[];
  posts: Post[];
};

export default function ForumTopicPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const { user, loading: authLoading } = useAuth();

  const [topic, setTopic] = useState<Topic | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  const [body, setBody] = useState("");
  const [images, setImages] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [replyTo, setReplyTo] = useState<string | null>(null);
  const [replyBody, setReplyBody] = useState("");
  const [replyImages, setReplyImages] = useState<string[]>([]);
  const [replySubmitting, setReplySubmitting] = useState(false);

  const [authOpen, setAuthOpen] = useState(false);
  const [authReason, setAuthReason] = useState("");

  const [likeBusy, setLikeBusy] = useState<string | null>(null);

  const loadTopic = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/forum/topics/${id}`, { cache: "no-store" });
      const data = await res.json();
      if (data.ok) {
        setTopic(data.item);
      } else {
        setNotFound(true);
      }
    } catch {
      setNotFound(true);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void loadTopic();
  }, [loadTopic]);

  async function submitPost(e: React.FormEvent) {
    e.preventDefault();
    if (!user) {
      setAuthReason("Чтобы оставить ответ, нужно войти или зарегистрироваться.");
      setAuthOpen(true);
      return;
    }
    if (!body.trim()) return;
    setSubmitting(true);
    setError("");
    try {
      const res = await fetch(`/api/forum/topics/${id}/posts`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ body: body.trim(), images }),
      });
      const data = await res.json();
      if (data.ok) {
        setBody("");
        setImages([]);
        await loadTopic();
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

  async function submitReply(parentPostId: string) {
    if (!user) {
      setAuthReason("Чтобы ответить, нужно войти или зарегистрироваться.");
      setAuthOpen(true);
      return;
    }
    if (!replyBody.trim()) return;
    setReplySubmitting(true);
    try {
      const res = await fetch(`/api/forum/topics/${id}/posts`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          body: replyBody.trim(),
          images: replyImages,
          parentPostId,
        }),
      });
      const data = await res.json();
      if (data.ok) {
        setReplyTo(null);
        setReplyBody("");
        setReplyImages([]);
        await loadTopic();
      }
    } catch {
      /* ignore */
    } finally {
      setReplySubmitting(false);
    }
  }

  async function toggleTopicLike() {
    if (!user || !topic) return;
    if (!user) {
      setAuthReason("Чтобы ставить лайки, нужно войти.");
      setAuthOpen(true);
      return;
    }
    setLikeBusy("topic");
    const liked = topic.likedBy.includes(user.id);
    try {
      const res = await fetch(`/api/forum/topics/${id}/like`, {
        method: liked ? "DELETE" : "POST",
      });
      const data = await res.json();
      if (data.ok) {
        setTopic({
          ...topic,
          likedBy: liked
            ? topic.likedBy.filter((u) => u !== user.id)
            : [...topic.likedBy, user.id],
          likeCount: data.count,
        });
      }
    } catch {
      /* ignore */
    } finally {
      setLikeBusy(null);
    }
  }

  async function togglePostLike(postId: string) {
    if (!user || !topic) return;
    setLikeBusy(postId);
    const post = topic.posts.find((p) => p.id === postId);
    if (!post) return;
    const liked = post.likedBy.includes(user.id);
    try {
      const res = await fetch(`/api/forum/posts/${postId}/like`, {
        method: liked ? "DELETE" : "POST",
      });
      const data = await res.json();
      if (data.ok) {
        setTopic({
          ...topic,
          posts: topic.posts.map((p) =>
            p.id === postId
              ? {
                  ...p,
                  likedBy: liked
                    ? p.likedBy.filter((u) => u !== user.id)
                    : [...p.likedBy, user.id],
                  likeCount: data.count,
                }
              : p
          ),
        });
      }
    } catch {
      /* ignore */
    } finally {
      setLikeBusy(null);
    }
  }

  async function deletePost(postId: string) {
    if (!confirm("Удалить этот ответ?")) return;
    try {
      const res = await fetch(`/api/forum/topics/${id}/posts?postId=${postId}`, {
        method: "DELETE",
      });
      if (res.ok) await loadTopic();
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

  if (notFound || !topic) {
    return (
      <AppShell>
        <div className="mx-auto max-w-3xl px-4 sm:px-6 py-16 text-center">
          <AlertTriangle size={64} className="mx-auto text-sun mb-4" />
          <h1 className="font-serif text-3xl font-bold text-pine mb-2">
            Тема не найдена
          </h1>
          <p className="font-sans text-lg text-ink/70 mb-6">
            Возможно, она была удалена или ссылка устарела.
          </p>
          <Link
            href="/forum"
            className="inline-flex items-center gap-2 bg-sun text-pine px-6 py-3 rounded-2xl font-bold hover:bg-sun-soft transition-colors"
          >
            <ArrowLeft size={20} />
            Все темы форума
          </Link>
        </div>
      </AppShell>
    );
  }

  // Строим дерево постов: parent → children
  const rootPosts = topic.posts.filter((p) => !p.parentPostId);
  const childrenOf = (parentId: string) =>
    topic.posts.filter((p) => p.parentPostId === parentId);

  function renderPost(p: Post, depth: number = 0) {
    const children = childrenOf(p.id);
    const liked = user ? p.likedBy.includes(user.id) : false;
    return (
      <div
        key={p.id}
        className={depth === 0 ? "" : "ml-4 sm:ml-8 border-l-2 border-sage-light pl-3 sm:pl-4"}
        style={{ maxWidth: depth === 0 ? "100%" : "calc(100% - 1rem)" }}
      >
        <div className="bg-paper rounded-2xl p-4 sm:p-5 shadow-soft border border-soft mb-2">
          <div className="flex items-center gap-2 mb-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-sage-light">
              <User size={18} className="text-pine" />
            </span>
            <span className="font-sans font-bold text-pine">{p.author}</span>
            <span
              className="font-sans text-xs text-ink/50 ml-auto whitespace-nowrap"
              title={formatRuDateTime(p.createdAt)}
            >
              {timeAgo(p.createdAt)}
            </span>
          </div>
          <p className="font-sans text-base text-ink/90 leading-relaxed whitespace-pre-line pl-11">
            {p.body}
          </p>
          {p.images.length > 0 && (
            <div className="pl-11 mt-3 flex gap-3 flex-wrap">
              {p.images.map((img, j) => (
                <a key={j} href={img} target="_blank" rel="noopener noreferrer">
                  <img
                    src={img}
                    alt={`Фото ${j + 1}`}
                    className="h-24 w-24 object-cover rounded-xl border-2 border-soft hover:scale-105 transition-transform"
                  />
                </a>
              ))}
            </div>
          )}

          {/* Actions: лайк + ответить + удалить */}
          <div className="pl-11 mt-3 flex items-center gap-2 flex-wrap">
            <button
              onClick={() => togglePostLike(p.id)}
              disabled={likeBusy === p.id || !user}
              className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 font-sans text-sm font-bold transition-colors ${
                liked
                  ? "bg-destructive/10 text-destructive"
                  : "bg-sage-light text-pine hover:bg-sun-soft"
              } disabled:opacity-50`}
              title={user ? "Лайк" : "Войдите, чтобы лайкать"}
            >
              <Heart size={16} fill={liked ? "currentColor" : "none"} />
              {p.likeCount > 0 && <span>{p.likeCount}</span>}
            </button>

            {depth < 2 && user && (
              <button
                onClick={() => {
                  setReplyTo(replyTo === p.id ? null : p.id);
                  setReplyBody("");
                  setReplyImages([]);
                }}
                className="flex items-center gap-1.5 rounded-xl px-3 py-1.5 font-sans text-sm font-bold text-pine bg-cream hover:bg-sun-soft transition-colors"
              >
                <Reply size={16} />
                Ответить
              </button>
            )}

            {user && (user.role === "ADMIN" || user.id === p.userId) && (
              <button
                onClick={() => deletePost(p.id)}
                className="flex items-center gap-1 text-destructive hover:bg-destructive/10 px-2 py-1.5 rounded-lg text-xs font-bold"
              >
                <Trash2 size={14} />
                Удалить
              </button>
            )}
          </div>

          {/* Inline reply form */}
          {replyTo === p.id && user && (
            <div className="pl-11 mt-3 bg-cream rounded-xl p-3 border border-soft">
              <p className="font-sans text-sm text-ink/60 mb-2">
                Ответ для <strong className="text-pine">{p.author}</strong>:
              </p>
              <textarea
                value={replyBody}
                onChange={(e) => setReplyBody(e.target.value)}
                placeholder="Ваш ответ…"
                rows={3}
                className="w-full p-3 rounded-xl bg-paper border border-soft font-sans text-base text-ink outline-none focus:border-sun resize-none mb-2"
              />
              <ImageUploader
                images={replyImages}
                onChange={setReplyImages}
                max={2}
                label="Фото"
              />
              <div className="flex gap-2 mt-2">
                <button
                  onClick={() => submitReply(p.id)}
                  disabled={replySubmitting || !replyBody.trim()}
                  className="inline-flex items-center gap-2 bg-pine text-cream px-4 py-2 rounded-xl font-sans font-bold hover:bg-pine-soft transition-colors disabled:opacity-50"
                >
                  <Send size={16} />
                  {replySubmitting ? "Отправляем…" : "Ответить"}
                </button>
                <button
                  onClick={() => {
                    setReplyTo(null);
                    setReplyBody("");
                    setReplyImages([]);
                  }}
                  className="px-4 py-2 rounded-xl font-sans font-bold text-pine hover:bg-sage-light transition-colors"
                >
                  Отмена
                </button>
              </div>
            </div>
          )}
        </div>

        {children.length > 0 && (
          <div className="mt-1">
            {children.map((c) => renderPost(c, depth + 1))}
          </div>
        )}
      </div>
    );
  }

  const topicLiked = user ? topic.likedBy.includes(user.id) : false;

  return (
    <AppShell>
      <AuthModal open={authOpen} onOpenChange={setAuthOpen} reason={authReason} />
      <div className="mx-auto max-w-3xl px-4 sm:px-6 py-12">
        <Breadcrumbs
          items={[
            { label: "Главная", href: "/" },
            { label: "Форум", href: "/forum" },
            { label: topic.title.length > 50 ? topic.title.slice(0, 50) + "…" : topic.title },
          ]}
        />

        <Link
          href="/forum"
          className="inline-flex items-center gap-2 font-sans text-base font-semibold text-pine hover:text-sun transition-colors mb-6"
        >
          <ArrowLeft size={20} />
          Все темы форума
        </Link>

        {/* Заголовок темы */}
        <article className="bg-paper rounded-3xl p-6 sm:p-8 shadow-soft border border-soft">
          <div className="flex items-center gap-2 flex-wrap mb-3">
            {topic.pinned && (
              <span className="flex items-center gap-1 bg-sun-soft text-pine rounded-full px-3 py-1 font-sans text-xs font-bold">
                <Pin size={14} />
                Закреплено
              </span>
            )}
            <span className="rounded-full bg-sage-light text-pine px-3 py-1 font-sans text-xs font-bold">
              {topic.category}
            </span>
            <span className="ml-auto flex items-center gap-1 font-sans text-sm text-ink/60 whitespace-nowrap">
              <Eye size={14} />
              {topic.views} просм.
            </span>
          </div>

          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-pine leading-tight">
            {topic.title}
          </h1>

          <div className="mt-4 flex items-center gap-2 font-sans text-sm text-ink/70 flex-wrap">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-sage-light">
              <User size={18} className="text-pine" />
            </span>
            <span className="font-bold text-pine">{topic.author}</span>
            <span className="flex items-center gap-1 whitespace-nowrap" title={formatRuDateTime(topic.createdAt)}>
              <Clock size={14} />
              {timeAgo(topic.createdAt)}
            </span>
            <button
              onClick={toggleTopicLike}
              disabled={likeBusy === "topic" || !user}
              className={`ml-auto flex items-center gap-1.5 rounded-xl px-3 py-1.5 font-sans font-bold transition-colors ${
                topicLiked
                  ? "bg-destructive/10 text-destructive"
                  : "bg-sage-light text-pine hover:bg-sun-soft"
              } disabled:opacity-50`}
              title={user ? "Лайк" : "Войдите, чтобы лайкать"}
            >
              <Heart size={18} fill={topicLiked ? "currentColor" : "none"} />
              {topic.likeCount > 0 && <span>{topic.likeCount}</span>}
            </button>
            {user && (user.role === "ADMIN" || user.id === topic.userId) && (
              <button
                onClick={async () => {
                  if (!confirm("Удалить всю тему вместе с ответами?")) return;
                  const res = await fetch(`/api/forum/topics/${id}`, { method: "DELETE" });
                  if (res.ok) window.location.href = "/forum";
                }}
                className="flex items-center gap-1 text-destructive hover:bg-destructive/10 px-2 py-1 rounded-lg text-xs font-bold"
              >
                <Trash2 size={14} />
                Удалить тему
              </button>
            )}
          </div>

          <div className="mt-4 font-sans text-lg text-ink/90 leading-relaxed whitespace-pre-line pl-11">
            {topic.body}
          </div>

          {topic.images.length > 0 && (
            <div className="mt-4 pl-11 flex gap-3 flex-wrap">
              {topic.images.map((img, i) => (
                <a key={i} href={img} target="_blank" rel="noopener noreferrer">
                  <img
                    src={img}
                    alt={`Фото ${i + 1}`}
                    className="h-32 w-32 object-cover rounded-xl border-2 border-soft hover:scale-105 transition-transform"
                  />
                </a>
              ))}
            </div>
          )}
        </article>

        {/* Ответы (древовидно) */}
        <section className="mt-8">
          <div className="flex items-center gap-3 mb-4">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-sun-soft">
              <MessageSquare size={20} className="text-pine" />
            </span>
            <h2 className="font-serif text-xl font-bold text-pine">
              Ответы ({topic.posts.length})
            </h2>
          </div>

          {rootPosts.length === 0 ? (
            <div className="bg-sage-light/40 rounded-3xl p-6 text-center">
              <p className="font-sans text-base text-pine/80">
                Пока нет ответов. Будьте первым!
              </p>
            </div>
          ) : (
            <div>{rootPosts.map((p) => renderPost(p, 0))}</div>
          )}
        </section>

        {/* Форма нового ответа (верхний уровень) */}
        <div className="mt-6">
          {!authLoading && !user ? (
            <div className="bg-sun-soft/70 border border-sun rounded-3xl p-6 text-center">
              <Lock size={32} className="mx-auto text-pine mb-2" />
              <p className="font-sans text-lg font-semibold text-pine mb-3">
                Чтобы оставить ответ — войдите или зарегистрируйтесь
              </p>
              <button
                onClick={() => {
                  setAuthReason("Чтобы оставлять ответы на форуме, нужно войти или зарегистрироваться.");
                  setAuthOpen(true);
                }}
                className="inline-flex items-center gap-2 bg-pine text-cream px-6 py-3 rounded-2xl font-sans text-lg font-bold hover:bg-pine-soft transition-colors"
              >
                Войти / Зарегистрироваться
              </button>
            </div>
          ) : (
            <form
              onSubmit={submitPost}
              className="bg-paper rounded-3xl p-5 sm:p-6 shadow-soft border border-soft"
            >
              <h3 className="font-serif text-xl font-bold text-pine mb-1">
                Ваш ответ
              </h3>
              <p className="font-sans text-sm text-ink/60 mb-3">
                От имени: <span className="font-bold text-pine">{user?.name}</span>
              </p>
              <textarea
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="Напишите свой ответ…"
                rows={4}
                required
                className="w-full p-4 rounded-xl bg-cream border border-soft font-sans text-base text-ink outline-none focus:border-sun resize-none"
              />
              <div className="mt-3">
                <ImageUploader
                  images={images}
                  onChange={setImages}
                  max={3}
                  label="Прикрепить фото к ответу"
                />
              </div>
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
                {submitting ? "Отправляем…" : "Отправить ответ"}
              </button>
            </form>
          )}
        </div>
      </div>
    </AppShell>
  );
}
