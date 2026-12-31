import 'package:flutter/material.dart';
import '../../../core/i18n/pos_strings.dart';
import '../../../core/theme.dart';

class RefundDialog extends StatefulWidget {
  final double availableCash;
  final PosStrings strings;
  final Future<void> Function(String orderId, double amount, String reason) onSubmit;

  const RefundDialog({
    super.key,
    required this.availableCash,
    required this.strings,
    required this.onSubmit,
  });

  @override
  State<RefundDialog> createState() => _RefundDialogState();
}

class _RefundDialogState extends State<RefundDialog> {
  final _orderCtrl = TextEditingController();
  final _amountCtrl = TextEditingController();
  final _reasonCtrl = TextEditingController();
  bool _busy = false;
  String? _error;

  @override
  void dispose() {
    _orderCtrl.dispose();
    _amountCtrl.dispose();
    _reasonCtrl.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final s = widget.strings;
    final amount = double.tryParse(_amountCtrl.text.trim().replaceAll(',', '.')) ?? 0;
    final exceeds = amount > widget.availableCash + 0.001;
    final canSubmit = !_busy &&
        _orderCtrl.text.trim().isNotEmpty &&
        amount > 0 &&
        !exceeds &&
        _reasonCtrl.text.trim().isNotEmpty;

    return AlertDialog(
      title: Text(s.refundTitle),
      content: SizedBox(
        width: 400,
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Text(
              '${s.cashInDrawer}: ${widget.availableCash.toStringAsFixed(2)} ${s.currency}',
              style: const TextStyle(fontSize: 13, fontWeight: FontWeight.w600, color: AppColors.brand),
            ),
            const SizedBox(height: 12),
            TextField(
              controller: _orderCtrl,
              decoration: InputDecoration(labelText: s.refundOrderId),
              onChanged: (_) => setState(() => _error = null),
            ),
            const SizedBox(height: 10),
            TextField(
              controller: _amountCtrl,
              keyboardType: const TextInputType.numberWithOptions(decimal: true),
              decoration: InputDecoration(labelText: s.refundAmount, suffixText: s.currency),
              onChanged: (_) => setState(() => _error = null),
            ),
            if (exceeds) ...[
              const SizedBox(height: 4),
              Text(
                s.insufficientCash(
                  widget.availableCash.toStringAsFixed(2),
                  amount.toStringAsFixed(2),
                ),
                style: const TextStyle(fontSize: 12, color: AppColors.destructive),
              ),
            ],
            const SizedBox(height: 10),
            TextField(
              controller: _reasonCtrl,
              decoration: InputDecoration(labelText: s.refundReason),
              onChanged: (_) => setState(() => _error = null),
            ),
            if (_error != null) ...[
              const SizedBox(height: 8),
              Text(_error!, style: const TextStyle(fontSize: 12, color: AppColors.destructive)),
            ],
          ],
        ),
      ),
      actions: [
        TextButton(
          onPressed: _busy ? null : () => Navigator.of(context).pop(),
          child: Text(s.cancel),
        ),
        ElevatedButton(
          style: ElevatedButton.styleFrom(backgroundColor: AppColors.destructive),
          onPressed: !canSubmit
              ? null
              : () async {
                  setState(() {
                    _busy = true;
                    _error = null;
                  });
                  try {
                    await widget.onSubmit(
                      _orderCtrl.text.trim(),
                      amount,
                      _reasonCtrl.text.trim(),
                    );
                    if (context.mounted) Navigator.of(context).pop(true);
                  } catch (e) {
                    if (mounted) setState(() => _error = e.toString());
                  } finally {
                    if (mounted) setState(() => _busy = false);
                  }
                },
          child: Text(s.refundSubmit),
        ),
      ],
    );
  }
}
