"use client"

import { useCallback, useEffect, useState } from "react"
import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  CreditCard,
  FileText,
  Lock,
  LogOut,
  ReceiptText,
  RotateCcw,
  ShieldCheck,
  X,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Skeleton } from "@/components/ui/skeleton"
import { Badge } from "@/components/ui/badge"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { ServiceBuilder, type BuilderSubmitPayload } from "@/components/pos/service-builder"
import { ShiftReportDialog } from "@/components/shifts/shift-report-dialog"
import { PayDocumentDialog } from "@/components/shifts/pay-document-dialog"
import { RefundDialog } from "@/components/shifts/refund-dialog"
import { ordersApi } from "@/lib/api/orders"
import { orderServicesApi } from "@/lib/api/order-services"
import { appointmentsApi } from "@/lib/api/appointments"
import { appointmentServicesApi } from "@/lib/api/appointment-services"
import { clientsApi } from "@/lib/api/clients"
import { servicesApi } from "@/lib/api/services"
import {
  formatShiftError,
  setRegisterToken,
  shiftsApi,
  type CashShiftDetailDto,
  type CurrentShiftStatusDto,
} from "@/lib/api/shifts"
import { createTraceId } from "@/lib/api/client"
import { formatActionError } from "@/lib/api/error-message"
import { trackEvent } from "@/lib/analytics/posthog"
import { useToast } from "@/hooks/use-toast"
import { useLanguage } from "@/lib/i18n/language-context"
import { useAuth } from "@/lib/context/auth-context"
import { useSubscription } from "@/lib/context/subscription-context"
import { PLANS_COPY } from "@/lib/i18n/plans-copy"
import { POS_COPY } from "@/lib/i18n/pos-copy"
import { SHIFTS_COPY } from "@/lib/i18n/shifts-copy"
import { cn } from "@/lib/utils"
import {
  PaymentMethod,
  PaymentStatus,
  type AppointmentReadDto,
  type ClientReadDto,
  type ServiceReadDto,
} from "@/lib/types/dtos"

interface RecentReceipt {
  id: string
  type: "order" | "appointment"
  clientLabel: string
  total: number
  createdAt: Date
}

interface LastChangeRecord {
  id: string
  total: number
  tendered: number
  change: number
}

const LAST_CHANGE_KEY = "dniestr_last_change"

interface RegisterViewProps {
  portal: "company" | "user"
}

function formatCountdown(expiresIso: string, nowMs: number): string {
  const diffMs = Math.max(0, new Date(expiresIso).getTime() - nowMs)
  const totalSec = Math.floor(diffMs / 1000)
  const hh = Math.floor(totalSec / 3600)
  const mm = Math.floor((totalSec % 3600) / 60)
  return `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`
}

export function RegisterView({ portal }: RegisterViewProps) {
  const { app, locale, intlLocale } = useLanguage()
  const copy = POS_COPY[locale]
  const shiftCopy = SHIFTS_COPY[locale]
  const { canManageCatalog, logout } = useAuth()
  const { toast } = useToast()
  const { isExpired: subExpired, isFree } = useSubscription()
  const lockTitle = subExpired ? PLANS_COPY[locale].lockedActionReason(isFree) : undefined

  const [mode, setMode] = useState<"order" | "appointment" | "pay-appointment">("order")
  const [builderDirty, setBuilderDirty] = useState(false)
  const [pendingMode, setPendingMode] = useState<"order" | "appointment" | "pay-appointment" | null>(null)
  const [clients, setClients] = useState<ClientReadDto[]>([])
  const [services, setServices] = useState<ServiceReadDto[]>([])
  const [unpaidAppointments, setUnpaidAppointments] = useState<AppointmentReadDto[]>([])
  const [shiftStatus, setShiftStatus] = useState<CurrentShiftStatusDto | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [builderKey, setBuilderKey] = useState(0)
  const [lastReceipt, setLastReceipt] = useState<RecentReceipt | null>(null)
  const [lastChange, setLastChange] = useState<LastChangeRecord | null>(null)
  const [recent, setRecent] = useState<RecentReceipt[]>([])

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(LAST_CHANGE_KEY)
      if (raw) {
        const parsed = JSON.parse(raw) as LastChangeRecord
        if (parsed && typeof parsed.change === "number") setLastChange(parsed)
      }
    } catch {
      // Ignore storage errors
    }
  }, [])

  const saveLastChange = (rec: LastChangeRecord) => {
    setLastChange(rec)
    try {
      sessionStorage.setItem(LAST_CHANGE_KEY, JSON.stringify(rec))
    } catch {
      // Ignore storage errors
    }
  }

  const clearLastChange = () => {
    setLastChange(null)
    try {
      sessionStorage.removeItem(LAST_CHANGE_KEY)
    } catch {
      // Ignore storage errors
    }
  }
  const [nowMs, setNowMs] = useState(Date.now())

  const [floatInput, setFloatInput] = useState("")
  const [shiftActionBusy, setShiftActionBusy] = useState(false)
  const [reportOpen, setReportOpen] = useState(false)
  const [reportVariant, setReportVariant] = useState<"x" | "z">("x")
  const [reportData, setReportData] = useState<CashShiftDetailDto | null>(null)
  const [refundOpen, setRefundOpen] = useState(false)
  const [closeConfirmOpen, setCloseConfirmOpen] = useState(false)
  const [payAppt, setPayAppt] = useState<AppointmentReadDto | null>(null)

  const refreshShift = useCallback(async () => {
    try {
      const status = await shiftsApi.getCurrent()
      setShiftStatus(status)
    } catch {
      // Keep prior UI state on transient error
    }
  }, [])

  const loadUnpaidAppointments = useCallback(async () => {
    try {
      const appts = await appointmentsApi.getByCompany()
      setUnpaidAppointments(appts.filter((a) => a.PaymentStatus !== PaymentStatus.Paid && (a.Sum ?? 0) > 0))
    } catch {
      setUnpaidAppointments([])
    }
  }, [])

  useEffect(() => {
    const load = async () => {
      try {
        const [clientsData, servicesData, status] = await Promise.all([
          clientsApi.getAll(),
          servicesApi.getAll(),
          shiftsApi.getCurrent(),
        ])
        setClients(clientsData)
        setServices(servicesData)
        setShiftStatus(status)
        await loadUnpaidAppointments()
      } catch {
        toast({ title: app.common.error, description: app.orders.loadError, variant: "destructive" })
      } finally {
        setIsLoading(false)
      }
    }
    load()
  }, [app.common.error, app.orders.loadError, loadUnpaidAppointments, toast])

  useEffect(() => {
    const timer = setInterval(() => setNowMs(Date.now()), 30000)
    return () => clearInterval(timer)
  }, [])

  const handleBindDevice = async () => {
    setShiftActionBusy(true)
    try {
      const res = await shiftsApi.bindDevice()
      setRegisterToken(res.DeviceToken)
      toast({ title: app.common.success, description: shiftCopy.boundSuccess })
      await refreshShift()
    } catch (error) {
      toast({
        title: app.common.error,
        description: formatShiftError(error, app.common.error, locale),
        variant: "destructive",
      })
    } finally {
      setShiftActionBusy(false)
    }
  }

  const handleOpenShift = async () => {
    const parsedFloat = floatInput.trim() === "" ? 0 : Number(floatInput.replace(",", "."))
    if (!Number.isFinite(parsedFloat) || parsedFloat < 0) return
    setShiftActionBusy(true)
    try {
      await shiftsApi.openShift(parsedFloat)
      setFloatInput("")
      toast({ title: app.common.success, description: shiftCopy.shiftOpen })
      await refreshShift()
    } catch (error) {
      toast({
        title: app.common.error,
        description: formatShiftError(error, app.common.error, locale),
        variant: "destructive",
      })
    } finally {
      setShiftActionBusy(false)
    }
  }

  const handleOpenXReport = async () => {
    if (!shiftStatus?.Shift) return
    try {
      const detail = await shiftsApi.getShiftDetail(shiftStatus.Shift.Id)
      setReportData(detail)
      setReportVariant("x")
      setReportOpen(true)
    } catch (error) {
      toast({
        title: app.common.error,
        description: formatShiftError(error, app.common.error, locale),
        variant: "destructive",
      })
    }
  }

  const handleCloseShift = async () => {
    if (!shiftStatus?.Shift) return
    setShiftActionBusy(true)
    try {
      const zReport = await shiftsApi.closeShift(shiftStatus.Shift.Id)
      setCloseConfirmOpen(false)
      setReportData(zReport)
      setReportVariant("z")
      setReportOpen(true)
      await refreshShift()
    } catch (error) {
      toast({
        title: app.common.error,
        description: formatShiftError(error, app.common.error, locale),
        variant: "destructive",
      })
    } finally {
      setShiftActionBusy(false)
    }
  }

  const applyModeSwitch = (next: "order" | "appointment" | "pay-appointment") => {
    setMode(next)
    setBuilderDirty(false)
    setPendingMode(null)
    if (next === "pay-appointment") {
      loadUnpaidAppointments()
    } else {
      setLastReceipt(null)
    }
  }

  const requestModeSwitch = (next: "order" | "appointment" | "pay-appointment") => {
    if (next === mode) return
    if (mode !== "pay-appointment" && builderDirty) {
      setPendingMode(next)
      return
    }
    applyModeSwitch(next)
  }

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
        const tendered = payload.cashTendered ?? payload.total
        await shiftsApi.payOrder(order.Id, {
          PaymentMethod: payload.paymentMethod ?? PaymentMethod.Cash,
          CashTendered: tendered,
        })
        saveLastChange({
          id: order.Id,
          total: payload.total,
          tendered,
          change: Math.max(0, tendered - payload.total),
        })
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
        await refreshShift()
      } else if (mode === "appointment") {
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
        await loadUnpaidAppointments()
      }

      setBuilderKey((k) => k + 1)
      setBuilderDirty(false)
    } catch (error) {
      toast({
        title: app.common.error,
        description: formatShiftError(
          error,
          formatActionError(error, mode === "order" ? app.orders.createError : app.appointments.createError, locale),
          locale,
        ),
        variant: "destructive",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-16 w-full rounded-xl" />
        <Skeleton className="h-[440px] w-full rounded-2xl" />
      </div>
    )
  }

  const registerBound = Boolean(shiftStatus?.Register.IsDeviceBound)
  const deviceMatches = Boolean(shiftStatus?.DeviceMatches)
  const activeShift = shiftStatus?.Shift ?? null
  const shiftExpired = Boolean(
    activeShift && (activeShift.IsExpired || new Date(activeShift.ExpiresAtUtc).getTime() <= nowMs),
  )
  const canSell = registerBound && deviceMatches && Boolean(activeShift) && !shiftExpired && !subExpired

  // 1) Device binding screen
  if (shiftStatus && (!registerBound || !deviceMatches)) {
    return (
      <div className="mx-auto mt-10 max-w-lg rounded-2xl border border-[var(--rule)] bg-white p-6 text-center shadow-xs">
        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[var(--brand-soft)] text-[var(--brand)]">
          {!registerBound ? <ShieldCheck className="h-6 w-6" /> : <Lock className="h-6 w-6" />}
        </div>
        <h1 className="font-display text-xl font-semibold text-[var(--ink)]">
          {!registerBound ? shiftCopy.bindTitle : shiftCopy.wrongDeviceTitle}
        </h1>
        <p className="mt-2 text-sm text-[var(--ink-secondary)]">
          {!registerBound ? shiftCopy.bindDesc : shiftCopy.wrongDeviceDesc}
        </p>
        {!registerBound && canManageCatalog && (
          <Button className="mt-5" onClick={handleBindDevice} disabled={shiftActionBusy}>
            {shiftCopy.bindBtn}
          </Button>
        )}
      </div>
    )
  }

  return (
    <div className="enter-rise space-y-4">
      {/* Persistent shift bar visible to both Employee and Admin */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--rule)] bg-white px-4 py-3 shadow-xs">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs">
          <span className="flex items-center gap-1.5 font-semibold text-[var(--ink)]">
            <span
              className={cn(
                "h-2.5 w-2.5 rounded-full",
                activeShift && !shiftExpired ? "bg-emerald-500" : shiftExpired ? "bg-rose-500" : "bg-amber-400",
              )}
            />
            {activeShift
              ? shiftExpired
                ? shiftCopy.shiftExpired
                : `${shiftCopy.shiftOpen} · ${shiftCopy.timeLeft(formatCountdown(activeShift.ExpiresAtUtc, nowMs))}`
              : shiftCopy.shiftClosed}
          </span>
          <span className="text-[var(--ink-muted)]">{shiftStatus?.Register.Name}</span>
          {activeShift && (
            <>
              <span className="tabular-nums text-[var(--ink-secondary)]">
                {shiftCopy.floatLabel}: <strong>{activeShift.OpeningFloat.toFixed(2)}</strong>
              </span>
              <span className="tabular-nums text-[var(--brand)]">
                {shiftCopy.cashInDrawer}: <strong>{activeShift.ExpectedCashInDrawer.toFixed(2)} {copy.currency}</strong>
              </span>
              <span className="tabular-nums text-[var(--ink)]">
                {shiftCopy.revenueLabel}: <strong>{activeShift.NetRevenue.toFixed(2)} {copy.currency}</strong>
              </span>
            </>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {canManageCatalog && activeShift && (
            <>
              <Button type="button" size="sm" variant="outline" className="h-8 gap-1 text-xs" onClick={handleOpenXReport}>
                <FileText className="h-3.5 w-3.5" />
                {shiftCopy.xReportBtn}
              </Button>
              {!shiftExpired && (
                <Button type="button" size="sm" variant="outline" className="h-8 gap-1 text-xs" onClick={() => setRefundOpen(true)}>
                  <RotateCcw className="h-3.5 w-3.5" />
                  {shiftCopy.refundBtn}
                </Button>
              )}
              <Button
                type="button"
                size="sm"
                variant={shiftExpired ? "destructive" : "outline"}
                className="h-8 gap-1 text-xs"
                onClick={() => setCloseConfirmOpen(true)}
                disabled={shiftActionBusy}
              >
                {shiftCopy.closeShiftBtn}
              </Button>
            </>
          )}
          <Button type="button" size="sm" variant="ghost" className="h-8 gap-1 text-xs" onClick={() => { clearLastChange(); logout() }}>
            <LogOut className="h-3.5 w-3.5" />
            {shiftCopy.switchStaffBtn}
          </Button>
        </div>
      </div>

      {/* Mode tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-2xl font-semibold tracking-tight text-[var(--ink)] sm:text-3xl">
          {copy.registerTitle}
        </h1>

        <div className="inline-flex flex-wrap rounded-xl border border-[var(--rule)] bg-white p-1 shadow-xs">
          <button
            type="button"
            onClick={() => requestModeSwitch("order")}
            className={cn(
              "flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors",
              mode === "order" ? "bg-[var(--brand)] text-white shadow-xs" : "text-[var(--ink-secondary)] hover:text-[var(--ink)]",
            )}
          >
            <ReceiptText className="h-4 w-4" />
            {copy.orderMode}
          </button>
          <button
            type="button"
            onClick={() => requestModeSwitch("appointment")}
            className={cn(
              "flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors",
              mode === "appointment" ? "bg-[var(--brand)] text-white shadow-xs" : "text-[var(--ink-secondary)] hover:text-[var(--ink)]",
            )}
          >
            <Calendar className="h-4 w-4" />
            {copy.appointmentMode}
          </button>
          <button
            type="button"
            onClick={() => requestModeSwitch("pay-appointment")}
            className={cn(
              "flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors",
              mode === "pay-appointment" ? "bg-[var(--brand)] text-white shadow-xs" : "text-[var(--ink-secondary)] hover:text-[var(--ink)]",
            )}
          >
            <CreditCard className="h-4 w-4" />
            {shiftCopy.payAppointmentTab}
            {unpaidAppointments.length > 0 && (
              <Badge variant="secondary" className="ml-0.5 px-1.5 py-0 text-[10px]">{unpaidAppointments.length}</Badge>
            )}
          </button>
        </div>
      </div>

      {/* Closed or expired shift gate (except creating future unpaid appointments) */}
      {(!activeShift || shiftExpired) && mode !== "appointment" && (
        <div className="rounded-2xl border border-amber-300 bg-amber-50/70 p-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
              <div>
                <p className="font-semibold text-amber-950">
                  {shiftExpired ? shiftCopy.shiftExpiredBanner : shiftCopy.shiftClosedBanner}
                </p>
                <p className="mt-0.5 text-xs text-amber-800">
                  {canManageCatalog
                    ? shiftExpired
                      ? shiftCopy.closeShiftConfirm
                      : shiftCopy.openShiftFloatHint
                    : shiftExpired
                      ? shiftCopy.askAdminClose
                      : shiftCopy.askAdminOpen}
                </p>
              </div>
            </div>

            {canManageCatalog && !activeShift && (
              <div className="flex flex-wrap items-end gap-2">
                <div className="space-y-1">
                  <Label htmlFor="open-float-input" className="text-xs text-amber-900">{shiftCopy.floatLabel}</Label>
                  <Input
                    id="open-float-input"
                    type="number"
                    min="0"
                    step="0.01"
                    value={floatInput}
                    onChange={(e) => setFloatInput(e.target.value)}
                    placeholder="0.00"
                    className="h-9 w-28 bg-white text-right tabular-nums"
                  />
                </div>
                <Button onClick={handleOpenShift} disabled={shiftActionBusy}>
                  {shiftCopy.openShiftBtn}
                </Button>
              </div>
            )}
          </div>
        </div>
      )}

      {lastChange && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50/80 px-4 py-2.5 text-sm">
          <div>
            <p className="font-semibold tabular-nums text-emerald-900">
              {shiftCopy.lastChangeTitle(lastChange.change.toFixed(2))}
            </p>
            <p className="text-xs tabular-nums text-emerald-700">
              {shiftCopy.lastChangeMeta(
                lastChange.id.slice(0, 8),
                lastChange.tendered.toFixed(2),
                lastChange.total.toFixed(2),
              )}
            </p>
          </div>
          <button
            type="button"
            onClick={clearLastChange}
            className="rounded p-1 text-emerald-700 hover:bg-emerald-100"
            aria-label={app.common.cancel}
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {lastReceipt && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--brand-soft-border)] bg-[var(--brand-soft)] px-4 py-3 text-sm text-[var(--brand)]">
          <div className="flex items-center gap-2 font-medium">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>
              {lastReceipt.type === "order"
                ? copy.receiptDoneOrder(lastReceipt.id.slice(0, 8), `${lastReceipt.total.toFixed(2)} ${copy.currency}`)
                : copy.receiptDoneAppointment(lastReceipt.id.slice(0, 8), `${lastReceipt.total.toFixed(2)} ${copy.currency}`)}
            </span>
          </div>
          <Button type="button" size="sm" variant="outline" onClick={() => setLastReceipt(null)} className="bg-white">
            {copy.newTicket}
          </Button>
        </div>
      )}

      {mode === "pay-appointment" ? (
        <div className="rounded-2xl border border-[var(--rule)] bg-white p-4">
          {unpaidAppointments.length === 0 ? (
            <p className="py-10 text-center text-sm text-[var(--ink-muted)]">{shiftCopy.unpaidAppointmentsEmpty}</p>
          ) : (
            <div className="divide-y divide-[var(--rule)]">
              {unpaidAppointments.map((appt) => {
                const clientName = clients.find((c) => c.Id === appt.ClientId)?.Name || app.common.unknownClient
                return (
                  <div key={appt.Id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                    <div className="min-w-0">
                      <p className="font-semibold text-[var(--ink)]">{clientName}</p>
                      <p className="text-xs text-[var(--ink-muted)]">
                        #{appt.Id.slice(0, 8)} · {new Date(appt.DateTime).toLocaleString(intlLocale)}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-display text-lg font-semibold tabular-nums text-[var(--ink)]">
                        {(appt.Sum ?? 0).toFixed(2)} {copy.currency}
                      </span>
                      <Button size="sm" disabled={!canSell} onClick={() => setPayAppt(appt)}>
                        {shiftCopy.payBtn}
                      </Button>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      ) : (
        <ServiceBuilder
          key={`${mode}-${builderKey}`}
          mode={mode}
          clients={clients}
          services={services}
          isSubmitting={isSubmitting}
          disabled={mode === "order" ? !canSell : subExpired}
          disabledTitle={
            subExpired
              ? lockTitle
              : mode === "order"
                ? shiftExpired
                  ? shiftCopy.shiftExpiredBanner
                  : !activeShift
                    ? shiftCopy.shiftClosedBanner
                    : undefined
                : undefined
          }
          showCashCalculator
          availableCash={activeShift?.ExpectedCashInDrawer ?? 0}
          onDirtyChange={setBuilderDirty}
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
                  {r.total.toFixed(2)} {copy.currency}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      <ShiftReportDialog
        open={reportOpen}
        onOpenChange={setReportOpen}
        report={reportData}
        variant={reportVariant}
      />

      <RefundDialog
        open={refundOpen}
        onOpenChange={setRefundOpen}
        availableCash={activeShift?.ExpectedCashInDrawer ?? 0}
        onRefunded={refreshShift}
      />

      <PayDocumentDialog
        open={Boolean(payAppt)}
        onOpenChange={(v) => { if (!v) setPayAppt(null) }}
        documentType="appointment"
        documentId={payAppt?.Id ?? null}
        label={payAppt ? `${clients.find((c) => c.Id === payAppt.ClientId)?.Name || ""} #${payAppt.Id.slice(0, 8)}` : ""}
        total={payAppt?.Sum ?? 0}
        availableCash={activeShift?.ExpectedCashInDrawer ?? 0}
        onPaid={async (info) => {
          if (info && payAppt) {
            saveLastChange({
              id: payAppt.Id,
              total: payAppt.Sum ?? 0,
              tendered: info.tendered,
              change: info.change,
            })
          }
          await Promise.all([refreshShift(), loadUnpaidAppointments()])
        }}
      />

      <AlertDialog open={closeConfirmOpen} onOpenChange={setCloseConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{shiftCopy.closeShiftBtn}</AlertDialogTitle>
            <AlertDialogDescription>{shiftCopy.closeShiftConfirm}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{app.common.cancel}</AlertDialogCancel>
            <AlertDialogAction onClick={handleCloseShift} disabled={shiftActionBusy}>
              {shiftCopy.closeShiftBtn}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={pendingMode !== null} onOpenChange={(open) => { if (!open) setPendingMode(null) }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{copy.unsavedCartTitle}</AlertDialogTitle>
            <AlertDialogDescription>{copy.unsavedCartDesc}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{app.common.cancel}</AlertDialogCancel>
            <AlertDialogAction onClick={() => { if (pendingMode) applyModeSwitch(pendingMode) }}>
              {copy.discardAndSwitch}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
