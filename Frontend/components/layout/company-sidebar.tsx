"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  BarChart3,
  Briefcase,
  Building2,
  Calendar,
  Crown,
  LayoutDashboard,
  LogOut,
  ShoppingCart,
  UserCog,
  Users,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { companyApi } from "@/lib/api/company"
import { useAuth } from "@/lib/context/auth-context"
import { useLanguage } from "@/lib/i18n/language-context"
import { PLANS_COPY, getPlanKey } from "@/lib/i18n/plans-copy"
import { Subscribes, type CompanyReadDto } from "@/lib/types/dtos"

export function CompanySidebar() {
  const pathname = usePathname()
  const { logout } = useAuth()
  const { app, locale } = useLanguage()
  const plansCopy = PLANS_COPY[locale]
  const [company, setCompany] = useState<CompanyReadDto | null>(null)

  useEffect(() => {
    let active = true
    companyApi
      .getMyCompany()
      .then((data) => {
        if (active) setCompany(data)
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [pathname])

  const navigation = [
    { name: app.navCompany.dashboard, href: "/company/dashboard", icon: LayoutDashboard },
    { name: app.navCompany.clients, href: "/company/clients", icon: Users },
    { name: app.navCompany.users, href: "/company/users", icon: UserCog },
    { name: app.navCompany.orders, href: "/company/orders", icon: ShoppingCart },
    { name: app.navCompany.appointments, href: "/company/appointments", icon: Calendar },
    { name: app.navCompany.services, href: "/company/services", icon: Briefcase },
    { name: app.navCompany.reports, href: "/company/reports", icon: BarChart3 },
    { name: app.navCompany.profile, href: "/company/profile", icon: Building2 },
  ]

  const planKey = company ? getPlanKey(company.Subscribe) : null
  const planName = planKey ? plansCopy.plans[planKey].name : null

  return (
    <aside className="flex h-screen w-64 shrink-0 flex-col border-r border-border bg-card">
      <div className="flex h-16 items-center border-b border-border px-6">
        <Link href="/" className="flex items-center" aria-label={app.common.brandName}>
          <Building2 className="h-6 w-6 text-emerald-400" />
          <span className="ml-2 text-lg font-semibold">{app.common.brandName}</span>
        </Link>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {navigation.map((item) => {
          const isActive = pathname === item.href
          return (
            <Link key={item.href} href={item.href}>
              <Button
                variant={isActive ? "secondary" : "ghost"}
                className={cn("w-full justify-start gap-3", isActive && "bg-secondary")}
              >
                <item.icon className="h-5 w-5" />
                {item.name}
              </Button>
            </Link>
          )
        })}
      </nav>

      <div className="space-y-2 border-t border-border p-3">
        {planName && (
          <Link
            href="/company/profile#plans"
            className="flex items-center justify-between rounded-lg border border-border/70 bg-background/60 px-3 py-2 text-xs transition-colors hover:border-emerald-500/40"
          >
            <span className="flex items-center gap-1.5 text-muted-foreground">
              <Crown className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
              {plansCopy.currentPlanLabel}
            </span>
            <Badge
              variant={company?.Subscribe === Subscribes.Pro ? "default" : "secondary"}
              className={
                company?.Subscribe === Subscribes.Pro
                  ? "bg-emerald-500 text-zinc-950"
                  : ""
              }
            >
              {planName}
            </Badge>
          </Link>
        )}
        <Button variant="ghost" className="w-full justify-start gap-3 text-destructive" onClick={logout}>
          <LogOut className="h-5 w-5" />
          {app.common.logout}
        </Button>
      </div>
    </aside>
  )
}
