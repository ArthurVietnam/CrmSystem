"use client"

import { useState } from "react"
import { CheckCircle } from "@tidiui/icons/react/check-circle"
import { JiggiCalendar, JiggiClock, JiggiReceipt } from "@/components/icons/jiggicons"
import { trackEvent } from "@/lib/analytics/posthog"
import type { Locale } from "@/lib/i18n/config"
import { cn } from "@/lib/utils"

export type LedgerStatus = "scheduled" | "in_progress" | "done"

export interface LedgerRow {
  id: string
  time: string
  primary: string
  secondary: string
  amount?: string
  status: LedgerStatus
}

interface InteractiveLedgerProps {
  title: string
  dateLabel: string
  rows: LedgerRow[]
  locale: Locale
  surfaceId: string
  summaryLabel?: string
  summaryValue?: string
  stats?: { label: string; value: string }[]
}

const STATUS_ORDER: LedgerStatus[] = ["scheduled", "in_progress", "done"]

const LABELS: Record<
  Locale,
  {
    statuses: Record<LedgerStatus, string>
    hint: string
    hintDone: string
    completedLabel: string
    rowCount: (done: number, total: number) => string
  }
> = {
  ru: {
    statuses: {
      scheduled: "Запланировано",
      in_progress: "В работе",
      done: "Выполнено",
    },
    hint: "Нажмите на статус любой строки, чтобы попробовать",
    hintDone: "Статус обновлён — так же быстро это работает в кабинете",
    completedLabel: "Выполнено сегодня",
    rowCount: (d, t) => `${d} из ${t}`,
  },
  ro: {
    statuses: {
      scheduled: "Programat",
      in_progress: "În lucru",
      done: "Finalizat",
    },
    hint: "Apasă pe statusul oricărui rând ca să testezi",
    hintDone: "Status actualizat — la fel de rapid funcționează în cabinet",
    completedLabel: "Finalizate azi",
    rowCount: (d, t) => `${d} din ${t}`,
  },
  en: {
    statuses: {
      scheduled: "Scheduled",
      in_progress: "In progress",
      done: "Completed",
    },
    hint: "Click any row status to try it live",
    hintDone: "Status updated — works just as fast inside your workspace",
    completedLabel: "Completed today",
    rowCount: (d, t) => `${d} of ${t}`,
  },
}

function statusClasses(status: LedgerStatus): string {
  if (status === "done") {
    return "border-[var(--brand-soft-border)] bg-[var(--brand-soft)] text-[var(--brand)]"
  }
  if (status === "in_progress") {
    return "border-[#f0d59c] bg-[#fef6e4] text-[#925008]"
  }
  return "border-[var(--rule)] bg-[#f4f6f8] text-[#42525e]"
}

export function InteractiveLedger({
  title,
  dateLabel,
  rows: initialRows,
  locale,
  surfaceId,
  summaryLabel,
  summaryValue,
  stats,
}: InteractiveLedgerProps) {
  const [rows, setRows] = useState<LedgerRow[]>(initialRows)
  const [interacted, setInteracted] = useState(false)
  const copy = LABELS[locale]

  const doneCount = rows.filter((r) => r.status === "done").length
  const pct = rows.length > 0 ? Math.round((doneCount / rows.length) * 100) : 0

  const cycleStatus = (id: string) => {
    setRows((prev) =>
      prev.map((row) => {
        if (row.id !== id) return row
        const nextIdx = (STATUS_ORDER.indexOf(row.status) + 1) % STATUS_ORDER.length
        const nextStatus = STATUS_ORDER[nextIdx]
        trackEvent("ledger_preview_clicked", { surface: surfaceId, next_status: nextStatus, locale })
        return { ...row, status: nextStatus }
      }),
    )
    setInteracted(true)
  }

  return (
    <div className="workbench-grid relative rounded-2xl border border-[var(--rule)] bg-[var(--surface-band)] p-3 sm:p-5">
      <div className="ledger-shadow overflow-hidden rounded-xl border border-[var(--rule-strong)] bg-white text-[var(--ink)]">
        {/* Ledger Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--rule)] bg-[#fafbfc] px-4 py-3 sm:px-5">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[var(--brand-soft)] text-[var(--brand)]">
              <JiggiCalendar className="h-4 w-4" />
            </span>
            <p className="truncate text-sm font-semibold text-[var(--ink)]">{title}</p>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1.5 text-xs font-medium text-[var(--ink-muted)]">
            <JiggiClock className="h-3.5 w-3.5" />
            {dateLabel}
          </span>
        </div>

        {/* Optional compact KPI strip */}
        {stats && stats.length > 0 && (
          <div className="grid grid-cols-3 divide-x divide-[var(--rule)] border-b border-[var(--rule)] bg-white">
            {stats.map((stat) => (
              <div key={stat.label} className="px-3 py-3 sm:px-5">
                <p className="truncate text-[11px] font-medium text-[var(--ink-muted)]">{stat.label}</p>
                <p className="mt-0.5 text-lg font-semibold tabular-nums tracking-tight text-[var(--ink)] sm:text-xl">
                  {stat.value}
                </p>
              </div>
            ))}
          </div>
        )}

        {/* Interactive Rows */}
        <ul className="divide-y divide-[var(--rule)]">
          {rows.map((row) => {
            const isDone = row.status === "done"
            return (
              <li
                key={row.id}
                className={cn(
                  "flex items-center justify-between gap-3 px-4 py-3.5 transition-colors duration-150 sm:px-5",
                  isDone ? "bg-[#f8fbfb]" : "bg-white hover:bg-[#fafbfc]",
                )}
              >
                <div className="flex min-w-0 items-start gap-3">
                  <span className="mt-0.5 w-11 shrink-0 text-xs font-semibold tabular-nums text-[var(--brand)]">
                    {row.time}
                  </span>
                  <div className="min-w-0">
                    <p
                      className={cn(
                        "truncate text-sm font-medium text-[var(--ink)] transition-colors",
                        isDone && "text-[var(--ink-secondary)] line-through decoration-[var(--brand)]/40",
                      )}
                    >
                      {row.primary}
                    </p>
                    <p className="truncate text-xs text-[var(--ink-muted)]">
                      {row.secondary}
                      {row.amount ? ` · ${row.amount}` : ""}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => cycleStatus(row.id)}
                  className={cn(
                    "pressable inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand)]",
                    statusClasses(row.status),
                  )}
                  aria-label={`${row.primary}: ${copy.statuses[row.status]}`}
                >
                  {isDone ? (
                    <CheckCircle size={12} finish="filled-color" />
                  ) : (
                    <span
                      className={cn(
                        "h-1.5 w-1.5 rounded-full",
                        row.status === "in_progress" ? "bg-[#b45309]" : "bg-[#64748b]",
                      )}
                      aria-hidden="true"
                    />
                  )}
                  <span>{copy.statuses[row.status]}</span>
                </button>
              </li>
            )
          })}
        </ul>

        {/* Live Footer Progress & Summary */}
        <div className="border-t border-[var(--rule)] bg-[#fafbfc] px-4 py-3 sm:px-5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-medium text-[var(--ink-secondary)]">
              {copy.completedLabel}:{" "}
              <strong className="tabular-nums text-[var(--ink)]">
                {copy.rowCount(doneCount, rows.length)}
              </strong>
            </span>
            {summaryLabel && summaryValue ? (
              <span className="inline-flex items-center gap-1.5 font-medium text-[var(--ink-secondary)]">
                <JiggiReceipt className="h-3.5 w-3.5 text-[var(--brand)]" />
                {summaryLabel}:{" "}
                <strong className="tabular-nums text-[var(--brand)]">{summaryValue}</strong>
              </span>
            ) : (
              <span className="tabular-nums font-semibold text-[var(--brand)]">{pct}%</span>
            )}
          </div>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[var(--rule)]">
            <div
              className="h-full rounded-full bg-[var(--brand)] transition-[width] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)]"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Subtle interactive hint below ledger */}
      <p className="mt-2.5 text-center text-xs text-[var(--ink-muted)]">
        {interacted ? copy.hintDone : copy.hint}
      </p>
    </div>
  )
}
