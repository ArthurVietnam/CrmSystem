"use client"

import { useEffect, useMemo, useState } from "react"
import { Loader2, Minus, Plus, Search, Trash2, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { useLanguage } from "@/lib/i18n/language-context"
import { POS_COPY } from "@/lib/i18n/pos-copy"
import { SHIFTS_COPY } from "@/lib/i18n/shifts-copy"
import { SERVICE_STOCK_COPY, formatStockQty } from "@/lib/i18n/service-stock-copy"
import { useToast } from "@/hooks/use-toast"
import { cn } from "@/lib/utils"
import { PaymentMethod, type ClientReadDto, type ServiceReadDto } from "@/lib/types/dtos"

export interface BuilderLineItem {
  serviceId: string
  serviceName: string
  price: number
  count: number
}

export interface BuilderSubmitPayload {
  clientId?: string
  note?: string
  dateTimeIso?: string
  items: BuilderLineItem[]
  total: number
  paymentMethod?: PaymentMethod
  cashTendered?: number
}

interface ServiceBuilderProps {
  mode: "order" | "appointment"
  clients: ClientReadDto[]
  services: ServiceReadDto[]
  isSubmitting?: boolean
  disabled?: boolean
  disabledTitle?: string
  showCashCalculator?: boolean
  availableCash?: number
  compactCatalog?: boolean
  submitLabel?: string
  initialClientId?: string
  initialDateTime?: string
  initialNote?: string
  initialItems?: BuilderLineItem[]
  onSubmit: (payload: BuilderSubmitPayload) => Promise<void>
  onCancel?: () => void
  cancelLabel?: string
  onDirtyChange?: (dirty: boolean) => void
}

function defaultLocalDateTime(): string {
  const now = new Date()
  now.setMinutes(now.getMinutes() - now.getTimezoneOffset())
  return now.toISOString().slice(0, 16)
}

export function ServiceBuilder({
  mode,
  clients,
  services,
  isSubmitting = false,
  disabled = false,
  disabledTitle,
  showCashCalculator = false,
  availableCash,
  compactCatalog = false,
  submitLabel,
  initialClientId,
  initialDateTime,
  initialNote = "",
  initialItems = [],
  onSubmit,
  onCancel,
  cancelLabel,
  onDirtyChange,
}: ServiceBuilderProps) {
  const { locale } = useLanguage()
  const copy = POS_COPY[locale]
  const shiftCopy = SHIFTS_COPY[locale]
  const sc = SERVICE_STOCK_COPY[locale]
  const { toast } = useToast()

  const [query, setQuery] = useState("")
  const [clientId, setClientId] = useState<string>(initialClientId || (mode === "order" ? "none" : ""))
  const [dateTime, setDateTime] = useState<string>(initialDateTime || defaultLocalDateTime())
  const [note, setNote] = useState(initialNote)
  const [items, setItems] = useState<BuilderLineItem[]>(initialItems)
  const [receivedInput, setReceivedInput] = useState("")

  useEffect(() => {
    onDirtyChange?.(items.length > 0)
  }, [items.length, onDirtyChange])

  const filteredServices = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return services
    return services.filter(
      (s) =>
        s.ServiceName.toLowerCase().includes(q) ||
        (s.Barcode ?? "").toLowerCase().includes(q),
    )
  }, [services, query])

  const countByServiceId = useMemo(() => {
    const map = new Map<string, number>()
    for (const item of items) map.set(item.serviceId, item.count)
    return map
  }, [items])

  const total = useMemo(() => items.reduce((sum, item) => sum + item.price * item.count, 0), [items])
  const totalCount = useMemo(() => items.reduce((sum, item) => sum + item.count, 0), [items])

  const parsedReceived = receivedInput.trim() === "" ? null : Number(receivedInput.replace(",", "."))
  const validReceived = parsedReceived !== null && Number.isFinite(parsedReceived) && parsedReceived >= 0
  const change = validReceived ? parsedReceived - total : null

  const servicesById = useMemo(() => {
    const map = new Map<string, ServiceReadDto>()
    for (const s of services) map.set(s.Id, s)
    return map
  }, [services])

  const addService = (service: ServiceReadDto) => {
    if (isSubmitting || disabled) return
    if (service.TrackStock) {
      const current = countByServiceId.get(service.Id) ?? 0
      const available = service.StockQty ?? 0
      if (current + 1 > available + 0.0001) {
        toast({
          title: sc.insufficientStockToast(service.ServiceName, `${formatStockQty(available)} ${service.Unit?.trim() || sc.defaultUnit}`),
          variant: "destructive",
        })
        return
      }
    }
    setItems((prev) => {
      const existing = prev.find((x) => x.serviceId === service.Id)
      if (existing) {
        return prev.map((x) => (x.serviceId === service.Id ? { ...x, count: x.count + 1 } : x))
      }
      return [
        ...prev,
        {
          serviceId: service.Id,
          serviceName: service.ServiceName,
          price: service.Price,
          count: 1,
        },
      ]
    })
  }

  const updateCount = (serviceId: string, delta: number) => {
    if (isSubmitting || disabled) return
    if (delta > 0) {
      const svc = servicesById.get(serviceId)
      if (svc?.TrackStock) {
        const current = countByServiceId.get(serviceId) ?? 0
        const available = svc.StockQty ?? 0
        if (current + delta > available + 0.0001) {
          toast({
            title: sc.insufficientStockToast(svc.ServiceName, `${formatStockQty(available)} ${svc.Unit?.trim() || sc.defaultUnit}`),
            variant: "destructive",
          })
          return
        }
      }
    }
    setItems((prev) =>
      prev
        .map((x) => (x.serviceId === serviceId ? { ...x, count: x.count + delta } : x))
        .filter((x) => x.count > 0),
    )
  }

  const removeItem = (serviceId: string) => {
    if (isSubmitting || disabled) return
    setItems((prev) => prev.filter((x) => x.serviceId !== serviceId))
  }

  const clearCart = () => {
    if (isSubmitting || disabled) return
    setItems([])
    setReceivedInput("")
  }

  const missingRequiredClient = mode === "appointment" && (!clientId || clientId === "none")
  const missingDateTime = mode === "appointment" && !dateTime
  const insufficientChange =
    showCashCalculator &&
    mode === "order" &&
    change !== null &&
    change > 0 &&
    availableCash !== undefined &&
    change > availableCash + 0.001
  const missingTendered = showCashCalculator && mode === "order" && (!validReceived || (change !== null && change < 0))
  const canSubmit =
    items.length > 0 &&
    !missingRequiredClient &&
    !missingDateTime &&
    !missingTendered &&
    !insufficientChange &&
    !isSubmitting &&
    !disabled

  const handleSubmit = async () => {
    if (!canSubmit) return
    await onSubmit({
      clientId: clientId && clientId !== "none" ? clientId : undefined,
      note: note.trim() || undefined,
      dateTimeIso: mode === "appointment" && dateTime ? new Date(dateTime).toISOString() : undefined,
      items,
      total,
      paymentMethod: showCashCalculator && mode === "order" ? PaymentMethod.Cash : undefined,
      cashTendered: showCashCalculator && mode === "order" && parsedReceived !== null ? parsedReceived : undefined,
    })
  }

  const quickTenderAmounts = [100, 200, 500, 1000]

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_380px] xl:grid-cols-[1fr_400px]">
      {/* Left: service catalog */}
      <div className="flex min-h-0 flex-col gap-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ink-muted)]" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={sc.searchPlaceholder}
            className="h-10 bg-white pl-9 pr-9"
            disabled={isSubmitting}
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-[var(--ink-muted)] hover:text-[var(--ink)]"
              aria-label={copy.clearCart}
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div
          className={cn(
            "overflow-y-auto pr-1",
            compactCatalog ? "max-h-[50vh] lg:max-h-[65vh]" : "max-h-[55vh] lg:max-h-[calc(100vh-14rem)]",
          )}
        >
          {filteredServices.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[var(--rule-strong)] bg-[var(--surface-band)] px-4 py-12 text-center">
              <p className="text-sm font-medium text-[var(--ink)]">{copy.catalogEmpty}</p>
              {services.length === 0 && (
                <p className="mt-1 text-xs text-[var(--ink-muted)]">{copy.noServicesHint}</p>
              )}
            </div>
          ) : (
            <div
              className={cn(
                "grid gap-2.5",
                compactCatalog ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3" : "grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4",
              )}
            >
              {filteredServices.map((service) => {
                const qty = countByServiceId.get(service.Id) ?? 0
                const outOfStock = Boolean(service.TrackStock) && (service.StockQty ?? 0) <= 0
                return (
                  <button
                    key={service.Id}
                    type="button"
                    disabled={isSubmitting || disabled || outOfStock}
                    onClick={() => addService(service)}
                    className={cn(
                      "pressable group flex min-h-[76px] flex-col justify-between rounded-xl border p-3.5 text-left transition-colors disabled:cursor-not-allowed disabled:opacity-60",
                      qty > 0
                        ? "border-[var(--brand)] bg-[var(--brand-soft)] shadow-xs"
                        : "border-[var(--rule)] bg-white hover:border-[var(--brand-soft-border)] hover:bg-[var(--surface-band)]",
                    )}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="line-clamp-2 text-sm font-medium leading-snug text-[var(--ink)]">
                        {service.ServiceName}
                      </span>
                      {qty > 0 && (
                        <span className="shrink-0 rounded-full bg-[var(--brand)] px-2 py-0.5 text-xs font-semibold tabular-nums text-white">
                          ×{qty}
                        </span>
                      )}
                    </div>
                    <div className="mt-2 flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold tabular-nums text-[var(--brand)]">
                        {service.Price.toFixed(2)} {copy.currency}
                      </span>
                      <div className="flex items-center gap-1.5">
                        {service.TrackStock && (
                          <span
                            className={cn(
                              "rounded-full border px-1.5 py-0.5 text-[10px] font-medium tabular-nums",
                              (service.StockQty ?? 0) <= 0
                                ? "border-destructive/30 bg-destructive/10 text-destructive"
                                : "border-[var(--brand-soft-border)] bg-[var(--brand-soft)] text-[var(--brand)]",
                            )}
                          >
                            {formatStockQty(service.StockQty)} {service.Unit?.trim() || sc.defaultUnit}
                          </span>
                        )}
                        <Plus className="h-4 w-4 text-[var(--ink-muted)] transition-transform group-hover:scale-110 group-hover:text-[var(--brand)]" />
                      </div>
                    </div>
                  </button>
                )
              })}
            </div>
          )}
        </div>
      </div>

      {/* Right: receipt / ticket */}
      <div className="flex flex-col rounded-2xl border border-[var(--rule-strong)] bg-white shadow-xs">
        <div className="flex items-center justify-between border-b border-[var(--rule)] px-4 py-3">
          <div className="flex items-center gap-2">
            <h3 className="font-display text-base font-semibold text-[var(--ink)]">{copy.cartTitle}</h3>
            <span className="rounded-full bg-[var(--surface-band)] px-2 py-0.5 text-xs font-medium tabular-nums text-[var(--ink-secondary)]">
              {copy.itemsCount(totalCount)}
            </span>
          </div>
          {items.length > 0 && (
            <button
              type="button"
              onClick={clearCart}
              disabled={isSubmitting || disabled}
              className="text-xs font-medium text-[var(--ink-muted)] hover:text-[var(--destructive)] disabled:opacity-50"
            >
              {copy.clearCart}
            </button>
          )}
        </div>

        {/* Metadata */}
        <div className="space-y-3 border-b border-[var(--rule)] bg-[var(--surface-band)]/60 p-3.5">
          <div className="space-y-1.5">
            <Label htmlFor={`pos-client-${mode}`} className="text-xs font-medium text-[var(--ink-secondary)]">
              {copy.clientLabel}
              {mode === "appointment" ? " *" : ""}
            </Label>
            <Select value={clientId} onValueChange={setClientId} disabled={isSubmitting || disabled}>
              <SelectTrigger id={`pos-client-${mode}`} className="h-9 bg-white">
                <SelectValue placeholder={mode === "appointment" ? copy.clientRequired : copy.clientOptional} />
              </SelectTrigger>
              <SelectContent>
                {mode === "order" && <SelectItem value="none">{copy.clientOptional}</SelectItem>}
                {clients.map((c) => (
                  <SelectItem key={c.Id} value={c.Id}>
                    {c.Name}
                    {c.Phone ? ` · ${c.Phone}` : ""}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {mode === "appointment" && (
            <div className="space-y-1.5">
              <Label htmlFor="pos-datetime" className="text-xs font-medium text-[var(--ink-secondary)]">
                {copy.dateTimeLabel} *
              </Label>
              <Input
                id="pos-datetime"
                type="datetime-local"
                value={dateTime}
                onChange={(e) => setDateTime(e.target.value)}
                disabled={isSubmitting || disabled}
                className="h-9 bg-white tabular-nums"
              />
            </div>
          )}

          <div className="space-y-1.5">
            <Label htmlFor={`pos-note-${mode}`} className="text-xs font-medium text-[var(--ink-secondary)]">
              {copy.noteLabel}
            </Label>
            <Textarea
              id={`pos-note-${mode}`}
              rows={2}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={mode === "appointment" ? copy.appointmentNotePlaceholder : copy.orderNotePlaceholder}
              disabled={isSubmitting || disabled}
              className="min-h-[54px] resize-none bg-white text-sm"
            />
          </div>
        </div>

        {/* Cart lines */}
        <div className={cn("flex-1 overflow-y-auto px-3.5 py-2", compactCatalog ? "max-h-[260px]" : "min-h-[180px] max-h-[420px]")}>
          {items.length === 0 ? (
            <div className="flex h-full min-h-[110px] items-center justify-center px-3 text-center text-xs text-[var(--ink-muted)]">
              {copy.cartEmpty}
            </div>
          ) : (
            <ul className="divide-y divide-[var(--rule)]">
              {items.map((item) => (
                <li key={item.serviceId} className="flex items-center gap-2 py-2.5">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-[var(--ink)]">{item.serviceName}</p>
                    <p className="text-xs tabular-nums text-[var(--ink-muted)]">
                      {item.price.toFixed(2)} × {item.count}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-1 rounded-lg border border-[var(--rule)] bg-[var(--surface-band)] p-0.5">
                    <button
                      type="button"
                      onClick={() => updateCount(item.serviceId, -1)}
                      disabled={isSubmitting || disabled}
                      className="flex h-6 w-6 items-center justify-center rounded-md text-[var(--ink-secondary)] hover:bg-white hover:text-[var(--ink)] disabled:opacity-50"
                      aria-label="−"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="w-6 text-center text-xs font-semibold tabular-nums text-[var(--ink)]">
                      {item.count}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateCount(item.serviceId, 1)}
                      disabled={isSubmitting || disabled}
                      className="flex h-6 w-6 items-center justify-center rounded-md text-[var(--ink-secondary)] hover:bg-white hover:text-[var(--ink)] disabled:opacity-50"
                      aria-label="+"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <span className="w-[74px] shrink-0 text-right text-sm font-semibold tabular-nums text-[var(--ink)]">
                    {(item.price * item.count).toFixed(2)}
                  </span>

                  <button
                    type="button"
                    onClick={() => removeItem(item.serviceId)}
                    disabled={isSubmitting || disabled}
                    className="shrink-0 rounded p-1 text-[var(--ink-muted)] hover:text-[var(--destructive)] disabled:opacity-50"
                    aria-label={copy.clearCart}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Payment method & cash calculator for register order mode */}
        {showCashCalculator && mode === "order" && total > 0 && (
          <div className="space-y-2.5 border-t border-[var(--rule)] bg-[var(--surface-band)]/50 px-4 py-3">
            <div className="grid grid-cols-3 gap-1.5">
              <button
                type="button"
                className="rounded-lg border border-[var(--brand)] bg-[var(--brand-soft)] px-2 py-1.5 text-[11px] font-semibold text-[var(--brand)]"
              >
                {shiftCopy.paymentCash}
              </button>
              <button
                type="button"
                onClick={() => toast({ title: shiftCopy.cardStubTitle, description: shiftCopy.cardStubDesc })}
                className="rounded-lg border border-[var(--rule)] bg-white px-2 py-1.5 text-[11px] font-medium text-[var(--ink-muted)] hover:border-[var(--rule-strong)]"
              >
                {shiftCopy.paymentCard}
              </button>
              <button
                type="button"
                onClick={() => toast({ title: shiftCopy.cardStubTitle, description: shiftCopy.cardStubDesc })}
                className="rounded-lg border border-[var(--rule)] bg-white px-2 py-1.5 text-[11px] font-medium text-[var(--ink-muted)] hover:border-[var(--rule-strong)]"
              >
                {shiftCopy.paymentMixed}
              </button>
            </div>
            <div className="flex items-center justify-between gap-2">
              <Label htmlFor="pos-received" className="text-xs font-medium text-[var(--ink-secondary)]">
                {copy.receivedLabel} *
              </Label>
              <Input
                id="pos-received"
                type="number"
                inputMode="decimal"
                min="0"
                step="0.01"
                value={receivedInput}
                onChange={(e) => setReceivedInput(e.target.value)}
                placeholder={total.toFixed(2)}
                className="h-8 w-28 bg-white text-right text-sm tabular-nums"
              />
            </div>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setReceivedInput(total.toFixed(2))}
                className="rounded-md border border-[var(--rule)] bg-white px-2 py-1 text-[11px] font-medium text-[var(--ink-secondary)] hover:border-[var(--brand)] hover:text-[var(--brand)]"
              >
                {copy.exactAmount}
              </button>
              {quickTenderAmounts.map((amt) => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => setReceivedInput(String(amt))}
                  className="rounded-md border border-[var(--rule)] bg-white px-2 py-1 text-[11px] font-medium tabular-nums text-[var(--ink-secondary)] hover:border-[var(--brand)] hover:text-[var(--brand)]"
                >
                  {amt}
                </button>
              ))}
            </div>
            {change !== null ? (
              <div className="space-y-1">
                <div className="flex items-center justify-between text-xs font-semibold tabular-nums">
                  <span className={change >= 0 && !insufficientChange ? "text-[var(--brand)]" : "text-[var(--destructive)]"}>
                    {change >= 0 ? copy.changeLabel : copy.shortLabel}
                  </span>
                  <span className={change >= 0 && !insufficientChange ? "text-[var(--brand)]" : "text-[var(--destructive)]"}>
                    {Math.abs(change).toFixed(2)} {copy.currency}
                  </span>
                </div>
                {insufficientChange && availableCash !== undefined && (
                  <p className="text-[11px] font-medium text-[var(--destructive)]">
                    {shiftCopy.errInsufficientChange(availableCash.toFixed(2), change.toFixed(2))}
                  </p>
                )}
              </div>
            ) : (
              <p className="text-[11px] text-[var(--ink-muted)]">{shiftCopy.tenderedRequired}</p>
            )}
          </div>
        )}

        {/* Total & Submit */}
        <div className="space-y-3 border-t border-[var(--rule)] p-4">
          <div className="flex items-baseline justify-between">
            <span className="text-sm font-medium text-[var(--ink-secondary)]">{copy.subtotal}</span>
            <span className="font-display text-2xl font-semibold tabular-nums text-[var(--ink)]">
              {total.toFixed(2)}{" "}
              <span className="text-sm font-normal text-[var(--ink-muted)]">{copy.currency}</span>
            </span>
          </div>

          <div className="flex gap-2">
            {onCancel && (
              <Button type="button" variant="outline" onClick={onCancel} disabled={isSubmitting}>
                {cancelLabel}
              </Button>
            )}
            <Button
              type="button"
              onClick={handleSubmit}
              disabled={!canSubmit}
              title={disabled ? disabledTitle : undefined}
              className="h-11 flex-1 font-semibold"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {copy.creating}
                </>
              ) : (
                submitLabel || (mode === "appointment" ? copy.createAppointmentCta : copy.createOrderCta)
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
