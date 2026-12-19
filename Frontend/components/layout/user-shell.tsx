"use client"

import type React from "react"
import { useEffect } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Calendar, Home, LogOut, ShoppingCart, User, Users, Wrench } from "lucide-react"
import { Button } from "@/components/ui/button"
import { LanguageSwitcher } from "@/components/language-switcher"
import { useAuth } from "@/lib/context/auth-context"
import { useLanguage } from "@/lib/i18n/language-context"

export function UserShell({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const { isAuthenticated, userType, logout, isLoading } = useAuth()
  const { app } = useLanguage()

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
    { href: "/user", label: app.navUser.dashboard, icon: Home },
    { href: "/user/orders", label: app.navUser.orders, icon: ShoppingCart },
    { href: "/user/appointments", label: app.navUser.appointments, icon: Calendar },
    { href: "/user/clients", label: app.navUser.clients, icon: Users },
    { href: "/user/services", label: app.navUser.services, icon: Wrench },
    { href: "/user/profile", label: app.navUser.profile, icon: User },
  ]

  if (isLoading || !isAuthenticated || userType !== "user") {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-muted-foreground">{app.common.loading}</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border/70">
        <div className="container mx-auto px-4 py-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link href="/" className="flex items-center gap-2.5" aria-label={app.common.brandName}>
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500 text-zinc-950">
                <User className="h-5 w-5" />
              </div>
              <div>
                <p className="text-lg font-bold leading-tight">{app.common.brandName}</p>
                <p className="text-xs text-muted-foreground">{app.navUser.portalSubtitle}</p>
              </div>
            </Link>
            <div className="flex items-center gap-3">
              <LanguageSwitcher compact />
              <Button variant="outline" size="sm" onClick={handleLogout}>
                <LogOut className="mr-2 h-4 w-4" />
                {app.common.logout}
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-6">
        <div className="flex flex-col gap-6 md:flex-row">
          <aside className="w-full shrink-0 md:w-60">
            <nav className="flex gap-1 overflow-x-auto md:flex-col md:space-y-1">
              {navItems.map((item) => (
                <Link key={item.href} href={item.href}>
                  <Button variant="ghost" className="w-full justify-start whitespace-nowrap">
                    <item.icon className="mr-2 h-4 w-4" />
                    {item.label}
                  </Button>
                </Link>
              ))}
            </nav>
          </aside>

          <main className="min-w-0 flex-1">{children}</main>
        </div>
      </div>
    </div>
  )
}
