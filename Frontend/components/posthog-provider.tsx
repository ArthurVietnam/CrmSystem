"use client"

import { useEffect, useRef } from "react"
import { usePathname, useSearchParams } from "next/navigation"
import { capturePageview, identifyFromToken, initPostHog } from "@/lib/analytics/posthog"
import { apiClient } from "@/lib/api/client"
import { useLanguage } from "@/lib/i18n/language-context"

export function PostHogProvider() {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const { locale } = useLanguage()
  const lastUrlRef = useRef<string>("")

  useEffect(() => {
    initPostHog()

    const token = apiClient.getAccessToken()
    const storedUserType =
      typeof window !== "undefined" ? (localStorage.getItem("userType") as "company" | "user" | null) : null
    if (token && (storedUserType === "company" || storedUserType === "user")) {
      identifyFromToken(token, storedUserType)
    }
  }, [])

  useEffect(() => {
    if (!pathname) return
    const query = searchParams?.toString()
    const url = `${window.location.origin}${pathname}${query ? `?${query}` : ""}`
    if (lastUrlRef.current === url) return
    lastUrlRef.current = url

    capturePageview(url, { locale })
  }, [pathname, searchParams, locale])

  return null
}
