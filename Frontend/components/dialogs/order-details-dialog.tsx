"use client"

import { useEffect, useState } from "react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import type { OrderReadDto, OrderServiceReadDto, ServiceReadDto } from "@/lib/types/dtos"
import { Calendar, CreditCard, FileText, Loader2, Printer, Wallet } from "lucide-react"
import { orderServicesApi } from "@/lib/api/order-services"
import { StatusOfWork, PaymentStatus } from "@/lib/types/dtos"
import { useLanguage } from "@/lib/i18n/language-context"
import { POS_COPY } from "@/lib/i18n/pos-copy"
import { SHIFTS_COPY } from "@/lib/i18n/shifts-copy"
import { PaymentStatusBadge } from "@/components/shifts/payment-status-badge"
import { EntityHistorySection } from "@/components/audit/entity-history-section"

interface OrderDetailsDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  order: OrderReadDto | null
  services: ServiceReadDto[]
  onPay?: (order: OrderReadDto) => void
  payDisabled?: boolean
  payDisabledTitle?: string
}

export function OrderDetailsDialog({
  open,
  onOpenChange,
  order,
  services,
  onPay,
  payDisabled = false,
  payDisabledTitle,
}: OrderDetailsDialogProps) {
  const [orderServices, setOrderServices] = useState<OrderServiceReadDto[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const { app, intlLocale, locale } = useLanguage()
  const posCopy = POS_COPY[locale]
  const shiftCopy = SHIFTS_COPY[locale]

  useEffect(() => {
    if (order && open) {
      loadOrderServices()
    }
  }, [order, open])

  const loadOrderServices = async () => {
    if (!order) return

    setIsLoading(true)
    try {
      const servicesData = await orderServicesApi.getByOrder(order.Id)
      setOrderServices(servicesData)
    } catch (error) {
      console.error("Error loading order services:", error)
    } finally {
      setIsLoading(false)
    }
  }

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

  const resolveServiceName = (item: OrderServiceReadDto): string => {
    if (item.ServiceNameSnapshot?.trim()) return item.ServiceNameSnapshot
    if (item.ServiceId) {
      const byId = services.find((s) => s.Id === item.ServiceId)
      if (byId) return byId.ServiceName
    }
    const byPrice = services.find((s) => Math.abs(s.Price - item.Price) < 0.01)
    return byPrice?.ServiceName || app.common.unknownService
  }

  if (!order) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="details-printable max-h-[90vh] w-[96vw] max-w-4xl overflow-y-auto">
        <DialogHeader>
          <div className="flex flex-wrap items-start justify-between gap-2 pr-6">
            <div>
              <DialogTitle>
                {app.orders.detailsTitle} #{order.Id.slice(0, 8)}
              </DialogTitle>
              <DialogDescription>{app.orders.detailsDesc}</DialogDescription>
            </div>
            <div className="print-hide flex items-center gap-2">
              {onPay && order.PaymentStatus !== PaymentStatus.Paid && order.Sum > 0 && (
                <Button
                  type="button"
                  size="sm"
                  disabled={payDisabled}
                  title={payDisabledTitle}
                  onClick={() => {
                    onOpenChange(false)
                    onPay(order)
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
          <div className="grid grid-cols-2 gap-4">
            <div className="flex items-center gap-3 rounded-lg border p-3">
              <Calendar className="h-5 w-5 text-muted-foreground" />
              <div>
                <p className="text-sm font-medium">{app.orders.orderDate}</p>
                <p className="text-sm text-muted-foreground">{new Date(order.Date).toLocaleDateString(intlLocale)}</p>
              </div>
            </div>

            <div className="flex items-center gap-3 rounded-lg border p-3">
              <Wallet className="h-5 w-5 text-[var(--brand)]" />
              <div>
                <p className="text-sm font-medium">{app.orders.totalAmount}</p>
                <p className="text-sm font-semibold tabular-nums text-muted-foreground">
                  {order.Sum.toFixed(2)} {posCopy.currency}
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border p-3">
            <div className="space-y-1">
              <p className="text-sm font-medium">{shiftCopy.colMethod}</p>
              {order.PaymentStatus === PaymentStatus.Paid && order.CashTendered != null && (
                <p className="text-xs tabular-nums text-muted-foreground">
                  {posCopy.receivedLabel}: {order.CashTendered.toFixed(2)} {posCopy.currency} · {posCopy.changeLabel}:{" "}
                  {(order.ChangeDue ?? 0).toFixed(2)} {posCopy.currency}
                </p>
              )}
            </div>
            <PaymentStatusBadge
              paymentStatus={order.PaymentStatus}
              paymentMethod={order.PaymentMethod}
              cashAmount={order.CashAmount}
              cardAmount={order.CardAmount}
              refundedAmount={order.RefundedAmount}
            />
          </div>

          {order.Description && (
            <div className="flex items-start gap-3 rounded-lg border p-3">
              <FileText className="mt-0.5 h-5 w-5 text-muted-foreground" />
              <div className="flex-1">
                <p className="text-sm font-medium">{app.common.fields.description}</p>
                <p className="text-sm text-muted-foreground">{order.Description}</p>
              </div>
            </div>
          )}

          <div className="flex items-center justify-between rounded-lg border p-3">
            <p className="text-sm font-medium">{app.common.fields.status}</p>
            {getStatusBadge(order.Status)}
          </div>

          <div className="space-y-2">
            <h3 className="font-medium">{app.common.fields.services}</h3>
            {isLoading ? (
              <div className="flex justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
              </div>
            ) : orderServices.length > 0 ? (
              <div className="rounded-md border">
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
                    {orderServices.map((service) => (
                      <TableRow key={service.Id}>
                        <TableCell>{resolveServiceName(service)}</TableCell>
                        <TableCell className="text-right tabular-nums">
                          {service.Price.toFixed(2)} {posCopy.currency}
                        </TableCell>
                        <TableCell className="text-right tabular-nums">{service.Count}</TableCell>
                        <TableCell className="text-right tabular-nums">
                          {service.TotalPrice.toFixed(2)} {posCopy.currency}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            ) : (
              <p className="py-4 text-center text-sm text-muted-foreground">{app.orders.noServicesInOrder}</p>
            )}
          </div>

          <EntityHistorySection entityId={order.Id} />
        </div>
      </DialogContent>
    </Dialog>
  )
}
