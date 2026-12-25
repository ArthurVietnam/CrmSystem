"use client"

import { useState } from "react"
import Link from "next/link"
import { ArrowRight } from "@tidiui/icons/react/arrow-right"
import { Menu } from "@tidiui/icons/react/menu"
import { X } from "@tidiui/icons/react/x"
import { Button } from "@/components/ui/button"
import { BrandMark } from "@/components/brand-mark"
import { LanguageSwitcher } from "@/components/language-switcher"
import { useAuth } from "@/lib/context/auth-context"
import { trackEvent } from "@/lib/analytics/posthog"
import type { Locale } from "@/lib/i18n/config"
import type { LandingCopy } from "@/lib/i18n/landing-copy"

interface LandingHeaderProps {
  locale: Locale
  copy: LandingCopy
}

export function LandingHeader({ locale, copy }: LandingHeaderProps) {
  const { isAuthenticated, userType, isLoading } = useAuth()
  const [menuOpen, setMenuOpen] = useState(false)
  const dashboardHref = userType === "company" ? "/company/dashboard" : "/user"

  const navLinks = [
    { href: "#features", label: copy.nav.features },
    { href: "#who-for", label: copy.nav.whoFor },
    { href: "#how-it-works", label: copy.nav.howItWorks },
    { href: "#trial", label: copy.nav.trial },
    { href: "#faq", label: copy.nav.faq },
  ]

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <Link
          href={locale === "ru" ? "/" : `/${locale}`}
          className="group flex shrink-0 items-center gap-2.5"
          aria-label={copy.brandName}
        >
          <BrandMark size="md" />
          <span className="text-base font-semibold tracking-tight sm:text-lg">{copy.brandName}</span>
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-6 lg:flex">
          {navLinks.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-sm text-muted-foreground transition-colors duration-150 hover:text-foreground"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-2.5 md:flex">
          <LanguageSwitcher mode="route" activeLocale={locale} compact />
          {!isLoading && isAuthenticated ? (
            <Button asChild size="sm">
              <Link href={dashboardHref}>
                {copy.nav.dashboard}
                <ArrowRight size={16} />
              </Link>
            </Button>
          ) : (
            <>
              <Button variant="ghost" size="sm" asChild>
                <Link
                  href="/login"
                  onClick={() => trackEvent("landing_cta_clicked", { location: "header", target: "login", locale })}
                >
                  {copy.nav.login}
                </Link>
              </Button>
              <Button asChild size="sm">
                <Link
                  href="/register/company"
                  onClick={() => trackEvent("landing_cta_clicked", { location: "header", target: "register", locale })}
                >
                  {copy.nav.register}
                  <ArrowRight size={16} />
                </Link>
              </Button>
            </>
          )}
        </div>

        <div className="flex items-center gap-2 md:hidden">
          <LanguageSwitcher mode="route" activeLocale={locale} compact />
          <Button
            variant="ghost"
            size="icon"
            aria-label={copy.nav.menuLabel}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </Button>
        </div>
      </div>

      {menuOpen && (
        <div className="enter-rise border-t border-border/70 bg-background/95 px-4 pb-5 pt-3 md:hidden">
          <nav aria-label="Mobile" className="flex flex-col gap-1">
            {navLinks.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className="pressable rounded-lg px-3 py-2.5 text-sm text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                {item.label}
              </a>
            ))}
          </nav>
          <div className="mt-4 flex flex-col gap-2">
            {!isLoading && isAuthenticated ? (
              <Button asChild className="w-full">
                <Link href={dashboardHref} onClick={() => setMenuOpen(false)}>
                  {copy.nav.dashboard}
                  <ArrowRight size={16} />
                </Link>
              </Button>
            ) : (
              <>
                <Button asChild className="w-full">
                  <Link href="/register/company" onClick={() => setMenuOpen(false)}>
                    {copy.nav.register}
                    <ArrowRight size={16} />
                  </Link>
                </Button>
                <Button variant="outline" asChild className="w-full">
                  <Link href="/login" onClick={() => setMenuOpen(false)}>
                    {copy.nav.login}
                  </Link>
                </Button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  )
}
