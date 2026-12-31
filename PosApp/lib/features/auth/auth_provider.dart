import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../core/i18n/pos_strings.dart';
import '../../core/models/dtos.dart';
import '../../core/network/api_client.dart';
import '../../core/storage/secure_store.dart';

class AppAuthState {
  final bool initialized;
  final SessionInfo? session;
  final AppLocale locale;
  final String apiBaseUrl;
  final PrinterSettings printer;

  const AppAuthState({
    this.initialized = false,
    this.session,
    this.locale = AppLocale.ru,
    this.apiBaseUrl = SecureStore.defaultApiUrl,
    this.printer = const PrinterSettings(),
  });

  bool get isAuthenticated => session != null;
  bool get canManageCatalog => session?.canManageCatalog ?? false;
  PosStrings get strings => PosStrings.of(locale);

  AppAuthState copyWith({
    bool? initialized,
    SessionInfo? session,
    bool clearSession = false,
    AppLocale? locale,
    String? apiBaseUrl,
    PrinterSettings? printer,
  }) =>
      AppAuthState(
        initialized: initialized ?? this.initialized,
        session: clearSession ? null : (session ?? this.session),
        locale: locale ?? this.locale,
        apiBaseUrl: apiBaseUrl ?? this.apiBaseUrl,
        printer: printer ?? this.printer,
      );
}

final secureStoreProvider = Provider<SecureStore>((ref) => SecureStore());

final apiClientProvider = Provider<ApiClient>((ref) {
  final store = ref.read(secureStoreProvider);
  return ApiClient(
    store: store,
    baseUrl: SecureStore.defaultApiUrl,
    onForceLogout: () {
      ref.read(authProvider.notifier).forceClear();
    },
  );
});

class AuthController extends Notifier<AppAuthState> {
  @override
  AppAuthState build() {
    Future.microtask(_bootstrap);
    return const AppAuthState();
  }

  SecureStore get _store => ref.read(secureStoreProvider);
  ApiClient get _api => ref.read(apiClientProvider);

  Future<void> _bootstrap() async {
    final locale = await _store.getLocale();
    final apiUrl = await _store.getApiUrl();
    final printer = await _store.getPrinterSettings();
    _api.setBaseUrl(apiUrl);

    SessionInfo? session;
    final token = await _store.getAccessToken();
    final refresh = await _store.getRefreshToken();
    if ((token != null && token.isNotEmpty) || (refresh != null && refresh.isNotEmpty)) {
      try {
        final raw = await _api.get('/api/Auth/Session');
        if (raw is Map<String, dynamic>) {
          session = SessionInfo.fromJson(raw);
        }
      } catch (_) {
        await _store.clearAuth();
        session = null;
      }
    }

    state = state.copyWith(
      initialized: true,
      session: session,
      clearSession: session == null,
      locale: locale,
      apiBaseUrl: apiUrl,
      printer: printer,
    );
  }

  Future<void> setLocale(AppLocale locale) async {
    await _store.saveLocale(locale);
    state = state.copyWith(locale: locale);
  }

  Future<void> setApiUrl(String url) async {
    await _store.saveApiUrl(url);
    final saved = await _store.getApiUrl();
    _api.setBaseUrl(saved);
    state = state.copyWith(apiBaseUrl: saved);
  }

  Future<void> savePrinter(PrinterSettings settings) async {
    await _store.savePrinterSettings(settings);
    state = state.copyWith(printer: settings);
  }

  Future<void> login({
    required String email,
    required String password,
    required String type, // 'company' | 'user'
    String? apiUrl,
  }) async {
    if (apiUrl != null && apiUrl.trim().isNotEmpty) {
      await setApiUrl(apiUrl);
    }

    final endpoint = type == 'company' ? '/api/Auth/LoginByCompany' : '/api/Auth/LoginByUser';
    final res = await _api.postRaw(
      endpoint,
      data: {'Email': email.trim(), 'Password': password},
    );
    final data = res.data as Map<String, dynamic>;
    final accessToken = data['AccessToken']?.toString() ?? '';
    final refreshToken = ApiClient.extractRefreshCookie(res.headers);
    await _store.saveTokens(
      accessToken: accessToken,
      refreshToken: refreshToken,
      authType: type,
    );
    state = state.copyWith(session: SessionInfo.fromJson(data));
  }

  Future<void> logout() async {
    try {
      final refresh = await _store.getRefreshToken();
      await _api.post('/api/Auth/Logout', data: {'Token': refresh ?? ''});
    } catch (_) {}
    await _store.clearAuth();
    state = state.copyWith(clearSession: true);
  }

  void forceClear() {
    state = state.copyWith(clearSession: true);
  }
}

final authProvider = NotifierProvider<AuthController, AppAuthState>(AuthController.new);
