"use client"

import { useCallback, useEffect, useState } from "react"
import { FileText, RefreshCw, ShieldAlert, ShieldCheck, Unlink, Wallet } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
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
import { ShiftReportDialog } from "@/components/shifts/shift-report-dialog"
import { PosDownloadCard } from "@/components/shifts/pos-download-card"
import {
  clearRegisterToken,
  formatShiftError,
  shiftsApi,
  type CashShiftDetailDto,
  type CashShiftSummaryDto,
  type CurrentShiftStatusDto,
} from "@/lib/api/shifts"
import { CashShiftStatus } from "@/lib/types/dtos"
import { SHIFTS_COPY } from "@/lib/i18n/shifts-copy"
import { POS_COPY } from "@/lib/i18n/pos-copy"
import { useLanguage } from "@/lib/i18n/language-context"
import { useToast } from "@/hooks/use-toast"

export default function CompanyShiftsPage() {
  const { app, locale, intlLocale } = useLanguage()
  const copy = SHIFTS_COPY[locale]
  const posCopy = POS_COPY[locale]
  const { toast } = useToast()

  const [status, setStatus] = useState<CurrentShiftStatusDto | null>(null)
  const [shifts, setShifts] = useState<CashShiftSummaryDto[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [busy, setBusy] = useState(false)

  const [reportOpen, setReportOpen] = useState(false)
  const [reportVariant, setReportVariant] = useState<"x" | "z">("x")
  const [reportData, setReportData] = useState<CashShiftDetailDto | null>(null)
  const [closeShiftId, setCloseShiftId] = useState<string | null>(null)
  const [unbindConfirmOpen, setUnbindConfirmOpen] = useState(false)

  const loadAll = useCallback(async () => {
    try {
      const [curr, list] = await Promise.all([shiftsApi.getCurrent(), shiftsApi.getShifts(50)])
      setStatus(curr)
      setShifts(list)
    } catch (error) {
      toast({
        title: app.common.error,
        description: formatShiftError(error, app.common.error, locale),
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }, [app.common.error, locale, toast])

  useEffect(() => {
    loadAll()
  }, [loadAll])

  const handleOpenDetail = async (shift: CashShiftSummaryDto) => {
    try {
      const detail = await shiftsApi.getShiftDetail(shift.Id)
      setReportData(detail)
      setReportVariant(shift.Status === CashShiftStatus.Open ? "x" : "z")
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
    if (!closeShiftId) return
    setBusy(true)
    try {
      const zReport = await shiftsApi.closeShift(closeShiftId)
      setCloseShiftId(null)
      setReportData(zReport)
      setReportVariant("z")
      setReportOpen(true)
      await loadAll()
    } catch (error) {
      toast({
        title: app.common.error,
        description: formatShiftError(error, app.common.error, locale),
        variant: "destructive",
      })
    } finally {
      setBusy(false)
    }
  }

  const handleUnbindDevice = async () => {
    setBusy(true)
    try {
      await shiftsApi.unbindDevice()
      setUnbindConfirmOpen(false)
      clearRegisterToken()
      toast({ title: app.common.success, description: copy.unboundSuccess })
      await loadAll()
    } catch (error) {
      toast({
        title: app.common.error,
        description: formatShiftError(error, app.common.error, locale),
        variant: "destructive",
      })
    } finally {
      setBusy(false)
    }
  }

  const activeShift = status?.Shift ?? null

  return (
    <div className="enter-rise space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2.5 font-display text-2xl font-semibold tracking-tight text-[var(--ink)] sm:text-3xl">
            <Wallet className="h-6 w-6 text-[var(--brand)]" />
            {copy.pageTitle}
          </h1>
          <p className="mt-1 text-sm text-[var(--ink-secondary)]">{copy.pageSubtitle}</p>
        </div>
        <Button type="button" size="sm" variant="outline" className="gap-1.5" onClick={loadAll} disabled={isLoading}>
          <RefreshCw className="h-4 w-4" />
          {copy.refreshBtn}
        </Button>
      </div>

      {/* Register & active shift summary card */}
      <Card>
        <CardContent className="flex flex-wrap items-center justify-between gap-4 p-4 sm:p-5">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-display text-lg font-semibold text-[var(--ink)]">
                {status?.Register.Name || copy.registerDefault}
              </span>
              {status?.Register.IsDeviceBound ? (
                <Badge variant="default" className="gap-1 bg-[var(--brand)] text-white">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  {copy.deviceBoundBadge}
                </Badge>
              ) : (
                <Badge variant="outline" className="gap-1 text-[var(--ink-muted)]">
                  <ShieldAlert className="h-3.5 w-3.5" />
                  {copy.deviceNotBoundBadge}
                </Badge>
              )}
            </div>
            {status?.Register.BoundAtUtc && (
              <p className="text-xs text-[var(--ink-muted)]">
                {status.Register.BoundByName} · {new Date(status.Register.BoundAtUtc).toLocaleString(intlLocale)}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {activeShift && (
              <>
                <Button type="button" size="sm" variant="outline" className="gap-1.5" onClick={() => handleOpenDetail(activeShift)}>
                  <FileText className="h-4 w-4" />
                  {copy.xReportBtn}
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant={activeShift.IsExpired ? "destructive" : "outline"}
                  disabled={busy}
                  onClick={() => setCloseShiftId(activeShift.Id)}
                >
                  {copy.closeShiftBtn}
                </Button>
              </>
            )}
            {status?.Register.IsDeviceBound && (
              <Button type="button" size="sm" variant="outline" className="gap-1.5 text-[var(--destructive)]" disabled={busy} onClick={() => setUnbindConfirmOpen(true)}>
                <Unlink className="h-4 w-4" />
                {copy.unbindBtn}
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      <PosDownloadCard />

      {activeShift && (
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <Card>
            <CardContent className="p-4">
              <p className="text-xs text-[var(--ink-muted)]">{copy.cashInDrawer}</p>
              <p className="mt-1 font-display text-2xl font-semibold tabular-nums text-[var(--brand)]">
                {activeShift.ExpectedCashInDrawer.toFixed(2)} {posCopy.currency}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <p className="text-xs text-[var(--ink-muted)]">{copy.revenueLabel}</p>
              <p className="mt-1 font-display text-2xl font-semibold tabular-nums text-[var(--ink)]">
                {activeShift.NetRevenue.toFixed(2)} {posCopy.currency}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <p className="text-xs text-[var(--ink-muted)]">{copy.floatLabel}</p>
              <p className="mt-1 font-display text-2xl font-semibold tabular-nums text-[var(--ink-secondary)]">
                {activeShift.OpeningFloat.toFixed(2)} {posCopy.currency}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <p className="text-xs text-[var(--ink-muted)]">{copy.colRefunds}</p>
              <p className="mt-1 font-display text-2xl font-semibold tabular-nums text-[var(--destructive)]">
                {(activeShift.CashRefundsTotal + activeShift.CardRefundsTotal).toFixed(2)} {posCopy.currency}
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">{copy.pageTitle}</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-2">
              {Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}
            </div>
          ) : shifts.length === 0 ? (
            <p className="py-10 text-center text-sm text-[var(--ink-muted)]">{copy.shiftsEmpty}</p>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-[var(--rule)] bg-white">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{copy.colPeriod}</TableHead>
                    <TableHead>{copy.colRegister}</TableHead>
                    <TableHead>{copy.colStatus}</TableHead>
                    <TableHead>{copy.colStaff}</TableHead>
                    <TableHead className="text-right">{copy.floatLabel}</TableHead>
                    <TableHead className="text-right">{copy.colCash}</TableHead>
                    <TableHead className="text-right">{copy.colRevenue}</TableHead>
                    <TableHead className="text-right">{copy.colRefunds}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {shifts.map((s) => (
                    <TableRow
                      key={s.Id}
                      className="cursor-pointer hover:bg-[var(--surface-band)]/70"
                      onClick={() => handleOpenDetail(s)}
                    >
                      <TableCell className="whitespace-nowrap text-xs tabular-nums">
                        <div>{new Date(s.OpenedAtUtc).toLocaleString(intlLocale)}</div>
                        <div className="text-[var(--ink-muted)]">
                          {s.ClosedAtUtc ? new Date(s.ClosedAtUtc).toLocaleString(intlLocale) : "—"}
                        </div>
                      </TableCell>
                      <TableCell className="whitespace-nowrap text-xs font-medium">{s.RegisterName}</TableCell>
                      <TableCell className="whitespace-nowrap">
                        {s.Status === CashShiftStatus.Open ? (
                          s.IsExpired ? (
                            <Badge variant="destructive">{copy.shiftExpired}</Badge>
                          ) : (
                            <Badge variant="default" className="bg-emerald-600 text-white">{copy.shiftOpen}</Badge>
                          )
                        ) : (
                          <Badge variant="secondary">{copy.shiftClosed}</Badge>
                        )}
                      </TableCell>
                      <TableCell className="whitespace-nowrap text-xs">
                        <div>{s.OpenedByName}</div>
                        <div className="text-[var(--ink-muted)]">{s.ClosedByName || "—"}</div>
                      </TableCell>
                      <TableCell className="text-right text-xs tabular-nums text-[var(--ink-secondary)]">
                        {s.OpeningFloat.toFixed(2)}
                      </TableCell>
                      <TableCell className="text-right text-xs font-semibold tabular-nums text-[var(--brand)]">
                        {s.ExpectedCashInDrawer.toFixed(2)}
                      </TableCell>
                      <TableCell className="text-right text-xs font-semibold tabular-nums">
                        {s.NetRevenue.toFixed(2)}
                      </TableCell>
                      <TableCell className="text-right text-xs tabular-nums text-[var(--destructive)]">
                        {(s.CashRefundsTotal + s.CardRefundsTotal) > 0
                          ? `−${(s.CashRefundsTotal + s.CardRefundsTotal).toFixed(2)}`
                          : "—"}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      <ShiftReportDialog
        open={reportOpen}
        onOpenChange={setReportOpen}
        report={reportData}
        variant={reportVariant}
      />

      <AlertDialog open={Boolean(closeShiftId)} onOpenChange={(v) => { if (!v) setCloseShiftId(null) }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{copy.closeShiftBtn}</AlertDialogTitle>
            <AlertDialogDescription>{copy.closeShiftConfirm}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{app.common.cancel}</AlertDialogCancel>
            <AlertDialogAction onClick={handleCloseShift} disabled={busy}>{copy.closeShiftBtn}</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={unbindConfirmOpen} onOpenChange={setUnbindConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{copy.unbindBtn}</AlertDialogTitle>
            <AlertDialogDescription>{copy.unbindConfirm}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{app.common.cancel}</AlertDialogCancel>
            <AlertDialogAction onClick={handleUnbindDevice} disabled={busy} className="bg-destructive text-destructive-foreground">
              {copy.unbindBtn}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
