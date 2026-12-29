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

export interface SessionIdentity {
  UserType: "company" | "user"
  UserRole?: string | null
  UserId: string
  CompanyId: string
  SubscriptionEnd?: string | null
}

let pendingIdentity: SessionIdentity | null = null

export function identifySession(session: SessionIdentity | null): void {
  pendingIdentity = session
  if (!isInitialized || !session?.UserId || getAnalyticsConsent() !== "granted") return

  const distinctId = `${session.UserType}:${session.UserId}`
  posthog.identify(distinctId, {
    user_type: session.UserType,
    role: session.UserRole || session.UserType,
    company_id: session.CompanyId,
    subscription_end: session.SubscriptionEnd ?? undefined,
  })
}

export function flushPendingIdentity(): void {
  if (pendingIdentity) {
    identifySession(pendingIdentity)
  }
}

export function resetIdentity(): void {
  pendingIdentity = null
  if (!isInitialized) return
  posthog.reset()
}
