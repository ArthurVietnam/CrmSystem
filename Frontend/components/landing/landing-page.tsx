import Link from "next/link"
import { ArrowRight } from "@tidiui/icons/react/arrow-right"
import { Check } from "@tidiui/icons/react/check"
import { CheckCircle } from "@tidiui/icons/react/check-circle"
import { Clipboard } from "@tidiui/icons/react/clipboard"
import { FileText } from "@tidiui/icons/react/file-text"
import { Scissors } from "@tidiui/icons/react/scissors"
import { Users } from "@tidiui/icons/react/users"
import { XCircle } from "@tidiui/icons/react/x-circle"
import {
  Briefcase,
  Car,
  GraduationCap,
  Hammer,
  Stethoscope,
  UserCog,
  Wrench,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { BrandMark } from "@/components/brand-mark"
import {
  JiggiCalendar,
  JiggiDownload,
  JiggiMail,
  JiggiMap,
} from "@/components/icons/jiggicons"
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

const featureIcons = [
  () => <Users size={22} finish="duotone" shape="roundy" />,
  () => <JiggiCalendar className="h-[22px] w-[22px] jiggi-nudge" />,
  () => <Clipboard size={22} finish="duotone" shape="roundy" />,
  () => <Briefcase className="h-5 w-5" aria-hidden="true" />,
  () => <UserCog className="h-5 w-5" aria-hidden="true" />,
  () => <JiggiDownload className="h-[22px] w-[22px] jiggi-nudge" />,
]

const nicheIcons = [
  () => <Scissors size={20} finish="duotone" shape="roundy" />,
  () => <Car className="h-5 w-5" aria-hidden="true" />,
  () => <Wrench className="h-5 w-5" aria-hidden="true" />,
  () => <Stethoscope className="h-5 w-5" aria-hidden="true" />,
  () => <GraduationCap className="h-5 w-5" aria-hidden="true" />,
  () => <Hammer className="h-5 w-5" aria-hidden="true" />,
]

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
        <section className="border-b border-border/60">
          <div className="mx-auto grid max-w-7xl gap-12 px-4 pb-16 pt-12 sm:px-6 lg:grid-cols-[1.06fr_0.94fr] lg:items-center lg:gap-16 lg:px-8 lg:pb-24 lg:pt-20">
            <div>
              <div className="enter-rise inline-flex items-center gap-2 rounded-full border border-border/80 bg-card px-3.5 py-1.5 text-xs font-medium text-emerald-300 sm:text-sm">
                <span className="h-2 w-2 rounded-full bg-emerald-400" aria-hidden="true" />
                <span>{copy.hero.badge}</span>
              </div>

              <h1 className="enter-rise enter-delay-1 mt-6 text-balance text-4xl font-semibold tracking-[-0.035em] text-foreground sm:text-5xl lg:text-[3.5rem] lg:leading-[1.06]">
                {copy.hero.title}{" "}
                <span className="text-emerald-400">{copy.hero.titleHighlight}</span>
              </h1>

              <p className="enter-rise enter-delay-2 mt-6 max-w-[60ch] text-pretty text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
                {copy.hero.subtitle}
              </p>

              <LandingHeroActions copy={copy} />

              <ul className="enter-rise enter-delay-3 mt-8 flex flex-wrap gap-x-6 gap-y-2.5 text-sm text-muted-foreground">
                {copy.hero.trustItems.map((item) => (
                  <li key={item} className="flex items-center gap-2">
                    <CheckCircle size={16} finish="duotone" className="shrink-0 text-emerald-400" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Workspace Preview */}
            <div className="enter-scale enter-delay-2 relative">
              <div className="surface-elevated overflow-hidden rounded-2xl border border-border/80 bg-card">
                <div className="flex items-center justify-between border-b border-border/70 bg-muted/35 px-4 py-3">
                  <div className="flex items-center gap-1.5" aria-hidden="true">
                    <span className="h-2.5 w-2.5 rounded-full bg-zinc-700" />
                    <span className="h-2.5 w-2.5 rounded-full bg-zinc-700" />
                    <span className="h-2.5 w-2.5 rounded-full bg-zinc-700" />
                  </div>
                  <p className="truncate text-xs font-medium text-muted-foreground">{copy.preview.windowTitle}</p>
                  <span className="h-2.5 w-2.5" aria-hidden="true" />
                </div>

                <div className="grid sm:grid-cols-[132px_1fr]">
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
                        <div key={stat.label} className="rounded-xl border border-border/60 bg-background/55 p-3">
                          <p className="text-[11px] text-muted-foreground">{stat.label}</p>
                          <p className="mt-1 text-xl font-semibold tabular-nums tracking-tight">{stat.value}</p>
                          <p className="mt-0.5 text-[11px] text-emerald-400">{stat.delta}</p>
                        </div>
                      ))}
                    </div>

                    <div className="rounded-xl border border-border/60 bg-background/55 p-3.5">
                      <div className="mb-3 flex items-center justify-between gap-2">
                        <p className="text-xs font-medium text-foreground">{copy.preview.upcomingTitle}</p>
                        <span className="hidden items-center gap-1 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-medium text-emerald-300 sm:inline-flex">
                          <FileText size={12} />
                          {copy.preview.exportBadge}
                        </span>
                      </div>
                      <ul className="divide-y divide-border/50">
                        {copy.preview.appointments.map((row, idx) => (
                          <li
                            key={row.client}
                            className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0 text-xs"
                          >
                            <div className="min-w-0">
                              <p className="truncate font-medium">
                                <span className="mr-2 font-medium tabular-nums text-emerald-400">{row.time}</span>
                                {row.client}
                              </p>
                              <p className="truncate text-[11px] text-muted-foreground">{row.service}</p>
                            </div>
                            <span
                              className={
                                idx === 2
                                  ? "shrink-0 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-medium text-emerald-300"
                                  : idx === 1
                                    ? "shrink-0 rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[10px] font-medium text-amber-200"
                                    : "shrink-0 rounded-full bg-muted px-2.5 py-0.5 text-[10px] font-medium text-muted-foreground"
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

        {/* Before / After — Clean hairline editorial comparison */}
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <div className="max-w-[65ch]">
            <h2 className="text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
              {copy.painCompare.title}
            </h2>
            <p className="mt-4 text-pretty text-base leading-7 text-muted-foreground">
              {copy.painCompare.subtitle}
            </p>
          </div>

          <div className="mt-10 grid overflow-hidden rounded-2xl border border-border/80 bg-card md:grid-cols-2 md:divide-x md:divide-border/70">
            <div className="border-b border-border/70 p-6 sm:p-8 md:border-b-0">
              <h3 className="text-base font-semibold text-rose-300 sm:text-lg">{copy.painCompare.beforeTitle}</h3>
              <ul className="mt-5 divide-y divide-border/50">
                {copy.painCompare.beforeItems.map((item) => (
                  <li key={item} className="flex gap-3 py-3.5 first:pt-0 last:pb-0 text-sm leading-6 text-muted-foreground sm:text-base">
                    <XCircle size={18} className="mt-1 shrink-0 text-rose-400/85" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-emerald-500/[0.03] p-6 sm:p-8">
              <h3 className="text-base font-semibold text-emerald-300 sm:text-lg">{copy.painCompare.afterTitle}</h3>
              <ul className="mt-5 divide-y divide-emerald-500/15">
                {copy.painCompare.afterItems.map((item) => (
                  <li key={item} className="flex gap-3 py-3.5 first:pt-0 last:pb-0 text-sm leading-6 text-foreground/95 sm:text-base">
                    <CheckCircle size={18} finish="duotone" className="mt-1 shrink-0 text-emerald-400" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* Features — Asymmetric bento rhythm */}
        <section id="features" className="scroll-mt-20 border-y border-border/60 bg-card/30">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
            <div className="max-w-[65ch]">
              <h2 className="text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
                {copy.features.title}
              </h2>
            </div>

            <div className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-12">
              {copy.features.items.map((item, idx) => {
                const renderIcon = featureIcons[idx] ?? featureIcons[2]
                const spanClass =
                  idx === 0 || idx === 5
                    ? "lg:col-span-5"
                    : idx === 1 || idx === 4
                      ? "lg:col-span-4"
                      : "lg:col-span-3"
                return (
                  <article
                    key={item.title}
                    className={`group surface-card hover-lift rounded-2xl border border-border/75 bg-card p-6 hover:border-emerald-500/40 ${spanClass}`}
                  >
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-500/20 bg-emerald-500/10 text-emerald-400">
                      {renderIcon()}
                    </span>
                    <h3 className="mt-5 text-lg font-semibold tracking-tight">{item.title}</h3>
                    <p className="mt-2 max-w-[46ch] text-sm leading-6 text-muted-foreground">{item.description}</p>
                  </article>
                )
              })}
            </div>
          </div>
        </section>

        {/* Who it's for (Niches) */}
        <section id="who-for" className="scroll-mt-20 mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <div className="max-w-[65ch]">
            <h2 className="text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
              {copy.niches.title}
            </h2>
            <p className="mt-4 text-pretty text-base leading-7 text-muted-foreground">
              {copy.niches.subtitle}
            </p>
          </div>

          <div className="mt-10 grid divide-y divide-border/70 border-y border-border/70 md:grid-cols-2 md:divide-y-0">
            {copy.niches.items.map((niche, idx) => {
              const renderIcon = nicheIcons[idx] ?? nicheIcons[2]
              const nicheHref =
                locale === "ru" && idx === 0
                  ? "/dlya-salona-krasoty"
                  : locale === "ru" && idx === 1
                    ? "/dlya-avtoservisa"
                    : null
              const inner = (
                <>
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border/80 bg-card text-emerald-400">
                    {renderIcon()}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-3">
                      <h3 className={nicheHref ? "font-semibold tracking-tight transition-colors group-hover:text-emerald-300" : "font-semibold tracking-tight"}>
                        {niche.title}
                      </h3>
                      {nicheHref && (
                        <ArrowRight
                          size={16}
                          className="shrink-0 text-emerald-400 transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:translate-x-0.5"
                        />
                      )}
                    </div>
                    <p className="mt-1 text-sm leading-6 text-muted-foreground">{niche.examples}</p>
                  </div>
                </>
              )
              const borderClass = "md:border-b md:border-border/70 md:odd:pr-8 md:even:pl-8 md:even:border-l md:[&:nth-last-child(-n+2)]:border-b-0"
              if (nicheHref) {
                return (
                  <Link
                    key={niche.title}
                    href={nicheHref}
                    className={`group flex gap-4 py-6 transition-colors hover:bg-card/40 ${borderClass}`}
                  >
                    {inner}
                  </Link>
                )
              }
              return (
                <div key={niche.title} className={`flex gap-4 py-6 ${borderClass}`}>
                  {inner}
                </div>
              )
            })}
          </div>
        </section>

        {/* How it works */}
        <section id="how-it-works" className="scroll-mt-20 border-y border-border/60 bg-card/30">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
            <div className="max-w-[65ch]">
              <h2 className="text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
                {copy.howItWorks.title}
              </h2>
            </div>

            <ol className="mt-10 grid gap-8 md:grid-cols-3">
              {copy.howItWorks.steps.map((s) => (
                <li key={s.step} className="border-t border-border/80 pt-5">
                  <span className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-emerald-500/35 bg-emerald-500/10 text-xs font-semibold tabular-nums text-emerald-300">
                    {s.step}
                  </span>
                  <h3 className="mt-4 text-xl font-semibold tracking-tight">{s.title}</h3>
                  <p className="mt-2 max-w-[42ch] text-sm leading-6 text-muted-foreground">{s.description}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Pridnestrovie Region */}
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="surface-card rounded-3xl border border-border/80 bg-card p-7 sm:p-10 lg:p-12">
            <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
              <div>
                <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl border border-emerald-500/25 bg-emerald-500/10 text-emerald-400">
                  <JiggiMap className="h-5 w-5" />
                </div>
                <h2 className="text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
                  {copy.region.title}
                </h2>
                <p className="mt-4 max-w-[60ch] text-pretty text-base leading-7 text-muted-foreground">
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

        {/* 14-day Free Trial & Plans */}
        <section id="trial" className="scroll-mt-20 border-y border-border/60 bg-card/30">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
            <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:items-start">
              <div>
                <h2 className="text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
                  {copy.trial.title}
                </h2>
                <p className="mt-4 max-w-[52ch] text-pretty text-base leading-7 text-muted-foreground">
                  {copy.trial.subtitle}
                </p>

                <div className="mt-8 rounded-2xl border border-border/80 bg-card p-5">
                  <p className="text-sm font-semibold">{copy.trial.afterTitle}</p>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">{copy.trial.afterText}</p>
                  <TrackedAnchor
                    href={mailHref}
                    eventName="contact_email_clicked"
                    eventProps={{ location: "trial_info", locale }}
                    className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-emerald-400 transition-colors hover:text-emerald-300"
                  >
                    <JiggiMail className="h-4 w-4" />
                    {copy.trial.emailCta}
                  </TrackedAnchor>
                </div>
              </div>

              <div className="surface-elevated rounded-3xl border border-emerald-500/35 bg-card p-7 sm:p-9">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <span className="inline-flex rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300">
                      {copy.trial.cardBadge}
                    </span>
                    <h3 className="mt-3 text-2xl font-semibold tracking-tight">{copy.trial.cardTitle}</h3>
                  </div>
                  <div className="text-left sm:text-right">
                    <p className="text-4xl font-semibold tabular-nums tracking-tight">{copy.trial.priceValue}</p>
                    <p className="text-sm text-muted-foreground">{copy.trial.priceSub}</p>
                  </div>
                </div>

                <ul className="mt-8 grid gap-3.5 sm:grid-cols-2">
                  {copy.trial.included.map((item) => (
                    <li key={item} className="flex gap-3 text-sm leading-6">
                      <Check size={16} className="mt-1 shrink-0 text-emerald-400" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                  <Button size="lg" asChild className="h-12 flex-1">
                    <TrackedLink
                      href="/register/company"
                      eventName="landing_cta_clicked"
                      eventProps={{ location: "trial_card", target: "register", locale }}
                    >
                      {copy.trial.cta}
                      <ArrowRight size={18} />
                    </TrackedLink>
                  </Button>
                  <Button size="lg" variant="outline" asChild className="h-12">
                    <TrackedAnchor
                      href={mailHref}
                      eventName="contact_email_clicked"
                      eventProps={{ location: "trial_card", locale }}
                    >
                      <JiggiMail className="h-4 w-4" />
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
          <h2 className="mb-8 text-balance text-center text-3xl font-semibold tracking-tight sm:text-4xl">
            {copy.faq.title}
          </h2>
          <LandingFaq items={copy.faq.items} />
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-border/70 bg-card/40">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
          <div>
            <div className="group flex items-center gap-2.5">
              <BrandMark size="md" />
              <span className="text-base font-semibold tracking-tight">{copy.brandName}</span>
            </div>
            <p className="mt-3 max-w-[30ch] text-sm leading-6 text-muted-foreground">{copy.footer.tagline}</p>
          </div>

          <div>
            <p className="text-sm font-semibold">{copy.footer.productTitle}</p>
            <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
              <li><a href="#features" className="transition-colors hover:text-foreground">{copy.nav.features}</a></li>
              <li><a href="#who-for" className="transition-colors hover:text-foreground">{copy.nav.whoFor}</a></li>
              <li><a href="#trial" className="transition-colors hover:text-foreground">{copy.nav.trial}</a></li>
              <li><a href="#faq" className="transition-colors hover:text-foreground">{copy.nav.faq}</a></li>
              <li><Link href="/login" className="transition-colors hover:text-foreground">{copy.nav.login}</Link></li>
              <li><Link href="/register/company" className="transition-colors hover:text-foreground">{copy.nav.register}</Link></li>
            </ul>
          </div>

          <div>
            <p className="text-sm font-semibold">{copy.footer.contactTitle}</p>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">{copy.footer.contactNote}</p>
            <TrackedAnchor
              href={mailHref}
              eventName="contact_email_clicked"
              eventProps={{ location: "footer", locale }}
              className="mt-2 inline-flex items-center gap-2 text-sm font-medium text-emerald-400 transition-colors hover:text-emerald-300"
            >
              <JiggiMail className="h-4 w-4" />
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
                        : "transition-colors hover:text-foreground"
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
                <Link href="/privacy" className="transition-colors hover:text-foreground">
                  {legal.privacyLinkLabel}
                </Link>
                <Link href="/terms" className="transition-colors hover:text-foreground">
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
