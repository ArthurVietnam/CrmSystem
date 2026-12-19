"use client"

import { useEffect, useRef, useState } from "react"
import { AlertTriangle, Clock, Mail } from "lucide-react"
import { Button } from "@/components/ui/button"
import { companyApi } from "@/lib/api/company"
import { trackEvent } from "@/lib/analytics/posthog"
import { CONTACT_EMAIL } from "@/lib/i18n/config"
import { useLanguage } from "@/lib/i18n/language-context"

export function TrialBanner() {
  const { app } = useLanguage()
  const [subscriptionEnd, setSubscriptionEnd] = useState<string | null>(null)
  const trackedExpiredRef = useRef(false)

  useEffect(() => {
    let active = true
    companyApi
      .getMyCompany()
      .then((company) => {
        if (active && company?.SubscriptionEnd) {
          setSubscriptionEnd(company.SubscriptionEnd)
          const diffMs = new Date(company.SubscriptionEnd).getTime() - Date.now()
          if (diffMs <= 0 && !trackedExpiredRef.current) {
            trackedExpiredRef.current = true
            trackEvent("trial_expired_seen", {
              days_overdue: Math.abs(Math.floor(diffMs / (1000 * 60 * 60 * 24))),
            })
          }
        }
      })
      .catch(() => {
        // Ignore here; individual pages handle API errors
      })
    return () => {
      active = false
    }
  }, [])

  if (!subscriptionEnd) return null

  const endDate = new Date(subscriptionEnd)
  const diffMs = endDate.getTime() - Date.now()
  const daysLeft = Math.ceil(diffMs / (1000 * 60 * 60 * 24))
  const isExpired = diffMs <= 0
  const mailHref = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(app.trial.emailSubject)}`

  if (isExpired) {
    return (
      <div className="mb-6 flex flex-col gap-3 rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 text-sm sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" aria-hidden="true" />
          <div>
            <p className="font-semibold text-amber-200">{app.trial.expiredTitle}</p>
            <p className="mt-0.5 text-amber-100/80">{app.trial.expiredText}</p>
          </div>
        </div>
        <Button size="sm" asChild className="shrink-0 bg-amber-500 text-zinc-950 hover:bg-amber-400">
          <a
            href={mailHref}
            onClick={() => trackEvent("trial_banner_email_clicked", { expired: true })}
          >
            <Mail className="mr-2 h-4 w-4" aria-hidden="true" />
            {app.trial.extendButton}
          </a>
        </Button>
      </div>
    )
  }

  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-500/25 bg-emerald-500/[0.06] px-4 py-2.5 text-sm">
      <div className="flex items-center gap-2 text-emerald-200">
        <Clock className="h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
        <span className="font-medium">{app.trial.activeTitle}</span>
        <span className="text-emerald-300/80">· {app.trial.daysLeft(daysLeft)}</span>
      </div>
      <a
        href={mailHref}
        onClick={() => trackEvent("trial_banner_email_clicked", { expired: false })}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-300 hover:text-emerald-200"
      >
        <Mail className="h-3.5 w-3.5" aria-hidden="true" />
        {CONTACT_EMAIL}
      </a>
    </div>
  )
}
