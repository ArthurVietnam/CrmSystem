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
  const dashboardHref = userType === "company" ? "/company/dashboard" : "/user/pos"

  if (!isLoading && isAuthenticated) {
    return (
      <div className="enter-rise enter-delay-2 mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
        <Button size="lg" asChild className="h-12 px-7 text-[15px] font-semibold">
          <Link
            href={dashboardHref}
            onClick={() => trackEvent("landing_cta_clicked", { location: "hero", target: "dashboard", locale })}
          >
            {copy.hero.ctaDashboard}
            <ArrowRight size={17} />
          </Link>
        </Button>
      </div>
    )
  }

  return (
    <div className="enter-rise enter-delay-2 mt-8 flex flex-col gap-4 sm:flex-row sm:items-center">
      <Button size="lg" asChild className="h-12 px-7 text-[15px] font-semibold">
        <Link
          href="/register/company"
          onClick={() => trackEvent("landing_cta_clicked", { location: "hero", target: "register", locale })}
        >
          {copy.hero.ctaPrimary}
          <ArrowRight size={17} />
        </Link>
      </Button>
      <Link
        href="/login"
        onClick={() => trackEvent("landing_cta_clicked", { location: "hero", target: "login", locale })}
        className="pressable inline-flex h-12 items-center justify-center rounded-md px-3 text-[15px] font-medium text-[var(--ink-secondary)] underline decoration-[var(--rule-strong)] underline-offset-4 hover:text-[var(--brand)] hover:decoration-[var(--brand)]"
      >
        {copy.hero.ctaSecondary}
      </Link>
    </div>
  )
}
