"use client"

import { useEffect, useState } from "react"
import { Loader2, Plus, Trash2 } from "lucide-react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { ServiceBuilder, type BuilderSubmitPayload } from "@/components/pos/service-builder"
import { appointmentServicesApi } from "@/lib/api/appointment-services"
import { useLanguage } from "@/lib/i18n/language-context"
import { POS_COPY } from "@/lib/i18n/pos-copy"
import type {
  AppointmentCreateDto,
  AppointmentReadDto,
  AppointmentServiceCreateDto,
  AppointmentServiceReadDto,
  AppointmentUpdateDto,
  ClientReadDto,
  ServiceReadDto,
} from "@/lib/types/dtos"

interface AppointmentDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  appointment: AppointmentReadDto | null
  clients: ClientReadDto[]
  services: ServiceReadDto[]
  onCreate: (
    data: AppointmentCreateDto,
    selectedServices: Omit<AppointmentServiceCreateDto, "AppointmentId">[],
  ) => Promise<void>
  onUpdate: (data: AppointmentUpdateDto) => Promise<void>
  onServicesChanged?: () => void
}

function toLocalDateTimeInput(iso?: string): string {
  const date = iso ? new Date(iso) : new Date()
  if (Number.isNaN(date.getTime())) return ""
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset())
  return date.toISOString().slice(0, 16)
}

export function AppointmentDialog({
  open,
  onOpenChange,
  appointment,
  clients,
  services,
  onCreate,
  onUpdate,
  onServicesChanged,
}: AppointmentDialogProps) {
  const { app, locale } = useLanguage()
  const copy = POS_COPY[locale]

  const [isLoading, setIsLoading] = useState(false)
  const [sessionKey, setSessionKey] = useState(0)

  // Edit mode state
  const [editDateTime, setEditDateTime] = useState("")
  const [editComment, setEditComment] = useState("")
  const [existingItems, setExistingItems] = useState<AppointmentServiceReadDto[]>([])
  const [itemsLoading, setItemsLoading] = useState(false)
  const [newServiceId, setNewServiceId] = useState("")
  const [newServiceCount, setNewServiceCount] = useState(1)

  useEffect(() => {
    if (!open || !appointment) return
    setEditDateTime(toLocalDateTimeInput(appointment.DateTime))
    setEditComment(appointment.Comment || "")
    setNewServiceId("")
    setNewServiceCount(1)
    loadAppointmentServices(appointment.Id)
  }, [open, appointment])

  const loadAppointmentServices = async (appointmentId: string) => {
    setItemsLoading(true)
    try {
      const data = await appointmentServicesApi.getByAppointment(appointmentId)
      setExistingItems(data)
    } catch {
      setExistingItems([])
    } finally {
      setItemsLoading(false)
    }
  }

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) {
      setSessionKey((k) => k + 1)
    }
    onOpenChange(nextOpen)
  }

  const handleCreateSubmit = async (payload: BuilderSubmitPayload) => {
    if (!payload.clientId || !payload.dateTimeIso) return
    setIsLoading(true)
    try {
      await onCreate(
        {
          ClientId: payload.clientId,
          DateTime: payload.dateTimeIso,
          Comment: payload.note,
        },
        payload.items.map((item) => ({
          ServiceId: item.serviceId,
          Count: item.count,
        })),
      )
      setSessionKey((k) => k + 1)
      onOpenChange(false)
    } catch {
      // Parent handles toast notification
    } finally {
      setIsLoading(false)
    }
  }

  const handleUpdateSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!appointment) return
    setIsLoading(true)
    try {
      await onUpdate({
        DateTime: editDateTime ? new Date(editDateTime).toISOString() : undefined,
        Comment: editComment.trim() || undefined,
      })
      onOpenChange(false)
    } finally {
      setIsLoading(false)
    }
  }

  const handleAddServiceToExisting = async () => {
    if (!appointment || !newServiceId) return
    setItemsLoading(true)
    try {
      await appointmentServicesApi.create({
        AppointmentId: appointment.Id,
        ServiceId: newServiceId,
        Count: Math.max(1, newServiceCount),
      })
      setNewServiceId("")
      setNewServiceCount(1)
      await loadAppointmentServices(appointment.Id)
      onServicesChanged?.()
    } finally {
      setItemsLoading(false)
    }
  }

  const handleRemoveExistingService = async (itemId: string) => {
    if (!appointment) return
    setItemsLoading(true)
    try {
      await appointmentServicesApi.delete(itemId)
      await loadAppointmentServices(appointment.Id)
      onServicesChanged?.()
    } finally {
      setItemsLoading(false)
    }
  }

  const resolveServiceName = (item: AppointmentServiceReadDto): string => {
    if (item.ServiceNameSnapshot?.trim()) return item.ServiceNameSnapshot
    if (item.ServiceId) {
      const byId = services.find((s) => s.Id === item.ServiceId)
      if (byId) return byId.ServiceName
    }
    const byPrice = services.find((s) => Math.abs(s.Price - item.Price) < 0.01)
    return byPrice?.ServiceName || app.common.unknownService
  }

  if (!appointment) {
    return (
      <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogContent className="max-h-[92vh] w-[96vw] max-w-6xl overflow-y-auto p-4 sm:p-6">
          <DialogHeader className="pb-1">
            <DialogTitle className="font-display text-xl font-semibold text-[var(--ink)]">
              {copy.appointmentDialogCreateTitle}
            </DialogTitle>
          </DialogHeader>

          <ServiceBuilder
            key={`appointment-dialog-${sessionKey}`}
            mode="appointment"
            clients={clients}
            services={services}
            compactCatalog
            isSubmitting={isLoading}
            onSubmit={handleCreateSubmit}
            onCancel={() => handleOpenChange(false)}
            cancelLabel={app.common.cancel}
          />
        </DialogContent>
      </Dialog>
    )
  }

  const clientName = clients.find((c) => c.Id === appointment.ClientId)?.Name || app.common.unknownClient
  const totalSum = existingItems.reduce((sum, item) => sum + item.TotalPrice, 0)

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-h-[90vh] w-[96vw] max-w-3xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-display text-xl font-semibold text-[var(--ink)]">
            {copy.appointmentDialogEditTitle}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleUpdateSubmit} className="space-y-4">
          <div className="rounded-lg border border-[var(--rule)] bg-[var(--surface-band)] px-3.5 py-2.5 text-sm">
            <span className="text-[var(--ink-secondary)]">{app.common.fields.client}: </span>
            <span className="font-semibold text-[var(--ink)]">{clientName}</span>
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-datetime">{app.common.fields.dateTime}</Label>
            <Input
              id="edit-datetime"
              type="datetime-local"
              value={editDateTime}
              onChange={(e) => setEditDateTime(e.target.value)}
              disabled={isLoading}
              className="tabular-nums"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-comment">{app.common.fields.comment}</Label>
            <Textarea
              id="edit-comment"
              rows={2}
              value={editComment}
              onChange={(e) => setEditComment(e.target.value)}
              placeholder={app.appointments.commentPlaceholder}
              disabled={isLoading}
            />
          </div>

          {/* Manage services directly in edit modal */}
          <div className="space-y-3 rounded-xl border border-[var(--rule)] p-3.5">
            <div className="flex items-center justify-between">
              <Label className="text-sm font-semibold text-[var(--ink)]">{copy.servicesInAppointment}</Label>
              <span className="text-sm font-semibold tabular-nums text-[var(--brand)]">
                {totalSum.toFixed(2)} {copy.currency}
              </span>
            </div>

            <div className="flex flex-wrap gap-2">
              <Select value={newServiceId} onValueChange={setNewServiceId} disabled={itemsLoading || isLoading}>
                <SelectTrigger className="min-w-[180px] flex-1 bg-white">
                  <SelectValue placeholder={copy.addServiceToAppointment} />
                </SelectTrigger>
                <SelectContent>
                  {services.map((s) => (
                    <SelectItem key={s.Id} value={s.Id}>
                      {s.ServiceName} · {s.Price.toFixed(2)} {copy.currency}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Input
                type="number"
                min={1}
                value={newServiceCount}
                onChange={(e) => setNewServiceCount(Math.max(1, Number(e.target.value) || 1))}
                className="w-20 bg-white tabular-nums"
                disabled={itemsLoading || isLoading}
              />
              <Button
                type="button"
                variant="outline"
                onClick={handleAddServiceToExisting}
                disabled={!newServiceId || itemsLoading || isLoading}
              >
                <Plus className="h-4 w-4" />
              </Button>
            </div>

            {itemsLoading ? (
              <div className="flex justify-center py-4">
                <Loader2 className="h-5 w-5 animate-spin text-[var(--ink-muted)]" />
              </div>
            ) : existingItems.length === 0 ? (
              <p className="py-2 text-center text-xs text-[var(--ink-muted)]">{copy.noServicesInAppointment}</p>
            ) : (
              <ul className="divide-y divide-[var(--rule)]">
                {existingItems.map((item) => (
                  <li key={item.Id} className="flex items-center justify-between gap-2 py-2 text-sm">
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium text-[var(--ink)]">{resolveServiceName(item)}</p>
                      <p className="text-xs tabular-nums text-[var(--ink-muted)]">
                        {item.Price.toFixed(2)} × {item.Count}
                      </p>
                    </div>
                    <span className="shrink-0 font-semibold tabular-nums text-[var(--ink)]">
                      {item.TotalPrice.toFixed(2)}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRemoveExistingService(item.Id)}
                      disabled={itemsLoading || isLoading}
                      className="rounded p-1 text-[var(--ink-muted)] hover:text-[var(--destructive)]"
                      aria-label={app.common.delete}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => handleOpenChange(false)} disabled={isLoading}>
              {app.common.cancel}
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {app.common.saving}
                </>
              ) : (
                app.common.update
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
