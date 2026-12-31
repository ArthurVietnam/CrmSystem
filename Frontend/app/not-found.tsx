"use client"

import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { Button } from "@/components/ui/button"
import { BrandMark } from "@/components/brand-mark"
import { useLanguage } from "@/lib/i18n/language-context"

const COPY = {
  ru: {
    title: "Страница не найдена",
    desc: "Запрошенный адрес не существует или был перенесён.",
    back: "На главную",
  },
  ro: {
    title: "Pagina nu a fost găsită",
    desc: "Adresa solicitată nu există sau a fost mutată.",
    back: "Înapoi acasă",
  },
  en: {
    title: "Page not found",
    desc: "The page you are looking for does not exist or has moved.",
    back: "Back to home",
  },
} as const

export default function NotFound() {
  const { locale } = useLanguage()
  const copy = COPY[locale]

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-[var(--surface-band)] px-4 text-center">
      <BrandMark size="md" tone="landing" />
      <p className="mt-6 font-display text-6xl font-semibold tabular-nums text-[var(--brand)]">404</p>
      <h1 className="mt-2 font-display text-2xl font-semibold text-[var(--ink)]">{copy.title}</h1>
      <p className="mt-2 max-w-sm text-sm text-[var(--ink-secondary)]">{copy.desc}</p>
      <Button asChild className="mt-6 gap-2">
        <Link href="/">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          {copy.back}
        </Link>
      </Button>
    </div>
  )
}
