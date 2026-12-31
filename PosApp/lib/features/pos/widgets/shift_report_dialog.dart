import 'package:flutter/material.dart';
import '../../../core/i18n/pos_strings.dart';
import '../../../core/models/dtos.dart';
import '../../../core/printing/printer_service.dart';
import '../../../core/theme.dart';

class ShiftReportDialog extends StatefulWidget {
  final CashShiftDetailDto report;
  final bool isZReport;
  final PosStrings strings;
  final PrinterSettings printerSettings;

  const ShiftReportDialog({
    super.key,
    required this.report,
    required this.isZReport,
    required this.strings,
    required this.printerSettings,
  });

  @override
  State<ShiftReportDialog> createState() => _ShiftReportDialogState();
}

class _ShiftReportDialogState extends State<ShiftReportDialog> {
  final _printer = LanTcpPrinter();
  bool _printing = false;
  String? _status;

  Future<void> _print() async {
    final s = widget.strings;
    if (!widget.printerSettings.isConfigured) {
      setState(() => _status = s.printerDisabled);
      return;
    }
    setState(() {
      _printing = true;
      _status = null;
    });
    try {
      final bytes = EscPosReceiptBuilder.buildShiftReport(
        settings: widget.printerSettings,
        s: s,
        report: widget.report,
        isZReport: widget.isZReport,
      );
      await _printer.send(widget.printerSettings, bytes);
      if (mounted) setState(() => _status = s.printOk);
    } catch (e) {
      if (mounted) setState(() => _status = e.toString());
    } finally {
      if (mounted) setState(() => _printing = false);
    }
  }

  Widget _kpi(String label, String value, {Color color = AppColors.ink}) {
    return Container(
      padding: const EdgeInsets.all(10),
      decoration: BoxDecoration(
        color: AppColors.surfaceBand,
        borderRadius: BorderRadius.circular(10),
        border: Border.all(color: AppColors.rule),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(label, style: const TextStyle(fontSize: 11, color: AppColors.inkMuted)),
          const SizedBox(height: 2),
          Text(
            value,
            style: TextStyle(fontSize: 15, fontWeight: FontWeight.w700, color: color),
          ),
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final r = widget.report;
    final s = widget.strings;

    return AlertDialog(
      title: Text(widget.isZReport ? s.reportZTitle : s.reportXTitle),
      content: SizedBox(
        width: 520,
        child: SingleChildScrollView(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            mainAxisSize: MainAxisSize.min,
            children: [
              Text(
                '${r.registerName} · ${r.openedByName}',
                style: const TextStyle(fontSize: 13, color: AppColors.inkSecondary),
              ),
              const SizedBox(height: 12),
              GridView.count(
                shrinkWrap: true,
                physics: const NeverScrollableScrollPhysics(),
                crossAxisCount: 2,
                mainAxisSpacing: 8,
                crossAxisSpacing: 8,
                childAspectRatio: 2.5,
                children: [
                  _kpi(s.floatLabel, '${r.openingFloat.toStringAsFixed(2)} ${s.currency}'),
                  _kpi(s.cashInDrawer, '${r.expectedCashInDrawer.toStringAsFixed(2)} ${s.currency}',
                      color: AppColors.brand),
                  _kpi(s.cashSales, '${r.cashSalesTotal.toStringAsFixed(2)} ${s.currency}'),
                  _kpi(s.cardSales, '${r.cardSalesTotal.toStringAsFixed(2)} ${s.currency}'),
                  _kpi(s.cashRefunds, '${r.cashRefundsTotal.toStringAsFixed(2)} ${s.currency}',
                      color: AppColors.destructive),
                  _kpi(s.netRevenue, '${r.netRevenue.toStringAsFixed(2)} ${s.currency}',
                      color: AppColors.emerald),
                ],
              ),
              if (r.soldItems.isNotEmpty) ...[
                const SizedBox(height: 14),
                Text(s.soldItems, style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 13)),
                const Divider(),
                for (final item in r.soldItems)
                  Padding(
                    padding: const EdgeInsets.symmetric(vertical: 3),
                    child: Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Expanded(
                          child: Text(
                            '${item.serviceNameSnapshot} × ${item.quantity}',
                            overflow: TextOverflow.ellipsis,
                            style: const TextStyle(fontSize: 13),
                          ),
                        ),
                        Text(
                          '${item.totalPrice.toStringAsFixed(2)} ${s.currency}',
                          style: const TextStyle(fontSize: 13, fontWeight: FontWeight.w600),
                        ),
                      ],
                    ),
                  ),
              ],
              if (r.refunds.isNotEmpty) ...[
                const SizedBox(height: 14),
                Text(s.refundsList, style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 13)),
                const Divider(),
                for (final ref in r.refunds)
                  Padding(
                    padding: const EdgeInsets.symmetric(vertical: 3),
                    child: Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Expanded(
                          child: Text(
                            '${ref.reason} (${ref.createdByName})',
                            overflow: TextOverflow.ellipsis,
                            style: const TextStyle(fontSize: 13),
                          ),
                        ),
                        Text(
                          '-${ref.amount.toStringAsFixed(2)} ${s.currency}',
                          style: const TextStyle(
                            fontSize: 13,
                            fontWeight: FontWeight.w600,
                            color: AppColors.destructive,
                          ),
                        ),
                      ],
                    ),
                  ),
              ],
              const SizedBox(height: 12),
              Text(
                s.reportDisclaimer,
                style: const TextStyle(fontSize: 11, color: AppColors.inkMuted),
              ),
              if (_status != null) ...[
                const SizedBox(height: 8),
                Text(_status!, style: const TextStyle(fontSize: 12, color: AppColors.brand)),
              ],
            ],
          ),
        ),
      ),
      actions: [
        OutlinedButton.icon(
          onPressed: _printing ? null : _print,
          icon: const Icon(Icons.print_outlined, size: 18),
          label: Text(s.printBtn),
        ),
        ElevatedButton(
          onPressed: () => Navigator.of(context).pop(),
          child: Text(s.close),
        ),
      ],
    );
  }
}
