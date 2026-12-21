import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"
import { DEFAULT_LOCALE, LOCALE_COOKIE, isValidLocale, type Locale } from "@/lib/i18n/config"

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl
  const cookieLocale = request.cookies.get(LOCALE_COOKIE)?.value

  let locale: Locale = DEFAULT_LOCALE
  if (pathname === "/ro" || pathname.startsWith("/ro/")) {
    locale = "ro"
  } else if (pathname === "/en" || pathname.startsWith("/en/")) {
    locale = "en"
  } else if (
    pathname === "/" ||
    pathname === "/ru" ||
    pathname === "/crm-pmr" ||
    pathname === "/dlya-salona-krasoty" ||
    pathname === "/dlya-avtoservisa"
  ) {
    locale = "ru"
  } else if (isValidLocale(cookieLocale)) {
    locale = cookieLocale
  }

  const requestHeaders = new Headers(request.headers)
  requestHeaders.set("x-locale", locale)

  return NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  })
}

export const config = {
  matcher: ["/((?!api|ingest|_next/static|_next/image|favicon.ico|.*\\..*).*)"],
}
