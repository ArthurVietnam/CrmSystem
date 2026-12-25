"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { ArrowRight } from "@tidiui/icons/react/arrow-right"
import { ShoppingCart } from "@tidiui/icons/react/shopping-cart"
import { Users } from "@tidiui/icons/react/users"
import { Building2 } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import {
  JiggiBriefcase,
  JiggiCalendar,
  JiggiDownload,
  JiggiMoney,
} from "@/components/icons/jiggicons"
import { companyApi } from "@/lib/api/company"
import type { StatisticsReadDto } from "@/lib/types/dtos"
import { useLanguage } from "@/lib/i18n/language-context"

export default function CompanyDashboard() {
  const [stats, setStats] = useState<StatisticsReadDto | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const { app } = useLanguage()

  useEffect(() => {
    loadStats()
  }, [])

  const loadStats = async () => {
    try {
      const data = await companyApi.getStatistics()
      setStats(data)
    } catch (error) {
      console.error("Failed to load stats:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const statCards = [
    {
      title: app.companyDashboard.totalClients,
      value: stats?.TotalClients ?? 0,
      icon: <Users size={18} finish="duotone" shape="roundy" className="text-emerald-400" />,
      href: "/company/clients",
    },
    {
      title: app.companyDashboard.totalOrders,
      value: stats?.TotalOrders ?? 0,
      icon: <ShoppingCart size={18} finish="duotone" shape="roundy" className="text-emerald-400" />,
      href: "/company/orders",
    },
    {
      title: app.companyDashboard.totalRevenue,
      value: stats?.TotalRevenue?.toFixed(2) ?? "0.00",
      icon: <JiggiMoney className="h-[18px] w-[18px] text-emerald-400" />,
      href: "/company/reports",
    },
    {
      title: app.companyDashboard.totalAppointments,
      value: stats?.TotalAppointments ?? 0,
      icon: <JiggiCalendar className="h-[18px] w-[18px] text-emerald-400" />,
      href: "/company/appointments",
    },
  ]

  const quickLinks = [
    {
      label: app.navCompany.clients,
      href: "/company/clients",
      icon: <Users size={18} finish="duotone" shape="roundy" className="text-emerald-400" />,
    },
    {
      label: app.navCompany.orders,
      href: "/company/orders",
      icon: <ShoppingCart size={18} finish="duotone" shape="roundy" className="text-emerald-400" />,
    },
    {
      label: app.navCompany.appointments,
      href: "/company/appointments",
      icon: <JiggiCalendar className="h-[18px] w-[18px] text-emerald-400" />,
    },
    {
      label: app.navCompany.services,
      href: "/company/services",
      icon: <JiggiBriefcase className="h-[18px] w-[18px] text-emerald-400" />,
    },
    {
      label: app.navCompany.reports,
      href: "/company/reports",
      icon: <JiggiDownload className="h-[18px] w-[18px] text-emerald-400" />,
    },
    {
      label: app.navCompany.profile,
      href: "/company/profile",
      icon: <Building2 className="h-[18px] w-[18px] text-emerald-400" aria-hidden="true" />,
    },
  ]

  return (
    <div className="enter-rise space-y-6">
      <div>
        <h1 className="text-balance text-2xl font-semibold tracking-tight sm:text-3xl">
          {app.companyDashboard.title}
        </h1>
        <p className="mt-1 text-pretty text-sm text-muted-foreground sm:text-base">
          {app.companyDashboard.subtitle}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((stat) => (
          <Link key={stat.title} href={stat.href} className="group block">
            <Card className="hover-lift h-full transition-colors group-hover:border-emerald-500/40">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">{stat.title}</CardTitle>
                <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-emerald-500/20 bg-emerald-500/10">
                  {stat.icon}
                </span>
              </CardHeader>
              <CardContent>
                {isLoading ? (
                  <Skeleton className="h-8 w-24" />
                ) : (
                  <div className="text-2xl font-semibold tabular-nums tracking-tight">{stat.value}</div>
                )}
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.35fr_0.65fr]">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg tracking-tight">{app.companyDashboard.quickActionsTitle}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {quickLinks.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="group pressable flex items-center justify-between gap-3 rounded-xl border border-border/75 bg-background/50 px-3.5 py-3 text-sm font-medium hover:border-emerald-500/40 hover:bg-emerald-500/[0.04]"
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    {item.icon}
                    <span className="truncate">{item.label}</span>
                  </span>
                  <ArrowRight
                    size={15}
                    className="shrink-0 text-muted-foreground transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-emerald-400"
                  />
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg tracking-tight">{app.companyDashboard.recentActivityTitle}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm leading-6 text-muted-foreground">{app.companyDashboard.recentActivityEmpty}</p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
