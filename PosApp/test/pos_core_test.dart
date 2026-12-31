import 'dart:convert';
import 'dart:io';
import 'package:dio/dio.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:dniestr_pos/core/i18n/pos_strings.dart';
import 'package:dniestr_pos/core/models/dtos.dart';
import 'package:dniestr_pos/core/network/api_client.dart';
import 'package:dniestr_pos/core/printing/printer_service.dart';
import 'package:dniestr_pos/core/updates/app_updater.dart';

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

  test('parses ServiceDto with barcode and stock fields', () {
    final svc = ServiceDto.fromJson({
      'Id': 'svc-1',
      'ServiceName': 'Шампунь 250 мл',
      'Price': 85.5,
      'Barcode': '4601234567890',
      'TrackStock': true,
      'StockQty': 12.5,
      'Unit': 'шт',
    });

    expect(svc.barcode, '4601234567890');
    expect(svc.trackStock, isTrue);
    expect(svc.stockQty, 12.5);
    expect(svc.unit, 'шт');
  });

  test('round-trips label printer settings JSON', () {
    const original = PrinterSettings(
      host: '192.168.1.50',
      port: 9100,
      paperMm: 80,
      autoPrint: true,
      labelHost: '192.168.1.51',
      labelPort: 9100,
      labelWidthMm: 40,
      labelHeightMm: 30,
    );
    final decoded = PrinterSettings.fromJson(original.toJson());
    expect(decoded.isLabelConfigured, isTrue);
    expect(decoded.labelHost, '192.168.1.51');
    expect(decoded.labelPort, 9100);
    expect(decoded.labelWidthMm, 40);
    expect(decoded.labelHeightMm, 30);
    expect(const PrinterSettings().isLabelConfigured, isFalse);
  });

  test('builds TSPL product label using EAN13 and Code128 appropriately', () {
    const cfg = PrinterSettings(
      labelHost: '192.168.1.51',
      labelWidthMm: 58,
      labelHeightMm: 40,
    );

    final eanBytes = TsplLabelBuilder.buildProductLabel(
      settings: cfg,
      s: PosStrings.ru,
      service: const ServiceDto(
        id: 'svc-1',
        serviceName: 'Кофе зерновой',
        price: 120,
        barcode: '4601234567890',
      ),
      copies: 2,
    );
    final eanCmd = utf8.decode(eanBytes);
    expect(eanCmd, contains('SIZE 58 mm, 40 mm'));
    expect(eanCmd, contains('BARCODE 16,92,"EAN13"'));
    expect(eanCmd, contains('"4601234567890"'));
    expect(eanCmd, contains('PRINT 2,1'));

    final code128Bytes = TsplLabelBuilder.buildProductLabel(
      settings: cfg,
      s: PosStrings.ru,
      service: const ServiceDto(
        id: 'abcd1234-5678',
        serviceName: 'Масло "Люкс"',
        price: 55,
      ),
    );
    final code128Cmd = utf8.decode(code128Bytes);
    expect(code128Cmd, contains('BARCODE 16,92,"128"'));
    expect(code128Cmd, contains('"ABCD1234"'));
    expect(code128Cmd, contains("Масло 'Люкс'"));
    expect(code128Cmd, contains('PRINT 1,1'));
  });

  test('parses AppUpdateManifest and compares build numbers', () {
    final manifest = AppUpdateManifest.fromJson({
      'windows': {
        'version': '1.0.12',
        'build': 12,
        'sha256': 'AABBCCDD' * 8,
        'fileName': 'DniestrCRM-POS-Setup.exe',
        'sizeBytes': 123456,
      },
      'android': {
        'version': '1.0.12',
        'build': 12,
        'sha256': '11223344' * 8,
        'fileName': 'DniestrCRM-POS-Android.apk',
        'sizeBytes': 234567,
      },
    });

    expect(manifest.windows?.version, '1.0.12');
    expect(manifest.windows?.build, 12);
    expect(manifest.windows?.sha256, 'aabbccdd' * 8);
    expect(isNewerBuild(11, manifest.windows!.build), isTrue);
    expect(isNewerBuild(12, manifest.windows!.build), isFalse);
    expect(isNewerBuild(13, manifest.windows!.build), isFalse);
    expect(isNewerBuild(1, 0), isFalse);
  });

  test('verifies SHA-256 and deletes file on mismatch', () async {
    final dir = await Directory.systemTemp.createTemp('dniestr_pos_sha_test_');
    addTearDown(() async {
      if (await dir.exists()) await dir.delete(recursive: true);
    });

    final file = File('${dir.path}${Platform.pathSeparator}payload.bin');
    await file.writeAsBytes(utf8.encode('hello'));
    const expected = '2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824';

    expect(await verifyFileSha256(file, expected), isTrue);
    expect(await file.exists(), isTrue);

    expect(await verifyFileSha256(file, '0' * 64), isFalse);
    expect(await file.exists(), isFalse);
  });
}
