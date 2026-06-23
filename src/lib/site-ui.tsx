"use client";

import type { LucideIcon } from "lucide-react";

/* Общий заголовок секции */
export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  icon: Icon,
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
  icon: LucideIcon;
}) {
  return (
    <div className="max-w-3xl">
      <div className="inline-flex items-center gap-2 rounded-full bg-sage-light px-4 py-2 font-sans text-sm font-semibold text-pine">
        <Icon size={18} className="text-pine" />
        {eyebrow}
      </div>
      <h1 className="mt-4 font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-pine leading-tight">
        {title}
      </h1>
      {subtitle && (
        <p className="mt-4 font-sans text-lg sm:text-xl text-ink/80 leading-relaxed">
          {subtitle}
        </p>
      )}
    </div>
  );
}

/* Хлебные крошки */
export function Breadcrumbs({
  items,
}: {
  items: Array<{ label: string; href?: string }>;
}) {
  return (
    <nav
      aria-label="Хлебные крошки"
      className="font-sans text-sm text-ink/60 mb-6 flex items-center gap-1 flex-wrap"
    >
      {items.map((item, i) => (
        <span key={i} className="flex items-center gap-1">
          {item.href ? (
            <a
              href={item.href}
              className="hover:text-pine underline decoration-sun underline-offset-2"
            >
              {item.label}
            </a>
          ) : (
            <span className="text-pine font-semibold">{item.label}</span>
          )}
          {i < items.length - 1 && <span className="mx-1 text-ink/40">/</span>}
        </span>
      ))}
    </nav>
  );
}

/* Категории новостей / форума */
export const NEWS_TAGS = [
  "Водопровод",
  "Субботник",
  "Дороги",
  "Важно",
  "Общее",
  "Праздник",
];

export const FORUM_CATEGORIES = [
  "Все",
  "Общее",
  "Электричество",
  "Вода",
  "Дороги",
  "Садоводство",
  "Помощь",
  "Дети",
];

export function tagColorFor(tag: string): string {
  if (["Водопровод", "Дороги", "Общее", "Садоводство"].includes(tag))
    return "bg-sage-light text-pine";
  if (["Важно", "Помощь"].includes(tag)) return "bg-sun text-pine";
  return "bg-sun-soft text-pine";
}

/* Маппинг строковых имён иконок из БД на компоненты lucide-react */
import {
  Bell,
  Droplets,
  Sparkles,
  Truck,
  CalendarDays,
  Wrench,
  Lightbulb,
  Newspaper,
  CreditCard,
  Users,
  Sun,
  FileText,
  Paperclip,
  ShieldCheck,
} from "lucide-react";

const ICONS: Record<string, LucideIcon> = {
  Bell,
  Droplets,
  Sparkles,
  Truck,
  CalendarDays,
  Wrench,
  Lightbulb,
  Newspaper,
  CreditCard,
  Users,
  Sun,
  FileText,
  Paperclip,
  ShieldCheck,
};

export function iconFor(name: string): LucideIcon {
  return ICONS[name] || Bell;
}

export type NewsItem = {
  id: string;
  tag: string;
  title: string;
  body: string;
  date: string;
  icon: string;
};
