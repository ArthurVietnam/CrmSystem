import { apiClient } from "./client"
import type { CashShiftStatus, PaymentMethod } from "../types/dtos"
import type { Locale } from "../i18n/config"
import { SHIFTS_COPY } from "../i18n/shifts-copy"

const REGISTER_TOKEN_KEY = "dniestr_register_token"

export function getRegisterToken(): string | null {
  if (typeof window === "undefined") return null
  return localStorage.getItem(REGISTER_TOKEN_KEY)
}

export function setRegisterToken(token: string) {
  if (typeof window === "undefined") return
  localStorage.setItem(REGISTER_TOKEN_KEY, token)
}

export function clearRegisterToken() {
  if (typeof window === "undefined") return
  localStorage.removeItem(REGISTER_TOKEN_KEY)
}

function registerHeaders(): Record<string, string> | undefined {
  const token = getRegisterToken()
  return token ? { "X-Register-Token": token } : undefined
}

export interface CashRegisterDto {
  Id: string
  Name: string
  IsActive: boolean
  IsDeviceBound: boolean
  BoundByName: string | null
  BoundAtUtc: string | null
}

export interface BindDeviceResponseDto {
  Register: CashRegisterDto
  DeviceToken: string
}

export interface CashShiftSummaryDto {
  Id: string
  RegisterId: string
  RegisterName: string
  Status: CashShiftStatus
  IsExpired: boolean
  OpenedAtUtc: string
  ExpiresAtUtc: string
  ClosedAtUtc: string | null
  OpenedByName: string
  ClosedByName: string | null
  OpeningFloat: number
  CashSalesTotal: number
  CardSalesTotal: number
  CashRefundsTotal: number
  CardRefundsTotal: number
  ExpectedCashInDrawer: number
  NetRevenue: number
  SalesCount: number
  RefundsCount: number
}

export interface ShiftSoldItemDto {
  SourceType: "Order" | "Appointment"
  SourceId: string
  LineId: string
  ServiceNameSnapshot: string
  Quantity: number
  UnitPrice: number
  TotalPrice: number
  PaymentMethod: PaymentMethod | null
  PaidAtUtc: string
}

export interface ShiftRefundItemDetailDto {
  ServiceNameSnapshot: string
  Quantity: number
  UnitPrice: number
  Amount: number
}

export interface ShiftRefundLineDto {
  Id: string
  OrderId: string | null
  AppointmentId: string | null
  OriginalShiftId: string | null
  IsFromPreviousShift: boolean
  Amount: number
  Method: PaymentMethod
  Reason: string
  CreatedByName: string
  CreatedAtUtc: string
  Items: ShiftRefundItemDetailDto[]
}

export interface CashShiftDetailDto extends CashShiftSummaryDto {
  SoldItems: ShiftSoldItemDto[]
  Refunds: ShiftRefundLineDto[]
}

export interface CurrentShiftStatusDto {
  Register: CashRegisterDto
  DeviceMatches: boolean
  CardPaymentsEnabled: boolean
  Shift: CashShiftSummaryDto | null
  ServerTimeUtc: string
}

export interface PayRequestDto {
  PaymentMethod: PaymentMethod
  CashAmount?: number
  CardAmount?: number
  CashTendered?: number
}

export interface RefundItemInputDto {
  OrderServiceId?: string
  AppointmentServiceId?: string
  Quantity: number
}

export interface CreateRefundRequestDto {
  OrderId?: string
  AppointmentId?: string
  Method: PaymentMethod
  Amount?: number
  Reason: string
  Items?: RefundItemInputDto[]
}

export const shiftsApi = {
  async getCurrent(): Promise<CurrentShiftStatusDto> {
    return apiClient.get<CurrentShiftStatusDto>("/api/Shifts/current", registerHeaders())
  },

  async bindDevice(): Promise<BindDeviceResponseDto> {
    return apiClient.post<BindDeviceResponseDto>("/api/Shifts/bind-device")
  },

  async unbindDevice(): Promise<CashRegisterDto> {
    return apiClient.post<CashRegisterDto>("/api/Shifts/unbind-device")
  },

  async openShift(openingFloat: number): Promise<CashShiftSummaryDto> {
    return apiClient.post<CashShiftSummaryDto>("/api/Shifts/open", { OpeningFloat: openingFloat }, registerHeaders())
  },

  async closeShift(shiftId: string): Promise<CashShiftDetailDto> {
    return apiClient.post<CashShiftDetailDto>(`/api/Shifts/${shiftId}/close`, undefined, registerHeaders())
  },

  async payOrder(orderId: string, data: PayRequestDto): Promise<CashShiftSummaryDto> {
    return apiClient.post<CashShiftSummaryDto>(`/api/Shifts/orders/${orderId}/pay`, data, registerHeaders())
  },

  async payAppointment(appointmentId: string, data: PayRequestDto): Promise<CashShiftSummaryDto> {
    return apiClient.post<CashShiftSummaryDto>(
      `/api/Shifts/appointments/${appointmentId}/pay`,
      data,
      registerHeaders(),
    )
  },

  async createRefund(data: CreateRefundRequestDto): Promise<ShiftRefundLineDto> {
    return apiClient.post<ShiftRefundLineDto>("/api/Shifts/refunds", data, registerHeaders())
  },

  async getShifts(limit = 50): Promise<CashShiftSummaryDto[]> {
    return apiClient.get<CashShiftSummaryDto[]>(`/api/Shifts?limit=${limit}`)
  },

  async getShiftDetail(id: string): Promise<CashShiftDetailDto> {
    return apiClient.get<CashShiftDetailDto>(`/api/Shifts/${id}`)
  },

  async getOrderRefunds(orderId: string): Promise<ShiftRefundLineDto[]> {
    return apiClient.get<ShiftRefundLineDto[]>(`/api/Shifts/orders/${orderId}/refunds`)
  },

  async getAppointmentRefunds(appointmentId: string): Promise<ShiftRefundLineDto[]> {
    return apiClient.get<ShiftRefundLineDto[]>(`/api/Shifts/appointments/${appointmentId}/refunds`)
  },
}

export function formatShiftError(error: unknown, fallback: string, locale: Locale): string {
  const copy = SHIFTS_COPY[locale]
  const raw =
    typeof error === "object" && error !== null && "message" in error && typeof error.message === "string"
      ? error.message
      : ""
  if (!raw) return fallback

  try {
    const parsed = JSON.parse(raw) as {
      code?: string
      availableCash?: number
      requestedAmount?: number
      message?: string
    }
    if (parsed.code === "INSUFFICIENT_CASH_IN_DRAWER") {
      return copy.errInsufficientCash(
        (parsed.availableCash ?? 0).toFixed(2),
        (parsed.requestedAmount ?? 0).toFixed(2),
      )
    }
    if (parsed.code === "INSUFFICIENT_CHANGE_IN_DRAWER") {
      return copy.errInsufficientChange(
        (parsed.availableCash ?? 0).toFixed(2),
        (parsed.requestedAmount ?? 0).toFixed(2),
      )
    }
    if (parsed.code && copy.errors[parsed.code]) {
      return copy.errors[parsed.code]
    }
  } catch {
    // non-JSON error body
  }
  return fallback
}
