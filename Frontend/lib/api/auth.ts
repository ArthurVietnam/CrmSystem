import { apiClient } from "./client"
import type { AuthRequest, AuthResponse, AuthSessionDto, CompanyCreateDto } from "../types/dtos"

export const authApi = {
  async loginCompany(email: string, password: string): Promise<AuthResponse> {
    const response = await apiClient.post<AuthResponse>("/api/Auth/LoginByCompany", {
      Email: email,
      Password: password,
    } as AuthRequest)

    apiClient.setSessionHint("company")
    return response
  },

  async loginUser(email: string, password: string): Promise<AuthResponse> {
    const response = await apiClient.post<AuthResponse>("/api/Auth/LoginByUser", {
      Email: email,
      Password: password,
    } as AuthRequest)

    apiClient.setSessionHint("user")
    return response
  },

  // Backend: POST /api/Auth/CompanyCreate -> returns 201 with no body (no tokens).
  // The company must log in separately after registering.
  async registerCompany(data: CompanyCreateDto): Promise<void> {
    await apiClient.post<void>("/api/Auth/CompanyCreate", data)
  },

  async getSession(): Promise<AuthSessionDto> {
    return apiClient.get<AuthSessionDto>("/api/Auth/Session")
  },

  async logout(): Promise<void> {
    await apiClient.logout(true)
  },

  hasSessionHint(): boolean {
    return apiClient.hasSessionHint()
  },
}
