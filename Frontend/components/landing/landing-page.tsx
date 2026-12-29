import Link from "next/link"
import { ArrowRight } from "@tidiui/icons/react/arrow-right"
import { Check } from "@tidiui/icons/react/check"
import { CheckCircle } from "@tidiui/icons/react/check-circle"
import { Clipboard } from "@tidiui/icons/react/clipboard"
import { Scissors } from "@tidiui/icons/react/scissors"
import { Users } from "@tidiui/icons/react/users"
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
import { LandingPlans } from "./landing-plans"
import { InteractiveLedger, type LedgerRow } from "./interactive-ledger"
import { BeforeAfterSpread } from "./before-after-switch"
import { TrackedAnchor, TrackedLink } from "./tracked-links"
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

const TODAY_LABEL: Record<Locale, string> = {
  ru: "Сегодня",
  ro: "Astăzi",
  en: "Today",
}

const REPORT_LABEL: Record<Locale, string> = {
  ru: "Выручка",
  ro: "Venit",
  en: "Revenue",
}

export function LandingPage({ locale }: { locale: Locale }) {
  const copy = LANDING_COPY[locale]
  const legal = LEGAL_COPY[locale]
  const plansCopy = PLANS_COPY[locale]
  const jsonLd = buildLandingJsonLd(locale)
  const mailHref = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(copy.trial.emailSubject)}`

  const ledgerRows: LedgerRow[] = copy.preview.appointments.map((row, idx) => ({
    id: `hero-row-${idx}`,
    time: row.time,
    primary: row.client,
    secondary: row.service,
    status: idx === 2 ? "done" : idx === 1 ? "in_progress" : "scheduled",
  }))

  const ledgerStats = copy.preview.stats.slice(0, 3).map((s) => ({
    label: s.label,
    value: s.value,
  }))

  return (
    <div className="landing-world min-h-screen overflow-x-clip" data-accent="teal">
      <LocaleSync locale={locale} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />

      <LandingHeader locale={locale} copy={copy} />

      <main>
        {/* Hero — Daylight Editorial Split + Interactive Day Ledger */}
        <section className="border-b border-[var(--rule)] bg-white">
          <div className="mx-auto grid max-w-7xl gap-12 px-4 pb-16 pt-12 sm:px-6 lg:grid-cols-[1.02fr_0.98fr] lg:items-center lg:gap-14 lg:px-8 lg:pb-24 lg:pt-16">
            <div>
              <p className="enter-rise inline-flex items-center gap-2 text-sm font-semibold text-[var(--brand)]">
                <span className="h-2 w-2 rounded-full bg-[var(--brand)]" aria-hidden="true" />
                <span>{copy.hero.badge}</span>
              </p>

              <h1 className="font-display enter-rise enter-delay-1 mt-5 text-balance text-[2.35rem] font-semibold leading-[1.06] tracking-[-0.03em] text-[var(--ink)] sm:text-5xl lg:text-[3.45rem]">
                {copy.hero.title}{" "}
                <span className="text-[var(--brand)]">{copy.hero.titleHighlight}</span>
              </h1>

              <p className="enter-rise enter-delay-2 mt-6 max-w-[54ch] text-pretty text-base leading-7 text-[var(--ink-secondary)] sm:text-[1.08rem] sm:leading-8">
                {copy.hero.subtitle}
              </p>

              <LandingHeroActions copy={copy} />

              <ul className="enter-rise enter-delay-3 mt-9 flex flex-wrap gap-x-6 gap-y-2.5 border-t border-[var(--rule)] pt-6 text-sm text-[var(--ink-secondary)]">
                {copy.hero.trustItems.map((item) => (
                  <li key={item} className="flex items-center gap-2">
                    <CheckCircle size={16} finish="duotone" className="shrink-0 text-[var(--brand)]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="enter-scale enter-delay-2">
              <InteractiveLedger
                title={copy.preview.windowTitle}
                dateLabel={TODAY_LABEL[locale]}
                rows={ledgerRows}
                stats={ledgerStats}
                locale={locale}
                surfaceId="landing_hero"
                summaryLabel={REPORT_LABEL[locale]}
                summaryValue={copy.preview.stats[3]?.value}
              />
            </div>
          </div>
        </section>

        {/* Before / After — Mist-Slate Band with Mobile Switch & Desktop Spread */}
        <section className="border-b border-[var(--rule)] bg-[var(--surface-band)]">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
            <div className="max-w-[62ch]">
              <h2 className="font-display text-balance text-3xl font-semibold tracking-[-0.025em] text-[var(--ink)] sm:text-4xl">
                {copy.painCompare.title}
              </h2>
              <p className="mt-4 text-pretty text-base leading-7 text-[var(--ink-secondary)]">
                {copy.painCompare.subtitle}
              </p>
            </div>

            <div className="mt-10">
              <BeforeAfterSpread
                beforeTitle={copy.painCompare.beforeTitle}
                beforeItems={copy.painCompare.beforeItems}
                afterTitle={copy.painCompare.afterTitle}
                afterItems={copy.painCompare.afterItems}
              />
            </div>
          </div>
        </section>

        {/* Capabilities — Sticky Editorial Left Column + Hairline Index Rows */}
        <section id="features" className="scroll-mt-20 border-b border-[var(--rule)] bg-white">
          <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[0.82fr_1.18fr] lg:gap-16 lg:px-8 lg:py-24">
            <div className="lg:sticky lg:top-28 lg:self-start">
              <h2 className="font-display text-balance text-3xl font-semibold tracking-[-0.025em] text-[var(--ink)] sm:text-4xl">
                {copy.features.title}
              </h2>
              <div className="mt-6">
                <Button asChild variant="outline">
                  <Link href="/register/company">
                    {copy.nav.register}
                    <ArrowRight size={16} />
                  </Link>
                </Button>
              </div>
            </div>

            <div className="divide-y divide-[var(--rule)] border-y border-[var(--rule)]">
              {copy.features.items.map((item, idx) => {
                const renderIcon = featureIcons[idx] ?? featureIcons[2]
                return (
                  <article
                    key={item.title}
                    className="group flex items-start gap-4 py-6 sm:gap-5 sm:py-7"
                  >
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[var(--brand-soft-border)] bg-[var(--brand-soft)] text-[var(--brand)]">
                      {renderIcon()}
                    </span>
                    <div className="min-w-0">
                      <h3 className="font-display text-lg font-semibold tracking-tight text-[var(--ink)] sm:text-xl">
                        {item.title}
                      </h3>
                      <p className="mt-1.5 max-w-[54ch] text-sm leading-6 text-[var(--ink-secondary)] sm:text-[15px]">
                        {item.description}
                      </p>
                    </div>
                  </article>
                )
              })}
            </div>
          </div>
        </section>

        {/* Niches Directory */}
        <section id="who-for" className="scroll-mt-20 border-b border-[var(--rule)] bg-[var(--surface-band)]">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
            <div className="max-w-[62ch]">
              <h2 className="font-display text-balance text-3xl font-semibold tracking-[-0.025em] text-[var(--ink)] sm:text-4xl">
                {copy.niches.title}
              </h2>
              <p className="mt-4 text-pretty text-base leading-7 text-[var(--ink-secondary)]">
                {copy.niches.subtitle}
              </p>
            </div>

            <div className="mt-10 grid divide-y divide-[var(--rule)] overflow-hidden rounded-2xl border border-[var(--rule)] bg-white md:grid-cols-2 md:divide-y-0">
              {copy.niches.items.map((niche, idx) => {
                const renderIcon = nicheIcons[idx] ?? nicheIcons[2]
                const nicheHref =
                  locale === "ru" && idx === 0
                    ? "/dlya-salona-krasoty"
                    : locale === "ru" && idx === 1
                      ? "/dlya-avtoservisa"
                      : null
                const cellBorder =
                  "md:border-b md:border-[var(--rule)] md:even:border-l md:[&:nth-last-child(-n+2)]:border-b-0"
                const inner = (
                  <>
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[var(--rule)] bg-[var(--surface-band)] text-[var(--brand)]">
                      {renderIcon()}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-3">
                        <h3 className="font-display font-semibold tracking-tight text-[var(--ink)] group-hover:text-[var(--brand)]">
                          {niche.title}
                        </h3>
                        {nicheHref && (
                          <ArrowRight
                            size={16}
                            className="shrink-0 text-[var(--brand)] transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:translate-x-1"
                          />
                        )}
                      </div>
                      <p className="mt-1 text-sm leading-6 text-[var(--ink-secondary)]">{niche.examples}</p>
                    </div>
                  </>
                )
                if (nicheHref) {
                  return (
                    <Link
                      key={niche.title}
                      href={nicheHref}
                      className={`group flex gap-4 p-6 transition-colors hover:bg-[var(--brand-soft)]/50 ${cellBorder}`}
                    >
                      {inner}
                    </Link>
                  )
                }
                return (
                  <div key={niche.title} className={`flex gap-4 p-6 ${cellBorder}`}>
                    {inner}
                  </div>
                )
              })}
            </div>
          </div>
        </section>

        {/* How it works — Crisp horizontal timeline */}
        <section id="how-it-works" className="scroll-mt-20 bg-white">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
            <h2 className="font-display max-w-[60ch] text-balance text-3xl font-semibold tracking-[-0.025em] text-[var(--ink)] sm:text-4xl">
              {copy.howItWorks.title}
            </h2>

            <ol className="mt-10 grid gap-8 md:grid-cols-3">
              {copy.howItWorks.steps.map((s) => (
                <li key={s.step} className="border-t-2 border-[var(--brand)] pt-5">
                  <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[var(--brand-soft)] text-xs font-bold tabular-nums text-[var(--brand)]">
                    {s.step}
                  </span>
                  <h3 className="font-display mt-4 text-xl font-semibold tracking-tight text-[var(--ink)]">
                    {s.title}
                  </h3>
                  <p className="mt-2 max-w-[40ch] text-sm leading-6 text-[var(--ink-secondary)]">
                    {s.description}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Full-Bleed Deep Teal Pridnestrovie Region Band */}
        <section className="bg-[var(--brand-deep)] text-white">
          <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[1.08fr_0.92fr] lg:items-center lg:px-8 lg:py-20">
            <div>
              <div className="mb-5 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-white/12 text-white">
                <JiggiMap className="h-5 w-5" />
              </div>
              <h2 className="font-display text-balance text-3xl font-semibold tracking-[-0.025em] text-white sm:text-4xl">
                {copy.region.title}
              </h2>
              <p className="mt-4 max-w-[58ch] text-pretty text-base leading-7 text-white/85">
                {copy.region.subtitle}
              </p>
              <p className="mt-4 text-sm font-medium text-[var(--brand-on-deep)]">{copy.region.note}</p>
            </div>

            <div>
              <p className="mb-3.5 text-sm font-semibold text-white/90">{copy.region.citiesLabel}</p>
              <ul className="flex flex-wrap gap-2">
                {copy.region.cities.map((city) => (
                  <li
                    key={city}
                    className="rounded-full border border-white/25 bg-white/10 px-3.5 py-1.5 text-sm font-medium text-white"
                  >
                    {city}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* 14-day Free Trial & Plans */}
        <section id="trial" className="scroll-mt-20 border-b border-[var(--rule)] bg-[var(--surface-band)]">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
            <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:items-start">
              <div>
                <h2 className="font-display text-balance text-3xl font-semibold tracking-[-0.025em] text-[var(--ink)] sm:text-4xl">
                  {copy.trial.title}
                </h2>
                <p className="mt-4 max-w-[50ch] text-pretty text-base leading-7 text-[var(--ink-secondary)]">
                  {copy.trial.subtitle}
                </p>

                <div className="mt-8 rounded-2xl border border-[var(--rule)] bg-white p-5">
                  <p className="font-display text-sm font-semibold text-[var(--ink)]">{copy.trial.afterTitle}</p>
                  <p className="mt-2 text-sm leading-6 text-[var(--ink-secondary)]">{copy.trial.afterText}</p>
                  <TrackedAnchor
                    href={mailHref}
                    eventName="contact_email_clicked"
                    eventProps={{ location: "trial_info", locale }}
                    className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[var(--brand)] transition-colors hover:text-[var(--brand-hover)]"
                  >
                    <JiggiMail className="h-4 w-4" />
                    {copy.trial.emailCta}
                  </TrackedAnchor>
                </div>
              </div>

              <div className="ledger-shadow rounded-2xl border border-[var(--brand)] bg-white p-7 sm:p-9">
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--rule)] pb-6">
                  <div>
                    <span className="inline-flex rounded-full bg-[var(--brand-soft)] px-3 py-1 text-xs font-semibold text-[var(--brand)]">
                      {copy.trial.cardBadge}
                    </span>
                    <h3 className="font-display mt-3 text-2xl font-semibold tracking-tight text-[var(--ink)]">
                      {copy.trial.cardTitle}
                    </h3>
                  </div>
                  <div className="text-left sm:text-right">
                    <p className="font-display text-4xl font-semibold tabular-nums tracking-tight text-[var(--ink)]">
                      {copy.trial.priceValue}
                    </p>
                    <p className="text-sm text-[var(--ink-muted)]">{copy.trial.priceSub}</p>
                  </div>
                </div>

                <ul className="mt-6 grid gap-3.5 sm:grid-cols-2">
                  {copy.trial.included.map((item) => (
                    <li key={item} className="flex gap-2.5 text-sm leading-6 text-[var(--ink)]">
                      <Check size={16} className="mt-1 shrink-0 text-[var(--brand)]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                  <Button size="lg" asChild className="h-12 flex-1 font-semibold">
                    <TrackedLink
                      href="/register/company"
                      eventName="landing_cta_clicked"
                      eventProps={{ location: "trial_card", target: "register", locale }}
                    >
                      {copy.trial.cta}
                      <ArrowRight size={17} />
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
                <h3 className="font-display text-2xl font-semibold tracking-tight text-[var(--ink)] sm:text-3xl">
                  {plansCopy.sectionTitle}
                </h3>
                <p className="mt-2 text-sm leading-6 text-[var(--ink-secondary)] sm:text-base">
                  {plansCopy.sectionSubtitle}
                </p>
              </div>
              <LandingPlans locale={locale} />
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="scroll-mt-20 bg-white">
          <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
            <h2 className="font-display mb-8 text-balance text-center text-3xl font-semibold tracking-[-0.025em] text-[var(--ink)] sm:text-4xl">
              {copy.faq.title}
            </h2>
            <LandingFaq items={copy.faq.items} />
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-[var(--rule)] bg-[var(--surface-band)]">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
          <div>
            <div className="group flex items-center gap-2.5">
              <BrandMark size="md" tone="landing" />
              <span className="font-display text-base font-semibold tracking-tight text-[var(--ink)]">
                {copy.brandName}
              </span>
            </div>
            <p className="mt-3 max-w-[30ch] text-sm leading-6 text-[var(--ink-secondary)]">
              {copy.footer.tagline}
            </p>
          </div>

          <div>
            <p className="text-sm font-semibold text-[var(--ink)]">{copy.footer.productTitle}</p>
            <ul className="mt-3 space-y-2 text-sm text-[var(--ink-secondary)]">
              <li><a href="#features" className="hover:text-[var(--brand)]">{copy.nav.features}</a></li>
              <li><a href="#who-for" className="hover:text-[var(--brand)]">{copy.nav.whoFor}</a></li>
              <li><a href="#trial" className="hover:text-[var(--brand)]">{copy.nav.trial}</a></li>
              <li><a href="#faq" className="hover:text-[var(--brand)]">{copy.nav.faq}</a></li>
              <li><Link href="/login" className="hover:text-[var(--brand)]">{copy.nav.login}</Link></li>
              <li><Link href="/register/company" className="hover:text-[var(--brand)]">{copy.nav.register}</Link></li>
            </ul>
          </div>

          <div>
            <p className="text-sm font-semibold text-[var(--ink)]">{copy.footer.contactTitle}</p>
            <p className="mt-3 text-sm leading-6 text-[var(--ink-secondary)]">{copy.footer.contactNote}</p>
            <TrackedAnchor
              href={mailHref}
              eventName="contact_email_clicked"
              eventProps={{ location: "footer", locale }}
              className="mt-2 inline-flex items-center gap-2 text-sm font-semibold text-[var(--brand)] hover:text-[var(--brand-hover)]"
            >
              <JiggiMail className="h-4 w-4" />
              {CONTACT_EMAIL}
            </TrackedAnchor>
          </div>

          <div>
            <p className="text-sm font-semibold text-[var(--ink)]">{copy.footer.languagesTitle}</p>
            <ul className="mt-3 space-y-2 text-sm text-[var(--ink-secondary)]">
              {LOCALES.map((code) => (
                <li key={code}>
                  <Link
                    href={LOCALE_META[code].landingPath}
                    className={
                      code === locale
                        ? "font-semibold text-[var(--brand)]"
                        : "hover:text-[var(--ink)]"
                    }
                  >
                    {LOCALE_META[code].shortLabel} — {LOCALE_META[code].nativeName}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="border-t border-[var(--rule)]">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-4 text-xs text-[var(--ink-secondary)] sm:px-6 lg:px-8">
            <span className="font-semibold text-[var(--ink)]">
              {locale === "ro" ? "Soluții:" : locale === "en" ? "Solutions:" : "Решения:"}
            </span>
            {footerSeoLinks.map((seoPage) => (
              <Link
                key={seoPage.slug}
                href={seoPage.path}
                className="transition-colors hover:text-[var(--brand)]"
              >
                {seoPage.navLabel}
              </Link>
            ))}
          </div>
        </div>

        <div className="border-t border-[var(--rule)]">
          <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-6 text-sm text-[var(--ink-muted)] sm:px-6 lg:px-8">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                <p>{copy.footer.rights}</p>
                <Link href="/privacy" className="hover:text-[var(--ink)]">
                  {legal.privacyLinkLabel}
                </Link>
                <Link href="/terms" className="hover:text-[var(--ink)]">
                  {legal.termsLinkLabel}
                </Link>
              </div>
              <p>
                {copy.footer.createdBy}:{" "}
                <a
                  className="font-medium text-[var(--ink)] underline decoration-[var(--rule-strong)] underline-offset-4 hover:text-[var(--brand)] hover:decoration-[var(--brand)]"
                  href="https://www.linkedin.com/in/artur-muntyan-208ab4341"
                  target="_blank"
                  rel="noreferrer"
                >
                  Артур Мунтян
                </a>
              </p>
            </div>
            <p className="text-xs leading-5 text-[var(--ink-muted)]">{legal.betaNotice}</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
