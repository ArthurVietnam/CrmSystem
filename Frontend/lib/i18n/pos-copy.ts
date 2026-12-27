import type { Locale } from "./config"

export interface PosCopy {
  navLabel: string
  registerTitle: string
  orderMode: string
  appointmentMode: string
  catalogSearch: string
  catalogEmpty: string
  noServicesHint: string
  cartTitle: string
  cartEmpty: string
  itemsCount: (count: number) => string
  clearCart: string
  subtotal: string
  receivedLabel: string
  exactAmount: string
  changeLabel: string
  shortLabel: string
  clientLabel: string
  clientOptional: string
  clientRequired: string
  dateTimeLabel: string
  noteLabel: string
  orderNotePlaceholder: string
  appointmentNotePlaceholder: string
  createOrderCta: string
  createAppointmentCta: string
  creating: string
  recentTitle: string
  recentEmpty: string
  receiptDoneOrder: (shortId: string, total: string) => string
  receiptDoneAppointment: (shortId: string, total: string) => string
  newTicket: string
  orderDialogTitle: string
  appointmentDialogCreateTitle: string
  appointmentDialogEditTitle: string
  appointmentDetailsTitle: string
  servicesInAppointment: string
  noServicesInAppointment: string
  addServiceToAppointment: string
  appointmentServicesError: string
  currency: string
  sumCol: string
}

export const POS_COPY: Record<Locale, PosCopy> = {
  ru: {
    navLabel: "Касса",
    registerTitle: "Касса",
    orderMode: "Заказ",
    appointmentMode: "Запись",
    catalogSearch: "Поиск услуги...",
    catalogEmpty: "Услуги не найдены",
    noServicesHint: "Сначала добавьте услуги в разделе «Услуги»",
    cartTitle: "Чек",
    cartEmpty: "Нажмите на услугу слева, чтобы добавить в чек",
    itemsCount: (count) => `Позиций: ${count}`,
    clearCart: "Очистить",
    subtotal: "Итого",
    receivedLabel: "Получено",
    exactAmount: "Без сдачи",
    changeLabel: "Сдача",
    shortLabel: "Не хватает",
    clientLabel: "Клиент",
    clientOptional: "Без клиента",
    clientRequired: "Выберите клиента",
    dateTimeLabel: "Дата и время",
    noteLabel: "Комментарий",
    orderNotePlaceholder: "Примечание к заказу...",
    appointmentNotePlaceholder: "Пожелания к записи...",
    createOrderCta: "Оформить заказ",
    createAppointmentCta: "Создать запись",
    creating: "Сохранение...",
    recentTitle: "Последние за сегодня",
    recentEmpty: "Пока нет оформленных чеков",
    receiptDoneOrder: (id, total) => `Заказ #${id} оформлен · ${total}`,
    receiptDoneAppointment: (id, total) => `Запись #${id} создана · ${total}`,
    newTicket: "Новый чек",
    orderDialogTitle: "Новый заказ",
    appointmentDialogCreateTitle: "Новая запись",
    appointmentDialogEditTitle: "Редактирование записи",
    appointmentDetailsTitle: "Детали записи",
    servicesInAppointment: "Услуги в записи",
    noServicesInAppointment: "В записи пока нет услуг",
    addServiceToAppointment: "Добавить услугу",
    appointmentServicesError: "Не удалось загрузить услуги записи",
    currency: "руб.",
    sumCol: "Сумма",
  },
  ro: {
    navLabel: "Casă",
    registerTitle: "Casă",
    orderMode: "Comandă",
    appointmentMode: "Programare",
    catalogSearch: "Caută serviciu...",
    catalogEmpty: "Nu s-au găsit servicii",
    noServicesHint: "Adaugă mai întâi servicii în secțiunea «Servicii»",
    cartTitle: "Bon",
    cartEmpty: "Apasă pe un serviciu din stânga pentru a-l adăuga",
    itemsCount: (count) => `Poziții: ${count}`,
    clearCart: "Golește",
    subtotal: "Total",
    receivedLabel: "Primit",
    exactAmount: "Sumă exactă",
    changeLabel: "Rest",
    shortLabel: "Mai lipsesc",
    clientLabel: "Client",
    clientOptional: "Fără client",
    clientRequired: "Alege clientul",
    dateTimeLabel: "Data și ora",
    noteLabel: "Comentariu",
    orderNotePlaceholder: "Notă pentru comandă...",
    appointmentNotePlaceholder: "Detalii pentru programare...",
    createOrderCta: "Finalizează comanda",
    createAppointmentCta: "Creează programarea",
    creating: "Se salvează...",
    recentTitle: "Ultimele de azi",
    recentEmpty: "Încă nu sunt bonuri emise",
    receiptDoneOrder: (id, total) => `Comanda #${id} creată · ${total}`,
    receiptDoneAppointment: (id, total) => `Programarea #${id} creată · ${total}`,
    newTicket: "Bon nou",
    orderDialogTitle: "Comandă nouă",
    appointmentDialogCreateTitle: "Programare nouă",
    appointmentDialogEditTitle: "Editare programare",
    appointmentDetailsTitle: "Detalii programare",
    servicesInAppointment: "Servicii în programare",
    noServicesInAppointment: "Nu există servicii în programare",
    addServiceToAppointment: "Adaugă serviciu",
    appointmentServicesError: "Nu s-au putut încărca serviciile programării",
    currency: "rub.",
    sumCol: "Sumă",
  },
  en: {
    navLabel: "Register",
    registerTitle: "Register",
    orderMode: "Order",
    appointmentMode: "Appointment",
    catalogSearch: "Search services...",
    catalogEmpty: "No services found",
    noServicesHint: "Add services in the Services section first",
    cartTitle: "Receipt",
    cartEmpty: "Tap a service on the left to add it to the receipt",
    itemsCount: (count) => `Items: ${count}`,
    clearCart: "Clear",
    subtotal: "Total",
    receivedLabel: "Tendered",
    exactAmount: "Exact",
    changeLabel: "Change",
    shortLabel: "Short",
    clientLabel: "Client",
    clientOptional: "Walk-in",
    clientRequired: "Select client",
    dateTimeLabel: "Date & time",
    noteLabel: "Note",
    orderNotePlaceholder: "Order note...",
    appointmentNotePlaceholder: "Appointment note...",
    createOrderCta: "Checkout order",
    createAppointmentCta: "Book appointment",
    creating: "Saving...",
    recentTitle: "Recent today",
    recentEmpty: "No receipts yet",
    receiptDoneOrder: (id, total) => `Order #${id} created · ${total}`,
    receiptDoneAppointment: (id, total) => `Appointment #${id} booked · ${total}`,
    newTicket: "New receipt",
    orderDialogTitle: "New order",
    appointmentDialogCreateTitle: "New appointment",
    appointmentDialogEditTitle: "Edit appointment",
    appointmentDetailsTitle: "Appointment details",
    servicesInAppointment: "Services in appointment",
    noServicesInAppointment: "No services in this appointment",
    addServiceToAppointment: "Add service",
    appointmentServicesError: "Failed to load appointment services",
    currency: "RUB",
    sumCol: "Total",
  },
}
