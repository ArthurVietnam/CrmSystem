"use client"

import type React from "react"
import { useEffect, useState } from "react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import type { ServiceReadDto, ServiceCreateDto, ServiceUpdateDto } from "@/lib/types/dtos"
import { Loader2 } from "lucide-react"
import { useLanguage } from "@/lib/i18n/language-context"
import { SERVICE_STOCK_COPY } from "@/lib/i18n/service-stock-copy"

interface ServiceDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  service: ServiceReadDto | null
  onSubmit: (data: ServiceCreateDto | ServiceUpdateDto) => Promise<void>
}

export function ServiceDialog({ open, onOpenChange, service, onSubmit }: ServiceDialogProps) {
  const [isLoading, setIsLoading] = useState(false)
  const [trackStock, setTrackStock] = useState(false)
  const { app, locale } = useLanguage()
  const sc = SERVICE_STOCK_COPY[locale]

  useEffect(() => {
    if (open) {
      setTrackStock(Boolean(service?.TrackStock))
    }
  }, [open, service])

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setIsLoading(true)

    const formData = new FormData(e.currentTarget)
    const rawBarcode = ((formData.get("barcode") as string) ?? "").trim()
    const rawUnit = ((formData.get("unit") as string) ?? "").trim()
    const rawStock = ((formData.get("stockQty") as string) ?? "").trim()
    const parsedStock = rawStock !== "" ? Number.parseFloat(rawStock.replace(",", ".")) : undefined

    const data: ServiceCreateDto | ServiceUpdateDto = service
      ? {
          Id: service.Id,
          ServiceName: (formData.get("name") as string) || undefined,
          Price: formData.get("price") ? Number.parseFloat(formData.get("price") as string) : undefined,
          Barcode: rawBarcode || undefined,
          ClearBarcode: Boolean(service.Barcode) && rawBarcode === "",
          TrackStock: trackStock,
          StockQty: trackStock && parsedStock !== undefined && Number.isFinite(parsedStock) ? parsedStock : undefined,
          Unit: trackStock ? (rawUnit || sc.defaultUnit) : undefined,
        }
      : {
          ServiceName: formData.get("name") as string,
          Price: Number.parseFloat(formData.get("price") as string),
          Barcode: rawBarcode || undefined,
          TrackStock: trackStock,
          StockQty: trackStock && parsedStock !== undefined && Number.isFinite(parsedStock) ? parsedStock : 0,
          Unit: trackStock ? (rawUnit || sc.defaultUnit) : undefined,
        }

    try {
      await onSubmit(data)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{service ? app.services.dialogEditTitle : app.services.dialogAddTitle}</DialogTitle>
          <DialogDescription>{service ? app.services.dialogEditDesc : app.services.dialogAddDesc}</DialogDescription>
        </DialogHeader>
        <form key={service?.Id ?? "new"} onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">
              {app.common.fields.service}
              {service && ` ${app.common.optional}`}
            </Label>
            <Input id="name" name="name" defaultValue={service?.ServiceName} required={!service} disabled={isLoading} />
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="price">
                {app.common.fields.price}
                {service && ` ${app.common.optional}`}
              </Label>
              <Input
                id="price"
                name="price"
                type="number"
                step="0.01"
                min="0"
                defaultValue={service?.Price}
                required={!service}
                disabled={isLoading}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="barcode">
                {sc.barcode} {app.common.optional}
              </Label>
              <Input
                id="barcode"
                name="barcode"
                maxLength={64}
                defaultValue={service?.Barcode ?? ""}
                placeholder={sc.barcodePlaceholder}
                disabled={isLoading}
              />
            </div>
          </div>

          <div className="space-y-3 rounded-lg border border-[var(--rule)] bg-[var(--surface-band)]/50 p-3">
            <div className="flex items-center justify-between gap-3">
              <Label htmlFor="trackStock" className="cursor-pointer text-sm font-medium">
                {sc.trackStock}
              </Label>
              <Switch
                id="trackStock"
                checked={trackStock}
                onCheckedChange={setTrackStock}
                disabled={isLoading}
              />
            </div>
            {trackStock && (
              <div className="grid grid-cols-2 gap-3 pt-1">
                <div className="space-y-1.5">
                  <Label htmlFor="stockQty" className="text-xs">
                    {sc.stock}
                  </Label>
                  <Input
                    id="stockQty"
                    name="stockQty"
                    type="number"
                    min="0"
                    step="0.001"
                    defaultValue={Math.max(0, service?.StockQty ?? 0)}
                    disabled={isLoading}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="unit" className="text-xs">
                    {sc.unit}
                  </Label>
                  <Input
                    id="unit"
                    name="unit"
                    maxLength={20}
                    defaultValue={service?.Unit ?? sc.defaultUnit}
                    placeholder={sc.defaultUnit}
                    disabled={isLoading}
                  />
                </div>
              </div>
            )}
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
              ) : service ? (
                app.common.update
              ) : (
                app.common.create
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
