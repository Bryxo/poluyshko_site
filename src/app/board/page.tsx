"use client";

import { Phone, Clock, Users, TreePine } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { SectionHeading, Breadcrumbs } from "@/lib/site-ui";

const PEOPLE = [
  {
    name: "Иванов Сергей Петрович",
    role: "Председатель",
    initials: "ИС",
    bio:
      "Возглавляет товарищество с 2014 года. Всегда на связи для решения ваших вопросов — от поломки водопровода до оформления участка. Живёт в Полюшке с семьёй уже 22 года, знает каждый закуток.",
    phone: "+7 (495) 740-19-87",
    phoneHref: "tel:+74957401987",
    hours: "Пн–Сб, 9:00–18:00",
    color: "bg-sage-light",
  },
  {
    name: "Петрова Анна Николаевна",
    role: "Бухгалтер",
    initials: "ПА",
    bio:
      "Поможет разобраться с квитанциями, подскажет, как оплатить через Сбербанк Онлайн без комиссии. Объяснит всё спокойно и по шагам, не стесняйтесь спрашивать — для этого она и работает.",
    phone: "+7 (495) 740-19-88",
    phoneHref: "tel:+74957401988",
    hours: "Вт, Чт, Сб, 10:00–15:00",
    color: "bg-sun-soft",
  },
  {
    name: "Соколов Михаил Андреевич",
    role: "Электрик товарищества",
    initials: "СМ",
    bio:
      "Если выбило свет, искрит розетка или нужно подключить новый прибор — Михаил Андреевич приедет и всё починит. Дежурит посменно, в экстренных случаях выезжает и ночью. Допуск 4-й группы.",
    phone: "+7 (916) 220-44-12",
    phoneHref: "tel:+79162204412",
    hours: "Круглосуточно, по вызову",
    color: "bg-sage-light",
  },
];

export default function BoardPage() {
  return (
    <AppShell>
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-12">
        <Breadcrumbs items={[{ label: "Главная", href: "/" }, { label: "Правление" }]} />
        <SectionHeading
          eyebrow="Правление СНТ"
          icon={Users}
          title="Лица, которым доверяют"
          subtitle="Наши соседи, которые взяли на себя заботу о товариществе. Каждого из них можно найти в посёлке или просто позвонить. Мы всегда рядом."
        />

        {/* Председатель — крупно сверху */}
        <article className="mt-10 bg-paper rounded-3xl overflow-hidden shadow-soft hover-lift border-2 border-sun flex flex-col lg:flex-row">
          <div className={`relative lg:w-2/5 min-h-[280px] ${PEOPLE[0].color} flex items-end justify-center`}>
            <div className="absolute top-4 left-4 rounded-full bg-sun text-pine px-4 py-1.5 font-sans text-sm font-bold">
              ★ {PEOPLE[0].role}
            </div>
            <div className="relative h-full w-full flex items-end justify-center pb-6">
              <div className="relative">
                <div className="h-28 w-28 rounded-full bg-pine/85 shadow-soft" />
                <div className="h-36 w-56 rounded-t-[5rem] bg-pine/85 -mt-6" />
                <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 font-serif text-3xl font-bold text-cream bg-pine rounded-full h-16 w-16 flex items-center justify-center shadow-soft">
                  {PEOPLE[0].initials}
                </span>
              </div>
            </div>
          </div>

          <div className="p-6 sm:p-8 flex flex-col flex-1 justify-center">
            <h3 className="font-serif text-3xl sm:text-4xl font-bold text-pine leading-tight">
              {PEOPLE[0].name}
            </h3>
            <p className="mt-2 font-sans text-lg text-pine/85 font-semibold">
              {PEOPLE[0].role} СНТ «Полюшко»
            </p>
            <p className="mt-4 font-sans text-lg text-ink/85 leading-relaxed">
              {PEOPLE[0].bio}
            </p>

            <div className="mt-6 grid sm:grid-cols-2 gap-3 border-t-2 border-soft pt-5">
              <a
                href={PEOPLE[0].phoneHref}
                className="flex items-center gap-3 font-sans text-xl font-bold text-pine hover:text-sun transition-colors whitespace-nowrap"
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-sun-soft">
                  <Phone size={22} className="text-pine" />
                </span>
                {PEOPLE[0].phone}
              </a>
              <div className="flex items-center gap-3 font-sans text-base text-ink/70 whitespace-nowrap">
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-sage-light">
                  <Clock size={22} className="text-pine" />
                </span>
                {PEOPLE[0].hours}
              </div>
            </div>
          </div>
        </article>

        {/* Остальные — 2 в ряд */}
        <div className="mt-6 grid gap-6 md:grid-cols-2">
          {PEOPLE.slice(1).map((p, i) => (
            <article
              key={i}
              className="bg-paper rounded-3xl overflow-hidden shadow-soft hover-lift border border-soft flex flex-col"
            >
              <div className={`relative h-48 ${p.color} flex items-end justify-center`}>
                <div className="absolute top-4 left-4 rounded-full bg-paper/85 px-3 py-1 font-sans text-xs font-semibold text-pine">
                  {p.role}
                </div>
                <div className="relative h-full w-full flex items-end justify-center pb-4">
                  <div className="relative">
                    <div className="h-16 w-16 rounded-full bg-pine/85 shadow-soft" />
                    <div className="h-24 w-32 rounded-t-[3rem] bg-pine/85 -mt-4" />
                    <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 font-serif text-xl font-bold text-cream bg-pine rounded-full h-11 w-11 flex items-center justify-center shadow-soft">
                      {p.initials}
                    </span>
                  </div>
                </div>
              </div>

              <div className="p-6 flex flex-col flex-1">
                <h3 className="font-serif text-2xl font-bold text-pine leading-tight">
                  {p.name}
                </h3>
                <p className="mt-3 font-sans text-base text-ink/85 leading-relaxed flex-1">
                  {p.bio}
                </p>

                <div className="mt-5 space-y-3 border-t-2 border-soft pt-4">
                  <a
                    href={p.phoneHref}
                    className="flex items-center gap-3 font-sans text-lg font-bold text-pine hover:text-sun transition-colors whitespace-nowrap"
                  >
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-sun-soft">
                      <Phone size={20} className="text-pine" />
                    </span>
                    {p.phone}
                  </a>
                  <div className="flex items-center gap-3 font-sans text-base text-ink/70 whitespace-nowrap">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-sage-light">
                      <Clock size={20} className="text-pine" />
                    </span>
                    {p.hours}
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
