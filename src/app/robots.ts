import type { MetadataRoute } from "next";
import { siteOrigin } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  const base = siteOrigin();
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/settings", "/onboarding", "/api/"],
      },
      {
        userAgent: "GPTBot",
        allow: ["/", "/llms.txt", "/en", "/ar", "/ja", "/es", "/de"],
      },
      {
        userAgent: "ChatGPT-User",
        allow: ["/", "/llms.txt", "/en", "/ar"],
      },
      {
        userAgent: "PerplexityBot",
        allow: ["/", "/llms.txt", "/en", "/ar"],
      },
    ],
    sitemap: `${base}/sitemap.xml`,
  };
}
