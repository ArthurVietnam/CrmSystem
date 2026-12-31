"use client"

import { ChevronDown } from "lucide-react"
import { trackEvent } from "@/lib/analytics/posthog"
import { useLanguage } from "@/lib/i18n/language-context"

interface FaqItem {
  question: string
  answer: string
}

export function LandingFaq({ items }: { items: FaqItem[] }) {
  const { locale } = useLanguage()

  return (
    <div className="w-full divide-y divide-[var(--rule)] border-y border-[var(--rule)]">
      {items.map((item, idx) => (
        <details
          key={item.question}
          className="group"
          onToggle={(event) => {
            if (event.currentTarget.open) {
              trackEvent("faq_opened", { question: item.question, index: idx, locale })
            }
          }}
        >
          <summary className="font-display flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-left text-base font-semibold text-[var(--ink)] transition-colors duration-150 hover:text-[var(--brand)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand)] sm:text-lg [&::-webkit-details-marker]:hidden">
            <span>{item.question}</span>
            <ChevronDown
              className="size-4 shrink-0 text-[var(--ink-muted)] transition-transform duration-200 group-open:rotate-180"
              aria-hidden="true"
            />
          </summary>
          <p className="max-w-[72ch] pb-6 text-sm leading-7 text-[var(--ink-secondary)] sm:text-[15px]">
            {item.answer}
          </p>
        </details>
      ))}
    </div>
  )
}
