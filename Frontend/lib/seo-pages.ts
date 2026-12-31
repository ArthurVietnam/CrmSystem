import type { Metadata } from "next"
import { CONTACT_EMAIL, LOCALE_META, SITE_URL, type Locale } from "@/lib/i18n/config"

export type SeoPageSlug =
  | "crm-pmr"
  | "dlya-salona-krasoty"
  | "dlya-avtoservisa"
  | "ro-crm-pridnestrovie"

export interface SeoPagePreviewRow {
  primary: string
  secondary: string
  meta: string
  status: string
  tone: "emerald" | "indigo" | "muted"
}

export interface SeoPageData {
  slug: SeoPageSlug
  path: string
  locale: Locale
  navLabel: string
  meta: {
    title: string
    description: string
    keywords: string[]
    alternates?: Record<string, string>
  }
  breadcrumbHome: string
  breadcrumbCurrent: string
  hero: {
    badge: string
    title: string
    titleHighlight: string
    subtitle: string
    primaryCta: string
    secondaryCta: string
  }
  preview: {
    title: string
    badge: string
    stats: { label: string; value: string }[]
    rowsTitle: string
    rows: SeoPagePreviewRow[]
    summaryLabel?: string
    summaryValue?: string
  }
  compare: {
    title: string
    subtitle: string
    leftTitle: string
    leftItems: string[]
    rightTitle: string
    rightItems: string[]
  }
  workflows: {
    eyebrow: string
    title: string
    items: { title: string; description: string }[]
  }
  faq: {
    title: string
    items: { question: string; answer: string }[]
  }
  relatedTitle: string
  relatedSlugs: SeoPageSlug[]
  footerNote: string
}

export const SEO_PAGES: Record<SeoPageSlug, SeoPageData> = {
  "crm-pmr": {
    slug: "crm-pmr",
    path: "/crm-pmr",
    locale: "ru",
    navLabel: "CRM для ПМР",
    meta: {
      title: "CRM для бизнеса в ПМР — Тирасполь, Бендеры, Рыбница | DniestrCRM",
      description:
        "Простая CRM-система и касса для малого и среднего бизнеса в ПМР (Тирасполь, Бендеры, Рыбница, Дубоссары, Слободзея, Григориополь, Каменка, Днестровск). Клиенты, записи, заказы, смены, возвраты и отчёты в Excel. 14 дней бесплатно.",
      keywords: [
        "crm пмр",
        "пмр crm",
        "crm система пмр",
        "crm приднестровье",
        "crm тирасполь",
        "crm бендеры",
        "crm рыбница",
        "программа для бизнеса пмр",
        "учет клиентов пмр",
        "касса и учет смен пмр",
      ],
      alternates: {
        "ru-MD": `${SITE_URL}/crm-pmr`,
        "ro-MD": `${SITE_URL}/ro/crm-pridnestrovie`,
        "x-default": `${SITE_URL}/crm-pmr`,
      },
    },
    breadcrumbHome: "Главная",
    breadcrumbCurrent: "CRM для ПМР",
    hero: {
      badge: "Локальная CRM для ПМР · 14 дней бесплатно",
      title: "Простая CRM для бизнеса в ПМР —",
      titleHighlight: "без переплат и сложной настройки",
      subtitle:
        "Если вы ищете CRM в ПМР (Тирасполь, Бендеры, Рыбница, Дубоссары, Слободзея, Григориополь, Каменка, Днестровск) — здесь всё необходимое для работы с клиентами, записями, заказами и командой без громоздких настроек зарубежных комбайнов.",
      primaryCta: "Попробовать 14 дней бесплатно",
      secondaryCta: "Войти в кабинет",
    },
    preview: {
      title: "Рабочий кабинет компании в ПМР",
      badge: "RU / RO / EN",
      stats: [
        { label: "Клиентов", value: "312" },
        { label: "Заказов за месяц", value: "86" },
        { label: "Записей на неделе", value: "24" },
      ],
      rowsTitle: "Последние операции компании",
      rows: [
        { primary: "Салон в Тирасполе", secondary: "Запись · Маникюр и покрытие", meta: "Сегодня, 14:30", status: "Запланировано", tone: "muted" },
        { primary: "СТО в Бендерах", secondary: "Заказ · Диагностика + масло", meta: "Сегодня, 16:00", status: "В работе", tone: "indigo" },
        { primary: "Сервис в Рыбнице", secondary: "Заказ · Чистка кондиционера", meta: "Вчера, 11:20", status: "Выполнено", tone: "emerald" },
      ],
    },
    compare: {
      title: "Почему локальная CRM удобнее тяжёлых систем из РФ и тетрадей",
      subtitle:
        "Крупные корпоративные платформы созданы под отделы продаж из 50 человек и требуют дорогого внедрения. Малому бизнесу в ПМР нужен порядок, который запускается за 3 минуты.",
      leftTitle: "Обычные проблемы с РФ-системами и таблицами",
      leftItems: [
        "Десятки ненужных вкладок, воронок и настроек — сотрудники путаются и бросают",
        "Сложная оплата и привязка тарифов под крупный бизнес",
        "Внедрение требует интегратора и нескольких недель обучения",
        "Нет переключения между русским, румынским и английским в один клик",
      ],
      rightTitle: "Как работает DniestrCRM для ПМР",
      rightItems: [
        "Только нужные разделы: клиенты, услуги/товары, записи, заказы, кассовые смены, возвраты, X/Z-отчёты и выгрузка Excel",
        "Регистрация за 1 минуту и сразу 14 дней бесплатно без банковской карты",
        "Понятный интерфейс на русском, румынском и английском языках",
        "Условия продления и тарифы решаются напрямую по почте gera.gde.dom@list.ru",
      ],
    },
    workflows: {
      eyebrow: "Что внутри системы",
      title: "Единый порядок для компаний из любого города Приднестровья",
      items: [
        {
          title: "Изолированная база компании",
          description: "Все клиенты, заказы и сотрудники принадлежат только вашей компании. Пароли защищены хешированием BCrypt.",
        },
        {
          title: "Работа с телефона и ПК",
          description: "Ничего не нужно устанавливать — открывайте в браузере в офисе, в мастерской или на выезде к клиенту.",
        },
        {
          title: "Прозрачные тарифы Free / Basic / Pro",
          description: "Начните с Free (14 дней), затем выберите Basic (до 5 сотрудников) или Pro без лимитов. Цена уточняется по почте.",
        },
        {
          title: "Ежемесячные отчёты Excel",
          description: "Выручка, количество заказов, активность клиентов и сводка по услугам выгружаются в .xlsx одним нажатием.",
        },
      ],
    },
    faq: {
      title: "Частые вопросы про CRM в ПМР",
      items: [
        {
          question: "Подходит ли DniestrCRM для компаний из Тирасполя, Бендер и Рыбницы?",
          answer:
            "Да. Сервис работает онлайн в любом браузере и подходит для бизнеса по всему Приднестровью: Тирасполь, Бендеры, Рыбница, Дубоссары, Слободзея, Григориополь, Каменка и Днестровск.",
        },
        {
          question: "Нужно ли платить сразу или привязывать карту?",
          answer:
            "Нет. После регистрации вы сразу получаете 14 дней бесплатного использования на тарифе Free. Для продления или перехода на Basic/Pro просто напишите на gera.gde.dom@list.ru.",
        },
        {
          question: "Можно ли добавить сотрудников с разными ролями?",
          answer:
            "Да. Владелец компании может создавать отдельные учётные записи для сотрудников (роль Сотрудник или Администратор).",
        },
        {
          question: "Чем эта CRM отличается от Битрикс24 или amoCRM?",
          answer:
            "Она создана специально для небольших сервисных компаний и мастеров без сложной настройки IP-телефонии, десятков лишних модулей и долгого обучения: открыли браузер — и сразу ведёте клиентов, записи и заказы.",
        },
        {
          question: "Как защищены данные клиентов и можно ли их удалить?",
          answer:
            "Пароли хранятся в виде BCrypt-хешей, базы компаний изолированы друг от друга, а администрирование закрыто от публичного интернета. По запросу на gera.gde.dom@list.ru компания полностью удаляется вместе со всеми данными.",
        },
      ],
    },
    relatedTitle: "Страницы под конкретные виды бизнеса",
    relatedSlugs: ["dlya-salona-krasoty", "dlya-avtoservisa", "ro-crm-pridnestrovie"],
    footerNote: "DniestrCRM — CRM и учёт клиентов для бизнеса в ПМР (Приднестровье).",
  },

  "dlya-salona-krasoty": {
    slug: "dlya-salona-krasoty",
    path: "/dlya-salona-krasoty",
    locale: "ru",
    navLabel: "Для салона красоты",
    meta: {
      title: "Программа и CRM для салона красоты и мастеров в ПМР | DniestrCRM",
      description:
        "Простой журнал записи клиентов для салонов красоты, парикмахерских, барбершопов и мастеров маникюра в Приднестровье (Тирасполь, Бендеры, Рыбница). Без тетради и Excel. 14 дней бесплатно.",
      keywords: [
        "программа для салона красоты пмр",
        "crm для салона красоты тирасполь",
        "журнал записи клиентов маникюр приднестровье",
        "программа для барбершопа бендеры",
        "запись клиентов для мастера пмр",
      ],
      alternates: {
        "ru-MD": `${SITE_URL}/dlya-salona-krasoty`,
        "x-default": `${SITE_URL}/dlya-salona-krasoty`,
      },
    },
    breadcrumbHome: "Главная",
    breadcrumbCurrent: "Для салона красоты и мастеров",
    hero: {
      badge: "Для салонов, барбершопов и мастеров ПМР",
      title: "Журнал записи для салона красоты —",
      titleHighlight: "вместо бумажной тетради",
      subtitle:
        "Удобная программа и CRM для парикмахеров, мастеров маникюра, бровистов, лэшмейкеров и салонов в Тирасполе, Бендерах, Рыбнице и по всему Приднестровью. Все записи, цены и постоянные клиенты всегда под рукой в телефоне.",
      primaryCta: "Попробовать 14 дней бесплатно",
      secondaryCta: "Войти в кабинет",
    },
    preview: {
      title: "Расписание салона на день",
      badge: "Пример записи",
      stats: [
        { label: "Записей сегодня", value: "11" },
        { label: "Постоянных клиентов", value: "184" },
        { label: "Выручка за день", value: "1 640" },
      ],
      rowsTitle: "Ближайшие визиты клиентов",
      rows: [
        { primary: "10:00 · Анна К.", secondary: "Комби-маникюр + гель-лак", meta: "Заметка: любит нюд", status: "Выполнено", tone: "emerald" },
        { primary: "12:30 · Дмитрий В.", secondary: "Мужская стрижка и борода", meta: "Постоянный клиент", status: "В работе", tone: "indigo" },
        { primary: "15:00 · Елена М.", secondary: "Окрашивание и укладка", meta: "Подтверждено в Viber", status: "Запланировано", tone: "muted" },
      ],
    },
    compare: {
      title: "Зачем салону переходить с тетради и переписок",
      subtitle:
        "Когда клиенты записываются через Viber, Telegram и Instagram, легко забыть перенести визит или потерять заметку о любимом цвете или процедуре.",
      leftTitle: "Когда записи в тетради и мессенджерах",
      leftItems: [
        "Накладки по времени, когда записали двух клиенток на один час",
        "Переписки с просьбой «перенеси на пятницу» теряются в чате",
        "Непонятно, сколько денег принёс каждый день и какая услуга самая популярная",
        "При смене администратора или мастера контакты клиентов теряются",
      ],
      rightTitle: "Когда салон работает в DniestrCRM",
      rightItems: [
        "Чёткое расписание по дате и времени с удобным поиском по клиенту и услуге",
        "Карточка каждой клиентки с телефоном и личным комментарием",
        "Готовый прайс-лист: цена процедуры подставляется сама при оформлении",
        "Отдельные логины для мастеров и отчёт по выручке за месяц в Excel",
      ],
    },
    workflows: {
      eyebrow: "Сценарии для бьюти-сферы",
      title: "Подойдёт и одному мастеру, и салону с командой",
      items: [
        {
          title: "Прайс процедур один раз",
          description: "Задайте список услуг (стрижка, маникюр, педикюр, брови, ресницы, уход) и цены — дальше выбираете их в один клик.",
        },
        {
          title: "Комментарии по клиентам",
          description: "Запоминайте нюансы: формулу краски, форму бровей, аллергии или предпочтения по времени визита.",
        },
        {
          title: "Команда мастеров и администратор",
          description: "На тарифе Basic можно подключить до 5 сотрудников, а на Pro — без ограничений. Каждый заходит под своим логином.",
        },
        {
          title: "Итоги месяца за 5 секунд",
          description: "В конце месяца скачиваете Excel-отчёт: выручка, выполненные визиты и популярность каждой услуги.",
        },
      ],
    },
    faq: {
      title: "Вопросы от салонов красоты и мастеров",
      items: [
        {
          question: "Подойдёт ли программа одному мастеру маникюра или парикмахеру?",
          answer:
            "Да. Даже если вы работаете на себя, удобно вести расписание, хранить телефоны клиенток, заметки по процедурам и видеть доход за месяц.",
        },
        {
          question: "Нужно ли покупать специальный компьютер или программу?",
          answer:
            "Нет. Всё работает прямо в браузере со смартфона, планшета или ноутбука.",
        },
        {
          question: "Сколько стоит после 14 дней?",
          answer:
            "Первые 14 дней на тарифе Free — бесплатно. Стоимость тарифов Basic и Pro уточняется индивидуально по почте gera.gde.dom@list.ru.",
        },
        {
          question: "Могут ли записи вести на русском и румынском языках?",
          answer:
            "Да. Интерфейс переключается между RU, RO и EN в один клик на любой странице.",
        },
      ],
    },
    relatedTitle: "Другие решения DniestrCRM",
    relatedSlugs: ["crm-pmr", "dlya-avtoservisa", "ro-crm-pridnestrovie"],
    footerNote: "DniestrCRM — простой журнал записи и CRM для салонов красоты в ПМР.",
  },

  "dlya-avtoservisa": {
    slug: "dlya-avtoservisa",
    path: "/dlya-avtoservisa",
    locale: "ru",
    navLabel: "Для автосервиса (СТО)",
    meta: {
      title: "CRM и учёт заказов для автосервиса (СТО) в ПМР | DniestrCRM",
      description:
        "Простой учёт заказ-нарядов, клиентов и услуг для СТО, автосервисов, шиномонтажа и детейлинга в Приднестровье (Тирасполь, Бендеры, Рыбница). Автоподсчёт суммы и отчёты Excel. 14 дней бесплатно.",
      keywords: [
        "программа для автосервиса пмр",
        "crm для сто приднестровье",
        "учет заказов сто тирасполь",
        "программа для шиномонтажа бендеры",
        "заказ наряд онлайн пмр",
      ],
      alternates: {
        "ru-MD": `${SITE_URL}/dlya-avtoservisa`,
        "x-default": `${SITE_URL}/dlya-avtoservisa`,
      },
    },
    breadcrumbHome: "Главная",
    breadcrumbCurrent: "Для автосервиса и СТО",
    hero: {
      badge: "Для СТО, шиномонтажа и детейлинга ПМР",
      title: "Учёт заказов и клиентов для СТО —",
      titleHighlight: "без бумажных блокнотов",
      subtitle:
        "Собирайте заказ из нескольких работ с автоматическим расчётом суммы, контролируйте статус ремонта («Запланировано», «В работе», «Выполнено») и ведите историю клиентов вашего автосервиса в Приднестровье.",
      primaryCta: "Попробовать 14 дней бесплатно",
      secondaryCta: "Войти в кабинет",
    },
    preview: {
      title: "Пример заказа в автосервисе",
      badge: "Автоподсчёт суммы",
      stats: [
        { label: "Машин в работе", value: "6" },
        { label: "Выполнено за месяц", value: "74" },
        { label: "Средний чек", value: "420" },
      ],
      rowsTitle: "Состав заказа #A48F21 (Иван С.)",
      rows: [
        { primary: "Компьютерная диагностика", secondary: "Количество: 1 × 150", meta: "Готово", status: "Выполнено", tone: "emerald" },
        { primary: "Замена масла и фильтра", secondary: "Количество: 1 × 220", meta: "Мастер: Андрей", status: "В работе", tone: "indigo" },
        { primary: "Проверка ходовой части", secondary: "Количество: 1 × 180", meta: "Ожидает подъёмник", status: "Запланировано", tone: "muted" },
      ],
      summaryLabel: "Итоговая сумма заказа",
      summaryValue: "550.00",
    },
    compare: {
      title: "Почему автосервису удобно вести всё в одном месте",
      subtitle:
        "Когда в боксе несколько машин и пара мастеров, важно сразу видеть: что уже сделано, сколько посчитано клиенту и какая реальная выручка за месяц.",
      leftTitle: "Без системы учёта",
      leftItems: [
        "Работы записываются на листочках, которые теряются или пачкаются",
        "Суммы приходится каждый раз пересчитывать на калькуляторе",
        "Невозможно быстро вспомнить, когда клиент приезжал и что менялось",
        "В конце месяца непонятно, сколько реально заработал сервис",
      ],
      rightTitle: "С DniestrCRM на СТО",
      rightItems: [
        "Один заказ включает сколько угодно услуг с автоматическим подсчётом итога",
        "Понятные статусы каждого заказа и фильтр по текущим работам",
        "Быстрый поиск клиента по имени или номеру телефона + поле для комментария (марка/госномер)",
        "Выгрузка ежемесячного отчёта в Excel (.xlsx) одним нажатием",
      ],
    },
    workflows: {
      eyebrow: "Как используют автосервисы",
      title: "Всё для ежедневной работы бокса и приёмки",
      items: [
        {
          title: "Прайс работ и услуг",
          description: "Занесите типовые работы (замена масла, диагностика, развал, шиномонтаж, полировка) и быстро добавляйте их в заказ.",
        },
        {
          title: "Заметки по автомобилю",
          description: "В комментарии к клиенту или заказу удобно указывать марку, модель, госномер и рекомендации на следующий визит.",
        },
        {
          title: "Разные аккаунты для мастеров",
          description: "Администратор принимает заказ, а мастера видят актуальный список работ и меняют статусы прямо с телефона.",
        },
        {
          title: "Честная сводка выручки",
          description: "На главной сразу видно количество выполненных заказов и выручку, а подробная таблица скачивается в Excel.",
        },
      ],
    },
    faq: {
      title: "Частые вопросы от автосервисов и СТО",
      items: [
        {
          question: "Можно ли добавить несколько услуг в один заказ?",
          answer:
            "Да. При создании заказа вы выбираете сколько угодно услуг из вашего каталога и указываете количество — итоговая сумма считается автоматически.",
        },
        {
          question: "Где записывать марку автомобиля и госномер?",
          answer:
            "В поле «Комментарий» у клиента или в описании заказа — при поиске всё легко находится.",
        },
        {
          question: "Сколько человек из команды может работать?",
          answer:
            "На тарифе Free (14 дней) — до 2 сотрудников, на Basic — до 5, на Pro — без ограничений.",
        },
        {
          question: "Как продлить доступ после 2 недель?",
          answer:
            "Просто напишите на gera.gde.dom@list.ru — все ваши заказы и клиенты сохраняются.",
        },
      ],
    },
    relatedTitle: "Другие решения DniestrCRM",
    relatedSlugs: ["crm-pmr", "dlya-salona-krasoty", "ro-crm-pridnestrovie"],
    footerNote: "DniestrCRM — учёт заказов и клиентов для автосервисов и СТО в ПМР.",
  },

  "ro-crm-pridnestrovie": {
    slug: "ro-crm-pridnestrovie",
    path: "/ro/crm-pridnestrovie",
    locale: "ro",
    navLabel: "CRM Pridnestrovie",
    meta: {
      title: "CRM simplu pentru afaceri din Pridnestrovie — Tiraspol, Bender, Rîbnița | DniestrCRM",
      description:
        "Program și CRM simplu cu casă pentru afaceri mici din Pridnestrovie (Tiraspol, Bender, Rîbnița, Dubăsari, Slobozia, Camenca): evidență clienți, programări, comenzi, ture de casă, retururi și rapoarte Excel. 14 zile gratuit.",
      keywords: [
        "crm pridnestrovie",
        "evidenta clienti pridnestrovie",
        "program programari tiraspol",
        "program comenzi bender ribnita",
        "crm simplu afaceri mici",
        "casa si ture de casa pridnestrovie",
      ],
      alternates: {
        "ru-MD": `${SITE_URL}/crm-pmr`,
        "ro-MD": `${SITE_URL}/ro/crm-pridnestrovie`,
        "x-default": `${SITE_URL}/crm-pmr`,
      },
    },
    breadcrumbHome: "Acasă",
    breadcrumbCurrent: "CRM Pridnestrovie",
    hero: {
      badge: "CRM pentru Pridnestrovie · 14 zile gratuit",
      title: "CRM simplu pentru afaceri din Pridnestrovie —",
      titleHighlight: "fără caiet, fără Excel, fără complicații",
      subtitle:
        "Creat pentru companii mici și specialiști din Tiraspol, Bender, Rîbnița, Dubăsari, Slobozia, Grigoriopol, Camenca și Dnestrovsc. Clienți, programări, comenzi, echipă și rapoarte lunare Excel într-un singur loc.",
      primaryCta: "Încearcă 14 zile gratuit",
      secondaryCta: "Autentificare",
    },
    preview: {
      title: "Panou de lucru pentru companie",
      badge: "RO / RU / EN",
      stats: [
        { label: "Clienți", value: "312" },
        { label: "Comenzi / lună", value: "86" },
        { label: "Programări azi", value: "9" },
      ],
      rowsTitle: "Activitate recentă",
      rows: [
        { primary: "Salon · Tiraspol", secondary: "Manichiură + ojă semipermanentă", meta: "Azi, 14:30", status: "Programat", tone: "muted" },
        { primary: "Service auto · Bender", secondary: "Diagnoză + schimb ulei", meta: "Azi, 16:00", status: "În lucru", tone: "indigo" },
        { primary: "Atelier · Rîbnița", secondary: "Comandă finalizată", meta: "Ieri, 11:20", status: "Finalizat", tone: "emerald" },
      ],
    },
    compare: {
      title: "De ce o soluție simplă locală e mai bună decât sistemele greoaie",
      subtitle:
        "Majoritatea platformelor CRM sunt făcute pentru corporații mari și au zeci de meniuri inutile. DniestrCRM îți oferă exact ce folosești zilnic.",
      leftTitle: "Ce încurcă la sistemele complicate și caiet",
      leftItems: [
        "Zeci de funcții inutile și configurări care cer săptămâni de învățare",
        "Programări pierdute prin Viber, Telegram și notițe pe hârtie",
        "Calcul manual al încasărilor la sfârșit de lună",
        "Lipsa comutării rapide între română, rusă și engleză",
      ],
      rightTitle: "Cum lucrezi cu DniestrCRM",
      rightItems: [
        "Doar secțiunile utile: clienți, servicii/produse, programări, comenzi, ture de casă, retururi, rapoarte X/Z și Excel",
        "Start în 1 minut și 14 zile gratuit fără card bancar",
        "Interfață clară în RO, RU și EN pe telefon și calculator",
        "Planuri clare Free / Basic / Pro — prețul se discută pe email la gera.gde.dom@list.ru",
      ],
    },
    workflows: {
      eyebrow: "Ce primești",
      title: "Totul pregătit pentru lucrul zilnic al echipei",
      items: [
        {
          title: "Date izolate și protejate",
          description: "Fiecare companie are baza ei separată. Parolele sunt protejate prin hash BCrypt.",
        },
        {
          title: "Direct în browser",
          description: "Nu trebuie să instalezi nimic — deschizi de pe telefon, tabletă sau laptop.",
        },
        {
          title: "Planuri transparente",
          description: "Free (14 zile), Basic (până la 5 angajați) și Pro (nelimitat). Prețurile se confirmă pe email.",
        },
        {
          title: "Rapoarte Excel lunare",
          description: "Descarci veniturile, comenzile și activitatea clienților în format .xlsx printr-un singur click.",
        },
      ],
    },
    faq: {
      title: "Întrebări frecvente despre CRM în Pridnestrovie",
      items: [
        {
          question: "Funcționează în Tiraspol, Bender, Rîbnița și alte orașe?",
          answer:
            "Da. Funcționează online din orice browser pentru firme și meșteri din Tiraspol, Bender, Rîbnița, Dubăsari, Slobozia, Grigoriopol, Camenca și Dnestrovsc.",
        },
        {
          question: "Este gratuit la început?",
          answer:
            "Da. După înregistrare primești 14 zile gratuite pe planul Free. Pentru prelungire sau upgrade scrie la gera.gde.dom@list.ru.",
        },
        {
          question: "Pot adăuga angajați?",
          answer:
            "Da. Free include până la 2 angajați, Basic până la 5, iar Pro nelimitat.",
        },
        {
          question: "Este disponibil în română și rusă?",
          answer:
            "Da. Poți schimba instant între RO, RU și EN în orice pagină.",
        },
      ],
    },
    relatedTitle: "Alte pagini utile (RU)",
    relatedSlugs: ["crm-pmr", "dlya-salona-krasoty", "dlya-avtoservisa"],
    footerNote: "DniestrCRM — CRM simplu și evidență clienți pentru Pridnestrovie.",
  },
}

export function buildSeoPageMetadata(slug: SeoPageSlug): Metadata {
  const page = SEO_PAGES[slug]
  const meta = LOCALE_META[page.locale]
  const canonicalUrl = `${SITE_URL}${page.path}`

  return {
    metadataBase: new URL(SITE_URL),
    title: {
      absolute: page.meta.title,
    },
    description: page.meta.description,
    keywords: page.meta.keywords,
    alternates: {
      canonical: canonicalUrl,
      ...(page.meta.alternates ? { languages: page.meta.alternates } : {}),
    },
    openGraph: {
      type: "website",
      locale: meta.ogLocale,
      url: canonicalUrl,
      siteName: "DniestrCRM",
      title: page.meta.title,
      description: page.meta.description,
    },
    twitter: {
      card: "summary_large_image",
      title: page.meta.title,
      description: page.meta.description,
    },
    robots: {
      index: true,
      follow: true,
    },
    other: {
      "geo.region": "MD",
      "geo.placename": "Pridnestrovie, Tiraspol, Bender, Ribnita",
      contact: CONTACT_EMAIL,
    },
  }
}

export function buildSeoPageJsonLd(slug: SeoPageSlug) {
  const page = SEO_PAGES[slug]
  const meta = LOCALE_META[page.locale]
  const pageUrl = `${SITE_URL}${page.path}`

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: page.breadcrumbHome,
            item: `${SITE_URL}${meta.landingPath}`,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: page.breadcrumbCurrent,
            item: pageUrl,
          },
        ],
      },
      {
        "@type": "SoftwareApplication",
        name: "DniestrCRM",
        url: pageUrl,
        applicationCategory: "BusinessApplication",
        operatingSystem: "Web",
        inLanguage: meta.htmlLang,
        description: page.meta.description,
        offers: {
          "@type": "Offer",
          price: "0",
          priceCurrency: "USD",
          description: "14-day free trial",
        },
        provider: { "@id": `${SITE_URL}/#organization` },
      },
      {
        "@type": "FAQPage",
        inLanguage: meta.htmlLang,
        mainEntity: page.faq.items.map((item) => ({
          "@type": "Question",
          name: item.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: item.answer,
          },
        })),
      },
    ],
  }
}
