"use client"

import { useEffect, useState } from "react"
import { ArrowRight, Check, ChevronDown, ChevronRight, Copy, Filter, Loader2 } from "lucide-react"
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { auditApi, type AuditEventDetailDto } from "@/lib/api/audit"
import { AUDIT_COPY } from "@/lib/i18n/audit-copy"
import { useLanguage } from "@/lib/i18n/language-context"
import { cn } from "@/lib/utils"

interface AuditDetailSheetProps {
  eventId: string | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onSelectEvent: (id: string) => void
  onFilterTrace?: (traceId: string) => void
}

function formatValue(val: unknown): string {
  if (val === null || val === undefined || val === "") return "—"
  if (typeof val === "object") return JSON.stringify(val)
  return String(val)
}

function prettyJson(raw: string | null): string {
  if (!raw) return ""
  try {
    return JSON.stringify(JSON.parse(raw), null, 2)
  } catch {
    return raw
  }
}

export function getActionBadgeVariant(action: string): "default" | "secondary" | "destructive" | "outline" {
  if (action === "Deleted" || action === "ItemRemoved") return "destructive"
  if (action === "Created" || action === "ItemAdded") return "default"
  if (
    action === "StatusChanged" ||
    action === "RoleChanged" ||
    action === "PasswordChanged" ||
    action === "Updated" ||
    action === "ItemUpdated"
  ) {
    return "secondary"
  }
  return "outline"
}

export function AuditDetailSheet({
  eventId,
  open,
  onOpenChange,
  onSelectEvent,
  onFilterTrace,
}: AuditDetailSheetProps) {
  const { locale, intlLocale } = useLanguage()
  const copy = AUDIT_COPY[locale]
  const [detail, setDetail] = useState<AuditEventDetailDto | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState(false)
  const [copied, setCopied] = useState(false)
  const [showRaw, setShowRaw] = useState(false)

  useEffect(() => {
    if (!open || !eventId) return
    setIsLoading(true)
    setError(false)
    setShowRaw(false)
    auditApi
      .getDetail(eventId)
      .then(setDetail)
      .catch(() => {
        setDetail(null)
        setError(true)
      })
      .finally(() => setIsLoading(false))
  }, [eventId, open])

  const handleCopyTrace = async () => {
    if (!detail?.TraceId) return
    try {
      await navigator.clipboard.writeText(detail.TraceId)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      // Clipboard unavailable
    }
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full overflow-y-auto p-5 sm:max-w-2xl">
        <SheetHeader className="border-b border-[var(--rule)] pb-3 pr-8">
          <SheetTitle className="font-display text-lg font-semibold text-[var(--ink)]">
            {copy.drawerTitle}
          </SheetTitle>
        </SheetHeader>

        {isLoading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="h-6 w-6 animate-spin text-[var(--ink-muted)]" />
          </div>
        ) : error || !detail ? (
          <p className="py-8 text-center text-sm text-[var(--destructive)]">{copy.detailLoadError}</p>
        ) : (
          <div className="mt-4 space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant={getActionBadgeVariant(detail.Action)}>
                {copy.actions[detail.Action] || detail.Action}
              </Badge>
              <Badge variant="outline">{copy.entities[detail.EntityType] || detail.EntityType}</Badge>
              <span className="font-mono text-xs text-[var(--ink-muted)]">#{detail.EntityId.slice(0, 8)}</span>
            </div>

            <p className="text-sm font-medium text-[var(--ink)]">{detail.Summary}</p>

            <div className="grid grid-cols-1 gap-3 rounded-xl border border-[var(--rule)] bg-[var(--surface-band)]/60 p-3.5 text-xs sm:grid-cols-2">
              <div>
                <p className="text-[var(--ink-muted)]">{copy.actorLabel}</p>
                <p className="mt-0.5 font-medium text-[var(--ink)]">
                  {detail.ActorName} · {copy.actors[detail.ActorType] || detail.ActorType}
                </p>
              </div>
              <div>
                <p className="text-[var(--ink-muted)]">{copy.timeLabel}</p>
                <p className="mt-0.5 font-medium tabular-nums text-[var(--ink)]">
                  {new Date(detail.CreatedAtUtc).toLocaleString(intlLocale)}
                </p>
              </div>
              <div className="sm:col-span-2">
                <p className="text-[var(--ink-muted)]">{copy.traceIdLabel}</p>
                <div className="mt-1 flex flex-wrap items-center gap-2">
                  <code className="break-all rounded bg-white px-2 py-1 font-mono text-[11px] text-[var(--ink)] ring-1 ring-[var(--rule)]">
                    {detail.TraceId}
                  </code>
                  <Button type="button" size="sm" variant="outline" className="h-7 gap-1 px-2 text-xs" onClick={handleCopyTrace}>
                    {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                    {copied ? copy.copiedTrace : copy.copyTrace}
                  </Button>
                  {onFilterTrace && (
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      className="h-7 gap-1 px-2 text-xs"
                      onClick={() => {
                        onFilterTrace(detail.TraceId)
                        onOpenChange(false)
                      }}
                    >
                      <Filter className="h-3.5 w-3.5" />
                      {copy.filterByTrace}
                    </Button>
                  )}
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-[var(--ink-muted)]">
                {copy.diffTitle}
              </h3>
              {detail.Diff.length > 0 ? (
                <div className="overflow-x-auto rounded-lg border border-[var(--rule)]">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="text-xs">{copy.colField}</TableHead>
                        <TableHead className="text-xs">{copy.colFrom}</TableHead>
                        <TableHead className="w-6 px-1" />
                        <TableHead className="text-xs">{copy.colTo}</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {detail.Diff.map((row) => (
                        <TableRow key={row.Field}>
                          <TableCell className="text-xs font-medium">{copy.fields[row.Field] || row.Field}</TableCell>
                          <TableCell className="text-xs text-[var(--ink-muted)]">{formatValue(row.From)}</TableCell>
                          <TableCell className="px-1 text-[var(--ink-muted)]">
                            <ArrowRight className="h-3.5 w-3.5" />
                          </TableCell>
                          <TableCell className="text-xs font-semibold text-[var(--ink)]">{formatValue(row.To)}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              ) : (
                <p className="rounded-lg border border-dashed border-[var(--rule)] px-3 py-2.5 text-xs text-[var(--ink-muted)]">
                  {copy.diffEmpty}
                </p>
              )}
            </div>

            {(detail.BeforeJson || detail.AfterJson) && (
              <div className="rounded-lg border border-[var(--rule)]">
                <button
                  type="button"
                  onClick={() => setShowRaw((v) => !v)}
                  className="flex w-full items-center justify-between px-3 py-2 text-xs font-medium text-[var(--ink-secondary)] hover:bg-[var(--surface-band)]/60"
                >
                  <span>{copy.rawJsonTitle}</span>
                  {showRaw ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                </button>
                {showRaw && (
                  <div className="grid gap-3 border-t border-[var(--rule)] p-3">
                    {detail.BeforeJson && (
                      <div>
                        <p className="mb-1 text-[11px] font-semibold uppercase text-[var(--ink-muted)]">{copy.beforeLabel}</p>
                        <pre className="max-h-48 overflow-auto rounded bg-[#101920] p-2.5 font-mono text-[11px] text-[#e6edf3]">
                          {prettyJson(detail.BeforeJson)}
                        </pre>
                      </div>
                    )}
                    {detail.AfterJson && (
                      <div>
                        <p className="mb-1 text-[11px] font-semibold uppercase text-[var(--ink-muted)]">{copy.afterLabel}</p>
                        <pre className="max-h-48 overflow-auto rounded bg-[#101920] p-2.5 font-mono text-[11px] text-[#e6edf3]">
                          {prettyJson(detail.AfterJson)}
                        </pre>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            <div className="space-y-2">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-[var(--ink-muted)]">
                {copy.traceChainTitle} ({detail.TraceEvents.length})
              </h3>
              {detail.TraceEvents.length === 0 ? (
                <p className="text-xs text-[var(--ink-muted)]">{copy.traceChainEmpty}</p>
              ) : (
                <div className="space-y-1.5">
                  {detail.TraceEvents.map((ev) => {
                    const isCurrent = ev.Id === detail.Id
                    return (
                      <button
                        key={ev.Id}
                        type="button"
                        onClick={() => !isCurrent && onSelectEvent(ev.Id)}
                        className={cn(
                          "flex w-full items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left text-xs transition-colors",
                          isCurrent
                            ? "border-[var(--brand-soft-border)] bg-[var(--brand-soft)]"
                            : "border-[var(--rule)] bg-white hover:bg-[var(--surface-band)]/70",
                        )}
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="font-semibold text-[var(--ink)]">
                              {copy.actions[ev.Action] || ev.Action}
                            </span>
                            <span className="text-[var(--ink-muted)]">
                              · {copy.entities[ev.EntityType] || ev.EntityType}
                            </span>
                            {isCurrent && (
                              <Badge variant="outline" className="px-1.5 py-0 text-[10px]">
                                {copy.currentEvent}
                              </Badge>
                            )}
                          </div>
                          <p className="truncate text-[var(--ink-secondary)]">{ev.Summary}</p>
                        </div>
                        <span className="shrink-0 tabular-nums text-[var(--ink-muted)]">
                          {new Date(ev.CreatedAtUtc).toLocaleTimeString(intlLocale, {
                            hour: "2-digit",
                            minute: "2-digit",
                            second: "2-digit",
                          })}
                        </span>
                      </button>
                    )
                  })}
                </div>
              )}
            </div>
          </div>
        )}
      </SheetContent>
    </Sheet>
  )
}
