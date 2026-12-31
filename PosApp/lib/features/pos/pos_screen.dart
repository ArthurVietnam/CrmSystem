import 'dart:async';
import 'dart:io';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../core/i18n/pos_strings.dart';
import '../../core/models/dtos.dart';
import '../../core/network/api_client.dart';
import '../../core/theme.dart';
import '../../core/updates/app_updater.dart';
import '../auth/auth_provider.dart';
import 'pos_controller.dart';
import 'widgets/pay_dialog.dart';
import 'widgets/refund_dialog.dart';
import 'widgets/settings_dialog.dart';
import 'widgets/shift_report_dialog.dart';

class PosScreen extends ConsumerStatefulWidget {
  const PosScreen({super.key});

  @override
  ConsumerState<PosScreen> createState() => _PosScreenState();
}

class _PosScreenState extends ConsumerState<PosScreen> {
  final _searchCtrl = TextEditingController();
  final _floatCtrl = TextEditingController();
  final _tenderCtrl = TextEditingController();
  final _noteCtrl = TextEditingController();
  final _scannerFocus = FocusNode();
  final _scanBuffer = StringBuffer();
  DateTime? _lastScanKey;
  Timer? _clockTimer;
  DateTime _now = DateTime.now().toUtc();

  String? _selectedClientId;
  DateTime _appointmentTime = DateTime.now().add(const Duration(hours: 1));
  int _mobileTab = 0; // 0 = catalog, 1 = cart
  ReleaseArtifactInfo? _availableUpdate;
  bool _updateDismissed = false;
  bool _updating = false;
  double _updateProgress = 0;

  @override
  void initState() {
    super.initState();
    _clockTimer = Timer.periodic(const Duration(seconds: 30), (_) {
      if (mounted) setState(() => _now = DateTime.now().toUtc());
    });
    Future.microtask(_silentUpdateCheck);
  }

  Future<void> _silentUpdateCheck() async {
    try {
      final apiUrl = ref.read(authProvider).apiBaseUrl;
      final res = await AppUpdater.check(apiUrl);
      if (mounted && res.hasUpdate && res.remote != null) {
        setState(() => _availableUpdate = res.remote);
      }
    } catch (_) {
      // Offline/unavailable update endpoint must never block POS work.
    }
  }

  Future<void> _runUpdate(ReleaseArtifactInfo remote, PosStrings s) async {
    final apiUrl = ref.read(authProvider).apiBaseUrl;
    if (Platform.isAndroid) {
      try {
        await AppUpdater.openAndroidDownload(apiUrl);
      } catch (e) {
        _toast(e.toString(), error: true);
      }
      return;
    }
    setState(() {
      _updating = true;
      _updateProgress = 0;
    });
    try {
      await AppUpdater.downloadAndInstallWindows(
        apiUrl,
        remote,
        onProgress: (p) {
          if (mounted) setState(() => _updateProgress = p);
        },
      );
    } on StateError {
      _toast(s.updateVerifyFailed, error: true);
    } catch (e) {
      _toast(e.toString(), error: true);
    } finally {
      if (mounted) setState(() => _updating = false);
    }
  }

  @override
  void dispose() {
    _clockTimer?.cancel();
    _searchCtrl.dispose();
    _floatCtrl.dispose();
    _tenderCtrl.dispose();
    _noteCtrl.dispose();
    _scannerFocus.dispose();
    super.dispose();
  }

  void _toast(String msg, {bool error = false}) {
    if (!mounted) return;
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Text(msg),
        backgroundColor: error ? AppColors.destructive : AppColors.brand,
        behavior: SnackBarBehavior.floating,
      ),
    );
  }

  String _formatCountdown(DateTime expiresUtc) {
    final diff = expiresUtc.difference(_now);
    final secs = diff.inSeconds < 0 ? 0 : diff.inSeconds;
    final hh = (secs ~/ 3600).toString().padLeft(2, '0');
    final mm = ((secs % 3600) ~/ 60).toString().padLeft(2, '0');
    return '$hh:$mm';
  }

  void _handleScannerKey(KeyEvent event, PosStrings s) {
    if (event is! KeyDownEvent) return;
    final now = DateTime.now();
    if (_lastScanKey != null && now.difference(_lastScanKey!).inMilliseconds > 120) {
      _scanBuffer.clear();
    }
    _lastScanKey = now;

    if (event.logicalKey == LogicalKeyboardKey.enter) {
      final code = _scanBuffer.toString().trim();
      _scanBuffer.clear();
      if (code.length >= 3) {
        _tryScanCode(code, s);
      }
      return;
    }

    final char = event.character;
    if (char != null && char.length == 1 && char.codeUnitAt(0) >= 32) {
      _scanBuffer.write(char);
    }
  }

  bool _tryScanCode(String code, PosStrings s) {
    final ctrl = ref.read(posProvider.notifier);
    final found = ctrl.findByScannerCode(code);
    if (found == null) {
      _toast(s.barcodeNotFound(code), error: true);
      return false;
    }
    if (!ctrl.addService(found)) {
      final unit = (found.unit != null && found.unit!.trim().isNotEmpty)
          ? found.unit!.trim()
          : s.unitPcs;
      _toast(s.insufficientStock(found.serviceName, '${_formatQty(found.stockQty)} $unit'), error: true);
      return false;
    }
    _toast('+1 ${found.serviceName}');
    return true;
  }

  Future<void> _switchMode(PosMode next, PosStrings s) async {
    final pos = ref.read(posProvider);
    if (next == pos.mode) return;
    if (pos.mode != PosMode.payAppointments && pos.cart.isNotEmpty) {
      final ok = await showDialog<bool>(
        context: context,
        builder: (ctx) => AlertDialog(
          title: Text(s.discardTitle),
          content: Text(s.discardDesc),
          actions: [
            TextButton(onPressed: () => Navigator.pop(ctx, false), child: Text(s.cancel)),
            ElevatedButton(onPressed: () => Navigator.pop(ctx, true), child: Text(s.switchBtn)),
          ],
        ),
      );
      if (ok != true) return;
    }
    _tenderCtrl.clear();
    _noteCtrl.clear();
    ref.read(posProvider.notifier).setMode(next);
  }

  Future<void> _openXReport(PosStrings s) async {
    final shift = ref.read(posProvider).shiftStatus?.shift;
    if (shift == null) return;
    try {
      final detail = await ref.read(posProvider.notifier).fetchShiftDetail(shift.id);
      if (!mounted) return;
      await showDialog<void>(
        context: context,
        builder: (_) => ShiftReportDialog(
          report: detail,
          isZReport: false,
          strings: s,
          printerSettings: ref.read(authProvider).printer,
        ),
      );
    } catch (e) {
      _toast(e.toString(), error: true);
    }
  }

  Future<void> _confirmCloseShift(PosStrings s) async {
    final confirmed = await showDialog<bool>(
      context: context,
      builder: (ctx) => AlertDialog(
        title: Text(s.closeShiftBtn),
        content: Text(s.closeShiftConfirm),
        actions: [
          TextButton(onPressed: () => Navigator.pop(ctx, false), child: Text(s.cancel)),
          ElevatedButton(onPressed: () => Navigator.pop(ctx, true), child: Text(s.closeShiftBtn)),
        ],
      ),
    );
    if (confirmed != true) return;
    try {
      final zReport = await ref.read(posProvider.notifier).closeShift();
      if (!mounted) return;
      await showDialog<void>(
        context: context,
        builder: (_) => ShiftReportDialog(
          report: zReport,
          isZReport: true,
          strings: s,
          printerSettings: ref.read(authProvider).printer,
        ),
      );
    } catch (e) {
      _toast(e.toString(), error: true);
    }
  }

  Future<void> _openRefund(PosStrings s) async {
    final avail = ref.read(posProvider).shiftStatus?.shift?.expectedCashInDrawer ?? 0;
    final done = await showDialog<bool>(
      context: context,
      builder: (_) => RefundDialog(
        availableCash: avail,
        strings: s,
        onSubmit: (orderId, amount, reason) =>
            ref.read(posProvider.notifier).createRefund(
                  orderId: orderId,
                  amount: amount,
                  reason: reason,
                ),
      ),
    );
    if (done == true) _toast(s.refundDone);
  }

  Future<void> _openSettings(AppAuthState auth) async {
    final saved = await showDialog<bool>(
      context: context,
      builder: (_) => SettingsDialog(
        locale: auth.locale,
        printer: auth.printer,
        apiBaseUrl: auth.apiBaseUrl,
        onSave: (locale, printer) async {
          await ref.read(authProvider.notifier).setLocale(locale);
          await ref.read(authProvider.notifier).savePrinter(printer);
        },
      ),
    );
    if (saved == true) _toast(ref.read(authProvider).strings.printerSaved);
  }

  Future<void> _checkout(PosState pos, PosStrings s) async {
    try {
      if (pos.mode == PosMode.order) {
        final tendered =
            double.tryParse(_tenderCtrl.text.trim().replaceAll(',', '.')) ?? -1;
        final id = await ref.read(posProvider.notifier).checkoutOrder(
              clientId: _selectedClientId,
              note: _noteCtrl.text,
              cashTendered: tendered,
            );
        _tenderCtrl.clear();
        _noteCtrl.clear();
        setState(() {
          _selectedClientId = null;
          _mobileTab = 0;
        });
        _toast(s.orderDone(id.substring(0, id.length >= 8 ? 8 : id.length), pos.cartTotal.toStringAsFixed(2)));
      } else if (pos.mode == PosMode.appointment) {
        if (_selectedClientId == null) return;
        final id = await ref.read(posProvider.notifier).createAppointment(
              clientId: _selectedClientId!,
              dateTime: _appointmentTime,
              note: _noteCtrl.text,
            );
        _noteCtrl.clear();
        setState(() {
          _selectedClientId = null;
          _mobileTab = 0;
        });
        _toast(s.appointmentDone(id.substring(0, id.length >= 8 ? 8 : id.length), pos.cartTotal.toStringAsFixed(2)));
      }
    } on ApiException catch (e) {
      if (e.code == 'INSUFFICIENT_CHANGE_IN_DRAWER') {
        _toast(
          s.insufficientChange(
            (e.availableCash ?? 0).toStringAsFixed(2),
            (e.requestedAmount ?? 0).toStringAsFixed(2),
          ),
          error: true,
        );
      } else {
        _toast(e.message, error: true);
      }
    } catch (e) {
      _toast(e.toString(), error: true);
    }
  }

  @override
  Widget build(BuildContext context) {
    final auth = ref.watch(authProvider);
    final pos = ref.watch(posProvider);
    final s = auth.strings;

    if (pos.loading) {
      return const Scaffold(body: Center(child: CircularProgressIndicator()));
    }

    if (pos.error != null && pos.shiftStatus == null) {
      return Scaffold(
        body: Center(
          child: Card(
            child: Padding(
              padding: const EdgeInsets.all(24),
              child: Column(
                mainAxisSize: MainAxisSize.min,
                children: [
                  Text(pos.error!, style: const TextStyle(color: AppColors.destructive)),
                  const SizedBox(height: 12),
                  ElevatedButton(
                    onPressed: () => ref.read(posProvider.notifier).loadAll(),
                    child: Text(s.retry),
                  ),
                ],
              ),
            ),
          ),
        ),
      );
    }

    final status = pos.shiftStatus;
    final bound = status?.register.isDeviceBound ?? false;
    final matches = status?.deviceMatches ?? false;

    if (status != null && (!bound || !matches)) {
      return Scaffold(
        appBar: AppBar(
          title: Text(s.appTitle),
          actions: [
            IconButton(onPressed: () => _openSettings(auth), icon: const Icon(Icons.settings_outlined)),
            TextButton.icon(
              onPressed: () => ref.read(authProvider.notifier).logout(),
              icon: const Icon(Icons.logout, size: 18),
              label: Text(s.logout),
            ),
          ],
        ),
        body: Center(
          child: ConstrainedBox(
            constraints: const BoxConstraints(maxWidth: 460),
            child: Card(
              child: Padding(
                padding: const EdgeInsets.all(28),
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    Icon(
                      !bound ? Icons.verified_user_outlined : Icons.lock_outline,
                      size: 46,
                      color: AppColors.brand,
                    ),
                    const SizedBox(height: 12),
                    Text(
                      !bound ? s.bindTitle : s.wrongDeviceTitle,
                      textAlign: TextAlign.center,
                      style: const TextStyle(fontSize: 19, fontWeight: FontWeight.w700),
                    ),
                    const SizedBox(height: 8),
                    Text(
                      !bound ? s.bindDesc : s.wrongDeviceDesc,
                      textAlign: TextAlign.center,
                      style: const TextStyle(fontSize: 13, color: AppColors.inkSecondary),
                    ),
                    const SizedBox(height: 20),
                    if (!bound && auth.canManageCatalog)
                      ElevatedButton(
                        onPressed: pos.busy
                            ? null
                            : () async {
                                try {
                                  await ref.read(posProvider.notifier).bindDevice();
                                } catch (e) {
                                  _toast(e.toString(), error: true);
                                }
                              },
                        child: Text(s.bindBtn),
                      )
                    else if (!bound)
                      Text(s.askAdminBind, style: const TextStyle(fontSize: 13, color: AppColors.amber)),
                  ],
                ),
              ),
            ),
          ),
        ),
      );
    }

    final wide = MediaQuery.sizeOf(context).width >= 900;
    final activeShift = status?.shift;
    final expired = pos.isShiftExpired;

    return KeyboardListener(
      focusNode: _scannerFocus,
      autofocus: false,
      onKeyEvent: (e) => _handleScannerKey(e, s),
      child: Scaffold(
        body: SafeArea(
          child: Padding(
            padding: const EdgeInsets.all(12),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                _buildShiftBar(auth, pos, s, activeShift, expired),
                const SizedBox(height: 10),
                if (_availableUpdate != null && !_updateDismissed) ...[
                  _buildUpdateBanner(_availableUpdate!, s),
                  const SizedBox(height: 10),
                ],
                if (activeShift == null || expired)
                  if (pos.mode != PosMode.appointment) ...[
                    _buildClosedShiftBanner(auth, pos, s, activeShift == null, expired),
                    const SizedBox(height: 10),
                  ],
                if (pos.lastChange != null) ...[
                  _buildLastChangeBanner(pos.lastChange!, s),
                  const SizedBox(height: 10),
                ],
                _buildModeBar(pos, s),
                const SizedBox(height: 10),
                Expanded(
                  child: pos.mode == PosMode.payAppointments
                      ? _buildUnpaidAppointments(pos, s)
                      : wide
                          ? Row(
                              crossAxisAlignment: CrossAxisAlignment.stretch,
                              children: [
                                Expanded(
                                  child: _buildCatalog(pos, s, auth.printer.isLabelConfigured),
                                ),
                                const SizedBox(width: 12),
                                SizedBox(width: 390, child: _buildCart(pos, s)),
                              ],
                            )
                          : Column(
                              children: [
                                SegmentedButton<int>(
                                  segments: [
                                    ButtonSegment(value: 0, label: Text(s.catalogSearch.replaceAll('...', ''))),
                                    ButtonSegment(
                                      value: 1,
                                      label: Text('${s.cartTitle} (${pos.cartCount})'),
                                    ),
                                  ],
                                  selected: {_mobileTab},
                                  onSelectionChanged: (next) => setState(() => _mobileTab = next.first),
                                ),
                                const SizedBox(height: 8),
                                Expanded(
                                  child: _mobileTab == 0
                                      ? _buildCatalog(pos, s, auth.printer.isLabelConfigured)
                                      : _buildCart(pos, s),
                                ),
                              ],
                            ),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }

  Widget _buildShiftBar(
    AppAuthState auth,
    PosState pos,
    PosStrings s,
    CashShiftSummaryDto? shift,
    bool expired,
  ) {
    final dotColor = shift != null && !expired
        ? AppColors.emerald
        : expired
            ? AppColors.destructive
            : AppColors.amber;

    return Card(
      child: Padding(
        padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
        child: Wrap(
          alignment: WrapAlignment.spaceBetween,
          crossAxisAlignment: WrapCrossAlignment.center,
          spacing: 12,
          runSpacing: 8,
          children: [
            Wrap(
              crossAxisAlignment: WrapCrossAlignment.center,
              spacing: 14,
              runSpacing: 4,
              children: [
                Row(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    Container(
                      width: 10,
                      height: 10,
                      decoration: BoxDecoration(color: dotColor, shape: BoxShape.circle),
                    ),
                    const SizedBox(width: 6),
                    Text(
                      shift != null
                          ? expired
                              ? s.shiftExpired
                              : '${s.shiftOpen} · ${s.timeLeft(_formatCountdown(shift.expiresAtUtc))}'
                          : s.shiftClosed,
                      style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 13),
                    ),
                  ],
                ),
                if (shift != null) ...[
                  Text(
                    '${s.floatLabel}: ${shift.openingFloat.toStringAsFixed(2)}',
                    style: const TextStyle(fontSize: 12, color: AppColors.inkSecondary),
                  ),
                  Text(
                    '${s.cashInDrawer}: ${shift.expectedCashInDrawer.toStringAsFixed(2)} ${s.currency}',
                    style: const TextStyle(
                      fontSize: 12,
                      fontWeight: FontWeight.w700,
                      color: AppColors.brand,
                    ),
                  ),
                  Text(
                    '${s.revenueLabel}: ${shift.netRevenue.toStringAsFixed(2)} ${s.currency}',
                    style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w600),
                  ),
                ],
              ],
            ),
            Wrap(
              spacing: 6,
              runSpacing: 6,
              children: [
                if (auth.canManageCatalog && shift != null) ...[
                  OutlinedButton.icon(
                    onPressed: () => _openXReport(s),
                    icon: const Icon(Icons.receipt_long_outlined, size: 16),
                    label: Text(s.xReportBtn),
                  ),
                  if (!expired)
                    OutlinedButton.icon(
                      onPressed: () => _openRefund(s),
                      icon: const Icon(Icons.replay_outlined, size: 16),
                      label: Text(s.refundBtn),
                    ),
                  OutlinedButton(
                    onPressed: pos.busy ? null : () => _confirmCloseShift(s),
                    style: expired
                        ? OutlinedButton.styleFrom(foregroundColor: AppColors.destructive)
                        : null,
                    child: Text(s.closeShiftBtn),
                  ),
                ],
                IconButton(
                  tooltip: s.refresh,
                  onPressed: () => ref.read(posProvider.notifier).loadAll(),
                  icon: const Icon(Icons.refresh, size: 20),
                ),
                IconButton(
                  tooltip: s.settings,
                  onPressed: () => _openSettings(auth),
                  icon: const Icon(Icons.settings_outlined, size: 20),
                ),
                TextButton.icon(
                  onPressed: () => ref.read(authProvider.notifier).logout(),
                  icon: const Icon(Icons.logout, size: 16),
                  label: Text(s.logout),
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildUpdateBanner(ReleaseArtifactInfo remote, PosStrings s) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
      decoration: BoxDecoration(
        color: AppColors.brandSoft,
        borderRadius: BorderRadius.circular(10),
        border: Border.all(color: AppColors.brand.withValues(alpha: 0.35)),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Row(
            children: [
              const Icon(Icons.system_update_alt, size: 18, color: AppColors.brand),
              const SizedBox(width: 8),
              Expanded(
                child: Text(
                  _updating
                      ? '${s.downloadingUpdate} ${(_updateProgress * 100).round()}%'
                      : s.updateAvailable('${remote.version} (${remote.build})'),
                  style: const TextStyle(fontSize: 13, fontWeight: FontWeight.w600, color: AppColors.ink),
                ),
              ),
              if (!_updating) ...[
                ElevatedButton(
                  onPressed: () => _runUpdate(remote, s),
                  child: Text(s.updateNow),
                ),
                const SizedBox(width: 4),
                IconButton(
                  visualDensity: VisualDensity.compact,
                  onPressed: () => setState(() => _updateDismissed = true),
                  icon: const Icon(Icons.close, size: 18),
                ),
              ],
            ],
          ),
          if (_updating) ...[
            const SizedBox(height: 6),
            LinearProgressIndicator(value: _updateProgress > 0 ? _updateProgress : null),
          ],
        ],
      ),
    );
  }

  Widget _buildClosedShiftBanner(
    AppAuthState auth,
    PosState pos,
    PosStrings s,
    bool isClosed,
    bool expired,
  ) {
    return Container(
      padding: const EdgeInsets.all(14),
      decoration: BoxDecoration(
        color: AppColors.amberSoft,
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: AppColors.amberBorder),
      ),
      child: Wrap(
        alignment: WrapAlignment.spaceBetween,
        crossAxisAlignment: WrapCrossAlignment.center,
        spacing: 12,
        runSpacing: 8,
        children: [
          Row(
            mainAxisSize: MainAxisSize.min,
            children: [
              const Icon(Icons.warning_amber_rounded, color: AppColors.amber),
              const SizedBox(width: 8),
              Flexible(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      expired ? s.shiftExpired : s.shiftClosed,
                      style: const TextStyle(fontWeight: FontWeight.w700, color: AppColors.ink),
                    ),
                    Text(
                      auth.canManageCatalog
                          ? (expired ? s.closeShiftConfirm : s.openFloatHint)
                          : (expired ? s.askAdminClose : s.askAdminOpen),
                      style: const TextStyle(fontSize: 12, color: AppColors.inkSecondary),
                    ),
                  ],
                ),
              ),
            ],
          ),
          if (auth.canManageCatalog && isClosed)
            Row(
              mainAxisSize: MainAxisSize.min,
              children: [
                SizedBox(
                  width: 110,
                  child: TextField(
                    controller: _floatCtrl,
                    keyboardType: const TextInputType.numberWithOptions(decimal: true),
                    decoration: InputDecoration(labelText: s.floatLabel, hintText: '0.00'),
                  ),
                ),
                const SizedBox(width: 8),
                ElevatedButton(
                  onPressed: pos.busy
                      ? null
                      : () async {
                          final raw = _floatCtrl.text.trim().replaceAll(',', '.');
                          final floatAmt = raw.isEmpty ? 0.0 : (double.tryParse(raw) ?? -1);
                          if (floatAmt < 0) return;
                          try {
                            await ref.read(posProvider.notifier).openShift(floatAmt);
                            _floatCtrl.clear();
                          } catch (e) {
                            _toast(e.toString(), error: true);
                          }
                        },
                  child: Text(s.openShiftBtn),
                ),
              ],
            ),
        ],
      ),
    );
  }

  Widget _buildLastChangeBanner(LastChangeRecord rec, PosStrings s) {
    final shortId = rec.id.length >= 8 ? rec.id.substring(0, 8) : rec.id;
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 8),
      decoration: BoxDecoration(
        color: AppColors.emeraldSoft,
        borderRadius: BorderRadius.circular(10),
        border: Border.all(color: AppColors.emeraldBorder),
      ),
      child: Row(
        children: [
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  s.lastChangeTitle(rec.change.toStringAsFixed(2)),
                  style: const TextStyle(fontWeight: FontWeight.w700, color: AppColors.emerald),
                ),
                Text(
                  s.lastChangeMeta(
                    shortId,
                    rec.tendered.toStringAsFixed(2),
                    rec.total.toStringAsFixed(2),
                  ),
                  style: const TextStyle(fontSize: 12, color: AppColors.inkSecondary),
                ),
              ],
            ),
          ),
          IconButton(
            onPressed: () => ref.read(posProvider.notifier).clearLastChange(),
            icon: const Icon(Icons.close, size: 18, color: AppColors.emerald),
          ),
        ],
      ),
    );
  }

  Widget _buildModeBar(PosState pos, PosStrings s) {
    return Wrap(
      alignment: WrapAlignment.spaceBetween,
      crossAxisAlignment: WrapCrossAlignment.center,
      spacing: 10,
      runSpacing: 8,
      children: [
        Text(
          s.appTitle,
          style: const TextStyle(fontSize: 20, fontWeight: FontWeight.w700, color: AppColors.ink),
        ),
        SegmentedButton<PosMode>(
          segments: [
            ButtonSegment(value: PosMode.order, label: Text(s.orderMode)),
            ButtonSegment(value: PosMode.appointment, label: Text(s.appointmentMode)),
            ButtonSegment(
              value: PosMode.payAppointments,
              label: Text(
                pos.unpaidAppointments.isEmpty
                    ? s.payAppointmentsMode
                    : '${s.payAppointmentsMode} (${pos.unpaidAppointments.length})',
              ),
            ),
          ],
          selected: {pos.mode},
          onSelectionChanged: (next) => _switchMode(next.first, s),
        ),
      ],
    );
  }

  String _formatQty(double qty) =>
      qty == qty.roundToDouble() ? qty.toInt().toString() : qty.toStringAsFixed(2).replaceAll(RegExp(r'0+$'), '').replaceAll(RegExp(r'\.$'), '');

  Widget _buildCatalog(PosState pos, PosStrings s, bool labelPrinterEnabled) {
    final query = _searchCtrl.text.trim().toLowerCase();
    final filtered = query.isEmpty
        ? pos.services
        : pos.services.where((svc) {
            final nameMatch = svc.serviceName.toLowerCase().contains(query);
            final barcodeMatch = (svc.barcode ?? '').toLowerCase().contains(query);
            return nameMatch || barcodeMatch;
          }).toList();

    final countById = <String, int>{for (final c in pos.cart) c.serviceId: c.count};
    final disabled = pos.mode == PosMode.order ? !pos.canSell : pos.busy;

    return Column(
      children: [
        TextField(
          controller: _searchCtrl,
          decoration: InputDecoration(
            hintText: s.catalogSearch,
            prefixIcon: const Icon(Icons.search, size: 20),
            suffixIcon: _searchCtrl.text.isEmpty
                ? null
                : IconButton(
                    icon: const Icon(Icons.close, size: 18),
                    onPressed: () {
                      _searchCtrl.clear();
                      setState(() {});
                    },
                  ),
          ),
          onChanged: (_) => setState(() {}),
          onSubmitted: (val) {
            if (_tryScanCode(val, s)) {
              _searchCtrl.clear();
              setState(() {});
            }
          },
        ),
        const SizedBox(height: 10),
        Expanded(
          child: filtered.isEmpty
              ? Center(
                  child: Text(s.catalogEmpty, style: const TextStyle(color: AppColors.inkMuted)),
                )
              : GridView.builder(
                  gridDelegate: const SliverGridDelegateWithMaxCrossAxisExtent(
                    maxCrossAxisExtent: 230,
                    mainAxisExtent: 106,
                    mainAxisSpacing: 8,
                    crossAxisSpacing: 8,
                  ),
                  itemCount: filtered.length,
                  itemBuilder: (_, idx) {
                    final svc = filtered[idx];
                    final qty = countById[svc.id] ?? 0;
                    final outOfStock = svc.trackStock && svc.stockQty <= 0;
                    final unitLabel = (svc.unit != null && svc.unit!.trim().isNotEmpty)
                        ? svc.unit!.trim()
                        : s.unitPcs;
                    return InkWell(
                      borderRadius: BorderRadius.circular(12),
                      onTap: (disabled || outOfStock)
                          ? null
                          : () {
                              if (!ref.read(posProvider.notifier).addService(svc)) {
                                _toast(
                                  s.insufficientStock(svc.serviceName, '${_formatQty(svc.stockQty)} $unitLabel'),
                                  error: true,
                                );
                              }
                            },
                      child: Container(
                        padding: const EdgeInsets.all(12),
                        decoration: BoxDecoration(
                          color: qty > 0 ? AppColors.brandSoft : Colors.white,
                          borderRadius: BorderRadius.circular(12),
                          border: Border.all(
                            color: qty > 0 ? AppColors.brand : AppColors.rule,
                            width: qty > 0 ? 1.5 : 1,
                          ),
                        ),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          mainAxisAlignment: MainAxisAlignment.spaceBetween,
                          children: [
                            Row(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Expanded(
                                  child: Text(
                                    svc.serviceName,
                                    maxLines: 2,
                                    overflow: TextOverflow.ellipsis,
                                    style: const TextStyle(
                                      fontSize: 13,
                                      fontWeight: FontWeight.w600,
                                    ),
                                  ),
                                ),
                                if (qty > 0)
                                  Container(
                                    padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                                    decoration: BoxDecoration(
                                      color: AppColors.brand,
                                      borderRadius: BorderRadius.circular(99),
                                    ),
                                    child: Text(
                                      '×$qty',
                                      style: const TextStyle(
                                        color: Colors.white,
                                        fontSize: 11,
                                        fontWeight: FontWeight.w700,
                                      ),
                                    ),
                                  ),
                              ],
                            ),
                            Row(
                              crossAxisAlignment: CrossAxisAlignment.center,
                              children: [
                                Expanded(
                                  child: Text(
                                    '${svc.price.toStringAsFixed(2)} ${s.currency}',
                                    maxLines: 1,
                                    overflow: TextOverflow.ellipsis,
                                    style: const TextStyle(
                                      color: AppColors.brand,
                                      fontWeight: FontWeight.w700,
                                      fontSize: 14,
                                    ),
                                  ),
                                ),
                                if (svc.trackStock)
                                  Container(
                                    margin: const EdgeInsets.only(left: 4),
                                    padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                                    decoration: BoxDecoration(
                                      color: outOfStock
                                          ? AppColors.destructive.withValues(alpha: 0.12)
                                          : AppColors.emeraldSoft,
                                      borderRadius: BorderRadius.circular(99),
                                      border: Border.all(
                                        color: outOfStock
                                            ? AppColors.destructive.withValues(alpha: 0.35)
                                            : AppColors.emeraldBorder,
                                      ),
                                    ),
                                    child: Text(
                                      '${_formatQty(svc.stockQty)} $unitLabel',
                                      style: TextStyle(
                                        fontSize: 10,
                                        fontWeight: FontWeight.w600,
                                        color: outOfStock
                                            ? AppColors.destructive
                                            : AppColors.emerald,
                                      ),
                                    ),
                                  ),
                                if (labelPrinterEnabled)
                                  SizedBox(
                                    width: 28,
                                    height: 28,
                                    child: IconButton(
                                      padding: EdgeInsets.zero,
                                      tooltip: s.printLabel,
                                      icon: const Icon(Icons.qr_code_2, size: 18, color: AppColors.inkSecondary),
                                      onPressed: () async {
                                        try {
                                          await ref.read(posProvider.notifier).printLabel(svc);
                                          _toast(s.printOk);
                                        } catch (e) {
                                          _toast(e.toString(), error: true);
                                        }
                                      },
                                    ),
                                  ),
                              ],
                            ),
                          ],
                        ),
                      ),
                    );
                  },
                ),
        ),
      ],
    );
  }

  Widget _buildCart(PosState pos, PosStrings s) {
    final total = pos.cartTotal;
    final availableCash = pos.shiftStatus?.shift?.expectedCashInDrawer ?? 0;
    final parsedTender = double.tryParse(_tenderCtrl.text.trim().replaceAll(',', '.'));
    final change = parsedTender != null ? parsedTender - total : null;
    final insufficientChange =
        pos.mode == PosMode.order && change != null && change > 0 && change > availableCash + 0.001;
    final missingTender =
        pos.mode == PosMode.order && (parsedTender == null || change == null || change < 0);
    final missingClient = pos.mode == PosMode.appointment && _selectedClientId == null;
    final disabled = pos.busy || (pos.mode == PosMode.order && !pos.canSell);
    final canSubmit =
        !disabled && pos.cart.isNotEmpty && !missingTender && !insufficientChange && !missingClient;

    return Card(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Padding(
            padding: const EdgeInsets.fromLTRB(14, 12, 10, 8),
            child: Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Text(
                  '${s.cartTitle} (${pos.cartCount})',
                  style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w700),
                ),
                if (pos.cart.isNotEmpty)
                  TextButton(
                    onPressed: () {
                      ref.read(posProvider.notifier).clearCart();
                      _tenderCtrl.clear();
                    },
                    child: Text(s.clearCart),
                  ),
              ],
            ),
          ),
          const Divider(height: 1),
          Padding(
            padding: const EdgeInsets.all(10),
            child: Column(
              children: [
                DropdownButtonFormField<String?>(
                  initialValue: _selectedClientId,
                  isExpanded: true,
                  decoration: InputDecoration(
                    labelText: pos.mode == PosMode.appointment ? '${s.clientLabel} *' : s.clientLabel,
                  ),
                  items: [
                    if (pos.mode == PosMode.order)
                      DropdownMenuItem<String?>(value: null, child: Text(s.clientOptional)),
                    for (final c in pos.clients)
                      DropdownMenuItem<String?>(
                        value: c.id,
                        child: Text(
                          c.phone != null && c.phone!.isNotEmpty ? '${c.name} · ${c.phone}' : c.name,
                          overflow: TextOverflow.ellipsis,
                        ),
                      ),
                  ],
                  onChanged: (val) => setState(() => _selectedClientId = val),
                ),
                if (pos.mode == PosMode.appointment) ...[
                  const SizedBox(height: 8),
                  OutlinedButton.icon(
                    onPressed: () async {
                      final d = await showDatePicker(
                        context: context,
                        initialDate: _appointmentTime,
                        firstDate: DateTime.now().subtract(const Duration(days: 1)),
                        lastDate: DateTime.now().add(const Duration(days: 365)),
                      );
                      if (d == null || !mounted) return;
                      final t = await showTimePicker(
                        context: context,
                        initialTime: TimeOfDay.fromDateTime(_appointmentTime),
                      );
                      if (t == null || !mounted) return;
                      setState(() {
                        _appointmentTime = DateTime(d.year, d.month, d.day, t.hour, t.minute);
                      });
                    },
                    icon: const Icon(Icons.calendar_today, size: 16),
                    label: Text(
                      '${_appointmentTime.day.toString().padLeft(2, '0')}.${_appointmentTime.month.toString().padLeft(2, '0')}.${_appointmentTime.year} ${_appointmentTime.hour.toString().padLeft(2, '0')}:${_appointmentTime.minute.toString().padLeft(2, '0')}',
                    ),
                  ),
                ],
                const SizedBox(height: 8),
                TextField(
                  controller: _noteCtrl,
                  decoration: InputDecoration(labelText: s.noteLabel),
                ),
              ],
            ),
          ),
          const Divider(height: 1),
          Expanded(
            child: pos.cart.isEmpty
                ? Center(
                    child: Padding(
                      padding: const EdgeInsets.all(16),
                      child: Text(
                        s.cartEmpty,
                        textAlign: TextAlign.center,
                        style: const TextStyle(fontSize: 12, color: AppColors.inkMuted),
                      ),
                    ),
                  )
                : ListView.separated(
                    padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
                    itemCount: pos.cart.length,
                    separatorBuilder: (_, _) => const Divider(height: 1),
                    itemBuilder: (_, idx) {
                      final item = pos.cart[idx];
                      return Padding(
                        padding: const EdgeInsets.symmetric(vertical: 6),
                        child: Row(
                          children: [
                            Expanded(
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  Text(
                                    item.name,
                                    maxLines: 1,
                                    overflow: TextOverflow.ellipsis,
                                    style: const TextStyle(fontWeight: FontWeight.w600, fontSize: 13),
                                  ),
                                  Text(
                                    '${item.price.toStringAsFixed(2)} × ${item.count}',
                                    style: const TextStyle(fontSize: 11, color: AppColors.inkMuted),
                                  ),
                                ],
                              ),
                            ),
                            IconButton(
                              visualDensity: VisualDensity.compact,
                              onPressed: () => ref.read(posProvider.notifier).updateQty(item.serviceId, -1),
                              icon: const Icon(Icons.remove_circle_outline, size: 20),
                            ),
                            Text('${item.count}', style: const TextStyle(fontWeight: FontWeight.w700)),
                            IconButton(
                              visualDensity: VisualDensity.compact,
                              onPressed: () {
                                if (!ref.read(posProvider.notifier).updateQty(item.serviceId, 1)) {
                                  final svc = pos.services.where((x) => x.id == item.serviceId).firstOrNull;
                                  final unit = (svc?.unit != null && svc!.unit!.trim().isNotEmpty)
                                      ? svc.unit!.trim()
                                      : s.unitPcs;
                                  _toast(
                                    s.insufficientStock(item.name, '${_formatQty(svc?.stockQty ?? 0)} $unit'),
                                    error: true,
                                  );
                                }
                              },
                              icon: const Icon(Icons.add_circle_outline, size: 20),
                            ),
                            SizedBox(
                              width: 64,
                              child: Text(
                                item.total.toStringAsFixed(2),
                                textAlign: TextAlign.right,
                                style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 13),
                              ),
                            ),
                            IconButton(
                              visualDensity: VisualDensity.compact,
                              onPressed: () => ref.read(posProvider.notifier).removeItem(item.serviceId),
                              icon: const Icon(Icons.delete_outline, size: 18, color: AppColors.destructive),
                            ),
                          ],
                        ),
                      );
                    },
                  ),
          ),
          if (pos.mode == PosMode.order && total > 0) ...[
            const Divider(height: 1),
            Container(
              color: AppColors.surfaceBand,
              padding: const EdgeInsets.all(10),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  Row(
                    children: [
                      Expanded(
                        child: ChoiceChip(
                          label: Center(child: Text(s.paymentCash, style: const TextStyle(fontSize: 11))),
                          selected: true,
                          onSelected: (_) {},
                        ),
                      ),
                      const SizedBox(width: 6),
                      Expanded(
                        child: OutlinedButton(
                          style: OutlinedButton.styleFrom(padding: const EdgeInsets.symmetric(vertical: 8)),
                          onPressed: () => showDialog<void>(
                            context: context,
                            builder: (ctx) => AlertDialog(
                              title: Text(s.cardStubTitle),
                              content: Text(s.cardStubDesc),
                              actions: [
                                ElevatedButton(onPressed: () => Navigator.pop(ctx), child: Text(s.ok)),
                              ],
                            ),
                          ),
                          child: Text(s.paymentCard, style: const TextStyle(fontSize: 11)),
                        ),
                      ),
                      const SizedBox(width: 6),
                      Expanded(
                        child: OutlinedButton(
                          style: OutlinedButton.styleFrom(padding: const EdgeInsets.symmetric(vertical: 8)),
                          onPressed: () => showDialog<void>(
                            context: context,
                            builder: (ctx) => AlertDialog(
                              title: Text(s.cardStubTitle),
                              content: Text(s.cardStubDesc),
                              actions: [
                                ElevatedButton(onPressed: () => Navigator.pop(ctx), child: Text(s.ok)),
                              ],
                            ),
                          ),
                          child: Text(s.paymentMixed, style: const TextStyle(fontSize: 11)),
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 8),
                  TextField(
                    controller: _tenderCtrl,
                    keyboardType: const TextInputType.numberWithOptions(decimal: true),
                    decoration: InputDecoration(
                      labelText: '${s.receivedLabel} *',
                      suffixText: s.currency,
                    ),
                    onChanged: (_) => setState(() {}),
                  ),
                  const SizedBox(height: 6),
                  Wrap(
                    spacing: 6,
                    runSpacing: 4,
                    children: [
                      ActionChip(
                        label: Text(s.exactAmount, style: const TextStyle(fontSize: 11)),
                        onPressed: () {
                          _tenderCtrl.text = total.toStringAsFixed(2);
                          setState(() {});
                        },
                      ),
                      for (final amt in [100, 200, 500, 1000])
                        ActionChip(
                          label: Text('$amt', style: const TextStyle(fontSize: 11)),
                          onPressed: () {
                            _tenderCtrl.text = '$amt';
                            setState(() {});
                          },
                        ),
                    ],
                  ),
                  if (change != null) ...[
                    const SizedBox(height: 6),
                    Text(
                      '${change >= 0 ? s.changeLabel : s.shortLabel}: ${change.abs().toStringAsFixed(2)} ${s.currency}',
                      style: TextStyle(
                        fontSize: 12,
                        fontWeight: FontWeight.w700,
                        color: change >= 0 && !insufficientChange
                            ? AppColors.brand
                            : AppColors.destructive,
                      ),
                    ),
                    if (insufficientChange)
                      Text(
                        s.insufficientChange(
                          availableCash.toStringAsFixed(2),
                          change.toStringAsFixed(2),
                        ),
                        style: const TextStyle(fontSize: 11, color: AppColors.destructive),
                      ),
                  ],
                ],
              ),
            ),
          ],
          const Divider(height: 1),
          Padding(
            padding: const EdgeInsets.all(12),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Text(s.subtotal, style: const TextStyle(fontSize: 14, color: AppColors.inkSecondary)),
                    Text(
                      '${total.toStringAsFixed(2)} ${s.currency}',
                      style: const TextStyle(fontSize: 22, fontWeight: FontWeight.w700),
                    ),
                  ],
                ),
                const SizedBox(height: 8),
                ElevatedButton(
                  onPressed: canSubmit ? () => _checkout(pos, s) : null,
                  child: Text(
                    pos.mode == PosMode.order ? s.checkoutOrder : s.createAppointment,
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildUnpaidAppointments(PosState pos, PosStrings s) {
    if (pos.unpaidAppointments.isEmpty) {
      return Card(
        child: Center(
          child: Text(s.noUnpaidAppointments, style: const TextStyle(color: AppColors.inkMuted)),
        ),
      );
    }

    final clientsById = {for (final c in pos.clients) c.id: c.name};
    return Card(
      child: ListView.separated(
        padding: const EdgeInsets.all(12),
        itemCount: pos.unpaidAppointments.length,
        separatorBuilder: (_, _) => const Divider(height: 1),
        itemBuilder: (_, idx) {
          final appt = pos.unpaidAppointments[idx];
          final name = clientsById[appt.clientId] ?? s.clientOptional;
          final shortId = appt.id.length >= 8 ? appt.id.substring(0, 8) : appt.id;
          return ListTile(
            title: Text(name, style: const TextStyle(fontWeight: FontWeight.w600)),
            subtitle: Text('#$shortId · ${appt.dateTime.toLocal()}'),
            trailing: Row(
              mainAxisSize: MainAxisSize.min,
              children: [
                Text(
                  '${appt.sum.toStringAsFixed(2)} ${s.currency}',
                  style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w700),
                ),
                const SizedBox(width: 10),
                ElevatedButton(
                  onPressed: !pos.canSell
                      ? null
                      : () async {
                          final ok = await showDialog<bool>(
                            context: context,
                            builder: (_) => PayDialog(
                              title: '$name #$shortId',
                              total: appt.sum,
                              availableCash: pos.shiftStatus?.shift?.expectedCashInDrawer ?? 0,
                              strings: s,
                              onPay: (tendered) => ref
                                  .read(posProvider.notifier)
                                  .payAppointment(appointment: appt, cashTendered: tendered),
                            ),
                          );
                          if (ok == true) {
                            _toast(s.orderDone(shortId, appt.sum.toStringAsFixed(2)));
                          }
                        },
                  child: Text(s.payBtn),
                ),
              ],
            ),
          );
        },
      ),
    );
  }
}
