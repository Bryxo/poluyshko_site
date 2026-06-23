"use client";

import { useAccessibility } from "@/lib/accessibility";
import { Plus, Minus, Eye, RotateCcw, X } from "lucide-react";

/* Плавающий виджет доступности с понятными подписями. */
export function AccessibilityWidget() {
  const { theme, fontSize, bumpFontUp, bumpFontDown, toggleTheme, setTheme, setFontSize } =
    useAccessibility();

  const isHC = theme === "high-contrast";

  const reset = () => {
    setTheme("warm");
    setFontSize("normal");
  };

  const fontLabel =
    fontSize === "normal" ? "18 px" : fontSize === "large" ? "20 px" : "24 px";

  return (
    <div
      className="fixed z-50 bottom-4 right-4 w-[280px] sm:w-[300px] rounded-3xl bg-paper border-2 border-soft shadow-soft-lg p-4"
      role="region"
      aria-label="Настройки доступности"
    >
      {/* Заголовок + индикатор */}
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-serif text-base font-bold text-pine leading-none">
          Настройки сайта
        </h3>
        {isHC && (
          <span className="rounded-full bg-[#ffe500] text-black px-2 py-0.5 font-sans text-[10px] font-bold">
            HIGH CONTRAST
          </span>
        )}
      </div>

      {/* Размер шрифта */}
      <div className="mb-3">
        <div className="font-sans text-xs font-semibold text-ink/60 uppercase tracking-wide mb-2">
          Размер шрифта
        </div>
        <div className="flex items-stretch gap-2">
          <button
            onClick={bumpFontDown}
            disabled={fontSize === "normal"}
            aria-label="Уменьшить размер шрифта"
            className="flex flex-1 flex-col items-center justify-center gap-0.5 rounded-xl bg-sage-light py-2 px-1 hover:bg-sun-soft transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Minus size={20} strokeWidth={2.5} className="text-pine" />
            <span className="font-sans text-[11px] font-bold text-pine leading-none">
              Меньше
            </span>
          </button>
          <div className="flex flex-col items-center justify-center px-3 min-w-[60px] rounded-xl bg-cream border border-soft">
            <span className="font-serif text-base font-bold text-pine leading-none">
              {fontLabel}
            </span>
            <span className="font-sans text-[10px] text-ink/60 leading-none mt-0.5">
              сейчас
            </span>
          </div>
          <button
            onClick={bumpFontUp}
            disabled={fontSize === "xl"}
            aria-label="Увеличить размер шрифта"
            className="flex flex-1 flex-col items-center justify-center gap-0.5 rounded-xl bg-sage-light py-2 px-1 hover:bg-sun-soft transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Plus size={20} strokeWidth={2.5} className="text-pine" />
            <span className="font-sans text-[11px] font-bold text-pine leading-none">
              Больше
            </span>
          </button>
        </div>
      </div>

      {/* Разделитель */}
      <div className="divider-warm my-3" />

      {/* Версия для слабовидящих */}
      <button
        onClick={toggleTheme}
        aria-pressed={isHC}
        aria-label={
          isHC
            ? "Вернуть обычную тему"
            : "Включить версию для слабовидящих (чёрно-жёлтая тема)"
        }
        className={`w-full flex items-center gap-3 rounded-xl py-3 px-3 mb-2 transition-colors ${
          isHC
            ? "bg-[#ffe500] text-black"
            : "bg-pine text-cream hover:bg-pine-soft"
        }`}
      >
        <Eye size={22} strokeWidth={2.5} />
        <div className="flex-1 text-left">
          <div className="font-sans text-sm font-bold leading-tight">
            {isHC ? "Обычная тема" : "Для слабовидящих"}
          </div>
          <div
            className={`font-sans text-[11px] leading-tight ${
              isHC ? "text-black/70" : "text-cream/85"
            }`}
          >
            {isHC ? "тёплая зелёная" : "чёрно-жёлтая, крупнее"}
          </div>
        </div>
      </button>

      {/* Сброс */}
      <button
        onClick={reset}
        aria-label="Сбросить все настройки"
        className="w-full flex items-center gap-3 rounded-xl py-2.5 px-3 bg-cream border-2 border-soft hover:bg-sage-light transition-colors"
      >
        <RotateCcw size={20} strokeWidth={2.5} className="text-pine" />
        <span className="font-sans text-sm font-bold text-pine">
          Сбросить настройки
        </span>
        {(fontSize !== "normal" || isHC) && (
          <X size={16} className="text-pine/60 ml-auto" />
        )}
      </button>
    </div>
  );
}
