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
  orderDialogEditTitle: string
  servicesInOrder: string
  addServiceToOrder: string
  orderServicesError: string
  orderUpdateSuccess: string
  orderUpdateError: string
  appointmentDialogCreateTitle: string
  appointmentDialogEditTitle: string
  appointmentDetailsTitle: string
  servicesInAppointment: string
  noServicesInAppointment: string
  addServiceToAppointment: string
  appointmentServicesError: string
  currency: string
  sumCol: string
  allPayments: string
  unsavedCartTitle: string
  unsavedCartDesc: string
  discardAndSwitch: string
}

export const POS_COPY: Record<Locale, PosCopy> = {
  ru: {
    navLabel: "Касса",
    registerTitle: "Касса",
    orderMode: "Заказ",
    appointmentMode: "Запись",
    catalogSearch: "Поиск услуги/товара...",
    catalogEmpty: "Услуги/товары не найдены",
    noServicesHint: "Сначала добавьте позиции в разделе «Услуги/товары»",
    cartTitle: "Чек",
    cartEmpty: "Нажмите на услугу/товар слева, чтобы добавить в чек",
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
    orderDialogEditTitle: "Редактирование заказа",
    servicesInOrder: "Услуги/товары в заказе",
    addServiceToOrder: "Добавить услугу/товар",
    orderServicesError: "Не удалось обновить позиции заказа",
    orderUpdateSuccess: "Заказ обновлён",
    orderUpdateError: "Не удалось обновить заказ",
    appointmentDialogCreateTitle: "Новая запись",
    appointmentDialogEditTitle: "Редактирование записи",
    appointmentDetailsTitle: "Детали записи",
    servicesInAppointment: "Услуги/товары в записи",
    noServicesInAppointment: "В записи пока нет услуг/товаров",
    addServiceToAppointment: "Добавить услугу/товар",
    appointmentServicesError: "Не удалось загрузить услуги/товары записи",
    currency: "руб.",
    sumCol: "Сумма",
    allPayments: "Все оплаты",
    unsavedCartTitle: "Очистить текущий чек?",
    unsavedCartDesc: "В чеке есть несохранённые позиции. При переключении режима они будут сброшены.",
    discardAndSwitch: "Переключить",
  },
  ro: {
    navLabel: "Casă",
    registerTitle: "Casă",
    orderMode: "Comandă",
    appointmentMode: "Programare",
    catalogSearch: "Caută serviciu/produs...",
    catalogEmpty: "Nu s-au găsit servicii/produse",
    noServicesHint: "Adaugă mai întâi poziții în secțiunea «Servicii/produse»",
    cartTitle: "Bon",
    cartEmpty: "Apasă pe un serviciu/produs din stânga pentru a-l adăuga",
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
    orderDialogEditTitle: "Editare comandă",
    servicesInOrder: "Servicii/produse în comandă",
    addServiceToOrder: "Adaugă serviciu/produs",
    orderServicesError: "Nu s-au putut actualiza pozițiile comenzii",
    orderUpdateSuccess: "Comanda a fost actualizată",
    orderUpdateError: "Nu s-a putut actualiza comanda",
    appointmentDialogCreateTitle: "Programare nouă",
    appointmentDialogEditTitle: "Editare programare",
    appointmentDetailsTitle: "Detalii programare",
    servicesInAppointment: "Servicii/produse în programare",
    noServicesInAppointment: "Nu există servicii/produse în programare",
    addServiceToAppointment: "Adaugă serviciu/produs",
    appointmentServicesError: "Nu s-au putut încărca serviciile/produsele programării",
    currency: "rub.",
    sumCol: "Sumă",
    allPayments: "Toate plățile",
    unsavedCartTitle: "Golești bonul curent?",
    unsavedCartDesc: "Există poziții nesalvate în bon. La schimbarea modului acestea vor fi șterse.",
    discardAndSwitch: "Schimbă",
  },
  en: {
    navLabel: "Register",
    registerTitle: "Register",
    orderMode: "Order",
    appointmentMode: "Appointment",
    catalogSearch: "Search service/product...",
    catalogEmpty: "No services/products found",
    noServicesHint: "Add items in the Services/products section first",
    cartTitle: "Receipt",
    cartEmpty: "Tap a service/product on the left to add it to the receipt",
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
    orderDialogEditTitle: "Edit order",
    servicesInOrder: "Services/products in order",
    addServiceToOrder: "Add service/product",
    orderServicesError: "Failed to update order items",
    orderUpdateSuccess: "Order updated",
    orderUpdateError: "Failed to update order",
    appointmentDialogCreateTitle: "New appointment",
    appointmentDialogEditTitle: "Edit appointment",
    appointmentDetailsTitle: "Appointment details",
    servicesInAppointment: "Services/products in appointment",
    noServicesInAppointment: "No services/products in this appointment",
    addServiceToAppointment: "Add service/product",
    appointmentServicesError: "Failed to load appointment services/products",
    currency: "RUB",
    sumCol: "Total",
    allPayments: "All payments",
    unsavedCartTitle: "Discard current receipt?",
    unsavedCartDesc: "There are unsaved items in the receipt. Switching modes will clear them.",
    discardAndSwitch: "Switch",
  },
}
