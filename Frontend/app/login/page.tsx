"use client"

import type React from "react"
import { useEffect, useState } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { ArrowLeft } from "@tidiui/icons/react/arrow-left"
import { CheckCircle } from "@tidiui/icons/react/check-circle"
import { User } from "@tidiui/icons/react/user"
import { Building2, Loader2 } from "lucide-react"
import { BrandMark } from "@/components/brand-mark"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { LanguageSwitcher } from "@/components/language-switcher"
import { useToast } from "@/hooks/use-toast"
import { useAuth } from "@/lib/context/auth-context"
import { useLanguage } from "@/lib/i18n/language-context"
import { trackEvent } from "@/lib/analytics/posthog"

export default function LoginPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { login, isAuthenticated, userType, isLoading: authLoading } = useAuth()
  const { app, locale } = useLanguage()
  const { toast } = useToast()
  const [isLoading, setIsLoading] = useState(false)
  const justRegistered = searchParams.get("registered") === "1"

  useEffect(() => {
    if (!authLoading && isAuthenticated) {
      router.replace(userType === "company" ? "/company/dashboard" : "/user")
    }
  }, [authLoading, isAuthenticated, userType, router])

  if (!authLoading && isAuthenticated) {
    return null
  }

  const handleLogin = async (event: React.FormEvent<HTMLFormElement>, type: "company" | "user") => {
    event.preventDefault()
    setIsLoading(true)
    const formData = new FormData(event.currentTarget)

    try {
      await login(formData.get("email") as string, formData.get("password") as string, type)
      trackEvent("login_succeeded", { user_type: type, locale })
      toast({ title: app.auth.loginSuccessTitle, description: app.auth.loginSuccessDesc })
      router.push(type === "company" ? "/company/dashboard" : "/user")
    } catch (error) {
      trackEvent("login_failed", { user_type: type, locale })
      toast({
        title: app.auth.loginErrorTitle,
        description: error instanceof Error && error.message ? error.message : app.auth.loginErrorFallback,
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <main className="relative flex min-h-screen flex-col bg-background px-4 py-6 sm:px-6">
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
            <CardTitle className="text-2xl tracking-tight">{app.auth.loginTitle}</CardTitle>
            <CardDescription>{app.auth.loginSubtitle}</CardDescription>
            {justRegistered && (
              <div className="mt-3 flex items-start gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm text-emerald-200">
                <CheckCircle size={16} finish="duotone" className="mt-0.5 shrink-0 text-emerald-400" />
                <span>{app.auth.registeredBanner}</span>
              </div>
            )}
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="company">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="company" className="gap-2">
                  <Building2 className="h-4 w-4" />
                  {app.auth.companyTab}
                </TabsTrigger>
                <TabsTrigger value="user" className="gap-2">
                  <User size={16} />
                  {app.auth.userTab}
                </TabsTrigger>
              </TabsList>

              {(["company", "user"] as const).map((type) => (
                <TabsContent key={type} value={type}>
                  <form onSubmit={(event) => handleLogin(event, type)} className="space-y-4 pt-4">
                    <div className="space-y-2">
                      <Label htmlFor={`${type}-email`}>{app.common.fields.email}</Label>
                      <Input
                        id={`${type}-email`}
                        name="email"
                        type="email"
                        placeholder={app.auth.emailPlaceholder}
                        required
                        disabled={isLoading}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor={`${type}-password`}>{app.common.fields.password}</Label>
                      <Input
                        id={`${type}-password`}
                        name="password"
                        type="password"
                        required
                        disabled={isLoading}
                      />
                    </div>
                    <Button
                      type="submit"
                      className="w-full"
                      disabled={isLoading}
                    >
                      {isLoading ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          {app.auth.loggingIn}
                        </>
                      ) : (
                        app.auth.loginButton
                      )}
                    </Button>
                    {type === "company" && (
                      <p className="text-center text-sm text-muted-foreground">
                        {app.auth.newCompanyPrompt}{" "}
                        <Link href="/register/company" className="font-medium text-emerald-400 hover:underline">
                          {app.auth.createAccountLink}
                        </Link>
                      </p>
                    )}
                  </form>
                </TabsContent>
              ))}
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </main>
  )
}
