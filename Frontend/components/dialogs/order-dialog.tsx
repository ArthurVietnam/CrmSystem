"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { ServiceBuilder, type BuilderSubmitPayload } from "@/components/pos/service-builder"
import type { ClientReadDto, OrderServiceCreateDto, ServiceReadDto } from "@/lib/types/dtos"
import { useLanguage } from "@/lib/i18n/language-context"
import { POS_COPY } from "@/lib/i18n/pos-copy"

interface OrderDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  clients: ClientReadDto[]
  services: ServiceReadDto[]
  onSubmit: (
    description: string | undefined,
    clientId: string | undefined,
    services: OrderServiceCreateDto[],
  ) => Promise<void>
}

export function OrderDialog({ open, onOpenChange, clients, services, onSubmit }: OrderDialogProps) {
  const [isLoading, setIsLoading] = useState(false)
  const [sessionKey, setSessionKey] = useState(0)
  const { app, locale } = useLanguage()
  const copy = POS_COPY[locale]

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) {
      setSessionKey((k) => k + 1)
    }
    onOpenChange(nextOpen)
  }

  const handleSubmit = async (payload: BuilderSubmitPayload) => {
    setIsLoading(true)
    try {
      const orderServices: OrderServiceCreateDto[] = payload.items.map((item) => ({
        OrderId: "",
        ServiceId: item.serviceId,
        Count: item.count,
      }))
      await onSubmit(payload.note, payload.clientId, orderServices)
      setSessionKey((k) => k + 1)
      onOpenChange(false)
    } catch {
      // Parent handles toast notification
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-h-[92vh] w-[96vw] max-w-5xl overflow-y-auto p-4 sm:p-6">
        <DialogHeader className="pb-1">
          <DialogTitle className="font-display text-xl font-semibold text-[var(--ink)]">
            {copy.orderDialogTitle}
          </DialogTitle>
        </DialogHeader>

        <ServiceBuilder
          key={`order-dialog-${sessionKey}`}
          mode="order"
          clients={clients}
          services={services}
          compactCatalog
          isSubmitting={isLoading}
          onSubmit={handleSubmit}
          onCancel={() => handleOpenChange(false)}
          cancelLabel={app.common.cancel}
        />
      </DialogContent>
    </Dialog>
  )
}
