"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { ArrowLeft } from "@tidiui/icons/react/arrow-left"
import { Shield } from "@tidiui/icons/react/shield"
import { Button } from "@/components/ui/button"
import { BrandMark } from "@/components/brand-mark"
import { JiggiMail } from "@/components/icons/jiggicons"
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
    <div className="min-h-screen bg-white text-[var(--ink)]">
      <header className="sticky top-0 z-30 border-b border-[var(--rule)] bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <Link href={homeHref} className="group flex items-center gap-2.5" aria-label={app.common.brandName}>
            <BrandMark size="md" />
            <span className="font-display text-base font-semibold tracking-tight">{app.common.brandName}</span>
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
          <div className="inline-flex items-center gap-2 rounded-full border border-[var(--brand-soft-border)] bg-[var(--brand-soft)] px-3 py-1 text-xs font-semibold text-[var(--brand)]">
            <Shield size={14} finish="duotone" />
            <span>{doc.badge}</span>
          </div>
          <h1 className="font-display mt-4 text-balance text-3xl font-semibold tracking-tight text-[var(--ink)] sm:text-4xl">
            {doc.pageTitle}
          </h1>
          <p className="mt-2 text-sm text-[var(--ink-muted)]">
            {doc.updatedLabel}: {doc.updatedDate}
          </p>
          <p className="mt-6 max-w-[70ch] text-pretty text-base leading-7 text-[var(--ink-secondary)]">
            {doc.intro}
          </p>
        </div>

        <div className="divide-y divide-[var(--rule)] border-y border-[var(--rule)]">
          {doc.sections.map((section) => (
            <section key={section.title} className="py-7">
              <h2 className="font-display text-lg font-semibold tracking-tight text-[var(--ink)]">
                {section.title}
              </h2>
              <div className="mt-3 max-w-[72ch] space-y-3 text-sm leading-7 text-[var(--ink-secondary)] sm:text-[15px]">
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
            <section className="rounded-2xl border border-[var(--rule)] bg-[var(--surface-band)] p-6">
              <h2 className="font-display text-lg font-semibold tracking-tight text-[var(--ink)]">
                {legal.cookieBanner.settingsLabel}
              </h2>
              <p className="mt-2 text-sm text-[var(--ink-secondary)]">
                {legal.cookieBanner.statusLabel}{" "}
                <span className="font-semibold text-[var(--ink)]">{statusText}</span>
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

          <section className="rounded-2xl border border-[var(--brand-soft-border)] bg-[var(--brand-soft)] p-6">
            <h2 className="font-display text-lg font-semibold tracking-tight text-[var(--ink)]">
              {doc.contactTitle}
            </h2>
            <p className="mt-2 text-sm leading-6 text-[var(--ink-secondary)]">{doc.contactText}</p>
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-[var(--brand)] hover:text-[var(--brand-hover)]"
            >
              <JiggiMail className="h-4 w-4" />
              {CONTACT_EMAIL}
            </a>
          </section>
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--rule)] pt-6 text-sm text-[var(--ink-secondary)]">
          <Link href={homeHref} className="inline-flex items-center gap-1.5 hover:text-[var(--ink)]">
            <ArrowLeft size={16} />
            {legal.backHomeLabel}
          </Link>
          <Link href={otherHref} className="font-semibold text-[var(--brand)] hover:text-[var(--brand-hover)]">
            {otherLabel}
          </Link>
        </div>
      </main>
    </div>
  )
}
