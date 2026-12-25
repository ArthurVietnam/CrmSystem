"use client"

import Link from "next/link"
import { ArrowRight } from "@tidiui/icons/react/arrow-right"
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
      <div className="enter-rise enter-delay-2 mt-8 flex flex-col gap-3 sm:flex-row">
        <Button size="lg" asChild className="h-12 px-7 text-base font-medium">
          <Link
            href={dashboardHref}
            onClick={() => trackEvent("landing_cta_clicked", { location: "hero", target: "dashboard", locale })}
          >
            {copy.hero.ctaDashboard}
            <ArrowRight size={18} />
          </Link>
        </Button>
      </div>
    )
  }

  return (
    <div className="enter-rise enter-delay-2 mt-8 flex flex-col gap-3 sm:flex-row">
      <Button size="lg" asChild className="h-12 px-7 text-base font-medium">
        <Link
          href="/register/company"
          onClick={() => trackEvent("landing_cta_clicked", { location: "hero", target: "register", locale })}
        >
          {copy.hero.ctaPrimary}
          <ArrowRight size={18} />
        </Link>
      </Button>
      <Button size="lg" variant="outline" asChild className="h-12 border-border/80 bg-card/60 px-7 text-base">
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
