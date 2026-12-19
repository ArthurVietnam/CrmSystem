"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { companyApi } from "@/lib/api/company"
import type { CompanyReadDto } from "@/lib/types/dtos"
import { useToast } from "@/hooks/use-toast"
import { Building2, Calendar, Mail } from "lucide-react"
import { Skeleton } from "@/components/ui/skeleton"
import { Badge } from "@/components/ui/badge"
import { CONTACT_EMAIL } from "@/lib/i18n/config"
import { useLanguage } from "@/lib/i18n/language-context"
import { trackEvent } from "@/lib/analytics/posthog"

export default function CompanyProfilePage() {
  const [profile, setProfile] = useState<CompanyReadDto | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const { toast } = useToast()
  const { app, intlLocale } = useLanguage()

  useEffect(() => {
    loadProfile()
  }, [])

  const loadProfile = async () => {
    try {
      const data = await companyApi.getMyCompany()
      setProfile(data)
    } catch (error) {
      console.error("Failed to load profile:", error)
      toast({
        title: app.common.error,
        description: app.companyProfile.loadError,
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const isExpired = profile?.SubscriptionEnd ? new Date(profile.SubscriptionEnd).getTime() <= Date.now() : false
  const mailHref = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(app.trial.emailSubject)}`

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
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-balance">{app.companyProfile.title}</h1>
        <p className="text-pretty text-muted-foreground">{app.companyProfile.subtitle}</p>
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
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">{app.common.fields.email}</span>
              <span className="text-sm font-medium">{profile?.Email || "—"}</span>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-6">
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

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                {app.companyProfile.subscriptionTitle}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">{app.companyProfile.statusLabel}</span>
                  <Badge variant={isExpired ? "destructive" : "default"}>
                    {isExpired ? app.companyProfile.statusExpired : app.companyProfile.statusActive}
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">{app.companyProfile.expiresOn}</span>
                  <span className="text-sm font-medium">
                    {profile?.SubscriptionEnd
                      ? new Date(profile.SubscriptionEnd).toLocaleDateString(intlLocale)
                      : "—"}
                  </span>
                </div>
                <p className="pt-1 text-xs leading-5 text-muted-foreground">{app.companyProfile.renewNote}</p>
                <Button variant="outline" className="mt-2 w-full bg-transparent" asChild>
                  <a
                    href={mailHref}
                    onClick={() => trackEvent("contact_email_clicked", { location: "company_profile", expired: isExpired })}
                  >
                    <Mail className="mr-2 h-4 w-4" aria-hidden="true" />
                    {app.companyProfile.renewButton}
                  </a>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
