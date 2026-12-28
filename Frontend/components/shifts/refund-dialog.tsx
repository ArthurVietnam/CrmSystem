"use client"

import { useEffect, useState } from "react"
import { Loader2 } from "lucide-react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { formatShiftError, shiftsApi } from "@/lib/api/shifts"
import { ordersApi } from "@/lib/api/orders"
import { orderServicesApi } from "@/lib/api/order-services"
import { appointmentsApi } from "@/lib/api/appointments"
import { appointmentServicesApi } from "@/lib/api/appointment-services"
import {
  PaymentMethod,
  PaymentStatus,
  type AppointmentReadDto,
  type AppointmentServiceReadDto,
  type OrderReadDto,
  type OrderServiceReadDto,
} from "@/lib/types/dtos"
import { SHIFTS_COPY } from "@/lib/i18n/shifts-copy"
import { useLanguage } from "@/lib/i18n/language-context"
import { useToast } from "@/hooks/use-toast"

interface RefundDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  availableCash: number
  onRefunded: () => void
}

interface LineOption {
  id: string
  name: string
  price: number
  maxQty: number
}

export function RefundDialog({ open, onOpenChange, availableCash, onRefunded }: RefundDialogProps) {
  const { app, locale } = useLanguage()
  const copy = SHIFTS_COPY[locale]
  const { toast } = useToast()

  const [targetType, setTargetType] = useState<"order" | "appointment">("order")
  const [paidOrders, setPaidOrders] = useState<OrderReadDto[]>([])
  const [paidAppointments, setPaidAppointments] = useState<AppointmentReadDto[]>([])
  const [selectedId, setSelectedId] = useState("")
  const [lines, setLines] = useState<LineOption[]>([])
  const [mode, setMode] = useState<"items" | "amount">("items")
  const [qtyMap, setQtyMap] = useState<Record<string, number>>({})
  const [customAmount, setCustomAmount] = useState("")
  const [reason, setReason] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    if (!open) return
    setIsLoading(true)
    Promise.all([ordersApi.getAll(), appointmentsApi.getByCompany()])
      .then(([orders, appts]) => {
        setPaidOrders(
          orders.filter((o) => {
            const paid = (o.CashAmount ?? 0) + (o.CardAmount ?? 0)
            return o.PaymentStatus === PaymentStatus.Paid && paid - (o.RefundedAmount ?? 0) > 0.009
          }),
        )
        setPaidAppointments(
          appts.filter((a) => {
            const paid = (a.CashAmount ?? 0) + (a.CardAmount ?? 0)
            return a.PaymentStatus === PaymentStatus.Paid && paid - (a.RefundedAmount ?? 0) > 0.009
          }),
        )
      })
      .catch(() => {
        setPaidOrders([])
        setPaidAppointments([])
      })
      .finally(() => setIsLoading(false))
  }, [open])

  useEffect(() => {
    if (!open || !selectedId) {
      setLines([])
      setQtyMap({})
      return
    }
    if (targetType === "order") {
      orderServicesApi
        .getByOrder(selectedId)
        .then((items: OrderServiceReadDto[]) =>
          setLines(
            items.map((i) => ({
              id: i.Id,
              name: i.ServiceNameSnapshot || app.common.unknownService,
              price: i.Price,
              maxQty: i.Count,
            })),
          ),
        )
        .catch(() => setLines([]))
    } else {
      appointmentServicesApi
        .getByAppointment(selectedId)
        .then((items: AppointmentServiceReadDto[]) =>
          setLines(
            items.map((i) => ({
              id: i.Id,
              name: i.ServiceNameSnapshot || app.common.unknownService,
              price: i.Price,
              maxQty: i.Count,
            })),
          ),
        )
        .catch(() => setLines([]))
    }
  }, [open, selectedId, targetType, app.common.unknownService])

  const selectedDoc =
    targetType === "order"
      ? paidOrders.find((o) => o.Id === selectedId)
      : paidAppointments.find((a) => a.Id === selectedId)

  const remaining = selectedDoc
    ? Math.max(0, (selectedDoc.CashAmount ?? 0) + (selectedDoc.CardAmount ?? 0) - (selectedDoc.RefundedAmount ?? 0))
    : 0

  const itemsTotal = lines.reduce((sum, l) => sum + l.price * (qtyMap[l.id] ?? 0), 0)
  const parsedCustom = Number(customAmount.replace(",", "."))
  const refundTotal = mode === "items" ? itemsTotal : Number.isFinite(parsedCustom) ? parsedCustom : 0

  const exceedsDrawer = refundTotal > availableCash + 0.001
  const exceedsRemaining = refundTotal > remaining + 0.001
  const canSubmit = Boolean(selectedId) && refundTotal > 0 && !exceedsDrawer && !exceedsRemaining && !isSubmitting

  const handleSubmit = async () => {
    if (!canSubmit) return
    setIsSubmitting(true)
    try {
      const items =
        mode === "items"
          ? Object.entries(qtyMap)
              .filter(([, q]) => q > 0)
              .map(([id, Quantity]) =>
                targetType === "order"
                  ? { OrderServiceId: id, Quantity }
                  : { AppointmentServiceId: id, Quantity },
              )
          : undefined

      await shiftsApi.createRefund({
        OrderId: targetType === "order" ? selectedId : undefined,
        AppointmentId: targetType === "appointment" ? selectedId : undefined,
        Method: PaymentMethod.Cash,
        Amount: mode === "amount" ? refundTotal : undefined,
        Items: items,
        Reason: reason.trim(),
      })

      toast({ title: app.common.success, description: copy.refundSuccess })
      setSelectedId("")
      setQtyMap({})
      setCustomAmount("")
      setReason("")
      onRefunded()
      onOpenChange(false)
    } catch (error) {
      toast({
        title: app.common.error,
        description: formatShiftError(error, app.common.error, locale),
        variant: "destructive",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  const docOptions = targetType === "order" ? paidOrders : paidAppointments

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-lg overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-display text-lg font-semibold text-[var(--ink)]">
            {copy.refundDialogTitle}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="rounded-lg border border-[var(--rule)] bg-[var(--surface-band)]/60 px-3 py-2 text-xs font-medium text-[var(--ink-secondary)]">
            {copy.refundDrawerCash(availableCash.toFixed(2))}
          </div>

          <div className="grid grid-cols-2 gap-2">
            <Button
              type="button"
              variant={targetType === "order" ? "default" : "outline"}
              onClick={() => { setTargetType("order"); setSelectedId(""); setQtyMap({}) }}
            >
              {copy.refundTargetOrder}
            </Button>
            <Button
              type="button"
              variant={targetType === "appointment" ? "default" : "outline"}
              onClick={() => { setTargetType("appointment"); setSelectedId(""); setQtyMap({}) }}
            >
              {copy.refundTargetAppointment}
            </Button>
          </div>

          <div className="space-y-1.5">
            <Label>{copy.refundSelectDoc}</Label>
            {isLoading ? (
              <div className="flex justify-center py-4"><Loader2 className="h-5 w-5 animate-spin text-[var(--ink-muted)]" /></div>
            ) : docOptions.length === 0 ? (
              <p className="text-xs text-[var(--ink-muted)]">{copy.refundNoPaidDocs}</p>
            ) : (
              <Select value={selectedId} onValueChange={(v) => { setSelectedId(v); setQtyMap({}) }}>
                <SelectTrigger className="bg-white">
                  <SelectValue placeholder={copy.refundSelectDoc} />
                </SelectTrigger>
                <SelectContent>
                  {docOptions.map((doc) => {
                    const paid = (doc.CashAmount ?? 0) + (doc.CardAmount ?? 0)
                    const rem = paid - (doc.RefundedAmount ?? 0)
                    return (
                      <SelectItem key={doc.Id} value={doc.Id}>
                        #{doc.Id.slice(0, 8)} · {rem.toFixed(2)}
                      </SelectItem>
                    )
                  })}
                </SelectContent>
              </Select>
            )}
          </div>

          {selectedDoc && (
            <>
              <p className="text-xs font-medium text-[var(--brand)]">
                {copy.refundRemaining(remaining.toFixed(2))}
              </p>

              <div className="grid grid-cols-2 gap-2">
                <Button type="button" size="sm" variant={mode === "items" ? "default" : "outline"} onClick={() => setMode("items")}>
                  {copy.refundModeItems}
                </Button>
                <Button type="button" size="sm" variant={mode === "amount" ? "default" : "outline"} onClick={() => setMode("amount")}>
                  {copy.refundModeAmount}
                </Button>
              </div>

              {mode === "items" ? (
                <div className="divide-y divide-[var(--rule)] rounded-lg border border-[var(--rule)]">
                  {lines.map((line) => (
                    <div key={line.id} className="flex items-center justify-between gap-2 px-3 py-2 text-xs">
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-medium text-[var(--ink)]">{line.name}</p>
                        <p className="text-[var(--ink-muted)]">{line.price.toFixed(2)} × max {line.maxQty}</p>
                      </div>
                      <Input
                        type="number"
                        min={0}
                        max={line.maxQty}
                        value={qtyMap[line.id] ?? 0}
                        onChange={(e) => {
                          const next = Math.min(line.maxQty, Math.max(0, Math.floor(Number(e.target.value) || 0)))
                          setQtyMap((prev) => ({ ...prev, [line.id]: next }))
                        }}
                        className="h-8 w-20 bg-white text-right tabular-nums"
                      />
                    </div>
                  ))}
                </div>
              ) : (
                <Input
                  type="number"
                  min={0.01}
                  step="0.01"
                  max={remaining}
                  value={customAmount}
                  onChange={(e) => setCustomAmount(e.target.value)}
                  placeholder={remaining.toFixed(2)}
                  className="bg-white text-right tabular-nums"
                />
              )}

              <div className="space-y-1.5">
                <Label>{copy.refundReason}</Label>
                <Textarea
                  rows={2}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder={copy.refundReasonPlaceholder}
                />
              </div>

              {exceedsDrawer && (
                <p className="text-xs font-medium text-[var(--destructive)]">{copy.refundExceedsCash}</p>
              )}

              <div className="flex items-center justify-between border-t border-[var(--rule)] pt-3">
                <span className="font-display text-lg font-semibold tabular-nums text-[var(--destructive)]">
                  −{refundTotal.toFixed(2)}
                </span>
                <div className="flex gap-2">
                  <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isSubmitting}>
                    {app.common.cancel}
                  </Button>
                  <Button type="button" variant="destructive" onClick={handleSubmit} disabled={!canSubmit}>
                    {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    {copy.refundSubmit}
                  </Button>
                </div>
              </div>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
