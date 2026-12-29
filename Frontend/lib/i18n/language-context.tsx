"use client"

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react"
import { APP_COPY, type AppCopy } from "./app-copy"
import { DEFAULT_LOCALE, LOCALE_COOKIE, LOCALE_META, isValidLocale, type Locale } from "./config"
import { LANDING_COPY, type LandingCopy } from "./landing-copy"

interface LanguageContextValue {
  locale: Locale
  setLocale: (next: Locale) => void
  intlLocale: string
  landing: LandingCopy
  app: AppCopy
}

const LanguageContext = createContext<LanguageContextValue | undefined>(undefined)

function persistLocale(locale: Locale) {
  if (typeof window === "undefined") return
  try {
    localStorage.setItem(LOCALE_COOKIE, locale)
  } catch {
    // ignore storage quota / privacy mode errors
  }
  const secureFlag = window.location.protocol === "https:" ? "; Secure" : ""
  document.cookie = `${LOCALE_COOKIE}=${locale}; path=/; max-age=31536000; SameSite=Lax${secureFlag}`
  document.documentElement.lang = LOCALE_META[locale].htmlLang
}

export function LanguageProvider({
  children,
  initialLocale = DEFAULT_LOCALE,
}: {
  children: ReactNode
  initialLocale?: Locale
}) {
  const [locale, setLocaleState] = useState<Locale>(initialLocale)

  useEffect(() => {
    try {
      const saved = localStorage.getItem(LOCALE_COOKIE)
      const pathname = window.location.pathname
      const isExplicitLocaleLanding = pathname === "/" || pathname === "/ro" || pathname === "/en"
      if (isValidLocale(saved) && saved !== initialLocale && !isExplicitLocaleLanding) {
        setLocaleState(saved)
        document.documentElement.lang = LOCALE_META[saved].htmlLang
        return
      }
    } catch {
      // ignore storage errors
    }
    document.documentElement.lang = LOCALE_META[initialLocale].htmlLang
  }, [initialLocale])

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next)
    persistLocale(next)
  }, [])

  const value: LanguageContextValue = {
    locale,
    setLocale,
    intlLocale: LOCALE_META[locale].intlLocale,
    landing: LANDING_COPY[locale],
    app: APP_COPY[locale],
  }

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}

export function useLanguage() {
  const context = useContext(LanguageContext)
  if (!context) {
    throw new Error("useLanguage must be used within a LanguageProvider")
  }
  return context
}
