"use client"

import { createContext, useContext, useState, useEffect, useRef, type ReactNode } from "react"
import { authApi } from "../api/auth"
import { apiClient } from "../api/client"
import { identifySession, resetIdentity } from "../analytics/posthog"
import type { AuthSessionDto } from "../types/dtos"

type UserType = "company" | "user" | null
type EmployeeRole = "Employee" | "Admin" | null

interface AuthContextType {
  userType: UserType
  userRole: EmployeeRole
  session: AuthSessionDto | null
  canManageCatalog: boolean
  isAuthenticated: boolean
  login: (email: string, password: string, type: "company" | "user") => Promise<void>
  logout: () => void
  isLoading: boolean
  isLoggingOut: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [userType, setUserType] = useState<UserType>(null)
  const [userRole, setUserRole] = useState<EmployeeRole>(null)
  const [session, setSession] = useState<AuthSessionDto | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isLoggingOut, setIsLoggingOut] = useState(false)
  const loggingOutRef = useRef(false)

  useEffect(() => {
    const pathname = typeof window !== "undefined" ? window.location.pathname : ""
    const isProtectedPath = pathname.startsWith("/company") || pathname.startsWith("/user")
    if (!authApi.hasSessionHint() && !isProtectedPath) {
      setIsLoading(false)
      return
    }

    let cancelled = false
    authApi
      .getSession()
      .then((data) => {
        if (cancelled) return
        setSession(data)
        setUserType(data.UserType)
        setUserRole(
          data.UserType === "user"
            ? data.UserRole === "Admin" || data.UserRole === "Employee"
              ? data.UserRole
              : "Employee"
            : null,
        )
        apiClient.setSessionHint(data.UserType)
        identifySession(data)
      })
      .catch(() => {
        if (cancelled) return
        apiClient.clearLocalSession()
        setSession(null)
        setUserType(null)
        setUserRole(null)
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [])

  const login = async (email: string, password: string, type: "company" | "user") => {
    const data =
      type === "company"
        ? await authApi.loginCompany(email, password)
        : await authApi.loginUser(email, password)

    const sessionData: AuthSessionDto = {
      UserType: data.UserType || type,
      UserRole: data.UserRole ?? (type === "user" ? "Employee" : null),
      UserId: data.UserId,
      CompanyId: data.CompanyId,
      SubscriptionEnd: data.SubscriptionEnd,
    }

    setSession(sessionData)
    setUserType(sessionData.UserType)
    setUserRole(sessionData.UserType === "user" ? sessionData.UserRole ?? "Employee" : null)
    identifySession(sessionData)
  }

  const logout = () => {
    if (loggingOutRef.current) return
    loggingOutRef.current = true
    setIsLoggingOut(true)
    resetIdentity()
    void authApi.logout()
  }

  const canManageCatalog = userType === "company" || userRole === "Admin"

  return (
    <AuthContext.Provider
      value={{
        userType,
        userRole,
        session,
        canManageCatalog,
        isAuthenticated: !!userType,
        login,
        logout,
        isLoading,
        isLoggingOut,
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
