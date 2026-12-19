"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { companyApi } from "@/lib/api/company"
import type { StatisticsReadDto } from "@/lib/types/dtos"
import { Users, ShoppingCart, DollarSign, Calendar } from "lucide-react"
import { Skeleton } from "@/components/ui/skeleton"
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
      icon: Users,
      color: "text-blue-500",
    },
    {
      title: app.companyDashboard.totalOrders,
      value: stats?.TotalOrders ?? 0,
      icon: ShoppingCart,
      color: "text-emerald-500",
    },
    {
      title: app.companyDashboard.totalRevenue,
      value: stats?.TotalRevenue?.toFixed(2) ?? "0.00",
      icon: DollarSign,
      color: "text-yellow-500",
    },
    {
      title: app.companyDashboard.totalAppointments,
      value: stats?.TotalAppointments ?? 0,
      icon: Calendar,
      color: "text-purple-500",
    },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-balance">{app.companyDashboard.title}</h1>
        <p className="text-pretty text-muted-foreground">{app.companyDashboard.subtitle}</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {statCards.map((stat) => (
          <Card key={stat.title}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">{stat.title}</CardTitle>
              <stat.icon className={`h-5 w-5 ${stat.color}`} />
            </CardHeader>
            <CardContent>
              {isLoading ? <Skeleton className="h-8 w-24" /> : <div className="text-2xl font-bold">{stat.value}</div>}
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>{app.companyDashboard.recentActivityTitle}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">{app.companyDashboard.recentActivityEmpty}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{app.companyDashboard.quickActionsTitle}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <p className="text-sm text-muted-foreground">{app.companyDashboard.quickActionsDesc}</p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
