import type { NextConfig } from "next";
import { securityHeaders } from "./src/lib/security-headers";

const locales = ["en", "es", "fr", "de", "pt", "ja", "ko", "zh", "ar", "hi"];

const nextConfig: NextConfig = {
  images: {
    formats: ["image/avif", "image/webp"],
    imageSizes: [32, 48, 64, 96, 128, 256, 384, 450],
    qualities: [60, 75],
  },
  async headers() {
    return [{ source: "/:path*", headers: [...securityHeaders] }];
  },
  async rewrites() {
    return locales.flatMap((locale) => [
      { source: `/${locale}`, destination: "/" },
      { source: `/${locale}/:path*`, destination: "/:path*" },
    ]);
  },
};

export default nextConfig;
