"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { AlertTriangle } from "@tidiui/icons/react/alert-triangle"
import { JiggiClock, JiggiMail } from "@/components/icons/jiggicons"
import { Button } from "@/components/ui/button"
import { companyApi } from "@/lib/api/company"
import { trackEvent } from "@/lib/analytics/posthog"
import { CONTACT_EMAIL } from "@/lib/i18n/config"
import { useLanguage } from "@/lib/i18n/language-context"
import { PLANS_COPY, getPlanKey } from "@/lib/i18n/plans-copy"
import { Subscribes, type CompanyReadDto } from "@/lib/types/dtos"

export function TrialBanner() {
  const { app, locale } = useLanguage()
  const plansCopy = PLANS_COPY[locale]
  const [company, setCompany] = useState<CompanyReadDto | null>(null)
  const trackedExpiredRef = useRef(false)

  useEffect(() => {
    let active = true
    companyApi
      .getMyCompany()
      .then((data) => {
        if (!active || !data?.SubscriptionEnd) return
        setCompany(data)
        const diffMs = new Date(data.SubscriptionEnd).getTime() - Date.now()
        if (diffMs <= 0 && !trackedExpiredRef.current) {
          trackedExpiredRef.current = true
          trackEvent("trial_expired_seen", {
            plan: getPlanKey(data.Subscribe),
            days_overdue: Math.abs(Math.floor(diffMs / (1000 * 60 * 60 * 24))),
          })
        }
      })
      .catch(() => {
        // Ignore here; individual pages handle API errors
      })
    return () => {
      active = false
    }
  }, [])

  if (!company?.SubscriptionEnd) return null

  const endDate = new Date(company.SubscriptionEnd)
  const diffMs = endDate.getTime() - Date.now()
  const daysLeft = Math.ceil(diffMs / (1000 * 60 * 60 * 24))
  const isExpired = diffMs <= 0
  const isFree = company.Subscribe === Subscribes.Free
  const planName = plansCopy.plans[getPlanKey(company.Subscribe)].name
  const mailHref = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(app.trial.emailSubject)}`

  // Hide the trial banner for active non-Free (Basic / Pro) subscriptions.
  if (!isFree && !isExpired) return null

  if (isExpired) {
    return (
      <div className="mb-6 flex flex-col gap-3 rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 text-sm sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <AlertTriangle size={20} finish="duotone" className="mt-0.5 shrink-0 text-amber-400" />
          <div>
            <p className="font-semibold text-amber-200">
              {isFree ? app.trial.expiredTitle : `${planName} — ${app.companyProfile.statusExpired}`}
            </p>
            <p className="mt-0.5 text-amber-100/80">
              {isFree ? app.trial.expiredText : plansCopy.planExpiredNotice(planName)}
            </p>
          </div>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <Button size="sm" variant="outline" asChild className="border-amber-400/40 bg-transparent text-amber-100">
            <Link href="/company/profile#plans">{plansCopy.viewPlansLink}</Link>
          </Button>
          <Button size="sm" asChild className="bg-amber-500 text-zinc-950 hover:bg-amber-400">
            <a href={mailHref} onClick={() => trackEvent("trial_banner_email_clicked", { expired: true })}>
              <JiggiMail className="h-4 w-4" />
              {app.trial.extendButton}
            </a>
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-500/25 bg-emerald-500/[0.06] px-4 py-2.5 text-sm">
      <div className="flex flex-wrap items-center gap-2 text-emerald-200">
        <JiggiClock className="h-4 w-4 shrink-0 text-emerald-400" />
        <span className="font-medium">{app.trial.activeTitle}</span>
        <span className="text-emerald-300/80">· {app.trial.daysLeft(daysLeft)}</span>
      </div>
      <div className="flex items-center gap-4">
        <Link
          href="/company/profile#plans"
          className="text-xs font-medium text-emerald-300 underline underline-offset-4 hover:text-emerald-200"
        >
          {plansCopy.viewPlansLink}
        </Link>
        <a
          href={mailHref}
          onClick={() => trackEvent("trial_banner_email_clicked", { expired: false })}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-300 hover:text-emerald-200"
        >
          <JiggiMail className="h-3.5 w-3.5" />
          {CONTACT_EMAIL}
        </a>
      </div>
    </div>
  )
}
