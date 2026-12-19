import { PLANS_COPY, type PlansCopy } from "@/lib/i18n/plans-copy"
import type { Locale } from "@/lib/i18n/config"

interface ApiErrorLike {
  message?: string
  status?: number
}

interface LimitPayload {
  code?: string
  resource?: keyof PlansCopy["resources"]
  current?: number
  limit?: number
  plan?: string
}

export function formatActionError(error: unknown, fallback: string, locale: Locale): string {
  const err = error as ApiErrorLike | null
  if (err?.message) {
    try {
      const parsed = JSON.parse(err.message) as LimitPayload
      if (parsed?.code === "PLAN_LIMIT_REACHED" && parsed.resource && parsed.limit != null) {
        const copy = PLANS_COPY[locale]
        const resourceLabel = copy.resources[parsed.resource] || parsed.resource
        return copy.limitReachedMessage(
          resourceLabel,
          parsed.current ?? parsed.limit,
          parsed.limit,
          parsed.plan || "Free",
        )
      }
    } catch {
      // Plain text error; fall back to default message.
    }
  }
  return fallback
}
