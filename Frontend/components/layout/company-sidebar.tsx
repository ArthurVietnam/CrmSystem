"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  BarChart3,
  Briefcase,
  Building2,
  Calendar,
  LayoutDashboard,
  LogOut,
  ShoppingCart,
  UserCog,
  Users,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/lib/context/auth-context"
import { useLanguage } from "@/lib/i18n/language-context"

export function CompanySidebar() {
  const pathname = usePathname()
  const { logout } = useAuth()
  const { app } = useLanguage()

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

      <div className="border-t border-border p-3">
        <Button variant="ghost" className="w-full justify-start gap-3 text-destructive" onClick={logout}>
          <LogOut className="h-5 w-5" />
          {app.common.logout}
        </Button>
      </div>
    </aside>
  )
}
