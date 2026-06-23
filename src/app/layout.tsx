import type { Metadata } from "next";
import { PT_Serif, Open_Sans } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { AccessibilityProvider } from "@/lib/accessibility";
import { AuthProvider } from "@/lib/auth-context";

const ptSerif = PT_Serif({
  variable: "--font-pt-serif",
  subsets: ["latin", "cyrillic"],
  weight: ["400", "700"],
  display: "swap",
});

const openSans = Open_Sans({
  variable: "--font-open-sans",
  subsets: ["latin", "latin-ext", "cyrillic"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "СНТ «Полюшко» — пространство для жизни, отдыха и семейных традиций",
  description:
    "Официальный сайт садоводческого некоммерческого товарищества «Полюшко». Свежие новости, документы, контакты правления. Тёплый сайт для дачников.",
  keywords: [
    "СНТ Полюшко",
    "садоводческое товарищество",
    "дача",
    "новости СНТ",
    "правление СНТ",
    "оплата взносов",
  ],
  authors: [{ name: "Правление СНТ «Полюшко»" }],
  openGraph: {
    title: "СНТ «Полюшко» — пространство для жизни, отдыха и семейных традиций",
    description:
      "Свежие новости, полезные документы и контакты правления. Тёплый сайт для дачников любого возраста.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ru" data-scroll-behavior="smooth">
      <body
        className={`${ptSerif.variable} ${openSans.variable} antialiased bg-background text-foreground`}
      >
        <AuthProvider>
          <AccessibilityProvider>
            {children}
            <Toaster />
          </AccessibilityProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
