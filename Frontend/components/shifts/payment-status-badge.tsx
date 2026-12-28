"use client"

import { Badge } from "@/components/ui/badge"
import { PaymentMethod, PaymentStatus } from "@/lib/types/dtos"
import { SHIFTS_COPY } from "@/lib/i18n/shifts-copy"
import { useLanguage } from "@/lib/i18n/language-context"

interface PaymentStatusBadgeProps {
  paymentStatus?: PaymentStatus
  paymentMethod?: PaymentMethod | null
  cashAmount?: number | null
  cardAmount?: number | null
  refundedAmount?: number
}

export function PaymentStatusBadge({
  paymentStatus,
  paymentMethod,
  cashAmount,
  cardAmount,
  refundedAmount = 0,
}: PaymentStatusBadgeProps) {
  const { locale } = useLanguage()
  const copy = SHIFTS_COPY[locale]

  if (paymentStatus !== PaymentStatus.Paid) {
    return (
      <Badge variant="outline" className="text-[10px] text-[var(--ink-muted)]">
        {copy.unpaidBadge}
      </Badge>
    )
  }

  const paidTotal = (cashAmount ?? 0) + (cardAmount ?? 0)
  const methodLabel =
    paymentMethod === PaymentMethod.Card
      ? copy.paymentCard
      : paymentMethod === PaymentMethod.Mixed
        ? copy.paymentMixed
        : copy.paymentCash

  return (
    <div className="flex flex-wrap items-center gap-1">
      <Badge variant="default" className="bg-[var(--brand)] text-[10px] text-white">
        {methodLabel}
      </Badge>
      {refundedAmount > 0 && (
        <Badge variant="destructive" className="text-[10px]">
          {paidTotal > 0 && refundedAmount >= paidTotal - 0.01
            ? copy.refundedBadge(refundedAmount.toFixed(2))
            : copy.partialRefundBadge(refundedAmount.toFixed(2))}
        </Badge>
      )}
    </div>
  )
}
