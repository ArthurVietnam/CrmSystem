"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { appointmentsApi } from "@/lib/api/appointments"
import { clientsApi } from "@/lib/api/clients"
import { servicesApi } from "@/lib/api/services"
import type {
  AppointmentReadDto,
  AppointmentCreateDto,
  AppointmentUpdateDto,
  ClientReadDto,
  ServiceReadDto,
} from "@/lib/types/dtos"
import { useToast } from "@/hooks/use-toast"
import { Plus, Search, Pencil, Trash2, CalendarIcon } from "lucide-react"
import { Skeleton } from "@/components/ui/skeleton"
import { AppointmentDialog } from "@/components/dialogs/appointment-dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useLanguage } from "@/lib/i18n/language-context"
import { useSubscription } from "@/lib/context/subscription-context"
import { PLANS_COPY } from "@/lib/i18n/plans-copy"
import { trackEvent } from "@/lib/analytics/posthog"
import { formatActionError } from "@/lib/api/error-message"

export default function AppointmentsPage() {
  const [appointments, setAppointments] = useState<AppointmentReadDto[]>([])
  const [filteredAppointments, setFilteredAppointments] = useState<AppointmentReadDto[]>([])
  const [clients, setClients] = useState<ClientReadDto[]>([])
  const [services, setServices] = useState<ServiceReadDto[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingAppointment, setEditingAppointment] = useState<AppointmentReadDto | null>(null)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [appointmentToDelete, setAppointmentToDelete] = useState<AppointmentReadDto | null>(null)
  const { toast } = useToast()
  const { app, intlLocale, locale } = useLanguage()
  const { isExpired, isFree } = useSubscription()
  const lockTitle = isExpired ? PLANS_COPY[locale].lockedActionReason(isFree) : undefined

  useEffect(() => {
    loadData()
  }, [])

  useEffect(() => {
    let filtered = appointments

    if (searchQuery) {
      filtered = filtered.filter((appointment) => {
        const client = clients.find((c) => c.Id === appointment.ClientId)
        const service = services.find((s) => s.Id === appointment.ServiceId)
        return (
          client?.Name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          service?.ServiceName.toLowerCase().includes(searchQuery.toLowerCase())
        )
      })
    }

    if (statusFilter !== "all") {
      filtered = filtered.filter((appointment) => appointment.Status === Number(statusFilter))
    }

    setFilteredAppointments(filtered)
  }, [searchQuery, statusFilter, appointments, clients, services])

  const loadData = async () => {
    try {
      const [appointmentsData, clientsData, servicesData] = await Promise.all([
        appointmentsApi.getAll(),
        clientsApi.getAll(),
        servicesApi.getAll(),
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

  const handleCreate = async (data: AppointmentCreateDto) => {
    try {
      await appointmentsApi.create(data)
      trackEvent("appointment_created", { portal: "company" })
      toast({ title: app.common.success, description: app.appointments.createSuccess })
      loadData()
      setDialogOpen(false)
    } catch (error) {
      toast({
        title: app.common.error,
        description: formatActionError(error, app.appointments.createError, locale),
        variant: "destructive",
      })
    }
  }

  const handleUpdate = async (data: AppointmentUpdateDto) => {
    if (!editingAppointment) return
    try {
      await appointmentsApi.update(Number(editingAppointment.Id), data)
      toast({ title: app.common.success, description: app.appointments.updateSuccess })
      loadData()
      setDialogOpen(false)
      setEditingAppointment(null)
    } catch {
      toast({ title: app.common.error, description: app.appointments.updateError, variant: "destructive" })
    }
  }

  const handleStatusChange = async (appointmentId: string, newStatus: number) => {
    try {
      await appointmentsApi.updateStatus(appointmentId, newStatus)
      toast({ title: app.common.success, description: app.appointments.statusSuccess })
      loadData()
    } catch {
      toast({ title: app.common.error, description: app.appointments.statusError, variant: "destructive" })
    }
  }

  const handleDelete = async () => {
    if (!appointmentToDelete) return
    try {
      await appointmentsApi.delete(Number(appointmentToDelete.Id))
      toast({ title: app.common.success, description: app.appointments.deleteSuccess })
      loadData()
      setDeleteDialogOpen(false)
      setAppointmentToDelete(null)
    } catch {
      toast({ title: app.common.error, description: app.appointments.deleteError, variant: "destructive" })
    }
  }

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

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-balance">{app.appointments.title}</h1>
          <p className="text-pretty text-muted-foreground">{app.appointments.companySubtitle}</p>
        </div>
        <Button disabled={isExpired} title={lockTitle} onClick={() => { if (isExpired) return; setEditingAppointment(null); setDialogOpen(true) }}>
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
              <SelectTrigger className="w-full sm:w-[190px]">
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
          </div>

          {isLoading ? (
            <div className="space-y-2">
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
            </div>
          ) : filteredAppointments.length === 0 ? (
            <div className="py-8 text-center text-muted-foreground">
              {searchQuery || statusFilter !== "all" ? app.appointments.emptyFilter : app.appointments.emptyList}
            </div>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-[var(--rule)] bg-white">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{app.common.fields.client}</TableHead>
                    <TableHead>{app.common.fields.service}</TableHead>
                    <TableHead>{app.common.fields.dateTime}</TableHead>
                    <TableHead>{app.common.fields.comment}</TableHead>
                    <TableHead>{app.common.fields.status}</TableHead>
                    <TableHead className="text-right">{app.common.actions}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredAppointments.map((appointment) => {
                    const client = clients.find((c) => c.Id === appointment.ClientId)
                    const service = services.find((s) => s.Id === appointment.ServiceId)

                    return (
                      <TableRow key={appointment.Id}>
                        <TableCell className="font-medium">{client?.Name || app.common.unknownClient}</TableCell>
                        <TableCell>{service?.ServiceName || app.common.unknownService}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <CalendarIcon className="h-4 w-4 text-muted-foreground" />
                            {new Date(appointment.DateTime).toLocaleString(intlLocale)}
                          </div>
                        </TableCell>
                        <TableCell>{appointment.Comment || "-"}</TableCell>
                        <TableCell>
                          <Select
                            value={String(appointment.Status)}
                            disabled={isExpired}
                            onValueChange={(value) => { if (!isExpired) handleStatusChange(appointment.Id, Number(value)) }}
                          >
                            <SelectTrigger className="w-[160px]" title={lockTitle}>
                              <SelectValue>{getStatusBadge(appointment.Status)}</SelectValue>
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="0">{app.common.statuses.scheduled}</SelectItem>
                              <SelectItem value="1">{app.common.statuses.inProgress}</SelectItem>
                              <SelectItem value="2">{app.common.statuses.done}</SelectItem>
                              <SelectItem value="3">{app.common.statuses.canceled}</SelectItem>
                            </SelectContent>
                          </Select>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Button
                              variant="ghost"
                              size="icon"
                              disabled={isExpired}
                              title={lockTitle}
                              onClick={() => { if (isExpired) return; setEditingAppointment(appointment); setDialogOpen(true) }}
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              disabled={isExpired}
                              title={lockTitle}
                              onClick={() => { if (isExpired) return; setAppointmentToDelete(appointment); setDeleteDialogOpen(true) }}
                            >
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      <AppointmentDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        appointment={editingAppointment}
        clients={clients}
        services={services}
        onSubmit={(data) =>
          editingAppointment
            ? handleUpdate(data as AppointmentUpdateDto)
            : handleCreate(data as AppointmentCreateDto)
        }
      />

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{app.common.areYouSure}</AlertDialogTitle>
            <AlertDialogDescription>
              {app.appointments.deleteConfirm(
                clients.find((c) => c.Id === appointmentToDelete?.ClientId)?.Name || app.common.unknownClient,
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{app.common.cancel}</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground">
              {app.common.delete}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
