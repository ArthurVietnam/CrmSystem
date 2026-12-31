import type { MetadataRoute } from "next"
import { SITE_URL } from "@/lib/i18n/config"

const LAST_MODIFIED = new Date("2026-12-31T00:00:00Z")

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = LAST_MODIFIED
  const languageAlternates = {
    languages: {
      "ru-MD": `${SITE_URL}/`,
      "ro-MD": `${SITE_URL}/ro`,
      en: `${SITE_URL}/en`,
      "x-default": `${SITE_URL}/`,
    },
  }

  return [
    {
      url: `${SITE_URL}/`,
      lastModified,
      changeFrequency: "weekly",
      priority: 1,
      alternates: languageAlternates,
    },
    {
      url: `${SITE_URL}/ro`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.95,
      alternates: languageAlternates,
    },
    {
      url: `${SITE_URL}/en`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.9,
      alternates: languageAlternates,
    },
    {
      url: `${SITE_URL}/crm-pmr`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.95,
      alternates: {
        languages: {
          "ru-MD": `${SITE_URL}/crm-pmr`,
          "ro-MD": `${SITE_URL}/ro/crm-pridnestrovie`,
          "x-default": `${SITE_URL}/crm-pmr`,
        },
      },
    },
    {
      url: `${SITE_URL}/ro/crm-pridnestrovie`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.9,
      alternates: {
        languages: {
          "ru-MD": `${SITE_URL}/crm-pmr`,
          "ro-MD": `${SITE_URL}/ro/crm-pridnestrovie`,
          "x-default": `${SITE_URL}/crm-pmr`,
        },
      },
    },
    {
      url: `${SITE_URL}/dlya-salona-krasoty`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.85,
    },
    {
      url: `${SITE_URL}/dlya-avtoservisa`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.85,
    },
    {
      url: `${SITE_URL}/register/company`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: `${SITE_URL}/login`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.3,
    },
    {
      url: `${SITE_URL}/privacy`,
      lastModified,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${SITE_URL}/terms`,
      lastModified,
      changeFrequency: "yearly",
      priority: 0.3,
    },
  ]
}
