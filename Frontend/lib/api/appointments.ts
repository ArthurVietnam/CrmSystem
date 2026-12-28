import { apiClient, traceHeaders } from "./client"
import type { AppointmentReadDto, AppointmentCreateDto, AppointmentUpdateDto } from "../types/dtos"

export const appointmentsApi = {
  async getByCompany(): Promise<AppointmentReadDto[]> {
    return apiClient.get<AppointmentReadDto[]>("/api/Appointment/GetByCompany")
  },

  async getAll(): Promise<AppointmentReadDto[]> {
    return apiClient.get<AppointmentReadDto[]>("/api/Appointment/GetByCompany")
  },

  async getById(id: string): Promise<AppointmentReadDto> {
    return apiClient.get<AppointmentReadDto>(`/api/Appointment/Get/${id}`)
  },

  async create(data: AppointmentCreateDto, traceId?: string): Promise<AppointmentReadDto> {
    return apiClient.post<AppointmentReadDto>("/api/Appointment/Create", data, traceHeaders(traceId))
  },

  async update(id: string, data: AppointmentUpdateDto): Promise<void> {
    return apiClient.put<void>(`/api/Appointment/Update/${id}`, data)
  },

  async delete(id: string): Promise<void> {
    return apiClient.delete(`/api/Appointment/Delete/${id}`)
  },

  async getByDate(date: string): Promise<AppointmentReadDto[]> {
    return apiClient.get<AppointmentReadDto[]>(`/api/Appointment/ByDate?date=${date}`)
  },

  async getByStatus(status: number): Promise<AppointmentReadDto[]> {
    return apiClient.get<AppointmentReadDto[]>(`/api/Appointment/ByStatus?status=${status}`)
  },

  async getByClient(clientId: string): Promise<AppointmentReadDto[]> {
    return apiClient.get<AppointmentReadDto[]>(`/api/Appointment/ByClient/${clientId}`)
  },

  async updateStatus(id: string, status: number): Promise<void> {
    return apiClient.put(`/api/Appointment/UpdateStatus/${id}?status=${status}`)
  },
}
