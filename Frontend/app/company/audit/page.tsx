"use client"

import { useCallback, useEffect, useState } from "react"
import { History, Search, X } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { AuditDetailSheet, getActionBadgeVariant } from "@/components/audit/audit-detail-sheet"
import { auditApi, type AuditEventListItemDto } from "@/lib/api/audit"
import { AUDIT_COPY } from "@/lib/i18n/audit-copy"
import { useLanguage } from "@/lib/i18n/language-context"
import { useToast } from "@/hooks/use-toast"

const PAGE_SIZE = 25

export default function CompanyAuditPage() {
  const { app, locale, intlLocale } = useLanguage()
  const copy = AUDIT_COPY[locale]
  const { toast } = useToast()

  const [items, setItems] = useState<AuditEventListItemDto[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [isLoading, setIsLoading] = useState(true)

  const [search, setSearch] = useState("")
  const [entityType, setEntityType] = useState("all")
  const [action, setAction] = useState("all")
  const [traceId, setTraceId] = useState("")
  const [fromDate, setFromDate] = useState("")
  const [toDate, setToDate] = useState("")

  const [selectedEventId, setSelectedEventId] = useState<string | null>(null)
  const [sheetOpen, setSheetOpen] = useState(false)

  const loadEvents = useCallback(async () => {
    setIsLoading(true)
    try {
      const res = await auditApi.getEvents({
        entityType: entityType === "all" ? undefined : entityType,
        action: action === "all" ? undefined : action,
        traceId: traceId.trim() || undefined,
        search: search.trim() || undefined,
        from: fromDate ? `${fromDate}T00:00:00Z` : undefined,
        to: toDate ? `${toDate}T23:59:59Z` : undefined,
        page,
        pageSize: PAGE_SIZE,
      })
      setItems(res.Items)
      setTotal(res.Total)
    } catch {
      toast({ title: app.common.error, description: copy.loadError, variant: "destructive" })
      setItems([])
      setTotal(0)
    } finally {
      setIsLoading(false)
    }
  }, [action, app.common.error, copy.loadError, entityType, fromDate, page, search, toDate, toast, traceId])

  useEffect(() => {
    const timer = setTimeout(loadEvents, 180)
    return () => clearTimeout(timer)
  }, [loadEvents])

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE))

  const resetFilters = () => {
    setSearch("")
    setEntityType("all")
    setAction("all")
    setTraceId("")
    setFromDate("")
    setToDate("")
    setPage(1)
  }

  return (
    <div className="enter-rise space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2.5 font-display text-2xl font-semibold tracking-tight text-[var(--ink)] sm:text-3xl">
            <History className="h-6 w-6 text-[var(--brand)]" />
            {copy.pageTitle}
          </h1>
          <p className="mt-1 text-sm text-[var(--ink-secondary)]">{copy.pageSubtitle}</p>
        </div>
        <span className="rounded-lg border border-[var(--rule)] bg-white px-3 py-1.5 text-xs font-medium tabular-nums text-[var(--ink-secondary)]">
          {copy.totalCount(total)}
        </span>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">{copy.pageTitle}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-6">
            <div className="relative lg:col-span-2">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ink-muted)]" />
              <Input
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1) }}
                placeholder={copy.searchPlaceholder}
                className="pl-9"
              />
            </div>

            <Select value={entityType} onValueChange={(v) => { setEntityType(v); setPage(1) }}>
              <SelectTrigger>
                <SelectValue placeholder={copy.allEntities} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{copy.allEntities}</SelectItem>
                {Object.entries(copy.entities).map(([key, label]) => (
                  <SelectItem key={key} value={key}>{label}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={action} onValueChange={(v) => { setAction(v); setPage(1) }}>
              <SelectTrigger>
                <SelectValue placeholder={copy.allActions} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{copy.allActions}</SelectItem>
                {Object.entries(copy.actions).map(([key, label]) => (
                  <SelectItem key={key} value={key}>{label}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Input
              type="date"
              value={fromDate}
              onChange={(e) => { setFromDate(e.target.value); setPage(1) }}
              aria-label={copy.dateFrom}
              title={copy.dateFrom}
            />
            <Input
              type="date"
              value={toDate}
              onChange={(e) => { setToDate(e.target.value); setPage(1) }}
              aria-label={copy.dateTo}
              title={copy.dateTo}
            />
          </div>

          {(traceId || search || entityType !== "all" || action !== "all" || fromDate || toDate) && (
            <div className="flex flex-wrap items-center gap-2">
              {traceId && (
                <Badge variant="secondary" className="gap-1.5 font-mono text-[11px]">
                  {copy.activeTraceFilter(traceId)}
                  <button type="button" onClick={() => { setTraceId(""); setPage(1) }} aria-label={copy.resetFilters}>
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              )}
              <Button type="button" size="sm" variant="ghost" className="h-7 text-xs" onClick={resetFilters}>
                {copy.resetFilters}
              </Button>
            </div>
          )}

          {isLoading ? (
            <div className="space-y-2">
              {Array.from({ length: 6 }).map((_, idx) => (
                <Skeleton key={idx} className="h-11 w-full" />
              ))}
            </div>
          ) : items.length === 0 ? (
            <p className="py-10 text-center text-sm text-[var(--ink-muted)]">{copy.empty}</p>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-[var(--rule)] bg-white">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{copy.colTime}</TableHead>
                    <TableHead>{copy.colEntity}</TableHead>
                    <TableHead>{copy.colAction}</TableHead>
                    <TableHead>{copy.colSummary}</TableHead>
                    <TableHead>{copy.colActor}</TableHead>
                    <TableHead>{copy.colTrace}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {items.map((ev) => (
                    <TableRow
                      key={ev.Id}
                      className="cursor-pointer hover:bg-[var(--surface-band)]/70"
                      onClick={() => {
                        setSelectedEventId(ev.Id)
                        setSheetOpen(true)
                      }}
                    >
                      <TableCell className="whitespace-nowrap text-xs tabular-nums text-[var(--ink-secondary)]">
                        {new Date(ev.CreatedAtUtc).toLocaleString(intlLocale)}
                      </TableCell>
                      <TableCell className="whitespace-nowrap text-xs">
                        {copy.entities[ev.EntityType] || ev.EntityType}
                      </TableCell>
                      <TableCell className="whitespace-nowrap">
                        <Badge variant={getActionBadgeVariant(ev.Action)} className="text-[11px]">
                          {copy.actions[ev.Action] || ev.Action}
                        </Badge>
                      </TableCell>
                      <TableCell className="max-w-[260px] truncate text-xs font-medium text-[var(--ink)]">
                        {ev.Summary}
                      </TableCell>
                      <TableCell className="whitespace-nowrap text-xs text-[var(--ink-secondary)]">
                        {ev.ActorName}
                        <span className="ml-1 text-[var(--ink-muted)]">
                          ({copy.actors[ev.ActorType] || ev.ActorType})
                        </span>
                      </TableCell>
                      <TableCell className="whitespace-nowrap font-mono text-[11px] text-[var(--ink-muted)]">
                        {ev.TraceId.slice(0, 8)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}

          {totalPages > 1 && (
            <div className="flex items-center justify-between pt-1 text-xs">
              <span className="text-[var(--ink-muted)]">{copy.pageLabel(page, totalPages)}</span>
              <div className="flex gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  {copy.prev}
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                >
                  {copy.next}
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <AuditDetailSheet
        eventId={selectedEventId}
        open={sheetOpen}
        onOpenChange={setSheetOpen}
        onSelectEvent={(id) => setSelectedEventId(id)}
        onFilterTrace={(id) => {
          setTraceId(id)
          setPage(1)
        }}
      />
    </div>
  )
}
