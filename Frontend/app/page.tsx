import { LandingPage } from "@/components/landing/landing-page"
import { buildLandingMetadata } from "@/lib/seo"

export const metadata = buildLandingMetadata("ru")

export default function HomePage() {
  return <LandingPage locale="ru" />
}
