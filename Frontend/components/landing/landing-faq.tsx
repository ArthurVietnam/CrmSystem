"use client"

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { trackEvent } from "@/lib/analytics/posthog"
import { useLanguage } from "@/lib/i18n/language-context"

interface FaqItem {
  question: string
  answer: string
}

export function LandingFaq({ items }: { items: FaqItem[] }) {
  const { locale } = useLanguage()

  return (
    <Accordion
      type="single"
      collapsible
      className="w-full divide-y divide-[var(--rule)] border-y border-[var(--rule)]"
      onValueChange={(value) => {
        if (!value) return
        const idx = Number(value.replace("faq-", ""))
        const item = items[idx]
        if (item) {
          trackEvent("faq_opened", { question: item.question, index: idx, locale })
        }
      }}
    >
      {items.map((item, idx) => (
        <AccordionItem key={item.question} value={`faq-${idx}`} className="border-0">
          <AccordionTrigger className="font-display py-5 text-left text-base font-semibold text-[var(--ink)] transition-colors duration-150 hover:text-[var(--brand)] hover:no-underline sm:text-lg">
            {item.question}
          </AccordionTrigger>
          <AccordionContent className="max-w-[68ch] pb-6 text-sm leading-7 text-[var(--ink-secondary)] sm:text-[15px]">
            {item.answer}
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  )
}
