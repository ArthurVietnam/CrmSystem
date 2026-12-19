import { LandingPage } from "@/components/landing/landing-page"
import { buildLandingMetadata } from "@/lib/seo"

export const metadata = buildLandingMetadata("ro")

export default function RoHomePage() {
  return <LandingPage locale="ro" />
}
