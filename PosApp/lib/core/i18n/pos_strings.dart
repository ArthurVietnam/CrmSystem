enum AppLocale { ru, ro, en }

AppLocale parseLocale(String? code) {
  switch (code) {
    case 'ro':
      return AppLocale.ro;
    case 'en':
      return AppLocale.en;
    default:
      return AppLocale.ru;
  }
}

String localeCode(AppLocale locale) => locale.name;

class PosStrings {
  final AppLocale locale;
  const PosStrings._(this.locale);

  static const ru = PosStrings._(AppLocale.ru);
  static const ro = PosStrings._(AppLocale.ro);
  static const en = PosStrings._(AppLocale.en);

  static PosStrings of(AppLocale locale) {
    switch (locale) {
      case AppLocale.ru:
        return ru;
      case AppLocale.ro:
        return ro;
      case AppLocale.en:
        return en;
    }
  }

  String _pick(String r, String o, String e) =>
      locale == AppLocale.ro ? o : (locale == AppLocale.en ? e : r);

  String get appTitle => _pick('DniestrCRM Касса', 'DniestrCRM Casă', 'DniestrCRM POS');
  String get currency => _pick('руб.', 'rub.', 'RUB');
  String get companyTab => _pick('Компания', 'Companie', 'Company');
  String get employeeTab => _pick('Сотрудник', 'Angajat', 'Employee');
  String get email => _pick('Электронная почта', 'Email', 'Email');
  String get password => _pick('Пароль', 'Parolă', 'Password');
  String get login => _pick('Войти', 'Autentificare', 'Sign in');
  String get loggingIn => _pick('Вход...', 'Se conectează...', 'Signing in...');
  String get serverSettings => _pick('Адрес сервера', 'Adresa serverului', 'Server URL');
  String get loginError => _pick('Неверный email или пароль', 'Email sau parolă incorectă', 'Invalid email or password');
  String get showPassword => _pick('Показать пароль', 'Arată parola', 'Show password');
  String get hidePassword => _pick('Скрыть пароль', 'Ascunde parola', 'Hide password');
  String rateLimitedError(int seconds) => _pick(
        'Слишком много попыток входа. Подождите ${_formatWait(seconds)}.',
        'Prea multe încercări. Așteaptă ${_formatWait(seconds)}.',
        'Too many attempts. Please wait ${_formatWait(seconds)}.',
      );
  String _formatWait(int seconds) {
    final safe = seconds < 1 ? 1 : seconds;
    if (safe >= 60) {
      final mins = (safe / 60).ceil();
      return _pick('$mins мин.', '$mins min.', '$mins min');
    }
    return _pick('$safe сек.', '$safe sec.', '$safe sec');
  }
  String get logout => _pick('Сменить сотрудника', 'Schimbă angajatul', 'Switch staff');
  String get settings => _pick('Настройки', 'Setări', 'Settings');
  String get save => _pick('Сохранить', 'Salvează', 'Save');
  String get cancel => _pick('Отмена', 'Anulare', 'Cancel');
  String get close => _pick('Закрыть', 'Închide', 'Close');
  String get ok => _pick('ОК', 'OK', 'OK');
  String get errorTitle => _pick('Ошибка', 'Eroare', 'Error');
  String get successTitle => _pick('Готово', 'Succes', 'Done');
  String get retry => _pick('Повторить', 'Reîncearcă', 'Retry');
  String get refresh => _pick('Обновить', 'Actualizează', 'Refresh');

  String get bindTitle => _pick('Привязка кассы к устройству', 'Asocierea casei la dispozitiv', 'Bind register to device');
  String get bindDesc => _pick(
        'На этом устройстве ещё не привязана касса компании. Нажмите кнопку ниже, чтобы закрепить её.',
        'Acest dispozitiv nu este încă asociat casei companiei. Apasă butonul de mai jos pentru conectare.',
        'This device is not bound to the company register yet. Tap below to bind it.',
      );
  String get bindBtn => _pick('Привязать это устройство', 'Asociază dispozitivul', 'Bind this device');
  String get wrongDeviceTitle => _pick('Касса привязана к другому устройству', 'Casa este asociată altui dispozitiv', 'Register bound to another device');
  String get wrongDeviceDesc => _pick(
        'Чтобы перенести кассу сюда, сначала отвяжите её в кабинете компании (раздел «Смены»).',
        'Pentru a muta casa aici, dezleagă dispozitivul în cabinetul companiei (secțiunea «Ture»).',
        'Unbind the current device in the company portal (Shifts section) before binding here.',
      );
  String get askAdminBind => _pick('Попросите администратора привязать кассу.', 'Cere administratorului să asocieze casa.', 'Ask an admin to bind this register.');

  String get shiftOpen => _pick('Смена открыта', 'Tură deschisă', 'Shift open');
  String get shiftClosed => _pick('Смена закрыта', 'Tură închisă', 'Shift closed');
  String get shiftExpired => _pick('Истекли 12 часов', 'Au expirat 12 ore', '12h limit reached');
  String timeLeft(String hhmm) => _pick('осталось $hhmm', 'rămas $hhmm', '$hhmm left');
  String get floatLabel => _pick('Размен', 'Rest inițial', 'Float');
  String get cashInDrawer => _pick('В кассе', 'În casă', 'In drawer');
  String get revenueLabel => _pick('Выручка', 'Venit', 'Revenue');
  String get openShiftBtn => _pick('Открыть смену', 'Deschide tura', 'Open shift');
  String get closeShiftBtn => _pick('Закрыть смену', 'Închide tura', 'Close shift');
  String get closeShiftConfirm => _pick(
        'Закрыть текущую смену и сформировать Z-отчёт?',
        'Închizi tura curentă și generezi raportul Z?',
        'Close the current shift and generate a Z-report?',
      );
  String get xReportBtn => _pick('X-отчёт', 'Raport X', 'X-report');
  String get refundBtn => _pick('Возврат', 'Retur', 'Refund');
  String get askAdminOpen => _pick('Попросите администратора открыть смену.', 'Cere administratorului să deschidă tura.', 'Ask an admin to open the shift.');
  String get askAdminClose => _pick('Смена превысила 12 часов. Попросите администратора закрыть её.', 'Tura a depășit 12 ore. Cere administratorului să o închidă.', 'Shift exceeded 12h. Ask an admin to close it.');
  String get openFloatHint => _pick('Укажите начальный размен (необязательно, не входит в выручку).', 'Introdu restul inițial (opțional, nu intră în venit).', 'Enter opening float (optional, excluded from revenue).');

  String get orderMode => _pick('Заказ', 'Comandă', 'Order');
  String get appointmentMode => _pick('Запись', 'Programare', 'Appointment');
  String get payAppointmentsMode => _pick('Оплата записей', 'Plata programărilor', 'Pay bookings');
  String get catalogSearch => _pick('Поиск или штрихкод...', 'Căutare sau cod de bare...', 'Search or barcode...');
  String get catalogEmpty => _pick('Услуги/товары не найдены', 'Nu s-au găsit servicii/produse', 'No services/products found');
  String get cartTitle => _pick('Чек', 'Bon', 'Receipt');
  String get cartEmpty => _pick('Выберите услуги/товары из каталога или отсканируйте штрихкод', 'Selectează servicii/produse sau scanează codul de bare', 'Select services/products or scan a barcode');
  String get clearCart => _pick('Очистить', 'Golește', 'Clear');
  String get subtotal => _pick('Итого', 'Total', 'Total');
  String get clientOptional => _pick('Без клиента', 'Fără client', 'Walk-in');
  String get clientRequired => _pick('Выберите клиента', 'Alege clientul', 'Select client');
  String get clientLabel => _pick('Клиент', 'Client', 'Client');
  String get noteLabel => _pick('Комментарий', 'Comentariu', 'Note');
  String get paymentCash => _pick('Наличные', 'Numerar', 'Cash');
  String get paymentCard => _pick('Карта', 'Card', 'Card');
  String get paymentMixed => _pick('Смешанно', 'Mixt', 'Mixed');
  String get cardStubTitle => _pick('Временно недоступно', 'Indisponibil temporar', 'Temporarily unavailable');
  String get cardStubDesc => _pick('Безналичная оплата пока не подключена — используйте наличные.', 'Plata cu cardul nu este încă activă — folosește numerar.', 'Card payments are not connected yet — use cash.');
  String get receivedLabel => _pick('Получено', 'Primit', 'Tendered');
  String get exactAmount => _pick('Без сдачи', 'Sumă exactă', 'Exact');
  String get changeLabel => _pick('Сдача', 'Rest', 'Change');
  String get shortLabel => _pick('Не хватает', 'Mai lipsesc', 'Short');
  String get checkoutOrder => _pick('Пробить чек', 'Emite bonul', 'Checkout');
  String get createAppointment => _pick('Создать запись', 'Creează programarea', 'Book appointment');
  String get payBtn => _pick('Оплатить', 'Achită', 'Pay');
  String get noUnpaidAppointments => _pick('Нет неоплаченных записей', 'Nu există programări neachitate', 'No unpaid bookings');
  String lastChangeTitle(String amt) => _pick('Прошлая сдача: $amt $currency', 'Ultimul rest: $amt $currency', 'Last change: $amt $currency');
  String lastChangeMeta(String id, String tendered, String total) =>
      _pick('Чек #$id · получено $tendered · сумма $total', 'Bon #$id · primit $tendered · total $total', 'Receipt #$id · tendered $tendered · total $total');
  String insufficientChange(String avail, String needed) =>
      _pick('В кассе недостаточно сдачи: доступно $avail, нужно $needed $currency', 'Rest insuficient în casă: disponibil $avail, necesar $needed $currency', 'Insufficient change: $avail available, $needed needed');
  String insufficientCash(String avail, String needed) =>
      _pick('В кассе недостаточно наличных: доступно $avail, нужно $needed $currency', 'Numerar insuficient în casă: disponibil $avail, necesar $needed $currency', 'Insufficient drawer cash: $avail available, $needed needed');
  String insufficientStock(String name, String avail) =>
      _pick('Недостаточно «$name»: доступно $avail', 'Stoc insuficient «$name»: disponibil $avail', 'Not enough "$name": $avail available');
  String orderDone(String id, String total) => _pick('Чек #$id оплачен · $total $currency', 'Bon #$id achitat · $total $currency', 'Receipt #$id paid · $total $currency');
  String appointmentDone(String id, String total) => _pick('Запись #$id создана · $total $currency', 'Programarea #$id creată · $total $currency', 'Booking #$id created · $total $currency');
  String barcodeNotFound(String code) => _pick('По коду «$code» ничего не найдено', 'Nimic găsit pentru «$code»', 'Nothing found for "$code"');

  String get discardTitle => _pick('Очистить текущий чек?', 'Golești bonul curent?', 'Discard current receipt?');
  String get discardDesc => _pick('В чеке есть несохранённые позиции. При переключении они сбросятся.', 'Există poziții nesalvate în bon. La schimbare vor fi șterse.', 'Unsaved receipt items will be cleared.');
  String get switchBtn => _pick('Переключить', 'Schimbă', 'Switch');

  String get reportXTitle => _pick('X-отчёт (текущая смена)', 'Raport X (tura curentă)', 'X-report (open shift)');
  String get reportZTitle => _pick('Z-отчёт (смена закрыта)', 'Raport Z (tură închisă)', 'Z-report (closed shift)');
  String get reportDisclaimer => _pick('Нефискальный учётный чек (не заменяет сертифицированную ККМ).', 'Bon nefiscal de evidență.', 'Non-fiscal accounting receipt.');
  String get cashSales => _pick('Продажи нал.', 'Vânzări numerar', 'Cash sales');
  String get cardSales => _pick('Продажи безнал.', 'Vânzări card', 'Card sales');
  String get cashRefunds => _pick('Возвраты нал.', 'Retururi numerar', 'Cash refunds');
  String get cardRefunds => _pick('Возвраты безнал.', 'Retururi card', 'Card refunds');
  String get netRevenue => _pick('Чистая выручка', 'Venit net', 'Net revenue');
  String get soldItems => _pick('Проданные позиции', 'Poziții vândute', 'Sold items');
  String get refundsList => _pick('Возвраты', 'Retururi', 'Refunds');
  String get printBtn => _pick('Печать', 'Tipărește', 'Print');
  String get printerSaved => _pick('Настройки сохранены', 'Setări salvate', 'Settings saved');
  String get printerDisabled => _pick('Принтер не настроен (укажите IP:порт в настройках)', 'Imprimanta nu este configurată', 'Printer not configured (set IP:port in settings)');
  String get printOk => _pick('Отправлено на принтер', 'Trimis la imprimantă', 'Sent to printer');
  String get printerSection => _pick('Чековый принтер (ESC/POS по LAN)', 'Imprimantă bonuri (ESC/POS LAN)', 'Receipt printer (ESC/POS LAN)');
  String get printerHost => _pick('IP-адрес принтера', 'IP imprimantă', 'Printer IP');
  String get printerPort => _pick('Порт (обычно 9100)', 'Port (de obicei 9100)', 'Port (usually 9100)');
  String get paperWidth => _pick('Ширина ленты', 'Lățime rolă', 'Paper width');
  String get autoPrint => _pick('Автопечать чека после оплаты', 'Tipărire automată după plată', 'Auto-print after payment');
  String get testPrint => _pick('Тестовый чек', 'Bon de test', 'Test receipt');
  String get labelPrinterSection => _pick('Принтер этикеток (TSPL по LAN)', 'Imprimantă etichete (TSPL LAN)', 'Label printer (TSPL LAN)');
  String get labelSize => _pick('Размер этикетки', 'Dimensiune etichetă', 'Label size');
  String get testLabel => _pick('Тестовая этикетка', 'Etichetă de test', 'Test label');
  String get printLabel => _pick('Печать этикетки', 'Tipărește eticheta', 'Print label');
  String get labelPrinterDisabled => _pick('Принтер этикеток не настроен', 'Imprimanta de etichete nu este configurată', 'Label printer not configured');
  String get unitPcs => _pick('шт', 'buc', 'pcs');
  String get languageLabel => _pick('Язык', 'Limbă', 'Language');
  String get updatesSection => _pick('Обновления', 'Actualizări', 'Updates');
  String get checkUpdates => _pick('Проверить обновления', 'Verifică actualizări', 'Check for updates');
  String get upToDate => _pick('Установлена последняя версия', 'Este instalată ultima versiune', 'You are up to date');
  String updateAvailable(String version) =>
      _pick('Доступна версия $version', 'Versiune nouă $version', 'Update $version available');
  String get updateNow => _pick('Обновить', 'Actualizează', 'Update');
  String get downloadingUpdate => _pick('Загрузка обновления...', 'Se descarcă...', 'Downloading update...');
  String get updateVerifyFailed =>
      _pick('Ошибка проверки целостности файла (SHA-256)', 'Eroare verificare integritate (SHA-256)', 'Integrity check failed (SHA-256)');

  String get refundTitle => _pick('Оформить возврат', 'Înregistrează retur', 'Issue refund');
  String get refundAmount => _pick('Сумма возврата', 'Sumă retur', 'Refund amount');
  String get refundReason => _pick('Причина возврата', 'Motiv retur', 'Reason');
  String get refundOrderId => _pick('ID заказа (GUID или из списка)', 'ID comandă', 'Order ID');
  String get refundSubmit => _pick('Выполнить возврат', 'Confirmă returul', 'Confirm refund');
  String get refundDone => _pick('Возврат оформлен', 'Retur efectuat', 'Refund completed');
  String get noPaidDocs => _pick('Нет оплаченных заказов в текущей смене', 'Nu sunt comenzi achitate în tura curentă', 'No paid orders in current shift');
}
