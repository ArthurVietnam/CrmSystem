"use client"

import type React from "react"
import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { reportsApi } from "@/lib/api/reports"
import { useToast } from "@/hooks/use-toast"
import { FileText } from "@tidiui/icons/react/file-text"
import { JiggiDownload } from "@/components/icons/jiggicons"
import { useLanguage } from "@/lib/i18n/language-context"
import { trackEvent } from "@/lib/analytics/posthog"

export default function ReportsPage() {
  const [month, setMonth] = useState(new Date().getMonth() + 1)
  const [year, setYear] = useState(new Date().getFullYear())
  const [isDownloading, setIsDownloading] = useState(false)
  const { toast } = useToast()
  const { app } = useLanguage()

  const handleDownloadReport = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsDownloading(true)

    try {
      const blob = await reportsApi.downloadMonthlyReport(month, year)
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = `Report_${month.toString().padStart(2, "0")}_${year}.xlsx`
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)

      trackEvent("report_downloaded", { month, year })
      toast({
        title: app.common.success,
        description: app.reports.downloadSuccess,
      })
    } catch (error) {
      console.error("Failed to download report:", error)
      toast({
        title: app.common.error,
        description: app.reports.downloadError,
        variant: "destructive",
      })
    } finally {
      setIsDownloading(false)
    }
  }

  return (
    <div className="enter-rise space-y-6">
      <div>
        <h1 className="font-display text-balance text-2xl font-semibold tracking-tight text-[var(--ink)] sm:text-3xl">
          {app.reports.title}
        </h1>
        <p className="mt-1 text-pretty text-sm text-[var(--ink-secondary)] sm:text-base">
          {app.reports.subtitle}
        </p>
      </div>

      <Card className="max-w-2xl border-[var(--rule)] bg-white">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 font-display">
            <FileText size={20} finish="duotone" className="text-[var(--brand)]" />
            {app.reports.cardTitle}
          </CardTitle>
          <CardDescription>{app.reports.cardDesc}</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleDownloadReport} className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="month">{app.reports.monthLabel}</Label>
                <Input
                  id="month"
                  type="number"
                  min="1"
                  max="12"
                  value={month}
                  onChange={(e) => setMonth(Number(e.target.value))}
                  disabled={isDownloading}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="year">{app.reports.yearLabel}</Label>
                <Input
                  id="year"
                  type="number"
                  min="2020"
                  max="2100"
                  value={year}
                  onChange={(e) => setYear(Number(e.target.value))}
                  disabled={isDownloading}
                  required
                />
              </div>
            </div>
            <Button type="submit" disabled={isDownloading} className="h-11 w-full font-semibold">
              {isDownloading ? (
                <>
                  <JiggiDownload className="h-4 w-4 animate-pulse" />
                  {app.reports.downloading}
                </>
              ) : (
                <>
                  <JiggiDownload className="h-4 w-4" />
                  {app.reports.downloadButton}
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle>{app.reports.infoTitle}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-muted-foreground">
          <p>{app.reports.infoIntro}</p>
          <ul className="ml-2 list-inside list-disc space-y-1">
            {app.reports.infoItems.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  )
}
