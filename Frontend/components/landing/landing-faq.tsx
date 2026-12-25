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
      className="w-full divide-y divide-border/70 border-y border-border/70"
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
          <AccordionTrigger className="py-5 text-left text-base font-medium transition-colors duration-150 hover:text-emerald-300 hover:no-underline sm:text-lg">
            {item.question}
          </AccordionTrigger>
          <AccordionContent className="max-w-[68ch] pb-6 text-sm leading-7 text-muted-foreground sm:text-base">
            {item.answer}
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  )
}
