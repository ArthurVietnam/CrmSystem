"use client"

import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/lib/context/auth-context"
import { useLanguage } from "@/lib/i18n/language-context"
import { trackEvent } from "@/lib/analytics/posthog"
import type { LandingCopy } from "@/lib/i18n/landing-copy"

export function LandingHeroActions({ copy }: { copy: LandingCopy }) {
  const { isAuthenticated, userType, isLoading } = useAuth()
  const { locale } = useLanguage()
  const dashboardHref = userType === "company" ? "/company/dashboard" : "/user"

  if (!isLoading && isAuthenticated) {
    return (
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Button size="lg" asChild className="h-12 bg-emerald-500 px-7 text-base font-medium text-zinc-950 hover:bg-emerald-400">
          <Link
            href={dashboardHref}
            onClick={() => trackEvent("landing_cta_clicked", { location: "hero", target: "dashboard", locale })}
          >
            {copy.hero.ctaDashboard}
            <ArrowRight className="ml-2 h-4 w-4" />
          </Link>
        </Button>
      </div>
    )
  }

  return (
    <div className="mt-8 flex flex-col gap-3 sm:flex-row">
      <Button size="lg" asChild className="h-12 bg-emerald-500 px-7 text-base font-medium text-zinc-950 hover:bg-emerald-400">
        <Link
          href="/register/company"
          onClick={() => trackEvent("landing_cta_clicked", { location: "hero", target: "register", locale })}
        >
          {copy.hero.ctaPrimary}
          <ArrowRight className="ml-2 h-4 w-4" />
        </Link>
      </Button>
      <Button size="lg" variant="outline" asChild className="h-12 border-border/80 bg-card/50 px-7 text-base">
        <Link
          href="/login"
          onClick={() => trackEvent("landing_cta_clicked", { location: "hero", target: "login", locale })}
        >
          {copy.hero.ctaSecondary}
        </Link>
      </Button>
    </div>
  )
}
