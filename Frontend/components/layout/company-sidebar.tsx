"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { LogOut } from "@tidiui/icons/react/log-out"
import { ShoppingCart } from "@tidiui/icons/react/shopping-cart"
import { Users } from "@tidiui/icons/react/users"
import { Grid } from "@tidiui/icons/react/grid"
import { X } from "@tidiui/icons/react/x"
import { BarChart3, Building2, Crown, UserCog } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { BrandMark } from "@/components/brand-mark"
import { JiggiBriefcase, JiggiCalendar } from "@/components/icons/jiggicons"
import { companyApi } from "@/lib/api/company"
import { useAuth } from "@/lib/context/auth-context"
import { useLanguage } from "@/lib/i18n/language-context"
import { PLANS_COPY, getPlanKey } from "@/lib/i18n/plans-copy"
import { Subscribes, type CompanyReadDto } from "@/lib/types/dtos"

interface CompanySidebarProps {
  mobileOpen?: boolean
  onCloseMobile?: () => void
}

export function CompanySidebar({ mobileOpen = false, onCloseMobile }: CompanySidebarProps) {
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
    { name: app.navCompany.dashboard, href: "/company/dashboard", icon: (active: boolean) => <Grid size={18} finish={active ? "duotone" : "outline"} /> },
    { name: app.navCompany.clients, href: "/company/clients", icon: (active: boolean) => <Users size={18} finish={active ? "duotone" : "outline"} /> },
    { name: app.navCompany.users, href: "/company/users", icon: () => <UserCog className="h-[18px] w-[18px]" aria-hidden="true" /> },
    { name: app.navCompany.orders, href: "/company/orders", icon: (active: boolean) => <ShoppingCart size={18} finish={active ? "duotone" : "outline"} /> },
    { name: app.navCompany.appointments, href: "/company/appointments", icon: () => <JiggiCalendar className="h-[18px] w-[18px]" /> },
    { name: app.navCompany.services, href: "/company/services", icon: () => <JiggiBriefcase className="h-[18px] w-[18px]" /> },
    { name: app.navCompany.reports, href: "/company/reports", icon: () => <BarChart3 className="h-[18px] w-[18px]" aria-hidden="true" /> },
    { name: app.navCompany.profile, href: "/company/profile", icon: () => <Building2 className="h-[18px] w-[18px]" aria-hidden="true" /> },
  ]

  const planKey = company ? getPlanKey(company.Subscribe) : null
  const planName = planKey ? plansCopy.plans[planKey].name : null

  const content = (
    <div className="flex h-full flex-col border-r border-sidebar-border bg-sidebar">
      <div className="flex h-16 shrink-0 items-center justify-between border-b border-sidebar-border px-5">
        <Link href="/" className="group flex items-center gap-2.5" aria-label={app.common.brandName}>
          <BrandMark size="sm" />
          <span className="text-base font-semibold tracking-tight">{app.common.brandName}</span>
        </Link>
        {onCloseMobile && (
          <Button
            variant="ghost"
            size="icon-sm"
            className="lg:hidden"
            onClick={onCloseMobile}
            aria-label="Close menu"
          >
            <X size={18} />
          </Button>
        )}
      </div>

      <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 py-4">
        {navigation.map((item) => {
          const isActive = pathname === item.href
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onCloseMobile}
              className={cn(
                "pressable flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium",
                isActive
                  ? "bg-emerald-500/12 text-emerald-300"
                  : "text-muted-foreground hover:bg-sidebar-accent hover:text-foreground",
              )}
            >
              <span className={cn("shrink-0", isActive ? "text-emerald-400" : "text-muted-foreground")}>
                {item.icon(isActive)}
              </span>
              <span className="truncate">{item.name}</span>
            </Link>
          )
        })}
      </nav>

      <div className="space-y-2 border-t border-sidebar-border p-3">
        {planName && (
          <Link
            href="/company/profile#plans"
            onClick={onCloseMobile}
            className="pressable flex items-center justify-between rounded-xl border border-border/75 bg-background/60 px-3 py-2.5 text-xs hover:border-emerald-500/40"
          >
            <span className="flex items-center gap-1.5 text-muted-foreground">
              <Crown className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
              {plansCopy.currentPlanLabel}
            </span>
            <Badge
              variant={company?.Subscribe === Subscribes.Pro ? "default" : "secondary"}
              className={company?.Subscribe === Subscribes.Pro ? "bg-primary text-primary-foreground" : ""}
            >
              {planName}
            </Badge>
          </Link>
        )}
        <Button
          variant="ghost"
          className="w-full justify-start gap-3 text-destructive hover:bg-destructive/10 hover:text-destructive"
          onClick={logout}
        >
          <LogOut size={18} />
          {app.common.logout}
        </Button>
      </div>
    </div>
  )

  return (
    <>
      {/* Desktop persistent sidebar */}
      <aside className="hidden h-screen w-64 shrink-0 lg:block">{content}</aside>

      {/* Mobile slide-in drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true">
          <div
            className="absolute inset-0 bg-black/70 backdrop-blur-[2px] transition-opacity duration-200"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside
            className="absolute inset-y-0 left-0 w-72 max-w-[85vw] shadow-2xl transition-transform duration-250 ease-[cubic-bezier(0.32,0.72,0,1)]"
            style={{ transform: "translateX(0)" }}
          >
            {content}
          </aside>
        </div>
      )}
    </>
  )
}
