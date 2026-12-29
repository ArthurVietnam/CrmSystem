"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { LogOut } from "@tidiui/icons/react/log-out"
import { ShoppingCart } from "@tidiui/icons/react/shopping-cart"
import { Users } from "@tidiui/icons/react/users"
import { Grid } from "@tidiui/icons/react/grid"
import { X } from "@tidiui/icons/react/x"
import { BarChart3, Building2, Crown, History, UserCog, Wallet } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { BrandMark } from "@/components/brand-mark"
import { JiggiBriefcase, JiggiCalendar } from "@/components/icons/jiggicons"
import { useSubscription } from "@/lib/context/subscription-context"
import { useAuth } from "@/lib/context/auth-context"
import { useLanguage } from "@/lib/i18n/language-context"
import { AUDIT_COPY } from "@/lib/i18n/audit-copy"
import { SHIFTS_COPY } from "@/lib/i18n/shifts-copy"
import { PLANS_COPY, getPlanKey } from "@/lib/i18n/plans-copy"
import { Subscribes } from "@/lib/types/dtos"

interface CompanySidebarProps {
  mobileOpen?: boolean
  onCloseMobile?: () => void
}

export function CompanySidebar({ mobileOpen = false, onCloseMobile }: CompanySidebarProps) {
  const pathname = usePathname()
  const { logout } = useAuth()
  const { app, locale } = useLanguage()
  const plansCopy = PLANS_COPY[locale]
  const { company } = useSubscription()

  const navigation = [
    { name: app.navCompany.dashboard, href: "/company/dashboard", icon: (active: boolean) => <Grid size={18} finish={active ? "duotone" : "outline"} /> },
    { name: app.navCompany.clients, href: "/company/clients", icon: (active: boolean) => <Users size={18} finish={active ? "duotone" : "outline"} /> },
    { name: app.navCompany.users, href: "/company/users", icon: () => <UserCog className="h-[18px] w-[18px]" aria-hidden="true" /> },
    { name: app.navCompany.orders, href: "/company/orders", icon: (active: boolean) => <ShoppingCart size={18} finish={active ? "duotone" : "outline"} /> },
    { name: app.navCompany.appointments, href: "/company/appointments", icon: () => <JiggiCalendar className="h-[18px] w-[18px]" /> },
    { name: app.navCompany.services, href: "/company/services", icon: () => <JiggiBriefcase className="h-[18px] w-[18px]" /> },
    { name: app.navCompany.reports, href: "/company/reports", icon: () => <BarChart3 className="h-[18px] w-[18px]" aria-hidden="true" /> },
    { name: SHIFTS_COPY[locale].navTitle, href: "/company/shifts", icon: () => <Wallet className="h-[18px] w-[18px]" aria-hidden="true" /> },
    { name: AUDIT_COPY[locale].navTitle, href: "/company/audit", icon: () => <History className="h-[18px] w-[18px]" aria-hidden="true" /> },
    { name: app.navCompany.profile, href: "/company/profile", icon: () => <Building2 className="h-[18px] w-[18px]" aria-hidden="true" /> },
  ]

  const planKey = company ? getPlanKey(company.Subscribe) : null
  const planName = planKey ? plansCopy.plans[planKey].name : null

  const content = (
    <div className="flex h-full flex-col border-r border-[var(--rule)] bg-[var(--surface-band)]">
      <div className="flex h-16 shrink-0 items-center justify-between border-b border-[var(--rule)] px-5">
        <Link href="/" className="group flex items-center gap-2.5" aria-label={app.common.brandName}>
          <BrandMark size="sm" />
          <span className="font-display text-base font-semibold tracking-tight text-[var(--ink)]">
            {app.common.brandName}
          </span>
        </Link>
        {onCloseMobile && (
          <Button
            variant="ghost"
            size="icon-sm"
            className="lg:hidden"
            onClick={onCloseMobile}
            aria-label={app.common.cancel}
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
                  ? "border border-[var(--brand-soft-border)] bg-white text-[var(--brand)] shadow-xs"
                  : "border border-transparent text-[var(--ink-secondary)] hover:bg-white/70 hover:text-[var(--ink)]",
              )}
            >
              <span className={cn("shrink-0", isActive ? "text-[var(--brand)]" : "text-[var(--ink-muted)]")}>
                {item.icon(isActive)}
              </span>
              <span className="truncate">{item.name}</span>
            </Link>
          )
        })}
      </nav>

      <div className="space-y-2 border-t border-[var(--rule)] p-3">
        {planName && (
          <Link
            href="/company/profile#plans"
            onClick={onCloseMobile}
            className="pressable flex items-center justify-between rounded-xl border border-[var(--rule)] bg-white px-3 py-2.5 text-xs hover:border-[var(--brand)]"
          >
            <span className="flex items-center gap-1.5 text-[var(--ink-secondary)]">
              <Crown className="h-3.5 w-3.5 text-[var(--brand)]" aria-hidden="true" />
              {plansCopy.currentPlanLabel}
            </span>
            <Badge
              variant={company?.Subscribe === Subscribes.Pro ? "default" : "secondary"}
              className={company?.Subscribe === Subscribes.Pro ? "bg-[var(--brand)] text-white" : ""}
            >
              {planName}
            </Badge>
          </Link>
        )}
        <Button
          variant="ghost"
          className="w-full justify-start gap-3 text-[var(--destructive)] hover:bg-[#fbf1ee] hover:text-[var(--destructive)]"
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
      <aside className="hidden h-dvh w-64 shrink-0 lg:block">{content}</aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true">
          <div
            className="absolute inset-0 bg-[#101920]/45 backdrop-blur-[2px] transition-opacity duration-200"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside
            className="ledger-shadow absolute inset-y-0 left-0 w-72 max-w-[85vw] transition-transform duration-250 ease-[cubic-bezier(0.32,0.72,0,1)]"
            style={{ transform: "translateX(0)" }}
          >
            {content}
          </aside>
        </div>
      )}
    </>
  )
}
