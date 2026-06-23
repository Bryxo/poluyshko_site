"use client";

import {
  FileText,
  Paperclip,
  Download,
  Wrench,
  CreditCard,
  CalendarDays,
  ShieldCheck,
} from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { SectionHeading, Breadcrumbs } from "@/lib/site-ui";

const DOCS = [
  {
    icon: FileText,
    name: "Устав СНТ «Полюшко»",
    meta: "PDF · версия 2026 · крупный шрифт · 18 страниц",
    note: "Специально оформлен крупным шрифтом, чтобы было удобно читать на экране и при печати.",
  },
  {
    icon: Paperclip,
    name: "Бланк заявления на вступление",
    meta: "PDF · 2 страницы · готовый шаблон",
    note: "Распечатайте, заполните от руки и принесите в правление. Поможем, если нужно.",
  },
  {
    icon: CreditCard,
    name: "Реквизиты для оплаты взносов",
    meta: "PDF · 1 страница · можно распечатать",
    note: "С этим листом можно пойти в Сбербанк или показать в приложении банка на телефоне.",
  },
  {
    icon: CalendarDays,
    name: "Расписание вывоза мусора на сезон",
    meta: "PDF · 1 страница · календарь",
    note: "Расписание вторников и пятниц, а также дней вывоза крупногабаритного мусора.",
  },
  {
    icon: ShieldCheck,
    name: "Правила пользования контейнерной площадкой",
    meta: "PDF · 1 страница · коротко и понятно",
    note: "Простые правила — как сортировать пластик, стекло и крупный мусор.",
  },
];

export default function DocumentsPage() {
  return (
    <AppShell>
      <div className="mx-auto max-w-4xl px-4 sm:px-6 py-12">
        <Breadcrumbs items={[{ label: "Главная", href: "/" }, { label: "Документы" }]} />
        <SectionHeading
          eyebrow="Полезные документы"
          icon={FileText}
          title="Скачайте и распечатайте дома"
          subtitle="Все важные документы собраны здесь. Можно открыть на компьютере, телефоне или распечатать в правлении, если нет принтера — поможем бесплатно."
        />

        <ul className="mt-10 space-y-4">
          {DOCS.map((d, i) => {
            const I = d.icon;
            return (
              <li key={i}>
                <a
                  href="#"
                  onClick={(e) => e.preventDefault()}
                  className="flex flex-col sm:flex-row sm:items-center gap-4 bg-paper rounded-3xl p-5 sm:p-6 shadow-soft hover-lift border border-soft group"
                  aria-label={`Скачать документ: ${d.name}`}
                >
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-sun-soft group-hover:bg-sun transition-colors">
                    <I size={28} className="text-pine" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-serif text-xl sm:text-2xl font-bold text-pine">
                      {d.name}
                    </h3>
                    <p className="font-sans text-sm text-ink/60 mt-1">
                      {d.meta}
                    </p>
                    <p className="font-sans text-base text-ink/80 mt-1 sm:max-w-3xl">
                      {d.note}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 rounded-2xl bg-pine text-cream px-5 py-3 font-sans text-base font-bold shrink-0 group-hover:bg-sun group-hover:text-pine transition-colors">
                    <Download size={20} />
                    Скачать
                  </div>
                </a>
              </li>
            );
          })}
        </ul>

        <div className="mt-8 rounded-3xl bg-sage-light p-6 flex flex-col sm:flex-row items-start sm:items-center gap-4">
          <Wrench size={32} className="text-pine shrink-0" />
          <div className="flex-1">
            <h3 className="font-serif text-xl font-bold text-pine">
              Нет принтера? Поможем бесплатно
            </h3>
            <p className="font-sans text-base text-ink/85">
              Приходите в правление в субботу с 10:00 до 14:00 — распечатаем
              любой документ. Если тяжело дойти, позвоните председателю, договоримся.
            </p>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
