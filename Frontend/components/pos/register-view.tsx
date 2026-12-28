"use client"

import { useEffect, useState } from "react"
import { Calendar, CheckCircle2, ReceiptText } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { ServiceBuilder, type BuilderSubmitPayload } from "@/components/pos/service-builder"
import { ordersApi } from "@/lib/api/orders"
import { orderServicesApi } from "@/lib/api/order-services"
import { appointmentsApi } from "@/lib/api/appointments"
import { appointmentServicesApi } from "@/lib/api/appointment-services"
import { clientsApi } from "@/lib/api/clients"
import { servicesApi } from "@/lib/api/services"
import { createTraceId } from "@/lib/api/client"
import { formatActionError } from "@/lib/api/error-message"
import { trackEvent } from "@/lib/analytics/posthog"
import { useToast } from "@/hooks/use-toast"
import { useLanguage } from "@/lib/i18n/language-context"
import { useSubscription } from "@/lib/context/subscription-context"
import { PLANS_COPY } from "@/lib/i18n/plans-copy"
import { POS_COPY } from "@/lib/i18n/pos-copy"
import { cn } from "@/lib/utils"
import type { ClientReadDto, ServiceReadDto } from "@/lib/types/dtos"

interface RecentReceipt {
  id: string
  type: "order" | "appointment"
  clientLabel: string
  total: number
  createdAt: Date
}

interface RegisterViewProps {
  portal: "company" | "user"
}

export function RegisterView({ portal }: RegisterViewProps) {
  const { app, locale, intlLocale } = useLanguage()
  const copy = POS_COPY[locale]
  const { toast } = useToast()
  const { isExpired, isFree } = useSubscription()
  const lockTitle = isExpired ? PLANS_COPY[locale].lockedActionReason(isFree) : undefined

  const [mode, setMode] = useState<"order" | "appointment">("order")
  const [clients, setClients] = useState<ClientReadDto[]>([])
  const [services, setServices] = useState<ServiceReadDto[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [builderKey, setBuilderKey] = useState(0)
  const [lastReceipt, setLastReceipt] = useState<RecentReceipt | null>(null)
  const [recent, setRecent] = useState<RecentReceipt[]>([])

  useEffect(() => {
    const load = async () => {
      try {
        const [clientsData, servicesData] = await Promise.all([
          clientsApi.getAll(),
          servicesApi.getAll(),
        ])
        setClients(clientsData)
        setServices(servicesData)
      } catch {
        toast({ title: app.common.error, description: app.orders.loadError, variant: "destructive" })
      } finally {
        setIsLoading(false)
      }
    }
    load()
  }, [app.common.error, app.orders.loadError, toast])

  const handleCheckout = async (payload: BuilderSubmitPayload) => {
    setIsSubmitting(true)
    try {
      const clientLabel = payload.clientId
        ? clients.find((c) => c.Id === payload.clientId)?.Name || copy.clientOptional
        : copy.clientOptional

      const traceId = createTraceId()

      if (mode === "order") {
        const order = await ordersApi.create(
          {
            Description: payload.note,
            ClientId: payload.clientId,
          },
          traceId,
        )
        for (const item of payload.items) {
          await orderServicesApi.create(
            {
              OrderId: order.Id,
              ServiceId: item.serviceId,
              Count: item.count,
            },
            traceId,
          )
        }
        trackEvent("pos_order_created", { portal, services_count: payload.items.length })
        const receipt: RecentReceipt = {
          id: order.Id,
          type: "order",
          clientLabel,
          total: payload.total,
          createdAt: new Date(),
        }
        setLastReceipt(receipt)
        setRecent((prev) => [receipt, ...prev].slice(0, 6))
        toast({
          title: app.common.success,
          description: copy.receiptDoneOrder(order.Id.slice(0, 8), `${payload.total.toFixed(2)} ${copy.currency}`),
        })
      } else {
        if (!payload.clientId || !payload.dateTimeIso) return
        const appointment = await appointmentsApi.create(
          {
            ClientId: payload.clientId,
            DateTime: payload.dateTimeIso,
            Comment: payload.note,
          },
          traceId,
        )
        for (const item of payload.items) {
          await appointmentServicesApi.create(
            {
              AppointmentId: appointment.Id,
              ServiceId: item.serviceId,
              Count: item.count,
            },
            traceId,
          )
        }
        trackEvent("pos_appointment_created", { portal, services_count: payload.items.length })
        const receipt: RecentReceipt = {
          id: appointment.Id,
          type: "appointment",
          clientLabel,
          total: payload.total,
          createdAt: new Date(),
        }
        setLastReceipt(receipt)
        setRecent((prev) => [receipt, ...prev].slice(0, 6))
        toast({
          title: app.common.success,
          description: copy.receiptDoneAppointment(
            appointment.Id.slice(0, 8),
            `${payload.total.toFixed(2)} ${copy.currency}`,
          ),
        })
      }

      setBuilderKey((k) => k + 1)
    } catch (error) {
      toast({
        title: app.common.error,
        description: formatActionError(
          error,
          mode === "order" ? app.orders.createError : app.appointments.createError,
          locale,
        ),
        variant: "destructive",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="enter-rise space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-2xl font-semibold tracking-tight text-[var(--ink)] sm:text-3xl">
          {copy.registerTitle}
        </h1>

        <div className="inline-flex rounded-xl border border-[var(--rule)] bg-white p-1 shadow-xs">
          <button
            type="button"
            onClick={() => { setMode("order"); setLastReceipt(null) }}
            className={cn(
              "flex items-center gap-2 rounded-lg px-3.5 py-1.5 text-sm font-medium transition-colors",
              mode === "order"
                ? "bg-[var(--brand)] text-white shadow-xs"
                : "text-[var(--ink-secondary)] hover:text-[var(--ink)]",
            )}
          >
            <ReceiptText className="h-4 w-4" />
            {copy.orderMode}
          </button>
          <button
            type="button"
            onClick={() => { setMode("appointment"); setLastReceipt(null) }}
            className={cn(
              "flex items-center gap-2 rounded-lg px-3.5 py-1.5 text-sm font-medium transition-colors",
              mode === "appointment"
                ? "bg-[var(--brand)] text-white shadow-xs"
                : "text-[var(--ink-secondary)] hover:text-[var(--ink)]",
            )}
          >
            <Calendar className="h-4 w-4" />
            {copy.appointmentMode}
          </button>
        </div>
      </div>

      {lastReceipt && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--brand-soft-border)] bg-[var(--brand-soft)] px-4 py-3 text-sm text-[var(--brand)]">
          <div className="flex items-center gap-2 font-medium">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>
              {lastReceipt.type === "order"
                ? copy.receiptDoneOrder(lastReceipt.id.slice(0, 8), `${lastReceipt.total.toFixed(2)} ${copy.currency}`)
                : copy.receiptDoneAppointment(
                    lastReceipt.id.slice(0, 8),
                    `${lastReceipt.total.toFixed(2)} ${copy.currency}`,
                  )}
            </span>
          </div>
          <Button type="button" size="sm" variant="outline" onClick={() => setLastReceipt(null)} className="bg-white">
            {copy.newTicket}
          </Button>
        </div>
      )}

      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_360px]">
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <Skeleton key={idx} className="h-20 rounded-xl" />
            ))}
          </div>
          <Skeleton className="h-[440px] rounded-2xl" />
        </div>
      ) : (
        <ServiceBuilder
          key={`${mode}-${builderKey}`}
          mode={mode}
          clients={clients}
          services={services}
          isSubmitting={isSubmitting}
          disabled={isExpired}
          disabledTitle={lockTitle}
          showCashCalculator
          onSubmit={handleCheckout}
        />
      )}

      {recent.length > 0 && (
        <div className="rounded-xl border border-[var(--rule)] bg-white p-4">
          <h2 className="mb-3 text-xs font-semibold uppercase tracking-wide text-[var(--ink-muted)]">
            {copy.recentTitle}
          </h2>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {recent.map((r) => (
              <div
                key={`${r.type}-${r.id}`}
                className="flex items-center justify-between gap-3 rounded-lg border border-[var(--rule)] bg-[var(--surface-band)]/60 px-3 py-2 text-xs"
              >
                <div className="min-w-0">
                  <p className="truncate font-semibold text-[var(--ink)]">
                    {r.type === "order" ? copy.orderMode : copy.appointmentMode} #{r.id.slice(0, 8)}
                  </p>
                  <p className="truncate text-[var(--ink-muted)]">
                    {r.clientLabel} · {r.createdAt.toLocaleTimeString(intlLocale, { hour: "2-digit", minute: "2-digit" })}
                  </p>
                </div>
                <span className="shrink-0 font-semibold tabular-nums text-[var(--brand)]">
                  {r.total.toFixed(2)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
