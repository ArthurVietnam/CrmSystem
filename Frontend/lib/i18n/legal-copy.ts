import type { Locale } from "./config"

export interface LegalSection {
  title: string
  paragraphs: string[]
  bullets?: string[]
}

export interface LegalDocCopy {
  pageTitle: string
  metaDescription: string
  badge: string
  updatedLabel: string
  updatedDate: string
  intro: string
  sections: LegalSection[]
  contactTitle: string
  contactText: string
}

export interface LegalCopy {
  privacyLinkLabel: string
  termsLinkLabel: string
  otherDocPrivacyLabel: string
  otherDocTermsLabel: string
  backHomeLabel: string
  betaNotice: string
  sensitiveDataHint: string
  consentCheckbox: {
    prefix: string
    termsLabel: string
    middle: string
    privacyLabel: string
    suffix: string
    requiredError: string
  }
  cookieBanner: {
    title: string
    description: string
    privacyLink: string
    accept: string
    decline: string
    settingsLabel: string
    statusLabel: string
    statusGranted: string
    statusDenied: string
    statusUnset: string
    revokeButton: string
    enableButton: string
  }
  privacy: LegalDocCopy
  terms: LegalDocCopy
}

export const LEGAL_COPY: Record<Locale, LegalCopy> = {
  ru: {
    privacyLinkLabel: "Политика конфиденциальности",
    termsLinkLabel: "Условия использования",
    otherDocPrivacyLabel: "Политика конфиденциальности",
    otherDocTermsLabel: "Условия использования (оферта)",
    backHomeLabel: "На главную",
    betaNotice:
      "Бета-версия для ознакомления. Проект независимого разработчика (физлицо): оплаты на сайте не принимаются, банковские карты не запрашиваются, автосписаний нет.",
    sensitiveDataHint:
      "Не вносите в систему паспортные данные, IDNP, номера банковских карт, медицинские диагнозы и сведения о детях — используйте сервис только для базового рабочего учёта (имя, телефон, email, услуги и заказы).",
    consentCheckbox: {
      prefix: "Я принимаю",
      termsLabel: "Условия использования",
      middle: "и",
      privacyLabel: "Политику конфиденциальности",
      suffix: "и подтверждаю согласие на обработку моих учётных данных.",
      requiredError: "Чтобы зарегистрировать компанию, примите Условия использования и Политику конфиденциальности.",
    },
    cookieBanner: {
      title: "Файлы cookie и аналитика",
      description:
        "Мы используем необходимые cookie для входа и выбранного языка. Аналитику (PostHog EU) включаем только с вашего согласия — поля ввода и телефоны клиентов скрыты.",
      privacyLink: "Подробнее",
      accept: "Разрешить аналитику",
      decline: "Только необходимые",
      settingsLabel: "Настройки аналитики",
      statusLabel: "Текущий статус аналитики:",
      statusGranted: "разрешена",
      statusDenied: "отключена",
      statusUnset: "выбор ещё не сделан",
      revokeButton: "Отключить аналитику",
      enableButton: "Включить аналитику",
    },
    privacy: {
      pageTitle: "Политика конфиденциальности и обработки персональных данных",
      metaDescription:
        "Порядок сбора, хранения и защиты персональных данных в сервисе DniestrCRM в соответствии с Законом ПМР № 53-З-IV «О персональных данных».",
      badge: "Закон ПМР № 53-З-IV",
      updatedLabel: "Редакция от",
      updatedDate: "21 декабря 2026 г.",
      intro:
        "Настоящая Политика определяет порядок обработки и защиты персональных данных пользователей сервиса DniestrCRM (бета-версия для ознакомления, независимый проект физического лица), ориентированного на работу в Приднестровье, с учётом требований Закона ПМР от 16 апреля 2010 года № 53-З-IV «О персональных данных». Используя сервис или регистрируя учётную запись, вы подтверждаете, что ознакомились с данной Политикой.",
      sections: [
        {
          title: "1. Роли и ответственность при обработке данных",
          paragraphs: [
            "На текущем этапе сервис является некоммерческим тестовым (бета-) проектом независимого разработчика (физического лица): оплаты на сайте не принимаются, банковские карты не запрашиваются, автоматические списания отсутствуют. В отношении данных учётных записей компаний, их сотрудников и посетителей сайта разработчик выступает техническим владельцем площадки.",
            "В отношении баз клиентов, заказов, записей и комментариев, которые компания самостоятельно вносит внутрь своего кабинета, оператором персональных данных является сама компания. Сервис осуществляет техническое хранение исключительно по поручению компании; разработчик не просматривает, не продаёт и не передаёт клиентские базы компаний.",
          ],
        },
        {
          title: "2. Какие данные обрабатываются",
          paragraphs: [
            "Сервис предназначен только для базового рабочего учёта. В зависимости от сценария использования могут обрабатываться следующие категории данных:",
          ],
          bullets: [
            "Данные компании: название, город/адрес, email и пароль (хранится в виде хэша BCrypt).",
            "Данные сотрудников: имя, email, номер телефона, роль и пароль.",
            "Данные клиентов компании (вносятся компанией): имя, телефон, email, комментарий, сведения о записях и заказах.",
            "Технические данные: необходимые cookie (язык интерфейса, авторизация) и, только при вашем согласии, обезличенные события аналитики.",
            "Запрещено загружать: паспортные данные, IDNP, номера банковских карт, медицинские диагнозы, сведения о детях и иные особо чувствительные категории данных.",
          ],
        },
        {
          title: "3. Цели и основания обработки",
          paragraphs: ["Персональные данные обрабатываются строго для следующих целей:"],
          bullets: [
            "регистрация компании, аутентификация и предоставление 14-дневного пробного периода;",
            "обеспечение работы функций учёта клиентов, услуг, записей, заказов и выгрузки отчётов;",
            "обратная связь и продление доступа по обращениям на электронную почту;",
            "улучшение удобства сайта и сервиса (аналитика включается только после согласия пользователя).",
          ],
        },
        {
          title: "4. Cookie и веб-аналитика",
          paragraphs: [
            "Необходимые cookie и localStorage используются для сохранения выбранного языка (RU / RO / EN) и поддержания входа в кабинет. Без них сервис не сможет работать корректно.",
            "Для анализа посещаемости, кликов и удержания может использоваться сервис PostHog Cloud (регион EU). Аналитика запускается исключительно после нажатия кнопки «Разрешить аналитику». В записях сессий все поля ввода замаскированы; имена, телефоны и комментарии ваших клиентов в аналитику не передаются.",
          ],
        },
        {
          title: "5. Передача третьим лицам и инфраструктура",
          paragraphs: [
            "Мы не продаём и не передаём персональные данные третьим лицам в рекламных целях. Для стабильной и защищённой работы сайта задействованы технические провайдеры (доставка трафика и защита через Cloudflare, а при вашем согласии — аналитика PostHog EU).",
            "Данные каждой компании изолированы друг от друга: одна компания не имеет доступа к клиентам, заказам или сотрудникам другой.",
          ],
        },
        {
          title: "6. Срок хранения и защита данных",
          paragraphs: [
            "Данные хранятся на протяжении действия учётной записи компании, включая период после окончания 2 недель пробного периода (в режиме просмотра), пока компания не запросит удаление.",
            "Принимаются организационные и технические меры защиты от несанкционированного доступа, изменения или утраты данных. Доступ к защищённым разделам осуществляется по авторизованным токенам.",
          ],
        },
        {
          title: "7. Права субъектов данных и удаление",
          paragraphs: [
            "В соответствии с Законом ПМР «О персональных данных» вы вправе запросить сведения об обрабатываемых данных, их уточнение, блокирование или полное удаление, а также отозвать согласие на аналитику.",
            "Чтобы удалить аккаунт компании вместе со всеми клиентами, сотрудниками, услугами, заказами и записями, напишите на gera.gde.dom@list.ru с адреса, указанного при регистрации. Удаление выполняется обычно в течение 3–5 рабочих дней.",
          ],
        },
      ],
      contactTitle: "Вопросы и запросы по персональным данным",
      contactText: "Для обращений, уточнения или удаления данных напишите на:",
    },
    terms: {
      pageTitle: "Условия использования (публичная оферта)",
      metaDescription:
        "Условия использования онлайн-сервиса DniestrCRM, правила 14-дневного пробного периода и поручение на обработку клиентских данных (ПМР).",
      badge: "Оферта · ПМР",
      updatedLabel: "Редакция от",
      updatedDate: "21 декабря 2026 г.",
      intro:
        "Настоящие Условия использования (публичная оферта) регулируют порядок использования онлайн-сервиса DniestrCRM на территории Приднестровья. На текущем этапе сервис работает как бета-версия для ознакомления от независимого разработчика (физического лица) без приёма оплат на сайте. Регистрируя компанию или продолжая работу в личном кабинете, вы принимаете данные Условия.",
      sections: [
        {
          title: "1. Описание и статус сервиса",
          paragraphs: [
            "DniestrCRM — это онлайн-инструмент для ведения базы клиентов, каталога услуг, журнала записей, учёта заказов, доступа сотрудников и выгрузки ежемесячных отчётов в Excel.",
            "Сервис находится на этапе бесплатного бета-тестирования: оплаты на сайте не принимаются, банковские карты не запрашиваются, автосписания не производятся. Условия дальнейшего возможного использования после тестового периода обсуждаются индивидуально по электронной почте.",
            "Сервис работает через веб-браузер и не требует локальной установки. Поддерживаются русский, румынский и английский языки.",
          ],
        },
        {
          title: "2. Регистрация и 14-дневный пробный период",
          paragraphs: [
            "После регистрации новой компании предоставляется 14 дней (2 недели) бесплатного использования функционала без привязки банковской карты.",
            "По истечении 2 недель добавление и изменение записей автоматически ограничивается, при этом данные компании сохраняются и остаются доступными для просмотра. Для продления доступа необходимо связаться по адресу gera.gde.dom@list.ru — условия продления согласуются индивидуально.",
          ],
        },
        {
          title: "3. Поручение на обработку данных клиентов (DPA)",
          paragraphs: [
            "Добавляя в кабинет сведения о своих клиентах (имя, телефон, email, комментарии, записи и заказы), компания подтверждает, что:",
          ],
          bullets: [
            "имеет законное основание и/или согласие своих клиентов на внесение и обработку их данных согласно Закону ПМР № 53-З-IV «О персональных данных»;",
            "не вносит паспортные данные, IDNP, номера банковских карт, медицинские диагнозы, сведения о детях и иные особо чувствительные или запрещённые к обработке категории данных;",
            "самостоятельно отвечает за точность внесённых сведений и рассмотрение запросов своих клиентов.",
          ],
        },
        {
          title: "4. Обязанности сторон и запрещённые действия",
          paragraphs: ["Пользователь и компания обязуются:"],
          bullets: [
            "указывать достоверную контактную информацию при регистрации и хранить пароли в тайне;",
            "не предпринимать попыток несанкционированного доступа к данным других компаний или инфраструктуре сервиса;",
            "не использовать сервис для рассылки спама, мошенничества или иной незаконной деятельности.",
          ],
        },
        {
          title: "5. Ограничение ответственности",
          paragraphs: [
            "Сервис на этапе бета-версии предоставляется по принципу «как есть» (as is). Мы прилагаем разумные усилия для непрерывной работы, резервного копирования, сохранности данных и своевременного исправления ошибок, однако не гарантируем абсолютную бесперебойность работы сети, сторонних провайдеров, оборудования или отсутствие форс-мажорных сбоев.",
            "Администрация не несёт ответственности за упущенную выгоду, ошибки в расчётах, возникшие из-за некорректно введённых компанией данных, или отсутствие у компании согласия её клиентов на обработку персональных данных.",
          ],
        },
        {
          title: "6. Прекращение доступа и удаление данных",
          paragraphs: [
            "Компания вправе в любой момент прекратить использование сервиса и запросить полное удаление учётной записи и всех связанных данных, направив письмо на gera.gde.dom@list.ru с адреса регистрации (удаление выполняется обычно в течение 3–5 рабочих дней).",
            "При грубом нарушении настоящих Условий доступ компании может быть приостановлен.",
          ],
        },
        {
          title: "7. Изменение условий",
          paragraphs: [
            "Актуальная версия Условий всегда размещается на этой странице. Продолжая использовать сервис после обновления редакции, пользователь соглашается с внесёнными изменениями.",
          ],
        },
      ],
      contactTitle: "Контакты для продления и правовых вопросов",
      contactText: "По вопросам продления после 2 недель, удаления данных и сотрудничества пишите на:",
    },
  },

  ro: {
    privacyLinkLabel: "Politica de confidențialitate",
    termsLinkLabel: "Termeni și condiții",
    otherDocPrivacyLabel: "Politica de confidențialitate",
    otherDocTermsLabel: "Termeni și condiții (ofertă)",
    backHomeLabel: "Înapoi la pagina principală",
    betaNotice:
      "Versiune beta de test. Proiect al unui dezvoltator independent (persoană fizică): nu se acceptă plăți pe site, nu se solicită carduri bancare și nu există retrageri automate.",
    sensitiveDataHint:
      "Nu introduceți date din pașaport, IDNP, numere de carduri bancare, diagnostice medicale sau date despre copii — folosiți serviciul doar pentru evidență de lucru (nume, telefon, email, servicii și comenzi).",
    consentCheckbox: {
      prefix: "Accept",
      termsLabel: "Termenii și condițiile",
      middle: "și",
      privacyLabel: "Politica de confidențialitate",
      suffix: "și îmi exprim acordul privind prelucrarea datelor contului meu.",
      requiredError: "Pentru a înregistra compania, acceptă Termenii și condițiile și Politica de confidențialitate.",
    },
    cookieBanner: {
      title: "Cookie-uri și analiză",
      description:
        "Folosim cookie-uri necesare pentru autentificare și limba aleasă. Analiza (PostHog EU) pornește doar cu acordul tău — câmpurile de introducere și telefoanele clienților sunt mascate.",
      privacyLink: "Detalii",
      accept: "Permite analiza",
      decline: "Doar necesare",
      settingsLabel: "Setări analiză",
      statusLabel: "Starea curentă a analizei:",
      statusGranted: "permisă",
      statusDenied: "dezactivată",
      statusUnset: "încă neselectată",
      revokeButton: "Dezactivează analiza",
      enableButton: "Activează analiza",
    },
    privacy: {
      pageTitle: "Politica de confidențialitate și prelucrarea datelor personale",
      metaDescription:
        "Modul de colectare, stocare și protecție a datelor personale în DniestrCRM, orientat pentru Pridnestrovie conform Legii nr. 53-Z-IV privind datele personale.",
      badge: "Legea Pridnestrovie nr. 53-Z-IV",
      updatedLabel: "Actualizat la",
      updatedDate: "21 decembrie 2026",
      intro:
        "Prezenta Politică stabilește modul de prelucrare și protecție a datelor personale în serviciul DniestrCRM (versiune beta de test, proiect independent al unei persoane fizice), destinat companiilor din Pridnestrovie, ținând cont de prevederile Legii nr. 53-Z-IV din 16 aprilie 2010 privind datele personale. Prin utilizarea serviciului sau înregistrarea unui cont, confirmi că ai luat cunoștință de această Politică.",
      sections: [
        {
          title: "1. Roluri și responsabilități",
          paragraphs: [
            "În etapa actuală serviciul este un proiect beta necomercial realizat de un dezvoltator independent (persoană fizică): nu se acceptă plăți pe site, nu se solicită carduri bancare și nu există retrageri automate. Pentru datele conturilor companiilor, ale angajaților și ale vizitatorilor site-ului, dezvoltatorul acționează ca administrator tehnic al platformei.",
            "Pentru bazele de clienți, comenzi, programări și comentarii introduse de companie în propriul cabinet, operatorul este însăși compania. Serviciul stochează tehnic aceste date exclusiv la solicitarea companiei; dezvoltatorul nu vizualizează, nu vinde și nu transmite bazele de clienți ale companiilor.",
          ],
        },
        {
          title: "2. Ce date sunt prelucrate",
          paragraphs: [
            "Serviciul este destinat doar evidenței operaționale de bază. În funcție de utilizare, pot fi prelucrate următoarele categorii de date:",
          ],
          bullets: [
            "Datele companiei: nume, oraș/adresă, email și parolă (stocată ca hash BCrypt).",
            "Datele angajaților: nume, email, telefon, rol și parolă.",
            "Datele clienților companiei (introduse de companie): nume, telefon, email, comentariu, programări și comenzi.",
            "Date tehnice: cookie-uri necesare (limbă, autentificare) și, doar cu acordul tău, evenimente agregate de analiză.",
            "Interzis de încărcat: date din pașaport, IDNP, numere de carduri bancare, diagnostice medicale, date despre copii și alte categorii sensibile.",
          ],
        },
        {
          title: "3. Scopurile prelucrării",
          paragraphs: ["Datele personale sunt prelucrate exclusiv pentru:"],
          bullets: [
            "înregistrarea companiei, autentificare și acordarea perioadei gratuite de 14 zile;",
            "funcționarea modulelor de clienți, servicii, programări, comenzi și rapoarte Excel;",
            "suport și prelungirea accesului la solicitările trimise pe email;",
            "îmbunătățirea experienței pe site (analiza pornește doar după acordul utilizatorului).",
          ],
        },
        {
          title: "4. Cookie-uri și analiză web",
          paragraphs: [
            "Cookie-urile și localStorage necesare păstrează limba aleasă (RU / RO / EN) și sesiunea de autentificare.",
            "Pentru analiza traficului și a retenției putem folosi PostHog Cloud (regiunea EU). Analiza este activată exclusiv după apăsarea butonului «Permite analiza». În înregistrările de sesiune toate câmpurile de introducere sunt mascate; numele, telefoanele și comentariile clienților tăi nu sunt transmise în analiză.",
          ],
        },
        {
          title: "5. Transmiterea către terți și izolarea datelor",
          paragraphs: [
            "Nu vindem și nu transmitem date personale în scopuri publicitare. Pentru livrare și protecție se folosesc furnizori tehnici (Cloudflare și, doar cu acordul tău, PostHog EU).",
            "Datele fiecărei companii sunt izolate: o companie nu poate accesa datele altei companii.",
          ],
        },
        {
          title: "6. Durata stocării și securitatea",
          paragraphs: [
            "Datele sunt păstrate pe durata existenței contului companiei, inclusiv după expirarea celor 2 săptămâni gratuite (în regim de vizualizare), până la solicitarea ștergerii.",
            "Aplicăm măsuri organizatorice și tehnice de protecție împotriva accesului neautorizat. Accesul la zonele protejate se realizează prin tokenuri autorizate.",
          ],
        },
        {
          title: "7. Drepturile tale și ștergerea datelor",
          paragraphs: [
            "Poți solicita informații despre datele prelucrate, corectarea, blocarea sau ștergerea completă a acestora, precum și retragerea acordului pentru analiză.",
            "Pentru ștergerea completă a contului companiei împreună cu toți clienții, angajații, serviciile, comenzile și programările, scrie-ne la gera.gde.dom@list.ru de pe emailul folosit la înregistrare. Ștergerea se realizează de obicei în 3–5 zile lucrătoare.",
          ],
        },
      ],
      contactTitle: "Întrebări privind datele personale",
      contactText: "Pentru solicitări, actualizări sau ștergerea datelor scrie la:",
    },
    terms: {
      pageTitle: "Termeni și condiții de utilizare (ofertă publică)",
      metaDescription:
        "Termenii de utilizare DniestrCRM, regulile perioadei gratuite de 14 zile și responsabilitatea privind datele clienților în Pridnestrovie.",
      badge: "Ofertă · Pridnestrovie",
      updatedLabel: "Actualizat la",
      updatedDate: "21 decembrie 2026",
      intro:
        "Prezenții Termeni reglementează utilizarea serviciului online DniestrCRM în Pridnestrovie. În etapa actuală serviciul funcționează ca versiune beta de test oferită de un dezvoltator independent (persoană fizică), fără acceptarea plăților pe site. Prin înregistrarea companiei sau continuarea utilizării cabinetului, accepți acești Termeni.",
      sections: [
        {
          title: "1. Descrierea și statutul serviciului",
          paragraphs: [
            "DniestrCRM este un instrument online pentru evidența clienților, serviciilor, programărilor, comenzilor, conturilor de angajați și descărcarea rapoartelor lunare Excel.",
            "Serviciul se află în etapa de testare beta gratuită: nu se acceptă plăți online, nu se solicită carduri bancare și nu se fac retrageri automate. Condițiile de utilizare ulterioară după perioada de test se discută individual prin email.",
            "Serviciul funcționează direct în browser, fără instalare locală, în limbile rusă, română și engleză.",
          ],
        },
        {
          title: "2. Înregistrare și perioada gratuită de 14 zile",
          paragraphs: [
            "Fiecare companie nouă primește 14 zile (2 săptămâni) de acces gratuit, fără card bancar.",
            "După cele 2 săptămâni, adăugarea și editarea datelor se limitează automat, iar datele rămân disponibile pentru vizualizare. Pentru prelungirea accesului scrie la gera.gde.dom@list.ru.",
          ],
        },
        {
          title: "3. Prelucrarea datelor clienților (DPA)",
          paragraphs: ["Prin adăugarea datelor clienților în sistem, compania confirmă că:"],
          bullets: [
            "deține temei legal și/sau acordul clienților săi conform Legii nr. 53-Z-IV privind datele personale;",
            "nu introduce date din pașaport, IDNP, numere de carduri bancare, diagnostice medicale, date despre copii sau alte categorii sensibile ori interzise;",
            "răspunde de exactitatea datelor introduse și de solicitările propriilor clienți.",
          ],
        },
        {
          title: "4. Obligații și restricții",
          paragraphs: ["Utilizatorul și compania se obligă:"],
          bullets: [
            "să furnizeze date corecte la înregistrare și să păstreze parolele în siguranță;",
            "să nu încerce accesul neautorizat la alte companii sau la infrastructură;",
            "să nu utilizeze serviciul pentru spam, fraudă sau activități ilegale.",
          ],
        },
        {
          title: "5. Limitarea răspunderii",
          paragraphs: [
            "În etapa beta, serviciul este oferit «așa cum este» (as is). Depunem eforturi rezonabile pentru funcționare stabilă, copii de rezervă și protecția datelor, dar nu garantăm disponibilitate neîntreruptă a rețelei, echipamentelor sau a furnizorilor externi.",
            "Administrația nu răspunde pentru pierderi indirecte, date introduse greșit de companie sau lipsa acordului clienților companiei.",
          ],
        },
        {
          title: "6. Încetarea accesului și ștergerea datelor",
          paragraphs: [
            "Compania poate opri oricând utilizarea și poate solicita ștergerea completă a datelor prin email la gera.gde.dom@list.ru de pe adresa de înregistrare (de obicei în 3–5 zile lucrătoare).",
            "În cazul încălcării grave a Termenilor, accesul poate fi suspendat.",
          ],
        },
        {
          title: "7. Modificarea Termenilor",
          paragraphs: [
            "Versiunea actuală este publicată mereu pe această pagină. Continuarea utilizării după actualizare reprezintă acceptarea noilor condiții.",
          ],
        },
      ],
      contactTitle: "Contact pentru prelungire și întrebări juridice",
      contactText: "Pentru prelungirea accesului după 2 săptămâni sau ștergerea datelor scrie la:",
    },
  },

  en: {
    privacyLinkLabel: "Privacy Policy",
    termsLinkLabel: "Terms of Use",
    otherDocPrivacyLabel: "Privacy Policy",
    otherDocTermsLabel: "Terms of Use",
    backHomeLabel: "Back to home",
    betaNotice:
      "Public beta for evaluation. Independent developer project (individual): no payments are accepted on the site, no bank cards are requested, and no automatic charges apply.",
    sensitiveDataHint:
      "Do not enter passport numbers, IDNP, bank card numbers, medical diagnoses, or children's data — use the service only for basic business records (name, phone, email, services, and orders).",
    consentCheckbox: {
      prefix: "I accept the",
      termsLabel: "Terms of Use",
      middle: "and",
      privacyLabel: "Privacy Policy",
      suffix: "and consent to the processing of my account data.",
      requiredError: "Please accept the Terms of Use and Privacy Policy to register your company.",
    },
    cookieBanner: {
      title: "Cookies & Analytics",
      description:
        "We use essential cookies for sign-in and language preferences. Analytics (PostHog EU) runs only with your consent — input fields and client phones are masked.",
      privacyLink: "Learn more",
      accept: "Allow analytics",
      decline: "Essential only",
      settingsLabel: "Analytics settings",
      statusLabel: "Current analytics status:",
      statusGranted: "enabled",
      statusDenied: "disabled",
      statusUnset: "not chosen yet",
      revokeButton: "Disable analytics",
      enableButton: "Enable analytics",
    },
    privacy: {
      pageTitle: "Privacy Policy & Personal Data Processing",
      metaDescription:
        "How DniestrCRM collects, stores, and protects personal data for businesses in Pridnestrovie under Law No. 53-Z-IV on Personal Data.",
      badge: "Pridnestrovie Law No. 53-Z-IV",
      updatedLabel: "Last updated",
      updatedDate: "December 21, 2026",
      intro:
        "This Privacy Policy explains how personal data is processed and protected in DniestrCRM (a public beta project operated by an independent individual developer), designed for businesses operating in Pridnestrovie in alignment with Law No. 53-Z-IV of April 16, 2010 on Personal Data. By using the service or creating an account, you acknowledge this Policy.",
      sections: [
        {
          title: "1. Data Roles & Responsibilities",
          paragraphs: [
            "At the current stage, the service is a non-commercial beta test project maintained by an independent developer (individual): no payments are accepted on the site, no bank cards are requested, and no automatic charges apply. For company account details, staff accounts, and website visitors, the developer acts as the technical platform operator.",
            "For customer records, orders, appointments, and notes uploaded by a company into its workspace, that company is the data controller. DniestrCRM stores such data solely on the company's behalf; the developer does not view, sell, or share company client bases.",
          ],
        },
        {
          title: "2. What Data Is Processed",
          paragraphs: [
            "The service is intended solely for basic business records. Depending on how you use the service, we may process:",
          ],
          bullets: [
            "Company account data: company name, city/location, email, and password (stored as a BCrypt hash).",
            "Employee data: name, email, phone number, role, and password.",
            "Customer records entered by the company: name, phone, email, comment, appointments, and orders.",
            "Technical data: essential cookies/storage (language, login session) and, only with your consent, analytics events.",
            "Prohibited to upload: passport details, IDNP, bank card numbers, medical diagnoses, children's data, or other sensitive categories.",
          ],
        },
        {
          title: "3. Purposes of Processing",
          paragraphs: ["Data is processed strictly to:"],
          bullets: [
            "register companies, authenticate users, and provide the 14-day free trial;",
            "deliver client, service, appointment, order, and Excel reporting functionality;",
            "respond to support and trial renewal requests via email;",
            "improve site usability (analytics starts only after user consent).",
          ],
        },
        {
          title: "4. Cookies & Analytics",
          paragraphs: [
            "Essential cookies and localStorage keep your selected language (RU / RO / EN) and login session working.",
            "Optional usage analytics is powered by PostHog Cloud (EU region) and starts only after you click \"Allow analytics\". All input fields are masked in session replays; your clients' names, phones, and comments are never sent to analytics.",
          ],
        },
        {
          title: "5. Third-Party Infrastructure & Isolation",
          paragraphs: [
            "We never sell personal data or share it for advertising. Technical providers support delivery and security (Cloudflare and, with your consent, PostHog EU).",
            "Each company's workspace is logically isolated from all other companies.",
          ],
        },
        {
          title: "6. Retention & Security",
          paragraphs: [
            "Data is retained while the company account exists, including read-only access after the 2-week trial ends, until deletion is requested.",
            "Technical and organizational measures protect data against unauthorized access. Protected endpoints require authorized tokens.",
          ],
        },
        {
          title: "7. Your Rights & Data Deletion",
          paragraphs: [
            "You may request access, correction, blocking, or full deletion of your data, and withdraw analytics consent at any time.",
            "To permanently delete your company account along with all clients, employees, services, orders, and appointments, email gera.gde.dom@list.ru from the address used at registration. Deletion is typically completed within 3–5 business days.",
          ],
        },
      ],
      contactTitle: "Personal Data Requests",
      contactText: "For inquiries, updates, or data deletion requests, contact:",
    },
    terms: {
      pageTitle: "Terms of Use",
      metaDescription:
        "DniestrCRM Terms of Use, 14-day free trial rules, and customer data processing responsibilities for Pridnestrovie.",
      badge: "Terms · Pridnestrovie",
      updatedLabel: "Last updated",
      updatedDate: "December 21, 2026",
      intro:
        "These Terms govern the use of the DniestrCRM online service for businesses in Pridnestrovie. At the current stage the service operates as a public beta provided by an independent individual developer with no online payments accepted. By registering a company or continuing to use your workspace, you accept these Terms.",
      sections: [
        {
          title: "1. Service Description & Beta Status",
          paragraphs: [
            "DniestrCRM is a web-based tool for managing client records, services, appointments, orders, staff logins, and monthly Excel reports.",
            "The service is currently in free beta testing: no payments are collected on the site, no bank cards are required, and no automatic renewals occur. Any potential future use after the trial period is discussed individually by email.",
            "It runs in your browser with no local installation and supports Russian, Romanian, and English.",
          ],
        },
        {
          title: "2. Registration & 14-Day Free Trial",
          paragraphs: [
            "Every newly registered company receives 14 days (2 weeks) of free access without a credit card.",
            "After 2 weeks, creating and editing records is restricted while existing data remains readable. To extend access, email gera.gde.dom@list.ru.",
          ],
        },
        {
          title: "3. Customer Data Processing (DPA)",
          paragraphs: ["By storing customer information in the service, the company confirms that it:"],
          bullets: [
            "has a lawful basis and/or customer consent under Law No. 53-Z-IV on Personal Data;",
            "does not upload passport details, IDNP, bank card numbers, medical diagnoses, children's data, or other prohibited sensitive categories;",
            "is responsible for data accuracy and handling requests from its own customers.",
          ],
        },
        {
          title: "4. Acceptable Use",
          paragraphs: ["Users and companies agree to:"],
          bullets: [
            "provide accurate contact details and safeguard account passwords;",
            "not attempt unauthorized access to other companies' data or infrastructure;",
            "not use the service for spam, fraud, or unlawful activity.",
          ],
        },
        {
          title: "5. Limitation of Liability",
          paragraphs: [
            "During beta, the service is provided \"as is\". We make reasonable efforts to ensure availability, backups, and data safety, but cannot guarantee uninterrupted operation of external networks, hardware, or force-majeure outages.",
            "We are not liable for indirect losses, inaccurate company-entered figures, or a company's failure to obtain customer consent.",
          ],
        },
        {
          title: "6. Termination & Deletion",
          paragraphs: [
            "You may stop using the service at any time and request permanent deletion of all company data by emailing gera.gde.dom@list.ru from the registration address (typically completed within 3–5 business days).",
            "Access may be suspended in the event of serious violations of these Terms.",
          ],
        },
        {
          title: "7. Changes to These Terms",
          paragraphs: [
            "The current version is always published on this page. Continued use after updates constitutes acceptance of the revised Terms.",
          ],
        },
      ],
      contactTitle: "Contact for Renewal & Legal Inquiries",
      contactText: "For extensions after 2 weeks, data deletion, or legal questions, email:",
    },
  },
}
