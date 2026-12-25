"use client"

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react"
import { usePathname } from "next/navigation"
import { companyApi } from "@/lib/api/company"
import { Subscribes, type CompanyReadDto } from "@/lib/types/dtos"

interface SubscriptionContextValue {
  company: CompanyReadDto | null
  plan: Subscribes
  isFree: boolean
  isExpired: boolean
  isLoading: boolean
  refresh: () => Promise<void>
}

const SubscriptionContext = createContext<SubscriptionContextValue | undefined>(undefined)

export function SubscriptionProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  const [company, setCompany] = useState<CompanyReadDto | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  const refresh = useCallback(async () => {
    try {
      const data = await companyApi.getMyCompany()
      setCompany(data)
    } catch {
      // Leave previous state untouched; individual pages handle API errors.
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    refresh()
  }, [pathname, refresh])

  const plan = company?.Subscribe ?? Subscribes.Free
  const isFree = plan === Subscribes.Free
  const isExpired = company?.SubscriptionEnd
    ? new Date(company.SubscriptionEnd).getTime() <= Date.now()
    : false

  return (
    <SubscriptionContext.Provider
      value={{
        company,
        plan,
        isFree,
        isExpired,
        isLoading,
        refresh,
      }}
    >
      {children}
    </SubscriptionContext.Provider>
  )
}

export function useSubscription(): SubscriptionContextValue {
  const ctx = useContext(SubscriptionContext)
  if (!ctx) {
    throw new Error("useSubscription must be used within a SubscriptionProvider")
  }
  return ctx
}
