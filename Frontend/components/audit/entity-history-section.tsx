"use client"

import { useState } from "react"
import { History, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { auditApi, type AuditEventListItemDto } from "@/lib/api/audit"
import { AuditDetailSheet, getActionBadgeVariant } from "@/components/audit/audit-detail-sheet"
import { AUDIT_COPY } from "@/lib/i18n/audit-copy"
import { useLanguage } from "@/lib/i18n/language-context"
import { useAuth } from "@/lib/context/auth-context"

interface EntityHistorySectionProps {
  entityId: string
}

export function EntityHistorySection({ entityId }: EntityHistorySectionProps) {
  const { canManageCatalog } = useAuth()
  const { locale, intlLocale } = useLanguage()
  const copy = AUDIT_COPY[locale]

  const [expanded, setExpanded] = useState(false)
  const [events, setEvents] = useState<AuditEventListItemDto[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null)
  const [sheetOpen, setSheetOpen] = useState(false)

  // Employees do not have access to /api/Audit; keep the history section hidden for them.
  if (!canManageCatalog) return null

  const toggleHistory = async () => {
    if (expanded) {
      setExpanded(false)
      return
    }
    setExpanded(true)
    setIsLoading(true)
    try {
      const page = await auditApi.getEvents({ entityId, pageSize: 30 })
      setEvents(page.Items)
    } catch {
      setEvents([])
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="space-y-2 border-t border-[var(--rule)] pt-3">
      <div className="flex items-center justify-between">
        <h3 className="flex items-center gap-1.5 text-sm font-semibold text-[var(--ink)]">
          <History className="h-4 w-4 text-[var(--ink-muted)]" />
          {copy.historyTitle}
        </h3>
        <Button type="button" size="sm" variant="outline" className="h-7 text-xs" onClick={toggleHistory}>
          {expanded ? "−" : copy.historyLoadBtn}
        </Button>
      </div>

      {expanded && (
        isLoading ? (
          <div className="flex justify-center py-4">
            <Loader2 className="h-5 w-5 animate-spin text-[var(--ink-muted)]" />
          </div>
        ) : events.length === 0 ? (
          <p className="py-2 text-center text-xs text-[var(--ink-muted)]">{copy.historyEmpty}</p>
        ) : (
          <div className="max-h-56 space-y-1.5 overflow-y-auto pr-1">
            {events.map((ev) => (
              <button
                key={ev.Id}
                type="button"
                onClick={() => {
                  setSelectedEventId(ev.Id)
                  setSheetOpen(true)
                }}
                className="flex w-full items-center justify-between gap-2 rounded-lg border border-[var(--rule)] bg-white px-3 py-2 text-left text-xs transition-colors hover:bg-[var(--surface-band)]/70"
              >
                <div className="min-w-0 flex-1 space-y-0.5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badge variant={getActionBadgeVariant(ev.Action)} className="px-1.5 py-0 text-[10px]">
                      {copy.actions[ev.Action] || ev.Action}
                    </Badge>
                    <span className="truncate font-medium text-[var(--ink)]">{ev.Summary}</span>
                  </div>
                  <p className="text-[11px] text-[var(--ink-muted)]">
                    {ev.ActorName} · {new Date(ev.CreatedAtUtc).toLocaleString(intlLocale)}
                  </p>
                </div>
              </button>
            ))}
          </div>
        )
      )}

      <AuditDetailSheet
        eventId={selectedEventId}
        open={sheetOpen}
        onOpenChange={setSheetOpen}
        onSelectEvent={(id) => setSelectedEventId(id)}
      />
    </div>
  )
}
