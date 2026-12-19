"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ordersApi } from "@/lib/api/orders"
import { appointmentsApi } from "@/lib/api/appointments"
import type { OrderReadDto, AppointmentReadDto } from "@/lib/types/dtos"
import { useToast } from "@/hooks/use-toast"
import { ShoppingCart, Calendar, CheckCircle, Clock } from "lucide-react"
import { Skeleton } from "@/components/ui/skeleton"
import { Badge } from "@/components/ui/badge"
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
    { title: app.userDashboard.totalOrders, value: orders.length, icon: ShoppingCart, color: "text-blue-500" },
    { title: app.userDashboard.completedOrders, value: completedOrders, icon: CheckCircle, color: "text-emerald-500" },
    { title: app.userDashboard.pendingOrders, value: pendingOrders, icon: Clock, color: "text-yellow-500" },
    { title: app.userDashboard.upcomingAppointments, value: upcomingAppointments, icon: Calendar, color: "text-purple-500" },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-balance">{app.userDashboard.title}</h1>
        <p className="text-pretty text-muted-foreground">{app.userDashboard.subtitle}</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {statCards.map((stat) => (
          <Card key={stat.title}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">{stat.title}</CardTitle>
              <stat.icon className={`h-5 w-5 ${stat.color}`} />
            </CardHeader>
            <CardContent>
              {isLoading ? <Skeleton className="h-8 w-16" /> : <div className="text-2xl font-bold">{stat.value}</div>}
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>{app.userDashboard.recentOrdersTitle}</CardTitle>
            <CardDescription>{app.userDashboard.recentOrdersDesc}</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-2">
                <Skeleton className="h-16 w-full" />
                <Skeleton className="h-16 w-full" />
                <Skeleton className="h-16 w-full" />
              </div>
            ) : recentOrders.length === 0 ? (
              <p className="py-4 text-center text-sm text-muted-foreground">{app.userDashboard.noOrders}</p>
            ) : (
              <div className="space-y-3">
                {recentOrders.map((order) => (
                  <div key={order.Id} className="flex items-center justify-between rounded-lg border p-3">
                    <div>
                      <p className="font-medium">{order.Description || app.userDashboard.orderLabel}</p>
                      <p className="text-sm text-muted-foreground">
                        {new Date(order.Date).toLocaleDateString(intlLocale)}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-medium">{order.Sum.toFixed(2)}</p>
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
            <CardTitle>{app.userDashboard.upcomingTitle}</CardTitle>
            <CardDescription>{app.userDashboard.upcomingDesc}</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-2">
                <Skeleton className="h-16 w-full" />
                <Skeleton className="h-16 w-full" />
                <Skeleton className="h-16 w-full" />
              </div>
            ) : upcomingAppointmentsList.length === 0 ? (
              <p className="py-4 text-center text-sm text-muted-foreground">{app.userDashboard.noAppointments}</p>
            ) : (
              <div className="space-y-3">
                {upcomingAppointmentsList.map((appointment) => (
                  <div key={appointment.Id} className="flex items-center justify-between rounded-lg border p-3">
                    <div>
                      <p className="font-medium">{app.userDashboard.appointmentLabel}</p>
                      <p className="text-sm text-muted-foreground">
                        {new Date(appointment.DateTime).toLocaleString(intlLocale)}
                      </p>
                    </div>
                    <div className="text-right">{getStatusBadge(appointment.Status)}</div>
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
