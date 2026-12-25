"use client"

import { useState } from "react"
import { CheckCircle } from "@tidiui/icons/react/check-circle"
import { XCircle } from "@tidiui/icons/react/x-circle"
import { cn } from "@/lib/utils"

interface BeforeAfterSpreadProps {
  beforeTitle: string
  beforeItems: string[]
  afterTitle: string
  afterItems: string[]
}

export function BeforeAfterSpread({
  beforeTitle,
  beforeItems,
  afterTitle,
  afterItems,
}: BeforeAfterSpreadProps) {
  const [tab, setTab] = useState<"before" | "after">("after")

  return (
    <div>
      {/* Mobile-only clean segmented switch */}
      <div className="mb-5 inline-flex w-full rounded-lg border border-[var(--rule-strong)] bg-white p-1 md:hidden" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={tab === "before"}
          onClick={() => setTab("before")}
          className={cn(
            "pressable flex-1 rounded-md px-3 py-2 text-xs font-semibold",
            tab === "before"
              ? "bg-[#fbf1ee] text-[#963621]"
              : "text-[var(--ink-muted)]",
          )}
        >
          {beforeTitle}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "after"}
          onClick={() => setTab("after")}
          className={cn(
            "pressable flex-1 rounded-md px-3 py-2 text-xs font-semibold",
            tab === "after"
              ? "bg-[var(--brand)] text-white"
              : "text-[var(--ink-muted)]",
          )}
        >
          {afterTitle}
        </button>
      </div>

      {/* Desktop two-column spread / Mobile active sheet */}
      <div className="overflow-hidden rounded-2xl border border-[var(--rule)] bg-white md:grid md:grid-cols-2 md:divide-x md:divide-[var(--rule)]">
        <div className={cn("p-6 sm:p-8", tab !== "before" && "hidden md:block")}>
          <div className="flex items-center gap-2.5 border-b border-[var(--rule)] pb-4">
            <XCircle size={20} finish="duotone" className="shrink-0 text-[#b4442b]" />
            <h3 className="font-display text-lg font-semibold text-[#7d2e1c]">{beforeTitle}</h3>
          </div>
          <ul className="divide-y divide-[var(--rule)]/80">
            {beforeItems.map((item) => (
              <li key={item} className="flex gap-3 py-4 last:pb-0 text-sm leading-6 text-[var(--ink-secondary)] sm:text-[15px]">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#c96a56]" aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className={cn("bg-[#f7fbfb] p-6 sm:p-8", tab !== "after" && "hidden md:block")}>
          <div className="flex items-center gap-2.5 border-b border-[var(--brand-soft-border)] pb-4">
            <CheckCircle size={20} finish="duotone" className="shrink-0 text-[var(--brand)]" />
            <h3 className="font-display text-lg font-semibold text-[var(--brand)]">{afterTitle}</h3>
          </div>
          <ul className="divide-y divide-[var(--brand-soft-border)]/70">
            {afterItems.map((item) => (
              <li key={item} className="flex gap-3 py-4 last:pb-0 text-sm leading-6 text-[var(--ink)] sm:text-[15px]">
                <CheckCircle size={16} className="mt-1 shrink-0 text-[var(--brand)]" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}
