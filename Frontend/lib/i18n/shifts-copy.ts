import type { Locale } from "./config"

export interface ShiftsCopy {
  navTitle: string
  pageTitle: string
  pageSubtitle: string
  registerDefault: string
  shiftOpen: string
  shiftClosed: string
  shiftExpired: string
  timeLeft: (hhmm: string) => string
  floatLabel: string
  cashInDrawer: string
  revenueLabel: string
  openedBy: string
  closedBy: string
  openShiftBtn: string
  openShiftTitle: string
  openShiftFloatHint: string
  closeShiftBtn: string
  closeShiftConfirm: string
  xReportBtn: string
  zReportBtn: string
  refundBtn: string
  switchStaffBtn: string
  bindTitle: string
  bindDesc: string
  bindBtn: string
  boundSuccess: string
  wrongDeviceTitle: string
  wrongDeviceDesc: string
  unbindBtn: string
  unbindConfirm: string
  unboundSuccess: string
  deviceBoundBadge: string
  deviceNotBoundBadge: string
  shiftClosedBanner: string
  shiftExpiredBanner: string
  askAdminOpen: string
  askAdminClose: string
  payAppointmentTab: string
  unpaidAppointmentsEmpty: string
  payBtn: string
  payDialogTitle: string
  paymentCash: string
  paymentCard: string
  paymentMixed: string
  cardStubTitle: string
  cardStubDesc: string
  tenderedRequired: string
  paidBadge: string
  unpaidBadge: string
  refundedBadge: (amount: string) => string
  partialRefundBadge: (amount: string) => string
  refundDialogTitle: string
  refundTargetType: string
  refundTargetOrder: string
  refundTargetAppointment: string
  refundSelectDoc: string
  refundNoPaidDocs: string
  refundModeItems: string
  refundModeAmount: string
  refundReason: string
  refundReasonPlaceholder: string
  refundRemaining: (amount: string) => string
  refundDrawerCash: (amount: string) => string
  refundSubmit: string
  refundSuccess: string
  refundExceedsCash: string
  previousShiftBadge: string
  reportDisclaimer: string
  reportXTitle: string
  reportZTitle: string
  printBtn: string
  refreshBtn: string
  soldItemsTitle: string
  soldItemsEmpty: string
  refundsTitle: string
  refundsEmpty: string
  floatNotInRevenue: string
  cashSales: string
  cardSales: string
  cashRefunds: string
  cardRefunds: string
  netRevenue: string
  colPeriod: string
  colRegister: string
  colStatus: string
  colCash: string
  colRevenue: string
  colRefunds: string
  colStaff: string
  colItem: string
  colQty: string
  colPrice: string
  colTotal: string
  colMethod: string
  shiftsEmpty: string
  detailTitle: string
  lastChangeTitle: (amount: string) => string
  lastChangeMeta: (shortId: string, tendered: string, total: string) => string
  errInsufficientChange: (available: string, needed: string) => string
  errInsufficientCash: (available: string, requested: string) => string
  errors: Record<string, string>
}

export const SHIFTS_COPY: Record<Locale, ShiftsCopy> = {
  ru: {
    navTitle: "Смены",
    pageTitle: "Кассовые смены",
    pageSubtitle: "Контроль открытой и закрытых смен, остатка наличных, продаж и возвратов.",
    registerDefault: "Основная касса",
    shiftOpen: "Смена открыта",
    shiftClosed: "Смена закрыта",
    shiftExpired: "Истекли 12 часов",
    timeLeft: (hhmm) => `осталось ${hhmm}`,
    floatLabel: "Размен",
    cashInDrawer: "В кассе сейчас",
    revenueLabel: "Выручка",
    openedBy: "Открыл",
    closedBy: "Закрыл",
    openShiftBtn: "Открыть смену",
    openShiftTitle: "Открытие смены",
    openShiftFloatHint: "Размен в кассе (необязательно). Не входит в выручку в конце смены.",
    closeShiftBtn: "Закрыть смену",
    closeShiftConfirm: "Закрыть текущую смену и сформировать Z-отчёт?",
    xReportBtn: "X-отчёт",
    zReportBtn: "Z-отчёт",
    refundBtn: "Возврат",
    switchStaffBtn: "Сменить сотрудника",
    bindTitle: "Привяжите устройство кассы",
    bindDesc: "Один раз привяжите этот браузер как рабочее место кассы. При смене сотрудника привязка и смена не сбрасываются.",
    bindBtn: "Сделать это устройство кассой",
    boundSuccess: "Устройство успешно привязано как касса",
    wrongDeviceTitle: "Это устройство не является кассой",
    wrongDeviceDesc: "Касса уже привязана к другому устройству. Отвяжите её в разделе «Смены» у владельца компании, чтобы перенести.",
    unbindBtn: "Отвязать устройство",
    unbindConfirm: "Отвязать текущее устройство от кассы? После этого можно привязать новое.",
    unboundSuccess: "Устройство отвязано от кассы",
    deviceBoundBadge: "Устройство привязано",
    deviceNotBoundBadge: "Устройство не привязано",
    shiftClosedBanner: "Смена закрыта — новые продажи недоступны.",
    shiftExpiredBanner: "Превышен лимит смены 12 часов. Продажи и возвраты заблокированы до закрытия.",
    askAdminOpen: "Попросите администратора открыть смену на кассе.",
    askAdminClose: "Попросите администратора закрыть смену и открыть новую.",
    payAppointmentTab: "Оплата записей",
    unpaidAppointmentsEmpty: "Нет записей, ожидающих оплаты",
    payBtn: "Оплатить",
    payDialogTitle: "Приём оплаты",
    paymentCash: "Наличные",
    paymentCard: "Безнал",
    paymentMixed: "Нал + безнал",
    cardStubTitle: "Временно не работает",
    cardStubDesc: "Оплата картой и смешанная оплата скоро будут подключены. Сейчас доступна оплата наличными.",
    tenderedRequired: "Укажите полученную сумму (не меньше суммы к оплате)",
    paidBadge: "Оплачено",
    unpaidBadge: "Не оплачено",
    refundedBadge: (amount) => `Возврат ${amount}`,
    partialRefundBadge: (amount) => `Частичный возврат ${amount}`,
    refundDialogTitle: "Оформление возврата",
    refundTargetType: "Тип документа",
    refundTargetOrder: "Заказ",
    refundTargetAppointment: "Запись",
    refundSelectDoc: "Выберите оплаченный документ",
    refundNoPaidDocs: "Нет оплаченных документов для возврата",
    refundModeItems: "По позициям",
    refundModeAmount: "Произвольная сумма",
    refundReason: "Причина возврата",
    refundReasonPlaceholder: "Например: клиент передумал",
    refundRemaining: (amount) => `Можно вернуть: ${amount} руб.`,
    refundDrawerCash: (amount) => `Наличные в текущей кассе: ${amount} руб.`,
    refundSubmit: "Оформить возврат",
    refundSuccess: "Возврат успешно оформлен",
    refundExceedsCash: "В текущей кассе недостаточно наличных для этого возврата",
    previousShiftBadge: "из прошлой смены",
    reportDisclaimer: "Внутренний отчёт — не является фискальным чеком ККМ",
    reportXTitle: "X-отчёт (продажи с начала смены)",
    reportZTitle: "Z-отчёт (закрытие смены)",
    printBtn: "Печать",
    refreshBtn: "Обновить",
    soldItemsTitle: "Проданные услуги/товары",
    soldItemsEmpty: "В этой смене продаж пока нет",
    refundsTitle: "Возвраты за смену",
    refundsEmpty: "Возвратов нет",
    floatNotInRevenue: "Размен (не входит в выручку)",
    cashSales: "Продажи наличными",
    cardSales: "Продажи безналом",
    cashRefunds: "Возвраты наличными",
    cardRefunds: "Возвраты безналом",
    netRevenue: "Чистая выручка",
    colPeriod: "Начало / конец",
    colRegister: "Касса",
    colStatus: "Статус",
    colCash: "В кассе",
    colRevenue: "Выручка",
    colRefunds: "Возвраты",
    colStaff: "Открыл / закрыл",
    colItem: "Позиция",
    colQty: "Кол-во",
    colPrice: "Цена",
    colTotal: "Сумма",
    colMethod: "Оплата",
    shiftsEmpty: "Смен пока не было",
    detailTitle: "Детали смены",
    lastChangeTitle: (amount) => `Сдача с прошлого чека: ${amount} руб.`,
    lastChangeMeta: (shortId, tendered, total) => `#${shortId} · получено ${tendered} · чек ${total}`,
    errInsufficientChange: (available, needed) =>
      `В кассе нет денег на сдачу: доступно ${available} руб., нужно сдачи ${needed} руб.`,
    errInsufficientCash: (available, requested) =>
      `В кассе недостаточно наличных: доступно ${available} руб., требуется ${requested} руб.`,
    errors: {
      SHIFT_NOT_OPEN: "Нет открытой смены. Откройте смену, чтобы принять оплату.",
      SHIFT_ALREADY_OPEN: "На этой кассе уже открыта смена.",
      SHIFT_EXPIRED: "Смена превысила 12 часов. Закройте её перед новыми продажами.",
      REGISTER_NOT_BOUND: "Касса ещё не привязана к этому устройству.",
      REGISTER_ALREADY_BOUND: "Касса уже привязана к другому устройству. Сначала отвяжите её в разделе «Смены».",
      REGISTER_DEVICE_MISMATCH: "Это устройство не привязано как касса.",
      CARD_PAYMENTS_DISABLED: "Оплата безналом временно не работает.",
      ALREADY_PAID: "Документ уже оплачен.",
      NOT_PAID: "Нельзя сделать возврат по неоплаченному документу.",
      REFUND_EXCEEDS_REMAINING: "Сумма возврата превышает остаток к возврату.",
      INSUFFICIENT_TENDERED: "Полученная сумма меньше итоговой суммы.",
      EMPTY_DOCUMENT: "В документе нет позиций для оплаты.",
      FORBIDDEN_ROLE: "Это действие доступно только администратору или владельцу компании.",
    },
  },
  ro: {
    navTitle: "Ture",
    pageTitle: "Ture de casă",
    pageSubtitle: "Controlul turei deschise și închise, numerarului, vânzărilor și retururilor.",
    registerDefault: "Casa principală",
    shiftOpen: "Tură deschisă",
    shiftClosed: "Tură închisă",
    shiftExpired: "Expirat 12 ore",
    timeLeft: (hhmm) => `rămas ${hhmm}`,
    floatLabel: "Fond de schimb",
    cashInDrawer: "Numerar în casă",
    revenueLabel: "Încasări",
    openedBy: "Deschis de",
    closedBy: "Închis de",
    openShiftBtn: "Deschide tura",
    openShiftTitle: "Deschiderea turei",
    openShiftFloatHint: "Fondul de schimb (opțional). Nu intră în încasări la închidere.",
    closeShiftBtn: "Închide tura",
    closeShiftConfirm: "Închideți tura curentă și generați raportul Z?",
    xReportBtn: "Raport X",
    zReportBtn: "Raport Z",
    refundBtn: "Retur",
    switchStaffBtn: "Schimbă angajatul",
    bindTitle: "Asociază dispozitivul casei",
    bindDesc: "Asociază acest browser o singură dată drept casă. La schimbarea angajatului tura nu se resetează.",
    bindBtn: "Setează acest dispozitiv ca casă",
    boundSuccess: "Dispozitivul a fost asociat ca casă",
    wrongDeviceTitle: "Acest dispozitiv nu este casa",
    wrongDeviceDesc: "Casa este asociată altui dispozitiv. Dezasociaz-o din secțiunea «Ture».",
    unbindBtn: "Dezasociază dispozitivul",
    unbindConfirm: "Dezasociați dispozitivul curent de la casă?",
    unboundSuccess: "Dispozitivul a fost dezasociat",
    deviceBoundBadge: "Dispozitiv asociat",
    deviceNotBoundBadge: "Neasociat",
    shiftClosedBanner: "Tura este închisă — vânzările noi sunt blocate.",
    shiftExpiredBanner: "Limita de 12 ore a fost depășită. Închideți tura pentru a continua.",
    askAdminOpen: "Rugați administratorul să deschidă tura.",
    askAdminClose: "Rugați administratorul să închidă tura.",
    payAppointmentTab: "Plată programări",
    unpaidAppointmentsEmpty: "Nu există programări de achitat",
    payBtn: "Achită",
    payDialogTitle: "Încasare plată",
    paymentCash: "Numerar",
    paymentCard: "Card",
    paymentMixed: "Numerar + card",
    cardStubTitle: "Temporar indisponibil",
    cardStubDesc: "Plata cu cardul va fi activată în curând. Momentan este disponibil numerarul.",
    tenderedRequired: "Introduceți suma primită (minim totalul)",
    paidBadge: "Achitat",
    unpaidBadge: "Neachitat",
    refundedBadge: (amount) => `Retur ${amount}`,
    partialRefundBadge: (amount) => `Retur parțial ${amount}`,
    refundDialogTitle: "Înregistrare retur",
    refundTargetType: "Tip document",
    refundTargetOrder: "Comandă",
    refundTargetAppointment: "Programare",
    refundSelectDoc: "Selectați documentul achitat",
    refundNoPaidDocs: "Nu există documente achitate",
    refundModeItems: "Pe poziții",
    refundModeAmount: "Sumă liberă",
    refundReason: "Motivul returului",
    refundReasonPlaceholder: "De exemplu: clientul s-a răzgândit",
    refundRemaining: (amount) => `Disponibil pentru retur: ${amount} rub.`,
    refundDrawerCash: (amount) => `Numerar în casa curentă: ${amount} rub.`,
    refundSubmit: "Confirmă returul",
    refundSuccess: "Returul a fost înregistrat",
    refundExceedsCash: "Numerar insuficient în casa curentă",
    previousShiftBadge: "din tura anterioară",
    reportDisclaimer: "Raport intern — nu este bon fiscal",
    reportXTitle: "Raport X (vânzări până acum)",
    reportZTitle: "Raport Z (închidere tură)",
    printBtn: "Tipărește",
    refreshBtn: "Actualizează",
    soldItemsTitle: "Servicii/produse vândute",
    soldItemsEmpty: "Nu există vânzări în această tură",
    refundsTitle: "Retururi în tură",
    refundsEmpty: "Fără retururi",
    floatNotInRevenue: "Fond de schimb (exclus din încasări)",
    cashSales: "Vânzări numerar",
    cardSales: "Vânzări card",
    cashRefunds: "Retururi numerar",
    cardRefunds: "Retururi card",
    netRevenue: "Încasări nete",
    colPeriod: "Început / sfârșit",
    colRegister: "Casă",
    colStatus: "Status",
    colCash: "În casă",
    colRevenue: "Încasări",
    colRefunds: "Retururi",
    colStaff: "Deschis / închis",
    colItem: "Poziție",
    colQty: "Cant.",
    colPrice: "Preț",
    colTotal: "Total",
    colMethod: "Plată",
    shiftsEmpty: "Nu există ture înregistrate",
    detailTitle: "Detalii tură",
    lastChangeTitle: (amount) => `Rest din ultimul bon: ${amount} rub.`,
    lastChangeMeta: (shortId, tendered, total) => `#${shortId} · primit ${tendered} · total ${total}`,
    errInsufficientChange: (available, needed) =>
      `Numerar insuficient pentru rest: disponibil ${available} rub., necesar ${needed} rub.`,
    errInsufficientCash: (available, requested) =>
      `Numerar insuficient: disponibil ${available} rub., solicitat ${requested} rub.`,
    errors: {
      SHIFT_NOT_OPEN: "Nu există o tură deschisă.",
      SHIFT_ALREADY_OPEN: "O tură este deja deschisă.",
      SHIFT_EXPIRED: "Tura a depășit 12 ore. Închideți-o.",
      REGISTER_NOT_BOUND: "Casa nu este asociată acestui dispozitiv.",
      REGISTER_ALREADY_BOUND: "Casa este deja asociată altui dispozitiv.",
      REGISTER_DEVICE_MISMATCH: "Acest dispozitiv nu este autorizat drept casă.",
      CARD_PAYMENTS_DISABLED: "Plata cu cardul este temporar dezactivată.",
      ALREADY_PAID: "Documentul este deja achitat.",
      NOT_PAID: "Nu se poate returna un document neachitat.",
      REFUND_EXCEEDS_REMAINING: "Suma depășește restul disponibil.",
      INSUFFICIENT_TENDERED: "Suma primită este mai mică decât totalul.",
      EMPTY_DOCUMENT: "Documentul nu are poziții.",
      FORBIDDEN_ROLE: "Permis doar administratorului sau proprietarului.",
    },
  },
  en: {
    navTitle: "Shifts",
    pageTitle: "Cash Shifts",
    pageSubtitle: "Monitor open and closed shifts, cash in drawer, sales, and refunds.",
    registerDefault: "Main Register",
    shiftOpen: "Shift open",
    shiftClosed: "Shift closed",
    shiftExpired: "12h expired",
    timeLeft: (hhmm) => `${hhmm} left`,
    floatLabel: "Float",
    cashInDrawer: "Cash in drawer",
    revenueLabel: "Revenue",
    openedBy: "Opened by",
    closedBy: "Closed by",
    openShiftBtn: "Open shift",
    openShiftTitle: "Open cash shift",
    openShiftFloatHint: "Optional opening float. Never counted as revenue at shift close.",
    closeShiftBtn: "Close shift",
    closeShiftConfirm: "Close the current shift and generate the Z-report?",
    xReportBtn: "X-report",
    zReportBtn: "Z-report",
    refundBtn: "Refund",
    switchStaffBtn: "Switch staff",
    bindTitle: "Bind this device as register",
    bindDesc: "Bind this browser once as the cash register. Switching employees keeps the binding and shift intact.",
    bindBtn: "Bind this device",
    boundSuccess: "Device bound as cash register",
    wrongDeviceTitle: "Unauthorized register device",
    wrongDeviceDesc: "This register is bound to another device. Unbind it in Company → Shifts to move it.",
    unbindBtn: "Unbind device",
    unbindConfirm: "Unbind the current register device?",
    unboundSuccess: "Device unbound",
    deviceBoundBadge: "Device bound",
    deviceNotBoundBadge: "Not bound",
    shiftClosedBanner: "Shift is closed — new sales are blocked.",
    shiftExpiredBanner: "12-hour shift limit reached. Close the shift to continue.",
    askAdminOpen: "Ask an administrator to open a shift.",
    askAdminClose: "Ask an administrator to close the shift.",
    payAppointmentTab: "Pay appointments",
    unpaidAppointmentsEmpty: "No unpaid appointments",
    payBtn: "Collect payment",
    payDialogTitle: "Collect payment",
    paymentCash: "Cash",
    paymentCard: "Card",
    paymentMixed: "Cash + Card",
    cardStubTitle: "Temporarily unavailable",
    cardStubDesc: "Card and split payments will be enabled later. Cash is available now.",
    tenderedRequired: "Enter tendered cash (>= total)",
    paidBadge: "Paid",
    unpaidBadge: "Unpaid",
    refundedBadge: (amount) => `Refunded ${amount}`,
    partialRefundBadge: (amount) => `Partial refund ${amount}`,
    refundDialogTitle: "Issue refund",
    refundTargetType: "Document type",
    refundTargetOrder: "Order",
    refundTargetAppointment: "Appointment",
    refundSelectDoc: "Select paid document",
    refundNoPaidDocs: "No paid documents available",
    refundModeItems: "By items",
    refundModeAmount: "Custom amount",
    refundReason: "Refund reason",
    refundReasonPlaceholder: "e.g., customer changed mind",
    refundRemaining: (amount) => `Refundable: ${amount} RUB`,
    refundDrawerCash: (amount) => `Cash in current drawer: ${amount} RUB`,
    refundSubmit: "Issue refund",
    refundSuccess: "Refund issued",
    refundExceedsCash: "Not enough cash in current drawer",
    previousShiftBadge: "from prior shift",
    reportDisclaimer: "Internal report — not a fiscal receipt",
    reportXTitle: "X-report (sales so far)",
    reportZTitle: "Z-report (shift close)",
    printBtn: "Print",
    refreshBtn: "Refresh",
    soldItemsTitle: "Sold services/products",
    soldItemsEmpty: "No sales in this shift yet",
    refundsTitle: "Shift refunds",
    refundsEmpty: "No refunds",
    floatNotInRevenue: "Opening float (excluded from revenue)",
    cashSales: "Cash sales",
    cardSales: "Card sales",
    cashRefunds: "Cash refunds",
    cardRefunds: "Card refunds",
    netRevenue: "Net revenue",
    colPeriod: "Opened / closed",
    colRegister: "Register",
    colStatus: "Status",
    colCash: "In drawer",
    colRevenue: "Revenue",
    colRefunds: "Refunds",
    colStaff: "Opened / closed by",
    colItem: "Item",
    colQty: "Qty",
    colPrice: "Price",
    colTotal: "Total",
    colMethod: "Method",
    shiftsEmpty: "No shifts yet",
    detailTitle: "Shift details",
    lastChangeTitle: (amount) => `Previous change due: ${amount} RUB`,
    lastChangeMeta: (shortId, tendered, total) => `#${shortId} · tendered ${tendered} · total ${total}`,
    errInsufficientChange: (available, needed) =>
      `Not enough cash in drawer for change: available ${available} RUB, change needed ${needed} RUB.`,
    errInsufficientCash: (available, requested) =>
      `Not enough cash in drawer: available ${available} RUB, requested ${requested} RUB.`,
    errors: {
      SHIFT_NOT_OPEN: "No open shift. Open a shift first.",
      SHIFT_ALREADY_OPEN: "A shift is already open on this register.",
      SHIFT_EXPIRED: "Shift exceeded 12 hours. Close it first.",
      REGISTER_NOT_BOUND: "Register is not bound to this device.",
      REGISTER_ALREADY_BOUND: "Register is already bound to another device.",
      REGISTER_DEVICE_MISMATCH: "This device is not authorized as the register.",
      CARD_PAYMENTS_DISABLED: "Card payments are temporarily disabled.",
      ALREADY_PAID: "Already paid.",
      NOT_PAID: "Cannot refund an unpaid document.",
      REFUND_EXCEEDS_REMAINING: "Refund exceeds remaining amount.",
      INSUFFICIENT_TENDERED: "Cash tendered is less than total.",
      EMPTY_DOCUMENT: "No payable items.",
      FORBIDDEN_ROLE: "Only owners or admins can perform this action.",
    },
  },
}
