"use client"

import { Printer } from "lucide-react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import type { CashShiftDetailDto } from "@/lib/api/shifts"
import { CashShiftStatus, PaymentMethod } from "@/lib/types/dtos"
import { SHIFTS_COPY } from "@/lib/i18n/shifts-copy"
import { POS_COPY } from "@/lib/i18n/pos-copy"
import { useLanguage } from "@/lib/i18n/language-context"

interface ShiftReportDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  report: CashShiftDetailDto | null
  variant: "x" | "z"
}

export function ShiftReportDialog({ open, onOpenChange, report, variant }: ShiftReportDialogProps) {
  const { locale, intlLocale } = useLanguage()
  const copy = SHIFTS_COPY[locale]
  const currency = POS_COPY[locale].currency

  if (!report) return null

  const methodLabel = (method: PaymentMethod | null) => {
    if (method === PaymentMethod.Card) return copy.paymentCard
    if (method === PaymentMethod.Mixed) return copy.paymentMixed
    return copy.paymentCash
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="shift-report-printable max-h-[92vh] w-[96vw] max-w-4xl overflow-y-auto">
        <DialogHeader className="flex flex-row items-center justify-between gap-3 pr-6 print:pr-0">
          <DialogTitle className="font-display text-lg font-semibold text-[var(--ink)]">
            {variant === "z" ? copy.reportZTitle : copy.reportXTitle}
          </DialogTitle>
          <Button type="button" size="sm" variant="outline" className="gap-1.5 print:hidden" onClick={() => window.print()}>
            <Printer className="h-4 w-4" />
            {copy.printBtn}
          </Button>
        </DialogHeader>

        <div className="space-y-4 text-sm">
          <div className="rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-center text-xs font-medium text-amber-900">
            {copy.reportDisclaimer}
          </div>

          <div className="grid grid-cols-1 gap-2 rounded-xl border border-[var(--rule)] bg-[var(--surface-band)]/60 p-3.5 text-xs sm:grid-cols-2">
            <div>
              <span className="text-[var(--ink-muted)]">{copy.colRegister}: </span>
              <span className="font-semibold text-[var(--ink)]">{report.RegisterName}</span>
            </div>
            <div>
              <span className="text-[var(--ink-muted)]">{copy.colStatus}: </span>
              <Badge variant={report.Status === CashShiftStatus.Open ? "default" : "secondary"}>
                {report.Status === CashShiftStatus.Open ? copy.shiftOpen : copy.shiftClosed}
              </Badge>
            </div>
            <div>
              <span className="text-[var(--ink-muted)]">{copy.openedBy}: </span>
              <span className="font-medium text-[var(--ink)]">
                {report.OpenedByName} · {new Date(report.OpenedAtUtc).toLocaleString(intlLocale)}
              </span>
            </div>
            <div>
              <span className="text-[var(--ink-muted)]">{copy.closedBy}: </span>
              <span className="font-medium text-[var(--ink)]">
                {report.ClosedAtUtc
                  ? `${report.ClosedByName || "—"} · ${new Date(report.ClosedAtUtc).toLocaleString(intlLocale)}`
                  : "—"}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
            <div className="rounded-lg border border-[var(--rule)] p-3">
              <p className="text-[11px] text-[var(--ink-muted)]">{copy.cashSales}</p>
              <p className="mt-0.5 text-base font-semibold tabular-nums text-[var(--ink)]">
                {report.CashSalesTotal.toFixed(2)} {currency}
              </p>
            </div>
            <div className="rounded-lg border border-[var(--rule)] p-3">
              <p className="text-[11px] text-[var(--ink-muted)]">{copy.cardSales}</p>
              <p className="mt-0.5 text-base font-semibold tabular-nums text-[var(--ink)]">
                {report.CardSalesTotal.toFixed(2)} {currency}
              </p>
            </div>
            <div className="rounded-lg border border-[var(--rule)] p-3">
              <p className="text-[11px] text-[var(--ink-muted)]">{copy.cashRefunds}</p>
              <p className="mt-0.5 text-base font-semibold tabular-nums text-[var(--destructive)]">
                −{report.CashRefundsTotal.toFixed(2)} {currency}
              </p>
            </div>
            <div className="rounded-lg border border-[var(--rule)] p-3">
              <p className="text-[11px] text-[var(--ink-muted)]">{copy.netRevenue}</p>
              <p className="mt-0.5 text-base font-semibold tabular-nums text-[var(--brand)]">
                {report.NetRevenue.toFixed(2)} {currency}
              </p>
            </div>
            <div className="rounded-lg border border-[var(--rule)] p-3">
              <p className="text-[11px] text-[var(--ink-muted)]">{copy.floatNotInRevenue}</p>
              <p className="mt-0.5 text-base font-semibold tabular-nums text-[var(--ink-secondary)]">
                {report.OpeningFloat.toFixed(2)} {currency}
              </p>
            </div>
            <div className="rounded-lg border border-[var(--brand-soft-border)] bg-[var(--brand-soft)] p-3">
              <p className="text-[11px] text-[var(--brand)]">{copy.cashInDrawer}</p>
              <p className="mt-0.5 text-base font-bold tabular-nums text-[var(--brand)]">
                {report.ExpectedCashInDrawer.toFixed(2)} {currency}
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-[var(--ink-muted)]">
              {copy.soldItemsTitle} ({report.SoldItems.length})
            </h3>
            {report.SoldItems.length === 0 ? (
              <p className="rounded-lg border border-dashed border-[var(--rule)] py-4 text-center text-xs text-[var(--ink-muted)]">
                {copy.soldItemsEmpty}
              </p>
            ) : (
              <div className="overflow-x-auto rounded-lg border border-[var(--rule)]">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="text-xs">{copy.colItem}</TableHead>
                      <TableHead className="text-xs">{copy.colMethod}</TableHead>
                      <TableHead className="text-right text-xs">{copy.colQty}</TableHead>
                      <TableHead className="text-right text-xs">{copy.colPrice}</TableHead>
                      <TableHead className="text-right text-xs">{copy.colTotal}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {report.SoldItems.map((item) => (
                      <TableRow key={`${item.SourceType}-${item.LineId}`}>
                        <TableCell className="text-xs font-medium">{item.ServiceNameSnapshot}</TableCell>
                        <TableCell className="text-xs text-[var(--ink-muted)]">{methodLabel(item.PaymentMethod)}</TableCell>
                        <TableCell className="text-right text-xs tabular-nums">{item.Quantity}</TableCell>
                        <TableCell className="text-right text-xs tabular-nums">{item.UnitPrice.toFixed(2)}</TableCell>
                        <TableCell className="text-right text-xs font-semibold tabular-nums">
                          {item.TotalPrice.toFixed(2)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </div>

          <div className="space-y-2">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-[var(--ink-muted)]">
              {copy.refundsTitle} ({report.Refunds.length})
            </h3>
            {report.Refunds.length === 0 ? (
              <p className="rounded-lg border border-dashed border-[var(--rule)] py-3 text-center text-xs text-[var(--ink-muted)]">
                {copy.refundsEmpty}
              </p>
            ) : (
              <div className="space-y-1.5">
                {report.Refunds.map((ref) => (
                  <div
                    key={ref.Id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--rule)] px-3 py-2 text-xs"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-semibold text-[var(--ink)]">
                          {ref.OrderId ? `${copy.refundTargetOrder} #${ref.OrderId.slice(0, 8)}` : `${copy.refundTargetAppointment} #${(ref.AppointmentId || "").slice(0, 8)}`}
                        </span>
                        {ref.IsFromPreviousShift && (
                          <Badge variant="outline" className="text-[10px]">{copy.previousShiftBadge}</Badge>
                        )}
                      </div>
                      <p className="text-[var(--ink-muted)]">
                        {ref.Reason || "—"} · {ref.CreatedByName}
                      </p>
                    </div>
                    <span className="font-semibold tabular-nums text-[var(--destructive)]">
                      −{ref.Amount.toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
