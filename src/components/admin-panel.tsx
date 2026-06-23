"use client";

import { useEffect, useState, useCallback } from "react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Lock,
  Plus,
  Pencil,
  Trash2,
  LogOut,
  Newspaper,
  X,
  MessageSquare,
  Users,
  Pin,
  Shield,
  AlertTriangle,
} from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { AuthModal } from "@/components/auth-modal";
import { FORUM_CATEGORIES } from "@/lib/site-ui";
import { formatRuDateTime, timeAgo } from "@/lib/format";

type NewsItem = {
  id: string;
  tag: string;
  title: string;
  body: string;
  date: string;
  icon: string;
  source: string;
};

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

type ForumUser = {
  id: string;
  username: string;
  name: string;
  role: string;
  createdAt: string;
};

const TAGS = [
  { value: "Водопровод", label: "Водопровод" },
  { value: "Субботник", label: "Субботник" },
  { value: "Дороги", label: "Дороги" },
  { value: "Важно", label: "Важно" },
  { value: "Общее", label: "Общее" },
  { value: "Праздник", label: "Праздник" },
];

const ICONS = [
  { value: "Bell", label: "Колокол" },
  { value: "Droplets", label: "Капли воды" },
  { value: "Sparkles", label: "Искры (субботник)" },
  { value: "Truck", label: "Грузовик" },
  { value: "CalendarDays", label: "Календарь" },
  { value: "Wrench", label: "Ключ (ремонт)" },
];

type Tab = "news" | "forum" | "users";

export function AdminPanel({
  open,
  onOpenChange,
  onNewsChanged,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  onNewsChanged: () => void;
}) {
  const { user, loading: authLoading } = useAuth();
  const [authOpen, setAuthOpen] = useState(false);
  const [authReason, setAuthReason] = useState("");

  const [tab, setTab] = useState<Tab>("news");

  // News state
  const [news, setNews] = useState<NewsItem[]>([]);
  const [loadingNews, setLoadingNews] = useState(false);
  const [editing, setEditing] = useState<NewsItem | null>(null);
  const [showNewsForm, setShowNewsForm] = useState(false);
  const [form, setForm] = useState({
    tag: "Общее",
    title: "",
    body: "",
    date: "",
    icon: "Bell",
  });
  const [saving, setSaving] = useState(false);

  // Forum state
  const [topics, setTopics] = useState<Topic[]>([]);
  const [loadingTopics, setLoadingTopics] = useState(false);

  // Users state
  const [users, setUsers] = useState<ForumUser[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(false);

  const isAdmin = user?.role === "ADMIN";

  /* Effect: когда админка открывается и пользователь — админ, грузим данные активной вкладки */
  useEffect(() => {
    if (!open || !isAdmin) return;
    if (tab === "news") void loadNews();
    if (tab === "forum") void loadTopics();
    if (tab === "users") void loadUsers();
     
  }, [open, tab, isAdmin]);

  const loadNews = useCallback(async () => {
    setLoadingNews(true);
    try {
      const res = await fetch("/api/news");
      const data = await res.json();
      if (data.ok) setNews(data.items);
    } catch {
      /* ignore */
    } finally {
      setLoadingNews(false);
    }
  }, []);

  const loadTopics = useCallback(async () => {
    setLoadingTopics(true);
    try {
      const res = await fetch("/api/forum/topics");
      const data = await res.json();
      if (data.ok) setTopics(data.items);
    } catch {
      /* ignore */
    } finally {
      setLoadingTopics(false);
    }
  }, []);

  const loadUsers = useCallback(async () => {
    setLoadingUsers(true);
    try {
      const res = await fetch("/api/admin/users");
      const data = await res.json();
      if (data.ok) setUsers(data.items);
    } catch {
      /* ignore */
    } finally {
      setLoadingUsers(false);
    }
  }, []);

  async function saveNews(e: React.FormEvent) {
    e.preventDefault();
    if (!form.title.trim() || !form.body.trim()) return;
    setSaving(true);
    try {
      const url = editing ? `/api/news/${editing.id}` : "/api/news";
      const method = editing ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          "x-admin-token": "polyushko-local-admin",
        },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (data.ok) {
        setShowNewsForm(false);
        setEditing(null);
        await loadNews();
        onNewsChanged();
      }
    } catch {
      /* ignore */
    } finally {
      setSaving(false);
    }
  }

  async function deleteNews(id: string) {
    if (!confirm("Удалить эту новость без возможности восстановления?")) return;
    try {
      const res = await fetch(`/api/news/${id}`, {
        method: "DELETE",
        headers: { "x-admin-token": "polyushko-local-admin" },
      });
      const data = await res.json();
      if (data.ok) {
        await loadNews();
        onNewsChanged();
      }
    } catch {
      /* ignore */
    }
  }

  function startCreateNews() {
    setEditing(null);
    setForm({
      tag: "Общее",
      title: "",
      body: "",
      date: new Date().toLocaleDateString("ru-RU", {
        day: "numeric",
        month: "long",
        year: "numeric",
      }),
      icon: "Bell",
    });
    setShowNewsForm(true);
  }

  function startEditNews(n: NewsItem) {
    setEditing(n);
    setForm({
      tag: n.tag,
      title: n.title,
      body: n.body,
      date: n.date,
      icon: n.icon,
    });
    setShowNewsForm(true);
  }

  async function deleteTopic(id: string) {
    if (!confirm("Удалить тему форума вместе со всеми ответами?")) return;
    try {
      const res = await fetch(`/api/forum/topics/${id}`, { method: "DELETE" });
      if (res.ok) await loadTopics();
    } catch {
      /* ignore */
    }
  }

  async function togglePinTopic(id: string, currentPinned: boolean) {
    try {
      const res = await fetch(`/api/forum/topics/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pinned: !currentPinned }),
      });
      if (res.ok) await loadTopics();
    } catch {
      /* ignore */
    }
  }

  async function changeUserRole(u: ForumUser, newRole: string) {
    if (u.role === newRole) return;
    try {
      const res = await fetch(`/api/admin/users/${u.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role: newRole }),
      });
      if (res.ok) await loadUsers();
    } catch {
      /* ignore */
    }
  }

  async function deleteUser(u: ForumUser) {
    if (!confirm(`Удалить пользователя ${u.name} (@${u.username})? Все его темы и ответы останутся, но станут "анонимными".`)) return;
    try {
      const res = await fetch(`/api/admin/users/${u.id}`, { method: "DELETE" });
      if (res.ok) await loadUsers();
    } catch {
      /* ignore */
    }
  }

  // Если админка открыта, но пользователь не админ — показываем вход
  const showLogin = !authLoading && !isAdmin;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="w-full sm:max-w-2xl overflow-y-auto bg-cream p-0"
        aria-describedby={undefined}
      >
        <SheetHeader className="p-6 border-b-2 border-soft bg-paper sticky top-0 z-10">
          <SheetTitle className="font-serif text-2xl font-bold text-pine flex items-center gap-2">
            <Shield className="text-sun" size={26} />
            Панель администратора
          </SheetTitle>
          {isAdmin && (
            <p className="font-sans text-sm text-ink/70 mt-1">
              Вошли как: <span className="font-semibold text-pine">{user?.name}</span> · @{user?.username}
            </p>
          )}
        </SheetHeader>

        <div className="p-6">
          {showLogin ? (
            <div className="space-y-4">
              <div className="flex items-center gap-3 rounded-2xl bg-sun-soft p-4">
                <Lock className="text-pine shrink-0" size={28} />
                <div>
                  <h3 className="font-serif text-lg font-bold text-pine">
                    Вход для администратора
                  </h3>
                  <p className="font-sans text-sm text-pine/80">
                    Войдите под учётной записью администратора, чтобы управлять новостями, форумом и пользователями.
                  </p>
                </div>
              </div>
              <p className="font-sans text-sm text-ink/70">
                Первый зарегистрированный пользователь автоматически становится администратором. Если вы ещё не регистрировались — создайте аккаунт сейчас.
              </p>
              <Button
                onClick={() => {
                  setAuthReason("Войдите под учётной записью администратора.");
                  setAuthOpen(true);
                }}
                className="w-full h-14 text-lg font-bold bg-sun text-pine hover:bg-sun-soft rounded-2xl"
              >
                <Lock size={20} className="mr-2" />
                Войти / Зарегистрироваться
              </Button>
              <AuthModal open={authOpen} onOpenChange={setAuthOpen} reason={authReason} />
            </div>
          ) : (
            <>
              {/* Табы */}
              <div className="flex rounded-2xl bg-sage-light p-1 mb-6 sticky top-[88px] z-10">
                <button
                  onClick={() => setTab("news")}
                  className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-sans font-bold transition-colors ${
                    tab === "news" ? "bg-sun text-pine" : "text-pine hover:bg-sun-soft"
                  }`}
                >
                  <Newspaper size={18} />
                  Новости
                </button>
                <button
                  onClick={() => setTab("forum")}
                  className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-sans font-bold transition-colors ${
                    tab === "forum" ? "bg-sun text-pine" : "text-pine hover:bg-sun-soft"
                  }`}
                >
                  <MessageSquare size={18} />
                  Форум
                </button>
                <button
                  onClick={() => setTab("users")}
                  className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-sans font-bold transition-colors ${
                    tab === "users" ? "bg-sun text-pine" : "text-pine hover:bg-sun-soft"
                  }`}
                >
                  <Users size={18} />
                  Пользователи
                </button>
              </div>

              {/* ===== НОВОСТИ ===== */}
              {tab === "news" && (
                <div>
                  {showNewsForm ? (
                    <form onSubmit={saveNews} className="space-y-4">
                      <div className="flex items-center justify-between">
                        <h3 className="font-serif text-xl font-bold text-pine">
                          {editing ? "Редактировать новость" : "Новая новость"}
                        </h3>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => {
                            setShowNewsForm(false);
                            setEditing(null);
                          }}
                          className="rounded-xl"
                          aria-label="Закрыть форму"
                        >
                          <X size={22} />
                        </Button>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-2">
                          <Label className="font-sans font-semibold text-pine">Категория</Label>
                          <Select
                            value={form.tag}
                            onValueChange={(v) => setForm({ ...form, tag: v })}
                          >
                            <SelectTrigger className="h-12 text-lg rounded-xl">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {TAGS.map((t) => (
                                <SelectItem key={t.value} value={t.value}>
                                  {t.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2">
                          <Label className="font-sans font-semibold text-pine">Иконка</Label>
                          <Select
                            value={form.icon}
                            onValueChange={(v) => setForm({ ...form, icon: v })}
                          >
                            <SelectTrigger className="h-12 text-lg rounded-xl">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {ICONS.map((t) => (
                                <SelectItem key={t.value} value={t.value}>
                                  {t.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="news-title" className="font-sans font-semibold text-pine">
                          Заголовок *
                        </Label>
                        <Input
                          id="news-title"
                          value={form.title}
                          onChange={(e) => setForm({ ...form, title: e.target.value })}
                          placeholder="Плановое обслуживание водопровода"
                          className="h-12 text-lg rounded-xl"
                          required
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="news-date" className="font-sans font-semibold text-pine">
                          Дата (как показать на сайте)
                        </Label>
                        <Input
                          id="news-date"
                          value={form.date}
                          onChange={(e) => setForm({ ...form, date: e.target.value })}
                          placeholder="20 июня 2026"
                          className="h-12 text-lg rounded-xl"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="news-body" className="font-sans font-semibold text-pine">
                          Текст новости *
                        </Label>
                        <Textarea
                          id="news-body"
                          rows={6}
                          value={form.body}
                          onChange={(e) => setForm({ ...form, body: e.target.value })}
                          placeholder="Подробности простым языком…"
                          className="text-lg rounded-xl"
                          required
                        />
                      </div>

                      <Button
                        type="submit"
                        disabled={saving}
                        className="w-full h-14 text-lg font-bold bg-pine text-cream hover:bg-pine-soft rounded-2xl"
                      >
                        {saving ? "Сохраняем…" : editing ? "Сохранить изменения" : "Опубликовать новость"}
                      </Button>
                    </form>
                  ) : (
                    <div className="space-y-4">
                      <Button
                        onClick={startCreateNews}
                        className="w-full h-14 text-lg font-bold bg-sun text-pine hover:bg-sun-soft rounded-2xl"
                      >
                        <Plus size={22} className="mr-2" />
                        Добавить новость
                      </Button>

                      <div className="space-y-3">
                        <h3 className="font-serif text-lg font-bold text-pine">
                          Опубликованные новости ({news.length})
                        </h3>

                        {loadingNews ? (
                          <p className="font-sans text-base text-ink/60 py-8 text-center">
                            Загружаем…
                          </p>
                        ) : news.length === 0 ? (
                          <div className="rounded-2xl bg-sage-light p-6 text-center">
                            <p className="font-sans text-base text-pine/80">
                              Пока нет ни одной новости.
                            </p>
                          </div>
                        ) : (
                          news.map((n) => (
                            <div
                              key={n.id}
                              className="rounded-2xl bg-paper border border-soft p-4 shadow-soft"
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                                    <span className="rounded-full bg-sun-soft px-2 py-0.5 font-sans text-xs font-semibold text-pine">
                                      {n.tag}
                                    </span>
                                    <span className="font-sans text-xs text-ink/60">
                                      {n.date}
                                    </span>
                                    {n.source === "telegram" && (
                                      <span className="rounded-full bg-pine text-cream px-2 py-0.5 font-sans text-xs font-bold">
                                        Telegram
                                      </span>
                                    )}
                                  </div>
                                  <h4 className="font-serif text-lg font-bold text-pine leading-tight">
                                    {n.title}
                                  </h4>
                                  <p className="font-sans text-sm text-ink/80 mt-1 line-clamp-2">
                                    {n.body}
                                  </p>
                                </div>
                                <div className="flex flex-col gap-1 shrink-0">
                                  <Button
                                    size="icon"
                                    variant="ghost"
                                    onClick={() => startEditNews(n)}
                                    className="rounded-lg h-10 w-10"
                                    aria-label="Редактировать"
                                  >
                                    <Pencil size={18} className="text-pine" />
                                  </Button>
                                  <Button
                                    size="icon"
                                    variant="ghost"
                                    onClick={() => deleteNews(n.id)}
                                    className="rounded-lg h-10 w-10 hover:bg-destructive/10"
                                    aria-label="Удалить"
                                  >
                                    <Trash2 size={18} className="text-destructive" />
                                  </Button>
                                </div>
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* ===== ФОРУМ ===== */}
              {tab === "forum" && (
                <div className="space-y-3">
                  <h3 className="font-serif text-lg font-bold text-pine">
                    Темы форума ({topics.length})
                  </h3>
                  {loadingTopics ? (
                    <p className="font-sans text-base text-ink/60 py-8 text-center">
                      Загружаем…
                    </p>
                  ) : topics.length === 0 ? (
                    <div className="rounded-2xl bg-sage-light p-6 text-center">
                      <p className="font-sans text-base text-pine/80">
                        На форуме пока нет тем.
                      </p>
                    </div>
                  ) : (
                    topics.map((t) => (
                      <div
                        key={t.id}
                        className="rounded-2xl bg-paper border border-soft p-4 shadow-soft"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1 flex-wrap">
                              {t.pinned && (
                                <span className="flex items-center gap-1 bg-sun-soft text-pine rounded-full px-2 py-0.5 font-sans text-xs font-bold">
                                  <Pin size={12} />
                                  Закреп
                                </span>
                              )}
                              <span className="rounded-full bg-sage-light text-pine px-2 py-0.5 font-sans text-xs font-bold">
                                {t.category}
                              </span>
                              <span className="font-sans text-xs text-ink/60">
                                {t.postsCount} ответов
                              </span>
                            </div>
                            <h4 className="font-serif text-base font-bold text-pine leading-tight">
                              {t.title}
                            </h4>
                            <p className="font-sans text-xs text-ink/60 mt-1">
                              Автор: {t.author} · создана {timeAgo(t.createdAt)}
                            </p>
                          </div>
                          <div className="flex flex-col gap-1 shrink-0">
                            <Button
                              size="icon"
                              variant="ghost"
                              onClick={() => togglePinTopic(t.id, t.pinned)}
                              className={`rounded-lg h-10 w-10 ${t.pinned ? "bg-sun-soft" : ""}`}
                              aria-label={t.pinned ? "Открепить" : "Закрепить"}
                              title={t.pinned ? "Открепить" : "Закрепить"}
                            >
                              <Pin size={18} className={t.pinned ? "text-sun" : "text-pine"} />
                            </Button>
                            <Button
                              size="icon"
                              variant="ghost"
                              onClick={() => deleteTopic(t.id)}
                              className="rounded-lg h-10 w-10 hover:bg-destructive/10"
                              aria-label="Удалить тему"
                            >
                              <Trash2 size={18} className="text-destructive" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {/* ===== ПОЛЬЗОВАТЕЛИ ===== */}
              {tab === "users" && (
                <div className="space-y-3">
                  <div className="flex items-center gap-3 rounded-2xl bg-sun-soft p-3">
                    <AlertTriangle size={20} className="text-pine shrink-0" />
                    <p className="font-sans text-sm text-pine">
                      Первый пользователь автоматически становится администратором. Здесь можно выдавать и забирать права.
                    </p>
                  </div>
                  <h3 className="font-serif text-lg font-bold text-pine">
                    Зарегистрированные ({users.length})
                  </h3>
                  {loadingUsers ? (
                    <p className="font-sans text-base text-ink/60 py-8 text-center">
                      Загружаем…
                    </p>
                  ) : users.length === 0 ? (
                    <div className="rounded-2xl bg-sage-light p-6 text-center">
                      <p className="font-sans text-base text-pine/80">
                        Пока нет зарегистрированных пользователей.
                      </p>
                    </div>
                  ) : (
                    users.map((u) => (
                      <div
                        key={u.id}
                        className="rounded-2xl bg-paper border border-soft p-4 shadow-soft"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <h4 className="font-serif text-base font-bold text-pine">
                                {u.name}
                              </h4>
                              {u.role === "ADMIN" && (
                                <span className="flex items-center gap-1 bg-sun text-pine rounded-full px-2 py-0.5 font-sans text-xs font-bold">
                                  <Shield size={12} />
                                  Админ
                                </span>
                              )}
                            </div>
                            <p className="font-sans text-xs text-ink/60 mt-0.5">
                              @{u.username} · зарегистрирован {formatRuDateTime(u.createdAt)}
                            </p>
                          </div>
                          <div className="flex flex-col gap-1 shrink-0">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => changeUserRole(u, u.role === "ADMIN" ? "USER" : "ADMIN")}
                              disabled={u.id === user?.id}
                              className="rounded-lg text-xs"
                            >
                              {u.role === "ADMIN" ? "Снять админа" : "Сделать админом"}
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => deleteUser(u)}
                              disabled={u.id === user?.id}
                              className="rounded-lg text-xs text-destructive hover:bg-destructive/10"
                            >
                              <Trash2 size={14} className="mr-1" />
                              Удалить
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
