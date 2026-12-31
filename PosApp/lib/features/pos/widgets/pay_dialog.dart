import 'package:flutter/material.dart';
import '../../../core/i18n/pos_strings.dart';
import '../../../core/theme.dart';

class PayDialog extends StatefulWidget {
  final String title;
  final double total;
  final double availableCash;
  final PosStrings strings;
  final Future<void> Function(double cashTendered) onPay;

  const PayDialog({
    super.key,
    required this.title,
    required this.total,
    required this.availableCash,
    required this.strings,
    required this.onPay,
  });

  @override
  State<PayDialog> createState() => _PayDialogState();
}

class _PayDialogState extends State<PayDialog> {
  final _ctrl = TextEditingController();
  bool _busy = false;
  String? _error;

  @override
  void dispose() {
    _ctrl.dispose();
    super.dispose();
  }

  double? get _tendered {
    final raw = _ctrl.text.trim().replaceAll(',', '.');
    if (raw.isEmpty) return null;
    return double.tryParse(raw);
  }

  @override
  Widget build(BuildContext context) {
    final s = widget.strings;
    final tendered = _tendered;
    final change = tendered != null ? tendered - widget.total : null;
    final insufficientChange =
        change != null && change > 0 && change > widget.availableCash + 0.001;
    final canSubmit = !_busy && tendered != null && change != null && change >= 0 && !insufficientChange;

    return AlertDialog(
      title: Text(widget.title),
      content: SizedBox(
        width: 360,
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Text(
              '${s.subtotal}: ${widget.total.toStringAsFixed(2)} ${s.currency}',
              style: const TextStyle(fontSize: 18, fontWeight: FontWeight.w700),
            ),
            const SizedBox(height: 12),
            TextField(
              controller: _ctrl,
              keyboardType: const TextInputType.numberWithOptions(decimal: true),
              autofocus: true,
              decoration: InputDecoration(
                labelText: s.receivedLabel,
                suffixText: s.currency,
              ),
              onChanged: (_) => setState(() => _error = null),
            ),
            const SizedBox(height: 8),
            Wrap(
              spacing: 6,
              runSpacing: 6,
              children: [
                ActionChip(
                  label: Text(s.exactAmount),
                  onPressed: () {
                    _ctrl.text = widget.total.toStringAsFixed(2);
                    setState(() {});
                  },
                ),
                for (final amt in [100, 200, 500, 1000])
                  ActionChip(
                    label: Text('$amt'),
                    onPressed: () {
                      _ctrl.text = '$amt';
                      setState(() {});
                    },
                  ),
              ],
            ),
            if (change != null) ...[
              const SizedBox(height: 12),
              Text(
                '${change >= 0 ? s.changeLabel : s.shortLabel}: ${change.abs().toStringAsFixed(2)} ${s.currency}',
                style: TextStyle(
                  fontWeight: FontWeight.w700,
                  color: change >= 0 && !insufficientChange ? AppColors.brand : AppColors.destructive,
                ),
              ),
              if (insufficientChange) ...[
                const SizedBox(height: 4),
                Text(
                  s.insufficientChange(
                    widget.availableCash.toStringAsFixed(2),
                    change.toStringAsFixed(2),
                  ),
                  style: const TextStyle(fontSize: 12, color: AppColors.destructive),
                ),
              ],
            ],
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
          onPressed: !canSubmit
              ? null
              : () async {
                  setState(() {
                    _busy = true;
                    _error = null;
                  });
                  try {
                    await widget.onPay(tendered);
                    if (context.mounted) Navigator.of(context).pop(true);
                  } catch (e) {
                    if (mounted) setState(() => _error = e.toString());
                  } finally {
                    if (mounted) setState(() => _busy = false);
                  }
                },
          child: Text(s.payBtn),
        ),
      ],
    );
  }
}
