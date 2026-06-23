"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Phone,
  TreePine,
  Menu,
  X,
  Bell,
  Settings,
  MessageSquare,
  ChevronDown,
  User as UserIcon,
  LogOut,
  Shield,
} from "lucide-react";
import { useAuth } from "@/lib/auth-context";

const NAV_LINKS = [
  { href: "/", label: "Главная" },
  { href: "/about", label: "О нас" },
  { href: "/news", label: "Новости" },
  { href: "/board", label: "Правление" },
  { href: "/documents", label: "Документы" },
  { href: "/contacts", label: "Контакты" },
];

interface HeaderProps {
  onOpenAdmin: () => void;
  onOpenAuth: () => void;
}

export function SiteHeader({ onOpenAdmin, onOpenAuth }: HeaderProps) {
  const [open, setOpen] = useState(false);
  const [forumOpen, setForumOpen] = useState(false);
  const pathname = usePathname();
  const { user, logout, loading: authLoading } = useAuth();

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname?.startsWith(href);
  };

  return (
    <header className="sticky top-0 z-50 border-b-2 border-soft bg-cream/95 backdrop-blur supports-[backdrop-filter]:bg-cream/85">
      {/* Top strip — phone for the chairperson */}
      <div className="bg-pine">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 py-2.5">
          <p className="font-sans text-sm sm:text-base text-cream flex items-center gap-2">
            <Bell size={18} className="text-sun shrink-0" />
            <span className="hidden sm:inline">Срочный вопрос? Звоните председателю:</span>
            <span className="sm:hidden">Председатель:</span>
          </p>
          <a
            href="tel:+74957401987"
            className="font-serif text-lg sm:text-xl font-bold text-cream hover:text-sun transition-colors flex items-center gap-2 whitespace-nowrap"
            aria-label="Позвонить председателю по телефону +7 495 740-19-87"
          >
            <Phone size={20} className="text-sun shrink-0" />
            <span className="whitespace-nowrap">+7 (495) 740-19-87</span>
          </a>
        </div>
      </div>

      {/* Main bar */}
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-4">
        <div className="flex items-center justify-between gap-4">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-3 group">
            <div className="flex h-14 w-14 sm:h-16 sm:w-16 items-center justify-center rounded-2xl bg-sage-light shadow-soft group-hover:bg-sage transition-colors">
              <TreePine size={36} className="text-pine" strokeWidth={2} />
            </div>
            <div className="leading-tight">
              <div className="font-serif text-2xl sm:text-3xl font-bold text-pine">
                СНТ «Полюшко»
              </div>
              <div className="font-sans text-xs sm:text-sm text-pine/70">
                с 1987 года — наш общий дом
              </div>
            </div>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden lg:flex items-center gap-1">
            {NAV_LINKS.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className={`px-4 py-3 rounded-xl font-sans text-base font-semibold transition-all duration-200 hover:scale-105 hover:-translate-y-0.5 ${
                  isActive(l.href)
                    ? "bg-sun text-pine shadow-soft"
                    : "text-pine hover:bg-sun hover:text-pine"
                }`}
              >
                {l.label}
              </Link>
            ))}

            {/* Форум — выпадающее меню */}
            <div
              className="relative"
              onMouseEnter={() => setForumOpen(true)}
              onMouseLeave={() => setForumOpen(false)}
            >
              <Link
                href="/forum"
                className={`flex items-center gap-1.5 px-4 py-3 rounded-xl font-sans text-base font-semibold transition-all duration-200 hover:scale-105 hover:-translate-y-0.5 ${
                  isActive("/forum")
                    ? "bg-sun text-pine shadow-soft"
                    : "text-pine hover:bg-sun hover:text-pine"
                }`}
              >
                <MessageSquare size={18} />
                Форум
                <ChevronDown
                  size={16}
                  className={`transition-transform ${forumOpen ? "rotate-180" : ""}`}
                />
              </Link>

              {forumOpen && (
                <div className="absolute right-0 top-full pt-1 w-64">
                  <div className="bg-paper rounded-2xl border-2 border-soft shadow-soft-lg overflow-hidden">
                    <Link
                      href="/forum"
                      className="block px-4 py-3 hover:bg-sun-soft transition-colors border-b border-soft"
                    >
                      <div className="font-sans font-bold text-pine">Все темы</div>
                      <div className="font-sans text-xs text-ink/60">
                        Список всех обсуждений
                      </div>
                    </Link>
                    <Link
                      href="/forum?category=Электричество"
                      className="block px-4 py-3 hover:bg-sun-soft transition-colors border-b border-soft"
                    >
                      <div className="font-sans font-bold text-pine">⚡ Электричество</div>
                      <div className="font-sans text-xs text-ink/60">
                        Подключения, ремонт, советы
                      </div>
                    </Link>
                    <Link
                      href="/forum?category=Садоводство"
                      className="block px-4 py-3 hover:bg-sun-soft transition-colors border-b border-soft"
                    >
                      <div className="font-sans font-bold text-pine">🌱 Садоводство</div>
                      <div className="font-sans text-xs text-ink/60">
                        Саженцы, урожай, вредители
                      </div>
                    </Link>
                    <Link
                      href="/forum?category=Помощь"
                      className="block px-4 py-3 hover:bg-sun-soft transition-colors border-b border-soft"
                    >
                      <div className="font-sans font-bold text-pine">🆘 Помощь</div>
                      <div className="font-sans text-xs text-ink/60">
                        Потеряшки, срочные просьбы
                      </div>
                    </Link>
                    <Link
                      href="/forum?category=Общее"
                      className="block px-4 py-3 hover:bg-sun-soft transition-colors"
                    >
                      <div className="font-sans font-bold text-pine">💬 Общее</div>
                      <div className="font-sans text-xs text-ink/60">
                        Идеи, предложения, общение
                      </div>
                    </Link>
                  </div>
                </div>
              )}
            </div>

            {/* Профиль / Вход */}
            {!authLoading && !user && (
              <button
                onClick={onOpenAuth}
                className="ml-2 flex items-center gap-2 px-4 h-12 rounded-xl bg-pine text-cream hover:bg-pine-soft transition-all duration-200 hover:scale-105 font-sans font-bold"
              >
                <UserIcon size={20} />
                Войти
              </button>
            )}
            {!authLoading && user && (
              <div className="ml-2 flex items-center gap-1">
                <Link
                  href="/profile"
                  className="flex items-center gap-2 px-3 h-12 rounded-xl bg-sage-light text-pine hover:bg-sun-soft transition-all duration-200 hover:scale-105 font-sans font-bold"
                  title={`Профиль: ${user.name}`}
                >
                  <UserIcon size={20} />
                  <span className="hidden xl:inline max-w-[120px] truncate">{user.name}</span>
                  {user.role === "ADMIN" && <Shield size={16} className="text-sun" />}
                </Link>
                <button
                  onClick={() => void logout()}
                  className="flex items-center justify-center h-12 w-12 rounded-xl bg-cream border border-soft text-pine hover:bg-sun-soft transition-colors"
                  title="Выйти"
                  aria-label="Выйти"
                >
                  <LogOut size={20} />
                </button>
              </div>
            )}

            {/* Админка — только для админа */}
            {user?.role === "ADMIN" && (
              <button
                onClick={onOpenAdmin}
                aria-label="Панель администратора"
                title="Панель администратора"
                className="ml-1 flex h-12 w-12 items-center justify-center rounded-xl bg-sun text-pine hover:bg-sun-soft transition-all duration-200 hover:scale-105"
              >
                <Settings size={22} />
              </button>
            )}
          </nav>

          {/* Mobile toggle */}
          <button
            aria-label={open ? "Закрыть меню" : "Открыть меню"}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
            className="lg:hidden flex h-14 w-14 items-center justify-center rounded-xl bg-pine text-cream hover:bg-pine-soft transition-colors"
          >
            {open ? <X size={28} /> : <Menu size={28} />}
          </button>
        </div>

        {/* Mobile nav */}
        {open && (
          <nav className="lg:hidden mt-4 flex flex-col gap-2 border-t border-soft pt-4">
            {NAV_LINKS.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className={`px-4 py-4 rounded-xl font-sans text-lg font-semibold transition-colors ${
                  isActive(l.href)
                    ? "bg-sun text-pine"
                    : "text-pine bg-paper hover:bg-sun-soft"
                }`}
              >
                {l.label}
              </Link>
            ))}
            <Link
              href="/forum"
              onClick={() => setOpen(false)}
              className={`flex items-center gap-3 px-4 py-4 rounded-xl font-sans text-lg font-semibold transition-colors ${
                isActive("/forum")
                  ? "bg-sun text-pine"
                  : "text-pine bg-paper hover:bg-sun-soft"
              }`}
            >
              <MessageSquare size={22} />
              Форум
            </Link>
            {/* Профиль / Вход в мобильном */}
            {!authLoading && !user && (
              <button
                onClick={() => {
                  setOpen(false);
                  onOpenAuth();
                }}
                className="flex items-center gap-3 px-4 py-4 rounded-xl font-sans text-lg font-semibold text-cream bg-pine hover:bg-pine-soft transition-colors"
              >
                <UserIcon size={22} />
                Войти / Зарегистрироваться
              </button>
            )}
            {!authLoading && user && (
              <>
                <Link
                  href="/profile"
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-3 px-4 py-4 rounded-xl font-sans text-lg font-semibold text-pine bg-sage-light hover:bg-sun-soft transition-colors"
                >
                  <UserIcon size={22} />
                  Профиль: {user.name}
                  {user.role === "ADMIN" && <Shield size={18} className="text-sun ml-auto" />}
                </Link>
                <button
                  onClick={() => {
                    setOpen(false);
                    void logout();
                  }}
                  className="flex items-center gap-3 px-4 py-4 rounded-xl font-sans text-lg font-semibold text-pine bg-paper hover:bg-sun-soft transition-colors"
                >
                  <LogOut size={22} />
                  Выйти
                </button>
              </>
            )}

            {/* Админка — только для админа */}
            {user?.role === "ADMIN" && (
              <button
                onClick={() => {
                  setOpen(false);
                  onOpenAdmin();
                }}
                className="flex items-center gap-3 px-4 py-4 rounded-xl font-sans text-lg font-semibold text-pine bg-sun hover:bg-sun-soft transition-colors"
              >
                <Settings size={22} />
                Панель администратора
              </button>
            )}
          </nav>
        )}
      </div>
    </header>
  );
}
