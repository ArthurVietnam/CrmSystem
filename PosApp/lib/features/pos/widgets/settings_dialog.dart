import 'package:flutter/material.dart';
import 'package:package_info_plus/package_info_plus.dart';
import '../../../core/i18n/pos_strings.dart';
import '../../../core/models/dtos.dart';
import '../../../core/printing/printer_service.dart';
import '../../../core/theme.dart';
import '../../../core/updates/app_updater.dart';

class SettingsDialog extends StatefulWidget {
  final AppLocale locale;
  final PrinterSettings printer;
  final String apiBaseUrl;
  final Future<void> Function(AppLocale locale, PrinterSettings printer) onSave;

  const SettingsDialog({
    super.key,
    required this.locale,
    required this.printer,
    required this.apiBaseUrl,
    required this.onSave,
  });

  @override
  State<SettingsDialog> createState() => _SettingsDialogState();
}

class _SettingsDialogState extends State<SettingsDialog> {
  final _tcpPrinter = LanTcpPrinter();
  late AppLocale _locale;
  late TextEditingController _hostCtrl;
  late TextEditingController _portCtrl;
  late int _paperMm;
  late bool _autoPrint;
  late TextEditingController _labelHostCtrl;
  late TextEditingController _labelPortCtrl;
  late int _labelWidthMm;
  late int _labelHeightMm;
  String? _status;
  bool _testing = false;
  String? _labelStatus;
  bool _testingLabel = false;
  String _appVersion = '';
  bool _checkingUpdate = false;
  String? _updateStatus;

  @override
  void initState() {
    super.initState();
    _locale = widget.locale;
    _hostCtrl = TextEditingController(text: widget.printer.host);
    _portCtrl = TextEditingController(text: widget.printer.port.toString());
    _paperMm = widget.printer.paperMm;
    _autoPrint = widget.printer.autoPrint;
    _labelHostCtrl = TextEditingController(text: widget.printer.labelHost);
    _labelPortCtrl = TextEditingController(text: widget.printer.labelPort.toString());
    _labelWidthMm = widget.printer.labelWidthMm;
    _labelHeightMm = widget.printer.labelHeightMm;
    PackageInfo.fromPlatform().then((info) {
      if (mounted) {
        setState(() => _appVersion = 'v${info.version} (${info.buildNumber})');
      }
    }).catchError((_) {});
  }

  Future<void> _checkUpdates() async {
    final s = PosStrings.of(_locale);
    setState(() {
      _checkingUpdate = true;
      _updateStatus = null;
    });
    try {
      final res = await AppUpdater.check(widget.apiBaseUrl);
      if (!mounted) return;
      setState(() {
        _updateStatus = res.hasUpdate && res.remote != null
            ? s.updateAvailable('${res.remote!.version} (${res.remote!.build})')
            : s.upToDate;
      });
    } catch (e) {
      if (mounted) setState(() => _updateStatus = e.toString());
    } finally {
      if (mounted) setState(() => _checkingUpdate = false);
    }
  }

  @override
  void dispose() {
    _hostCtrl.dispose();
    _portCtrl.dispose();
    _labelHostCtrl.dispose();
    _labelPortCtrl.dispose();
    super.dispose();
  }

  PrinterSettings get _current => PrinterSettings(
        host: _hostCtrl.text.trim(),
        port: int.tryParse(_portCtrl.text.trim()) ?? 9100,
        paperMm: _paperMm,
        autoPrint: _autoPrint,
        labelHost: _labelHostCtrl.text.trim(),
        labelPort: int.tryParse(_labelPortCtrl.text.trim()) ?? 9100,
        labelWidthMm: _labelWidthMm,
        labelHeightMm: _labelHeightMm,
      );

  Future<void> _testPrint() async {
    final s = PosStrings.of(_locale);
    final cfg = _current;
    if (!cfg.isConfigured) {
      setState(() => _status = s.printerDisabled);
      return;
    }
    setState(() {
      _testing = true;
      _status = null;
    });
    try {
      final bytes = EscPosReceiptBuilder.buildTestReceipt(cfg, s);
      await _tcpPrinter.send(cfg, bytes);
      if (mounted) setState(() => _status = s.printOk);
    } catch (e) {
      if (mounted) setState(() => _status = e.toString());
    } finally {
      if (mounted) setState(() => _testing = false);
    }
  }

  Future<void> _testLabelPrint() async {
    final s = PosStrings.of(_locale);
    final cfg = _current;
    if (!cfg.isLabelConfigured) {
      setState(() => _labelStatus = s.labelPrinterDisabled);
      return;
    }
    setState(() {
      _testingLabel = true;
      _labelStatus = null;
    });
    try {
      final bytes = TsplLabelBuilder.buildTestLabel(cfg, s);
      await _tcpPrinter.sendLabel(cfg, bytes);
      if (mounted) setState(() => _labelStatus = s.printOk);
    } catch (e) {
      if (mounted) setState(() => _labelStatus = e.toString());
    } finally {
      if (mounted) setState(() => _testingLabel = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final s = PosStrings.of(_locale);
    return AlertDialog(
      title: Text(s.settings),
      content: SizedBox(
        width: 420,
        child: SingleChildScrollView(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            mainAxisSize: MainAxisSize.min,
            children: [
              Text(s.languageLabel, style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w600)),
              const SizedBox(height: 6),
              SegmentedButton<AppLocale>(
                segments: const [
                  ButtonSegment(value: AppLocale.ru, label: Text('RU')),
                  ButtonSegment(value: AppLocale.ro, label: Text('RO')),
                  ButtonSegment(value: AppLocale.en, label: Text('EN')),
                ],
                selected: {_locale},
                onSelectionChanged: (next) => setState(() => _locale = next.first),
              ),
              const SizedBox(height: 16),
              Text(s.printerSection, style: const TextStyle(fontSize: 13, fontWeight: FontWeight.w700)),
              const SizedBox(height: 8),
              Row(
                children: [
                  Expanded(
                    flex: 3,
                    child: TextField(
                      controller: _hostCtrl,
                      decoration: InputDecoration(
                        labelText: s.printerHost,
                        hintText: '192.168.1.50',
                      ),
                    ),
                  ),
                  const SizedBox(width: 8),
                  Expanded(
                    child: TextField(
                      controller: _portCtrl,
                      keyboardType: TextInputType.number,
                      decoration: InputDecoration(labelText: s.printerPort),
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 10),
              Row(
                children: [
                  Text('${s.paperWidth}:', style: const TextStyle(fontSize: 13)),
                  const SizedBox(width: 10),
                  ChoiceChip(
                    label: const Text('58 mm'),
                    selected: _paperMm == 58,
                    onSelected: (_) => setState(() => _paperMm = 58),
                  ),
                  const SizedBox(width: 6),
                  ChoiceChip(
                    label: const Text('80 mm'),
                    selected: _paperMm == 80,
                    onSelected: (_) => setState(() => _paperMm = 80),
                  ),
                ],
              ),
              SwitchListTile(
                contentPadding: EdgeInsets.zero,
                title: Text(s.autoPrint, style: const TextStyle(fontSize: 13)),
                value: _autoPrint,
                onChanged: (v) => setState(() => _autoPrint = v),
              ),
              OutlinedButton.icon(
                onPressed: _testing ? null : _testPrint,
                icon: const Icon(Icons.print_outlined, size: 18),
                label: Text(s.testPrint),
              ),
              if (_status != null) ...[
                const SizedBox(height: 6),
                Text(_status!, style: const TextStyle(fontSize: 12, color: AppColors.brand)),
              ],
              const SizedBox(height: 14),
              const Divider(height: 1),
              const SizedBox(height: 14),
              Text(s.labelPrinterSection, style: const TextStyle(fontSize: 13, fontWeight: FontWeight.w700)),
              const SizedBox(height: 8),
              Row(
                children: [
                  Expanded(
                    flex: 3,
                    child: TextField(
                      controller: _labelHostCtrl,
                      decoration: InputDecoration(
                        labelText: s.printerHost,
                        hintText: '192.168.1.51',
                      ),
                    ),
                  ),
                  const SizedBox(width: 8),
                  Expanded(
                    child: TextField(
                      controller: _labelPortCtrl,
                      keyboardType: TextInputType.number,
                      decoration: InputDecoration(labelText: s.printerPort),
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 10),
              Row(
                children: [
                  Text('${s.labelSize}:', style: const TextStyle(fontSize: 13)),
                  const SizedBox(width: 10),
                  ChoiceChip(
                    label: const Text('58×40 mm'),
                    selected: _labelWidthMm == 58,
                    onSelected: (_) => setState(() {
                      _labelWidthMm = 58;
                      _labelHeightMm = 40;
                    }),
                  ),
                  const SizedBox(width: 6),
                  ChoiceChip(
                    label: const Text('40×30 mm'),
                    selected: _labelWidthMm == 40,
                    onSelected: (_) => setState(() {
                      _labelWidthMm = 40;
                      _labelHeightMm = 30;
                    }),
                  ),
                ],
              ),
              const SizedBox(height: 8),
              OutlinedButton.icon(
                onPressed: _testingLabel ? null : _testLabelPrint,
                icon: const Icon(Icons.qr_code_2, size: 18),
                label: Text(s.testLabel),
              ),
              if (_labelStatus != null) ...[
                const SizedBox(height: 6),
                Text(_labelStatus!, style: const TextStyle(fontSize: 12, color: AppColors.brand)),
              ],
              const SizedBox(height: 14),
              const Divider(height: 1),
              const SizedBox(height: 12),
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Text(s.updatesSection, style: const TextStyle(fontSize: 13, fontWeight: FontWeight.w700)),
                  if (_appVersion.isNotEmpty)
                    Text(_appVersion, style: const TextStyle(fontSize: 11, color: AppColors.inkMuted)),
                ],
              ),
              const SizedBox(height: 8),
              OutlinedButton.icon(
                onPressed: _checkingUpdate ? null : _checkUpdates,
                icon: const Icon(Icons.system_update_alt, size: 18),
                label: Text(s.checkUpdates),
              ),
              if (_updateStatus != null) ...[
                const SizedBox(height: 6),
                Text(_updateStatus!, style: const TextStyle(fontSize: 12, color: AppColors.brand)),
              ],
              const SizedBox(height: 12),
              Text(
                '${s.serverSettings}: ${widget.apiBaseUrl}',
                style: const TextStyle(fontSize: 11, color: AppColors.inkMuted),
              ),
            ],
          ),
        ),
      ),
      actions: [
        TextButton(onPressed: () => Navigator.of(context).pop(), child: Text(s.cancel)),
        ElevatedButton(
          onPressed: () async {
            await widget.onSave(_locale, _current);
            if (context.mounted) Navigator.of(context).pop(true);
          },
          child: Text(s.save),
        ),
      ],
    );
  }
}
