"use client"

import { useEffect, useState } from "react"
import { CheckCircle } from "@tidiui/icons/react/check-circle"
import { ShoppingCart } from "@tidiui/icons/react/shopping-cart"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { Badge } from "@/components/ui/badge"
import { JiggiCalendar, JiggiClock } from "@/components/icons/jiggicons"
import { ordersApi } from "@/lib/api/orders"
import { appointmentsApi } from "@/lib/api/appointments"
import type { OrderReadDto, AppointmentReadDto } from "@/lib/types/dtos"
import { useToast } from "@/hooks/use-toast"
import { useLanguage } from "@/lib/i18n/language-context"

export default function UserDashboard() {
  const [orders, setOrders] = useState<OrderReadDto[]>([])
  const [appointments, setAppointments] = useState<AppointmentReadDto[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const { toast } = useToast()
  const { app, intlLocale } = useLanguage()

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      const [ordersData, appointmentsData] = await Promise.all([
        ordersApi.getByCompany(),
        appointmentsApi.getByCompany(),
      ])
      setOrders(ordersData)
      setAppointments(appointmentsData)
    } catch {
      toast({
        title: app.common.error,
        description: app.userDashboard.loadError,
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const completedOrders = orders.filter((o) => o.Status === 2).length
  const pendingOrders = orders.filter((o) => o.Status === 0 || o.Status === 1).length
  const upcomingAppointments = appointments.filter((a) => a.Status === 0).length

  const recentOrders = orders.slice(0, 5)
  const upcomingAppointmentsList = appointments.filter((a) => a.Status === 0).slice(0, 5)

  const getStatusText = (status: number): string => {
    const statusMap: Record<number, string> = {
      0: app.common.statuses.scheduled,
      1: app.common.statuses.inProgress,
      2: app.common.statuses.done,
      3: app.common.statuses.canceled,
    }
    return statusMap[status] || app.common.unknown
  }

  const getStatusBadge = (status: number) => {
    const variants: Record<number, "default" | "secondary" | "destructive" | "outline"> = {
      0: "outline",
      1: "secondary",
      2: "default",
      3: "destructive",
    }
    return <Badge variant={variants[status] || "outline"}>{getStatusText(status)}</Badge>
  }

  const statCards = [
    {
      title: app.userDashboard.totalOrders,
      value: orders.length,
      icon: <ShoppingCart size={18} finish="duotone" shape="roundy" className="text-emerald-400" />,
    },
    {
      title: app.userDashboard.completedOrders,
      value: completedOrders,
      icon: <CheckCircle size={18} finish="duotone" shape="roundy" className="text-emerald-400" />,
    },
    {
      title: app.userDashboard.pendingOrders,
      value: pendingOrders,
      icon: <JiggiClock className="h-[18px] w-[18px] text-amber-300" />,
    },
    {
      title: app.userDashboard.upcomingAppointments,
      value: upcomingAppointments,
      icon: <JiggiCalendar className="h-[18px] w-[18px] text-emerald-400" />,
    },
  ]

  return (
    <div className="enter-rise space-y-6">
      <div>
        <h1 className="text-balance text-2xl font-semibold tracking-tight sm:text-3xl">
          {app.userDashboard.title}
        </h1>
        <p className="mt-1 text-pretty text-sm text-muted-foreground sm:text-base">
          {app.userDashboard.subtitle}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((stat) => (
          <Card key={stat.title}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">{stat.title}</CardTitle>
              <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-border/75 bg-background/60">
                {stat.icon}
              </span>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <Skeleton className="h-8 w-16" />
              ) : (
                <div className="text-2xl font-semibold tabular-nums tracking-tight">{stat.value}</div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg tracking-tight">{app.userDashboard.recentOrdersTitle}</CardTitle>
            <CardDescription>{app.userDashboard.recentOrdersDesc}</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-2">
                <Skeleton className="h-14 w-full" />
                <Skeleton className="h-14 w-full" />
                <Skeleton className="h-14 w-full" />
              </div>
            ) : recentOrders.length === 0 ? (
              <p className="py-6 text-center text-sm text-muted-foreground">{app.userDashboard.noOrders}</p>
            ) : (
              <div className="divide-y divide-border/60">
                {recentOrders.map((order) => (
                  <div key={order.Id} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                    <div className="min-w-0">
                      <p className="truncate font-medium">{order.Description || app.userDashboard.orderLabel}</p>
                      <p className="text-xs tabular-nums text-muted-foreground">
                        {new Date(order.Date).toLocaleDateString(intlLocale)}
                      </p>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="mb-1 text-sm font-medium tabular-nums">{order.Sum.toFixed(2)}</p>
                      {getStatusBadge(order.Status)}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg tracking-tight">{app.userDashboard.upcomingTitle}</CardTitle>
            <CardDescription>{app.userDashboard.upcomingDesc}</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-2">
                <Skeleton className="h-14 w-full" />
                <Skeleton className="h-14 w-full" />
                <Skeleton className="h-14 w-full" />
              </div>
            ) : upcomingAppointmentsList.length === 0 ? (
              <p className="py-6 text-center text-sm text-muted-foreground">{app.userDashboard.noAppointments}</p>
            ) : (
              <div className="divide-y divide-border/60">
                {upcomingAppointmentsList.map((appointment) => (
                  <div key={appointment.Id} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                    <div className="min-w-0">
                      <p className="font-medium">{app.userDashboard.appointmentLabel}</p>
                      <p className="text-xs tabular-nums text-muted-foreground">
                        {new Date(appointment.DateTime).toLocaleString(intlLocale)}
                      </p>
                    </div>
                    <div className="shrink-0 text-right">{getStatusBadge(appointment.Status)}</div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
