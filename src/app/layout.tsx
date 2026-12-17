import type { Metadata, Viewport } from "next";
import { Inter, Noto_Naskh_Arabic } from "next/font/google";
import { headers } from "next/headers";
import { AppShell } from "@/components/shell/AppShell";
import { dictionaries } from "@/i18n/dictionaries";
import { htmlLang, isLocale, locales, textDirection } from "@/i18n/locales";
import { alternatesFor, barePath, documentTitle, localizedUrl, openGraphLocale, siteOrigin } from "@/lib/seo";
import { keywordsFor } from "@/lib/seo-keywords";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const naskh = Noto_Naskh_Arabic({ subsets: ["arabic"], weight: ["400", "600"], variable: "--font-naskh" });

export async function generateMetadata(): Promise<Metadata> {
  const headerStore = await headers();
  const requested = headerStore.get("x-locale");
  const locale = isLocale(requested) ? requested : "en";
  const copy = dictionaries[locale];
  const path = barePath(headerStore.get("x-pathname") ?? `/${locale}`);
  const title = documentTitle(copy, path);
  const url = localizedUrl(locale, path);
  return {
    metadataBase: new URL(siteOrigin()),
    title,
    description: copy.metaDescription,
    keywords: keywordsFor(locale),
    manifest: `/${locale}/webmanifest`,
    alternates: {
      canonical: url,
      languages: alternatesFor(path),
    },
    openGraph: {
      type: "website",
      url,
      title,
      description: copy.metaDescription,
      siteName: "GymFlow",
      locale: openGraphLocale(locale),
      alternateLocale: locales.filter((item) => item !== locale).map(openGraphLocale),
      images: [{ url: "/icon-512.png", width: 512, height: 512, alt: "GymFlow" }],
    },
    twitter: {
      card: "summary",
      title,
      description: copy.metaDescription,
      images: ["/icon-512.png"],
    },
    icons: {
      icon: [
        { url: "/favicon.ico", sizes: "32x32" },
        { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
        { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
      ],
      apple: [{ url: "/icon-180.png", sizes: "180x180", type: "image/png" }],
    },
    appleWebApp: {
      capable: true,
      statusBarStyle: "black-translucent",
      title: "GymFlow",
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
    <html lang={htmlLang(locale)} dir={textDirection(locale)} className={`${inter.variable} ${naskh.variable}`}>
      <body className="antialiased bg-graphite text-ink tabular-nums">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
