import type { MetadataRoute } from "next";
import { SITE_URL } from "@/core/seo/metadata";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/dashboard/",
          "/api/",
          "/login",
          "/admin/",
          "/tenant-unavailable",
        ],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
