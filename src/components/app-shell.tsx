"use client";

import { useState } from "react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { AccessibilityWidget } from "@/components/accessibility-widget";
import { AdminPanel } from "@/components/admin-panel";
import { AuthModal } from "@/components/auth-modal";

interface AppShellProps {
  children: React.ReactNode;
  /** Показывать ли виджет доступности (по умолчанию true) */
  showAccessibility?: boolean;
}

/** Общая оболочка всех страниц сайта: шапка, контент, футер, плавающий виджет, админка, модалка авторизации */
export function AppShell({ children, showAccessibility = true }: AppShellProps) {
  const [adminOpen, setAdminOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[100] focus:rounded-xl focus:bg-pine focus:text-cream focus:px-4 focus:py-3 focus:font-sans focus:font-bold"
      >
        Перейти к основному содержимому
      </a>
      <div className="flex min-h-screen flex-col">
        <SiteHeader
          onOpenAdmin={() => setAdminOpen(true)}
          onOpenAuth={() => setAuthOpen(true)}
        />
        <main id="main-content" className="flex-1">
          {children}
        </main>
        <SiteFooter />
      </div>

      {showAccessibility && <AccessibilityWidget />}
      <AdminPanel
        open={adminOpen}
        onOpenChange={setAdminOpen}
        onNewsChanged={() => {
          /* страница сама перезагрузит свои данные при необходимости */
        }}
      />
      <AuthModal open={authOpen} onOpenChange={setAuthOpen} />
    </>
  );
}
