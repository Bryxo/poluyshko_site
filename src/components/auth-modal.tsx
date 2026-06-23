"use client";

import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { User, LogIn, UserPlus, LogOut, X } from "lucide-react";
import { useAuth } from "@/lib/auth-context";

interface AuthModalProps {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  /** Сообщение, которое покажем, если пользователь не залогинен (например, «нужно войти, чтобы комментировать») */
  reason?: string;
}

export function AuthModal({ open, onOpenChange, reason }: AuthModalProps) {
  const { user, refresh, logout } = useAuth();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [form, setForm] = useState({ username: "", password: "", name: "" });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  // Если пользователь залогинился — закрываем модалку
  useEffect(() => {
    if (user && open) {
      onOpenChange(false);
      setForm({ username: "", password: "", name: "" });
      setError("");
    }
  }, [user, open, onOpenChange]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      const url = mode === "login" ? "/api/auth/login" : "/api/auth/register";
      const payload =
        mode === "login"
          ? { username: form.username, password: form.password }
          : form;
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!data.ok) {
        setError(data.error || "Что-то пошло не так");
        return;
      }
      await refresh();
    } catch {
      setError("Сеть недоступна");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleLogout() {
    await logout();
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-cream max-w-md" aria-describedby={undefined}>
        <DialogHeader>
          <DialogTitle className="font-serif text-2xl font-bold text-pine flex items-center gap-2">
            <User className="text-sun" size={26} />
            {user ? `Привет, ${user.name}!` : mode === "login" ? "Вход на сайт" : "Регистрация"}
          </DialogTitle>
          <DialogDescription className="font-sans text-base text-ink/70">
            {user
              ? "Вы вошли на сайт. Можно оставлять комментарии и писать на форуме."
              : reason ||
                "Только зарегистрированные пользователи могут оставлять комментарии и писать на форуме."}
          </DialogDescription>
        </DialogHeader>

        {user ? (
          <div className="space-y-3">
            <div className="rounded-2xl bg-sage-light p-4">
              <div className="font-sans text-sm text-pine/70 uppercase tracking-wide">
                Вы вошли как
              </div>
              <div className="font-serif text-xl font-bold text-pine">
                {user.name}
              </div>
              <div className="font-sans text-sm text-ink/60">
                @{user.username} · {user.role === "ADMIN" ? "Администратор" : "Пользователь"}
              </div>
            </div>
            <Button
              onClick={handleLogout}
              className="w-full h-12 text-lg font-bold bg-pine text-cream hover:bg-pine-soft rounded-2xl"
            >
              <LogOut size={20} className="mr-2" />
              Выйти
            </Button>
          </div>
        ) : (
          <>
            {/* Переключатель режимов */}
            <div className="flex rounded-2xl bg-sage-light p-1 mb-4">
              <button
                onClick={() => {
                  setMode("login");
                  setError("");
                }}
                className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-sans font-bold transition-colors ${
                  mode === "login" ? "bg-sun text-pine" : "text-pine hover:bg-sun-soft"
                }`}
              >
                <LogIn size={18} />
                Вход
              </button>
              <button
                onClick={() => {
                  setMode("register");
                  setError("");
                }}
                className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-sans font-bold transition-colors ${
                  mode === "register" ? "bg-sun text-pine" : "text-pine hover:bg-sun-soft"
                }`}
              >
                <UserPlus size={18} />
                Регистрация
              </button>
            </div>

            <form onSubmit={submit} className="space-y-3">
              {mode === "register" && (
                <div className="space-y-2">
                  <Label htmlFor="auth-name" className="font-sans font-semibold text-pine">
                    Ваше имя (как будут видеть другие)
                  </Label>
                  <Input
                    id="auth-name"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Например, Мария Петровна"
                    className="h-12 text-lg rounded-xl"
                    required
                    minLength={2}
                    maxLength={50}
                  />
                </div>
              )}
              <div className="space-y-2">
                <Label htmlFor="auth-username" className="font-sans font-semibold text-pine">
                  Логин
                </Label>
                <Input
                  id="auth-username"
                  value={form.username}
                  onChange={(e) => setForm({ ...form, username: e.target.value })}
                  placeholder="например, maria2026"
                  className="h-12 text-lg rounded-xl"
                  required
                  minLength={3}
                  maxLength={30}
                  autoCapitalize="none"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="auth-password" className="font-sans font-semibold text-pine">
                  Пароль
                </Label>
                <Input
                  id="auth-password"
                  type="password"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="минимум 6 символов"
                  className="h-12 text-lg rounded-xl"
                  required
                  minLength={6}
                  autoComplete={mode === "login" ? "current-password" : "new-password"}
                />
              </div>

              {error && (
                <p className="font-sans text-sm text-destructive bg-destructive/10 rounded-xl p-3">
                  {error}
                </p>
              )}

              <Button
                type="submit"
                disabled={submitting}
                className="w-full h-14 text-lg font-bold bg-sun text-pine hover:bg-sun-soft rounded-2xl"
              >
                {submitting
                  ? "Подождите…"
                  : mode === "login"
                  ? "Войти"
                  : "Зарегистрироваться"}
              </Button>

              <p className="font-sans text-xs text-ink/60 text-center">
                {mode === "login" ? (
                  <>
                    Нет аккаунта?{" "}
                    <button
                      type="button"
                      onClick={() => {
                        setMode("register");
                        setError("");
                      }}
                      className="underline text-pine font-semibold"
                    >
                      Зарегистрируйтесь
                    </button>
                  </>
                ) : (
                  <>
                    Уже зарегистрированы?{" "}
                    <button
                      type="button"
                      onClick={() => {
                        setMode("login");
                        setError("");
                      }}
                      className="underline text-pine font-semibold"
                    >
                      Войти
                    </button>
                  </>
                )}
              </p>
            </form>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
