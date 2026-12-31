import { PLANS_COPY, type PlansCopy } from "@/lib/i18n/plans-copy"
import { SERVICE_STOCK_COPY } from "@/lib/i18n/service-stock-copy"
import type { Locale } from "@/lib/i18n/config"

interface ApiErrorLike {
  message?: string
  status?: number
}

interface StructuredErrorPayload {
  code?: string
  retryAfterSeconds?: number
  resource?: keyof PlansCopy["resources"]
  current?: number
  limit?: number
  plan?: string
}

function formatWaitTime(seconds: number, locale: Locale): string {
  const safeSec = Math.max(1, Math.ceil(seconds))
  if (safeSec >= 60) {
    const mins = Math.ceil(safeSec / 60)
    if (locale === "ro") return `${mins} min.`
    if (locale === "en") return `${mins} min`
    return `${mins} мин.`
  }
  if (locale === "ro") return `${safeSec} sec.`
  if (locale === "en") return `${safeSec} sec`
  return `${safeSec} сек.`
}

function formatRateLimitMessage(code: string | undefined, retryAfterSeconds: number, locale: Locale): string {
  const wait = formatWaitTime(retryAfterSeconds, locale)
  if (code === "ACCOUNT_LOCKED") {
    if (locale === "ro") return `Prea multe încercări eșuate. Încearcă din nou peste ${wait}`
    if (locale === "en") return `Too many failed login attempts. Please try again in ${wait}.`
    return `Слишком много неудачных попыток входа. Попробуйте снова через ${wait}`
  }
  if (locale === "ro") return `Prea multe solicitări. Așteaptă ${wait} și încearcă din nou.`
  if (locale === "en") return `Too many requests. Please wait ${wait} and try again.`
  return `Слишком много запросов. Подождите ${wait} и попробуйте снова.`
}

export function formatActionError(error: unknown, fallback: string, locale: Locale): string {
  const err = error as ApiErrorLike | null
  let parsed: StructuredErrorPayload | null = null

  if (err?.message) {
    try {
      parsed = JSON.parse(err.message) as StructuredErrorPayload
    } catch {
      parsed = null
    }
  }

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

  if (err?.status === 429 || parsed?.code === "RATE_LIMITED" || parsed?.code === "ACCOUNT_LOCKED") {
    return formatRateLimitMessage(parsed?.code, parsed?.retryAfterSeconds ?? 60, locale)
  }

  if (err?.status === 401 && err?.message === "Invalid email or password") {
    if (locale === "ro") return "Email sau parolă incorectă."
    if (locale === "en") return "Invalid email or password."
    return "Неверный email или пароль."
  }

  if (parsed?.code === "COMPANY_BLOCKED") {
    if (locale === "ro") return "Contul companiei este blocat. Scrie la gera.gde.dom@list.ru."
    if (locale === "en") return "This company account is blocked. Contact gera.gde.dom@list.ru."
    return "Аккаунт компании заблокирован. Обратитесь на gera.gde.dom@list.ru."
  }

  if (parsed?.code === "FORBIDDEN_ROLE") {
    if (locale === "ro") return "Doar proprietarul companiei sau administratorul poate modifica această secțiune."
    if (locale === "en") return "Only the company owner or an admin can modify this section."
    return "Изменять этот раздел может только владелец компании или администратор."
  }

  if (parsed?.code === "BARCODE_EXISTS") {
    return SERVICE_STOCK_COPY[locale].barcodeExistsError
  }

  if (parsed?.code === "INVALID_STOCK") {
    return SERVICE_STOCK_COPY[locale].invalidStockError
  }

  if (parsed?.code === "INSUFFICIENT_STOCK") {
    return SERVICE_STOCK_COPY[locale].insufficientStockError
  }

  return fallback
}
