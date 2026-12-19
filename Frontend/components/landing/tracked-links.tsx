"use client"

import type { ReactNode } from "react"
import Link from "next/link"
import { trackEvent } from "@/lib/analytics/posthog"

interface TrackedLinkProps {
  href: string
  eventName: string
  eventProps?: Record<string, unknown>
  className?: string
  children: ReactNode
}

export function TrackedLink({ href, eventName, eventProps, className, children }: TrackedLinkProps) {
  return (
    <Link href={href} className={className} onClick={() => trackEvent(eventName, eventProps)}>
      {children}
    </Link>
  )
}

interface TrackedAnchorProps {
  href: string
  eventName: string
  eventProps?: Record<string, unknown>
  className?: string
  target?: string
  rel?: string
  children: ReactNode
}

export function TrackedAnchor({
  href,
  eventName,
  eventProps,
  className,
  target,
  rel,
  children,
}: TrackedAnchorProps) {
  return (
    <a
      href={href}
      target={target}
      rel={rel}
      className={className}
      onClick={() => trackEvent(eventName, eventProps)}
    >
      {children}
    </a>
  )
}
