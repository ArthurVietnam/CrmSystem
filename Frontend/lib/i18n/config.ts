export type Locale = "ru" | "ro" | "en"

export const LOCALES: readonly Locale[] = ["ru", "ro", "en"] as const

export const DEFAULT_LOCALE: Locale = "ru"

export const LOCALE_COOKIE = "crm_lang"

export const CONTACT_EMAIL = "gera.gde.dom@list.ru"

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://muntyandev.ru").replace(/\/+$/, "")

export interface LocaleMeta {
  code: Locale
  shortLabel: string
  nativeName: string
  htmlLang: string
  hreflang: string
  ogLocale: string
  intlLocale: string
  landingPath: string
}

export const LOCALE_META: Record<Locale, LocaleMeta> = {
  ru: {
    code: "ru",
    shortLabel: "RU",
    nativeName: "Русский",
    htmlLang: "ru",
    hreflang: "ru-MD",
    ogLocale: "ru_MD",
    intlLocale: "ru-RU",
    landingPath: "/",
  },
  ro: {
    code: "ro",
    shortLabel: "RO",
    nativeName: "Română",
    htmlLang: "ro",
    hreflang: "ro-MD",
    ogLocale: "ro_MD",
    intlLocale: "ro-RO",
    landingPath: "/ro",
  },
  en: {
    code: "en",
    shortLabel: "EN",
    nativeName: "English",
    htmlLang: "en",
    hreflang: "en",
    ogLocale: "en_US",
    intlLocale: "en-US",
    landingPath: "/en",
  },
}

export function isValidLocale(value: string | undefined | null): value is Locale {
  return value === "ru" || value === "ro" || value === "en"
}

export function normalizeLocale(value: string | undefined | null): Locale {
  return isValidLocale(value) ? value : DEFAULT_LOCALE
}
