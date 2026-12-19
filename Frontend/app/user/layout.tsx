import type React from "react"
import type { Metadata } from "next"
import { UserShell } from "@/components/layout/user-shell"

export const metadata: Metadata = {
  robots: { index: false, follow: false },
}

export default function UserLayout({ children }: { children: React.ReactNode }) {
  return <UserShell>{children}</UserShell>
}
