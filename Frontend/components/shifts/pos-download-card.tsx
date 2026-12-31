"use client"

import { Download, Monitor, Smartphone } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { useLanguage } from "@/lib/i18n/language-context"
import { POS_DOWNLOAD_COPY, POS_DOWNLOAD_URLS } from "@/lib/i18n/pos-download-copy"

export function PosDownloadActions() {
  const { locale } = useLanguage()
  const copy = POS_DOWNLOAD_COPY[locale]

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button asChild size="sm" variant="default" className="gap-1.5">
        <a href={POS_DOWNLOAD_URLS.windows} target="_blank" rel="noopener noreferrer">
          <Monitor className="h-4 w-4" aria-hidden="true" />
          {copy.windowsBtn}
        </a>
      </Button>
      <Button asChild size="sm" variant="outline" className="gap-1.5 bg-white">
        <a href={POS_DOWNLOAD_URLS.android} target="_blank" rel="noopener noreferrer">
          <Smartphone className="h-4 w-4" aria-hidden="true" />
          {copy.androidBtn}
        </a>
      </Button>
    </div>
  )
}

export function PosDownloadCard() {
  const { locale } = useLanguage()
  const copy = POS_DOWNLOAD_COPY[locale]

  return (
    <Card className="border-[var(--brand-soft-border)] bg-[var(--brand-soft)]/50">
      <CardContent className="flex flex-wrap items-center justify-between gap-4 p-4 sm:p-5">
        <div className="flex min-w-0 items-start gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-[var(--brand)] shadow-xs">
            <Download className="h-4 w-4" aria-hidden="true" />
          </div>
          <div className="min-w-0 space-y-0.5">
            <p className="font-display text-sm font-semibold text-[var(--ink)]">{copy.title}</p>
            <p className="text-xs text-[var(--ink-secondary)]">{copy.subtitle}</p>
          </div>
        </div>
        <PosDownloadActions />
      </CardContent>
    </Card>
  )
}
