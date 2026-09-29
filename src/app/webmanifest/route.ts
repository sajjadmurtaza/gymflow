import { headers } from "next/headers";
import { dictionaries } from "@/i18n/dictionaries";
import { isLocale, textDirection } from "@/i18n/locales";

export async function GET() {
  const headerStore = await headers();
  const requested = headerStore.get("x-locale");
  const locale = isLocale(requested) ? requested : "en";
  const copy = dictionaries[locale];
  return Response.json({
    name: copy.metaTitle,
    short_name: "GymFlow",
    description: copy.metaDescription,
    start_url: `/${locale}`,
    display: "standalone",
    background_color: "#0D0F12",
    theme_color: "#0D0F12",
    lang: locale,
    dir: textDirection(locale),
    orientation: "portrait",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  });
}
