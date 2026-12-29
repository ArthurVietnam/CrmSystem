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
import { orderServicesApi } from "@/lib/api/order-services"
import { useToast } from "@/hooks/use-toast"
import { useLanguage } from "@/lib/i18n/language-context"
import { POS_COPY } from "@/lib/i18n/pos-copy"
import type {
  ClientReadDto,
  OrderReadDto,
  OrderServiceCreateDto,
  OrderServiceReadDto,
  OrderUpdateDto,
  ServiceReadDto,
} from "@/lib/types/dtos"

interface OrderDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  order?: OrderReadDto | null
  clients: ClientReadDto[]
  services: ServiceReadDto[]
  onSubmit: (
    description: string | undefined,
    clientId: string | undefined,
    services: OrderServiceCreateDto[],
  ) => Promise<void>
  onUpdate?: (data: OrderUpdateDto) => Promise<void>
  onServicesChanged?: () => void
}

export function OrderDialog({
  open,
  onOpenChange,
  order = null,
  clients,
  services,
  onSubmit,
  onUpdate,
  onServicesChanged,
}: OrderDialogProps) {
  const [isLoading, setIsLoading] = useState(false)
  const [sessionKey, setSessionKey] = useState(0)
  const { app, locale } = useLanguage()
  const copy = POS_COPY[locale]
  const { toast } = useToast()

  // Edit mode state
  const [editClientId, setEditClientId] = useState<string>("none")
  const [editDescription, setEditDescription] = useState("")
  const [existingItems, setExistingItems] = useState<OrderServiceReadDto[]>([])
  const [itemsLoading, setItemsLoading] = useState(false)
  const [newServiceId, setNewServiceId] = useState("")
  const [newServiceCount, setNewServiceCount] = useState(1)

  useEffect(() => {
    if (!open || !order) return
    setEditClientId(order.ClientId || "none")
    setEditDescription(order.Description || "")
    setNewServiceId("")
    setNewServiceCount(1)
    loadOrderServices(order.Id)
  }, [open, order])

  const loadOrderServices = async (orderId: string) => {
    setItemsLoading(true)
    try {
      const data = await orderServicesApi.getByOrder(orderId)
      setExistingItems(data)
    } catch {
      setExistingItems([])
      toast({ title: app.common.error, description: copy.orderServicesError, variant: "destructive" })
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

  const handleUpdateSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!order || !onUpdate) return
    setIsLoading(true)
    try {
      await onUpdate({
        Description: editDescription.trim(),
        ClientId: editClientId !== "none" ? editClientId : undefined,
        ClearClient: editClientId === "none",
      })
      onOpenChange(false)
    } catch {
      // Parent handles toast notification
    } finally {
      setIsLoading(false)
    }
  }

  const handleAddService = async () => {
    if (!order || !newServiceId) return
    setItemsLoading(true)
    try {
      await orderServicesApi.create({
        OrderId: order.Id,
        ServiceId: newServiceId,
        Count: Math.max(1, newServiceCount),
      })
      setNewServiceId("")
      setNewServiceCount(1)
      await loadOrderServices(order.Id)
      onServicesChanged?.()
    } catch {
      toast({ title: app.common.error, description: copy.orderServicesError, variant: "destructive" })
      setItemsLoading(false)
    }
  }

  const handleUpdateItemCount = async (item: OrderServiceReadDto, nextCount: number) => {
    if (!order || nextCount < 1 || nextCount === item.Count) return
    setItemsLoading(true)
    try {
      await orderServicesApi.update(item.Id, { Id: item.Id, Count: nextCount })
      await loadOrderServices(order.Id)
      onServicesChanged?.()
    } catch {
      toast({ title: app.common.error, description: copy.orderServicesError, variant: "destructive" })
      setItemsLoading(false)
    }
  }

  const handleRemoveService = async (itemId: string) => {
    if (!order) return
    setItemsLoading(true)
    try {
      await orderServicesApi.delete(itemId)
      await loadOrderServices(order.Id)
      onServicesChanged?.()
    } catch {
      toast({ title: app.common.error, description: copy.orderServicesError, variant: "destructive" })
      setItemsLoading(false)
    }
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

  if (!order) {
    return (
      <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogContent className="max-h-[92vh] w-[96vw] max-w-6xl overflow-y-auto p-4 sm:p-6">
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
            onSubmit={handleCreateSubmit}
            onCancel={() => handleOpenChange(false)}
            cancelLabel={app.common.cancel}
          />
        </DialogContent>
      </Dialog>
    )
  }

  const totalSum = existingItems.reduce((sum, item) => sum + item.TotalPrice, 0)

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-h-[90vh] w-[96vw] max-w-3xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-display text-xl font-semibold text-[var(--ink)]">
            {copy.orderDialogEditTitle} #{order.Id.slice(0, 8)}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleUpdateSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="edit-order-client">{app.common.fields.client}</Label>
            <Select value={editClientId} onValueChange={setEditClientId} disabled={isLoading}>
              <SelectTrigger id="edit-order-client" className="bg-white">
                <SelectValue placeholder={copy.clientOptional} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">
                  {copy.clientOptional}
                </SelectItem>
                {clients.map((c) => (
                  <SelectItem key={c.Id} value={c.Id}>
                    {c.Name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-order-desc">{app.common.fields.description}</Label>
            <Textarea
              id="edit-order-desc"
              rows={2}
              value={editDescription}
              onChange={(e) => setEditDescription(e.target.value)}
              placeholder={copy.orderNotePlaceholder}
              disabled={isLoading}
            />
          </div>

          <div className="space-y-3 rounded-xl border border-[var(--rule)] p-3.5">
            <div className="flex items-center justify-between">
              <Label className="text-sm font-semibold text-[var(--ink)]">{copy.servicesInOrder}</Label>
              <span className="text-sm font-semibold tabular-nums text-[var(--brand)]">
                {totalSum.toFixed(2)} {copy.currency}
              </span>
            </div>

            <div className="flex flex-wrap gap-2">
              <Select value={newServiceId} onValueChange={setNewServiceId} disabled={itemsLoading || isLoading}>
                <SelectTrigger className="min-w-[180px] flex-1 bg-white">
                  <SelectValue placeholder={copy.addServiceToOrder} />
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
                onClick={handleAddService}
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
              <p className="py-2 text-center text-xs text-[var(--ink-muted)]">{app.orders.noServicesInOrder}</p>
            ) : (
              <ul className="divide-y divide-[var(--rule)]">
                {existingItems.map((item) => (
                  <li key={item.Id} className="flex items-center justify-between gap-2 py-2 text-sm">
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium text-[var(--ink)]">{resolveServiceName(item)}</p>
                      <p className="text-xs tabular-nums text-[var(--ink-muted)]">
                        {item.Price.toFixed(2)} {copy.currency}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      <Button
                        type="button"
                        variant="outline"
                        size="icon-sm"
                        disabled={itemsLoading || isLoading || item.Count <= 1}
                        onClick={() => handleUpdateItemCount(item, item.Count - 1)}
                        aria-label={app.common.update}
                      >
                        −
                      </Button>
                      <span className="w-7 text-center text-xs font-semibold tabular-nums">{item.Count}</span>
                      <Button
                        type="button"
                        variant="outline"
                        size="icon-sm"
                        disabled={itemsLoading || isLoading}
                        onClick={() => handleUpdateItemCount(item, item.Count + 1)}
                        aria-label={app.common.create}
                      >
                        +
                      </Button>
                    </div>
                    <span className="w-20 shrink-0 text-right font-semibold tabular-nums text-[var(--ink)]">
                      {item.TotalPrice.toFixed(2)}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRemoveService(item.Id)}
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
