"use client"

import { useState } from "react"
import { Loader2 } from "lucide-react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { formatShiftError, shiftsApi } from "@/lib/api/shifts"
import { PaymentMethod } from "@/lib/types/dtos"
import { POS_COPY } from "@/lib/i18n/pos-copy"
import { SHIFTS_COPY } from "@/lib/i18n/shifts-copy"
import { useLanguage } from "@/lib/i18n/language-context"
import { useToast } from "@/hooks/use-toast"

interface PayDocumentDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  documentType: "order" | "appointment"
  documentId: string | null
  label: string
  total: number
  availableCash?: number
  onPaid: (info?: { tendered: number; change: number }) => void
}

export function PayDocumentDialog({
  open,
  onOpenChange,
  documentType,
  documentId,
  label,
  total,
  availableCash,
  onPaid,
}: PayDocumentDialogProps) {
  const { app, locale } = useLanguage()
  const copy = SHIFTS_COPY[locale]
  const posCopy = POS_COPY[locale]
  const { toast } = useToast()

  const [tenderedInput, setTenderedInput] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)

  const parsed = tenderedInput.trim() === "" ? null : Number(tenderedInput.replace(",", "."))
  const change = parsed !== null && Number.isFinite(parsed) ? parsed - total : null
  const insufficientChange =
    change !== null && change > 0 && availableCash !== undefined && change > availableCash + 0.001
  const valid = parsed !== null && Number.isFinite(parsed) && parsed >= total && !insufficientChange

  const handlePay = async () => {
    if (!documentId || !valid || parsed === null) return
    setIsSubmitting(true)
    try {
      const payload = { PaymentMethod: PaymentMethod.Cash, CashTendered: parsed }
      if (documentType === "order") {
        await shiftsApi.payOrder(documentId, payload)
      } else {
        await shiftsApi.payAppointment(documentId, payload)
      }
      toast({
        title: app.common.success,
        description: `${copy.paidBadge}: ${total.toFixed(2)} ${posCopy.currency}`,
      })
      setTenderedInput("")
      onPaid({ tendered: parsed, change: Math.max(0, parsed - total) })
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

  return (
    <Dialog open={open} onOpenChange={(v) => { if (!v) setTenderedInput(""); onOpenChange(v) }}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="font-display text-lg font-semibold text-[var(--ink)]">
            {copy.payDialogTitle}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="flex items-center justify-between rounded-lg border border-[var(--rule)] bg-[var(--surface-band)]/60 px-3.5 py-2.5 text-sm">
            <span className="truncate font-medium text-[var(--ink)]">{label}</span>
            <span className="shrink-0 font-display text-lg font-semibold tabular-nums text-[var(--brand)]">
              {total.toFixed(2)} {posCopy.currency}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-1.5">
            <button
              type="button"
              className="rounded-lg border border-[var(--brand)] bg-[var(--brand-soft)] px-2 py-2 text-xs font-semibold text-[var(--brand)]"
            >
              {copy.paymentCash}
            </button>
            <button
              type="button"
              onClick={() => toast({ title: copy.cardStubTitle, description: copy.cardStubDesc })}
              className="rounded-lg border border-[var(--rule)] bg-white px-2 py-2 text-xs font-medium text-[var(--ink-muted)]"
            >
              {copy.paymentCard}
            </button>
            <button
              type="button"
              onClick={() => toast({ title: copy.cardStubTitle, description: copy.cardStubDesc })}
              className="rounded-lg border border-[var(--rule)] bg-white px-2 py-2 text-xs font-medium text-[var(--ink-muted)]"
            >
              {copy.paymentMixed}
            </button>
          </div>

          <div className="space-y-2">
            <Label htmlFor="pay-doc-tendered">{posCopy.receivedLabel} *</Label>
            <Input
              id="pay-doc-tendered"
              type="number"
              inputMode="decimal"
              min="0"
              step="0.01"
              value={tenderedInput}
              onChange={(e) => setTenderedInput(e.target.value)}
              placeholder={total.toFixed(2)}
              className="text-right tabular-nums"
            />
            <div className="flex flex-wrap gap-1.5">
              <Button type="button" size="sm" variant="outline" className="h-7 text-xs" onClick={() => setTenderedInput(total.toFixed(2))}>
                {posCopy.exactAmount}
              </Button>
              {[100, 200, 500, 1000].map((amt) => (
                <Button
                  key={amt}
                  type="button"
                  size="sm"
                  variant="outline"
                  className="h-7 text-xs tabular-nums"
                  onClick={() => setTenderedInput(String(amt))}
                >
                  {amt}
                </Button>
              ))}
            </div>
            {change !== null && (
              <div className="space-y-1">
                <div className="flex items-center justify-between text-sm font-semibold tabular-nums">
                  <span className={change >= 0 && !insufficientChange ? "text-[var(--brand)]" : "text-[var(--destructive)]"}>
                    {change >= 0 ? posCopy.changeLabel : posCopy.shortLabel}
                  </span>
                  <span className={change >= 0 && !insufficientChange ? "text-[var(--brand)]" : "text-[var(--destructive)]"}>
                    {Math.abs(change).toFixed(2)} {posCopy.currency}
                  </span>
                </div>
                {insufficientChange && availableCash !== undefined && (
                  <p className="text-xs font-medium text-[var(--destructive)]">
                    {copy.errInsufficientChange(availableCash.toFixed(2), change.toFixed(2))}
                  </p>
                )}
              </div>
            )}
          </div>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isSubmitting}>
              {app.common.cancel}
            </Button>
            <Button type="button" onClick={handlePay} disabled={!valid || isSubmitting}>
              {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {copy.payBtn}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
