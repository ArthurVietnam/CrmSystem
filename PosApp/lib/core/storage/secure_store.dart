import 'dart:convert';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import 'package:shared_preferences/shared_preferences.dart';
import '../i18n/pos_strings.dart';
import '../models/dtos.dart';

class SecureStore {
  static const defaultApiUrl = 'https://api.muntyandev.ru';

  static const _kAccessToken = 'pos_access_token';
  static const _kRefreshToken = 'pos_refresh_token';
  static const _kAuthType = 'pos_auth_type';
  static const _kRegisterToken = 'pos_register_token';

  static const _kApiUrl = 'pos_api_url';
  static const _kLocale = 'pos_locale';
  static const _kLastChange = 'pos_last_change';
  static const _kPrinter = 'pos_printer_settings';

  final FlutterSecureStorage _secure = const FlutterSecureStorage();

  Future<String?> getAccessToken() => _secure.read(key: _kAccessToken);
  Future<String?> getRefreshToken() => _secure.read(key: _kRefreshToken);
  Future<String?> getAuthType() => _secure.read(key: _kAuthType);
  Future<String?> getRegisterToken() => _secure.read(key: _kRegisterToken);

  Future<void> saveTokens({
    required String accessToken,
    String? refreshToken,
    String? authType,
  }) async {
    await _secure.write(key: _kAccessToken, value: accessToken);
    if (refreshToken != null && refreshToken.isNotEmpty) {
      await _secure.write(key: _kRefreshToken, value: refreshToken);
    }
    if (authType != null && authType.isNotEmpty) {
      await _secure.write(key: _kAuthType, value: authType);
    }
  }

  Future<void> saveRegisterToken(String token) =>
      _secure.write(key: _kRegisterToken, value: token);

  Future<void> clearAuth() async {
    await _secure.delete(key: _kAccessToken);
    await _secure.delete(key: _kRefreshToken);
    await _secure.delete(key: _kAuthType);
    final prefs = await SharedPreferences.getInstance();
    await prefs.remove(_kLastChange);
  }

  Future<String> getApiUrl() async {
    final prefs = await SharedPreferences.getInstance();
    final saved = prefs.getString(_kApiUrl);
    if (saved == null || saved.trim().isEmpty) return defaultApiUrl;
    return saved.trim().replaceAll(RegExp(r'/+$'), '');
  }

  Future<void> saveApiUrl(String url) async {
    final prefs = await SharedPreferences.getInstance();
    final clean = url.trim().replaceAll(RegExp(r'/+$'), '');
    await prefs.setString(_kApiUrl, clean.isEmpty ? defaultApiUrl : clean);
  }

  Future<AppLocale> getLocale() async {
    final prefs = await SharedPreferences.getInstance();
    return parseLocale(prefs.getString(_kLocale));
  }

  Future<void> saveLocale(AppLocale locale) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(_kLocale, localeCode(locale));
  }

  Future<LastChangeRecord?> getLastChange() async {
    final prefs = await SharedPreferences.getInstance();
    final raw = prefs.getString(_kLastChange);
    if (raw == null || raw.isEmpty) return null;
    try {
      return LastChangeRecord.fromJson(jsonDecode(raw) as Map<String, dynamic>);
    } catch (_) {
      return null;
    }
  }

  Future<void> saveLastChange(LastChangeRecord record) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(_kLastChange, jsonEncode(record.toJson()));
  }

  Future<void> clearLastChange() async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.remove(_kLastChange);
  }

  Future<PrinterSettings> getPrinterSettings() async {
    final prefs = await SharedPreferences.getInstance();
    final raw = prefs.getString(_kPrinter);
    if (raw == null || raw.isEmpty) return const PrinterSettings();
    try {
      return PrinterSettings.fromJson(jsonDecode(raw) as Map<String, dynamic>);
    } catch (_) {
      return const PrinterSettings();
    }
  }

  Future<void> savePrinterSettings(PrinterSettings settings) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(_kPrinter, jsonEncode(settings.toJson()));
  }
}
