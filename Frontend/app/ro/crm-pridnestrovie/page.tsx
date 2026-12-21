import { NicheLandingPage } from "@/components/landing/niche-landing-page"
import { buildSeoPageMetadata } from "@/lib/seo-pages"

export const metadata = buildSeoPageMetadata("ro-crm-pridnestrovie")

export default function RoCrmPridnestroviePage() {
  return <NicheLandingPage slug="ro-crm-pridnestrovie" />
}
