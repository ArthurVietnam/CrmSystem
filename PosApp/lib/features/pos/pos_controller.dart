import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../core/models/dtos.dart';
import '../../core/network/api_client.dart';
import '../../core/printing/printer_service.dart';
import '../../core/storage/secure_store.dart';
import '../auth/auth_provider.dart';

enum PosMode { order, appointment, payAppointments }

class PosState {
  final bool loading;
  final bool busy;
  final String? error;
  final PosMode mode;
  final List<ClientDto> clients;
  final List<ServiceDto> services;
  final List<AppointmentDto> unpaidAppointments;
  final CurrentShiftStatusDto? shiftStatus;
  final List<CartItem> cart;
  final LastChangeRecord? lastChange;

  const PosState({
    this.loading = true,
    this.busy = false,
    this.error,
    this.mode = PosMode.order,
    this.clients = const [],
    this.services = const [],
    this.unpaidAppointments = const [],
    this.shiftStatus,
    this.cart = const [],
    this.lastChange,
  });

  double get cartTotal => cart.fold<double>(0, (sum, i) => sum + i.total);
  int get cartCount => cart.fold<int>(0, (sum, i) => sum + i.count);
  bool get hasOpenShift {
    final s = shiftStatus?.shift;
    return s != null && s.status == CashShiftStatus.open && !isShiftExpired;
  }

  bool get isShiftExpired {
    final s = shiftStatus?.shift;
    if (s == null) return false;
    return s.isExpired || s.expiresAtUtc.isBefore(DateTime.now().toUtc());
  }

  bool get canSell =>
      (shiftStatus?.register.isDeviceBound ?? false) &&
      (shiftStatus?.deviceMatches ?? false) &&
      hasOpenShift;

  PosState copyWith({
    bool? loading,
    bool? busy,
    String? error,
    bool clearError = false,
    PosMode? mode,
    List<ClientDto>? clients,
    List<ServiceDto>? services,
    List<AppointmentDto>? unpaidAppointments,
    CurrentShiftStatusDto? shiftStatus,
    List<CartItem>? cart,
    LastChangeRecord? lastChange,
    bool clearLastChange = false,
  }) =>
      PosState(
        loading: loading ?? this.loading,
        busy: busy ?? this.busy,
        error: clearError ? null : (error ?? this.error),
        mode: mode ?? this.mode,
        clients: clients ?? this.clients,
        services: services ?? this.services,
        unpaidAppointments: unpaidAppointments ?? this.unpaidAppointments,
        shiftStatus: shiftStatus ?? this.shiftStatus,
        cart: cart ?? this.cart,
        lastChange: clearLastChange ? null : (lastChange ?? this.lastChange),
      );
}

class PosController extends Notifier<PosState> {
  final _printer = LanTcpPrinter();

  @override
  PosState build() {
    Future.microtask(loadAll);
    return const PosState();
  }

  ApiClient get _api => ref.read(apiClientProvider);
  SecureStore get _store => ref.read(secureStoreProvider);

  Future<void> loadAll() async {
    state = state.copyWith(loading: true, clearError: true);
    try {
      final results = await Future.wait<dynamic>([
        _api.get('/api/Client/GetByCompany'),
        _api.get('/api/Service/GetByCompany'),
        _api.get('/api/Shifts/current', withRegisterToken: true),
        _api.get('/api/Appointment/GetByCompany'),
        _store.getLastChange(),
      ]);

      final clients = ((results[0] as List?) ?? const [])
          .whereType<Map<String, dynamic>>()
          .map(ClientDto.fromJson)
          .toList();
      final services = ((results[1] as List?) ?? const [])
          .whereType<Map<String, dynamic>>()
          .map(ServiceDto.fromJson)
          .toList();
      final shiftStatus = CurrentShiftStatusDto.fromJson(
        (results[2] as Map<String, dynamic>?) ?? const {},
      );
      final unpaid = ((results[3] as List?) ?? const [])
          .whereType<Map<String, dynamic>>()
          .map(AppointmentDto.fromJson)
          .where((a) => a.paymentStatus != PaymentStatus.paid && a.sum > 0)
          .toList();
      final lastChange = results[4] as LastChangeRecord?;

      state = state.copyWith(
        loading: false,
        clients: clients,
        services: services,
        shiftStatus: shiftStatus,
        unpaidAppointments: unpaid,
        lastChange: lastChange,
        clearLastChange: lastChange == null,
      );
    } on ApiException catch (e) {
      state = state.copyWith(loading: false, error: e.message);
    } catch (e) {
      state = state.copyWith(loading: false, error: e.toString());
    }
  }

  Future<void> refreshServices() async {
    try {
      final raw = await _api.get('/api/Service/GetByCompany');
      final services = ((raw as List?) ?? const [])
          .whereType<Map<String, dynamic>>()
          .map(ServiceDto.fromJson)
          .toList();
      state = state.copyWith(services: services);
    } catch (_) {}
  }

  Future<void> refreshShift() async {
    try {
      final raw = await _api.get('/api/Shifts/current', withRegisterToken: true);
      final status = CurrentShiftStatusDto.fromJson((raw as Map<String, dynamic>?) ?? const {});
      state = state.copyWith(shiftStatus: status);
    } catch (_) {}
  }

  Future<void> refreshUnpaidAppointments() async {
    try {
      final raw = await _api.get('/api/Appointment/GetByCompany');
      final unpaid = ((raw as List?) ?? const [])
          .whereType<Map<String, dynamic>>()
          .map(AppointmentDto.fromJson)
          .where((a) => a.paymentStatus != PaymentStatus.paid && a.sum > 0)
          .toList();
      state = state.copyWith(unpaidAppointments: unpaid);
    } catch (_) {}
  }

  void setMode(PosMode next, {bool clearCart = true}) {
    state = state.copyWith(
      mode: next,
      cart: clearCart ? const [] : state.cart,
    );
    if (next == PosMode.payAppointments) {
      refreshUnpaidAppointments();
    }
  }

  bool addService(ServiceDto service) {
    final idx = state.cart.indexWhere((c) => c.serviceId == service.id);
    final currentCount = idx >= 0 ? state.cart[idx].count : 0;
    if (service.trackStock && currentCount + 1 > service.stockQty + 0.0001) {
      return false;
    }
    final updated = List<CartItem>.from(state.cart);
    if (idx >= 0) {
      updated[idx] = updated[idx].copyWith(count: currentCount + 1);
    } else {
      updated.add(CartItem(
        serviceId: service.id,
        name: service.serviceName,
        price: service.price,
        count: 1,
      ));
    }
    state = state.copyWith(cart: updated);
    return true;
  }

  /// Finds matching service: exact barcode first, then ID exact/prefix or exact case-insensitive name.
  ServiceDto? findByScannerCode(String rawCode) {
    final code = rawCode.trim().toLowerCase();
    if (code.isEmpty) return null;
    for (final svc in state.services) {
      final bc = svc.barcode?.trim().toLowerCase();
      if (bc != null && bc.isNotEmpty && bc == code) {
        return svc;
      }
    }
    for (final svc in state.services) {
      if (svc.id.toLowerCase() == code ||
          svc.id.toLowerCase().startsWith(code) ||
          svc.serviceName.toLowerCase() == code) {
        return svc;
      }
    }
    return null;
  }

  /// Matches exact barcode first, then ID exact/prefix or exact case-insensitive name.
  ServiceDto? addByScannerCode(String rawCode) {
    final svc = findByScannerCode(rawCode);
    if (svc == null) return null;
    return addService(svc) ? svc : null;
  }

  Future<void> printLabel(ServiceDto service, {int copies = 1}) async {
    final auth = ref.read(authProvider);
    final bytes = TsplLabelBuilder.buildProductLabel(
      settings: auth.printer,
      s: auth.strings,
      service: service,
      copies: copies,
    );
    await _printer.sendLabel(auth.printer, bytes);
  }

  bool updateQty(String serviceId, int delta) {
    if (delta > 0) {
      final svcIdx = state.services.indexWhere((s) => s.id == serviceId);
      if (svcIdx >= 0) {
        final svc = state.services[svcIdx];
        if (svc.trackStock) {
          final itemIdx = state.cart.indexWhere((c) => c.serviceId == serviceId);
          final current = itemIdx >= 0 ? state.cart[itemIdx].count : 0;
          if (current + delta > svc.stockQty + 0.0001) {
            return false;
          }
        }
      }
    }
    final updated = <CartItem>[];
    for (final item in state.cart) {
      if (item.serviceId != serviceId) {
        updated.add(item);
      } else {
        final next = item.count + delta;
        if (next > 0) updated.add(item.copyWith(count: next));
      }
    }
    state = state.copyWith(cart: updated);
    return true;
  }

  void removeItem(String serviceId) {
    state = state.copyWith(
      cart: state.cart.where((i) => i.serviceId != serviceId).toList(),
    );
  }

  void clearCart() {
    state = state.copyWith(cart: const []);
  }

  Future<void> clearLastChange() async {
    await _store.clearLastChange();
    state = state.copyWith(clearLastChange: true);
  }

  Future<void> bindDevice() async {
    state = state.copyWith(busy: true);
    try {
      final raw = await _api.post('/api/Shifts/bind-device');
      final token = (raw as Map<String, dynamic>)['DeviceToken']?.toString() ?? '';
      if (token.isNotEmpty) {
        await _store.saveRegisterToken(token);
      }
      await refreshShift();
    } finally {
      state = state.copyWith(busy: false);
    }
  }

  Future<void> openShift(double openingFloat) async {
    state = state.copyWith(busy: true);
    try {
      await _api.post(
        '/api/Shifts/open',
        data: {'OpeningFloat': openingFloat},
        withRegisterToken: true,
      );
      await refreshShift();
    } finally {
      state = state.copyWith(busy: false);
    }
  }

  Future<CashShiftDetailDto> closeShift() async {
    final shift = state.shiftStatus?.shift;
    if (shift == null) throw StateError('No active shift');
    state = state.copyWith(busy: true);
    try {
      final raw = await _api.post(
        '/api/Shifts/${shift.id}/close',
        withRegisterToken: true,
      );
      final report = CashShiftDetailDto.fromJson(raw as Map<String, dynamic>);
      await refreshShift();
      return report;
    } finally {
      state = state.copyWith(busy: false);
    }
  }

  Future<CashShiftDetailDto> fetchShiftDetail(String shiftId) async {
    final raw = await _api.get('/api/Shifts/$shiftId');
    return CashShiftDetailDto.fromJson(raw as Map<String, dynamic>);
  }

  Future<String> checkoutOrder({
    String? clientId,
    String? note,
    required double cashTendered,
  }) async {
    if (state.cart.isEmpty) throw StateError('Cart is empty');
    state = state.copyWith(busy: true);
    try {
      final items = List<CartItem>.from(state.cart);
      final total = state.cartTotal;
      final traceId = _api.createTraceId();

      final orderRaw = await _api.post(
        '/api/Order/Create',
        data: {
          if (note != null && note.trim().isNotEmpty) 'Description': note.trim(),
          if (clientId != null && clientId.isNotEmpty) 'ClientId': clientId,
        },
        traceId: traceId,
      );
      final orderId = (orderRaw as Map<String, dynamic>)['Id'].toString();

      for (final item in items) {
        await _api.post(
          '/api/OrderService/Create',
          data: {
            'OrderId': orderId,
            'ServiceId': item.serviceId,
            'Count': item.count,
          },
          traceId: traceId,
        );
      }

      await _api.post(
        '/api/Shifts/orders/$orderId/pay',
        data: {
          'PaymentMethod': PaymentMethod.cash.value,
          'CashTendered': cashTendered,
        },
        withRegisterToken: true,
      );

      final change = (cashTendered - total) < 0 ? 0.0 : (cashTendered - total);
      final rec = LastChangeRecord(
        id: orderId,
        total: total,
        tendered: cashTendered,
        change: change,
      );
      await _store.saveLastChange(rec);
      state = state.copyWith(cart: const [], lastChange: rec);
      await Future.wait([refreshShift(), refreshServices()]);

      final auth = ref.read(authProvider);
      if (auth.printer.autoPrint && auth.printer.isConfigured) {
        try {
          final bytes = EscPosReceiptBuilder.buildSaleReceipt(
            settings: auth.printer,
            s: auth.strings,
            shortId: orderId.substring(0, orderId.length >= 8 ? 8 : orderId.length),
            items: items,
            total: total,
            tendered: cashTendered,
            change: change,
          );
          await _printer.send(auth.printer, bytes);
        } catch (_) {
          // Receipt print failure must not undo a committed payment
        }
      }

      return orderId;
    } finally {
      state = state.copyWith(busy: false);
    }
  }

  Future<String> createAppointment({
    required String clientId,
    required DateTime dateTime,
    String? note,
  }) async {
    if (state.cart.isEmpty) throw StateError('Cart is empty');
    state = state.copyWith(busy: true);
    try {
      final traceId = _api.createTraceId();
      final raw = await _api.post(
        '/api/Appointment/Create',
        data: {
          'ClientId': clientId,
          'DateTime': dateTime.toUtc().toIso8601String(),
          if (note != null && note.trim().isNotEmpty) 'Comment': note.trim(),
        },
        traceId: traceId,
      );
      final id = (raw as Map<String, dynamic>)['Id'].toString();
      for (final item in state.cart) {
        await _api.post(
          '/api/AppointmentService/Create',
          data: {
            'AppointmentId': id,
            'ServiceId': item.serviceId,
            'Count': item.count,
          },
          traceId: traceId,
        );
      }
      state = state.copyWith(cart: const []);
      await refreshUnpaidAppointments();
      return id;
    } finally {
      state = state.copyWith(busy: false);
    }
  }

  Future<void> payAppointment({
    required AppointmentDto appointment,
    required double cashTendered,
  }) async {
    state = state.copyWith(busy: true);
    try {
      await _api.post(
        '/api/Shifts/appointments/${appointment.id}/pay',
        data: {
          'PaymentMethod': PaymentMethod.cash.value,
          'CashTendered': cashTendered,
        },
        withRegisterToken: true,
      );
      final change =
          (cashTendered - appointment.sum) < 0 ? 0.0 : (cashTendered - appointment.sum);
      final rec = LastChangeRecord(
        id: appointment.id,
        total: appointment.sum,
        tendered: cashTendered,
        change: change,
      );
      await _store.saveLastChange(rec);
      state = state.copyWith(lastChange: rec);
      await Future.wait([refreshShift(), refreshUnpaidAppointments(), refreshServices()]);
    } finally {
      state = state.copyWith(busy: false);
    }
  }

  Future<void> createRefund({
    required String orderId,
    required double amount,
    required String reason,
  }) async {
    state = state.copyWith(busy: true);
    try {
      await _api.post(
        '/api/Shifts/refunds',
        data: {
          'OrderId': orderId.trim(),
          'Method': PaymentMethod.cash.value,
          'Amount': amount,
          'Reason': reason.trim(),
        },
        withRegisterToken: true,
      );
      await refreshShift();
    } finally {
      state = state.copyWith(busy: false);
    }
  }
}

final posProvider = NotifierProvider<PosController, PosState>(PosController.new);
