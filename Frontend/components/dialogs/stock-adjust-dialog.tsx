"use client"

import type React from "react"
import { useEffect, useState } from "react"
import { Loader2 } from "lucide-react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import type { ServiceReadDto } from "@/lib/types/dtos"
import { useLanguage } from "@/lib/i18n/language-context"
import { SERVICE_STOCK_COPY, formatStockQty } from "@/lib/i18n/service-stock-copy"

interface StockAdjustDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  service: ServiceReadDto | null
  onSubmit: (delta: number, reason?: string) => Promise<void>
}

export function StockAdjustDialog({ open, onOpenChange, service, onSubmit }: StockAdjustDialogProps) {
  const { app, locale } = useLanguage()
  const sc = SERVICE_STOCK_COPY[locale]
  const [delta, setDelta] = useState("")
  const [reason, setReason] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [validationError, setValidationError] = useState<string | null>(null)

  useEffect(() => {
    if (open) {
      setDelta("")
      setReason("")
      setValidationError(null)
    }
  }, [open, service])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const parsed = Number.parseFloat(delta.trim().replace(",", "."))
    if (!Number.isFinite(parsed) || parsed === 0) {
      setValidationError(sc.stockMustBeNonZero)
      return
    }
    const nextQty = (service?.StockQty ?? 0) + parsed
    if (nextQty < -0.0001) {
      setValidationError(sc.insufficientStockError)
      return
    }
    setValidationError(null)
    setIsLoading(true)
    try {
      await onSubmit(parsed, reason.trim() || undefined)
    } finally {
      setIsLoading(false)
    }
  }

  const unitLabel = service?.Unit?.trim() || sc.defaultUnit
  const currentLabel = service ? `${formatStockQty(service.StockQty)} ${unitLabel}` : ""

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[400px]">
        <DialogHeader>
          <DialogTitle>{sc.adjustStock}</DialogTitle>
          <DialogDescription>
            {service ? sc.adjustDesc(service.ServiceName, currentLabel) : ""}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="stock-delta">{sc.deltaLabel}</Label>
            <Input
              id="stock-delta"
              type="number"
              step="0.001"
              value={delta}
              onChange={(e) => {
                setDelta(e.target.value)
                setValidationError(null)
              }}
              placeholder="+10 / -2"
              disabled={isLoading}
              required
            />
            <p className="text-xs text-muted-foreground">{sc.deltaHint}</p>
            {validationError && <p className="text-xs font-medium text-destructive">{validationError}</p>}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="stock-reason">{sc.reasonLabel}</Label>
            <Input
              id="stock-reason"
              maxLength={200}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder={sc.reasonPlaceholder}
              disabled={isLoading}
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isLoading}>
              {app.common.cancel}
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {app.common.saving}
                </>
              ) : (
                sc.apply
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
