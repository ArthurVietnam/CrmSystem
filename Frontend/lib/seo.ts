import type { Metadata } from "next"
import { CONTACT_EMAIL, LOCALE_META, SITE_URL, type Locale } from "@/lib/i18n/config"
import { LANDING_COPY } from "@/lib/i18n/landing-copy"

export function buildLandingMetadata(locale: Locale): Metadata {
  const copy = LANDING_COPY[locale]
  const meta = LOCALE_META[locale]
  const canonicalUrl = `${SITE_URL}${meta.landingPath}`

  return {
    metadataBase: new URL(SITE_URL),
    title: {
      absolute: copy.meta.title,
    },
    description: copy.meta.description,
    keywords: copy.meta.keywords,
    authors: [{ name: "Artur Muntyan" }],
    creator: "Artur Muntyan",
    publisher: copy.brandName,
    alternates: {
      canonical: canonicalUrl,
      languages: {
        "ru-MD": `${SITE_URL}/`,
        "ro-MD": `${SITE_URL}/ro`,
        en: `${SITE_URL}/en`,
        "x-default": `${SITE_URL}/`,
      },
    },
    openGraph: {
      type: "website",
      locale: meta.ogLocale,
      alternateLocale: Object.values(LOCALE_META)
        .filter((l) => l.code !== locale)
        .map((l) => l.ogLocale),
      url: canonicalUrl,
      siteName: copy.brandName,
      title: copy.meta.ogTitle,
      description: copy.meta.ogDescription,
    },
    twitter: {
      card: "summary_large_image",
      title: copy.meta.ogTitle,
      description: copy.meta.ogDescription,
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-video-preview": -1,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
    other: {
      "geo.region": "MD",
      "geo.placename": "Moldova, Pridnestrovie, Tiraspol, Chisinau",
      contact: CONTACT_EMAIL,
    },
  }
}

export function buildLandingJsonLd(locale: Locale) {
  const copy = LANDING_COPY[locale]
  const meta = LOCALE_META[locale]
  const pageUrl = `${SITE_URL}${meta.landingPath}`

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: copy.brandName,
        url: SITE_URL,
        logo: {
          "@type": "ImageObject",
          url: `${SITE_URL}/icon-512x512.png`,
          width: 512,
          height: 512,
        },
        image: `${SITE_URL}/icon-512x512.png`,
        email: CONTACT_EMAIL,
        areaServed: [
          { "@type": "Country", name: "Moldova" },
          { "@type": "AdministrativeArea", name: "Pridnestrovie" },
          ...copy.region.cities.map((city) => ({ "@type": "City", name: city })),
        ],
        contactPoint: {
          "@type": "ContactPoint",
          email: CONTACT_EMAIL,
          contactType: "customer support",
          availableLanguage: ["Russian", "Romanian", "English"],
        },
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: SITE_URL,
        name: copy.brandName,
        inLanguage: meta.htmlLang,
        publisher: { "@id": `${SITE_URL}/#organization` },
      },
      {
        "@type": "SoftwareApplication",
        name: copy.brandName,
        url: pageUrl,
        applicationCategory: "BusinessApplication",
        operatingSystem: "Web",
        inLanguage: ["ru", "ro", "en"],
        description: copy.meta.description,
        offers: {
          "@type": "Offer",
          price: "0",
          priceCurrency: "USD",
          description: copy.trial.priceSub,
        },
        provider: { "@id": `${SITE_URL}/#organization` },
      },
      {
        "@type": "FAQPage",
        inLanguage: meta.htmlLang,
        mainEntity: copy.faq.items.map((item) => ({
          "@type": "Question",
          name: item.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: item.answer,
          },
        })),
      },
    ],
  }
}
