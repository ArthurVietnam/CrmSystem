"use client"

import { useEffect, useState } from "react"
import { Calendar, CreditCard, FileText, Loader2, Printer, Wallet } from "lucide-react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { appointmentServicesApi } from "@/lib/api/appointment-services"
import { useLanguage } from "@/lib/i18n/language-context"
import { POS_COPY } from "@/lib/i18n/pos-copy"
import { SHIFTS_COPY } from "@/lib/i18n/shifts-copy"
import { PaymentStatus, StatusOfWork } from "@/lib/types/dtos"
import type { AppointmentReadDto, AppointmentServiceReadDto, ServiceReadDto } from "@/lib/types/dtos"
import { PaymentStatusBadge } from "@/components/shifts/payment-status-badge"
import { EntityHistorySection } from "@/components/audit/entity-history-section"

interface AppointmentDetailsDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  appointment: AppointmentReadDto | null
  clientName: string
  services: ServiceReadDto[]
  onPay?: (appointment: AppointmentReadDto) => void
  payDisabled?: boolean
  payDisabledTitle?: string
}

export function AppointmentDetailsDialog({
  open,
  onOpenChange,
  appointment,
  clientName,
  services,
  onPay,
  payDisabled = false,
  payDisabledTitle,
}: AppointmentDetailsDialogProps) {
  const [items, setItems] = useState<AppointmentServiceReadDto[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const { app, intlLocale, locale } = useLanguage()
  const copy = POS_COPY[locale]
  const shiftCopy = SHIFTS_COPY[locale]

  useEffect(() => {
    if (!appointment || !open) return
    setIsLoading(true)
    appointmentServicesApi
      .getByAppointment(appointment.Id)
      .then(setItems)
      .catch(() => setItems([]))
      .finally(() => setIsLoading(false))
  }, [appointment, open])

  const getStatusBadge = (status: StatusOfWork) => {
    const config = {
      [StatusOfWork.Sheduled]: { label: app.common.statuses.scheduled, variant: "outline" as const },
      [StatusOfWork.InProgress]: { label: app.common.statuses.inProgress, variant: "secondary" as const },
      [StatusOfWork.Done]: { label: app.common.statuses.done, variant: "default" as const },
      [StatusOfWork.Canceled]: { label: app.common.statuses.canceled, variant: "destructive" as const },
    }
    const { label, variant } = config[status] || { label: app.common.unknown, variant: "outline" as const }
    return <Badge variant={variant}>{label}</Badge>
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

  if (!appointment) return null

  const computedTotal = items.length > 0 ? items.reduce((sum, i) => sum + i.TotalPrice, 0) : appointment.Sum ?? 0

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="details-printable max-h-[90vh] w-[96vw] max-w-4xl overflow-y-auto">
        <DialogHeader>
          <div className="flex flex-wrap items-center justify-between gap-2 pr-6">
            <DialogTitle className="font-display text-xl font-semibold text-[var(--ink)]">
              {copy.appointmentDetailsTitle} #{appointment.Id.slice(0, 8)}
            </DialogTitle>
            <div className="print-hide flex items-center gap-2">
              {onPay && appointment.PaymentStatus !== PaymentStatus.Paid && computedTotal > 0 && (
                <Button
                  type="button"
                  size="sm"
                  disabled={payDisabled}
                  title={payDisabledTitle}
                  onClick={() => {
                    onOpenChange(false)
                    onPay(appointment)
                  }}
                >
                  <CreditCard className="mr-1.5 h-4 w-4" />
                  {shiftCopy.payBtn}
                </Button>
              )}
              <Button type="button" size="sm" variant="outline" onClick={() => window.print()}>
                <Printer className="mr-1.5 h-4 w-4" />
                {shiftCopy.printBtn}
              </Button>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="flex items-center gap-3 rounded-lg border border-[var(--rule)] p-3">
              <Calendar className="h-5 w-5 text-[var(--ink-muted)]" />
              <div>
                <p className="text-xs font-medium text-[var(--ink-secondary)]">{clientName}</p>
                <p className="text-sm font-medium tabular-nums text-[var(--ink)]">
                  {new Date(appointment.DateTime).toLocaleString(intlLocale)}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 rounded-lg border border-[var(--rule)] p-3">
              <Wallet className="h-5 w-5 text-[var(--brand)]" />
              <div>
                <p className="text-xs font-medium text-[var(--ink-secondary)]">{app.orders.totalAmount}</p>
                <p className="text-sm font-semibold tabular-nums text-[var(--ink)]">
                  {computedTotal.toFixed(2)} {copy.currency}
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--rule)] p-3">
            <div className="space-y-1">
              <p className="text-sm font-medium text-[var(--ink)]">{shiftCopy.colMethod}</p>
              {appointment.PaymentStatus === PaymentStatus.Paid && appointment.CashTendered != null && (
                <p className="text-xs tabular-nums text-[var(--ink-secondary)]">
                  {copy.receivedLabel}: {appointment.CashTendered.toFixed(2)} {copy.currency} · {copy.changeLabel}:{" "}
                  {(appointment.ChangeDue ?? 0).toFixed(2)} {copy.currency}
                </p>
              )}
            </div>
            <PaymentStatusBadge
              paymentStatus={appointment.PaymentStatus}
              paymentMethod={appointment.PaymentMethod}
              cashAmount={appointment.CashAmount}
              cardAmount={appointment.CardAmount}
              refundedAmount={appointment.RefundedAmount}
            />
          </div>

          {appointment.Comment && (
            <div className="flex items-start gap-3 rounded-lg border border-[var(--rule)] p-3">
              <FileText className="mt-0.5 h-5 w-5 text-[var(--ink-muted)]" />
              <p className="text-sm text-[var(--ink-secondary)]">{appointment.Comment}</p>
            </div>
          )}

          <div className="flex items-center justify-between rounded-lg border border-[var(--rule)] p-3">
            <span className="text-sm font-medium text-[var(--ink)]">{app.common.fields.status}</span>
            {getStatusBadge(appointment.Status)}
          </div>

          <div className="space-y-2">
            <h3 className="text-sm font-semibold text-[var(--ink)]">{copy.servicesInAppointment}</h3>
            {isLoading ? (
              <div className="flex justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin text-[var(--ink-muted)]" />
              </div>
            ) : items.length > 0 ? (
              <div className="overflow-x-auto rounded-md border border-[var(--rule)]">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{app.common.fields.service}</TableHead>
                      <TableHead className="text-right">{app.common.fields.price}</TableHead>
                      <TableHead className="text-right">{app.common.fields.quantity}</TableHead>
                      <TableHead className="text-right">{app.common.fields.total}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {items.map((item) => (
                      <TableRow key={item.Id}>
                        <TableCell>{resolveServiceName(item)}</TableCell>
                        <TableCell className="text-right tabular-nums">
                          {item.Price.toFixed(2)} {copy.currency}
                        </TableCell>
                        <TableCell className="text-right tabular-nums">{item.Count}</TableCell>
                        <TableCell className="text-right font-semibold tabular-nums">
                          {item.TotalPrice.toFixed(2)} {copy.currency}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            ) : (
              <p className="py-4 text-center text-sm text-[var(--ink-muted)]">{copy.noServicesInAppointment}</p>
            )}
          </div>

          <EntityHistorySection entityId={appointment.Id} />
        </div>
      </DialogContent>
    </Dialog>
  )
}
