"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { ArrowLeft } from "@tidiui/icons/react/arrow-left"
import { Shield } from "@tidiui/icons/react/shield"
import { BrandMark } from "@/components/brand-mark"
import { JiggiMail } from "@/components/icons/jiggicons"
import { Button } from "@/components/ui/button"
import { LanguageSwitcher } from "@/components/language-switcher"
import {
  CONSENT_EVENT_NAME,
  getAnalyticsConsent,
  setAnalyticsConsent,
  type AnalyticsConsent,
} from "@/lib/analytics/consent"
import { CONTACT_EMAIL, LOCALE_META } from "@/lib/i18n/config"
import { LEGAL_COPY } from "@/lib/i18n/legal-copy"
import { useLanguage } from "@/lib/i18n/language-context"

export function LegalDocument({ type }: { type: "privacy" | "terms" }) {
  const { locale, app } = useLanguage()
  const legal = LEGAL_COPY[locale]
  const doc = legal[type]
  const [consent, setConsent] = useState<AnalyticsConsent>(null)

  useEffect(() => {
    setConsent(getAnalyticsConsent())
    const onChange = (event: Event) => {
      const custom = event as CustomEvent<AnalyticsConsent>
      setConsent(custom.detail)
    }
    window.addEventListener(CONSENT_EVENT_NAME, onChange)
    return () => window.removeEventListener(CONSENT_EVENT_NAME, onChange)
  }, [])

  const homeHref = LOCALE_META[locale].landingPath
  const otherHref = type === "privacy" ? "/terms" : "/privacy"
  const otherLabel = type === "privacy" ? legal.otherDocTermsLabel : legal.otherDocPrivacyLabel
  const statusText =
    consent === "granted"
      ? legal.cookieBanner.statusGranted
      : consent === "denied"
        ? legal.cookieBanner.statusDenied
        : legal.cookieBanner.statusUnset

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-30 border-b border-border/70 bg-background/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <Link href={homeHref} className="group flex items-center gap-2.5" aria-label={app.common.brandName}>
            <BrandMark size="md" />
            <span className="text-base font-semibold tracking-tight">{app.common.brandName}</span>
          </Link>
          <div className="flex items-center gap-3">
            <LanguageSwitcher compact />
            <Button variant="ghost" size="sm" asChild className="hidden sm:inline-flex">
              <Link href={homeHref}>
                <ArrowLeft size={16} />
                {legal.backHomeLabel}
              </Link>
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16">
        <div className="enter-rise mb-10">
          <div className="inline-flex items-center gap-2 rounded-full border border-border/80 bg-card px-3 py-1 text-xs font-medium text-emerald-300">
            <Shield size={14} finish="duotone" />
            <span>{doc.badge}</span>
          </div>
          <h1 className="mt-4 text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
            {doc.pageTitle}
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {doc.updatedLabel}: {doc.updatedDate}
          </p>
          <p className="mt-6 max-w-[70ch] text-pretty text-base leading-7 text-muted-foreground">{doc.intro}</p>
        </div>

        <div className="divide-y divide-border/70 border-y border-border/70">
          {doc.sections.map((section) => (
            <section key={section.title} className="py-7">
              <h2 className="text-lg font-semibold tracking-tight">{section.title}</h2>
              <div className="mt-3 max-w-[72ch] space-y-3 text-sm leading-7 text-muted-foreground sm:text-base">
                {section.paragraphs.map((p) => (
                  <p key={p}>{p}</p>
                ))}
                {section.bullets && (
                  <ul className="list-disc space-y-2 pl-5">
                    {section.bullets.map((b) => (
                      <li key={b}>{b}</li>
                    ))}
                  </ul>
                )}
              </div>
            </section>
          ))}
        </div>

        <div className="mt-8 space-y-6">
          {type === "privacy" && (
            <section className="surface-card rounded-2xl border border-border/80 bg-card p-6">
              <h2 className="text-lg font-semibold tracking-tight">{legal.cookieBanner.settingsLabel}</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                {legal.cookieBanner.statusLabel}{" "}
                <span className="font-medium text-foreground">{statusText}</span>
              </p>
              <div className="mt-4 flex flex-wrap gap-3">
                <Button
                  size="sm"
                  onClick={() => setAnalyticsConsent("granted")}
                  disabled={consent === "granted"}
                >
                  {legal.cookieBanner.enableButton}
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setAnalyticsConsent("denied")}
                  disabled={consent === "denied"}
                >
                  {legal.cookieBanner.revokeButton}
                </Button>
              </div>
            </section>
          )}

          <section className="rounded-2xl border border-emerald-500/30 bg-emerald-500/[0.04] p-6">
            <h2 className="text-lg font-semibold tracking-tight">{doc.contactTitle}</h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">{doc.contactText}</p>
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="mt-3 inline-flex items-center gap-2 text-sm font-medium text-emerald-400 hover:text-emerald-300"
            >
              <JiggiMail className="h-4 w-4" />
              {CONTACT_EMAIL}
            </a>
          </section>
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-border/70 pt-6 text-sm text-muted-foreground">
          <Link href={homeHref} className="inline-flex items-center gap-1.5 transition-colors hover:text-foreground">
            <ArrowLeft size={16} />
            {legal.backHomeLabel}
          </Link>
          <Link href={otherHref} className="font-medium text-emerald-400 hover:text-emerald-300">
            {otherLabel}
          </Link>
        </div>
      </main>
    </div>
  )
}
