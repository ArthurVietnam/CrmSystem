import { Check } from "@tidiui/icons/react/check"
import { JiggiMail } from "@/components/icons/jiggicons"
import { Button } from "@/components/ui/button"
import { CONTACT_EMAIL, type Locale } from "@/lib/i18n/config"
import { PLAN_CATALOG, PLANS_COPY } from "@/lib/i18n/plans-copy"
import { Subscribes } from "@/lib/types/dtos"
import { cn } from "@/lib/utils"

export function LandingPlans({ locale }: { locale: Locale }) {
  const copy = PLANS_COPY[locale]
  const formatLimit = (value: number | null) => (value === null ? copy.unlimited : String(value))

  return (
    <div className="grid gap-5 md:grid-cols-3">
      {PLAN_CATALOG.map((plan) => {
        const meta = copy.plans[plan.key]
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
              "paper-stack hover-lift flex flex-col rounded-2xl border bg-white p-6",
              isPopular
                ? "border-[var(--brand)] ring-1 ring-[var(--brand)]/15"
                : "border-[var(--rule)]",
            )}
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="font-display text-xl font-semibold text-[var(--ink)]">{meta.name}</h3>
                <p className="mt-1 text-sm leading-5 text-[var(--ink-muted)]">{meta.tagline}</p>
              </div>
              {meta.badge && (
                <span className="shrink-0 rounded-full border border-[var(--brand-soft-border)] bg-[var(--brand-soft)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--brand)]">
                  {meta.badge}
                </span>
              )}
            </div>

            <div className="mt-5 border-y border-[var(--rule)] py-3.5">
              <p className="text-base font-semibold text-[var(--brand)]">
                {isFree ? copy.priceFreeTrial : copy.priceByEmail}
              </p>
            </div>

            <ul className="mt-5 flex-1 divide-y divide-[var(--rule)]/70 text-sm">
              {rows.map((row) => (
                <li key={row.label} className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0">
                  <span className="flex items-center gap-2 text-[var(--ink-secondary)]">
                    <Check size={15} className="shrink-0 text-[var(--brand)]" />
                    {row.label}
                  </span>
                  <span className="font-semibold tabular-nums text-[var(--ink)]">{row.value}</span>
                </li>
              ))}
            </ul>

            <div className="mt-6">
              <Button
                className="w-full"
                variant={isPopular ? "default" : "outline"}
                asChild
              >
                <a href={mailHref}>
                  <JiggiMail className="h-4 w-4" />
                  {copy.contactToUpgrade}
                </a>
              </Button>
            </div>
          </div>
        )
      })}
    </div>
  )
}
