"use client";

import {
  TreePine,
  Sun,
  Lightbulb,
  Truck,
  Trash2,
  ShieldCheck,
  CalendarDays,
  Users,
  Heart,
  Target,
  Award,
} from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { SectionHeading, Breadcrumbs } from "@/lib/site-ui";

export default function AboutPage() {
  return (
    <AppShell>
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-12">
        <Breadcrumbs items={[{ label: "Главная", href: "/" }, { label: "О товариществе" }]} />
        <SectionHeading
          eyebrow="О товариществе"
          icon={TreePine}
          title="СНТ «Полюшко» — почти 40 лет общего дома"
          subtitle="Садоводческое некоммерческое товарищество «Полюшко» основано в 1987 году. За эти годы из десятка неухоженных участков вырос посёлок на 412 семей с электричеством, дорогами, водой и охраной."
        />

        {/* Цифры */}
        <div className="mt-10 grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { icon: Users, v: "412", l: "семей на земле" },
            { icon: CalendarDays, v: "39", l: "лет вместе" },
            { icon: TreePine, v: "38 га", l: "общая территория" },
            { icon: ShieldCheck, v: "24/7", l: "охрана посёлка" },
          ].map((s) => {
            const I = s.icon;
            return (
              <div key={s.l} className="bg-paper rounded-2xl p-5 shadow-soft border border-soft text-center">
                <I size={32} className="mx-auto text-pine mb-2" />
                <div className="font-serif text-3xl font-bold text-pine">{s.v}</div>
                <div className="font-sans text-sm text-ink/70">{s.l}</div>
              </div>
            );
          })}
        </div>

        {/* История */}
        <section className="mt-14">
          <h2 className="font-serif text-3xl font-bold text-pine mb-4">Наша история</h2>
          <div className="space-y-4 font-sans text-lg text-ink/85 leading-relaxed bg-paper rounded-3xl p-6 sm:p-8 shadow-soft border border-soft">
            <p>
              В 1987 году группа энтузиастов из московского НИИ получила
              разрешение на разработку 38 гектаров земли у 45-го километра
              Новорижского шоссе. Тогда это был лес с заболоченными участками —
              без дорог, без электричества, с одним ручьём на весь массив.
            </p>
            <p>
              Первые десять лет строились всем миром: тянули ЛЭП вручную,
              копали колодцы, завозили грунт тракторами. К 2000-м годам
              товарищество уже имело 200 оформленных участков, общую скважину и
              регулярное дежурство охраны. В 2014 году председателем стал
              Иванов Сергей Петрович — под его руководством закрыли долги
              перед сетевой организацией, запустили модернизацию ЛЭП и
              газификацию.
            </p>
            <p>
              Сегодня Полюшко — это 412 семей, 6.8 км дорог, две
              трансформаторные подстанции, закрытый периметр с 32 камерами и
              активный форум дачников. Сайт, на котором вы находитесь, работает
              с 2018 года и обновляется правлением.
            </p>
          </div>
        </section>

        {/* Куда идут взносы */}
        <section className="mt-14">
          <h2 className="font-serif text-3xl font-bold text-pine mb-2">Куда идут ваши взносы</h2>
          <p className="font-sans text-lg text-ink/70 mb-6">
            Прозрачно о расходах. Каждый рубль взносов идёт в одно из этих направлений.
          </p>
          <div className="grid gap-5 md:grid-cols-3">
            {[
              {
                icon: Lightbulb,
                title: "Свет и уют",
                body:
                  "Модернизация ЛЭП, замена ламп, ремонт фонарей. 28 новых фонарей за два года — вечером гулять безопасно.",
                stats: "28 фонарей · 2 года",
              },
              {
                icon: Truck,
                title: "Ровные дороги",
                body:
                  "Подсыпка щебня 40–70, ремонт аллей, зимняя чистка снега трактором. 6.8 км дорог под постоянным уходом.",
                stats: "6.8 км · круглый год",
              },
              {
                icon: Trash2,
                title: "Чистота и порядок",
                body:
                  "Вывоз мусора 2 раза в неделю, отдельный день для крупногабарита, раздельный сбор пластика и стекла.",
                stats: "6 контейнеров · 2 раза/нед",
              },
            ].map((it, i) => {
              const I = it.icon;
              return (
                <article
                  key={i}
                  className="bg-paper rounded-3xl p-6 shadow-soft hover-lift border border-soft"
                >
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-sun-soft mb-4">
                    <I size={28} className="text-pine" />
                  </div>
                  <h3 className="font-serif text-2xl font-bold text-pine">{it.title}</h3>
                  <p className="mt-2 font-sans text-base text-ink/85 leading-relaxed">
                    {it.body}
                  </p>
                  <div className="mt-4 pt-3 border-t border-soft font-sans text-sm font-semibold text-sun">
                    {it.stats}
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* Ценности */}
        <section className="mt-14">
          <h2 className="font-serif text-3xl font-bold text-pine mb-6">Наши ценности</h2>
          <div className="grid gap-5 md:grid-cols-3">
            {[
              {
                icon: Heart,
                title: "Забота о каждом",
                body:
                  "Сайт сделан для пожилых людей: крупные шрифты, простые подписи, версия для слабовидящих. Мы помним, что дачникам бывает 70+.",
              },
              {
                icon: Target,
                title: "Прозрачность",
                body:
                  "Все документы, реквизиты и решения правления публикуются открыто. Любой член СНТ может получить отчёт о расходах.",
              },
              {
                icon: Award,
                title: "Соседство",
                body:
                  "Полюшко — это сообщество. Субботники, самовар, форум, взаимная помощь. Мы не просто живём рядом — мы знаем друг друга.",
              },
            ].map((it, i) => {
              const I = it.icon;
              return (
                <article
                  key={i}
                  className="bg-paper rounded-3xl p-6 shadow-soft border border-soft"
                >
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-sage-light mb-4">
                    <I size={28} className="text-pine" />
                  </div>
                  <h3 className="font-serif text-2xl font-bold text-pine">{it.title}</h3>
                  <p className="mt-2 font-sans text-base text-ink/85 leading-relaxed">
                    {it.body}
                  </p>
                </article>
              );
            })}
          </div>
        </section>
      </div>
    </AppShell>
  );
}
