import type { MetadataRoute } from "next";
import { env } from "@/core/config/env";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = env.APP_URL.replace(/\/+$/, "");

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/dashboard/", "/admin/", "/api/"],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
