import { NicheLandingPage } from "@/components/landing/niche-landing-page"
import { buildSeoPageMetadata } from "@/lib/seo-pages"

export const metadata = buildSeoPageMetadata("dlya-salona-krasoty")

export default function BeautySalonPage() {
  return <NicheLandingPage slug="dlya-salona-krasoty" />
}
