import { apiClient, traceHeaders } from "./client"
import type {
  AppointmentServiceCreateDto,
  AppointmentServiceReadDto,
  AppointmentServiceUpdateDto,
} from "../types/dtos"

export const appointmentServicesApi = {
  async getByAppointment(appointmentId: string): Promise<AppointmentServiceReadDto[]> {
    return apiClient.get<AppointmentServiceReadDto[]>(
      `/api/AppointmentService/GetByAppointment/${appointmentId}`,
    )
  },

  async create(data: AppointmentServiceCreateDto, traceId?: string): Promise<void> {
    // Goes through Appointment/AddService so appointment total cache is invalidated.
    return apiClient.post<void>("/api/Appointment/AddService", data, traceHeaders(traceId))
  },

  async update(id: string, data: AppointmentServiceUpdateDto): Promise<void> {
    return apiClient.put<void>(`/api/AppointmentService/Update/${id}`, data)
  },

  async delete(id: string): Promise<void> {
    return apiClient.delete(`/api/AppointmentService/Delete/${id}`)
  },
}
