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
      icon: <ShoppingCart size={18} finish="duotone" shape="roundy" className="text-[var(--brand)]" />,
    },
    {
      title: app.userDashboard.completedOrders,
      value: completedOrders,
      icon: <CheckCircle size={18} finish="duotone" shape="roundy" className="text-[var(--brand)]" />,
    },
    {
      title: app.userDashboard.pendingOrders,
      value: pendingOrders,
      icon: <JiggiClock className="h-[18px] w-[18px] text-[#b45309]" />,
    },
    {
      title: app.userDashboard.upcomingAppointments,
      value: upcomingAppointments,
      icon: <JiggiCalendar className="h-[18px] w-[18px] text-[var(--brand)]" />,
    },
  ]

  return (
    <div className="enter-rise space-y-6">
      <div>
        <h1 className="font-display text-balance text-2xl font-semibold tracking-tight text-[var(--ink)] sm:text-3xl">
          {app.userDashboard.title}
        </h1>
        <p className="mt-1 text-pretty text-sm text-[var(--ink-secondary)] sm:text-base">
          {app.userDashboard.subtitle}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((stat) => (
          <Card key={stat.title} className="border-[var(--rule)] bg-white">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-[var(--ink-secondary)]">{stat.title}</CardTitle>
              <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--brand-soft-border)] bg-[var(--brand-soft)]">
                {stat.icon}
              </span>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <Skeleton className="h-8 w-16" />
              ) : (
                <div className="font-display text-2xl font-semibold tabular-nums tracking-tight text-[var(--ink)]">
                  {stat.value}
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="border-[var(--rule)] bg-white">
          <CardHeader>
            <CardTitle className="font-display text-lg tracking-tight text-[var(--ink)]">
              {app.userDashboard.recentOrdersTitle}
            </CardTitle>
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
              <p className="py-6 text-center text-sm text-[var(--ink-muted)]">{app.userDashboard.noOrders}</p>
            ) : (
              <div className="divide-y divide-[var(--rule)]">
                {recentOrders.map((order) => (
                  <div key={order.Id} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                    <div className="min-w-0">
                      <p className="truncate font-medium text-[var(--ink)]">
                        {order.Description || app.userDashboard.orderLabel}
                      </p>
                      <p className="text-xs tabular-nums text-[var(--ink-muted)]">
                        {new Date(order.Date).toLocaleDateString(intlLocale)}
                      </p>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="mb-1 text-sm font-semibold tabular-nums text-[var(--ink)]">
                        {order.Sum.toFixed(2)}
                      </p>
                      {getStatusBadge(order.Status)}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="border-[var(--rule)] bg-white">
          <CardHeader>
            <CardTitle className="font-display text-lg tracking-tight text-[var(--ink)]">
              {app.userDashboard.upcomingTitle}
            </CardTitle>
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
              <p className="py-6 text-center text-sm text-[var(--ink-muted)]">{app.userDashboard.noAppointments}</p>
            ) : (
              <div className="divide-y divide-[var(--rule)]">
                {upcomingAppointmentsList.map((appointment) => (
                  <div key={appointment.Id} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                    <div className="min-w-0">
                      <p className="font-medium text-[var(--ink)]">{app.userDashboard.appointmentLabel}</p>
                      <p className="text-xs tabular-nums text-[var(--ink-muted)]">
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
