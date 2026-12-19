export type AnalyticsConsent = "granted" | "denied" | null

export const CONSENT_STORAGE_KEY = "crm_analytics_consent"
export const CONSENT_EVENT_NAME = "crm:analytics-consent-changed"

export function getAnalyticsConsent(): AnalyticsConsent {
  if (typeof window === "undefined") return null
  try {
    const value = localStorage.getItem(CONSENT_STORAGE_KEY)
    if (value === "granted" || value === "denied") return value
  } catch {
    // ignore storage errors
  }
  return null
}

export function setAnalyticsConsent(consent: Exclude<AnalyticsConsent, null>): void {
  if (typeof window === "undefined") return
  try {
    localStorage.setItem(CONSENT_STORAGE_KEY, consent)
  } catch {
    // ignore storage errors
  }
  window.dispatchEvent(new CustomEvent(CONSENT_EVENT_NAME, { detail: consent }))
}
