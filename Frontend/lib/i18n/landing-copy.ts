import type { Locale } from "./config"

export interface LandingCopy {
  brandName: string
  meta: {
    title: string
    description: string
    keywords: string[]
    ogTitle: string
    ogDescription: string
  }
  nav: {
    features: string
    whoFor: string
    howItWorks: string
    trial: string
    faq: string
    login: string
    register: string
    dashboard: string
    menuLabel: string
  }
  hero: {
    badge: string
    title: string
    titleHighlight: string
    subtitle: string
    ctaPrimary: string
    ctaSecondary: string
    ctaDashboard: string
    trustItems: string[]
  }
  preview: {
    windowTitle: string
    sidebarItems: string[]
    stats: { label: string; value: string; delta: string }[]
    upcomingTitle: string
    appointments: { time: string; client: string; service: string; status: string }[]
    exportBadge: string
  }
  painCompare: {
    eyebrow: string
    title: string
    subtitle: string
    beforeTitle: string
    beforeItems: string[]
    afterTitle: string
    afterItems: string[]
  }
  features: {
    eyebrow: string
    title: string
    items: { title: string; description: string }[]
  }
  niches: {
    eyebrow: string
    title: string
    subtitle: string
    items: { title: string; examples: string }[]
  }
  howItWorks: {
    eyebrow: string
    title: string
    steps: { step: string; title: string; description: string }[]
  }
  region: {
    eyebrow: string
    title: string
    subtitle: string
    citiesLabel: string
    cities: string[]
    note: string
  }
  trial: {
    eyebrow: string
    title: string
    subtitle: string
    cardBadge: string
    cardTitle: string
    priceValue: string
    priceSub: string
    included: string[]
    cta: string
    afterTitle: string
    afterText: string
    emailCta: string
    emailSubject: string
  }
  faq: {
    eyebrow: string
    title: string
    items: { question: string; answer: string }[]
  }
  footer: {
    tagline: string
    productTitle: string
    contactTitle: string
    contactNote: string
    languagesTitle: string
    rights: string
    createdBy: string
  }
}

export const LANDING_COPY: Record<Locale, LandingCopy> = {
  ru: {
    brandName: "DniestrCRM",
    meta: {
      title: "Учёт клиентов, записей и заказов онлайн — вместо тетради и Excel | Молдова и Приднестровье",
      description:
        "Простая программа для записи клиентов, учёта заказов, услуг и выручки для малого бизнеса в Молдове и Приднестровье (Тирасполь, Бендеры, Кишинёв, Бельцы, Рыбница). Понятна даже без слова CRM. 14 дней бесплатно.",
      keywords: [
        "учет клиентов и заказов",
        "программа для записи клиентов",
        "чем заменить тетрадь для записей",
        "как вести базу клиентов без excel",
        "онлайн журнал записи клиентов",
        "программа для салона красоты тирасполь",
        "программа для автосервиса сто приднестровье",
        "учет клиентов молдова",
        "учет клиентов приднестровье",
        "запись клиентов кишинев",
        "программа для малого бизнеса бендеры",
        "журнал заказов рыбница дубоссары",
        "crm для малого бизнеса молдова",
        "crm тирасполь кишинев",
        "простой учет услуг и доходов",
        "отчет по выручке в excel",
        "расписание записей для мастеров",
        "база клиентов онлайн бесплатно 2 недели",
      ],
      ogTitle: "Учёт клиентов, записей и заказов — вместо тетради и Excel",
      ogDescription:
        "Понятный сервис для малого бизнеса в Молдове и Приднестровье: записи, заказы, база клиентов, сотрудники и отчёты за месяц. 2 недели бесплатно.",
    },
    nav: {
      features: "Возможности",
      whoFor: "Кому подойдёт",
      howItWorks: "Как начать",
      trial: "Пробный период",
      faq: "Вопросы",
      login: "Войти",
      register: "Начать бесплатно",
      dashboard: "Открыть кабинет",
      menuLabel: "Открыть меню",
    },
    hero: {
      badge: "Молдова и Приднестровье · 14 дней бесплатно",
      title: "Клиенты, записи и заказы —",
      titleHighlight: "вместо тетради и Excel",
      subtitle:
        "Не нужно разбираться, что такое CRM. Это простой онлайн-журнал, где всегда видно, кто записан, какой заказ в работе, сколько стоила услуга и какая выручка за месяц.",
      ctaPrimary: "Попробовать 2 недели бесплатно",
      ctaSecondary: "Войти в кабинет",
      ctaDashboard: "Перейти в кабинет",
      trustItems: [
        "Без банковской карты",
        "Работает на русском, румынском и английском",
        "Данные не удаляются",
      ],
    },
    preview: {
      windowTitle: "Онлайн-журнал бизнеса — обзор дня",
      sidebarItems: ["Обзор", "Клиенты", "Сотрудники", "Заказы", "Записи", "Услуги", "Отчёты"],
      stats: [
        { label: "Клиенты в базе", value: "248", delta: "+18 за месяц" },
        { label: "Заказы в работе", value: "14", delta: "3 на сегодня" },
        { label: "Записи сегодня", value: "9", delta: "След. в 14:30" },
        { label: "Выручка", value: "4 820", delta: "Отчёт в Excel" },
      ],
      upcomingTitle: "Ближайшие записи и заказы",
      appointments: [
        { time: "14:30", client: "Елена Морарь", service: "Маникюр + покрытие", status: "Запланировано" },
        { time: "16:00", client: "Андрей Попов", service: "Диагностика и замена масла", status: "В работе" },
        { time: "17:15", client: "Мария Кожокару", service: "Стрижка и укладка", status: "Завершено" },
      ],
      exportBadge: "Выгрузка отчёта за месяц (.xlsx)",
    },
    painCompare: {
      eyebrow: "Без сложных терминов",
      title: "Зачем уходить от блокнота, переписок и таблиц",
      subtitle:
        "Большинство владельцев бизнеса просто устают искать номер клиента в Viber, вспоминать цену услуги или пересчитывать кассу в конце месяца.",
      beforeTitle: "Как обычно бывает сейчас",
      beforeItems: [
        "Записи в бумажной тетради теряются, зачёркиваются и путаются",
        "Клиенты в Viber, Telegram, Instagram и контактах телефона — ничего не найти",
        "Непонятно, какой заказ уже выполнен, а какой ещё ждёт оплаты",
        "В конце месяца приходится часами считать выручку на калькуляторе",
      ],
      afterTitle: "Как становится с DniestrCRM",
      afterItems: [
        "Все записи и заказы в одном чистом расписании — видно с телефона и компьютера",
        "Единая база клиентов: имя, телефон, почта и заметки под рукой",
        "Статусы каждого заказа: «Запланировано», «В работе», «Выполнено», «Отменено»",
        "Готовый отчёт за любой месяц скачивается в Excel одним нажатием",
      ],
    },
    features: {
      eyebrow: "Всё самое нужное",
      title: "Ничего лишнего — только то, что экономит время каждый день",
      items: [
        {
          title: "База клиентов",
          description: "Храните телефоны, email, историю обращений и личные заметки. Поиск по имени или номеру работает мгновенно.",
        },
        {
          title: "Журнал записей",
          description: "Записывайте клиентов на точную дату и время, указывайте услугу, комментарий и меняйте статус визита.",
        },
        {
          title: "Учёт заказов",
          description: "Собирайте заказ из нескольких услуг с автоматическим подсчётом суммы. Контролируйте выполнение от старта до закрытия.",
        },
        {
          title: "Каталог услуг и цен",
          description: "Создайте свой прайс-лист один раз — при оформлении заказа или записи цены подставятся сами.",
        },
        {
          title: "Доступы для сотрудников",
          description: "Отдельный вход для мастеров, менеджеров и администраторов. У каждого свой кабинет внутри вашей компании.",
        },
        {
          title: "Отчёты в Excel",
          description: "Выберите месяц и год и скачайте таблицу с выручкой, выполненными заказами, записями и активностью клиентов.",
        },
      ],
    },
    niches: {
      eyebrow: "Для кого подходит",
      title: "Сделано для реального малого бизнеса и частных мастеров",
      subtitle:
        "Если вы работаете с клиентами по записи или выполняете заказы — сервис подойдёт вам с первого дня без обучения.",
      items: [
        {
          title: "Салоны красоты и мастера",
          examples: "Парикмахерские, барбершопы, маникюр, брови, ресницы, косметология",
        },
        {
          title: "Автосервисы и детейлинг",
          examples: "СТО, шиномонтаж, автомойки, электрики, кузовной ремонт",
        },
        {
          title: "Ремонт и выездные услуги",
          examples: "Ремонт телефонов и техники, кондиционеры, сантехники, клининг",
        },
        {
          title: "Медицина и консультации",
          examples: "Стоматологии, частные врачи, массажисты, психологи, юристы",
        },
        {
          title: "Обучение и студии",
          examples: "Репетиторы, языковые школы, фитнес-тренеры, фотостудии",
        },
        {
          title: "Локальные мастерские",
          examples: "Ателье, химчистки, типографии, мебель и изделия на заказ",
        },
      ],
    },
    howItWorks: {
      eyebrow: "Быстрый старт",
      title: "Запустите за 3 минуты без программистов",
      steps: [
        {
          step: "01",
          title: "Зарегистрируйте компанию",
          description: "Укажите название, город, почту и пароль — доступ откроется сразу на 14 дней бесплатно.",
        },
        {
          step: "02",
          title: "Добавьте услуги и команду",
          description: "Внесите ваши услуги с ценами и при необходимости создайте аккаунты для сотрудников.",
        },
        {
          step: "03",
          title: "Ведите записи и считайте выручку",
          description: "Записывайте клиентов, отмечайте статусы заказов и выгружайте ежемесячный отчёт в Excel.",
        },
      ],
    },
    region: {
      eyebrow: "Региональный сервис",
      title: "Создано для бизнеса в Молдове и Приднестровье",
      subtitle:
        "Интерфейс сразу доступен на русском, румынском и английском языках. Переключайтесь в один клик в любой части сайта и личного кабинета.",
      citiesLabel: "Удобно для компаний и мастеров из городов:",
      cities: [
        "Тирасполь",
        "Бендеры",
        "Кишинёв",
        "Бельцы",
        "Рыбница",
        "Дубоссары",
        "Слободзея",
        "Кагул",
        "Орхей",
        "Комрат",
        "Днестровск",
        "Григориополь",
      ],
      note: "Не нужно ничего устанавливать — работает прямо в браузере на телефоне, планшете и компьютере.",
    },
    trial: {
      eyebrow: "Простые условия",
      title: "2 недели бесплатного использования",
      subtitle:
        "Попробуйте систему в реальной работе со своими клиентами и заказами. Никаких скрытых списаний и привязки карты.",
      cardBadge: "Полный доступ на 14 дней",
      cardTitle: "Пробный период для компании",
      priceValue: "0",
      priceSub: "первые 14 дней после регистрации",
      included: [
        "2 недели полноценной работы без ограничений",
        "Неограниченное количество клиентов и услуг",
        "Учёт заказов, записей и статусов",
        "Отдельные аккаунты для сотрудников",
        "Выгрузка ежемесячных отчётов в Excel",
        "Переключение языка: RU / RO / EN",
      ],
      cta: "Создать аккаунт и начать 14 дней бесплатно",
      afterTitle: "Что происходит после 2 недель?",
      afterText:
        "Ваши данные сохраняются — доступ к просмотру остаётся. Чтобы продлить работу и обсудить условия подключения для вашей компании, просто напишите нам на почту:",
      emailCta: "Написать на gera.gde.dom@list.ru",
      emailSubject: "Продление доступа к DniestrCRM",
    },
    faq: {
      eyebrow: "Частые вопросы",
      title: "Отвечаем простыми словами",
      items: [
        {
          question: "Что такое CRM и нужно ли мне разбираться в этом слове?",
          answer:
            "Не нужно. Простыми словами — это удобная электронная тетрадь для бизнеса: список клиентов, календарь записей, заказы с ценами и отчёт по выручке за месяц в одном месте.",
        },
        {
          question: "Чем это лучше обычной тетради или таблицы Excel?",
          answer:
            "Записи не теряются, клиент находится за секунду по имени или телефону, сумма заказа считается сама, сотрудники видят общую картину, а отчёт за месяц скачивается в Excel одним нажатием.",
        },
        {
          question: "Работает ли сервис в Тирасполе, Бендерах, Кишинёве и по всей Молдове?",
          answer:
            "Да. Сервис работает онлайн в любом браузере и подходит для бизнеса в Приднестровье и Молдове. Доступны русский, румынский и английский языки.",
        },
        {
          question: "Сколько длится бесплатный период и что делать потом?",
          answer:
            "После регистрации ваша компания получает 14 дней (2 недели) бесплатного использования. Чтобы продолжить пользоваться после окончания пробного периода, напишите на gera.gde.dom@list.ru.",
        },
        {
          question: "Удалятся ли мои клиенты и заказы?",
          answer:
            "Нет. Это не демо-версия: все добавленные клиенты, услуги, записи и заказы сохраняются в базе вашей компании и изолированы от других компаний.",
        },
        {
          question: "Можно ли подключить сотрудников?",
          answer:
            "Да. Владелец компании может создавать отдельные учётные записи для сотрудников и менять их роли (Сотрудник или Администратор).",
        },
        {
          question: "Нужно ли устанавливать программу на компьютер?",
          answer:
            "Нет, ничего скачивать не нужно. Сайт открывается с компьютера, ноутбука, планшета или смартфона.",
        },
      ],
    },
    footer: {
      tagline: "Простой учёт клиентов, записей и заказов для бизнеса в Молдове и Приднестровье.",
      productTitle: "Разделы",
      contactTitle: "Продление и связь",
      contactNote: "После 2 недель пробного периода напишите нам для продления доступа:",
      languagesTitle: "Язык",
      rights: "© 2026 DniestrCRM. Все права защищены.",
      createdBy: "Автор проекта",
    },
  },

  ro: {
    brandName: "DniestrCRM",
    meta: {
      title: "Evidență clienți, programări și comenzi online — în loc de caiet și Excel | Moldova și Pridnestrovie",
      description:
        "Program simplu pentru programări clienți, comenzi, servicii și raport lunar de venituri pentru afaceri mici din Moldova și Pridnestrovie (Chișinău, Bălți, Tiraspol, Bender, Rîbnița). Ușor de folosit fără cunoștințe CRM. 14 zile gratuit.",
      keywords: [
        "evidenta clienti si comenzi moldova",
        "program programari clienti chisinau",
        "cum sa inlocuiesti caietul de programari",
        "agenda online clienti fara excel",
        "program pentru salon de frumusete chisinau",
        "program pentru service auto moldova",
        "gestionare clienti balti cahul orhei",
        "evidenta servicii si venituri firma mica",
        "raport lunar excel afacere",
        "crm simplu moldova",
        "crm chisinau tiraspol",
        "aplicatie programari online romania moldova",
        "program pentru mesteri si saloane",
        "baza de date clienti online gratuit 2 saptamani",
      ],
      ogTitle: "Evidență clienți, programări și comenzi — în loc de caiet și Excel",
      ogDescription:
        "Serviciu simplu pentru afaceri mici din Moldova și Pridnestrovie: clienți, programări, comenzi, angajați și rapoarte Excel. 2 săptămâni gratuit.",
    },
    nav: {
      features: "Funcționalități",
      whoFor: "Pentru cine",
      howItWorks: "Cum începi",
      trial: "Perioadă gratuită",
      faq: "Întrebări",
      login: "Autentificare",
      register: "Începe gratuit",
      dashboard: "Deschide panoul",
      menuLabel: "Deschide meniul",
    },
    hero: {
      badge: "Moldova și Pridnestrovie · 14 zile gratuit",
      title: "Clienți, programări și comenzi —",
      titleHighlight: "în loc de caiet și Excel",
      subtitle:
        "Nu trebuie să știi ce înseamnă CRM. Este o agendă online simplă în care vezi imediat cine este programat, ce comenzi sunt în lucru, cât costă serviciile și care este încasarea lunară.",
      ctaPrimary: "Încearcă 2 săptămâni gratuit",
      ctaSecondary: "Intră în cont",
      ctaDashboard: "Mergi la panou",
      trustItems: [
        "Fără card bancar",
        "Disponibil în română, rusă și engleză",
        "Datele tale nu se șterg",
      ],
    },
    preview: {
      windowTitle: "Agendă online pentru afacere — rezumatul zilei",
      sidebarItems: ["Panou", "Clienți", "Angajați", "Comenzi", "Programări", "Servicii", "Rapoarte"],
      stats: [
        { label: "Clienți în bază", value: "248", delta: "+18 luna aceasta" },
        { label: "Comenzi în lucru", value: "14", delta: "3 pentru azi" },
        { label: "Programări azi", value: "9", delta: "Următoarea la 14:30" },
        { label: "Încasări", value: "4 820", delta: "Raport în Excel" },
      ],
      upcomingTitle: "Programări și comenzi apropiate",
      appointments: [
        { time: "14:30", client: "Elena Morari", service: "Manichiură + ojă", status: "Programat" },
        { time: "16:00", client: "Andrei Popov", service: "Diagnoză și schimb ulei", status: "În lucru" },
        { time: "17:15", client: "Maria Cojocaru", service: "Tuns și aranjat", status: "Finalizat" },
      ],
      exportBadge: "Export raport lunar (.xlsx)",
    },
    painCompare: {
      eyebrow: "Fără termeni complicați",
      title: "De ce să renunți la caiet, mesaje și tabele împrăștiate",
      subtitle:
        "Mulți proprietari de afaceri mici pierd timp căutând numere în Viber, verificând prețuri sau adunând încasările la sfârșit de lună.",
      beforeTitle: "Cum se întâmplă de obicei acum",
      beforeItems: [
        "Programările scrise în caiet se șterg, se încurcă sau se pierd",
        "Contactele clienților sunt împrăștiate între Viber, Telegram, Instagram și telefon",
        "Nu este clar ce comandă este finalizată și ce urmează să fie executată",
        "La final de lună pierzi ore adunând sumele cu calculatorul",
      ],
      afterTitle: "Cum devine cu DniestrCRM",
      afterItems: [
        "Toate programările și comenzile într-un singur loc — vizibile de pe telefon și calculator",
        "Bază de clienți ordonată: nume, telefon, email și observații la un click",
        "Status clar pentru fiecare comandă: „Programat”, „În lucru”, „Finalizat”, „Anulat”",
        "Raport complet pentru orice lună, descărcat în Excel cu un singur click",
      ],
    },
    features: {
      eyebrow: "Tot ce contează",
      title: "Simplu și practic — doar instrumentele care îți economisesc timp",
      items: [
        {
          title: "Bază de clienți",
          description: "Păstrează numerele de telefon, emailul și notițele pentru fiecare client. Căutarea după nume sau telefon este instantanee.",
        },
        {
          title: "Agendă de programări",
          description: "Notează data și ora exactă, alege serviciul, adaugă comentarii și actualizează statusul vizitei.",
        },
        {
          title: "Evidența comenzilor",
          description: "Adaugă mai multe servicii într-o comandă cu calcul automat al totalului și urmărește stadiul până la finalizare.",
        },
        {
          title: "Catalog de servicii și prețuri",
          description: "Configurează lista de servicii o singură dată — prețurile se completează automat la fiecare comandă nouă.",
        },
        {
          title: "Conturi pentru angajați",
          description: "Acces separat pentru meșteri, administratori și manageri. Fiecare lucrează organizat în același spațiu al companiei.",
        },
        {
          title: "Rapoarte Excel",
          description: "Alege luna și anul și descarcă raportul cu venituri, comenzi, programări și activitatea clienților.",
        },
      ],
    },
    niches: {
      eyebrow: "Pentru cine este potrivit",
      title: "Creat pentru afaceri mici reale și specialiști independenți",
      subtitle:
        "Dacă lucrezi cu clienți pe bază de programare sau comenzi, începi din prima zi fără cursuri și configurări complicate.",
      items: [
        {
          title: "Saloane de frumusețe și frizerii",
          examples: "Coafură, barber shop, manichiură, gene, sprâncene, cosmetică",
        },
        {
          title: "Service auto și detailing",
          examples: "Reparații auto, vulcanizare, spălătorii auto, electricieni auto",
        },
        {
          title: "Reparații și servicii la domiciliu",
          examples: "Service telefoane și electrocasnice, climatizare, instalatori, curățenie",
        },
        {
          title: "Cabinete și consultații",
          examples: "Stomatologie, cabinete private, masaj, psihologie, consultanță",
        },
        {
          title: "Cursuri și studiouri",
          examples: "Meditatori, școli de limbi, antrenori fitness, studiouri foto",
        },
        {
          title: "Ateliere locale",
          examples: "Croitorie, curățătorie, tipografie, mobilă și comenzi personalizate",
        },
      ],
    },
    howItWorks: {
      eyebrow: "Start rapid",
      title: "Ești gata în 3 minute, fără programatori",
      steps: [
        {
          step: "01",
          title: "Înregistrează compania",
          description: "Introdu numele, orașul, emailul și parola — primești imediat 14 zile de utilizare gratuită.",
        },
        {
          step: "02",
          title: "Adaugă servicii și echipă",
          description: "Creează lista de servicii cu prețuri și adaugă conturi pentru angajați dacă este nevoie.",
        },
        {
          step: "03",
          title: "Gestionează programările și veniturile",
          description: "Notează clienții, schimbă statusul comenzilor și descarcă raportul lunar în Excel.",
        },
      ],
    },
    region: {
      eyebrow: "Serviciu regional",
      title: "Adaptat pentru afacerile din Moldova și Pridnestrovie",
      subtitle:
        "Interfața este disponibilă în română, rusă și engleză. Poți schimba limba cu un singur click pe orice pagină.",
      citiesLabel: "Potrivit pentru companii și specialiști din:",
      cities: [
        "Chișinău",
        "Bălți",
        "Tiraspol",
        "Bender",
        "Cahul",
        "Orhei",
        "Comrat",
        "Rîbnița",
        "Dubăsari",
        "Slobozia",
        "Ungheni",
        "Soroca",
      ],
      note: "Nu trebuie să instalezi nimic — funcționează direct în browser pe telefon, tabletă și calculator.",
    },
    trial: {
      eyebrow: "Condiții clare",
      title: "2 săptămâni de utilizare gratuită",
      subtitle:
        "Testează platforma cu clienții și comenzile tale reale. Fără card și fără plăți ascunse.",
      cardBadge: "Acces complet 14 zile",
      cardTitle: "Perioadă de probă pentru companie",
      priceValue: "0",
      priceSub: "primele 14 zile după înregistrare",
      included: [
        "2 săptămâni de acces complet",
        "Număr nelimitat de clienți și servicii",
        "Evidență comenzi, programări și statusuri",
        "Conturi separate pentru angajați",
        "Rapoarte lunare descărcabile în Excel",
        "Schimbare rapidă a limbii: RO / RU / EN",
      ],
      cta: "Creează cont — 14 zile gratuit",
      afterTitle: "Ce se întâmplă după cele 2 săptămâni?",
      afterText:
        "Datele tale rămân salvate și vizibile. Pentru a continua utilizarea și a prelungi accesul companiei tale, scrie-ne simplu pe email:",
      emailCta: "Scrie la gera.gde.dom@list.ru",
      emailSubject: "Prelungire acces DniestrCRM",
    },
    faq: {
      eyebrow: "Întrebări frecvente",
      title: "Răspunsuri clare, pe înțelesul tuturor",
      items: [
        {
          question: "Ce este un CRM și am nevoie să cunosc acest termen?",
          answer:
            "Nu. Pe scurt, este un caiet electronic inteligent pentru afacerea ta: lista clienților, agenda de programări, comenzile cu prețuri și raportul lunar de încasări într-un singur loc.",
        },
        {
          question: "Cu ce este mai bun decât un caiet sau Excel?",
          answer:
            "Datele nu se pierd, găsești orice client într-o secundă după nume sau telefon, totalul comenzii se calculează automat, iar raportul lunar se descarcă direct în Excel.",
        },
        {
          question: "Funcționează în Chișinău, Bălți, Tiraspol, Bender și toată Moldova?",
          answer:
            "Da. Funcționează online din orice browser pentru firmele și meșterii din Moldova și Pridnestrovie. Interfața este în română, rusă și engleză.",
        },
        {
          question: "Cât durează perioada gratuită și ce fac după?",
          answer:
            "Primești 14 zile (2 săptămâni) gratuit imediat după înregistrare. Pentru a prelungi accesul după această perioadă, scrie-ne la gera.gde.dom@list.ru.",
        },
        {
          question: "Se șterg clienții sau comenzile mele?",
          answer:
            "Nu. Aceasta nu este o versiune demo: toate datele adăugate sunt păstrate în siguranță și izolate pentru compania ta.",
        },
        {
          question: "Pot adăuga și angajați?",
          answer:
            "Da. Proprietarul companiei poate crea conturi pentru angajați și poate seta rolul fiecăruia (Angajat sau Administrator).",
        },
        {
          question: "Trebuie să instalez vreun program?",
          answer:
            "Nu. Aplicația funcționează direct în browser de pe telefon, tabletă sau laptop.",
        },
      ],
    },
    footer: {
      tagline: "Evidență simplă a clienților, programărilor și comenzilor pentru Moldova și Pridnestrovie.",
      productTitle: "Secțiuni",
      contactTitle: "Contact și prelungire",
      contactNote: "După cele 2 săptămâni gratuite, scrie-ne pentru prelungirea accesului:",
      languagesTitle: "Limbă",
      rights: "© 2026 DniestrCRM. Toate drepturile rezervate.",
      createdBy: "Autor",
    },
  },

  en: {
    brandName: "DniestrCRM",
    meta: {
      title: "Simple Client, Booking & Order Tracker — Replace Notebooks & Excel | Moldova & Pridnestrovie",
      description:
        "Easy online workspace for appointments, customer records, orders, services, and monthly Excel reports built for small businesses in Moldova and Pridnestrovie (Chisinau, Tiraspol, Bender, Balti, Ribnita). 14-day free trial.",
      keywords: [
        "client tracking app moldova",
        "appointment book alternative pridnestrovie",
        "replace notebook booking system",
        "simple order management small business",
        "excel alternative for client list",
        "salon booking software chisinau tiraspol",
        "auto repair order tracker moldova",
        "small business crm moldova",
        "crm tiraspol chisinau",
        "monthly revenue excel report app",
        "team appointment scheduler",
        "14 day free trial client manager",
      ],
      ogTitle: "Client, Booking & Order Tracker — Replace Notebooks & Excel",
      ogDescription:
        "Plain-language organizer for small businesses in Moldova & Pridnestrovie: clients, appointments, orders, staff accounts, and Excel reports. Free for 2 weeks.",
    },
    nav: {
      features: "Features",
      whoFor: "Who it's for",
      howItWorks: "How it works",
      trial: "Free trial",
      faq: "FAQ",
      login: "Log in",
      register: "Start free",
      dashboard: "Open dashboard",
      menuLabel: "Open menu",
    },
    hero: {
      badge: "Moldova & Pridnestrovie · 14 days free",
      title: "Clients, bookings, and orders —",
      titleHighlight: "instead of notebooks & Excel",
      subtitle:
        "You don't need to know what \"CRM\" means. It's a calm, simple online logbook where you always see who is booked, which orders are in progress, and what you earned this month.",
      ctaPrimary: "Try free for 2 weeks",
      ctaSecondary: "Log in",
      ctaDashboard: "Go to dashboard",
      trustItems: [
        "No credit card needed",
        "Switch between EN, RU, and RO anywhere",
        "Your data is never wiped",
      ],
    },
    preview: {
      windowTitle: "Daily business logbook — live overview",
      sidebarItems: ["Dashboard", "Clients", "Users", "Orders", "Appointments", "Services", "Reports"],
      stats: [
        { label: "Total Clients", value: "248", delta: "+18 this month" },
        { label: "Active Orders", value: "14", delta: "3 due today" },
        { label: "Appointments Today", value: "9", delta: "Next at 14:30" },
        { label: "Revenue", value: "4,820", delta: "Excel report ready" },
      ],
      upcomingTitle: "Upcoming appointments & orders",
      appointments: [
        { time: "14:30", client: "Elena Morari", service: "Manicure & polish", status: "Scheduled" },
        { time: "16:00", client: "Andrei Popov", service: "Diagnostics & oil change", status: "In Progress" },
        { time: "17:15", client: "Maria Cojocaru", service: "Haircut & styling", status: "Done" },
      ],
      exportBadge: "Monthly Excel export (.xlsx)",
    },
    painCompare: {
      eyebrow: "Plain & practical",
      title: "Why move away from paper notebooks and scattered chats",
      subtitle:
        "Most small business owners just get tired of digging through Viber chats, crossing out appointments, and adding up cash manually every month.",
      beforeTitle: "How it usually looks today",
      beforeItems: [
        "Appointments written in paper notebooks get lost or overwritten",
        "Client contacts live across Viber, Telegram, Instagram, and your phonebook",
        "Hard to tell which order is done and which still needs attention",
        "Hours spent at month-end recalculating revenue by hand",
      ],
      afterTitle: "How it feels with DniestrCRM",
      afterItems: [
        "Every booking and order in one clean schedule on phone and desktop",
        "Organized client list with name, phone, email, and notes",
        "Clear statuses: Scheduled, In Progress, Done, and Canceled",
        "Monthly Excel report downloaded in a single click",
      ],
    },
    features: {
      eyebrow: "Just the essentials",
      title: "No clutter — only tools that save time every day",
      items: [
        {
          title: "Client directory",
          description: "Store phone numbers, emails, and notes for every customer. Instant search by name or phone.",
        },
        {
          title: "Appointment schedule",
          description: "Book exact dates and times, attach a service and comment, and update visit statuses easily.",
        },
        {
          title: "Order tracking",
          description: "Combine multiple services in one order with automatic totals and full status tracking.",
        },
        {
          title: "Service catalog & prices",
          description: "Set up your services once — prices auto-fill whenever you create an order or booking.",
        },
        {
          title: "Employee accounts",
          description: "Give masters, managers, and admins separate logins inside your isolated company workspace.",
        },
        {
          title: "Monthly Excel reports",
          description: "Pick any month and year to download revenue, order counts, client stats, and appointment summaries.",
        },
      ],
    },
    niches: {
      eyebrow: "Built for local teams",
      title: "Made for real small businesses and solo specialists",
      subtitle:
        "If you take bookings or fulfill client orders, you can start using it on day one with zero training.",
      items: [
        {
          title: "Beauty salons & barbers",
          examples: "Haircuts, nails, brows, lashes, skincare studios",
        },
        {
          title: "Auto repair & detailing",
          examples: "Garages, tire shops, car washes, auto electricians",
        },
        {
          title: "Repair & home services",
          examples: "Phone & appliance repair, HVAC, plumbing, cleaning",
        },
        {
          title: "Clinics & consultations",
          examples: "Dentistry, private practices, massage, therapy, law",
        },
        {
          title: "Education & studios",
          examples: "Tutors, language schools, personal trainers, photo studios",
        },
        {
          title: "Local workshops",
          examples: "Tailoring, dry cleaning, print shops, custom furniture",
        },
      ],
    },
    howItWorks: {
      eyebrow: "Quick start",
      title: "Up and running in 3 minutes",
      steps: [
        {
          step: "01",
          title: "Register your company",
          description: "Enter your name, city, email, and password — get immediate 14-day full access.",
        },
        {
          step: "02",
          title: "Add services & team",
          description: "Create your price list and invite staff members with their own accounts.",
        },
        {
          step: "03",
          title: "Track work & export reports",
          description: "Manage bookings and orders daily, then download monthly Excel summaries.",
        },
      ],
    },
    region: {
      eyebrow: "Regional focus",
      title: "Designed for businesses in Moldova & Pridnestrovie",
      subtitle:
        "Built with instant English, Russian, and Romanian language switching on every page and inside the workspace.",
      citiesLabel: "Ideal for companies and specialists in:",
      cities: [
        "Chișinău",
        "Tiraspol",
        "Bender",
        "Bălți",
        "Rîbnița",
        "Dubăsari",
        "Slobozia",
        "Cahul",
        "Orhei",
        "Comrat",
        "Dnestrovsc",
        "Grigoriopol",
      ],
      note: "Nothing to install — runs right in the browser on phones, tablets, and computers.",
    },
    trial: {
      eyebrow: "Simple terms",
      title: "2 weeks completely free",
      subtitle:
        "Use it with your real customers, orders, and team. No credit card and no surprise charges.",
      cardBadge: "Full access for 14 days",
      cardTitle: "Company free trial",
      priceValue: "0",
      priceSub: "for the first 14 days after sign-up",
      included: [
        "14 full days of unrestricted access",
        "Unlimited clients and services",
        "Order, appointment, and status tracking",
        "Dedicated employee logins",
        "Monthly Excel report downloads",
        "Instant language switcher: EN / RU / RO",
      ],
      cta: "Create account — start 14 days free",
      afterTitle: "What happens after 2 weeks?",
      afterText:
        "Your data stays safe and readable. To extend your company's access after the trial period, just email us:",
      emailCta: "Email gera.gde.dom@list.ru",
      emailSubject: "Extend access to DniestrCRM",
    },
    faq: {
      eyebrow: "FAQ",
      title: "Clear answers in plain English",
      items: [
        {
          question: "What is a CRM, and do I even need to know that term?",
          answer:
            "Not at all. Think of it as a clean digital logbook for your business: client list, appointment calendar, orders with totals, and monthly revenue reports in one place.",
        },
        {
          question: "How is this better than a notebook or Excel?",
          answer:
            "Nothing gets lost, you can search any client in a second, order totals calculate automatically, your team shares one schedule, and monthly Excel reports take one click.",
        },
        {
          question: "Does it work across Moldova and Pridnestrovie?",
          answer:
            "Yes. It runs online in any browser and supports Russian, Romanian, and English everywhere in the app.",
        },
        {
          question: "How long is the free trial and what happens after?",
          answer:
            "Every newly registered company gets 14 days (2 weeks) of free access. To continue after two weeks, simply write to gera.gde.dom@list.ru.",
        },
        {
          question: "Will my data be erased?",
          answer:
            "No. There is no demo reset — your clients, orders, appointments, and services remain stored and isolated for your company.",
        },
        {
          question: "Can my employees have their own logins?",
          answer:
            "Yes. Company owners can add employee accounts and assign Employee or Admin roles.",
        },
        {
          question: "Do I need to install software?",
          answer:
            "No installation required. Use it on your phone, tablet, or desktop directly in the browser.",
        },
      ],
    },
    footer: {
      tagline: "Simple client, booking, and order management for Moldova & Pridnestrovie.",
      productTitle: "Sections",
      contactTitle: "Contact & renewal",
      contactNote: "After your 2-week trial, reach out by email to extend access:",
      languagesTitle: "Language",
      rights: "© 2026 DniestrCRM. All rights reserved.",
      createdBy: "Created by",
    },
  },
}
