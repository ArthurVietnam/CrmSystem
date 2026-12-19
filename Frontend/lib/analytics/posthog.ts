"use client"

import posthog from "posthog-js"

const POSTHOG_KEY = process.env.NEXT_PUBLIC_POSTHOG_KEY || ""
const POSTHOG_HOST = (process.env.NEXT_PUBLIC_POSTHOG_HOST || "https://eu.i.posthog.com").replace(/\/+$/, "")
const POSTHOG_UI_HOST = POSTHOG_HOST.includes("us.i.posthog.com")
  ? "https://us.posthog.com"
  : "https://eu.posthog.com"

let isInitialized = false

export function isPostHogConfigured(): boolean {
  return Boolean(POSTHOG_KEY)
}

export function initPostHog(): void {
  if (typeof window === "undefined" || isInitialized || !POSTHOG_KEY) return

  posthog.init(POSTHOG_KEY, {
    api_host: "/ingest",
    ui_host: POSTHOG_UI_HOST,
    person_profiles: "identified_only",
    capture_pageview: false,
    capture_pageleave: true,
    autocapture: true,
    session_recording: {
      maskAllInputs: true,
    },
    persistence: "localStorage+cookie",
  })

  isInitialized = true
}

export function capturePageview(url: string, properties?: Record<string, unknown>): void {
  if (!isInitialized) return
  posthog.capture("$pageview", {
    $current_url: url,
    ...properties,
  })
}

export function trackEvent(eventName: string, properties?: Record<string, unknown>): void {
  if (!isInitialized) return
  posthog.capture(eventName, properties)
}

interface JwtClaims {
  sub?: string
  email?: string
  companyId?: string
  role?: string
  expired?: string
}

function decodeJwtPayload(token: string): JwtClaims | null {
  try {
    const parts = token.split(".")
    if (parts.length < 2) return null
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/")
    const json = atob(base64)
    const payload = JSON.parse(json) as Record<string, unknown>

    return {
      sub:
        (payload["http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier"] as string | undefined) ||
        (payload.sub as string | undefined),
      email:
        (payload["http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress"] as string | undefined) ||
        (payload.email as string | undefined),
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
  if (!isInitialized || !accessToken) return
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
