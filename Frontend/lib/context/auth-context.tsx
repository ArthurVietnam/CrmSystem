"use client"

import { createContext, useContext, useState, useEffect, type ReactNode } from "react"
import { authApi } from "../api/auth"
import { apiClient } from "../api/client"
import { usersApi } from "../api/users"
import { identifyFromToken, resetIdentity } from "../analytics/posthog"
import { UserRole } from "../types/dtos"

type UserType = "company" | "user" | null
type EmployeeRole = "Employee" | "Admin" | null

interface AuthContextType {
  userType: UserType
  userRole: EmployeeRole
  canManageCatalog: boolean
  isAuthenticated: boolean
  login: (email: string, password: string, type: "company" | "user") => Promise<void>
  logout: () => void
  isLoading: boolean
}

function decodeBase64Url(segment: string): string {
  const base64 = segment.replace(/-/g, "+").replace(/_/g, "/")
  const padded = base64 + "=".repeat((4 - (base64.length % 4)) % 4)
  const binary = atob(padded)
  const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0))
  return new TextDecoder().decode(bytes)
}

function readUserRoleFromToken(token: string | null): EmployeeRole {
  if (!token) return null
  try {
    const parts = token.split(".")
    if (parts.length < 2) return null
    const payload = JSON.parse(decodeBase64Url(parts[1])) as Record<string, unknown>
    const raw = payload.userRole
    if (raw === "Admin" || raw === "Employee") return raw
    return null
  } catch {
    return null
  }
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [userType, setUserType] = useState<UserType>(null)
  const [userRole, setUserRole] = useState<EmployeeRole>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const storedUserType = localStorage.getItem("userType") as UserType
    if (authApi.isAuthenticated() && storedUserType) {
      setUserType(storedUserType)
      if (storedUserType === "user") {
        const fromToken = readUserRoleFromToken(apiClient.getAccessToken())
        if (fromToken) {
          setUserRole(fromToken)
        } else {
          // Fallback for sessions created before the userRole claim was added.
          usersApi
            .getMyProfile()
            .then((profile) => setUserRole(profile.Role === UserRole.Admin ? "Admin" : "Employee"))
            .catch(() => setUserRole("Employee"))
        }
      }
    }
    setIsLoading(false)
  }, [])

  const login = async (email: string, password: string, type: "company" | "user") => {
    if (type === "company") {
      await authApi.loginCompany(email, password)
      setUserRole(null)
    } else {
      await authApi.loginUser(email, password)
      const fromToken = readUserRoleFromToken(apiClient.getAccessToken())
      setUserRole(fromToken ?? "Employee")
    }

    setUserType(type)
    localStorage.setItem("userType", type)
    identifyFromToken(apiClient.getAccessToken(), type)
  }

  const logout = () => {
    resetIdentity()
    authApi.logout()
    setUserType(null)
    setUserRole(null)
    localStorage.removeItem("userType")
  }

  const canManageCatalog = userType === "company" || userRole === "Admin"

  return (
    <AuthContext.Provider
      value={{
        userType,
        userRole,
        canManageCatalog,
        isAuthenticated: !!userType,
        login,
        logout,
        isLoading,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
