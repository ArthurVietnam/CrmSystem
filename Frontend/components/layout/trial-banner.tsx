"use client"

import { useEffect, useRef } from "react"
import Link from "next/link"
import { AlertTriangle } from "@tidiui/icons/react/alert-triangle"
import { Button } from "@/components/ui/button"
import { JiggiClock, JiggiMail } from "@/components/icons/jiggicons"
import { useSubscription } from "@/lib/context/subscription-context"
import { trackEvent } from "@/lib/analytics/posthog"
import { CONTACT_EMAIL } from "@/lib/i18n/config"
import { useLanguage } from "@/lib/i18n/language-context"
import { PLANS_COPY, getPlanKey } from "@/lib/i18n/plans-copy"

export function TrialBanner({ portal = "company" }: { portal?: "company" | "user" }) {
  const { app, locale } = useLanguage()
  const plansCopy = PLANS_COPY[locale]
  const { company, isFree, isExpired } = useSubscription()
  const trackedExpiredRef = useRef(false)

  useEffect(() => {
    if (!company?.SubscriptionEnd || !isExpired || trackedExpiredRef.current) return
    trackedExpiredRef.current = true
    const diffMs = new Date(company.SubscriptionEnd).getTime() - Date.now()
    trackEvent("trial_expired_seen", {
      plan: getPlanKey(company.Subscribe),
      is_trial: isFree,
      portal,
      days_overdue: Math.abs(Math.floor(diffMs / (1000 * 60 * 60 * 24))),
    })
  }, [company, isExpired, isFree, portal])

  if (!company?.SubscriptionEnd) return null

  const diffMs = new Date(company.SubscriptionEnd).getTime() - Date.now()
  const daysLeft = Math.ceil(diffMs / (1000 * 60 * 60 * 24))
  const planName = plansCopy.plans[getPlanKey(company.Subscribe)].name
  const mailHref = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(
    isFree ? app.trial.emailSubject : plansCopy.contactSubject(planName),
  )}`

  // Hide active countdown for employees and for active paid (Basic / Pro) plans.
  if (!isExpired && (portal === "user" || !isFree)) return null

  if (isExpired) {
    return (
      <div className="mb-6 flex flex-col gap-3 rounded-xl border border-[#ebd09c] bg-[#fef6e4] p-4 text-sm sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <AlertTriangle size={20} finish="duotone" className="mt-0.5 shrink-0 text-[#b45309]" />
          <div>
            <p className="font-semibold text-[#78350f]">
              {isFree ? app.trial.expiredTitle : plansCopy.planExpiredTitle(planName)}
            </p>
            <p className="mt-0.5 text-[#92400e]">
              {isFree ? app.trial.expiredText : plansCopy.planExpiredNotice(planName)}
            </p>
          </div>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {portal === "company" && (
            <Button size="sm" variant="outline" asChild className="border-[#d9b56f] bg-white text-[#78350f] hover:bg-[#fcf0d5]">
              <Link href="/company/profile#plans">{plansCopy.viewPlansLink}</Link>
            </Button>
          )}
          <Button size="sm" asChild className="bg-[#b45309] text-white hover:bg-[#92400e]">
            <a href={mailHref} onClick={() => trackEvent("trial_banner_email_clicked", { expired: true, portal })}>
              <JiggiMail className="h-4 w-4" />
              {app.trial.extendButton}
            </a>
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--brand-soft-border)] bg-[var(--brand-soft)] px-4 py-2.5 text-sm">
      <div className="flex flex-wrap items-center gap-2 text-[var(--brand-deep)]">
        <JiggiClock className="h-4 w-4 shrink-0 text-[var(--brand)]" />
        <span className="font-semibold">{app.trial.activeTitle}</span>
        <span className="text-[var(--brand)]">· {app.trial.daysLeft(daysLeft)}</span>
      </div>
      <div className="flex items-center gap-4">
        <Link
          href="/company/profile#plans"
          className="text-xs font-semibold text-[var(--brand)] underline underline-offset-4 hover:text-[var(--brand-hover)]"
        >
          {plansCopy.viewPlansLink}
        </Link>
        <a
          href={mailHref}
          onClick={() => trackEvent("trial_banner_email_clicked", { expired: false, portal })}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--brand)] hover:text-[var(--brand-hover)]"
        >
          <JiggiMail className="h-3.5 w-3.5" />
          {CONTACT_EMAIL}
        </a>
      </div>
    </div>
  )
}
