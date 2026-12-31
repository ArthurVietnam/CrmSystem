import type { Locale } from "@/lib/i18n/config"

export interface PosDownloadCopy {
  title: string
  subtitle: string
  navLabel: string
  windowsBtn: string
  androidBtn: string
  hint: string
}

const ru: PosDownloadCopy = {
  title: "Приложение кассы",
  subtitle: "Установите DniestrCRM Касса на планшет, телефон или ПК и подключите сканер и принтеры.",
  navLabel: "Скачать кассу",
  windowsBtn: "Windows (.exe)",
  androidBtn: "Android (.apk)",
  hint: "После установки войдите под аккаунтом компании/админа и привяжите устройство.",
}

const ro: PosDownloadCopy = {
  title: "Aplicația de casă",
  subtitle: "Instalează DniestrCRM Casă pe tabletă, telefon sau PC și conectează scannerul și imprimantele.",
  navLabel: "Descarcă casa",
  windowsBtn: "Windows (.exe)",
  androidBtn: "Android (.apk)",
  hint: "După instalare, conectează-te cu contul companiei/administratorului și asociază dispozitivul.",
}

const en: PosDownloadCopy = {
  title: "POS app",
  subtitle: "Install DniestrCRM POS on a tablet, phone, or PC and connect your scanner and printers.",
  navLabel: "Download POS",
  windowsBtn: "Windows (.exe)",
  androidBtn: "Android (.apk)",
  hint: "After installing, sign in as company/admin and bind this device.",
}

export const POS_DOWNLOAD_COPY: Record<Locale, PosDownloadCopy> = { ru, ro, en }

const API_BASE_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(/\/+$/, "")

export const POS_DOWNLOAD_URLS = {
  windows: process.env.NEXT_PUBLIC_POS_WINDOWS_URL || `${API_BASE_URL}/api/Downloads/pos/windows`,
  android: process.env.NEXT_PUBLIC_POS_ANDROID_URL || `${API_BASE_URL}/api/Downloads/pos/android`,
}
