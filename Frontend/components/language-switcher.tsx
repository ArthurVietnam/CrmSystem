"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { JiggiGlobe } from "@/components/icons/jiggicons"
import { cn } from "@/lib/utils"
import { LOCALES, LOCALE_META, type Locale } from "@/lib/i18n/config"
import { useLanguage } from "@/lib/i18n/language-context"
import { trackEvent } from "@/lib/analytics/posthog"

interface LanguageSwitcherProps {
  mode?: "state" | "route"
  activeLocale?: Locale
  routeOverrides?: Partial<Record<Locale, string>>
  compact?: boolean
  className?: string
}

export function LanguageSwitcher({
  mode = "state",
  activeLocale,
  routeOverrides,
  compact = false,
  className,
}: LanguageSwitcherProps) {
  const router = useRouter()
  const { locale, setLocale, app } = useLanguage()
  const current = activeLocale ?? locale

  const handleSelect = (next: Locale) => {
    if (next !== current) {
      trackEvent("language_switched", { from: current, to: next, surface: mode })
    }
    setLocale(next)
    if (mode === "route") {
      router.push(routeOverrides?.[next] ?? LOCALE_META[next].landingPath)
    }
  }

  return (
    <div
      role="group"
      aria-label={app.common.languageLabel}
      className={cn(
        "inline-flex items-center gap-0.5 rounded-full border border-border/80 bg-card/80 p-0.5 backdrop-blur-sm",
        className,
      )}
    >
      {!compact && <JiggiGlobe className="ml-2 mr-1 h-3.5 w-3.5 shrink-0 text-muted-foreground" />}
      {LOCALES.map((code) => {
        const meta = LOCALE_META[code]
        const isActive = current === code
        return (
          <button
            key={code}
            type="button"
            onClick={() => handleSelect(code)}
            aria-pressed={isActive}
            aria-label={meta.nativeName}
            title={meta.nativeName}
            className={cn(
              "pressable rounded-full px-2.5 py-1 text-xs font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              isActive
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          >
            {meta.shortLabel}
          </button>
        )
      })}
    </div>
  )
}

export function LocaleSync({ locale }: { locale: Locale }) {
  const { setLocale } = useLanguage()

  useEffect(() => {
    setLocale(locale)
  }, [locale, setLocale])

  return null
}
