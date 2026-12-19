"use client"

import { Check, Mail } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { CONTACT_EMAIL, type Locale } from "@/lib/i18n/config"
import { PLAN_CATALOG, PLANS_COPY } from "@/lib/i18n/plans-copy"
import { useLanguage } from "@/lib/i18n/language-context"
import { Subscribes } from "@/lib/types/dtos"
import { cn } from "@/lib/utils"

interface PlanComparisonGridProps {
  currentPlan?: Subscribes
  localeOverride?: Locale
  compact?: boolean
}

export function PlanComparisonGrid({ currentPlan, localeOverride, compact = false }: PlanComparisonGridProps) {
  const { locale: ctxLocale } = useLanguage()
  const locale = localeOverride ?? ctxLocale
  const copy = PLANS_COPY[locale]

  const formatLimit = (value: number | null) => (value === null ? copy.unlimited : String(value))

  return (
    <div className={cn("grid gap-5", compact ? "md:grid-cols-3" : "lg:grid-cols-3")}>
      {PLAN_CATALOG.map((plan) => {
        const meta = copy.plans[plan.key]
        const isCurrent = currentPlan !== undefined && currentPlan === plan.id
        const isPopular = plan.id === Subscribes.Basic
        const isFree = plan.id === Subscribes.Free
        const mailHref = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(copy.contactSubject(meta.name))}`

        const rows = [
          { label: copy.resources.users, value: formatLimit(plan.maxUsers) },
          { label: copy.resources.clients, value: formatLimit(plan.maxClients) },
          { label: copy.resources.services, value: formatLimit(plan.maxServices) },
          { label: copy.resources.orders_per_month, value: formatLimit(plan.maxOrdersPerMonth) },
          { label: copy.resources.appointments_per_month, value: formatLimit(plan.maxAppointmentsPerMonth) },
          { label: copy.excelReports, value: copy.included },
        ]

        return (
          <div
            key={plan.key}
            className={cn(
              "flex flex-col rounded-2xl border bg-card p-6 transition-colors",
              isCurrent
                ? "border-emerald-500/70 ring-1 ring-emerald-500/30"
                : isPopular
                  ? "border-indigo-500/40"
                  : "border-border/80",
            )}
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="text-xl font-semibold">{meta.name}</h3>
                <p className="mt-1 text-sm leading-5 text-muted-foreground">{meta.tagline}</p>
              </div>
              {isCurrent ? (
                <Badge className="shrink-0 bg-emerald-500 text-zinc-950">{copy.currentPlanBadge}</Badge>
              ) : meta.badge ? (
                <Badge variant="outline" className="shrink-0">
                  {meta.badge}
                </Badge>
              ) : null}
            </div>

            <div className="mt-5 border-y border-border/70 py-4">
              <p className="text-lg font-semibold text-emerald-300">
                {isFree ? copy.priceFreeTrial : copy.priceByEmail}
              </p>
            </div>

            <ul className="mt-5 flex-1 space-y-2.5 text-sm">
              {rows.map((row) => (
                <li key={row.label} className="flex items-center justify-between gap-3">
                  <span className="flex items-center gap-2 text-muted-foreground">
                    <Check className="h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
                    {row.label}
                  </span>
                  <span className="font-medium text-foreground">{row.value}</span>
                </li>
              ))}
            </ul>

            <div className="mt-6">
              {isCurrent ? (
                <Button variant="outline" className="w-full" asChild>
                  <a href={mailHref}>
                    <Mail className="mr-2 h-4 w-4" aria-hidden="true" />
                    {CONTACT_EMAIL}
                  </a>
                </Button>
              ) : (
                <Button
                  className={cn(
                    "w-full",
                    isPopular || plan.id === Subscribes.Pro
                      ? "bg-emerald-500 text-zinc-950 hover:bg-emerald-400"
                      : "",
                  )}
                  variant={isFree ? "outline" : "default"}
                  asChild
                >
                  <a href={mailHref}>
                    <Mail className="mr-2 h-4 w-4" aria-hidden="true" />
                    {copy.contactToUpgrade}
                  </a>
                </Button>
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}
