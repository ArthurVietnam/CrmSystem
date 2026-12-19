"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Cookie } from "lucide-react"
import { Button } from "@/components/ui/button"
import { getAnalyticsConsent, setAnalyticsConsent, CONSENT_EVENT_NAME } from "@/lib/analytics/consent"
import { LEGAL_COPY } from "@/lib/i18n/legal-copy"
import { useLanguage } from "@/lib/i18n/language-context"

export function CookieBanner() {
  const { locale } = useLanguage()
  const copy = LEGAL_COPY[locale].cookieBanner
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    setVisible(getAnalyticsConsent() === null)

    const onConsentChange = () => setVisible(false)
    window.addEventListener(CONSENT_EVENT_NAME, onConsentChange)
    return () => window.removeEventListener(CONSENT_EVENT_NAME, onConsentChange)
  }, [])

  if (!visible) return null

  return (
    <div
      role="dialog"
      aria-live="polite"
      aria-label={copy.title}
      className="fixed inset-x-4 bottom-4 z-50 mx-auto max-w-2xl rounded-2xl border border-border/90 bg-card/95 p-4 shadow-2xl shadow-black/50 backdrop-blur sm:p-5"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400">
            <Cookie className="h-4 w-4" aria-hidden="true" />
          </span>
          <div className="text-xs leading-5 text-muted-foreground sm:text-sm">
            <p className="font-semibold text-foreground">{copy.title}</p>
            <p className="mt-1">
              {copy.description}{" "}
              <Link href="/privacy" className="text-emerald-400 underline underline-offset-4 hover:text-emerald-300">
                {copy.privacyLink}
              </Link>
              .
            </p>
          </div>
        </div>

        <div className="flex shrink-0 flex-col gap-2 sm:flex-row">
          <Button variant="outline" size="sm" onClick={() => setAnalyticsConsent("denied")}>
            {copy.decline}
          </Button>
          <Button
            size="sm"
            className="bg-emerald-500 text-zinc-950 hover:bg-emerald-400"
            onClick={() => setAnalyticsConsent("granted")}
          >
            {copy.accept}
          </Button>
        </div>
      </div>
    </div>
  )
}
