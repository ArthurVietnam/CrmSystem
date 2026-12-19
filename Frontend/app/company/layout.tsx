import type React from "react"
import type { Metadata } from "next"
import { CompanyShell } from "@/components/layout/company-shell"

export const metadata: Metadata = {
  robots: { index: false, follow: false },
}

export default function CompanyLayout({ children }: { children: React.ReactNode }) {
  return <CompanyShell>{children}</CompanyShell>
}
