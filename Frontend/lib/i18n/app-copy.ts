import type { Locale } from "./config"

export interface AppCopy {
  common: {
    brandName: string
    loading: string
    success: string
    error: string
    save: string
    saving: string
    create: string
    creating: string
    update: string
    cancel: string
    delete: string
    actions: string
    optional: string
    search: string
    allStatuses: string
    unknown: string
    noClient: string
    unknownClient: string
    unknownService: string
    areYouSure: string
    cannotUndo: string
    backToHome: string
    logout: string
    languageLabel: string
    statuses: {
      scheduled: string
      inProgress: string
      done: string
      canceled: string
    }
    roles: {
      employee: string
      admin: string
    }
    fields: {
      name: string
      fullName: string
      email: string
      phone: string
      comment: string
      password: string
      role: string
      client: string
      service: string
      services: string
      description: string
      price: string
      quantity: string
      total: string
      sum: string
      status: string
      date: string
      dateTime: string
      location: string
      companyName: string
    }
  }
  trial: {
    activeTitle: string
    daysLeft: (days: number) => string
    expiredTitle: string
    expiredText: string
    extendButton: string
    emailSubject: string
  }
  auth: {
    loginTitle: string
    loginSubtitle: string
    companyTab: string
    userTab: string
    emailPlaceholder: string
    loginButton: string
    loggingIn: string
    loginSuccessTitle: string
    loginSuccessDesc: string
    loginErrorTitle: string
    loginErrorFallback: string
    newCompanyPrompt: string
    createAccountLink: string
    registerTitle: string
    registerSubtitle: string
    registerNamePlaceholder: string
    registerLocationLabel: string
    registerLocationPlaceholder: string
    registerLocationHint: string
    registerEmailPlaceholder: string
    registerButton: string
    registering: string
    registerSuccessTitle: string
    registerSuccessDesc: string
    registerErrorFallback: string
    alreadyHaveAccount: string
    signInLink: string
    registeredBanner: string
    afterTrialNote: string
  }
  navCompany: {
    dashboard: string
    clients: string
    users: string
    orders: string
    appointments: string
    services: string
    reports: string
    profile: string
  }
  navUser: {
    portalSubtitle: string
    dashboard: string
    orders: string
    appointments: string
    clients: string
    services: string
    profile: string
  }
  companyDashboard: {
    title: string
    subtitle: string
    totalClients: string
    totalOrders: string
    totalRevenue: string
    totalAppointments: string
    recentActivityTitle: string
    recentActivityEmpty: string
    quickActionsTitle: string
    quickActionsDesc: string
  }
  userDashboard: {
    title: string
    subtitle: string
    totalOrders: string
    completedOrders: string
    pendingOrders: string
    upcomingAppointments: string
    recentOrdersTitle: string
    recentOrdersDesc: string
    noOrders: string
    upcomingTitle: string
    upcomingDesc: string
    noAppointments: string
    orderLabel: string
    appointmentLabel: string
    loadError: string
  }
  clients: {
    title: string
    companySubtitle: string
    userSubtitle: string
    addButton: string
    listTitle: string
    listDesc: string
    searchPlaceholder: string
    emptySearch: string
    emptyList: string
    loadError: string
    createSuccess: string
    createError: string
    updateSuccess: string
    updateError: string
    deleteSuccess: string
    deleteError: string
    deleteConfirm: (name: string) => string
    dialogAddTitle: string
    dialogEditTitle: string
    dialogAddDesc: string
    dialogEditDesc: string
  }
  users: {
    title: string
    subtitle: string
    addButton: string
    listTitle: string
    listDesc: string
    searchPlaceholder: string
    emptySearch: string
    emptyList: string
    loadError: string
    createSuccess: string
    createError: string
    updateSuccess: string
    updateError: string
    deleteSuccess: string
    deleteError: string
    roleSuccess: string
    roleError: string
    deleteConfirm: (name: string) => string
    dialogAddTitle: string
    dialogEditTitle: string
    dialogAddDesc: string
    dialogEditDesc: string
    passwordKeepHint: string
  }
  services: {
    title: string
    companySubtitle: string
    userSubtitle: string
    addButton: string
    listTitle: string
    listDesc: string
    searchPlaceholder: string
    emptySearch: string
    emptyList: string
    loadError: string
    createSuccess: string
    createError: string
    updateSuccess: string
    updateError: string
    deleteSuccess: string
    deleteError: string
    deleteConfirm: (name: string) => string
    dialogAddTitle: string
    dialogEditTitle: string
    dialogAddDesc: string
    dialogEditDesc: string
  }
  orders: {
    title: string
    userTitle: string
    companySubtitle: string
    userSubtitle: string
    createButton: string
    listTitle: string
    listDesc: string
    searchPlaceholder: string
    statusPlaceholder: string
    emptyFilter: string
    emptyList: string
    orderIdCol: string
    loadError: string
    createSuccess: string
    createError: string
    deleteSuccess: string
    deleteError: string
    statusSuccess: string
    statusError: string
    deleteConfirm: (shortId: string) => string
    dialogStepTitle: (step: number) => string
    dialogStep1Desc: string
    dialogStep2Desc: string
    descriptionPlaceholder: string
    selectClientPlaceholder: string
    addServiceLabel: string
    selectServicePlaceholder: string
    selectedServicesLabel: string
    nextButton: string
    backButton: string
    detailsTitle: string
    detailsDesc: string
    orderDate: string
    totalAmount: string
    noServicesInOrder: string
  }
  appointments: {
    title: string
    userTitle: string
    companySubtitle: string
    userSubtitle: string
    createButton: string
    listTitle: string
    listDesc: string
    searchPlaceholder: string
    statusPlaceholder: string
    emptyFilter: string
    emptyList: string
    loadError: string
    createSuccess: string
    createError: string
    updateSuccess: string
    updateError: string
    statusSuccess: string
    statusError: string
    deleteSuccess: string
    deleteError: string
    deleteConfirm: (clientName: string) => string
    dialogAddTitle: string
    dialogEditTitle: string
    dialogAddDesc: string
    dialogEditDesc: string
    selectClientPlaceholder: string
    selectServicePlaceholder: string
    commentPlaceholder: string
  }
  reports: {
    title: string
    subtitle: string
    cardTitle: string
    cardDesc: string
    monthLabel: string
    yearLabel: string
    downloadButton: string
    downloading: string
    downloadSuccess: string
    downloadError: string
    infoTitle: string
    infoIntro: string
    infoItems: string[]
  }
  companyProfile: {
    title: string
    subtitle: string
    infoTitle: string
    infoDesc: string
    accessTitle: string
    accessDesc: string
    subscriptionTitle: string
    expiresOn: string
    statusLabel: string
    statusActive: string
    statusExpired: string
    planStatusExpired: string
    renewNote: string
    planRenewNote: string
    renewButton: string
    loadError: string
  }
  userProfile: {
    title: string
    subtitle: string
    infoTitle: string
    infoDesc: string
    loadError: string
  }
}

export const APP_COPY: Record<Locale, AppCopy> = {
  ru: {
    common: {
      brandName: "DniestrCRM",
      loading: "Загрузка...",
      success: "Готово",
      error: "Ошибка",
      save: "Сохранить",
      saving: "Сохранение...",
      create: "Создать",
      creating: "Создание...",
      update: "Обновить",
      cancel: "Отмена",
      delete: "Удалить",
      actions: "Действия",
      optional: "(необязательно)",
      search: "Поиск",
      allStatuses: "Все статусы",
      unknown: "Неизвестно",
      noClient: "Без клиента",
      unknownClient: "Неизвестный клиент",
      unknownService: "Неизвестная услуга/товар",
      areYouSure: "Вы уверены?",
      cannotUndo: "Это действие нельзя отменить.",
      backToHome: "На главную",
      logout: "Выйти",
      languageLabel: "Выбор языка",
      statuses: {
        scheduled: "Запланировано",
        inProgress: "В работе",
        done: "Выполнено",
        canceled: "Отменено",
      },
      roles: {
        employee: "Сотрудник",
        admin: "Администратор",
      },
      fields: {
        name: "Имя",
        fullName: "Имя и фамилия",
        email: "Email",
        phone: "Телефон",
        comment: "Комментарий",
        password: "Пароль",
        role: "Роль",
        client: "Клиент",
        service: "Услуга/товар",
        services: "Услуги/товары",
        description: "Описание",
        price: "Цена",
        quantity: "Кол-во",
        total: "Итого",
        sum: "Сумма",
        status: "Статус",
        date: "Дата",
        dateTime: "Дата и время",
        location: "Город / адрес",
        companyName: "Название компании",
      },
    },
    trial: {
      activeTitle: "Пробный период (14 дней)",
      daysLeft: (days) => `Осталось дн.: ${days}`,
      expiredTitle: "Пробный период (2 недели) завершился",
      expiredText:
        "Просмотр данных сохранён. Чтобы продолжить добавлять и редактировать записи, напишите на gera.gde.dom@list.ru.",
      extendButton: "Написать на gera.gde.dom@list.ru",
      emailSubject: "Продление доступа к DniestrCRM",
    },
    auth: {
      loginTitle: "Вход в кабинет",
      loginSubtitle: "Войдите, чтобы управлять клиентами, записями и заказами.",
      companyTab: "Компания",
      userTab: "Сотрудник",
      emailPlaceholder: "name@example.com",
      loginButton: "Войти",
      loggingIn: "Вход...",
      loginSuccessTitle: "С возвращением!",
      loginSuccessDesc: "Вы успешно вошли в систему.",
      loginErrorTitle: "Не удалось войти",
      loginErrorFallback: "Проверьте почту и пароль.",
      newCompanyPrompt: "Новая компания?",
      createAccountLink: "Создать аккаунт (14 дней бесплатно)",
      registerTitle: "Регистрация компании",
      registerSubtitle: "Создайте кабинет компании и получите 14 дней (2 недели) бесплатного доступа.",
      registerNamePlaceholder: "Например, Салон «Алиса»",
      registerLocationLabel: "Реальная локация точки / салона",
      registerLocationPlaceholder: "г. Тирасполь, ул. 25 Октября, 100 — салон красоты",
      registerLocationHint:
        "Укажите реальный город и адрес торговой точки, салона, СТО или сервиса — заявки проверяются вручную.",
      registerEmailPlaceholder: "company@example.com",
      registerButton: "Зарегистрировать компанию",
      registering: "Регистрация...",
      registerSuccessTitle: "Компания создана",
      registerSuccessDesc: "14 дней бесплатного доступа активированы. Войдите в кабинет.",
      registerErrorFallback: "Не удалось зарегистрировать компанию.",
      alreadyHaveAccount: "Уже есть аккаунт?",
      signInLink: "Войти",
      registeredBanner: "Регистрация прошла успешно! Войдите с указанными почтой и паролем.",
      afterTrialNote: "После 2 недель использования для продления напишите на",
    },
    navCompany: {
      dashboard: "Обзор",
      clients: "Клиенты",
      users: "Сотрудники",
      orders: "Заказы",
      appointments: "Записи",
      services: "Услуги/товары",
      reports: "Отчёты",
      profile: "Профиль компании",
    },
    navUser: {
      portalSubtitle: "Кабинет сотрудника",
      dashboard: "Обзор",
      orders: "Мои заказы",
      appointments: "Мои записи",
      clients: "Клиенты",
      services: "Услуги/товары",
      profile: "Профиль",
    },
    companyDashboard: {
      title: "Обзор",
      subtitle: "Сводка по вашей компании",
      totalClients: "Всего клиентов",
      totalOrders: "Всего заказов",
      totalRevenue: "Выручка",
      totalAppointments: "Активные записи",
      recentActivityTitle: "Последняя активность",
      recentActivityEmpty: "Пока нет последних событий",
      quickActionsTitle: "Быстрый переход",
      quickActionsDesc: "Используйте меню слева для работы с клиентами, записями, заказами и отчётами.",
    },
    userDashboard: {
      title: "Обзор",
      subtitle: "Ваши заказы и записи",
      totalOrders: "Всего заказов",
      completedOrders: "Выполнено заказов",
      pendingOrders: "В работе / запланировано",
      upcomingAppointments: "Предстоящие записи",
      recentOrdersTitle: "Последние заказы",
      recentOrdersDesc: "Недавно созданные заказы",
      noOrders: "Заказов пока нет",
      upcomingTitle: "Ближайшие записи",
      upcomingDesc: "Запланированные визиты клиентов",
      noAppointments: "Предстоящих записей нет",
      orderLabel: "Заказ",
      appointmentLabel: "Запись",
      loadError: "Не удалось загрузить данные обзора",
    },
    clients: {
      title: "Клиенты",
      companySubtitle: "Управляйте базой ваших клиентов",
      userSubtitle: "Ваша база клиентов",
      addButton: "Добавить клиента",
      listTitle: "Список клиентов",
      listDesc: "Просмотр, поиск и редактирование клиентов",
      searchPlaceholder: "Поиск по имени, почте или телефону...",
      emptySearch: "Клиенты по запросу не найдены",
      emptyList: "Клиентов пока нет. Добавьте первого!",
      loadError: "Не удалось загрузить клиентов",
      createSuccess: "Клиент успешно добавлен",
      createError: "Не удалось добавить клиента",
      updateSuccess: "Данные клиента обновлены",
      updateError: "Не удалось обновить клиента",
      deleteSuccess: "Клиент удалён",
      deleteError: "Не удалось удалить клиента",
      deleteConfirm: (name) => `Клиент «${name}» будет удалён без возможности восстановления.`,
      dialogAddTitle: "Новый клиент",
      dialogEditTitle: "Редактировать клиента",
      dialogAddDesc: "Создайте карточку клиента",
      dialogEditDesc: "Обновите информацию о клиенте",
    },
    users: {
      title: "Сотрудники",
      subtitle: "Управляйте доступами вашей команды",
      addButton: "Добавить сотрудника",
      listTitle: "Список сотрудников",
      listDesc: "Просмотр и настройка ролей сотрудников",
      searchPlaceholder: "Поиск по имени, почте или телефону...",
      emptySearch: "Сотрудники по запросу не найдены",
      emptyList: "Сотрудников пока нет. Добавьте первого!",
      loadError: "Не удалось загрузить сотрудников",
      createSuccess: "Сотрудник добавлен",
      createError: "Не удалось добавить сотрудника",
      updateSuccess: "Данные сотрудника обновлены",
      updateError: "Не удалось обновить сотрудника",
      deleteSuccess: "Сотрудник удалён",
      deleteError: "Не удалось удалить сотрудника",
      roleSuccess: "Роль сотрудника обновлена",
      roleError: "Не удалось изменить роль",
      deleteConfirm: (name) => `Сотрудник «${name}» будет удалён без возможности восстановления.`,
      dialogAddTitle: "Новый сотрудник",
      dialogEditTitle: "Редактировать сотрудника",
      dialogAddDesc: "Создайте аккаунт для сотрудника",
      dialogEditDesc: "Обновите данные сотрудника",
      passwordKeepHint: "(оставьте пустым, чтобы не менять)",
    },
    services: {
      title: "Услуги/товары",
      companySubtitle: "Управляйте списком услуг/товаров и цен",
      userSubtitle: "Каталог услуг/товаров",
      addButton: "Добавить услугу/товар",
      listTitle: "Список услуг/товаров",
      listDesc: "Просмотр и редактирование прайс-листа",
      searchPlaceholder: "Поиск по названию услуги/товара...",
      emptySearch: "Услуги/товары по запросу не найдены",
      emptyList: "Услуг/товаров пока нет. Добавьте первую позицию!",
      loadError: "Не удалось загрузить услуги/товары",
      createSuccess: "Позиция добавлена",
      createError: "Не удалось добавить услугу/товар",
      updateSuccess: "Позиция обновлена",
      updateError: "Не удалось обновить услугу/товар",
      deleteSuccess: "Позиция удалена",
      deleteError: "Не удалось удалить услугу/товар",
      deleteConfirm: (name) => `Услуга/товар «${name}» будет удалён без возможности восстановления.`,
      dialogAddTitle: "Новая услуга/товар",
      dialogEditTitle: "Редактировать услугу/товар",
      dialogAddDesc: "Добавьте новую услугу/товар в каталог",
      dialogEditDesc: "Обновите название или цену позиции",
    },
    orders: {
      title: "Заказы",
      userTitle: "Мои заказы",
      companySubtitle: "Управляйте заказами и их статусами",
      userSubtitle: "Управляйте вашими заказами",
      createButton: "Создать заказ",
      listTitle: "Список заказов",
      listDesc: "Просмотр и контроль всех заказов",
      searchPlaceholder: "Поиск по описанию или номеру...",
      statusPlaceholder: "Фильтр по статусу",
      emptyFilter: "Заказы по выбранным фильтрам не найдены",
      emptyList: "Заказов пока нет. Создайте первый!",
      orderIdCol: "№ Заказа",
      loadError: "Не удалось загрузить заказы",
      createSuccess: "Заказ успешно создан",
      createError: "Не удалось создать заказ",
      deleteSuccess: "Заказ удалён",
      deleteError: "Не удалось удалить заказ",
      statusSuccess: "Статус заказа обновлён",
      statusError: "Не удалось обновить статус заказа",
      deleteConfirm: (shortId) => `Заказ #${shortId} будет удалён без возможности восстановления.`,
      dialogStepTitle: (step) => `Новый заказ — шаг ${step} из 2`,
      dialogStep1Desc: "Укажите детали заказа",
      dialogStep2Desc: "Добавьте услуги/товары в заказ",
      descriptionPlaceholder: "Комментарий или описание заказа...",
      selectClientPlaceholder: "Выберите клиента (необязательно)",
      addServiceLabel: "Добавить услугу/товар",
      selectServicePlaceholder: "Выберите услугу/товар",
      selectedServicesLabel: "Выбранные услуги/товары",
      nextButton: "Далее",
      backButton: "Назад",
      detailsTitle: "Детали заказа",
      detailsDesc: "Полная информация по заказу",
      orderDate: "Дата заказа",
      totalAmount: "Итоговая сумма",
      noServicesInOrder: "В этот заказ не добавлены услуги/товары",
    },
    appointments: {
      title: "Записи",
      userTitle: "Мои записи",
      companySubtitle: "Планируйте визиты и встречи с клиентами",
      userSubtitle: "Просмотр и управление вашими записями",
      createButton: "Новая запись",
      listTitle: "Расписание записей",
      listDesc: "Все запланированные визиты",
      searchPlaceholder: "Поиск по клиенту или услуге/товару...",
      statusPlaceholder: "Фильтр по статусу",
      emptyFilter: "Записи по фильтрам не найдены",
      emptyList: "Записей пока нет. Создайте первую!",
      loadError: "Не удалось загрузить записи",
      createSuccess: "Запись создана",
      createError: "Не удалось создать запись",
      updateSuccess: "Запись обновлена",
      updateError: "Не удалось обновить запись",
      statusSuccess: "Статус записи обновлён",
      statusError: "Не удалось обновить статус записи",
      deleteSuccess: "Запись удалена",
      deleteError: "Не удалось удалить запись",
      deleteConfirm: (clientName) => `Запись клиента «${clientName}» будет удалена без возможности восстановления.`,
      dialogAddTitle: "Новая запись",
      dialogEditTitle: "Редактировать запись",
      dialogAddDesc: "Запишите клиента на дату и время",
      dialogEditDesc: "Обновите детали записи",
      selectClientPlaceholder: "Выберите клиента",
      selectServicePlaceholder: "Выберите услугу/товар",
      commentPlaceholder: "Дополнительные заметки...",
    },
    reports: {
      title: "Отчёты",
      subtitle: "Выгрузка ежемесячных отчётов в Excel",
      cardTitle: "Месячный отчёт",
      cardDesc: "Выберите месяц и год для скачивания файла Excel",
      monthLabel: "Месяц",
      yearLabel: "Год",
      downloadButton: "Скачать отчёт",
      downloading: "Подготовка...",
      downloadSuccess: "Отчёт успешно скачан",
      downloadError: "Не удалось скачать отчёт",
      infoTitle: "Что входит в отчёт",
      infoIntro: "В ежемесячном отчёте Excel содержатся:",
      infoItems: [
        "Общая выручка и заказы за выбранный месяц",
        "Статистика и активность клиентов",
        "Показатели по услугам/товарам",
        "Сводка по записям",
      ],
    },
    companyProfile: {
      title: "Профиль компании",
      subtitle: "Информация о компании и срок пробного доступа",
      infoTitle: "Данные компании",
      infoDesc: "Основные сведения вашего аккаунта",
      accessTitle: "Хранение данных",
      accessDesc:
        "Все клиенты, услуги/товары, заказы и записи сохраняются в базе вашей компании. Даже после завершения 2 недель пробного периода ваши данные остаются доступны для просмотра.",
      subscriptionTitle: "Доступ и период",
      expiresOn: "Действует до",
      statusLabel: "Статус",
      statusActive: "Активен",
      statusExpired: "Пробный период завершён",
      planStatusExpired: "Подписка истекла",
      renewNote: "Чтобы продлить доступ после 2 недель, напишите на gera.gde.dom@list.ru.",
      planRenewNote: "Чтобы продлить тариф, напишите на gera.gde.dom@list.ru.",
      renewButton: "Продлить по почте",
      loadError: "Не удалось загрузить профиль компании",
    },
    userProfile: {
      title: "Профиль",
      subtitle: "Ваши личные данные",
      infoTitle: "Личная информация",
      infoDesc: "Сведения вашей учётной записи",
      loadError: "Не удалось загрузить профиль",
    },
  },

  ro: {
    common: {
      brandName: "DniestrCRM",
      loading: "Se încarcă...",
      success: "Succes",
      error: "Eroare",
      save: "Salvează",
      saving: "Se salvează...",
      create: "Creează",
      creating: "Se creează...",
      update: "Actualizează",
      cancel: "Anulează",
      delete: "Șterge",
      actions: "Acțiuni",
      optional: "(opțional)",
      search: "Caută",
      allStatuses: "Toate statusurile",
      unknown: "Necunoscut",
      noClient: "Fără client",
      unknownClient: "Client necunoscut",
      unknownService: "Serviciu/produs necunoscut",
      areYouSure: "Ești sigur?",
      cannotUndo: "Această acțiune nu poate fi anulată.",
      backToHome: "Înapoi la pagina principală",
      logout: "Deconectare",
      languageLabel: "Selectează limba",
      statuses: {
        scheduled: "Programat",
        inProgress: "În lucru",
        done: "Finalizat",
        canceled: "Anulat",
      },
      roles: {
        employee: "Angajat",
        admin: "Administrator",
      },
      fields: {
        name: "Nume",
        fullName: "Nume complet",
        email: "Email",
        phone: "Telefon",
        comment: "Comentariu",
        password: "Parolă",
        role: "Rol",
        client: "Client",
        service: "Serviciu/produs",
        services: "Servicii/produse",
        description: "Descriere",
        price: "Preț",
        quantity: "Cant.",
        total: "Total",
        sum: "Sumă",
        status: "Status",
        date: "Data",
        dateTime: "Data și ora",
        location: "Oraș / locație",
        companyName: "Numele companiei",
      },
    },
    trial: {
      activeTitle: "Perioadă gratuită (14 zile)",
      daysLeft: (days) => `Zile rămase: ${days}`,
      expiredTitle: "Perioada gratuită de 2 săptămâni s-a încheiat",
      expiredText:
        "Vizualizarea datelor rămâne activă. Pentru a continua adăugarea și editarea, scrie-ne la gera.gde.dom@list.ru.",
      extendButton: "Scrie la gera.gde.dom@list.ru",
      emailSubject: "Prelungire acces DniestrCRM",
    },
    auth: {
      loginTitle: "Autentificare",
      loginSubtitle: "Intră în cont pentru a gestiona clienții, programările și comenzile.",
      companyTab: "Companie",
      userTab: "Angajat",
      emailPlaceholder: "nume@exemplu.com",
      loginButton: "Autentifică-te",
      loggingIn: "Se conectează...",
      loginSuccessTitle: "Bine ai revenit!",
      loginSuccessDesc: "Te-ai conectat cu succes.",
      loginErrorTitle: "Autentificarea a eșuat",
      loginErrorFallback: "Verifică emailul și parola.",
      newCompanyPrompt: "Companie nouă?",
      createAccountLink: "Creează cont (14 zile gratuit)",
      registerTitle: "Înregistrare companie",
      registerSubtitle: "Creează contul companiei și primești 14 zile (2 săptămâni) de acces gratuit.",
      registerNamePlaceholder: "Ex.: Salon Alice",
      registerLocationLabel: "Locația reală a punctului / salonului",
      registerLocationPlaceholder: "Tiraspol, str. 25 Octombrie 100 — salon",
      registerLocationHint:
        "Indică orașul și adresa reală a punctului comercial, salonului, service-ului auto sau atelierului — cererile sunt verificate manual.",
      registerEmailPlaceholder: "companie@exemplu.com",
      registerButton: "Înregistrează compania",
      registering: "Se înregistrează...",
      registerSuccessTitle: "Compania a fost creată",
      registerSuccessDesc: "Cele 14 zile gratuite sunt active. Autentifică-te pentru a începe.",
      registerErrorFallback: "Nu s-a putut înregistra compania.",
      alreadyHaveAccount: "Ai deja cont?",
      signInLink: "Autentifică-te",
      registeredBanner: "Înregistrarea a reușit! Intră în cont cu emailul și parola tale.",
      afterTrialNote: "După cele 2 săptămâni, pentru prelungire scrie la",
    },
    navCompany: {
      dashboard: "Panou",
      clients: "Clienți",
      users: "Angajați",
      orders: "Comenzi",
      appointments: "Programări",
      services: "Servicii/produse",
      reports: "Rapoarte",
      profile: "Profil companie",
    },
    navUser: {
      portalSubtitle: "Portal angajat",
      dashboard: "Panou",
      orders: "Comenzile mele",
      appointments: "Programările mele",
      clients: "Clienți",
      services: "Servicii/produse",
      profile: "Profil",
    },
    companyDashboard: {
      title: "Panou",
      subtitle: "Rezumatul activității companiei tale",
      totalClients: "Total clienți",
      totalOrders: "Total comenzi",
      totalRevenue: "Venituri",
      totalAppointments: "Programări active",
      recentActivityTitle: "Activitate recentă",
      recentActivityEmpty: "Nu există încă activitate recentă",
      quickActionsTitle: "Navigare rapidă",
      quickActionsDesc: "Folosește meniul din stânga pentru clienți, programări, comenzi și rapoarte.",
    },
    userDashboard: {
      title: "Panou",
      subtitle: "Rezumatul comenzilor și programărilor tale",
      totalOrders: "Total comenzi",
      completedOrders: "Comenzi finalizate",
      pendingOrders: "În lucru / programate",
      upcomingAppointments: "Programări viitoare",
      recentOrdersTitle: "Comenzi recente",
      recentOrdersDesc: "Ultimele comenzi înregistrate",
      noOrders: "Nu există încă comenzi",
      upcomingTitle: "Programări viitoare",
      upcomingDesc: "Vizitele programate",
      noAppointments: "Nu există programări viitoare",
      orderLabel: "Comandă",
      appointmentLabel: "Programare",
      loadError: "Nu s-au putut încărca datele panoului",
    },
    clients: {
      title: "Clienți",
      companySubtitle: "Gestionează baza de clienți",
      userSubtitle: "Lista clienților tăi",
      addButton: "Adaugă client",
      listTitle: "Lista clienților",
      listDesc: "Vizualizează și editează clienții",
      searchPlaceholder: "Caută după nume, email sau telefon...",
      emptySearch: "Nu s-au găsit clienți pentru căutarea ta",
      emptyList: "Nu există încă clienți. Adaugă primul client!",
      loadError: "Nu s-au putut încărca clienții",
      createSuccess: "Client adăugat cu succes",
      createError: "Nu s-a putut adăuga clientul",
      updateSuccess: "Client actualizat cu succes",
      updateError: "Nu s-a putut actualiza clientul",
      deleteSuccess: "Client șters cu succes",
      deleteError: "Nu s-a putut șterge clientul",
      deleteConfirm: (name) => `Clientul „${name}” va fi șters definitiv.`,
      dialogAddTitle: "Adaugă client nou",
      dialogEditTitle: "Editează clientul",
      dialogAddDesc: "Creează o fișă nouă de client",
      dialogEditDesc: "Actualizează informațiile clientului",
    },
    users: {
      title: "Angajați",
      subtitle: "Gestionează conturile echipei tale",
      addButton: "Adaugă angajat",
      listTitle: "Lista angajaților",
      listDesc: "Vizualizează și configurează rolurile angajaților",
      searchPlaceholder: "Caută după nume, email sau telefon...",
      emptySearch: "Nu s-au găsit angajați",
      emptyList: "Nu există încă angajați. Adaugă primul!",
      loadError: "Nu s-au putut încărca angajații",
      createSuccess: "Angajat adăugat cu succes",
      createError: "Nu s-a putut adăuga angajatul",
      updateSuccess: "Angajat actualizat cu succes",
      updateError: "Nu s-a putut actualiza angajatul",
      deleteSuccess: "Angajat șters cu succes",
      deleteError: "Nu s-a putut șterge angajatul",
      roleSuccess: "Rolul a fost actualizat",
      roleError: "Nu s-a putut actualiza rolul",
      deleteConfirm: (name) => `Angajatul „${name}” va fi șters definitiv.`,
      dialogAddTitle: "Adaugă angajat nou",
      dialogEditTitle: "Editează angajatul",
      dialogAddDesc: "Creează un cont nou pentru angajat",
      dialogEditDesc: "Actualizează datele angajatului",
      passwordKeepHint: "(lasă gol pentru a păstra parola)",
    },
    services: {
      title: "Servicii/produse",
      companySubtitle: "Gestionează catalogul de servicii/produse și prețuri",
      userSubtitle: "Catalogul de servicii/produse",
      addButton: "Adaugă serviciu/produs",
      listTitle: "Lista serviciilor/produselor",
      listDesc: "Vizualizează și editează serviciile/produsele",
      searchPlaceholder: "Caută servicii/produse după nume...",
      emptySearch: "Nu s-au găsit servicii/produse",
      emptyList: "Nu există încă servicii/produse. Adaugă primul!",
      loadError: "Nu s-au putut încărca serviciile/produsele",
      createSuccess: "Poziție adăugată cu succes",
      createError: "Nu s-a putut adăuga serviciul/produsul",
      updateSuccess: "Poziție actualizată cu succes",
      updateError: "Nu s-a putut actualiza serviciul/produsul",
      deleteSuccess: "Poziție ștearsă cu succes",
      deleteError: "Nu s-a putut șterge serviciul/produsul",
      deleteConfirm: (name) => `Serviciul/produsul „${name}” va fi șters definitiv.`,
      dialogAddTitle: "Adaugă serviciu/produs nou",
      dialogEditTitle: "Editează serviciul/produsul",
      dialogAddDesc: "Creează un serviciu/produs nou în catalog",
      dialogEditDesc: "Actualizează numele sau prețul poziției",
    },
    orders: {
      title: "Comenzi",
      userTitle: "Comenzile mele",
      companySubtitle: "Gestionează comenzile și urmărește statusul lor",
      userSubtitle: "Gestionează comenzile tale",
      createButton: "Creează comandă",
      listTitle: "Lista comenzilor",
      listDesc: "Vizualizează și gestionează comenzile",
      searchPlaceholder: "Caută după descriere sau cod...",
      statusPlaceholder: "Filtrează după status",
      emptyFilter: "Nu s-au găsit comenzi pentru filtrele selectate",
      emptyList: "Nu există încă comenzi. Creează prima!",
      orderIdCol: "Cod comandă",
      loadError: "Nu s-au putut încărca comenzile",
      createSuccess: "Comanda a fost creată cu succes",
      createError: "Nu s-a putut crea comanda",
      deleteSuccess: "Comanda a fost ștearsă",
      deleteError: "Nu s-a putut șterge comanda",
      statusSuccess: "Statusul comenzii a fost actualizat",
      statusError: "Nu s-a putut actualiza statusul comenzii",
      deleteConfirm: (shortId) => `Comanda #${shortId} va fi ștearsă definitiv.`,
      dialogStepTitle: (step) => `Comandă nouă — pasul ${step} din 2`,
      dialogStep1Desc: "Introdu detaliile comenzii",
      dialogStep2Desc: "Adaugă servicii/produse în comandă",
      descriptionPlaceholder: "Descrierea comenzii...",
      selectClientPlaceholder: "Alege un client (opțional)",
      addServiceLabel: "Adaugă serviciu/produs",
      selectServicePlaceholder: "Alege un serviciu/produs",
      selectedServicesLabel: "Servicii/produse selectate",
      nextButton: "Continuă",
      backButton: "Înapoi",
      detailsTitle: "Detalii comandă",
      detailsDesc: "Informații complete despre comandă",
      orderDate: "Data comenzii",
      totalAmount: "Suma totală",
      noServicesInOrder: "Nu există servicii/produse în această comandă",
    },
    appointments: {
      title: "Programări",
      userTitle: "Programările mele",
      companySubtitle: "Programează și gestionează vizitele clienților",
      userSubtitle: "Vizualizează și gestionează programările",
      createButton: "Programare nouă",
      listTitle: "Calendar programări",
      listDesc: "Toate vizitele programate",
      searchPlaceholder: "Caută după client sau serviciu/produs...",
      statusPlaceholder: "Filtrează după status",
      emptyFilter: "Nu s-au găsit programări",
      emptyList: "Nu există încă programări. Adaugă prima!",
      loadError: "Nu s-au putut încărca programările",
      createSuccess: "Programarea a fost creată",
      createError: "Nu s-a putut crea programarea",
      updateSuccess: "Programarea a fost actualizată",
      updateError: "Nu s-a putut actualiza programarea",
      statusSuccess: "Statusul programării a fost actualizat",
      statusError: "Nu s-a putut actualiza statusul programării",
      deleteSuccess: "Programarea a fost ștearsă",
      deleteError: "Nu s-a putut șterge programarea",
      deleteConfirm: (clientName) => `Programarea pentru „${clientName}” va fi ștearsă definitiv.`,
      dialogAddTitle: "Programare nouă",
      dialogEditTitle: "Editează programarea",
      dialogAddDesc: "Creează o programare pentru client",
      dialogEditDesc: "Actualizează detaliile programării",
      selectClientPlaceholder: "Alege un client",
      selectServicePlaceholder: "Alege un serviciu/produs",
      commentPlaceholder: "Note suplimentare...",
    },
    reports: {
      title: "Rapoarte",
      subtitle: "Descarcă rapoarte lunare în Excel",
      cardTitle: "Raport lunar",
      cardDesc: "Selectează luna și anul pentru fișierul Excel",
      monthLabel: "Luna",
      yearLabel: "Anul",
      downloadButton: "Descarcă raportul",
      downloading: "Se descarcă...",
      downloadSuccess: "Raport descărcat cu succes",
      downloadError: "Nu s-a putut descărca raportul",
      infoTitle: "Ce conține raportul",
      infoIntro: "Raportul lunar Excel include:",
      infoItems: [
        "Venitul total și comenzile din luna selectată",
        "Statisticile și activitatea clienților",
        "Performanța pe servicii/produse",
        "Rezumatul programărilor",
      ],
    },
    companyProfile: {
      title: "Profil companie",
      subtitle: "Informațiile companiei și perioada de acces",
      infoTitle: "Datele companiei",
      infoDesc: "Detaliile contului companiei",
      accessTitle: "Păstrarea datelor",
      accessDesc:
        "Toți clienții, serviciile/produsele, comenzile și programările sunt păstrate în baza companiei tale. Chiar și după cele 2 săptămâni gratuite, poți vizualiza în continuare datele.",
      subscriptionTitle: "Acces și perioadă",
      expiresOn: "Valabil până la",
      statusLabel: "Status",
      statusActive: "Activ",
      statusExpired: "Perioada gratuită s-a încheiat",
      planStatusExpired: "Abonament expirat",
      renewNote: "Pentru a prelungi accesul după 2 săptămâni, scrie la gera.gde.dom@list.ru.",
      planRenewNote: "Pentru a prelungi planul, scrie la gera.gde.dom@list.ru.",
      renewButton: "Prelungește pe email",
      loadError: "Nu s-a putut încărca profilul companiei",
    },
    userProfile: {
      title: "Profil",
      subtitle: "Informațiile tale personale",
      infoTitle: "Informații personale",
      infoDesc: "Detaliile profilului tău",
      loadError: "Nu s-a putut încărca profilul",
    },
  },

  en: {
    common: {
      brandName: "DniestrCRM",
      loading: "Loading...",
      success: "Success",
      error: "Error",
      save: "Save",
      saving: "Saving...",
      create: "Create",
      creating: "Creating...",
      update: "Update",
      cancel: "Cancel",
      delete: "Delete",
      actions: "Actions",
      optional: "(optional)",
      search: "Search",
      allStatuses: "All Statuses",
      unknown: "Unknown",
      noClient: "No client",
      unknownClient: "Unknown Client",
      unknownService: "Unknown Service/Product",
      areYouSure: "Are you sure?",
      cannotUndo: "This action cannot be undone.",
      backToHome: "Back to home",
      logout: "Log out",
      languageLabel: "Select language",
      statuses: {
        scheduled: "Scheduled",
        inProgress: "In Progress",
        done: "Done",
        canceled: "Canceled",
      },
      roles: {
        employee: "Employee",
        admin: "Admin",
      },
      fields: {
        name: "Name",
        fullName: "Full Name",
        email: "Email",
        phone: "Phone",
        comment: "Comment",
        password: "Password",
        role: "Role",
        client: "Client",
        service: "Service/Product",
        services: "Services/Products",
        description: "Description",
        price: "Price",
        quantity: "Qty",
        total: "Total",
        sum: "Sum",
        status: "Status",
        date: "Date",
        dateTime: "Date & Time",
        location: "City / Location",
        companyName: "Company Name",
      },
    },
    trial: {
      activeTitle: "Free trial (14 days)",
      daysLeft: (days) => `Days left: ${days}`,
      expiredTitle: "Your 2-week free trial has ended",
      expiredText:
        "Your data remains safe and readable. To keep adding and editing records, email gera.gde.dom@list.ru.",
      extendButton: "Email gera.gde.dom@list.ru",
      emailSubject: "Extend access to DniestrCRM",
    },
    auth: {
      loginTitle: "Welcome back",
      loginSubtitle: "Sign in to manage your clients, appointments, and orders.",
      companyTab: "Company",
      userTab: "Employee",
      emailPlaceholder: "you@example.com",
      loginButton: "Log in",
      loggingIn: "Signing in...",
      loginSuccessTitle: "Welcome back",
      loginSuccessDesc: "You are now signed in.",
      loginErrorTitle: "Unable to sign in",
      loginErrorFallback: "Please check your credentials.",
      newCompanyPrompt: "New company?",
      createAccountLink: "Create account (14 days free)",
      registerTitle: "Register Company",
      registerSubtitle: "Create your company account and start your 14-day (2-week) free trial.",
      registerNamePlaceholder: "e.g. Alice Studio",
      registerLocationLabel: "Real location of your shop / salon",
      registerLocationPlaceholder: "Tiraspol, 25 October St. 100 — beauty salon",
      registerLocationHint:
        "Enter the real city and address of your retail point, salon, auto workshop, or office — new registrations are reviewed manually.",
      registerEmailPlaceholder: "company@example.com",
      registerButton: "Register Company",
      registering: "Registering...",
      registerSuccessTitle: "Company registered",
      registerSuccessDesc: "Your 14-day free trial is active. Please log in to continue.",
      registerErrorFallback: "Failed to register company.",
      alreadyHaveAccount: "Already have an account?",
      signInLink: "Log in",
      registeredBanner: "Registration succeeded! Sign in with your email and password.",
      afterTrialNote: "After your 2-week trial, email us to extend access:",
    },
    navCompany: {
      dashboard: "Dashboard",
      clients: "Clients",
      users: "Users",
      orders: "Orders",
      appointments: "Appointments",
      services: "Services/Products",
      reports: "Reports",
      profile: "Company Profile",
    },
    navUser: {
      portalSubtitle: "Employee Portal",
      dashboard: "Dashboard",
      orders: "My Orders",
      appointments: "My Appointments",
      clients: "Clients",
      services: "Services/Products",
      profile: "Profile",
    },
    companyDashboard: {
      title: "Dashboard",
      subtitle: "Overview of your company workspace",
      totalClients: "Total Clients",
      totalOrders: "Total Orders",
      totalRevenue: "Total Revenue",
      totalAppointments: "Active Appointments",
      recentActivityTitle: "Recent Activity",
      recentActivityEmpty: "No recent activity to display",
      quickActionsTitle: "Quick Actions",
      quickActionsDesc: "Use the sidebar to manage clients, appointments, orders, and reports.",
    },
    userDashboard: {
      title: "Dashboard",
      subtitle: "Overview of your orders and appointments",
      totalOrders: "Total Orders",
      completedOrders: "Completed Orders",
      pendingOrders: "Pending Orders",
      upcomingAppointments: "Upcoming Appointments",
      recentOrdersTitle: "Recent Orders",
      recentOrdersDesc: "Your latest orders",
      noOrders: "No orders yet",
      upcomingTitle: "Upcoming Appointments",
      upcomingDesc: "Your scheduled appointments",
      noAppointments: "No upcoming appointments",
      orderLabel: "Order",
      appointmentLabel: "Appointment",
      loadError: "Failed to load dashboard data",
    },
    clients: {
      title: "Clients",
      companySubtitle: "Manage your client database",
      userSubtitle: "Manage your clients",
      addButton: "Add Client",
      listTitle: "Client List",
      listDesc: "View and manage all your clients",
      searchPlaceholder: "Search clients by name, email, or phone...",
      emptySearch: "No clients found matching your search",
      emptyList: "No clients yet. Add your first client!",
      loadError: "Failed to load clients",
      createSuccess: "Client created successfully",
      createError: "Failed to create client",
      updateSuccess: "Client updated successfully",
      updateError: "Failed to update client",
      deleteSuccess: "Client deleted successfully",
      deleteError: "Failed to delete client",
      deleteConfirm: (name) => `This will permanently delete client "${name}". This action cannot be undone.`,
      dialogAddTitle: "Add New Client",
      dialogEditTitle: "Edit Client",
      dialogAddDesc: "Create a new client record",
      dialogEditDesc: "Update client information",
    },
    users: {
      title: "Users",
      subtitle: "Manage your company team accounts",
      addButton: "Add User",
      listTitle: "User List",
      listDesc: "View and manage all company users",
      searchPlaceholder: "Search users by name, email, or phone...",
      emptySearch: "No users found matching your search",
      emptyList: "No users yet. Add your first user!",
      loadError: "Failed to load users",
      createSuccess: "User created successfully",
      createError: "Failed to create user",
      updateSuccess: "User updated successfully",
      updateError: "Failed to update user",
      deleteSuccess: "User deleted successfully",
      deleteError: "Failed to delete user",
      roleSuccess: "User role updated",
      roleError: "Failed to update user role",
      deleteConfirm: (name) => `This will permanently delete user "${name}". This action cannot be undone.`,
      dialogAddTitle: "Add New User",
      dialogEditTitle: "Edit User",
      dialogAddDesc: "Create a new user account",
      dialogEditDesc: "Update user information",
      passwordKeepHint: "(leave blank to keep current)",
    },
    services: {
      title: "Services/Products",
      companySubtitle: "Manage your services and products catalog",
      userSubtitle: "Browse services/products",
      addButton: "Add Service/Product",
      listTitle: "Services/Products List",
      listDesc: "View and manage all your services/products",
      searchPlaceholder: "Search services/products by name...",
      emptySearch: "No services/products found matching your search",
      emptyList: "No services/products yet. Add your first item!",
      loadError: "Failed to load services/products",
      createSuccess: "Item created successfully",
      createError: "Failed to create service/product",
      updateSuccess: "Item updated successfully",
      updateError: "Failed to update service/product",
      deleteSuccess: "Item deleted successfully",
      deleteError: "Failed to delete service/product",
      deleteConfirm: (name) => `This will permanently delete "${name}". This action cannot be undone.`,
      dialogAddTitle: "Add New Service/Product",
      dialogEditTitle: "Edit Service/Product",
      dialogAddDesc: "Create a new service or product",
      dialogEditDesc: "Update service/product information",
    },
    orders: {
      title: "Orders",
      userTitle: "My Orders",
      companySubtitle: "Manage customer orders and track their status",
      userSubtitle: "Manage your orders and track their status",
      createButton: "Create Order",
      listTitle: "Order List",
      listDesc: "View and manage all orders",
      searchPlaceholder: "Search by description or ID...",
      statusPlaceholder: "Filter by status",
      emptyFilter: "No orders found matching your filters",
      emptyList: "No orders yet. Create your first order!",
      orderIdCol: "Order ID",
      loadError: "Failed to load orders data",
      createSuccess: "Order created successfully",
      createError: "Failed to create order",
      deleteSuccess: "Order deleted successfully",
      deleteError: "Failed to delete order",
      statusSuccess: "Order status updated",
      statusError: "Failed to update order status",
      deleteConfirm: (shortId) => `This will permanently delete order #${shortId}. This action cannot be undone.`,
      dialogStepTitle: (step) => `Create New Order — Step ${step} of 2`,
      dialogStep1Desc: "Enter order details",
      dialogStep2Desc: "Add services/products to the order",
      descriptionPlaceholder: "Order description...",
      selectClientPlaceholder: "Select a client (optional)",
      addServiceLabel: "Add Service/Product",
      selectServicePlaceholder: "Select a service/product",
      selectedServicesLabel: "Selected Services/Products",
      nextButton: "Next",
      backButton: "Back",
      detailsTitle: "Order Details",
      detailsDesc: "Complete information about this order",
      orderDate: "Order Date",
      totalAmount: "Total Amount",
      noServicesInOrder: "No services/products added to this order",
    },
    appointments: {
      title: "Appointments",
      userTitle: "My Appointments",
      companySubtitle: "Schedule and manage client appointments",
      userSubtitle: "View and manage your appointments",
      createButton: "New Appointment",
      listTitle: "Appointment Schedule",
      listDesc: "View and manage all scheduled appointments",
      searchPlaceholder: "Search by client or service/product...",
      statusPlaceholder: "Filter by status",
      emptyFilter: "No appointments found matching your filters",
      emptyList: "No appointments yet. Schedule your first one!",
      loadError: "Failed to load appointments data",
      createSuccess: "Appointment created successfully",
      createError: "Failed to create appointment",
      updateSuccess: "Appointment updated successfully",
      updateError: "Failed to update appointment",
      statusSuccess: "Appointment status updated",
      statusError: "Failed to update appointment status",
      deleteSuccess: "Appointment deleted successfully",
      deleteError: "Failed to delete appointment",
      deleteConfirm: (clientName) =>
        `This will permanently delete the appointment with "${clientName}". This action cannot be undone.`,
      dialogAddTitle: "Schedule New Appointment",
      dialogEditTitle: "Edit Appointment",
      dialogAddDesc: "Create a new appointment for a client",
      dialogEditDesc: "Update appointment details",
      selectClientPlaceholder: "Select a client",
      selectServicePlaceholder: "Select a service/product",
      commentPlaceholder: "Additional notes...",
    },
    reports: {
      title: "Reports",
      subtitle: "Download monthly Excel reports",
      cardTitle: "Monthly Report",
      cardDesc: "Select month and year to download Excel report",
      monthLabel: "Month",
      yearLabel: "Year",
      downloadButton: "Download Report",
      downloading: "Downloading...",
      downloadSuccess: "Report downloaded successfully",
      downloadError: "Failed to download report",
      infoTitle: "Report Information",
      infoIntro: "Monthly reports include:",
      infoItems: [
        "Total revenue and orders for the selected month",
        "Client statistics and activity",
        "Service/product performance breakdown",
        "Appointment summaries",
      ],
    },
    companyProfile: {
      title: "Company Profile",
      subtitle: "Manage your company details and access period",
      infoTitle: "Company Information",
      infoDesc: "View your company details",
      accessTitle: "Data Safety",
      accessDesc:
        "All clients, services/products, orders, and appointments stay safely stored for your company. Even after the 2-week trial ends, read access remains available.",
      subscriptionTitle: "Plan & Access",
      expiresOn: "Active Until",
      statusLabel: "Status",
      statusActive: "Active",
      statusExpired: "Trial ended",
      planStatusExpired: "Subscription expired",
      renewNote: "To extend access after your 2-week trial, write to gera.gde.dom@list.ru.",
      planRenewNote: "To renew your plan, write to gera.gde.dom@list.ru.",
      renewButton: "Extend via email",
      loadError: "Failed to load company profile",
    },
    userProfile: {
      title: "Profile",
      subtitle: "View your personal information",
      infoTitle: "Personal Information",
      infoDesc: "Your profile details",
      loadError: "Failed to load profile",
    },
  },
}
