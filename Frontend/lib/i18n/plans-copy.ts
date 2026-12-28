import type { Locale } from "./config"
import { Subscribes } from "@/lib/types/dtos"

export interface PlanDefinition {
  id: Subscribes
  key: "free" | "basic" | "pro"
  maxUsers: number | null
  maxClients: number | null
  maxServices: number | null
  maxOrdersPerMonth: number | null
  maxAppointmentsPerMonth: number | null
  allowExcelReports: boolean
}

export const PLAN_CATALOG: readonly PlanDefinition[] = [
  {
    id: Subscribes.Free,
    key: "free",
    maxUsers: 2,
    maxClients: 50,
    maxServices: 20,
    maxOrdersPerMonth: 50,
    maxAppointmentsPerMonth: 50,
    allowExcelReports: true,
  },
  {
    id: Subscribes.Basic,
    key: "basic",
    maxUsers: 5,
    maxClients: 500,
    maxServices: 100,
    maxOrdersPerMonth: 500,
    maxAppointmentsPerMonth: 500,
    allowExcelReports: true,
  },
  {
    id: Subscribes.Pro,
    key: "pro",
    maxUsers: null,
    maxClients: null,
    maxServices: null,
    maxOrdersPerMonth: null,
    maxAppointmentsPerMonth: null,
    allowExcelReports: true,
  },
] as const

export interface PlansCopy {
  sectionTitle: string
  sectionSubtitle: string
  currentPlanLabel: string
  currentPlanBadge: string
  viewPlansLink: string
  usageTitle: string
  usageSubtitle: string
  unlimited: string
  priceByEmail: string
  priceFreeTrial: string
  contactToUpgrade: string
  contactSubject: (planName: string) => string
  excelReports: string
  included: string
  planExpiredTitle: (planName: string) => string
  planExpiredNotice: (planName: string) => string
  lockedActionReason: (isFree: boolean) => string
  limitReachedMessage: (resourceLabel: string, current: number, limit: number, planName: string) => string
  resources: {
    users: string
    clients: string
    services: string
    orders_per_month: string
    appointments_per_month: string
  }
  plans: Record<"free" | "basic" | "pro", { name: string; tagline: string; badge?: string }>
}

export const PLANS_COPY: Record<Locale, PlansCopy> = {
  ru: {
    sectionTitle: "Тарифы и возможности",
    sectionSubtitle: "Выберите подходящий план под размер вашей команды. Стоимость платных тарифов уточняйте по почте.",
    currentPlanLabel: "Ваш тариф",
    currentPlanBadge: "Текущий тариф",
    viewPlansLink: "О возможностях тарифов",
    usageTitle: "Использование лимитов",
    usageSubtitle: "Текущая нагрузка относительно ограничений вашего тарифа",
    unlimited: "Без лимита",
    priceByEmail: "Цена — по почте",
    priceFreeTrial: "Бесплатно · 14 дней",
    contactToUpgrade: "Уточнить цену / подключить",
    contactSubject: (planName) => `Тариф ${planName} — DniestrCRM`,
    excelReports: "Отчёты в Excel",
    included: "Включено",
    planExpiredTitle: (planName) => `Тариф «${planName}» истёк`,
    planExpiredNotice: (planName) =>
      `Срок действия тарифа «${planName}» закончился. Данные доступны для просмотра — напишите на gera.gde.dom@list.ru для продления.`,
    lockedActionReason: (isFree) =>
      isFree
        ? "Пробный период завершён — изменения недоступны"
        : "Срок действия подписки истёк — изменения недоступны",
    limitReachedMessage: (resourceLabel, current, limit, planName) =>
      `Достигнут лимит тарифа «${planName}»: ${resourceLabel} (${current}/${limit}). Для перехода на более высокий тариф напишите на gera.gde.dom@list.ru.`,
    resources: {
      users: "Сотрудники",
      clients: "Клиенты",
      services: "Услуги/товары",
      orders_per_month: "Заказы в месяц",
      appointments_per_month: "Записи в месяц",
    },
    plans: {
      free: { name: "Free", tagline: "Пробный период 14 дней для знакомства с сервисом", badge: "Старт" },
      basic: { name: "Basic", tagline: "Для небольшого бизнеса и салонов до 5 сотрудников", badge: "Популярный" },
      pro: { name: "Pro", tagline: "Для растущих компаний без ограничений по объёму", badge: "Безлимит" },
    },
  },
  ro: {
    sectionTitle: "Planuri și posibilități",
    sectionSubtitle: "Alege planul potrivit echipei tale. Prețul planurilor plătite se confirmă pe email.",
    currentPlanLabel: "Planul tău",
    currentPlanBadge: "Plan curent",
    viewPlansLink: "Vezi planurile",
    usageTitle: "Utilizarea limitelor",
    usageSubtitle: "Consumul curent față de limitele planului activ",
    unlimited: "Nelimitat",
    priceByEmail: "Preț — pe email",
    priceFreeTrial: "Gratuit · 14 zile",
    contactToUpgrade: "Solicită preț / upgrade",
    contactSubject: (planName) => `Plan ${planName} — DniestrCRM`,
    excelReports: "Rapoarte Excel",
    included: "Inclus",
    planExpiredTitle: (planName) => `Planul «${planName}» a expirat`,
    planExpiredNotice: (planName) =>
      `Perioada planului «${planName}» a expirat. Datele rămân vizibile — scrie la gera.gde.dom@list.ru pentru prelungire.`,
    lockedActionReason: (isFree) =>
      isFree
        ? "Perioada gratuită s-a încheiat — modificările sunt blocate"
        : "Abonamentul a expirat — modificările sunt blocate",
    limitReachedMessage: (resourceLabel, current, limit, planName) =>
      `Ai atins limita planului «${planName}»: ${resourceLabel} (${current}/${limit}). Pentru upgrade scrie la gera.gde.dom@list.ru.`,
    resources: {
      users: "Angajați",
      clients: "Clienți",
      services: "Servicii/produse",
      orders_per_month: "Comenzi pe lună",
      appointments_per_month: "Programări pe lună",
    },
    plans: {
      free: { name: "Free", tagline: "Perioadă gratuită de 14 zile pentru testare", badge: "Start" },
      basic: { name: "Basic", tagline: "Pentru afaceri mici și saloane până la 5 angajați", badge: "Popular" },
      pro: { name: "Pro", tagline: "Pentru echipe în creștere fără limite de volum", badge: "Nelimitat" },
    },
  },
  en: {
    sectionTitle: "Plans & Capabilities",
    sectionSubtitle: "Pick the plan that fits your team. Pricing for paid plans is provided via email.",
    currentPlanLabel: "Current plan",
    currentPlanBadge: "Active plan",
    viewPlansLink: "View plan details",
    usageTitle: "Plan Usage",
    usageSubtitle: "Your current usage against your plan limits",
    unlimited: "Unlimited",
    priceByEmail: "Price via email",
    priceFreeTrial: "Free · 14 days",
    contactToUpgrade: "Ask price / upgrade",
    contactSubject: (planName) => `${planName} plan — DniestrCRM`,
    excelReports: "Excel reports",
    included: "Included",
    planExpiredTitle: (planName) => `${planName} plan expired`,
    planExpiredNotice: (planName) =>
      `Your ${planName} plan has expired. Your data remains readable — email gera.gde.dom@list.ru to renew.`,
    lockedActionReason: (isFree) =>
      isFree
        ? "Free trial ended — editing is locked"
        : "Subscription expired — editing is locked",
    limitReachedMessage: (resourceLabel, current, limit, planName) =>
      `${planName} plan limit reached for ${resourceLabel} (${current}/${limit}). Email gera.gde.dom@list.ru to upgrade.`,
    resources: {
      users: "Employees",
      clients: "Clients",
      services: "Services/products",
      orders_per_month: "Orders per month",
      appointments_per_month: "Appointments per month",
    },
    plans: {
      free: { name: "Free", tagline: "14-day free trial to explore the workspace", badge: "Trial" },
      basic: { name: "Basic", tagline: "For small teams and studios up to 5 employees", badge: "Popular" },
      pro: { name: "Pro", tagline: "For growing businesses with no volume limits", badge: "Unlimited" },
    },
  },
}

export function getPlanKey(plan: Subscribes): "free" | "basic" | "pro" {
  if (plan === Subscribes.Basic) return "basic"
  if (plan === Subscribes.Pro) return "pro"
  return "free"
}
