"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { Building2, Crown } from "lucide-react"
import { JiggiCalendar, JiggiMail } from "@/components/icons/jiggicons"
import { companyApi } from "@/lib/api/company"
import type { CompanyPlanReadDto, CompanyReadDto } from "@/lib/types/dtos"
import { Subscribes } from "@/lib/types/dtos"
import { useToast } from "@/hooks/use-toast"
import { CONTACT_EMAIL } from "@/lib/i18n/config"
import { useLanguage } from "@/lib/i18n/language-context"
import { PLANS_COPY, getPlanKey } from "@/lib/i18n/plans-copy"
import { PlanComparisonGrid } from "@/components/plans/plan-comparison-grid"
import { trackEvent } from "@/lib/analytics/posthog"

export default function CompanyProfilePage() {
  const [profile, setProfile] = useState<CompanyReadDto | null>(null)
  const [planInfo, setPlanInfo] = useState<CompanyPlanReadDto | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const { toast } = useToast()
  const { app, intlLocale, locale } = useLanguage()
  const plansCopy = PLANS_COPY[locale]

  useEffect(() => {
    loadProfile()
  }, [])

  const loadProfile = async () => {
    try {
      const [companyData, planData] = await Promise.all([
        companyApi.getMyCompany(),
        companyApi.getMyPlan().catch(() => null),
      ])
      setProfile(companyData)
      setPlanInfo(planData)
    } catch {
      toast({
        title: app.common.error,
        description: app.companyProfile.loadError,
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const currentPlan = planInfo?.Subscribe ?? profile?.Subscribe ?? Subscribes.Free
  const isFree = currentPlan === Subscribes.Free
  const planMeta = plansCopy.plans[getPlanKey(currentPlan)]
  const endIso = planInfo?.SubscriptionEnd ?? profile?.SubscriptionEnd
  const isExpired = endIso ? new Date(endIso).getTime() <= Date.now() : false
  const mailHref = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(plansCopy.contactSubject(planMeta.name))}`

  const usageRows = planInfo
    ? [
        { label: plansCopy.resources.users, used: planInfo.Usage.Users, limit: planInfo.Limits.MaxUsers },
        { label: plansCopy.resources.clients, used: planInfo.Usage.Clients, limit: planInfo.Limits.MaxClients },
        { label: plansCopy.resources.services, used: planInfo.Usage.Services, limit: planInfo.Limits.MaxServices },
        {
          label: plansCopy.resources.orders_per_month,
          used: planInfo.Usage.OrdersThisMonth,
          limit: planInfo.Limits.MaxOrdersPerMonth,
        },
        {
          label: plansCopy.resources.appointments_per_month,
          used: planInfo.Usage.AppointmentsThisMonth,
          limit: planInfo.Limits.MaxAppointmentsPerMonth,
        },
      ]
    : []

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-64" />
        <Card>
          <CardHeader>
            <Skeleton className="h-6 w-48" />
          </CardHeader>
          <CardContent className="space-y-4">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="enter-rise space-y-8">
      <div>
        <h1 className="font-display text-balance text-2xl font-semibold tracking-tight text-[var(--ink)] sm:text-3xl">
          {app.companyProfile.title}
        </h1>
        <p className="mt-1 text-pretty text-sm text-[var(--ink-secondary)] sm:text-base">
          {app.companyProfile.subtitle}
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>{app.companyProfile.infoTitle}</CardTitle>
            <CardDescription>{app.companyProfile.infoDesc}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <span className="text-sm text-muted-foreground">{app.common.fields.companyName}</span>
              <span className="text-sm font-medium">{profile?.Name || "—"}</span>
            </div>
            <div className="flex items-center justify-between border-b pb-3">
              <span className="text-sm text-muted-foreground">{app.common.fields.location}</span>
              <span className="text-sm font-medium">{profile?.Location || "—"}</span>
            </div>
            <div className="flex items-center justify-between border-b pb-3">
              <span className="text-sm text-muted-foreground">{app.common.fields.email}</span>
              <span className="text-sm font-medium">{profile?.Email || "—"}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">{plansCopy.currentPlanLabel}</span>
              <Badge className="bg-[var(--brand)] text-white">{planMeta.name}</Badge>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <JiggiCalendar className="h-5 w-5 text-[var(--brand)]" />
                {app.companyProfile.subscriptionTitle}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">{plansCopy.currentPlanLabel}</span>
                <span className="text-sm font-semibold">{planMeta.name}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">{app.companyProfile.statusLabel}</span>
                <Badge variant={isExpired ? "destructive" : "default"}>
                  {isExpired
                    ? isFree
                      ? app.companyProfile.statusExpired
                      : app.companyProfile.planStatusExpired
                    : app.companyProfile.statusActive}
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">{app.companyProfile.expiresOn}</span>
                <span className="text-sm font-medium tabular-nums">
                  {endIso ? new Date(endIso).toLocaleDateString(intlLocale) : "—"}
                </span>
              </div>
              <p className="pt-1 text-xs leading-5 text-muted-foreground">
                {isFree ? app.companyProfile.renewNote : app.companyProfile.planRenewNote}
              </p>
              <Button variant="outline" className="mt-2 w-full" asChild>
                <a
                  href={mailHref}
                  onClick={() => trackEvent("contact_email_clicked", { location: "company_profile", expired: isExpired })}
                >
                  <JiggiMail className="h-4 w-4" />
                  {app.companyProfile.renewButton}
                </a>
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building2 className="h-5 w-5" />
                {app.companyProfile.accessTitle}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">{app.companyProfile.accessDesc}</p>
            </CardContent>
          </Card>
        </div>
      </div>

      {usageRows.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Crown className="h-5 w-5 text-[var(--brand)]" />
              {plansCopy.usageTitle}
            </CardTitle>
            <CardDescription>{plansCopy.usageSubtitle}</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {usageRows.map((row) => {
              const pct = row.limit ? Math.min(100, Math.round((row.used / row.limit) * 100)) : 0
              const isNearLimit = row.limit !== null && row.used >= row.limit
              return (
                <div key={row.label} className="space-y-2 rounded-xl border border-[var(--rule)] bg-[var(--surface-band)]/60 p-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-[var(--ink-secondary)]">{row.label}</span>
                    <span className={isNearLimit ? "font-semibold tabular-nums text-[#b45309]" : "font-semibold tabular-nums text-[var(--ink)]"}>
                      {row.used} / {row.limit ?? plansCopy.unlimited}
                    </span>
                  </div>
                  {row.limit !== null && <Progress value={pct} className="h-2" />}
                </div>
              )
            })}
          </CardContent>
        </Card>
      )}

      <section id="plans" className="scroll-mt-8 space-y-4">
        <div>
          <h2 className="text-2xl font-bold">{plansCopy.sectionTitle}</h2>
          <p className="text-sm text-muted-foreground">{plansCopy.sectionSubtitle}</p>
        </div>
        <PlanComparisonGrid currentPlan={currentPlan} />
      </section>
    </div>
  )
}
