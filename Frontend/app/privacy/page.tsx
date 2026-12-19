import type { Metadata } from "next"
import { LegalDocument } from "@/components/legal/legal-document"
import { LEGAL_COPY } from "@/lib/i18n/legal-copy"
import { SITE_URL } from "@/lib/i18n/config"

export const metadata: Metadata = {
  title: LEGAL_COPY.ru.privacy.pageTitle,
  description: LEGAL_COPY.ru.privacy.metaDescription,
  alternates: {
    canonical: `${SITE_URL}/privacy`,
  },
}

export default function PrivacyPage() {
  return <LegalDocument type="privacy" />
}
