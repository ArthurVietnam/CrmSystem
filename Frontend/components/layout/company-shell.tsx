"use client"

import type React from "react"
import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/lib/context/auth-context"
import { useLanguage } from "@/lib/i18n/language-context"
import { CompanySidebar } from "@/components/layout/company-sidebar"
import { TrialBanner } from "@/components/layout/trial-banner"
import { LanguageSwitcher } from "@/components/language-switcher"

export function CompanyShell({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, userType, isLoading } = useAuth()
  const { app } = useLanguage()
  const router = useRouter()

  useEffect(() => {
    if (!isLoading && (!isAuthenticated || userType !== "company")) {
      router.push("/")
    }
  }, [isAuthenticated, userType, isLoading, router])

  if (isLoading || !isAuthenticated || userType !== "company") {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-muted-foreground">{app.common.loading}</div>
      </div>
    )
  }

  return (
    <div className="flex h-screen overflow-hidden">
      <CompanySidebar />
      <main className="flex-1 overflow-y-auto bg-background">
        <div className="flex justify-end border-b border-border/60 px-6 py-2.5">
          <LanguageSwitcher compact />
        </div>
        <div className="container mx-auto p-6">
          <TrialBanner />
          {children}
        </div>
      </main>
    </div>
  )
}
