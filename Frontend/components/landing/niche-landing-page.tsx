import Link from "next/link"
import { ArrowRight, ChevronRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { BrandMark } from "@/components/brand-mark"
import { JiggiMail } from "@/components/icons/jiggicons"
import { LandingFaq } from "./landing-faq"
import { LandingPlans } from "./landing-plans"
import { InteractiveLedger, type LedgerRow } from "./interactive-ledger"
import { BeforeAfterSpread } from "./before-after-switch"
import { TrackedAnchor, TrackedLink } from "./tracked-links"
import { LocaleSync, LanguageSwitcher } from "@/components/language-switcher"
import { CONTACT_EMAIL, LOCALE_META } from "@/lib/i18n/config"
import { LEGAL_COPY } from "@/lib/i18n/legal-copy"
import { PLANS_COPY } from "@/lib/i18n/plans-copy"
import { SEO_PAGES, buildSeoPageJsonLd, type SeoPageSlug } from "@/lib/seo-pages"

const SLUG_ACCENT: Record<SeoPageSlug, "teal" | "mulberry" | "cobalt" | "pine"> = {
  "crm-pmr": "teal",
  "dlya-salona-krasoty": "mulberry",
  "dlya-avtoservisa": "cobalt",
  "ro-crm-pridnestrovie": "pine",
}

const SLUG_TIME_FALLBACK = ["10:00", "12:30", "15:00", "17:15"]

export function NicheLandingPage({ slug }: { slug: SeoPageSlug }) {
  const page = SEO_PAGES[slug]
  const legal = LEGAL_COPY[page.locale]
  const plansCopy = PLANS_COPY[page.locale]
  const homeHref = LOCALE_META[page.locale].landingPath
  const jsonLd = buildSeoPageJsonLd(slug)
  const mailHref = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(page.meta.title)}`
  const accent = SLUG_ACCENT[slug]

  const ledgerRows: LedgerRow[] = page.preview.rows.map((row, idx) => {
    const primaryTime = row.primary.match(/^(\d{1,2}:\d{2})\s*·\s*(.+)$/)
    const extractedTime =
      primaryTime?.[1] ?? row.meta.match(/\d{1,2}:\d{2}/)?.[0] ?? SLUG_TIME_FALLBACK[idx] ?? "14:00"
    const cleanPrimary = primaryTime ? primaryTime[2] : row.primary
    return {
      id: `${slug}-row-${idx}`,
      time: extractedTime,
      primary: cleanPrimary,
      secondary: row.secondary,
      status: row.tone === "emerald" ? "done" : row.tone === "indigo" ? "in_progress" : "scheduled",
    }
  })

  return (
    <div className="landing-world min-h-dvh overflow-x-clip" data-accent={accent}>
      <LocaleSync locale={page.locale} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />

      <header className="sticky top-0 z-40 border-b border-[var(--rule)] bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1520px] items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
          <Link href={homeHref} className="group flex shrink-0 items-center gap-2.5" aria-label="DniestrCRM">
            <BrandMark size="md" tone="landing" />
            <span className="font-display text-base font-semibold tracking-tight text-[var(--ink)] sm:text-lg">
              DniestrCRM
            </span>
          </Link>

          <div className="flex items-center gap-2.5 sm:gap-3">
            <LanguageSwitcher
              mode="route"
              activeLocale={page.locale}
              routeOverrides={
                slug === "crm-pmr" || slug === "ro-crm-pridnestrovie"
                  ? { ru: "/crm-pmr", ro: "/ro/crm-pridnestrovie", en: "/en" }
                  : undefined
              }
              compact
            />
            <Button variant="ghost" size="sm" asChild className="hidden text-[var(--ink-secondary)] sm:inline-flex">
              <Link href="/login">{page.hero.secondaryCta}</Link>
            </Button>
            <Button size="sm" asChild>
              <TrackedLink
                href="/register/company"
                eventName="landing_cta_clicked"
                eventProps={{ location: `seo_${slug}_header`, target: "register", locale: page.locale }}
              >
                <span className="hidden sm:inline">{page.hero.primaryCta}</span>
                <span className="sm:hidden">
                  {page.locale === "ro" ? "14 zile" : page.locale === "en" ? "14 days" : "14 дн."}
                </span>
                <ArrowRight size={15} />
              </TrackedLink>
            </Button>
          </div>
        </div>
      </header>

      <main>
        {/* Hero — Domain-accented Daylight Split + Interactive Ledger */}
        <section className="border-b border-[var(--rule)] bg-white">
          <div className="mx-auto max-w-[1520px] px-4 pb-16 pt-8 sm:px-6 lg:px-8 lg:pb-24 lg:pt-12">
            <nav aria-label="Breadcrumb" className="mb-8 flex items-center gap-1.5 text-xs font-medium text-[var(--ink-muted)] sm:text-sm">
              <Link href={homeHref} className="hover:text-[var(--brand)]">
                {page.breadcrumbHome}
              </Link>
              <ChevronRight size={14} />
              <span className="text-[var(--ink)]">{page.breadcrumbCurrent}</span>
            </nav>

            <div className="grid gap-12 lg:grid-cols-[1.04fr_0.96fr] lg:items-center lg:gap-14">
              <div>
                <p className="enter-rise inline-flex items-center gap-2 text-sm font-semibold text-[var(--brand)]">
                  <span className="h-2 w-2 rounded-full bg-[var(--brand)]" aria-hidden="true" />
                  <span>{page.hero.badge}</span>
                </p>

                <h1 className="font-display enter-rise enter-delay-1 mt-5 text-balance text-[2.25rem] font-semibold leading-[1.08] tracking-[-0.03em] text-[var(--ink)] sm:text-5xl">
                  {page.hero.title}{" "}
                  <span className="text-[var(--brand)]">{page.hero.titleHighlight}</span>
                </h1>

                <p className="enter-rise enter-delay-2 mt-6 max-w-[56ch] text-pretty text-base leading-7 text-[var(--ink-secondary)] sm:text-[1.06rem] sm:leading-8">
                  {page.hero.subtitle}
                </p>

                <div className="enter-rise enter-delay-2 mt-8 flex flex-col gap-4 sm:flex-row sm:items-center">
                  <Button size="lg" asChild className="h-12 px-7 text-[15px] font-semibold">
                    <TrackedLink
                      href="/register/company"
                      eventName="landing_cta_clicked"
                      eventProps={{ location: `seo_${slug}_hero`, target: "register", locale: page.locale }}
                    >
                      {page.hero.primaryCta}
                      <ArrowRight size={17} />
                    </TrackedLink>
                  </Button>
                  <Link
                    href="/login"
                    className="pressable inline-flex h-12 items-center justify-center rounded-md px-3 text-[15px] font-medium text-[var(--ink-secondary)] underline decoration-[var(--rule-strong)] underline-offset-4 hover:text-[var(--brand)] hover:decoration-[var(--brand)]"
                  >
                    {page.hero.secondaryCta}
                  </Link>
                </div>
              </div>

              <div className="enter-scale enter-delay-2">
                <InteractiveLedger
                  title={page.preview.title}
                  dateLabel={page.preview.badge}
                  rows={ledgerRows}
                  stats={page.preview.stats}
                  locale={page.locale}
                  surfaceId={`seo_${slug}`}
                  summaryLabel={page.preview.summaryLabel}
                  summaryValue={page.preview.summaryValue}
                />
              </div>
            </div>
          </div>
        </section>

        {/* Compare */}
        <section className="border-b border-[var(--rule)] bg-[var(--surface-band)]">
          <div className="mx-auto max-w-[1520px] px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
            <div className="max-w-[62ch]">
              <h2 className="font-display text-balance text-3xl font-semibold tracking-[-0.025em] text-[var(--ink)] sm:text-4xl">
                {page.compare.title}
              </h2>
              <p className="mt-4 text-base leading-7 text-[var(--ink-secondary)]">{page.compare.subtitle}</p>
            </div>

            <div className="mt-10">
              <BeforeAfterSpread
                beforeTitle={page.compare.leftTitle}
                beforeItems={page.compare.leftItems}
                afterTitle={page.compare.rightTitle}
                afterItems={page.compare.rightItems}
              />
            </div>
          </div>
        </section>

        {/* Workflows — Crisp open-rule 2-column layout */}
        <section className="border-b border-[var(--rule)] bg-white">
          <div className="mx-auto max-w-[1520px] px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
            <h2 className="font-display max-w-[60ch] text-balance text-3xl font-semibold tracking-[-0.025em] text-[var(--ink)] sm:text-4xl">
              {page.workflows.title}
            </h2>

            <div className="mt-10 grid divide-y divide-[var(--rule)] border-y border-[var(--rule)] sm:grid-cols-2 sm:divide-y-0">
              {page.workflows.items.map((item) => (
                <article
                  key={item.title}
                  className="py-6 sm:border-b sm:border-[var(--rule)] sm:odd:pr-8 sm:even:border-l sm:even:pl-8 sm:[&:nth-last-child(-n+2)]:border-b-0"
                >
                  <h3 className="font-display text-lg font-semibold tracking-tight text-[var(--ink)]">
                    {item.title}
                  </h3>
                  <p className="mt-2 max-w-[48ch] text-sm leading-6 text-[var(--ink-secondary)] sm:text-[15px]">
                    {item.description}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Plans */}
        <section className="border-b border-[var(--rule)] bg-[var(--surface-band)]">
          <div className="mx-auto max-w-[1520px] px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
            <div className="mb-8 max-w-2xl">
              <h2 className="font-display text-3xl font-semibold tracking-tight text-[var(--ink)]">
                {plansCopy.sectionTitle}
              </h2>
              <p className="mt-2 text-sm leading-6 text-[var(--ink-secondary)] sm:text-base">
                {plansCopy.sectionSubtitle}
              </p>
            </div>
            <LandingPlans locale={page.locale} />
          </div>
        </section>

        {/* FAQ */}
        <section className="border-b border-[var(--rule)] bg-white">
          <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
            <h2 className="font-display mb-8 text-center text-3xl font-semibold tracking-[-0.025em] text-[var(--ink)] sm:text-4xl">
              {page.faq.title}
            </h2>
            <LandingFaq items={page.faq.items} />
          </div>
        </section>

        {/* Related */}
        <section className="bg-[var(--surface-band)]">
          <div className="mx-auto max-w-[1520px] px-4 py-14 sm:px-6 lg:px-8">
            <h2 className="font-display text-xl font-semibold tracking-tight text-[var(--ink)]">
              {page.relatedTitle}
            </h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-3">
              {page.relatedSlugs.map((relSlug) => {
                const rel = SEO_PAGES[relSlug]
                return (
                  <Link
                    key={relSlug}
                    href={rel.path}
                    className="group paper-stack hover-lift rounded-2xl border border-[var(--rule)] bg-white p-5 hover:border-[var(--brand)]"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-display font-semibold text-[var(--ink)] group-hover:text-[var(--brand)]">
                        {rel.navLabel}
                      </p>
                      <ArrowRight
                        size={16}
                        className="shrink-0 text-[var(--brand)] transition-transform duration-150 group-hover:translate-x-1"
                      />
                    </div>
                    <p className="mt-1.5 line-clamp-2 text-sm text-[var(--ink-secondary)]">
                      {rel.meta.description}
                    </p>
                  </Link>
                )
              })}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[var(--rule)] bg-white">
        <div className="mx-auto flex max-w-[1520px] flex-col gap-4 px-4 py-8 text-sm text-[var(--ink-secondary)] sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p>{page.footerNote}</p>
              <TrackedAnchor
                href={mailHref}
                eventName="contact_email_clicked"
                eventProps={{ location: `seo_${slug}_footer`, locale: page.locale }}
                className="mt-1 inline-flex items-center gap-1.5 font-semibold text-[var(--brand)] hover:text-[var(--brand-hover)]"
              >
                <JiggiMail className="h-3.5 w-3.5" />
                {CONTACT_EMAIL}
              </TrackedAnchor>
            </div>
            <div className="flex shrink-0 flex-wrap items-center gap-x-5 gap-y-2">
              <Link href={homeHref} className="whitespace-nowrap hover:text-[var(--ink)]">
                {page.breadcrumbHome}
              </Link>
              <Link href="/privacy" className="whitespace-nowrap hover:text-[var(--ink)]">
                {legal.privacyLinkLabel}
              </Link>
              <Link href="/terms" className="whitespace-nowrap hover:text-[var(--ink)]">
                {legal.termsLinkLabel}
              </Link>
            </div>
          </div>
          <p className="border-t border-[var(--rule)] pt-3 text-xs leading-5 text-[var(--ink-muted)]">
            {legal.betaNotice}
          </p>
        </div>
      </footer>
    </div>
  )
}
