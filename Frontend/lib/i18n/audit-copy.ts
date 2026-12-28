import type { Locale } from "./config"

export interface AuditCopy {
  navTitle: string
  pageTitle: string
  pageSubtitle: string
  searchPlaceholder: string
  allEntities: string
  allActions: string
  dateFrom: string
  dateTo: string
  resetFilters: string
  empty: string
  loadError: string
  detailLoadError: string
  totalCount: (count: number) => string
  pageLabel: (page: number, totalPages: number) => string
  prev: string
  next: string
  colTime: string
  colEntity: string
  colAction: string
  colSummary: string
  colActor: string
  colTrace: string
  drawerTitle: string
  traceIdLabel: string
  copyTrace: string
  copiedTrace: string
  filterByTrace: string
  activeTraceFilter: (id: string) => string
  actorLabel: string
  entityLabel: string
  actionLabel: string
  timeLabel: string
  diffTitle: string
  diffEmpty: string
  colField: string
  colFrom: string
  colTo: string
  rawJsonTitle: string
  beforeLabel: string
  afterLabel: string
  traceChainTitle: string
  traceChainEmpty: string
  currentEvent: string
  historyTitle: string
  historyEmpty: string
  historyLoadBtn: string
  entities: Record<string, string>
  actions: Record<string, string>
  actors: Record<string, string>
  fields: Record<string, string>
}

export const AUDIT_COPY: Record<Locale, AuditCopy> = {
  ru: {
    navTitle: "Журнал",
    pageTitle: "Журнал событий",
    pageSubtitle: "Кто, что и когда создал или изменил в заказах, записях и услугах/товарах.",
    searchPlaceholder: "Поиск по описанию, автору или коду цепочки…",
    allEntities: "Все объекты",
    allActions: "Все действия",
    dateFrom: "С даты",
    dateTo: "По дату",
    resetFilters: "Сбросить",
    empty: "Событий не найдено",
    loadError: "Не удалось загрузить журнал событий",
    detailLoadError: "Не удалось загрузить детали события",
    totalCount: (count) => `Всего: ${count}`,
    pageLabel: (page, totalPages) => `Стр. ${page} из ${totalPages}`,
    prev: "Назад",
    next: "Далее",
    colTime: "Время",
    colEntity: "Объект",
    colAction: "Действие",
    colSummary: "Описание",
    colActor: "Автор",
    colTrace: "Цепочка",
    drawerTitle: "Детали события",
    traceIdLabel: "Код цепочки",
    copyTrace: "Копировать",
    copiedTrace: "Скопировано",
    filterByTrace: "Показать всю цепочку",
    activeTraceFilter: (id) => `Цепочка: ${id.slice(0, 12)}…`,
    actorLabel: "Кто выполнил",
    entityLabel: "Объект",
    actionLabel: "Действие",
    timeLabel: "Дата и время",
    diffTitle: "Изменения (Было → Стало)",
    diffEmpty: "Построчных изменений нет — посмотрите снимок ниже.",
    colField: "Поле",
    colFrom: "Было",
    colTo: "Стало",
    rawJsonTitle: "Исходный снимок",
    beforeLabel: "До",
    afterLabel: "После",
    traceChainTitle: "Связанные события в операции",
    traceChainEmpty: "Других событий в этой цепочке нет.",
    currentEvent: "текущее",
    historyTitle: "История изменений",
    historyEmpty: "История пока пуста",
    historyLoadBtn: "Показать историю",
    entities: {
      Order: "Заказ",
      OrderService: "Позиция заказа",
      Appointment: "Запись",
      AppointmentService: "Позиция записи",
      Service: "Услуга/товар",
      Client: "Клиент",
      User: "Сотрудник",
    },
    actions: {
      Created: "Создание",
      Updated: "Изменение",
      StatusChanged: "Смена статуса",
      RoleChanged: "Смена роли",
      PasswordChanged: "Смена пароля",
      Deleted: "Удаление",
      ItemAdded: "Добавлена позиция",
      ItemUpdated: "Изменена позиция",
      ItemRemoved: "Удалена позиция",
    },
    actors: {
      Company: "Владелец",
      User: "Сотрудник",
      System: "Система",
    },
    fields: {
      Id: "Идентификатор",
      Name: "Имя",
      Phone: "Телефон",
      Email: "Эл. почта",
      Role: "Роль",
      ClientId: "Клиент",
      OrderId: "Заказ",
      AppointmentId: "Запись",
      ServiceId: "Услуга/товар",
      ServiceNameSnapshot: "Название (снимок)",
      ServiceName: "Название",
      Description: "Описание",
      Comment: "Комментарий",
      Status: "Статус",
      Sum: "Сумма",
      Price: "Цена",
      Count: "Количество",
      TotalPrice: "Итого",
      Date: "Дата создания",
      DateTime: "Дата и время записи",
    },
  },
  ro: {
    navTitle: "Jurnal",
    pageTitle: "Jurnal evenimente",
    pageSubtitle: "Cine, ce și când a creat sau modificat în comenzi, programări și servicii/produse.",
    searchPlaceholder: "Căutare după descriere, autor sau cod trasă…",
    allEntities: "Toate obiectele",
    allActions: "Toate acțiunile",
    dateFrom: "De la",
    dateTo: "Până la",
    resetFilters: "Resetează",
    empty: "Nu au fost găsite evenimente",
    loadError: "Nu s-a putut încărca jurnalul",
    detailLoadError: "Nu s-au putut încărca detaliile evenimentului",
    totalCount: (count) => `Total: ${count}`,
    pageLabel: (page, totalPages) => `Pag. ${page} din ${totalPages}`,
    prev: "Înapoi",
    next: "Înainte",
    colTime: "Timp",
    colEntity: "Obiect",
    colAction: "Acțiune",
    colSummary: "Descriere",
    colActor: "Autor",
    colTrace: "Trasă",
    drawerTitle: "Detalii eveniment",
    traceIdLabel: "Cod trasă",
    copyTrace: "Copiază",
    copiedTrace: "Copiat",
    filterByTrace: "Filtrează după trasă",
    activeTraceFilter: (id) => `Trasă: ${id.slice(0, 12)}…`,
    actorLabel: "Executat de",
    entityLabel: "Obiect",
    actionLabel: "Acțiune",
    timeLabel: "Data și ora",
    diffTitle: "Modificări (Înainte → După)",
    diffEmpty: "Nu există diferențe pe câmpuri — vezi instantaneul mai jos.",
    colField: "Câmp",
    colFrom: "Înainte",
    colTo: "După",
    rawJsonTitle: "Instantaneu brut JSON",
    beforeLabel: "Înainte",
    afterLabel: "După",
    traceChainTitle: "Evenimente din aceeași operațiune",
    traceChainEmpty: "Nu există alte evenimente în această trasă.",
    currentEvent: "curent",
    historyTitle: "Istoric modificări",
    historyEmpty: "Încă nu există istoric",
    historyLoadBtn: "Afișează istoricul",
    entities: {
      Order: "Comandă",
      OrderService: "Poziție comandă",
      Appointment: "Programare",
      AppointmentService: "Poziție programare",
      Service: "Serviciu/produs",
      Client: "Client",
      User: "Angajat",
    },
    actions: {
      Created: "Creare",
      Updated: "Modificare",
      StatusChanged: "Schimbare status",
      RoleChanged: "Schimbare rol",
      PasswordChanged: "Schimbare parolă",
      Deleted: "Ștergere",
      ItemAdded: "Poziție adăugată",
      ItemUpdated: "Poziție modificată",
      ItemRemoved: "Poziție ștearsă",
    },
    actors: {
      Company: "Proprietar",
      User: "Angajat",
      System: "Sistem",
    },
    fields: {
      Id: "Identificator",
      Name: "Nume",
      Phone: "Telefon",
      Email: "E-mail",
      Role: "Rol",
      ClientId: "Client",
      OrderId: "Comandă",
      AppointmentId: "Programare",
      ServiceId: "Serviciu/produs",
      ServiceNameSnapshot: "Denumire (instantaneu)",
      ServiceName: "Denumire",
      Description: "Descriere",
      Comment: "Comentariu",
      Status: "Status",
      Sum: "Sumă",
      Price: "Preț",
      Count: "Cantitate",
      TotalPrice: "Total",
      Date: "Data creării",
      DateTime: "Data și ora",
    },
  },
  en: {
    navTitle: "Audit Log",
    pageTitle: "Audit Log",
    pageSubtitle: "Who created or changed orders, appointments, and services/products — and when.",
    searchPlaceholder: "Search summary, actor, or trace ID…",
    allEntities: "All objects",
    allActions: "All actions",
    dateFrom: "From date",
    dateTo: "To date",
    resetFilters: "Reset",
    empty: "No events found",
    loadError: "Failed to load audit events",
    detailLoadError: "Failed to load event details",
    totalCount: (count) => `Total: ${count}`,
    pageLabel: (page, totalPages) => `Page ${page} of ${totalPages}`,
    prev: "Prev",
    next: "Next",
    colTime: "Time",
    colEntity: "Object",
    colAction: "Action",
    colSummary: "Summary",
    colActor: "Actor",
    colTrace: "Trace",
    drawerTitle: "Event Details",
    traceIdLabel: "Trace ID",
    copyTrace: "Copy",
    copiedTrace: "Copied",
    filterByTrace: "Filter by trace",
    activeTraceFilter: (id) => `Trace: ${id.slice(0, 12)}…`,
    actorLabel: "Performed by",
    entityLabel: "Object",
    actionLabel: "Action",
    timeLabel: "Timestamp",
    diffTitle: "Changes (Before → After)",
    diffEmpty: "No field-level diff — inspect the snapshot below.",
    colField: "Field",
    colFrom: "Before",
    colTo: "After",
    rawJsonTitle: "Raw Snapshot JSON",
    beforeLabel: "Before",
    afterLabel: "After",
    traceChainTitle: "Related Events in Trace",
    traceChainEmpty: "No other events share this trace.",
    currentEvent: "current",
    historyTitle: "Change History",
    historyEmpty: "No history recorded yet",
    historyLoadBtn: "Show history",
    entities: {
      Order: "Order",
      OrderService: "Order item",
      Appointment: "Appointment",
      AppointmentService: "Appointment item",
      Service: "Service/Product",
      Client: "Client",
      User: "Staff",
    },
    actions: {
      Created: "Created",
      Updated: "Updated",
      StatusChanged: "Status changed",
      RoleChanged: "Role changed",
      PasswordChanged: "Password changed",
      Deleted: "Deleted",
      ItemAdded: "Item added",
      ItemUpdated: "Item updated",
      ItemRemoved: "Item removed",
    },
    actors: {
      Company: "Owner",
      User: "Staff",
      System: "System",
    },
    fields: {
      Id: "ID",
      Name: "Name",
      Phone: "Phone",
      Email: "Email",
      Role: "Role",
      ClientId: "Client",
      OrderId: "Order",
      AppointmentId: "Appointment",
      ServiceId: "Service/Product",
      ServiceNameSnapshot: "Name (snapshot)",
      ServiceName: "Name",
      Description: "Description",
      Comment: "Comment",
      Status: "Status",
      Sum: "Sum",
      Price: "Price",
      Count: "Quantity",
      TotalPrice: "Total",
      Date: "Created at",
      DateTime: "Scheduled at",
    },
  },
}
