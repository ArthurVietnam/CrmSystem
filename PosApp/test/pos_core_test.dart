import 'package:dio/dio.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:dniestr_pos/core/i18n/pos_strings.dart';
import 'package:dniestr_pos/core/models/dtos.dart';
import 'package:dniestr_pos/core/network/api_client.dart';
import 'package:dniestr_pos/core/printing/printer_service.dart';

void main() {
  test('parses crm_refresh_token from Set-Cookie header', () {
    final headers = Headers.fromMap({
      'set-cookie': [
        'crm_access_token=abc; Path=/; HttpOnly',
        'crm_refresh_token=rot%2Btoken%3D123; Path=/api/Auth; HttpOnly; SameSite=Lax',
      ],
    });
    expect(ApiClient.extractRefreshCookie(headers), 'rot+token=123');
  });

  test('parses PascalCase shift summary DTO accurately', () {
    final dto = CashShiftSummaryDto.fromJson({
      'Id': 's-1',
      'RegisterName': 'Основная касса',
      'Status': 0,
      'IsExpired': false,
      'OpenedAtUtc': '2026-12-31T08:00:00Z',
      'ExpiresAtUtc': '2026-12-31T20:00:00Z',
      'OpenedByName': 'Анна',
      'OpeningFloat': 150.5,
      'CashSalesTotal': 300,
      'CardSalesTotal': 0,
      'CashRefundsTotal': 25.5,
      'CardRefundsTotal': 0,
      'ExpectedCashInDrawer': 425,
      'NetRevenue': 274.5,
      'SalesCount': 4,
      'RefundsCount': 1,
    });

    expect(dto.status, CashShiftStatus.open);
    expect(dto.openingFloat, 150.5);
    expect(dto.expectedCashInDrawer, 425.0);
    expect(dto.netRevenue, 274.5);
    expect(dto.salesCount, 4);
  });

  test('builds non-empty ESC/POS receipt with init and cut bytes', () {
    final bytes = EscPosReceiptBuilder.buildSaleReceipt(
      settings: const PrinterSettings(host: '192.168.1.50', port: 9100, paperMm: 58),
      s: PosStrings.ru,
      shortId: 'abcd1234',
      items: const [CartItem(serviceId: '1', name: 'Стрижка', price: 120, count: 2)],
      total: 240,
      tendered: 500,
      change: 260,
    );

    expect(bytes.length, greaterThan(40));
    expect(bytes[0], 0x1B);
    expect(bytes[1], 0x40); // ESC @
    expect(bytes.sublist(bytes.length - 4), [0x1D, 0x56, 0x42, 0x00]); // GS V 66 0 cut
  });
}
