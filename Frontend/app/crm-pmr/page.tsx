import { NicheLandingPage } from "@/components/landing/niche-landing-page"
import { buildSeoPageMetadata } from "@/lib/seo-pages"

export const metadata = buildSeoPageMetadata("crm-pmr")

export default function CrmPmrPage() {
  return <NicheLandingPage slug="crm-pmr" />
}
