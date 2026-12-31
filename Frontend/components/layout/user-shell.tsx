"use client"

import type React from "react"
import { useEffect, useState } from "react"
import { usePathname, useRouter } from "next/navigation"
import Link from "next/link"
import { Download, LogOut, ShoppingCart, User, Users, Wrench } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { PosDownloadActions } from "@/components/shifts/pos-download-card"
import { POS_DOWNLOAD_COPY } from "@/lib/i18n/pos-download-copy"
import { BrandMark } from "@/components/brand-mark"
import { JiggiCalendar } from "@/components/icons/jiggicons"
import { LanguageSwitcher } from "@/components/language-switcher"
import { useAuth } from "@/lib/context/auth-context"
import { SubscriptionProvider } from "@/lib/context/subscription-context"
import { TrialBanner } from "@/components/layout/trial-banner"
import { useLanguage } from "@/lib/i18n/language-context"
import { cn } from "@/lib/utils"

export function UserShell({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const pathname = usePathname()
  const { isAuthenticated, userType, logout, isLoading, isLoggingOut } = useAuth()
  const { app, locale } = useLanguage()
  const downloadCopy = POS_DOWNLOAD_COPY[locale]
  const [downloadOpen, setDownloadOpen] = useState(false)

  useEffect(() => {
    if (!isLoading && !isLoggingOut && (!isAuthenticated || userType !== "user")) {
      router.replace("/")
    }
  }, [isAuthenticated, userType, isLoading, isLoggingOut, router])

  const handleLogout = () => {
    logout()
  }

  const navItems = [
    { href: "/user/orders", label: app.navUser.orders, icon: () => <ShoppingCart className="h-4 w-4" aria-hidden="true" /> },
    { href: "/user/appointments", label: app.navUser.appointments, icon: () => <JiggiCalendar className="h-4 w-4" /> },
    { href: "/user/clients", label: app.navUser.clients, icon: () => <Users className="h-4 w-4" aria-hidden="true" /> },
    { href: "/user/services", label: app.navUser.services, icon: () => <Wrench className="h-4 w-4" aria-hidden="true" /> },
    { href: "/user/profile", label: app.navUser.profile, icon: () => <User className="h-4 w-4" aria-hidden="true" /> },
  ]

  if (isLoading || !isAuthenticated || userType !== "user") {
    return (
      <div className="flex h-dvh items-center justify-center bg-[var(--surface-band)]">
        <div className="text-sm text-[var(--ink-muted)]">{app.common.loading}</div>
      </div>
    )
  }

  return (
    <SubscriptionProvider>
      <div className="min-h-dvh bg-[var(--surface-band)]">
        <header className="sticky top-0 z-30 border-b border-[var(--rule)] bg-white/90 backdrop-blur-md">
          <div className="w-full px-4 py-3 sm:px-6">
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
                <Button variant="outline" size="sm" disabled={isLoggingOut} onClick={handleLogout}>
                  <LogOut size={16} />
                  <span className="hidden sm:inline">{app.common.logout}</span>
                </Button>
              </div>
            </div>
          </div>
        </header>

        <div className="w-full px-4 py-6 sm:px-6">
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
                        {item.icon()}
                      </span>
                      {item.label}
                    </Link>
                  )
                })}
                <button
                  type="button"
                  onClick={() => setDownloadOpen(true)}
                  className="pressable flex shrink-0 items-center gap-2.5 whitespace-nowrap rounded-lg border border-transparent px-3 py-2 text-sm font-medium text-[var(--ink-secondary)] hover:bg-white/70 hover:text-[var(--ink)] md:mt-3 md:border-t md:border-[var(--rule)] md:rounded-t-none md:pt-3"
                >
                  <Download className="h-4 w-4 text-[var(--brand)]" aria-hidden="true" />
                  {downloadCopy.navLabel}
                </button>
              </nav>
            </aside>

            <main className="min-w-0 flex-1">
              <TrialBanner portal="user" />
              {children}
            </main>
          </div>
        </div>
      </div>

      <Dialog open={downloadOpen} onOpenChange={setDownloadOpen}>
        <DialogContent className="sm:max-w-[440px]">
          <DialogHeader>
            <DialogTitle>{downloadCopy.title}</DialogTitle>
            <DialogDescription>{downloadCopy.subtitle}</DialogDescription>
          </DialogHeader>
          <div className="space-y-3 pt-1">
            <PosDownloadActions />
            <p className="text-xs text-muted-foreground">{downloadCopy.hint}</p>
          </div>
        </DialogContent>
      </Dialog>
    </SubscriptionProvider>
  )
}
