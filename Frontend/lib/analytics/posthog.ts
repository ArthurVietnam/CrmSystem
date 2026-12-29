"use client"

import posthog from "posthog-js"
import { getAnalyticsConsent } from "./consent"

const POSTHOG_KEY = process.env.NEXT_PUBLIC_POSTHOG_KEY || ""
const POSTHOG_HOST = (process.env.NEXT_PUBLIC_POSTHOG_HOST || "https://eu.i.posthog.com").replace(/\/+$/, "")
const POSTHOG_UI_HOST = POSTHOG_HOST.includes("us.i.posthog.com")
  ? "https://us.posthog.com"
  : "https://eu.posthog.com"

let isInitialized = false

export function isWorkspacePath(pathname: string | null | undefined): boolean {
  if (!pathname) return false
  return (
    pathname === "/company" ||
    pathname.startsWith("/company/") ||
    pathname === "/user" ||
    pathname.startsWith("/user/")
  )
}

export function isPostHogConfigured(): boolean {
  return Boolean(POSTHOG_KEY)
}

export function initPostHog(pathname?: string | null): boolean {
  if (typeof window === "undefined" || !POSTHOG_KEY) return false
  if (getAnalyticsConsent() !== "granted") return false

  const inWorkspace = isWorkspacePath(pathname ?? window.location.pathname)

  if (isInitialized) {
    posthog.opt_in_capturing()
    syncPostHogPrivacy(pathname ?? window.location.pathname)
    return true
  }

  posthog.init(POSTHOG_KEY, {
    api_host: "/ingest",
    ui_host: POSTHOG_UI_HOST,
    person_profiles: "identified_only",
    capture_pageview: false,
    capture_pageleave: true,
    autocapture: !inWorkspace,
    disable_session_recording: true,
    session_recording: {
      maskAllInputs: true,
      maskTextSelector: "*",
    },
    persistence: "localStorage+cookie",
  })

  isInitialized = true
  return true
}

export function syncPostHogPrivacy(pathname: string | null | undefined): void {
  if (!isInitialized) return
  const inWorkspace = isWorkspacePath(pathname)
  posthog.set_config({
    autocapture: !inWorkspace,
    disable_session_recording: true,
  })
  if (typeof posthog.stopSessionRecording === "function") {
    posthog.stopSessionRecording()
  }
}

export function disablePostHog(): void {
  if (!isInitialized) return
  posthog.opt_out_capturing()
  posthog.reset()
}

export function capturePageview(url: string, properties?: Record<string, unknown>): void {
  if (!isInitialized || getAnalyticsConsent() !== "granted") return
  posthog.capture("$pageview", {
    $current_url: url,
    ...properties,
  })
}

export function trackEvent(eventName: string, properties?: Record<string, unknown>): void {
  if (!isInitialized || getAnalyticsConsent() !== "granted") return
  posthog.capture(eventName, properties)
}

interface JwtClaims {
  sub?: string
  companyId?: string
  role?: string
  expired?: string
}

function decodeBase64Url(segment: string): string {
  const base64 = segment.replace(/-/g, "+").replace(/_/g, "/")
  const padded = base64 + "=".repeat((4 - (base64.length % 4)) % 4)
  const binary = atob(padded)
  const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0))
  return new TextDecoder().decode(bytes)
}

function decodeJwtPayload(token: string): JwtClaims | null {
  try {
    const parts = token.split(".")
    if (parts.length < 2) return null
    const json = decodeBase64Url(parts[1])
    const payload = JSON.parse(json) as Record<string, unknown>

    return {
      sub:
        (payload["http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier"] as string | undefined) ||
        (payload.sub as string | undefined),
      companyId: payload.companyId as string | undefined,
      role:
        (payload["http://schemas.microsoft.com/ws/2008/06/identity/claims/role"] as string | undefined) ||
        (payload.role as string | undefined),
      expired: payload.expired as string | undefined,
    }
  } catch {
    return null
  }
}

export function identifyFromToken(accessToken: string | null, userType: "company" | "user"): void {
  if (!isInitialized || !accessToken || getAnalyticsConsent() !== "granted") return
  const claims = decodeJwtPayload(accessToken)
  if (!claims?.sub) return

  const distinctId = `${userType}:${claims.sub}`
  posthog.identify(distinctId, {
    user_type: userType,
    role: claims.role || userType,
    company_id: claims.companyId,
    subscription_end: claims.expired,
  })
}

export function resetIdentity(): void {
  if (!isInitialized) return
  posthog.reset()
}
