import type React from "react"
import type { Metadata, Viewport } from "next"
import { cookies, headers } from "next/headers"
import { Geologica, Inter, Onest } from "next/font/google"
import { Suspense } from "react"
import "./globals.css"
import { AuthProvider } from "@/lib/context/auth-context"
import { Toaster } from "@/components/ui/toaster"
import { PostHogProvider } from "@/components/posthog-provider"
import { CookieBanner } from "@/components/cookie-banner"
import { LanguageProvider } from "@/lib/i18n/language-context"
import { LOCALE_COOKIE, LOCALE_META, SITE_URL, normalizeLocale } from "@/lib/i18n/config"
import { LANDING_COPY } from "@/lib/i18n/landing-copy"

const inter = Inter({
  subsets: ["latin", "latin-ext", "cyrillic"],
  variable: "--font-inter",
  display: "swap",
})

const geologica = Geologica({
  subsets: ["latin", "latin-ext", "cyrillic"],
  variable: "--font-geologica",
  display: "swap",
})

const onest = Onest({
  subsets: ["latin", "latin-ext", "cyrillic"],
  variable: "--font-onest",
  display: "swap",
})

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: LANDING_COPY.ru.meta.title,
    template: "%s | DniestrCRM",
  },
  description: LANDING_COPY.ru.meta.description,
  applicationName: "DniestrCRM",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "16x16 32x32 48x48", type: "image/x-icon" },
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/icon-dark-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/icon-48x48.png", sizes: "48x48", type: "image/png" },
      { url: "/icon-96x96.png", sizes: "96x96", type: "image/png" },
      { url: "/icon-192x192.png", sizes: "192x192", type: "image/png" },
    ],
    shortcut: ["/favicon.ico"],
    apple: [{ url: "/apple-icon.png", sizes: "180x180", type: "image/png" }],
  },
}

export const viewport: Viewport = {
  themeColor: "#0a0a0b",
  width: "device-width",
  initialScale: 1,
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const headerStore = await headers()
  const cookieStore = await cookies()
  const initialLocale = normalizeLocale(
    headerStore.get("x-locale") ?? cookieStore.get(LOCALE_COOKIE)?.value,
  )

  return (
    <html
      lang={LOCALE_META[initialLocale].htmlLang}
      className={`dark ${inter.variable} ${geologica.variable} ${onest.variable}`}
    >
      <body className="font-sans antialiased">
        <LanguageProvider initialLocale={initialLocale}>
          <Suspense fallback={null}>
            <PostHogProvider />
          </Suspense>
          <Suspense fallback={<div className="flex min-h-screen items-center justify-center text-muted-foreground">...</div>}>
            <AuthProvider>{children}</AuthProvider>
          </Suspense>
          <CookieBanner />
          <Toaster />
        </LanguageProvider>
      </body>
    </html>
  )
}
