import { LandingPage } from "@/components/landing/landing-page"
import { buildLandingMetadata } from "@/lib/seo"

export const metadata = buildLandingMetadata("en")

export default function EnHomePage() {
  return <LandingPage locale="en" />
}
