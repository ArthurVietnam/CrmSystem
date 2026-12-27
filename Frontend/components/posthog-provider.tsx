"use client"

import { useCallback, useEffect, useRef } from "react"
import { usePathname, useSearchParams } from "next/navigation"
import { CONSENT_EVENT_NAME, getAnalyticsConsent, type AnalyticsConsent } from "@/lib/analytics/consent"
import { capturePageview, disablePostHog, identifyFromToken, initPostHog, syncPostHogPrivacy } from "@/lib/analytics/posthog"
import { apiClient } from "@/lib/api/client"
import { useLanguage } from "@/lib/i18n/language-context"

export function PostHogProvider() {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const { locale } = useLanguage()
  const lastUrlRef = useRef<string>("")

  const syncIdentity = useCallback(() => {
    const token = apiClient.getAccessToken()
    const storedUserType =
      typeof window !== "undefined" ? (localStorage.getItem("userType") as "company" | "user" | null) : null
    if (token && (storedUserType === "company" || storedUserType === "user")) {
      identifyFromToken(token, storedUserType)
    }
  }, [])

  useEffect(() => {
    if (getAnalyticsConsent() === "granted" && initPostHog(pathname)) {
      syncIdentity()
    }

    const handleConsentChange = (event: Event) => {
      const custom = event as CustomEvent<AnalyticsConsent>
      if (custom.detail === "granted") {
        if (initPostHog(pathname)) {
          syncIdentity()
          if (pathname) {
            const query = searchParams?.toString()
            const url = `${window.location.origin}${pathname}${query ? `?${query}` : ""}`
            lastUrlRef.current = url
            capturePageview(url, { locale })
          }
        }
      } else if (custom.detail === "denied") {
        disablePostHog()
        lastUrlRef.current = ""
      }
    }

    window.addEventListener(CONSENT_EVENT_NAME, handleConsentChange)
    return () => window.removeEventListener(CONSENT_EVENT_NAME, handleConsentChange)
  }, [locale, pathname, searchParams, syncIdentity])

  useEffect(() => {
    if (!pathname || getAnalyticsConsent() !== "granted") return
    syncPostHogPrivacy(pathname)
    const query = searchParams?.toString()
    const url = `${window.location.origin}${pathname}${query ? `?${query}` : ""}`
    if (lastUrlRef.current === url) return
    lastUrlRef.current = url

    capturePageview(url, { locale })
  }, [pathname, searchParams, locale])

  return null
}
