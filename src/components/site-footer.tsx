"use client";

import Link from "next/link";
import { Phone, Bell, MapPin, Clock, Mail, TreePine } from "lucide-react";

const EMERGENCY = [
  { label: "Электрик СНТ", name: "Соколов Михаил", phone: "+7 (916) 220-44-12", href: "tel:+79162204412" },
  { label: "Сторож / охрана", name: "Дежурный пост", phone: "+7 (495) 740-19-90", href: "tel:+74957401990" },
  { label: "Председатель", name: "Иванов С. П.", phone: "+7 (495) 740-19-87", href: "tel:+74957401987" },
  { label: "Скорая / пожар / газ", name: "Единая служба", phone: "112", href: "tel:112" },
];

export function SiteFooter() {
  return (
    <footer id="contacts" className="bg-pine text-cream mt-auto">
      {/* Emergency contacts band */}
      <div className="bg-pine">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 py-12">
          <div className="flex items-center gap-3 mb-6">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-sun text-pine shadow-soft">
              <Bell size={26} />
            </span>
            <div>
              <h2 className="font-serif text-3xl sm:text-4xl font-bold text-cream leading-tight">
                Важные телефоны
              </h2>
              <p className="font-sans text-sm sm:text-base text-sun font-semibold">
                Сохраните в телефон — пригодятся в любой момент
              </p>
            </div>
          </div>
          <p className="font-sans text-lg text-cream max-w-3xl mb-8">
            Если что-то случилось срочно — звоните в любое время суток. Телефоны
            кликабельны: нажмите, чтобы позвонить прямо с телефона.
          </p>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {EMERGENCY.map((e) => (
              <a
                key={e.label}
                href={e.href}
                className="block bg-cream text-pine hover:bg-sun rounded-2xl p-5 transition-all hover:-translate-y-1 shadow-soft border-2 border-cream hover:border-sun"
              >
                <div className="font-sans text-sm text-pine/70 font-semibold uppercase tracking-wide">
                  {e.label}
                </div>
                <div className="font-sans text-base text-ink mt-1">
                  {e.name}
                </div>
                <div className="font-serif text-2xl font-bold text-pine mt-3 flex items-center gap-2 whitespace-nowrap">
                  <Phone size={20} className="text-sun shrink-0" strokeWidth={2.5} />
                  <span className="whitespace-nowrap">{e.phone}</span>
                </div>
              </a>
            ))}
          </div>
        </div>
      </div>

      {/* Address + nav */}
      <div className="bg-pine-soft border-t-4 border-sun">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 py-12">
          <div className="grid gap-8 lg:grid-cols-3">
            <div>
              <div className="flex items-center gap-3">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-sun shadow-soft">
                  <TreePine size={28} className="text-pine" />
                </div>
                <div>
                  <div className="font-serif text-2xl font-bold text-cream">
                    СНТ «Полюшко»
                  </div>
                  <div className="font-sans text-sm text-sun font-semibold">
                    с 1987 года
                  </div>
                </div>
              </div>

              <h3 className="mt-6 font-serif text-xl font-bold text-cream">
                Как нас найти
              </h3>
              <div className="mt-3 space-y-3 font-sans text-base text-cream">
                <p className="flex items-start gap-3">
                  <MapPin size={22} className="text-sun shrink-0 mt-1" />
                  <span>
                    Московская обл., 45 км Новорижского ш.,<br />
                    поворот налево у заправки, далее 1.2 км прямо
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

            {/* Quick links */}
            <div>
              <h3 className="font-serif text-xl font-bold text-cream mb-4">
                Разделы сайта
              </h3>
              <ul className="space-y-2 font-sans text-base">
                {[
                  { href: "/about", label: "О товариществе" },
                  { href: "/news", label: "Новости и объявления" },
                  { href: "/board", label: "Правление СНТ" },
                  { href: "/documents", label: "Полезные документы" },
                  { href: "/contacts", label: "Контакты и схема проезда" },
                  { href: "/forum", label: "Форум дачников" },
                ].map((l) => (
                  <li key={l.href}>
                    <Link
                      href={l.href}
                      className="text-cream hover:text-sun transition-colors"
                    >
                      → {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Map / directions */}
            <div className="rounded-2xl bg-cream text-pine p-6 shadow-soft">
              <h3 className="font-serif text-xl font-bold text-pine mb-4">
                Схема проезда
              </h3>
              <div className="font-sans text-base text-ink space-y-2">
                <p>
                  <span className="font-bold text-sun bg-pine rounded-full px-2 py-0.5 mr-1">1</span>
                  Из Москвы — по Новорижскому шоссе 45 км.
                </p>
                <p>
                  <span className="font-bold text-sun bg-pine rounded-full px-2 py-0.5 mr-1">2</span>
                  На заправке «Лукойл» — поворот налево.
                </p>
                <p>
                  <span className="font-bold text-sun bg-pine rounded-full px-2 py-0.5 mr-1">3</span>
                  Прямо 1.2 км до шлагбаума СНТ «Полюшко».
                </p>
                <p>
                  <span className="font-bold text-sun bg-pine rounded-full px-2 py-0.5 mr-1">4</span>
                  Сказать охране номер участка — пропустят.
                </p>
              </div>
              <div className="mt-6 rounded-xl bg-sun-soft p-4 font-sans text-sm text-pine">
                <strong>Совет:</strong> если едете впервые, позвоните
                председателю — он встретит у шлагбаума и проведёт до участка.
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom strip */}
      <div className="bg-pine border-t border-sun/30">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="font-sans text-sm text-cream">
            © 1987 — 2026 · СНТ «Полюшко». Сделано с заботой о каждом дачнике.
          </p>
          <p className="font-sans text-sm text-cream/85">
            Сайт работает с 2018 года. Нашли ошибку? Напишите на office@polyushko-snt.ru
          </p>
        </div>
      </div>
    </footer>
  );
}
