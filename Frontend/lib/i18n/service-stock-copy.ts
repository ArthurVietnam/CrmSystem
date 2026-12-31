import type { Locale } from "@/lib/i18n/config"

export interface ServiceStockCopy {
  barcode: string
  barcodePlaceholder: string
  trackStock: string
  stock: string
  unit: string
  defaultUnit: string
  adjustStock: string
  adjustDesc: (name: string, current: string) => string
  deltaLabel: string
  deltaHint: string
  reasonLabel: string
  reasonPlaceholder: string
  adjustSuccess: string
  adjustError: string
  barcodeExistsError: string
  searchPlaceholder: string
  apply: string
  notTracked: string
  stockMustBeNonZero: string
  invalidStockError: string
  insufficientStockError: string
  insufficientStockToast: (name: string, available: string) => string
}

const ru: ServiceStockCopy = {
  barcode: "Штрихкод",
  barcodePlaceholder: "Например, 4601234567890",
  trackStock: "Учитывать остаток",
  stock: "Остаток",
  unit: "Ед. изм.",
  defaultUnit: "шт",
  adjustStock: "Изменить остаток",
  adjustDesc: (name, current) => `${name} · сейчас: ${current}`,
  deltaLabel: "Изменение (+/-)",
  deltaHint: "Положительное число — приход, отрицательное — списание",
  reasonLabel: "Причина (необязательно)",
  reasonPlaceholder: "Например, приход или инвентаризация",
  adjustSuccess: "Остаток обновлён",
  adjustError: "Не удалось обновить остаток",
  barcodeExistsError: "Позиция с таким штрихкодом уже существует.",
  searchPlaceholder: "Поиск по названию или штрихкоду...",
  apply: "Применить",
  notTracked: "—",
  stockMustBeNonZero: "Укажите число отличное от 0",
  invalidStockError: "Остаток не может быть отрицательным.",
  insufficientStockError: "Недостаточно остатка на складе — уйти в минус нельзя.",
  insufficientStockToast: (name, available) => `Недостаточно «${name}»: доступно ${available}`,
}

const ro: ServiceStockCopy = {
  barcode: "Cod de bare",
  barcodePlaceholder: "Ex., 4601234567890",
  trackStock: "Monitorizează stocul",
  stock: "Stoc",
  unit: "Unitate",
  defaultUnit: "buc",
  adjustStock: "Ajustează stocul",
  adjustDesc: (name, current) => `${name} · curent: ${current}`,
  deltaLabel: "Modificare (+/-)",
  deltaHint: "Pozitiv — intrare, negativ — ieșire",
  reasonLabel: "Motiv (opțional)",
  reasonPlaceholder: "Ex., recepție sau inventariere",
  adjustSuccess: "Stocul a fost actualizat",
  adjustError: "Nu s-a putut actualiza stocul",
  barcodeExistsError: "Există deja o poziție cu acest cod de bare.",
  searchPlaceholder: "Caută după nume sau cod de bare...",
  apply: "Aplică",
  notTracked: "—",
  stockMustBeNonZero: "Introdu o valoare diferită de 0",
  invalidStockError: "Stocul nu poate fi negativ.",
  insufficientStockError: "Stoc insuficient — nu poate deveni negativ.",
  insufficientStockToast: (name, available) => `Stoc insuficient «${name}»: disponibil ${available}`,
}

const en: ServiceStockCopy = {
  barcode: "Barcode",
  barcodePlaceholder: "e.g. 4601234567890",
  trackStock: "Track stock",
  stock: "Stock",
  unit: "Unit",
  defaultUnit: "pcs",
  adjustStock: "Adjust stock",
  adjustDesc: (name, current) => `${name} · current: ${current}`,
  deltaLabel: "Change (+/-)",
  deltaHint: "Positive adds stock, negative deducts",
  reasonLabel: "Reason (optional)",
  reasonPlaceholder: "e.g. restock or count adjustment",
  adjustSuccess: "Stock updated",
  adjustError: "Failed to update stock",
  barcodeExistsError: "A service/product with this barcode already exists.",
  searchPlaceholder: "Search by name or barcode...",
  apply: "Apply",
  notTracked: "—",
  stockMustBeNonZero: "Enter a non-zero number",
  invalidStockError: "Stock cannot be negative.",
  insufficientStockError: "Insufficient stock — quantity cannot go below zero.",
  insufficientStockToast: (name, available) => `Not enough "${name}": ${available} available`,
}

export const SERVICE_STOCK_COPY: Record<Locale, ServiceStockCopy> = { ru, ro, en }

export function formatStockQty(qty: number | undefined | null): string {
  const val = Number(qty ?? 0)
  if (!Number.isFinite(val)) return "0"
  if (Number.isInteger(val)) return String(val)
  return val.toFixed(3).replace(/0+$/, "").replace(/\.$/, "")
}
