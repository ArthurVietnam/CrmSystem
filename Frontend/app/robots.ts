import type { MetadataRoute } from "next"
import { SITE_URL } from "@/lib/i18n/config"

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: [
          "/",
          "/ro",
          "/en",
          "/crm-pmr",
          "/dlya-salona-krasoty",
          "/dlya-avtoservisa",
          "/ro/crm-pridnestrovie",
          "/login",
          "/register/company",
          "/privacy",
          "/terms",
        ],
        disallow: ["/company/", "/user/", "/api/"],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  }
}
