enum PaymentMethod {
  cash(0),
  card(1),
  mixed(2);

  final int value;
  const PaymentMethod(this.value);

  static PaymentMethod fromJson(dynamic raw) {
    if (raw == 1) return PaymentMethod.card;
    if (raw == 2) return PaymentMethod.mixed;
    return PaymentMethod.cash;
  }
}

enum PaymentStatus {
  unpaid(0),
  paid(1);

  final int value;
  const PaymentStatus(this.value);

  static PaymentStatus fromJson(dynamic raw) =>
      raw == 1 ? PaymentStatus.paid : PaymentStatus.unpaid;
}

enum CashShiftStatus {
  open(0),
  closed(1);

  final int value;
  const CashShiftStatus(this.value);

  static CashShiftStatus fromJson(dynamic raw) =>
      raw == 1 ? CashShiftStatus.closed : CashShiftStatus.open;
}

double _toDouble(dynamic v) {
  if (v is num) return v.toDouble();
  if (v is String) return double.tryParse(v.replaceAll(',', '.')) ?? 0;
  return 0;
}

int _toInt(dynamic v) {
  if (v is int) return v;
  if (v is num) return v.toInt();
  if (v is String) return int.tryParse(v) ?? 0;
  return 0;
}

class SessionInfo {
  final String userType; // "company" | "user"
  final String? userRole; // "Admin" | "Employee" | null
  final String userId;
  final String companyId;
  final String? subscriptionEnd;

  const SessionInfo({
    required this.userType,
    this.userRole,
    required this.userId,
    required this.companyId,
    this.subscriptionEnd,
  });

  bool get canManageCatalog => userType == 'company' || userRole == 'Admin';

  factory SessionInfo.fromJson(Map<String, dynamic> j) => SessionInfo(
        userType: (j['UserType'] ?? j['userType'] ?? 'user').toString(),
        userRole: (j['UserRole'] ?? j['userRole'])?.toString(),
        userId: (j['UserId'] ?? j['userId'] ?? '').toString(),
        companyId: (j['CompanyId'] ?? j['companyId'] ?? '').toString(),
        subscriptionEnd: (j['SubscriptionEnd'] ?? j['subscriptionEnd'])?.toString(),
      );
}

class ClientDto {
  final String id;
  final String name;
  final String? phone;

  const ClientDto({required this.id, required this.name, this.phone});

  factory ClientDto.fromJson(Map<String, dynamic> j) => ClientDto(
        id: (j['Id'] ?? '').toString(),
        name: (j['Name'] ?? '').toString(),
        phone: j['Phone']?.toString(),
      );
}

class ServiceDto {
  final String id;
  final String serviceName;
  final double price;
  final String? barcode;
  final bool trackStock;
  final double stockQty;
  final String? unit;

  const ServiceDto({
    required this.id,
    required this.serviceName,
    required this.price,
    this.barcode,
    this.trackStock = false,
    this.stockQty = 0,
    this.unit,
  });

  factory ServiceDto.fromJson(Map<String, dynamic> j) => ServiceDto(
        id: (j['Id'] ?? '').toString(),
        serviceName: (j['ServiceName'] ?? '').toString(),
        price: _toDouble(j['Price']),
        barcode: j['Barcode']?.toString(),
        trackStock: j['TrackStock'] == true,
        stockQty: _toDouble(j['StockQty']),
        unit: j['Unit']?.toString(),
      );
}

class AppointmentDto {
  final String id;
  final String clientId;
  final DateTime dateTime;
  final double sum;
  final PaymentStatus paymentStatus;

  const AppointmentDto({
    required this.id,
    required this.clientId,
    required this.dateTime,
    required this.sum,
    required this.paymentStatus,
  });

  factory AppointmentDto.fromJson(Map<String, dynamic> j) => AppointmentDto(
        id: (j['Id'] ?? '').toString(),
        clientId: (j['ClientId'] ?? '').toString(),
        dateTime: DateTime.tryParse((j['DateTime'] ?? '').toString()) ?? DateTime.now(),
        sum: _toDouble(j['Sum']),
        paymentStatus: PaymentStatus.fromJson(j['PaymentStatus']),
      );
}

class CashRegisterDto {
  final String id;
  final String name;
  final bool isDeviceBound;

  const CashRegisterDto({required this.id, required this.name, required this.isDeviceBound});

  factory CashRegisterDto.fromJson(Map<String, dynamic> j) => CashRegisterDto(
        id: (j['Id'] ?? '').toString(),
        name: (j['Name'] ?? 'Касса').toString(),
        isDeviceBound: j['IsDeviceBound'] == true,
      );
}

class CashShiftSummaryDto {
  final String id;
  final String registerName;
  final CashShiftStatus status;
  final bool isExpired;
  final DateTime openedAtUtc;
  final DateTime expiresAtUtc;
  final DateTime? closedAtUtc;
  final String openedByName;
  final String? closedByName;
  final double openingFloat;
  final double cashSalesTotal;
  final double cardSalesTotal;
  final double cashRefundsTotal;
  final double cardRefundsTotal;
  final double expectedCashInDrawer;
  final double netRevenue;
  final int salesCount;
  final int refundsCount;

  const CashShiftSummaryDto({
    required this.id,
    required this.registerName,
    required this.status,
    required this.isExpired,
    required this.openedAtUtc,
    required this.expiresAtUtc,
    this.closedAtUtc,
    required this.openedByName,
    this.closedByName,
    required this.openingFloat,
    required this.cashSalesTotal,
    required this.cardSalesTotal,
    required this.cashRefundsTotal,
    required this.cardRefundsTotal,
    required this.expectedCashInDrawer,
    required this.netRevenue,
    required this.salesCount,
    required this.refundsCount,
  });

  factory CashShiftSummaryDto.fromJson(Map<String, dynamic> j) => CashShiftSummaryDto(
        id: (j['Id'] ?? '').toString(),
        registerName: (j['RegisterName'] ?? '').toString(),
        status: CashShiftStatus.fromJson(j['Status']),
        isExpired: j['IsExpired'] == true,
        openedAtUtc: DateTime.tryParse((j['OpenedAtUtc'] ?? '').toString()) ?? DateTime.now(),
        expiresAtUtc: DateTime.tryParse((j['ExpiresAtUtc'] ?? '').toString()) ?? DateTime.now(),
        closedAtUtc: j['ClosedAtUtc'] != null ? DateTime.tryParse(j['ClosedAtUtc'].toString()) : null,
        openedByName: (j['OpenedByName'] ?? '').toString(),
        closedByName: j['ClosedByName']?.toString(),
        openingFloat: _toDouble(j['OpeningFloat']),
        cashSalesTotal: _toDouble(j['CashSalesTotal']),
        cardSalesTotal: _toDouble(j['CardSalesTotal']),
        cashRefundsTotal: _toDouble(j['CashRefundsTotal']),
        cardRefundsTotal: _toDouble(j['CardRefundsTotal']),
        expectedCashInDrawer: _toDouble(j['ExpectedCashInDrawer']),
        netRevenue: _toDouble(j['NetRevenue']),
        salesCount: _toInt(j['SalesCount']),
        refundsCount: _toInt(j['RefundsCount']),
      );
}

class ShiftSoldItemDto {
  final String sourceType;
  final String sourceId;
  final String serviceNameSnapshot;
  final int quantity;
  final double unitPrice;
  final double totalPrice;

  const ShiftSoldItemDto({
    required this.sourceType,
    required this.sourceId,
    required this.serviceNameSnapshot,
    required this.quantity,
    required this.unitPrice,
    required this.totalPrice,
  });

  factory ShiftSoldItemDto.fromJson(Map<String, dynamic> j) => ShiftSoldItemDto(
        sourceType: (j['SourceType'] ?? 'Order').toString(),
        sourceId: (j['SourceId'] ?? '').toString(),
        serviceNameSnapshot: (j['ServiceNameSnapshot'] ?? '').toString(),
        quantity: _toInt(j['Quantity']),
        unitPrice: _toDouble(j['UnitPrice']),
        totalPrice: _toDouble(j['TotalPrice']),
      );
}

class ShiftRefundLineDto {
  final String id;
  final String? orderId;
  final double amount;
  final String reason;
  final String createdByName;

  const ShiftRefundLineDto({
    required this.id,
    this.orderId,
    required this.amount,
    required this.reason,
    required this.createdByName,
  });

  factory ShiftRefundLineDto.fromJson(Map<String, dynamic> j) => ShiftRefundLineDto(
        id: (j['Id'] ?? '').toString(),
        orderId: j['OrderId']?.toString(),
        amount: _toDouble(j['Amount']),
        reason: (j['Reason'] ?? '').toString(),
        createdByName: (j['CreatedByName'] ?? '').toString(),
      );
}

class CashShiftDetailDto extends CashShiftSummaryDto {
  final List<ShiftSoldItemDto> soldItems;
  final List<ShiftRefundLineDto> refunds;

  const CashShiftDetailDto({
    required super.id,
    required super.registerName,
    required super.status,
    required super.isExpired,
    required super.openedAtUtc,
    required super.expiresAtUtc,
    super.closedAtUtc,
    required super.openedByName,
    super.closedByName,
    required super.openingFloat,
    required super.cashSalesTotal,
    required super.cardSalesTotal,
    required super.cashRefundsTotal,
    required super.cardRefundsTotal,
    required super.expectedCashInDrawer,
    required super.netRevenue,
    required super.salesCount,
    required super.refundsCount,
    required this.soldItems,
    required this.refunds,
  });

  factory CashShiftDetailDto.fromJson(Map<String, dynamic> j) {
    final s = CashShiftSummaryDto.fromJson(j);
    final rawItems = (j['SoldItems'] as List?) ?? const [];
    final rawRefunds = (j['Refunds'] as List?) ?? const [];
    return CashShiftDetailDto(
      id: s.id,
      registerName: s.registerName,
      status: s.status,
      isExpired: s.isExpired,
      openedAtUtc: s.openedAtUtc,
      expiresAtUtc: s.expiresAtUtc,
      closedAtUtc: s.closedAtUtc,
      openedByName: s.openedByName,
      closedByName: s.closedByName,
      openingFloat: s.openingFloat,
      cashSalesTotal: s.cashSalesTotal,
      cardSalesTotal: s.cardSalesTotal,
      cashRefundsTotal: s.cashRefundsTotal,
      cardRefundsTotal: s.cardRefundsTotal,
      expectedCashInDrawer: s.expectedCashInDrawer,
      netRevenue: s.netRevenue,
      salesCount: s.salesCount,
      refundsCount: s.refundsCount,
      soldItems: rawItems.whereType<Map<String, dynamic>>().map(ShiftSoldItemDto.fromJson).toList(),
      refunds: rawRefunds.whereType<Map<String, dynamic>>().map(ShiftRefundLineDto.fromJson).toList(),
    );
  }
}

class CurrentShiftStatusDto {
  final CashRegisterDto register;
  final bool deviceMatches;
  final bool cardPaymentsEnabled;
  final CashShiftSummaryDto? shift;

  const CurrentShiftStatusDto({
    required this.register,
    required this.deviceMatches,
    required this.cardPaymentsEnabled,
    this.shift,
  });

  factory CurrentShiftStatusDto.fromJson(Map<String, dynamic> j) => CurrentShiftStatusDto(
        register: CashRegisterDto.fromJson((j['Register'] as Map<String, dynamic>?) ?? const {}),
        deviceMatches: j['DeviceMatches'] == true,
        cardPaymentsEnabled: j['CardPaymentsEnabled'] == true,
        shift: j['Shift'] is Map<String, dynamic>
            ? CashShiftSummaryDto.fromJson(j['Shift'] as Map<String, dynamic>)
            : null,
      );
}

class CartItem {
  final String serviceId;
  final String name;
  final double price;
  final int count;

  const CartItem({
    required this.serviceId,
    required this.name,
    required this.price,
    required this.count,
  });

  double get total => price * count;

  CartItem copyWith({int? count}) =>
      CartItem(serviceId: serviceId, name: name, price: price, count: count ?? this.count);
}

class LastChangeRecord {
  final String id;
  final double total;
  final double tendered;
  final double change;

  const LastChangeRecord({
    required this.id,
    required this.total,
    required this.tendered,
    required this.change,
  });

  Map<String, dynamic> toJson() => {
        'id': id,
        'total': total,
        'tendered': tendered,
        'change': change,
      };

  factory LastChangeRecord.fromJson(Map<String, dynamic> j) => LastChangeRecord(
        id: (j['id'] ?? '').toString(),
        total: _toDouble(j['total']),
        tendered: _toDouble(j['tendered']),
        change: _toDouble(j['change']),
      );
}

class PrinterSettings {
  final String host;
  final int port;
  final int paperMm; // 58 or 80
  final bool autoPrint;
  final String labelHost;
  final int labelPort;
  final int labelWidthMm; // 58 or 40
  final int labelHeightMm; // 40 or 30

  const PrinterSettings({
    this.host = '',
    this.port = 9100,
    this.paperMm = 58,
    this.autoPrint = false,
    this.labelHost = '',
    this.labelPort = 9100,
    this.labelWidthMm = 58,
    this.labelHeightMm = 40,
  });

  bool get isConfigured => host.trim().isNotEmpty && port > 0 && port <= 65535;
  bool get isLabelConfigured => labelHost.trim().isNotEmpty && labelPort > 0 && labelPort <= 65535;
  int get charsPerLine => paperMm >= 80 ? 48 : 32;

  PrinterSettings copyWith({
    String? host,
    int? port,
    int? paperMm,
    bool? autoPrint,
    String? labelHost,
    int? labelPort,
    int? labelWidthMm,
    int? labelHeightMm,
  }) =>
      PrinterSettings(
        host: host ?? this.host,
        port: port ?? this.port,
        paperMm: paperMm ?? this.paperMm,
        autoPrint: autoPrint ?? this.autoPrint,
        labelHost: labelHost ?? this.labelHost,
        labelPort: labelPort ?? this.labelPort,
        labelWidthMm: labelWidthMm ?? this.labelWidthMm,
        labelHeightMm: labelHeightMm ?? this.labelHeightMm,
      );

  Map<String, dynamic> toJson() => {
        'host': host,
        'port': port,
        'paperMm': paperMm,
        'autoPrint': autoPrint,
        'labelHost': labelHost,
        'labelPort': labelPort,
        'labelWidthMm': labelWidthMm,
        'labelHeightMm': labelHeightMm,
      };

  factory PrinterSettings.fromJson(Map<String, dynamic> j) => PrinterSettings(
        host: (j['host'] ?? '').toString(),
        port: _toInt(j['port']) == 0 ? 9100 : _toInt(j['port']),
        paperMm: _toInt(j['paperMm']) == 80 ? 80 : 58,
        autoPrint: j['autoPrint'] == true,
        labelHost: (j['labelHost'] ?? '').toString(),
        labelPort: _toInt(j['labelPort']) == 0 ? 9100 : _toInt(j['labelPort']),
        labelWidthMm: _toInt(j['labelWidthMm']) == 40 ? 40 : 58,
        labelHeightMm: _toInt(j['labelHeightMm']) == 30 ? 30 : 40,
      );
}
