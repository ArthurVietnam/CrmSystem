import Link from "next/link"
import {
  ArrowRight,
  Briefcase,
  Building2,
  CalendarCheck2,
  Car,
  Check,
  CheckCircle2,
  ClipboardList,
  FileSpreadsheet,
  GraduationCap,
  Hammer,
  Mail,
  MapPin,
  Scissors,
  Sparkles,
  Stethoscope,
  UserCog,
  Users2,
  Wrench,
  XCircle,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { LandingHeader } from "./landing-header"
import { LandingHeroActions } from "./landing-hero-actions"
import { LandingFaq } from "./landing-faq"
import { TrackedAnchor, TrackedLink } from "./tracked-links"
import { PlanComparisonGrid } from "@/components/plans/plan-comparison-grid"
import { LocaleSync } from "@/components/language-switcher"
import { CONTACT_EMAIL, LOCALES, LOCALE_META, type Locale } from "@/lib/i18n/config"
import { LANDING_COPY } from "@/lib/i18n/landing-copy"
import { LEGAL_COPY } from "@/lib/i18n/legal-copy"
import { PLANS_COPY } from "@/lib/i18n/plans-copy"
import { buildLandingJsonLd } from "@/lib/seo"
import { SEO_PAGES } from "@/lib/seo-pages"

const featureIcons = [Users2, CalendarCheck2, ClipboardList, Briefcase, UserCog, FileSpreadsheet]
const nicheIcons = [Scissors, Car, Wrench, Stethoscope, GraduationCap, Hammer]
const footerSeoLinks = [
  SEO_PAGES["crm-pmr"],
  SEO_PAGES["dlya-salona-krasoty"],
  SEO_PAGES["dlya-avtoservisa"],
  SEO_PAGES["ro-crm-pridnestrovie"],
]

export function LandingPage({ locale }: { locale: Locale }) {
  const copy = LANDING_COPY[locale]
  const legal = LEGAL_COPY[locale]
  const plansCopy = PLANS_COPY[locale]
  const jsonLd = buildLandingJsonLd(locale)
  const mailHref = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(copy.trial.emailSubject)}`

  return (
    <div className="min-h-screen overflow-x-clip bg-background text-foreground">
      <LocaleSync locale={locale} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <LandingHeader locale={locale} copy={copy} />

      <main>
        {/* Hero */}
        <section className="relative overflow-hidden border-b border-border/60">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 -top-40 -z-10 h-[560px] bg-[radial-gradient(ellipse_60%_50%_at_50%_0%,rgba(16,185,129,0.18),rgba(99,102,241,0.12)_45%,transparent_80%)]"
          />

          <div className="mx-auto grid max-w-7xl gap-12 px-4 pb-16 pt-12 sm:px-6 lg:grid-cols-[1.08fr_0.92fr] lg:items-center lg:gap-14 lg:px-8 lg:pb-24 lg:pt-20">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-1.5 text-xs font-medium text-emerald-300 sm:text-sm">
                <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{copy.hero.badge}</span>
              </div>

              <h1 className="mt-6 text-balance text-4xl font-semibold tracking-[-0.03em] sm:text-5xl lg:text-6xl lg:leading-[1.06]">
                {copy.hero.title}{" "}
                <span className="bg-gradient-to-r from-emerald-400 via-teal-300 to-indigo-400 bg-clip-text text-transparent">
                  {copy.hero.titleHighlight}
                </span>
              </h1>

              <p className="mt-6 max-w-xl text-pretty text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
                {copy.hero.subtitle}
              </p>

              <LandingHeroActions copy={copy} />

              <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2.5 text-sm text-muted-foreground">
                {copy.hero.trustItems.map((item) => (
                  <li key={item} className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Interactive-looking Workspace Preview */}
            <div className="relative">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-4 -z-10 rounded-3xl bg-gradient-to-tr from-emerald-500/15 via-transparent to-indigo-500/15 blur-2xl"
              />
              <div className="overflow-hidden rounded-2xl border border-border/80 bg-card/90 shadow-2xl shadow-black/40 backdrop-blur">
                <div className="flex items-center justify-between border-b border-border/70 bg-muted/40 px-4 py-3">
                  <div className="flex items-center gap-1.5" aria-hidden="true">
                    <span className="h-2.5 w-2.5 rounded-full bg-zinc-600" />
                    <span className="h-2.5 w-2.5 rounded-full bg-zinc-600" />
                    <span className="h-2.5 w-2.5 rounded-full bg-zinc-600" />
                  </div>
                  <p className="truncate text-xs text-muted-foreground">{copy.preview.windowTitle}</p>
                  <span className="h-2.5 w-2.5" aria-hidden="true" />
                </div>

                <div className="grid sm:grid-cols-[128px_1fr]">
                  <div className="hidden border-r border-border/60 bg-background/40 p-3 sm:block">
                    <ul className="space-y-1">
                      {copy.preview.sidebarItems.map((label, idx) => (
                        <li
                          key={label}
                          className={
                            idx === 0
                              ? "rounded-lg bg-emerald-500/15 px-2.5 py-1.5 text-xs font-medium text-emerald-300"
                              : "rounded-lg px-2.5 py-1.5 text-xs text-muted-foreground"
                          }
                        >
                          {label}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="space-y-4 p-4 sm:p-5">
                    <div className="grid grid-cols-2 gap-3">
                      {copy.preview.stats.map((stat) => (
                        <div key={stat.label} className="rounded-xl border border-border/70 bg-background/60 p-3">
                          <p className="text-[11px] text-muted-foreground">{stat.label}</p>
                          <p className="mt-1 text-xl font-semibold tracking-tight">{stat.value}</p>
                          <p className="mt-0.5 text-[11px] text-emerald-400">{stat.delta}</p>
                        </div>
                      ))}
                    </div>

                    <div className="rounded-xl border border-border/70 bg-background/60 p-3.5">
                      <div className="mb-3 flex items-center justify-between gap-2">
                        <p className="text-xs font-medium text-foreground">{copy.preview.upcomingTitle}</p>
                        <span className="hidden items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] text-emerald-300 sm:inline-flex">
                          <FileSpreadsheet className="h-3 w-3" aria-hidden="true" />
                          {copy.preview.exportBadge}
                        </span>
                      </div>
                      <ul className="space-y-2">
                        {copy.preview.appointments.map((row, idx) => (
                          <li
                            key={row.client}
                            className="flex items-center justify-between gap-3 rounded-lg border border-border/50 bg-card/70 px-3 py-2 text-xs"
                          >
                            <div className="min-w-0">
                              <p className="truncate font-medium">
                                <span className="mr-2 font-mono text-emerald-400">{row.time}</span>
                                {row.client}
                              </p>
                              <p className="truncate text-[11px] text-muted-foreground">{row.service}</p>
                            </div>
                            <span
                              className={
                                idx === 2
                                  ? "shrink-0 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-medium text-emerald-300"
                                  : idx === 1
                                    ? "shrink-0 rounded-full bg-indigo-500/15 px-2 py-0.5 text-[10px] font-medium text-indigo-300"
                                    : "shrink-0 rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground"
                              }
                            >
                              {row.status}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Before / After — Plain language comparison */}
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-400">
              {copy.painCompare.eyebrow}
            </p>
            <h2 className="mt-3 text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
              {copy.painCompare.title}
            </h2>
            <p className="mt-4 text-pretty text-base leading-7 text-muted-foreground">
              {copy.painCompare.subtitle}
            </p>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2">
            <div className="rounded-2xl border border-rose-500/20 bg-card/50 p-6 sm:p-8">
              <h3 className="text-lg font-semibold text-rose-300">{copy.painCompare.beforeTitle}</h3>
              <ul className="mt-5 space-y-3.5">
                {copy.painCompare.beforeItems.map((item) => (
                  <li key={item} className="flex gap-3 text-sm leading-6 text-muted-foreground sm:text-base">
                    <XCircle className="mt-1 h-5 w-5 shrink-0 text-rose-400/80" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/[0.04] p-6 sm:p-8">
              <h3 className="text-lg font-semibold text-emerald-300">{copy.painCompare.afterTitle}</h3>
              <ul className="mt-5 space-y-3.5">
                {copy.painCompare.afterItems.map((item) => (
                  <li key={item} className="flex gap-3 text-sm leading-6 text-foreground/90 sm:text-base">
                    <CheckCircle2 className="mt-1 h-5 w-5 shrink-0 text-emerald-400" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* Features */}
        <section id="features" className="scroll-mt-20 border-y border-border/60 bg-card/30">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
            <div className="max-w-3xl">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-400">
                {copy.features.eyebrow}
              </p>
              <h2 className="mt-3 text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
                {copy.features.title}
              </h2>
            </div>

            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {copy.features.items.map((item, idx) => {
                const Icon = featureIcons[idx] ?? ClipboardList
                return (
                  <article
                    key={item.title}
                    className="rounded-2xl border border-border/70 bg-background/70 p-6 transition-colors hover:border-emerald-500/40"
                  >
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <h3 className="mt-5 text-lg font-semibold">{item.title}</h3>
                    <p className="mt-2 text-sm leading-6 text-muted-foreground">{item.description}</p>
                  </article>
                )
              })}
            </div>
          </div>
        </section>

        {/* Who it's for (Niches) */}
        <section id="who-for" className="scroll-mt-20 mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-400">
              {copy.niches.eyebrow}
            </p>
            <h2 className="mt-3 text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
              {copy.niches.title}
            </h2>
            <p className="mt-4 text-pretty text-base leading-7 text-muted-foreground">
              {copy.niches.subtitle}
            </p>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {copy.niches.items.map((niche, idx) => {
              const Icon = nicheIcons[idx] ?? Briefcase
              const nicheHref =
                locale === "ru" && idx === 0
                  ? "/dlya-salona-krasoty"
                  : locale === "ru" && idx === 1
                    ? "/dlya-avtoservisa"
                    : null
              const inner = (
                <>
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-300">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <h3 className={nicheHref ? "font-semibold group-hover:text-emerald-300" : "font-semibold"}>
                      {niche.title}
                    </h3>
                    <p className="mt-1 text-sm leading-6 text-muted-foreground">{niche.examples}</p>
                    {nicheHref && (
                      <p className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-emerald-400">
                        Подробнее
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </p>
                    )}
                  </div>
                </>
              )
              if (nicheHref) {
                return (
                  <Link
                    key={niche.title}
                    href={nicheHref}
                    className="group flex gap-4 rounded-2xl border border-border/70 bg-card/50 p-5 transition-colors hover:border-emerald-500/40"
                  >
                    {inner}
                  </Link>
                )
              }
              return (
                <div key={niche.title} className="flex gap-4 rounded-2xl border border-border/70 bg-card/50 p-5">
                  {inner}
                </div>
              )
            })}
          </div>
        </section>

        {/* How it works */}
        <section id="how-it-works" className="scroll-mt-20 border-y border-border/60 bg-card/30">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
            <div className="max-w-3xl">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-400">
                {copy.howItWorks.eyebrow}
              </p>
              <h2 className="mt-3 text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
                {copy.howItWorks.title}
              </h2>
            </div>

            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {copy.howItWorks.steps.map((s) => (
                <div key={s.step} className="rounded-2xl border border-border/70 bg-background/70 p-6">
                  <span className="font-mono text-sm font-semibold text-emerald-400">{s.step}</span>
                  <h3 className="mt-3 text-xl font-semibold">{s.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">{s.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Pridnestrovie Region */}
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="rounded-3xl border border-border/80 bg-gradient-to-br from-card via-card/90 to-emerald-950/30 p-7 sm:p-10 lg:p-12">
            <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
              <div>
                <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-emerald-400">
                  <MapPin className="h-4 w-4" aria-hidden="true" />
                  {copy.region.eyebrow}
                </p>
                <h2 className="mt-3 text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
                  {copy.region.title}
                </h2>
                <p className="mt-4 text-pretty text-base leading-7 text-muted-foreground">
                  {copy.region.subtitle}
                </p>
                <p className="mt-4 text-sm text-emerald-300/90">{copy.region.note}</p>
              </div>

              <div>
                <p className="mb-3 text-sm font-medium text-foreground">{copy.region.citiesLabel}</p>
                <ul className="flex flex-wrap gap-2">
                  {copy.region.cities.map((city) => (
                    <li
                      key={city}
                      className="rounded-full border border-border/80 bg-background/70 px-3.5 py-1.5 text-sm text-foreground/90"
                    >
                      {city}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* 14-day Free Trial */}
        <section id="trial" className="scroll-mt-20 border-y border-border/60 bg-card/30">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
            <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:items-start">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-400">
                  {copy.trial.eyebrow}
                </p>
                <h2 className="mt-3 text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
                  {copy.trial.title}
                </h2>
                <p className="mt-4 text-pretty text-base leading-7 text-muted-foreground">
                  {copy.trial.subtitle}
                </p>

                <div className="mt-8 rounded-2xl border border-border/80 bg-background/70 p-5">
                  <p className="text-sm font-semibold">{copy.trial.afterTitle}</p>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">{copy.trial.afterText}</p>
                  <TrackedAnchor
                    href={mailHref}
                    eventName="contact_email_clicked"
                    eventProps={{ location: "trial_info", locale }}
                    className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-emerald-400 transition-colors hover:text-emerald-300"
                  >
                    <Mail className="h-4 w-4" aria-hidden="true" />
                    {copy.trial.emailCta}
                  </TrackedAnchor>
                </div>
              </div>

              <div className="rounded-3xl border border-emerald-500/40 bg-card p-7 shadow-2xl shadow-emerald-950/30 sm:p-9">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <span className="inline-flex rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-medium text-emerald-300">
                      {copy.trial.cardBadge}
                    </span>
                    <h3 className="mt-3 text-2xl font-semibold">{copy.trial.cardTitle}</h3>
                  </div>
                  <div className="text-left sm:text-right">
                    <p className="text-4xl font-semibold tracking-tight">{copy.trial.priceValue}</p>
                    <p className="text-sm text-muted-foreground">{copy.trial.priceSub}</p>
                  </div>
                </div>

                <ul className="mt-8 grid gap-3.5 sm:grid-cols-2">
                  {copy.trial.included.map((item) => (
                    <li key={item} className="flex gap-3 text-sm leading-6">
                      <Check className="mt-1 h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                  <Button
                    size="lg"
                    asChild
                    className="h-12 flex-1 bg-emerald-500 text-zinc-950 hover:bg-emerald-400"
                  >
                    <TrackedLink
                      href="/register/company"
                      eventName="landing_cta_clicked"
                      eventProps={{ location: "trial_card", target: "register", locale }}
                    >
                      {copy.trial.cta}
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </TrackedLink>
                  </Button>
                  <Button size="lg" variant="outline" asChild className="h-12">
                    <TrackedAnchor
                      href={mailHref}
                      eventName="contact_email_clicked"
                      eventProps={{ location: "trial_card", locale }}
                    >
                      <Mail className="mr-2 h-4 w-4" aria-hidden="true" />
                      {CONTACT_EMAIL}
                    </TrackedAnchor>
                  </Button>
                </div>
              </div>
            </div>

            <div className="mt-14 space-y-6">
              <div className="max-w-2xl">
                <h3 className="text-2xl font-semibold tracking-tight sm:text-3xl">{plansCopy.sectionTitle}</h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground sm:text-base">{plansCopy.sectionSubtitle}</p>
              </div>
              <PlanComparisonGrid localeOverride={locale} compact />
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="scroll-mt-20 mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <div className="text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-400">
              {copy.faq.eyebrow}
            </p>
            <h2 className="mt-3 text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
              {copy.faq.title}
            </h2>
          </div>

          <div className="mt-10">
            <LandingFaq items={copy.faq.items} />
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-border/70 bg-card/40">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-indigo-500 text-white">
                <Building2 className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="text-base font-semibold">{copy.brandName}</span>
            </div>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">{copy.footer.tagline}</p>
          </div>

          <div>
            <p className="text-sm font-semibold">{copy.footer.productTitle}</p>
            <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
              <li><a href="#features" className="hover:text-foreground">{copy.nav.features}</a></li>
              <li><a href="#who-for" className="hover:text-foreground">{copy.nav.whoFor}</a></li>
              <li><a href="#trial" className="hover:text-foreground">{copy.nav.trial}</a></li>
              <li><a href="#faq" className="hover:text-foreground">{copy.nav.faq}</a></li>
              <li><Link href="/login" className="hover:text-foreground">{copy.nav.login}</Link></li>
              <li><Link href="/register/company" className="hover:text-foreground">{copy.nav.register}</Link></li>
            </ul>
          </div>

          <div>
            <p className="text-sm font-semibold">{copy.footer.contactTitle}</p>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">{copy.footer.contactNote}</p>
            <TrackedAnchor
              href={mailHref}
              eventName="contact_email_clicked"
              eventProps={{ location: "footer", locale }}
              className="mt-2 inline-flex items-center gap-2 text-sm font-medium text-emerald-400 hover:text-emerald-300"
            >
              <Mail className="h-4 w-4" aria-hidden="true" />
              {CONTACT_EMAIL}
            </TrackedAnchor>
          </div>

          <div>
            <p className="text-sm font-semibold">{copy.footer.languagesTitle}</p>
            <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
              {LOCALES.map((code) => (
                <li key={code}>
                  <Link
                    href={LOCALE_META[code].landingPath}
                    className={
                      code === locale
                        ? "font-medium text-emerald-400"
                        : "hover:text-foreground"
                    }
                  >
                    {LOCALE_META[code].shortLabel} — {LOCALE_META[code].nativeName}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="border-t border-border/60">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-4 text-xs text-muted-foreground sm:px-6 lg:px-8">
            <span className="font-medium text-foreground/80">
              {locale === "ro" ? "Soluții:" : locale === "en" ? "Solutions:" : "Решения:"}
            </span>
            {footerSeoLinks.map((seoPage) => (
              <Link
                key={seoPage.slug}
                href={seoPage.path}
                className="transition-colors hover:text-emerald-400"
              >
                {seoPage.navLabel}
              </Link>
            ))}
          </div>
        </div>

        <div className="border-t border-border/60">
          <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-6 text-sm text-muted-foreground sm:px-6 lg:px-8">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                <p>{copy.footer.rights}</p>
                <Link href="/privacy" className="hover:text-foreground">
                  {legal.privacyLinkLabel}
                </Link>
                <Link href="/terms" className="hover:text-foreground">
                  {legal.termsLinkLabel}
                </Link>
              </div>
              <p>
                {copy.footer.createdBy}:{" "}
                <a
                  className="text-foreground underline underline-offset-4 transition-colors hover:text-emerald-400"
                  href="https://www.linkedin.com/in/artur-muntyan-208ab4341"
                  target="_blank"
                  rel="noreferrer"
                >
                  Артур Мунтян
                </a>
              </p>
            </div>
            <p className="text-xs leading-5 text-muted-foreground/85">{legal.betaNotice}</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
