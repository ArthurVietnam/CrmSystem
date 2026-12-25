"use client"

import type React from "react"
import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { ArrowLeft } from "@tidiui/icons/react/arrow-left"
import { Loader2 } from "lucide-react"
import { BrandMark } from "@/components/brand-mark"
import { JiggiMail } from "@/components/icons/jiggicons"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { LanguageSwitcher } from "@/components/language-switcher"
import { useToast } from "@/hooks/use-toast"
import { authApi } from "@/lib/api/auth"
import { useAuth } from "@/lib/context/auth-context"
import { CONTACT_EMAIL } from "@/lib/i18n/config"
import { useLanguage } from "@/lib/i18n/language-context"
import { LEGAL_COPY } from "@/lib/i18n/legal-copy"
import { trackEvent } from "@/lib/analytics/posthog"
import type { CompanyCreateDto } from "@/lib/types/dtos"

export default function CompanyRegisterPage() {
  const router = useRouter()
  const { isAuthenticated, userType, isLoading: authLoading } = useAuth()
  const { app, locale } = useLanguage()
  const legalCopy = LEGAL_COPY[locale]
  const legal = legalCopy.consentCheckbox
  const { toast } = useToast()
  const [isLoading, setIsLoading] = useState(false)
  const [acceptedTerms, setAcceptedTerms] = useState(false)

  useEffect(() => {
    if (!authLoading && isAuthenticated) {
      router.replace(userType === "company" ? "/company/dashboard" : "/user")
    }
  }, [authLoading, isAuthenticated, userType, router])

  if (!authLoading && isAuthenticated) {
    return null
  }

  const handleRegister = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!acceptedTerms) {
      toast({
        title: app.common.error,
        description: legal.requiredError,
        variant: "destructive",
      })
      return
    }
    setIsLoading(true)

    const formData = new FormData(e.currentTarget)
    const data: CompanyCreateDto = {
      Name: formData.get("name") as string,
      Location: formData.get("location") as string,
      Email: formData.get("email") as string,
      Password: formData.get("password") as string,
    }

    try {
      await authApi.registerCompany(data)
      trackEvent("company_registered", { locale, location: data.Location })

      toast({
        title: app.auth.registerSuccessTitle,
        description: app.auth.registerSuccessDesc,
      })

      router.push("/login?registered=1")
    } catch (error) {
      toast({
        title: app.common.error,
        description: error instanceof Error && error.message ? error.message : app.auth.registerErrorFallback,
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <main className="flex min-h-screen flex-col bg-background px-4 py-6 sm:px-6">
      <div className="mx-auto flex w-full max-w-5xl items-center justify-between">
        <Link href="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground">
          <ArrowLeft size={16} />
          {app.common.backToHome}
        </Link>
        <LanguageSwitcher compact />
      </div>

      <div className="enter-rise mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-8">
        <Link href="/" className="group mx-auto mb-7 flex w-fit items-center gap-2.5">
          <BrandMark size="lg" />
          <span className="text-lg font-semibold tracking-tight">{app.common.brandName}</span>
        </Link>

        <Card className="surface-elevated border-border/80">
          <CardHeader>
            <CardTitle className="text-2xl tracking-tight">{app.auth.registerTitle}</CardTitle>
            <CardDescription>{app.auth.registerSubtitle}</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleRegister} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">{app.common.fields.companyName}</Label>
                <Input
                  id="name"
                  name="name"
                  placeholder={app.auth.registerNamePlaceholder}
                  required
                  disabled={isLoading}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="location">{app.common.fields.location}</Label>
                <Input
                  id="location"
                  name="location"
                  placeholder={app.auth.registerLocationPlaceholder}
                  required
                  disabled={isLoading}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">{app.common.fields.email}</Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  placeholder={app.auth.registerEmailPlaceholder}
                  required
                  disabled={isLoading}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">{app.common.fields.password}</Label>
                <Input id="password" name="password" type="password" required disabled={isLoading} />
              </div>

              <div className="flex items-start gap-2.5 pt-1">
                <Checkbox
                  id="accept-terms"
                  checked={acceptedTerms}
                  onCheckedChange={(checked) => setAcceptedTerms(checked === true)}
                  disabled={isLoading}
                  className="mt-0.5"
                />
                <Label
                  htmlFor="accept-terms"
                  className="cursor-pointer text-xs font-normal leading-5 text-muted-foreground"
                >
                  {legal.prefix}{" "}
                  <Link href="/terms" target="_blank" className="text-emerald-400 underline underline-offset-4 hover:text-emerald-300">
                    {legal.termsLabel}
                  </Link>{" "}
                  {legal.middle}{" "}
                  <Link href="/privacy" target="_blank" className="text-emerald-400 underline underline-offset-4 hover:text-emerald-300">
                    {legal.privacyLabel}
                  </Link>{" "}
                  {legal.suffix}
                </Label>
              </div>

              <p className="text-[11px] leading-4 text-muted-foreground">
                {legalCopy.sensitiveDataHint}
              </p>

              <Button
                type="submit"
                className="w-full"
                disabled={isLoading || !acceptedTerms}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    {app.auth.registering}
                  </>
                ) : (
                  app.auth.registerButton
                )}
              </Button>

              <p className="rounded-lg border border-border/70 bg-muted/40 p-3 text-center text-xs leading-5 text-muted-foreground">
                {app.auth.afterTrialNote}{" "}
                <a
                  href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(app.trial.emailSubject)}`}
                  className="inline-flex items-center gap-1 font-medium text-emerald-400 hover:underline"
                >
                  <JiggiMail className="h-3 w-3" />
                  {CONTACT_EMAIL}
                </a>
                <span className="mt-2 block text-[11px] leading-4 text-muted-foreground/90">
                  {legalCopy.betaNotice}
                </span>
              </p>

              <p className="text-center text-sm text-muted-foreground">
                {app.auth.alreadyHaveAccount}{" "}
                <Link href="/login" className="font-medium text-emerald-400 hover:underline">
                  {app.auth.signInLink}
                </Link>
              </p>
            </form>
          </CardContent>
        </Card>
      </div>
    </main>
  )
}
