"use client"

import type React from "react"
import { useEffect } from "react"
import { usePathname, useRouter } from "next/navigation"
import Link from "next/link"
import { Home } from "@tidiui/icons/react/home"
import { LogOut } from "@tidiui/icons/react/log-out"
import { ShoppingCart } from "@tidiui/icons/react/shopping-cart"
import { User } from "@tidiui/icons/react/user"
import { Users } from "@tidiui/icons/react/users"
import { Calculator, Wrench } from "lucide-react"
import { Button } from "@/components/ui/button"
import { BrandMark } from "@/components/brand-mark"
import { JiggiCalendar } from "@/components/icons/jiggicons"
import { LanguageSwitcher } from "@/components/language-switcher"
import { useAuth } from "@/lib/context/auth-context"
import { SubscriptionProvider } from "@/lib/context/subscription-context"
import { TrialBanner } from "@/components/layout/trial-banner"
import { useLanguage } from "@/lib/i18n/language-context"
import { POS_COPY } from "@/lib/i18n/pos-copy"
import { cn } from "@/lib/utils"

export function UserShell({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const pathname = usePathname()
  const { isAuthenticated, userType, logout, isLoading } = useAuth()
  const { app, locale } = useLanguage()

  useEffect(() => {
    if (!isLoading && (!isAuthenticated || userType !== "user")) {
      router.push("/")
    }
  }, [isAuthenticated, userType, isLoading, router])

  const handleLogout = () => {
    logout()
    router.push("/")
  }

  const navItems = [
    { href: "/user", label: app.navUser.dashboard, icon: (active: boolean) => <Home size={16} finish={active ? "duotone" : "outline"} /> },
    { href: "/user/pos", label: POS_COPY[locale].navLabel, icon: () => <Calculator className="h-4 w-4" aria-hidden="true" /> },
    { href: "/user/orders", label: app.navUser.orders, icon: (active: boolean) => <ShoppingCart size={16} finish={active ? "duotone" : "outline"} /> },
    { href: "/user/appointments", label: app.navUser.appointments, icon: () => <JiggiCalendar className="h-4 w-4" /> },
    { href: "/user/clients", label: app.navUser.clients, icon: (active: boolean) => <Users size={16} finish={active ? "duotone" : "outline"} /> },
    { href: "/user/services", label: app.navUser.services, icon: () => <Wrench className="h-4 w-4" aria-hidden="true" /> },
    { href: "/user/profile", label: app.navUser.profile, icon: (active: boolean) => <User size={16} finish={active ? "duotone" : "outline"} /> },
  ]

  if (isLoading || !isAuthenticated || userType !== "user") {
    return (
      <div className="flex h-screen items-center justify-center bg-[var(--surface-band)]">
        <div className="text-sm text-[var(--ink-muted)]">{app.common.loading}</div>
      </div>
    )
  }

  return (
    <SubscriptionProvider>
      <div className="min-h-screen bg-[var(--surface-band)]">
        <header className="sticky top-0 z-30 border-b border-[var(--rule)] bg-white/90 backdrop-blur-md">
          <div className="mx-auto max-w-7xl px-4 py-3 sm:px-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <Link href="/" className="group flex items-center gap-2.5" aria-label={app.common.brandName}>
                <BrandMark size="sm" />
                <div>
                  <p className="font-display text-base font-semibold leading-tight tracking-tight text-[var(--ink)]">
                    {app.common.brandName}
                  </p>
                  <p className="text-[11px] text-[var(--ink-muted)]">{app.navUser.portalSubtitle}</p>
                </div>
              </Link>
              <div className="flex items-center gap-2.5">
                <LanguageSwitcher compact />
                <Button variant="outline" size="sm" onClick={handleLogout}>
                  <LogOut size={16} />
                  <span className="hidden sm:inline">{app.common.logout}</span>
                </Button>
              </div>
            </div>
          </div>
        </header>

        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
          <div className="flex flex-col gap-6 md:flex-row">
            <aside className="w-full shrink-0 md:w-56">
              <nav className="flex gap-1 overflow-x-auto pb-1 md:flex-col md:space-y-0.5 md:pb-0">
                {navItems.map((item) => {
                  const isActive = pathname === item.href
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={cn(
                        "pressable flex shrink-0 items-center gap-2.5 whitespace-nowrap rounded-lg border px-3 py-2 text-sm font-medium",
                        isActive
                          ? "border-[var(--brand-soft-border)] bg-white text-[var(--brand)] shadow-xs"
                          : "border-transparent text-[var(--ink-secondary)] hover:bg-white/70 hover:text-[var(--ink)]",
                      )}
                    >
                      <span className={isActive ? "text-[var(--brand)]" : "text-[var(--ink-muted)]"}>
                        {item.icon(isActive)}
                      </span>
                      {item.label}
                    </Link>
                  )
                })}
              </nav>
            </aside>

            <main className="min-w-0 flex-1">
              <TrialBanner portal="user" />
              {children}
            </main>
          </div>
        </div>
      </div>
    </SubscriptionProvider>
  )
}
