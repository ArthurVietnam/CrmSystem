import { NicheLandingPage } from "@/components/landing/niche-landing-page"
import { buildSeoPageMetadata } from "@/lib/seo-pages"

export const metadata = buildSeoPageMetadata("dlya-avtoservisa")

export default function AutoServicePage() {
  return <NicheLandingPage slug="dlya-avtoservisa" />
}
