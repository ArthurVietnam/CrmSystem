"use client"

import { useEffect, useState } from "react"
import { CalendarIcon, Eye, Pencil, Plus, Search } from "lucide-react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Skeleton } from "@/components/ui/skeleton"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { AppointmentDialog } from "@/components/dialogs/appointment-dialog"
import { AppointmentDetailsDialog } from "@/components/dialogs/appointment-details-dialog"
import { PaymentStatusBadge } from "@/components/shifts/payment-status-badge"
import { appointmentsApi } from "@/lib/api/appointments"
import { appointmentServicesApi } from "@/lib/api/appointment-services"
import { createTraceId } from "@/lib/api/client"
import { clientsApi } from "@/lib/api/clients"
import { servicesApi } from "@/lib/api/services"
import { useToast } from "@/hooks/use-toast"
import { useLanguage } from "@/lib/i18n/language-context"
import { useAuth } from "@/lib/context/auth-context"
import { useSubscription } from "@/lib/context/subscription-context"
import { PLANS_COPY } from "@/lib/i18n/plans-copy"
import { POS_COPY } from "@/lib/i18n/pos-copy"
import { SHIFTS_COPY } from "@/lib/i18n/shifts-copy"
import { trackEvent } from "@/lib/analytics/posthog"
import { formatActionError } from "@/lib/api/error-message"
import {
  PaymentStatus,
  type AppointmentCreateDto,
  type AppointmentReadDto,
  type AppointmentServiceCreateDto,
  type AppointmentUpdateDto,
  type ClientReadDto,
  type ServiceReadDto,
} from "@/lib/types/dtos"

export default function UserAppointmentsPage() {
  const [appointments, setAppointments] = useState<AppointmentReadDto[]>([])
  const [filteredAppointments, setFilteredAppointments] = useState<AppointmentReadDto[]>([])
  const [clients, setClients] = useState<ClientReadDto[]>([])
  const [services, setServices] = useState<ServiceReadDto[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [paymentFilter, setPaymentFilter] = useState<string>("all")
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingAppointment, setEditingAppointment] = useState<AppointmentReadDto | null>(null)
  const [detailsOpen, setDetailsOpen] = useState(false)
  const [viewingAppointment, setViewingAppointment] = useState<AppointmentReadDto | null>(null)
  const { toast } = useToast()
  const { app, intlLocale, locale } = useLanguage()
  const { canManageCatalog } = useAuth()
  const posCopy = POS_COPY[locale]
  const shiftCopy = SHIFTS_COPY[locale]
  const { isExpired, isFree } = useSubscription()
  const lockTitle = isExpired ? PLANS_COPY[locale].lockedActionReason(isFree) : undefined

  useEffect(() => {
    loadData()
  }, [])

  useEffect(() => {
    let filtered = appointments

    if (searchQuery) {
      const q = searchQuery.toLowerCase()
      filtered = filtered.filter((appointment) => {
        const clientName = clients.find((c) => c.Id === appointment.ClientId)?.Name || ""
        return (
          clientName.toLowerCase().includes(q) ||
          appointment.Comment?.toLowerCase().includes(q) ||
          appointment.Id.toLowerCase().includes(q)
        )
      })
    }

    if (statusFilter !== "all") {
      filtered = filtered.filter((appointment) => appointment.Status === Number(statusFilter))
    }

    if (paymentFilter !== "all") {
      filtered = filtered.filter((appointment) => appointment.PaymentStatus === Number(paymentFilter))
    }

    setFilteredAppointments(filtered)
  }, [searchQuery, statusFilter, paymentFilter, appointments, clients])

  const loadData = async () => {
    try {
      const [appointmentsData, clientsData, servicesData] = await Promise.all([
        appointmentsApi.getByCompany(),
        clientsApi.getByCompany(),
        servicesApi.getByCompany(),
      ])
      setAppointments(appointmentsData)
      setFilteredAppointments(appointmentsData)
      setClients(clientsData)
      setServices(servicesData)
    } catch {
      toast({ title: app.common.error, description: app.appointments.loadError, variant: "destructive" })
    } finally {
      setIsLoading(false)
    }
  }

  const handleCreate = async (
    data: AppointmentCreateDto,
    selectedServices: Omit<AppointmentServiceCreateDto, "AppointmentId">[],
  ) => {
    try {
      const traceId = createTraceId()
      const created = await appointmentsApi.create(data, traceId)
      for (const item of selectedServices) {
        await appointmentServicesApi.create(
          {
            AppointmentId: created.Id,
            ServiceId: item.ServiceId,
            Count: item.Count,
          },
          traceId,
        )
      }
      trackEvent("appointment_created", { portal: "user", services_count: selectedServices.length })
      toast({ title: app.common.success, description: app.appointments.createSuccess })
      loadData()
    } catch (error) {
      toast({
        title: app.common.error,
        description: formatActionError(error, app.appointments.createError, locale),
        variant: "destructive",
      })
      throw error
    }
  }

  const handleUpdate = async (data: AppointmentUpdateDto) => {
    if (!canManageCatalog || !editingAppointment) return
    try {
      await appointmentsApi.update(editingAppointment.Id, data)
      toast({ title: app.common.success, description: app.appointments.updateSuccess })
      loadData()
      setEditingAppointment(null)
    } catch {
      toast({ title: app.common.error, description: app.appointments.updateError, variant: "destructive" })
    }
  }

  const getClientName = (clientId: string) =>
    clients.find((c) => c.Id === clientId)?.Name || app.common.unknownClient

  const getStatusBadge = (status: number) => {
    const statusNames = [
      app.common.statuses.scheduled,
      app.common.statuses.inProgress,
      app.common.statuses.done,
      app.common.statuses.canceled,
    ]
    const variants: Record<number, "default" | "secondary" | "destructive" | "outline"> = {
      0: "outline",
      1: "secondary",
      2: "default",
      3: "destructive",
    }
    return <Badge variant={variants[status] || "outline"}>{statusNames[status] || app.common.unknown}</Badge>
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-balance">{app.appointments.userTitle}</h1>
          <p className="text-pretty text-muted-foreground">{app.appointments.userSubtitle}</p>
        </div>
        <Button
          disabled={isExpired}
          title={lockTitle}
          onClick={() => {
            if (isExpired) return
            setEditingAppointment(null)
            setDialogOpen(true)
          }}
        >
          <Plus className="mr-2 h-4 w-4" />
          {app.appointments.createButton}
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{app.appointments.listTitle}</CardTitle>
          <CardDescription>{app.appointments.listDesc}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="mb-4 flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder={app.appointments.searchPlaceholder}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full sm:w-[180px]">
                <SelectValue placeholder={app.appointments.statusPlaceholder} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{app.common.allStatuses}</SelectItem>
                <SelectItem value="0">{app.common.statuses.scheduled}</SelectItem>
                <SelectItem value="1">{app.common.statuses.inProgress}</SelectItem>
                <SelectItem value="2">{app.common.statuses.done}</SelectItem>
                <SelectItem value="3">{app.common.statuses.canceled}</SelectItem>
              </SelectContent>
            </Select>
            <Select value={paymentFilter} onValueChange={setPaymentFilter}>
              <SelectTrigger className="w-full sm:w-[180px]">
                <SelectValue placeholder={posCopy.allPayments} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{posCopy.allPayments}</SelectItem>
                <SelectItem value={String(PaymentStatus.Paid)}>{shiftCopy.paidBadge}</SelectItem>
                <SelectItem value={String(PaymentStatus.Unpaid)}>{shiftCopy.unpaidBadge}</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {isLoading ? (
            <div className="space-y-2">
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
            </div>
          ) : filteredAppointments.length === 0 ? (
            <div className="py-8 text-center text-muted-foreground">
              {searchQuery || statusFilter !== "all" || paymentFilter !== "all" ? app.appointments.emptyFilter : app.appointments.emptyList}
            </div>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-[var(--rule)] bg-white">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{app.common.fields.client}</TableHead>
                    <TableHead>{app.common.fields.dateTime}</TableHead>
                    <TableHead>{posCopy.sumCol}</TableHead>
                    <TableHead>{app.common.fields.comment}</TableHead>
                    <TableHead>{app.common.fields.status}</TableHead>
                    <TableHead className="text-right">{app.common.actions}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredAppointments.map((appointment) => (
                    <TableRow key={appointment.Id}>
                      <TableCell className="font-medium">{getClientName(appointment.ClientId)}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2 tabular-nums">
                          <CalendarIcon className="h-4 w-4 text-muted-foreground" />
                          {new Date(appointment.DateTime).toLocaleString(intlLocale)}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          <div className="font-semibold tabular-nums">
                            {(appointment.Sum ?? 0).toFixed(2)} {posCopy.currency}
                          </div>
                          <PaymentStatusBadge
                            paymentStatus={appointment.PaymentStatus}
                            paymentMethod={appointment.PaymentMethod}
                            cashAmount={appointment.CashAmount}
                            cardAmount={appointment.CardAmount}
                            refundedAmount={appointment.RefundedAmount}
                          />
                        </div>
                      </TableCell>
                      <TableCell>{appointment.Comment || "-"}</TableCell>
                      <TableCell>{getStatusBadge(appointment.Status)}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            aria-label={posCopy.appointmentDetailsTitle}
                            title={posCopy.appointmentDetailsTitle}
                            onClick={() => {
                              setViewingAppointment(appointment)
                              setDetailsOpen(true)
                            }}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          {canManageCatalog && (
                            <Button
                              variant="ghost"
                              size="icon"
                              disabled={isExpired}
                              aria-label={app.common.update}
                              title={lockTitle || app.common.update}
                              onClick={() => {
                                if (isExpired) return
                                setEditingAppointment(appointment)
                                setDialogOpen(true)
                              }}
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      <AppointmentDialog
        open={dialogOpen}
        onOpenChange={(open) => {
          setDialogOpen(open)
          if (!open) setEditingAppointment(null)
        }}
        appointment={canManageCatalog ? editingAppointment : null}
        clients={clients}
        services={services}
        onCreate={handleCreate}
        onUpdate={handleUpdate}
        onServicesChanged={loadData}
      />

      <AppointmentDetailsDialog
        open={detailsOpen}
        onOpenChange={setDetailsOpen}
        appointment={viewingAppointment}
        clientName={viewingAppointment ? getClientName(viewingAppointment.ClientId) : ""}
        services={services}
      />
    </div>
  )
}
