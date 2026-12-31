"use client"

import type React from "react"
import { useEffect, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Menu } from "lucide-react"
import { Button } from "@/components/ui/button"
import { BrandMark } from "@/components/brand-mark"
import { useAuth } from "@/lib/context/auth-context"
import { SubscriptionProvider } from "@/lib/context/subscription-context"
import { useLanguage } from "@/lib/i18n/language-context"
import { CompanySidebar } from "@/components/layout/company-sidebar"
import { TrialBanner } from "@/components/layout/trial-banner"
import { LanguageSwitcher } from "@/components/language-switcher"

export function CompanyShell({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, userType, isLoading, isLoggingOut } = useAuth()
  const { app } = useLanguage()
  const router = useRouter()
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => {
    if (!isLoading && !isLoggingOut && (!isAuthenticated || userType !== "company")) {
      router.replace("/")
    }
  }, [isAuthenticated, userType, isLoading, isLoggingOut, router])

  if (isLoading || !isAuthenticated || userType !== "company") {
    return (
      <div className="flex h-dvh items-center justify-center bg-[var(--surface-band)]">
        <div className="text-sm text-[var(--ink-muted)]">{app.common.loading}</div>
      </div>
    )
  }

  return (
    <SubscriptionProvider>
      <div className="flex h-dvh overflow-hidden bg-[var(--surface-band)]">
        <CompanySidebar mobileOpen={mobileOpen} onCloseMobile={() => setMobileOpen(false)} />
        <main className="flex min-w-0 flex-1 flex-col overflow-y-auto">
          <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-[var(--rule)] bg-white/90 px-4 backdrop-blur-md sm:px-6">
            <div className="flex items-center gap-2.5 lg:hidden">
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label={app.common.actions}
                onClick={() => setMobileOpen(true)}
              >
                <Menu size={20} />
              </Button>
              <Link href="/" className="flex items-center gap-2" aria-label={app.common.brandName}>
                <BrandMark size="sm" />
                <span className="font-display text-sm font-semibold tracking-tight text-[var(--ink)]">
                  {app.common.brandName}
                </span>
              </Link>
            </div>
            <div className="hidden lg:block" />
            <LanguageSwitcher compact />
          </header>
          <div className="w-full flex-1 p-4 sm:p-6">
            <TrialBanner portal="company" />
            {children}
          </div>
        </main>
      </div>
    </SubscriptionProvider>
  )
}
