"use client";

import {
  Phone,
  Bell,
  MapPin,
  Clock,
  Mail,
  TreePine,
  Send,
} from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { SectionHeading, Breadcrumbs } from "@/lib/site-ui";

const EMERGENCY = [
  { label: "Электрик СНТ", name: "Соколов Михаил", phone: "+7 (916) 220-44-12", href: "tel:+79162204412" },
  { label: "Сторож / охрана", name: "Дежурный пост", phone: "+7 (495) 740-19-90", href: "tel:+74957401990" },
  { label: "Председатель", name: "Иванов С. П.", phone: "+7 (495) 740-19-87", href: "tel:+74957401987" },
  { label: "Скорая / пожар / газ", name: "Единая служба", phone: "112", href: "tel:112" },
];

export default function ContactsPage() {
  return (
    <AppShell>
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-12">
        <Breadcrumbs items={[{ label: "Главная", href: "/" }, { label: "Контакты" }]} />
        <SectionHeading
          eyebrow="Контакты"
          icon={MapPin}
          title="Связаться с нами"
          subtitle="Все телефоны, адрес и схема проезда в одном месте. Если что-то срочное — звоните в любое время суток."
        />

        {/* Экстренные телефоны */}
        <section className="mt-10">
          <div className="flex items-center gap-3 mb-6">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sun text-pine shadow-soft">
              <Bell size={24} />
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-pine">
              Важные телефоны
            </h2>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {EMERGENCY.map((e) => (
              <a
                key={e.label}
                href={e.href}
                className="block bg-paper text-pine hover:bg-sun rounded-2xl p-5 transition-all hover:-translate-y-1 shadow-soft border-2 border-soft hover:border-sun"
              >
                <div className="font-sans text-sm text-pine/70 font-semibold uppercase tracking-wide">
                  {e.label}
                </div>
                <div className="font-sans text-base text-ink mt-1">
                  {e.name}
                </div>
                <div className="font-serif text-xl font-bold text-pine mt-3 flex items-center gap-2 whitespace-nowrap">
                  <Phone size={18} className="text-sun shrink-0" strokeWidth={2.5} />
                  <span className="whitespace-nowrap">{e.phone}</span>
                </div>
              </a>
            ))}
          </div>
        </section>

        {/* Адрес + схема проезда */}
        <section className="mt-12 grid gap-6 lg:grid-cols-2">
          <div className="bg-paper rounded-3xl p-6 sm:p-8 shadow-soft border border-soft">
            <div className="flex items-center gap-3 mb-4">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sun shadow-soft">
                <TreePine size={26} className="text-pine" />
              </span>
              <h3 className="font-serif text-2xl font-bold text-pine">Адрес</h3>
            </div>
            <div className="space-y-3 font-sans text-lg text-ink">
              <p className="flex items-start gap-3">
                <MapPin size={22} className="text-sun shrink-0 mt-1" />
                <span>
                  Московская область, 45 км Новорижского шоссе,<br />
                  поворот налево у заправки, далее 1.2 км прямо до шлагбаума
                </span>
              </p>
              <p className="flex items-center gap-3 whitespace-nowrap">
                <Clock size={22} className="text-sun shrink-0" />
                КПП: 05:00–23:00 (резидентам — круглосуточно)
              </p>
              <a
                href="mailto:office@polyushko-snt.ru"
                className="flex items-center gap-3 hover:text-sun transition-colors whitespace-nowrap"
              >
                <Mail size={22} className="text-sun shrink-0" />
                office@polyushko-snt.ru
              </a>
            </div>
          </div>

          <div className="bg-paper rounded-3xl p-6 sm:p-8 shadow-soft border border-soft">
            <h3 className="font-serif text-2xl font-bold text-pine mb-4">
              Схема проезда
            </h3>
            <div className="font-sans text-base text-ink space-y-3">
              <p>
                <span className="font-bold text-sun bg-pine rounded-full px-2 py-0.5 mr-2">1</span>
                Из Москвы — по Новорижскому шоссе 45 км.
              </p>
              <p>
                <span className="font-bold text-sun bg-pine rounded-full px-2 py-0.5 mr-2">2</span>
                На заправке «Лукойл» — поворот налево.
              </p>
              <p>
                <span className="font-bold text-sun bg-pine rounded-full px-2 py-0.5 mr-2">3</span>
                Прямо 1.2 км до шлагбаума СНТ «Полюшко».
              </p>
              <p>
                <span className="font-bold text-sun bg-pine rounded-full px-2 py-0.5 mr-2">4</span>
                Сказать охране номер участка — пропустят.
              </p>
            </div>
            <div className="mt-6 rounded-xl bg-sun-soft p-4 font-sans text-sm text-pine">
              <strong>Совет:</strong> если едете впервые, позвоните
              председателю — он встретит у шлагбаума и проведёт до участка.
            </div>
          </div>
        </section>

        {/* Форма обратной связи */}
        <section className="mt-12">
          <div className="bg-paper rounded-3xl p-6 sm:p-8 shadow-soft border border-soft max-w-2xl">
            <div className="flex items-center gap-3 mb-4">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sun-soft">
                <Send size={22} className="text-pine" />
              </span>
              <h3 className="font-serif text-2xl font-bold text-pine">
                Письмом в правление
              </h3>
            </div>
            <p className="font-sans text-base text-ink/80 mb-4">
              Напишите свой вопрос — председатель или бухгалтер ответит по
              указанному телефону в течение 1–2 рабочих дней.
            </p>
            <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); alert("Сообщение отправлено! Мы свяжемся с вами в ближайшее время."); }}>
              <div className="grid sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  placeholder="Ваше имя"
                  className="h-12 px-4 rounded-xl bg-cream border border-soft font-sans text-base text-ink outline-none focus:border-sun"
                  required
                />
                <input
                  type="tel"
                  placeholder="Телефон для связи"
                  className="h-12 px-4 rounded-xl bg-cream border border-soft font-sans text-base text-ink outline-none focus:border-sun"
                  required
                />
              </div>
              <textarea
                placeholder="Ваш вопрос или сообщение"
                rows={4}
                className="w-full p-4 rounded-xl bg-cream border border-soft font-sans text-base text-ink outline-none focus:border-sun resize-none"
                required
              />
              <button
                type="submit"
                className="inline-flex items-center gap-2 bg-sun text-pine px-6 py-3 rounded-2xl font-sans text-lg font-bold hover:bg-sun-soft transition-colors"
              >
                <Send size={20} />
                Отправить
              </button>
            </form>
          </div>
        </section>
      </div>
    </AppShell>
  );
}
