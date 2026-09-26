import type { NextConfig } from "next";

const locales = ["en", "es", "fr", "de", "pt", "ja", "ko", "zh", "ar", "hi"];

const nextConfig: NextConfig = {
  async rewrites() {
    return locales.flatMap((locale) => [
      { source: `/${locale}`, destination: "/" },
      { source: `/${locale}/:path*`, destination: "/:path*" },
    ]);
  },
};

export default nextConfig;
