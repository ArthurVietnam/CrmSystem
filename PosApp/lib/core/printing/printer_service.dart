import 'dart:convert';
import 'dart:io';
import 'dart:typed_data';
import '../i18n/pos_strings.dart';
import '../models/dtos.dart';

/// Builds raw ESC/POS commands compatible with 58mm & 80mm thermal printers.
class EscPosReceiptBuilder {
  final int width;
  final BytesBuilder _bytes = BytesBuilder();

  EscPosReceiptBuilder({this.width = 32}) {
    // ESC @ — initialize printer
    _bytes.add([0x1B, 0x40]);
    // ESC t 17 — Windows-1251 codepage (widely supported on Xprinter/POS-58/80)
    _bytes.add([0x1B, 0x74, 0x11]);
  }

  void _writeRawLine(String text) {
    _bytes.add(_encodeSafe(text));
    _bytes.addByte(0x0A);
  }

  /// Minimal UTF-8/Cyrillic-safe encoder: keeps ASCII + maps common Cyrillic
  /// to CP1251 so Russian receipts print cleanly on standard Xprinter firmware.
  static List<int> _encodeSafe(String input) {
    final out = <int>[];
    for (final rune in input.runes) {
      if (rune < 0x80) {
        out.add(rune);
      } else if (rune >= 0x0410 && rune <= 0x044F) {
        // А..я -> 0xC0..0xFF
        out.add(0xC0 + (rune - 0x0410));
      } else if (rune == 0x0401) {
        out.add(0xA8); // Ё
      } else if (rune == 0x0451) {
        out.add(0xB8); // ё
      } else if (rune == 0x00AB || rune == 0x00BB) {
        out.add(0x22);
      } else {
        // Fallback for uncommon characters to keep alignment intact
        out.add(utf8.encode('?').first);
      }
    }
    return out;
  }

  void center(String text, {bool bold = false}) {
    _bytes.add([0x1B, 0x61, 0x01]);
    _bytes.add([0x1B, 0x45, bold ? 0x01 : 0x00]);
    _writeRawLine(text);
    _bytes.add([0x1B, 0x45, 0x00]);
    _bytes.add([0x1B, 0x61, 0x00]);
  }

  void line(String text) => _writeRawLine(text);

  void separator([String ch = '-']) => _writeRawLine(ch * width);

  void pair(String left, String right) {
    final space = width - left.length - right.length;
    if (space >= 1) {
      _writeRawLine('$left${' ' * space}$right');
    } else {
      final maxLeft = (width - right.length - 1).clamp(4, width);
      final trimmed = left.length > maxLeft ? left.substring(0, maxLeft) : left;
      final pad = (width - trimmed.length - right.length).clamp(1, width);
      _writeRawLine('$trimmed${' ' * pad}$right');
    }
  }

  void feedAndCut() {
    _bytes.add([0x0A, 0x0A, 0x0A]);
    // GS V 66 0 — partial cut
    _bytes.add([0x1D, 0x56, 0x42, 0x00]);
  }

  Uint8List build() => _bytes.toBytes();

  static Uint8List buildSaleReceipt({
    required PrinterSettings settings,
    required PosStrings s,
    required String shortId,
    required List<CartItem> items,
    required double total,
    required double tendered,
    required double change,
  }) {
    final b = EscPosReceiptBuilder(width: settings.charsPerLine);
    b.center('DniestrCRM', bold: true);
    b.center('#$shortId');
    b.separator();
    for (final item in items) {
      b.line(item.name);
      b.pair('${item.count} x ${item.price.toStringAsFixed(2)}', item.total.toStringAsFixed(2));
    }
    b.separator();
    b.pair(s.subtotal.toUpperCase(), '${total.toStringAsFixed(2)} ${s.currency}');
    b.pair(s.receivedLabel, '${tendered.toStringAsFixed(2)} ${s.currency}');
    b.pair(s.changeLabel, '${change.toStringAsFixed(2)} ${s.currency}');
    b.separator();
    b.center(s.reportDisclaimer);
    b.feedAndCut();
    return b.build();
  }

  static Uint8List buildShiftReport({
    required PrinterSettings settings,
    required PosStrings s,
    required CashShiftDetailDto report,
    required bool isZReport,
  }) {
    final b = EscPosReceiptBuilder(width: settings.charsPerLine);
    b.center('DniestrCRM', bold: true);
    b.center(isZReport ? s.reportZTitle : s.reportXTitle);
    b.center(report.registerName);
    b.separator();
    b.pair(s.floatLabel, report.openingFloat.toStringAsFixed(2));
    b.pair(s.cashSales, report.cashSalesTotal.toStringAsFixed(2));
    b.pair(s.cardSales, report.cardSalesTotal.toStringAsFixed(2));
    b.pair(s.cashRefunds, report.cashRefundsTotal.toStringAsFixed(2));
    b.pair(s.cardRefunds, report.cardRefundsTotal.toStringAsFixed(2));
    b.separator();
    b.pair(s.netRevenue, '${report.netRevenue.toStringAsFixed(2)} ${s.currency}');
    b.pair(s.cashInDrawer, '${report.expectedCashInDrawer.toStringAsFixed(2)} ${s.currency}');
    if (report.soldItems.isNotEmpty) {
      b.separator();
      b.line(s.soldItems);
      for (final item in report.soldItems) {
        b.pair('${item.serviceNameSnapshot} x${item.quantity}', item.totalPrice.toStringAsFixed(2));
      }
    }
    b.separator();
    b.center(s.reportDisclaimer);
    b.feedAndCut();
    return b.build();
  }

  static Uint8List buildTestReceipt(PrinterSettings settings, PosStrings s) {
    final b = EscPosReceiptBuilder(width: settings.charsPerLine);
    b.center('DniestrCRM POS', bold: true);
    b.center(s.testPrint);
    b.separator();
    b.pair('LAN', '${settings.host}:${settings.port}');
    b.pair(s.paperWidth, '${settings.paperMm} mm');
    b.separator();
    b.center('OK');
    b.feedAndCut();
    return b.build();
  }
}

class LanTcpPrinter {
  Future<void> send(PrinterSettings settings, Uint8List bytes) async {
    final cleanHost = settings.host.trim();
    if (cleanHost.isEmpty || settings.port <= 0 || settings.port > 65535) {
      throw StateError('Printer not configured');
    }
    final socket = await Socket.connect(
      cleanHost,
      settings.port,
      timeout: const Duration(seconds: 4),
    );
    try {
      socket.add(bytes);
      await socket.flush();
    } finally {
      await socket.close();
    }
  }
}
