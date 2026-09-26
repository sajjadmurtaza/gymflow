import type { Metadata, Viewport } from "next";
import { Inter, Nunito } from "next/font/google";
import { headers } from "next/headers";
import { AppShell } from "@/components/shell/AppShell";
import { dictionaries } from "@/i18n/dictionaries";
import { isLocale } from "@/i18n/locales";
import { alternatesFor } from "@/lib/seo";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const nunito = Nunito({ subsets: ["latin"], variable: "--font-soft" });

export async function generateMetadata(): Promise<Metadata> {
  const headerStore = await headers();
  const requested = headerStore.get("x-locale");
  const locale = isLocale(requested) ? requested : "en";
  const copy = dictionaries[locale];
  return {
    title: copy.metaTitle,
    description: copy.metaDescription,
    manifest: "/manifest.json",
    alternates: { languages: alternatesFor("") },
    appleWebApp: {
      capable: true,
      statusBarStyle: "black-translucent",
      title: copy.metaTitle,
    },
  };
}

export const viewport: Viewport = {
  themeColor: "#0D0F12",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const headerStore = await headers();
  const requested = headerStore.get("x-locale");
  const locale = isLocale(requested) ? requested : "en";
  return (
    <html lang={locale} dir={locale === "ar" ? "rtl" : "ltr"} className={`${inter.variable} ${nunito.variable}`}>
      <body className="antialiased bg-graphite text-ink">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
