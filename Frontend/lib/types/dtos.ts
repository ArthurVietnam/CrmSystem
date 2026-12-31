// Auth DTOs
export interface AuthRequest {
  Email: string
  Password: string
}

export interface RefreshRequest {
  RefreshToken: string
}

export interface AuthSessionDto {
  UserType: "company" | "user"
  UserRole?: "Admin" | "Employee" | null
  UserId: string
  CompanyId: string
  SubscriptionEnd?: string | null
}

export interface AuthResponse extends AuthSessionDto {
  AccessToken: string
}

// User DTOs
export interface UserReadDto {
  Id: string
  Name: string
  Email: string
  Phone?: string
  Role: UserRole
}

export interface UserCreateDto {
  Name: string
  Email: string
  Password: string
  Phone?: string
  Role?: UserRole
}

export interface UserUpdateDto {
  Id: string
  Name?: string
  Email?: string
  Password?: string
  Phone?: string
  Role?: UserRole
}

// Company DTOs
export interface CompanyReadDto {
  Name: string
  Location: string
  Email: string
  Subscribe: Subscribes
  SubscriptionEnd: string
}

export interface CompanyPlanLimitsDto {
  MaxUsers: number | null
  MaxClients: number | null
  MaxServices: number | null
  MaxOrdersPerMonth: number | null
  MaxAppointmentsPerMonth: number | null
  AllowExcelReports: boolean
}

export interface CompanyPlanUsageDto {
  Users: number
  Clients: number
  Services: number
  OrdersThisMonth: number
  AppointmentsThisMonth: number
}

export interface CompanyPlanReadDto {
  Subscribe: Subscribes
  SubscriptionEnd: string
  IsActive: boolean
  Limits: CompanyPlanLimitsDto
  Usage: CompanyPlanUsageDto
}

export interface CompanyCreateDto {
  Name: string
  Location: string
  Email: string
  Password: string
}

export interface CompanyUpdateDto {
  Name?: string
  Location?: string
  Email?: string
}

// Client DTOs
export interface ClientReadDto {
  Id: string
  Name: string
  Phone?: string
  Email?: string
  Comment?: string
}

export interface ClientCreateDto {
  Name: string
  Phone?: string
  Email?: string
  Comment?: string
}

export interface ClientUpdateDto {
  Name?: string
  Phone?: string
  Email?: string
  Comment?: string
}

// Service DTOs
export interface ServiceReadDto {
  Id: string
  ServiceName: string
  Price: number
  Barcode?: string | null
  TrackStock?: boolean
  StockQty?: number
  Unit?: string | null
}

export interface ServiceCreateDto {
  ServiceName: string
  Price: number
  Barcode?: string | null
  TrackStock?: boolean
  StockQty?: number
  Unit?: string | null
}

export interface ServiceUpdateDto {
  Id: string
  ServiceName?: string
  Price?: number
  Barcode?: string | null
  ClearBarcode?: boolean
  TrackStock?: boolean
  StockQty?: number
  Unit?: string | null
}

export interface ServiceStockAdjustDto {
  Delta: number
  Reason?: string | null
}

export enum PaymentMethod {
  Cash = 0,
  Card = 1,
  Mixed = 2,
}

export enum PaymentStatus {
  Unpaid = 0,
  Paid = 1,
}

export enum CashShiftStatus {
  Open = 0,
  Closed = 1,
}

// Order DTOs
export interface OrderReadDto {
  Id: string
  Date: string
  Description?: string
  Sum: number
  Status: StatusOfWork
  ClientId: string
  ShiftId?: string | null
  PaymentStatus?: PaymentStatus
  PaymentMethod?: PaymentMethod | null
  CashAmount?: number | null
  CardAmount?: number | null
  CashTendered?: number | null
  ChangeDue?: number | null
  RefundedAmount?: number
  PaidAtUtc?: string | null
}

export interface OrderCreateDto {
  Description?: string
  ClientId?: string
}

export interface OrderUpdateDto {
  Description?: string
  ClientId?: string
  ClearClient?: boolean
}

// OrderService DTOs for managing services in orders
export interface OrderServiceReadDto {
  Id: string
  ServiceId?: string
  ServiceNameSnapshot?: string
  Count: number
  Price: number
  TotalPrice: number
}

export interface OrderServiceCreateDto {
  OrderId: string
  ServiceId: string
  Count: number
}

export interface OrderServiceUpdateDto {
  Id: string
  Count: number
}

// Appointment DTOs
export interface AppointmentReadDto {
  Id: string
  ClientId: string
  ServiceId?: string
  DateTime: string
  Comment?: string
  Status: StatusOfWork
  Sum: number
  ShiftId?: string | null
  PaymentStatus?: PaymentStatus
  PaymentMethod?: PaymentMethod | null
  CashAmount?: number | null
  CardAmount?: number | null
  CashTendered?: number | null
  ChangeDue?: number | null
  RefundedAmount?: number
  PaidAtUtc?: string | null
}

export interface AppointmentCreateDto {
  ClientId: string
  DateTime: string
  Comment?: string
}

export interface AppointmentUpdateDto {
  DateTime?: string
  Comment?: string
}

export interface AppointmentServiceReadDto {
  Id: string
  AppointmentId: string
  ServiceId?: string
  ServiceNameSnapshot?: string
  Count: number
  Price: number
  TotalPrice: number
}

export interface AppointmentServiceCreateDto {
  AppointmentId: string
  ServiceId: string
  Count: number
}

export interface AppointmentServiceUpdateDto {
  Id: string
  Count?: number
}

// Statistics DTOs
export interface StatisticsReadDto {
  TotalClients: number
  TotalOrders: number
  TotalRevenue: number
  TotalAppointments: number
}

// Enums
export enum StatusOfWork {
  Sheduled = 0,
  InProgress = 1,
  Done = 2,
  Canceled = 3,
}

export enum UserRole {
  Employee = 0,
  Admin = 1,
}

export enum Subscribes {
  Free = 0,
  Basic = 1,
  Pro = 2,
}
