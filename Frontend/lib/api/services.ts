import { apiClient } from "./client"
import type {
  ServiceReadDto,
  ServiceCreateDto,
  ServiceUpdateDto,
  ServiceStockAdjustDto,
} from "../types/dtos"

export const servicesApi = {
  async getAll(): Promise<ServiceReadDto[]> {
    return apiClient.get<ServiceReadDto[]>("/api/Service/GetByCompany")
  },

  async getById(id: string): Promise<ServiceReadDto> {
    return apiClient.get<ServiceReadDto>(`/api/Service/Get/${id}`)
  },

  async create(data: ServiceCreateDto): Promise<ServiceReadDto> {
    return apiClient.post<ServiceReadDto>("/api/Service/Create", data)
  },

  async update(id: string, data: ServiceUpdateDto): Promise<ServiceReadDto> {
    return apiClient.put<ServiceReadDto>("/api/Service/Update", { ...data, Id: id })
  },

  async delete(id: string): Promise<void> {
    return apiClient.delete(`/api/Service/Delete/${id}`)
  },

  async getPopular(): Promise<ServiceReadDto[]> {
    return apiClient.get<ServiceReadDto[]>("/api/Service/Popular")
  },

  async search(query: string): Promise<ServiceReadDto[]> {
    return apiClient.get<ServiceReadDto[]>(`/api/Service/Search?query=${query}`)
  },

  async getByCompany(): Promise<ServiceReadDto[]> {
    return apiClient.get<ServiceReadDto[]>("/api/Service/GetByCompany")
  },

  async getByDateRange(startDate: string, endDate: string): Promise<ServiceReadDto[]> {
    return apiClient.get<ServiceReadDto[]>(`/api/Service/GetByDateRange?startDate=${startDate}&endDate=${endDate}`)
  },

  async getByBarcode(barcode: string): Promise<ServiceReadDto> {
    return apiClient.get<ServiceReadDto>(`/api/Service/ByBarcode?barcode=${encodeURIComponent(barcode)}`)
  },

  async adjustStock(id: string, data: ServiceStockAdjustDto): Promise<ServiceReadDto> {
    return apiClient.post<ServiceReadDto>(`/api/Service/${id}/stock`, data)
  },
}
