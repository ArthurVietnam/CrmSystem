const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
const CSRF_HEADER_NAME = "X-Requested-With"
const CSRF_HEADER_VALUE = "DniestrCRM"

interface ApiError {
  message: string
  status: number
}

function clearLegacyTokenStorage() {
  if (typeof window === "undefined") return
  localStorage.removeItem("accessToken")
  localStorage.removeItem("refreshToken")
}

class ApiClient {
  private refreshPromise: Promise<void> | null = null
  private loggingOut = false

  constructor() {
    clearLegacyTokenStorage()
  }

  private async refreshAccessToken(): Promise<void> {
    if (this.refreshPromise) return this.refreshPromise
    if (typeof window === "undefined") throw new Error("Cannot refresh on server")

    const authType = localStorage.getItem("authType") || localStorage.getItem("userType") || "company"
    const refreshEndpoint = authType === "company" ? "/api/Auth/CompanyRefresh" : "/api/Auth/UserRefresh"
    const refreshUrl = `${API_BASE_URL}${refreshEndpoint}`

    this.refreshPromise = fetch(refreshUrl, {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        [CSRF_HEADER_NAME]: CSRF_HEADER_VALUE,
      },
      body: JSON.stringify({}),
    })
      .then(async (response) => {
        if (!response.ok) {
          await this.logout()
          throw new Error("Failed to refresh session")
        }
      })
      .finally(() => {
        this.refreshPromise = null
      })

    return this.refreshPromise
  }

  setSessionHint(authType: "company" | "user") {
    if (typeof window !== "undefined") {
      clearLegacyTokenStorage()
      localStorage.setItem("authType", authType)
      localStorage.setItem("userType", authType)
    }
  }

  clearLocalSession() {
    if (typeof window !== "undefined") {
      clearLegacyTokenStorage()
      localStorage.removeItem("authType")
      localStorage.removeItem("userType")
      try {
        sessionStorage.removeItem("dniestr_last_change")
      } catch {
        // Ignore storage errors
      }
    }
  }

  async logout(redirect = true): Promise<void> {
    if (this.loggingOut) return
    this.loggingOut = true
    try {
      if (typeof window !== "undefined") {
        await fetch(`${API_BASE_URL}/api/Auth/Logout`, {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
            [CSRF_HEADER_NAME]: CSRF_HEADER_VALUE,
          },
          body: JSON.stringify({}),
        }).catch(() => undefined)
      }
    } finally {
      this.clearLocalSession()
      this.loggingOut = false
      if (redirect && typeof window !== "undefined") {
        window.location.replace("/")
      }
    }
  }

  private shouldTryRefresh(endpoint: string, status: number): boolean {
    if (status !== 401 || typeof window === "undefined") return false
    if (endpoint.startsWith("/api/Auth/") && endpoint !== "/api/Auth/Session") return false
    return Boolean(localStorage.getItem("authType") || localStorage.getItem("userType"))
  }

  async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const url = `${API_BASE_URL}${endpoint}`
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      [CSRF_HEADER_NAME]: CSRF_HEADER_VALUE,
      ...(options.headers instanceof Headers
        ? Object.fromEntries(options.headers.entries())
        : Array.isArray(options.headers)
          ? Object.fromEntries(options.headers)
          : options.headers ?? {}),
    }

    let response = await fetch(url, {
      ...options,
      credentials: "include",
      headers,
    })

    if (this.shouldTryRefresh(endpoint, response.status)) {
      await this.refreshAccessToken()
      response = await fetch(url, {
        ...options,
        credentials: "include",
        headers,
      })
    }

    if (!response.ok) {
      const errorText = await response.text()
      const error: ApiError = {
        message: errorText,
        status: response.status,
      }
      throw error
    }

    const contentType = response.headers.get("content-type")
    if (contentType && contentType.includes("application/json")) {
      return response.json()
    }
    return {} as T
  }

  async get<T>(endpoint: string, headers?: Record<string, string>): Promise<T> {
    return this.request<T>(endpoint, { method: "GET", headers })
  }

  async post<T>(endpoint: string, data?: unknown, headers?: Record<string, string>): Promise<T> {
    return this.request<T>(endpoint, {
      method: "POST",
      headers,
      body: data ? JSON.stringify(data) : undefined,
    })
  }

  async put<T>(endpoint: string, data?: unknown, headers?: Record<string, string>): Promise<T> {
    return this.request<T>(endpoint, {
      method: "PUT",
      headers,
      body: data ? JSON.stringify(data) : undefined,
    })
  }

  async delete<T>(endpoint: string, headers?: Record<string, string>): Promise<T> {
    return this.request<T>(endpoint, { method: "DELETE", headers })
  }

  async getBlob(endpoint: string): Promise<Blob> {
    const url = `${API_BASE_URL}${endpoint}`
    const headers: Record<string, string> = {
      [CSRF_HEADER_NAME]: CSRF_HEADER_VALUE,
    }

    let response = await fetch(url, { method: "GET", credentials: "include", headers })

    if (this.shouldTryRefresh(endpoint, response.status)) {
      await this.refreshAccessToken()
      response = await fetch(url, { method: "GET", credentials: "include", headers })
    }

    if (!response.ok) {
      const errorText = await response.text()
      throw { message: errorText, status: response.status } as ApiError
    }

    return response.blob()
  }

  hasSessionHint(): boolean {
    if (typeof window === "undefined") return false
    return Boolean(localStorage.getItem("userType") || localStorage.getItem("authType"))
  }
}

export function createTraceId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID()
  }
  return `tr-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
}

export function traceHeaders(traceId?: string): Record<string, string> | undefined {
  return traceId ? { "X-Trace-Id": traceId } : undefined
}

export const apiClient = new ApiClient()
