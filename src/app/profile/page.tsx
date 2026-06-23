"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import {
  User as UserIcon,
  Mail,
  Send,
  Save,
  Check,
  X,
  MessageSquare,
  Heart,
  Loader2,
  AlertTriangle,
} from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { SectionHeading, Breadcrumbs } from "@/lib/site-ui";
import { useAuth } from "@/lib/auth-context";
import { formatRuDateTime, timeAgo } from "@/lib/format";

type Profile = {
  id: string;
  username: string;
  name: string;
  email: string | null;
  emailNotifications: boolean;
  telegramId: string | null;
  telegramNotifications: boolean;
  role: string;
};

export default function ProfilePage() {
  const { user, loading, refresh } = useAuth();

  const [profile, setProfile] = useState<Profile | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [emailNotifications, setEmailNotifications] = useState(false);
  const [telegramNotifications, setTelegramNotifications] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  const [bindCode, setBindCode] = useState<string | null>(null);
  const [bindCodeLoading, setBindCodeLoading] = useState(false);
  const [bindCodeError, setBindCodeError] = useState("");

  // Мои темы и ответы
  const [myTopics, setMyTopics] = useState<Array<{ id: string; title: string; createdAt: string; postsCount: number }>>([]);
  const [myPosts, setMyPosts] = useState<Array<{ id: string; body: string; createdAt: string; topicId: string; topicTitle: string }>>([]);

  const loadMyContent = useCallback(async () => {
    if (!user) return;
    try {
      const res = await fetch(`/api/user/my-content`, { cache: "no-store" });
      const data = await res.json();
      if (data.ok) {
        setMyTopics(data.topics || []);
        setMyPosts(data.posts || []);
      }
    } catch {
      /* ignore */
    }
  }, [user]);

  useEffect(() => {
    if (user) {
      setProfile(user);
      setName(user.name);
      setEmail(user.email || "");
      setEmailNotifications(user.emailNotifications);
      setTelegramNotifications(user.telegramNotifications);
      void loadMyContent();
    }
  }, [user, loadMyContent]);

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    setSaved(false);
    try {
      const res = await fetch("/api/user/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          emailNotifications,
          telegramNotifications,
        }),
      });
      const data = await res.json();
      if (data.ok) {
        setProfile(data.user);
        setSaved(true);
        await refresh();
        setTimeout(() => setSaved(false), 3000);
      } else {
        setError(data.error || "Не удалось сохранить");
      }
    } catch {
      setError("Сеть недоступна");
    } finally {
      setSaving(false);
    }
  }

  async function generateBindCode() {
    setBindCodeLoading(true);
    setBindCodeError("");
    try {
      const res = await fetch("/api/user/telegram/bind-code", { method: "POST" });
      const data = await res.json();
      if (data.ok) {
        setBindCode(data.code);
      } else {
        setBindCodeError(data.error || "Не удалось");
      }
    } catch {
      setBindCodeError("Сеть недоступна");
    } finally {
      setBindCodeLoading(false);
    }
  }

  async function unbindTelegram() {
    if (!confirm("Отвязать Telegram от вашего аккаунта?")) return;
    try {
      await fetch("/api/user/telegram/unbind", { method: "POST" });
      await refresh();
      setBindCode(null);
    } catch {
      /* ignore */
    }
  }

  if (loading) {
    return (
      <AppShell>
        <div className="mx-auto max-w-3xl px-4 sm:px-6 py-16 text-center">
          <Loader2 size={32} className="mx-auto animate-spin text-pine" />
          <p className="mt-2 font-sans text-base text-ink/70">Загружаем профиль…</p>
        </div>
      </AppShell>
    );
  }

  if (!user) {
    return (
      <AppShell>
        <div className="mx-auto max-w-3xl px-4 sm:px-6 py-16 text-center">
          <AlertTriangle size={64} className="mx-auto text-sun mb-4" />
          <h1 className="font-serif text-3xl font-bold text-pine mb-2">
            Нужно войти
          </h1>
          <p className="font-sans text-lg text-ink/70">
            Профиль доступен только зарегистрированным пользователям.
          </p>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="mx-auto max-w-4xl px-4 sm:px-6 py-12">
        <Breadcrumbs items={[{ label: "Главная", href: "/" }, { label: "Профиль" }]} />
        <SectionHeading
          eyebrow="Личный кабинет"
          icon={UserIcon}
          title={`Профиль: ${user.name}`}
          subtitle="Здесь можно изменить имя, настроить e-mail и Telegram для уведомлений, посмотреть свои темы и ответы на форуме."
        />

        <div className="mt-10 grid gap-6 lg:grid-cols-2">
          {/* Личные данные */}
          <form
            onSubmit={saveProfile}
            className="bg-paper rounded-3xl p-6 shadow-soft border border-soft"
          >
            <h2 className="font-serif text-2xl font-bold text-pine mb-4">
              Личные данные
            </h2>

            <div className="space-y-3">
              <div>
                <label className="block font-sans text-sm font-semibold text-pine mb-1">
                  Логин (нельзя изменить)
                </label>
                <input
                  type="text"
                  value={user.username}
                  disabled
                  className="w-full h-12 px-4 rounded-xl bg-cream border border-soft font-sans text-base text-ink/50"
                />
              </div>

              <div>
                <label htmlFor="prof-name" className="block font-sans text-sm font-semibold text-pine mb-1">
                  Отображаемое имя *
                </label>
                <input
                  id="prof-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full h-12 px-4 rounded-xl bg-cream border border-soft font-sans text-base text-ink outline-none focus:border-sun"
                  required
                  minLength={2}
                  maxLength={100}
                />
              </div>

              <div>
                <label htmlFor="prof-email" className="block font-sans text-sm font-semibold text-pine mb-1">
                  E-mail для уведомлений
                </label>
                <input
                  id="prof-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="ivanov@example.com"
                  className="w-full h-12 px-4 rounded-xl bg-cream border border-soft font-sans text-base text-ink outline-none focus:border-sun"
                />
              </div>

              <label className="flex items-center gap-3 rounded-xl bg-cream border border-soft p-3 cursor-pointer hover:bg-sun-soft transition-colors">
                <input
                  type="checkbox"
                  checked={emailNotifications}
                  onChange={(e) => setEmailNotifications(e.target.checked)}
                  className="h-5 w-5 accent-pine"
                />
                <Mail size={20} className="text-pine shrink-0" />
                <div>
                  <div className="font-sans font-bold text-pine">
                    Получать уведомления на e-mail
                  </div>
                  <div className="font-sans text-xs text-ink/60">
                    Когда кто-то отвечает в вашей теме или комментирует новость, где вы писали
                  </div>
                </div>
              </label>

              {error && (
                <p className="font-sans text-sm text-destructive bg-destructive/10 rounded-xl p-3">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 bg-sun text-pine px-5 py-3 rounded-2xl font-sans font-bold hover:bg-sun-soft transition-colors disabled:opacity-50"
              >
                {saved ? <Check size={20} /> : <Save size={20} />}
                {saving ? "Сохраняем…" : saved ? "Сохранено!" : "Сохранить"}
              </button>
            </div>
          </form>

          {/* Telegram */}
          <div className="bg-paper rounded-3xl p-6 shadow-soft border border-soft">
            <h2 className="font-serif text-2xl font-bold text-pine mb-4 flex items-center gap-2">
              <Send size={22} className="text-pine" />
              Telegram
            </h2>

            {user.telegramId ? (
              <div className="space-y-3">
                <div className="rounded-xl bg-sage-light p-4">
                  <div className="font-sans text-sm text-pine/70 uppercase tracking-wide">
                    Привязан Telegram ID
                  </div>
                  <div className="font-serif text-xl font-bold text-pine">
                    {user.telegramId}
                  </div>
                </div>
                <label className="flex items-center gap-3 rounded-xl bg-cream border border-soft p-3 cursor-pointer hover:bg-sun-soft transition-colors">
                  <input
                    type="checkbox"
                    checked={telegramNotifications}
                    onChange={(e) => setTelegramNotifications(e.target.checked)}
                    className="h-5 w-5 accent-pine"
                  />
                  <Send size={20} className="text-pine shrink-0" />
                  <div>
                    <div className="font-sans font-bold text-pine">
                      Получать уведомления в Telegram
                    </div>
                    <div className="font-sans text-xs text-ink/60">
                      Бот пришлёт личное сообщение при новом ответе
                    </div>
                  </div>
                </label>
                <button
                  type="button"
                  onClick={unbindTelegram}
                  className="text-sm text-destructive hover:underline"
                >
                  Отвязать Telegram
                </button>
                <p className="font-sans text-xs text-ink/60">
                  Не забудьте нажать «Сохранить» слева, чтобы применились настройки уведомлений.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                <p className="font-sans text-base text-ink/80">
                  Привяжите свой Telegram, чтобы получать уведомления о новых ответах в ваших темах и комментариях.
                </p>
                <ol className="font-sans text-sm text-ink/80 list-decimal pl-5 space-y-1">
                  <li>Нажмите кнопку «Получить код» ниже</li>
                  <li>Откройте бота в Telegram (ссылка появится с кодом)</li>
                  <li>Отправьте код боту — он привяжет ваш аккаунт</li>
                </ol>
                <button
                  type="button"
                  onClick={generateBindCode}
                  disabled={bindCodeLoading}
                  className="inline-flex items-center gap-2 bg-sun text-pine px-5 py-3 rounded-2xl font-sans font-bold hover:bg-sun-soft transition-colors disabled:opacity-50"
                >
                  {bindCodeLoading ? <Loader2 size={20} className="animate-spin" /> : <Send size={20} />}
                  {bindCodeLoading ? "Генерируем…" : "Получить код привязки"}
                </button>
                {bindCodeError && (
                  <p className="font-sans text-sm text-destructive bg-destructive/10 rounded-xl p-3">
                    {bindCodeError}
                  </p>
                )}
                {bindCode && (
                  <div className="rounded-xl bg-sun-soft border-2 border-sun p-4">
                    <div className="font-sans text-sm text-pine/80 uppercase tracking-wide mb-1">
                      Ваш код (действителен 10 минут):
                    </div>
                    <div className="font-serif text-3xl font-bold text-pine text-center py-2 select-all">
                      {bindCode}
                    </div>
                    <a
                      href="https://t.me/PolyushkoSNT_bot"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-2 inline-flex items-center gap-2 bg-pine text-cream px-4 py-2 rounded-xl font-sans font-bold hover:bg-pine-soft transition-colors w-full justify-center"
                    >
                      <Send size={18} />
                      Открыть бота в Telegram
                    </a>
                    <p className="font-sans text-xs text-ink/60 mt-2 text-center">
                      Отправьте код боту одним сообщением. После этого обновите эту страницу.
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Мои темы */}
        <section className="mt-10">
          <h2 className="font-serif text-2xl font-bold text-pine mb-4 flex items-center gap-2">
            <MessageSquare size={22} className="text-pine" />
            Мои темы на форуме ({myTopics.length})
          </h2>
          {myTopics.length === 0 ? (
            <div className="bg-sage-light/40 rounded-3xl p-6 text-center">
              <p className="font-sans text-base text-pine/80">
                Вы ещё не создали ни одной темы.
              </p>
              <Link
                href="/forum"
                className="inline-flex items-center gap-2 mt-3 bg-sun text-pine px-5 py-2 rounded-2xl font-sans font-bold hover:bg-sun-soft transition-colors"
              >
                Перейти на форум
              </Link>
            </div>
          ) : (
            <div className="space-y-2">
              {myTopics.map((t) => (
                <Link
                  key={t.id}
                  href={`/forum/${t.id}`}
                  className="block bg-paper rounded-2xl p-4 shadow-soft border border-soft hover-lift"
                >
                  <div className="font-serif text-lg font-bold text-pine">
                    {t.title}
                  </div>
                  <div className="font-sans text-xs text-ink/60 mt-1">
                    Создана {timeAgo(t.createdAt)} · {t.postsCount} ответов
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* Мои ответы */}
        <section className="mt-8">
          <h2 className="font-serif text-2xl font-bold text-pine mb-4 flex items-center gap-2">
            <Heart size={22} className="text-pine" />
            Мои ответы ({myPosts.length})
          </h2>
          {myPosts.length === 0 ? (
            <div className="bg-sage-light/40 rounded-3xl p-6 text-center">
              <p className="font-sans text-base text-pine/80">
                Вы ещё не оставили ни одного ответа.
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {myPosts.map((p) => (
                <Link
                  key={p.id}
                  href={`/forum/${p.topicId}`}
                  className="block bg-paper rounded-2xl p-4 shadow-soft border border-soft hover-lift"
                >
                  <p className="font-sans text-base text-ink/90 line-clamp-2">
                    {p.body}
                  </p>
                  <div className="font-sans text-xs text-ink/60 mt-1">
                    В теме «{p.topicTitle}» · {timeAgo(p.createdAt)}
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>
    </AppShell>
  );
}
