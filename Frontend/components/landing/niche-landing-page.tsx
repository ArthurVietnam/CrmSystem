import Link from "next/link"
import { ArrowRight } from "@tidiui/icons/react/arrow-right"
import { CheckCircle } from "@tidiui/icons/react/check-circle"
import { ChevronRight } from "@tidiui/icons/react/chevron-right"
import { XCircle } from "@tidiui/icons/react/x-circle"
import { Button } from "@/components/ui/button"
import { BrandMark } from "@/components/brand-mark"
import { JiggiMail } from "@/components/icons/jiggicons"
import { LandingFaq } from "./landing-faq"
import { TrackedAnchor, TrackedLink } from "./tracked-links"
import { PlanComparisonGrid } from "@/components/plans/plan-comparison-grid"
import { LocaleSync, LanguageSwitcher } from "@/components/language-switcher"
import { CONTACT_EMAIL, LOCALE_META } from "@/lib/i18n/config"
import { LEGAL_COPY } from "@/lib/i18n/legal-copy"
import { PLANS_COPY } from "@/lib/i18n/plans-copy"
import { SEO_PAGES, buildSeoPageJsonLd, type SeoPageSlug } from "@/lib/seo-pages"

export function NicheLandingPage({ slug }: { slug: SeoPageSlug }) {
  const page = SEO_PAGES[slug]
  const legal = LEGAL_COPY[page.locale]
  const plansCopy = PLANS_COPY[page.locale]
  const homeHref = LOCALE_META[page.locale].landingPath
  const jsonLd = buildSeoPageJsonLd(slug)
  const mailHref = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(page.meta.title)}`

  return (
    <div className="min-h-screen overflow-x-clip bg-background text-foreground">
      <LocaleSync locale={page.locale} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
          <Link href={homeHref} className="group flex shrink-0 items-center gap-2.5" aria-label="DniestrCRM">
            <BrandMark size="md" />
            <span className="text-base font-semibold tracking-tight sm:text-lg">DniestrCRM</span>
          </Link>

          <div className="flex items-center gap-2.5 sm:gap-3">
            <LanguageSwitcher mode="route" activeLocale={page.locale} compact />
            <Button variant="ghost" size="sm" asChild className="hidden sm:inline-flex">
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
                <ArrowRight size={16} />
              </TrackedLink>
            </Button>
          </div>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section className="border-b border-border/60">
          <div className="mx-auto max-w-7xl px-4 pb-16 pt-8 sm:px-6 lg:px-8 lg:pb-24 lg:pt-12">
            <nav aria-label="Breadcrumb" className="mb-8 flex items-center gap-1.5 text-xs text-muted-foreground sm:text-sm">
              <Link href={homeHref} className="transition-colors hover:text-foreground">
                {page.breadcrumbHome}
              </Link>
              <ChevronRight size={14} />
              <span className="text-foreground">{page.breadcrumbCurrent}</span>
            </nav>

            <div className="grid gap-12 lg:grid-cols-[1.08fr_0.92fr] lg:items-center">
              <div>
                <div className="enter-rise inline-flex items-center gap-2 rounded-full border border-border/80 bg-card px-3.5 py-1.5 text-xs font-medium text-emerald-300 sm:text-sm">
                  <span className="h-2 w-2 rounded-full bg-emerald-400" aria-hidden="true" />
                  <span>{page.hero.badge}</span>
                </div>

                <h1 className="enter-rise enter-delay-1 mt-6 text-balance text-4xl font-semibold tracking-[-0.035em] sm:text-5xl lg:leading-[1.08]">
                  {page.hero.title}{" "}
                  <span className="text-emerald-400">{page.hero.titleHighlight}</span>
                </h1>

                <p className="enter-rise enter-delay-2 mt-6 max-w-[60ch] text-pretty text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
                  {page.hero.subtitle}
                </p>

                <div className="enter-rise enter-delay-2 mt-8 flex flex-col gap-3 sm:flex-row">
                  <Button size="lg" asChild className="h-12 px-7 text-base font-medium">
                    <TrackedLink
                      href="/register/company"
                      eventName="landing_cta_clicked"
                      eventProps={{ location: `seo_${slug}_hero`, target: "register", locale: page.locale }}
                    >
                      {page.hero.primaryCta}
                      <ArrowRight size={18} />
                    </TrackedLink>
                  </Button>
                  <Button size="lg" variant="outline" asChild className="h-12 bg-card/60 px-7 text-base">
                    <Link href="/login">{page.hero.secondaryCta}</Link>
                  </Button>
                </div>
              </div>

              {/* Domain-specific Preview Card */}
              <div className="enter-scale enter-delay-2 surface-elevated overflow-hidden rounded-2xl border border-border/80 bg-card">
                <div className="flex items-center justify-between border-b border-border/70 bg-muted/35 px-4 py-3">
                  <p className="text-xs font-medium text-foreground">{page.preview.title}</p>
                  <span className="rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-300">
                    {page.preview.badge}
                  </span>
                </div>

                <div className="space-y-4 p-4 sm:p-5">
                  <div className="grid grid-cols-3 gap-3">
                    {page.preview.stats.map((stat) => (
                      <div key={stat.label} className="rounded-xl border border-border/60 bg-background/55 p-3">
                        <p className="text-[11px] text-muted-foreground">{stat.label}</p>
                        <p className="mt-1 text-xl font-semibold tabular-nums tracking-tight">{stat.value}</p>
                      </div>
                    ))}
                  </div>

                  <div className="rounded-xl border border-border/60 bg-background/55 p-3.5">
                    <p className="mb-3 text-xs font-medium text-foreground">{page.preview.rowsTitle}</p>
                    <ul className="divide-y divide-border/50">
                      {page.preview.rows.map((row) => (
                        <li
                          key={row.primary + row.secondary}
                          className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0 text-xs"
                        >
                          <div className="min-w-0">
                            <p className="truncate font-medium">{row.primary}</p>
                            <p className="truncate text-[11px] text-muted-foreground">
                              {row.secondary} · {row.meta}
                            </p>
                          </div>
                          <span
                            className={
                              row.tone === "emerald"
                                ? "shrink-0 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-medium text-emerald-300"
                                : row.tone === "indigo"
                                  ? "shrink-0 rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[10px] font-medium text-amber-200"
                                  : "shrink-0 rounded-full bg-muted px-2.5 py-0.5 text-[10px] font-medium text-muted-foreground"
                            }
                          >
                            {row.status}
                          </span>
                        </li>
                      ))}
                    </ul>

                    {page.preview.summaryLabel && page.preview.summaryValue && (
                      <div className="mt-3 flex items-center justify-between border-t border-border/60 pt-3 text-sm">
                        <span className="text-muted-foreground">{page.preview.summaryLabel}</span>
                        <span className="font-semibold tabular-nums text-emerald-400">{page.preview.summaryValue}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Compare */}
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="max-w-[65ch]">
            <h2 className="text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
              {page.compare.title}
            </h2>
            <p className="mt-4 text-base leading-7 text-muted-foreground">{page.compare.subtitle}</p>
          </div>

          <div className="mt-10 grid overflow-hidden rounded-2xl border border-border/80 bg-card md:grid-cols-2 md:divide-x md:divide-border/70">
            <div className="border-b border-border/70 p-6 sm:p-8 md:border-b-0">
              <h3 className="text-base font-semibold text-rose-300 sm:text-lg">{page.compare.leftTitle}</h3>
              <ul className="mt-5 divide-y divide-border/50">
                {page.compare.leftItems.map((item) => (
                  <li key={item} className="flex gap-3 py-3.5 first:pt-0 last:pb-0 text-sm leading-6 text-muted-foreground sm:text-base">
                    <XCircle size={18} className="mt-1 shrink-0 text-rose-400/85" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-emerald-500/[0.03] p-6 sm:p-8">
              <h3 className="text-base font-semibold text-emerald-300 sm:text-lg">{page.compare.rightTitle}</h3>
              <ul className="mt-5 divide-y divide-emerald-500/15">
                {page.compare.rightItems.map((item) => (
                  <li key={item} className="flex gap-3 py-3.5 first:pt-0 last:pb-0 text-sm leading-6 text-foreground/95 sm:text-base">
                    <CheckCircle size={18} finish="duotone" className="mt-1 shrink-0 text-emerald-400" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* Workflows */}
        <section className="border-y border-border/60 bg-card/30">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
            <h2 className="max-w-[65ch] text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
              {page.workflows.title}
            </h2>

            <div className="mt-10 grid divide-y divide-border/70 border-y border-border/70 sm:grid-cols-2 sm:divide-y-0">
              {page.workflows.items.map((item) => (
                <article
                  key={item.title}
                  className="py-6 sm:border-b sm:border-border/70 sm:odd:pr-8 sm:even:border-l sm:even:pl-8 sm:[&:nth-last-child(-n+2)]:border-b-0"
                >
                  <h3 className="text-lg font-semibold tracking-tight">{item.title}</h3>
                  <p className="mt-2 max-w-[48ch] text-sm leading-6 text-muted-foreground">{item.description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Plans */}
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="mb-8 max-w-2xl">
            <h2 className="text-3xl font-semibold tracking-tight">{plansCopy.sectionTitle}</h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground sm:text-base">{plansCopy.sectionSubtitle}</p>
          </div>
          <PlanComparisonGrid localeOverride={page.locale} compact />
        </section>

        {/* FAQ */}
        <section className="border-y border-border/60 bg-card/30">
          <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
            <h2 className="mb-8 text-center text-3xl font-semibold tracking-tight sm:text-4xl">
              {page.faq.title}
            </h2>
            <LandingFaq items={page.faq.items} />
          </div>
        </section>

        {/* Related */}
        <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <h2 className="text-xl font-semibold tracking-tight">{page.relatedTitle}</h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-3">
            {page.relatedSlugs.map((relSlug) => {
              const rel = SEO_PAGES[relSlug]
              return (
                <Link
                  key={relSlug}
                  href={rel.path}
                  className="group surface-card hover-lift rounded-2xl border border-border/75 bg-card p-5 hover:border-emerald-500/40"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-semibold group-hover:text-emerald-300">{rel.navLabel}</p>
                    <ArrowRight size={16} className="shrink-0 text-emerald-400 transition-transform duration-150 group-hover:translate-x-0.5" />
                  </div>
                  <p className="mt-1.5 line-clamp-2 text-sm text-muted-foreground">{rel.meta.description}</p>
                </Link>
              )
            })}
          </div>
        </section>
      </main>

      <footer className="border-t border-border/70 bg-card/40">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-8 text-sm text-muted-foreground sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p>{page.footerNote}</p>
              <TrackedAnchor
                href={mailHref}
                eventName="contact_email_clicked"
                eventProps={{ location: `seo_${slug}_footer`, locale: page.locale }}
                className="mt-1 inline-flex items-center gap-1.5 text-emerald-400 hover:text-emerald-300"
              >
                <JiggiMail className="h-3.5 w-3.5" />
                {CONTACT_EMAIL}
              </TrackedAnchor>
            </div>
            <div className="flex flex-wrap gap-5">
              <Link href={homeHref} className="transition-colors hover:text-foreground">
                {page.breadcrumbHome}
              </Link>
              <Link href="/privacy" className="transition-colors hover:text-foreground">
                {legal.privacyLinkLabel}
              </Link>
              <Link href="/terms" className="transition-colors hover:text-foreground">
                {legal.termsLinkLabel}
              </Link>
            </div>
          </div>
          <p className="border-t border-border/50 pt-3 text-xs leading-5 text-muted-foreground/85">
            {legal.betaNotice}
          </p>
        </div>
      </footer>
    </div>
  )
}
