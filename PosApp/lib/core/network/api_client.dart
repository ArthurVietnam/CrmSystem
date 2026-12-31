import 'dart:async';
import 'dart:convert';
import 'package:dio/dio.dart';
import 'package:uuid/uuid.dart';
import '../storage/secure_store.dart';

class ApiException implements Exception {
  final int statusCode;
  final String? code;
  final int? retryAfterSeconds;
  final double? availableCash;
  final double? requestedAmount;
  final String message;

  const ApiException({
    required this.statusCode,
    this.code,
    this.retryAfterSeconds,
    this.availableCash,
    this.requestedAmount,
    required this.message,
  });

  @override
  String toString() => message;
}

class ApiClient {
  static const _uuid = Uuid();
  final SecureStore store;
  final Dio _dio;
  final void Function()? onForceLogout;
  Completer<bool>? _refreshCompleter;

  ApiClient({required this.store, required String baseUrl, this.onForceLogout})
      : _dio = Dio(
          BaseOptions(
            baseUrl: baseUrl,
            connectTimeout: const Duration(seconds: 10),
            receiveTimeout: const Duration(seconds: 15),
            headers: const {
              'Content-Type': 'application/json',
              'X-Requested-With': 'DniestrCRM',
            },
          ),
        ) {
    _dio.interceptors.add(
      InterceptorsWrapper(
        onRequest: (options, handler) async {
          final isPublicAuth = options.path == '/api/Auth/LoginByCompany' ||
              options.path == '/api/Auth/LoginByUser' ||
              options.path == '/api/Auth/CompanyRefresh' ||
              options.path == '/api/Auth/UserRefresh';
          if (!isPublicAuth) {
            final token = await store.getAccessToken();
            if (token != null && token.isNotEmpty) {
              options.headers['Authorization'] = 'Bearer $token';
            }
          }
          handler.next(options);
        },
        onError: (err, handler) async {
          final status = err.response?.statusCode ?? 0;
          final path = err.requestOptions.path;
          final isAuthEndpoint =
              path.startsWith('/api/Auth/') && path != '/api/Auth/Session';

          if (status == 401 && !isAuthEndpoint && err.requestOptions.extra['retried'] != true) {
            final refreshed = await _tryRefresh();
            if (refreshed) {
              final token = await store.getAccessToken();
              final retryOptions = err.requestOptions;
              retryOptions.extra['retried'] = true;
              if (token != null && token.isNotEmpty) {
                retryOptions.headers['Authorization'] = 'Bearer $token';
              }
              try {
                final response = await _dio.fetch<dynamic>(retryOptions);
                return handler.resolve(response);
              } on DioException catch (retryErr) {
                return handler.next(retryErr);
              }
            }
            onForceLogout?.call();
          }
          handler.next(err);
        },
      ),
    );
  }

  void setBaseUrl(String baseUrl) {
    _dio.options.baseUrl = baseUrl.trim().replaceAll(RegExp(r'/+$'), '');
  }

  String createTraceId() => _uuid.v4();

  /// Extracts `crm_refresh_token` from `Set-Cookie` headers returned by the backend.
  static String? extractRefreshCookie(Headers? headers) {
    final cookies = headers?.map['set-cookie'];
    if (cookies == null || cookies.isEmpty) return null;
    for (final raw in cookies) {
      final match = RegExp(r'(?:^|;\s*)crm_refresh_token=([^;]+)').firstMatch(raw);
      if (match != null) {
        final value = match.group(1)?.trim();
        if (value != null && value.isNotEmpty) {
          return Uri.decodeComponent(value);
        }
      }
    }
    return null;
  }

  Future<bool> _tryRefresh() async {
    if (_refreshCompleter != null) return _refreshCompleter!.future;
    final completer = Completer<bool>();
    _refreshCompleter = completer;

    try {
      final refreshToken = await store.getRefreshToken();
      if (refreshToken == null || refreshToken.isEmpty) {
        completer.complete(false);
        return false;
      }

      final authType = (await store.getAuthType()) ?? 'user';
      final endpoint =
          authType == 'company' ? '/api/Auth/CompanyRefresh' : '/api/Auth/UserRefresh';

      final plain = Dio(
        BaseOptions(
          baseUrl: _dio.options.baseUrl,
          connectTimeout: const Duration(seconds: 10),
          receiveTimeout: const Duration(seconds: 10),
          headers: const {'Content-Type': 'application/json'},
        ),
      );

      final res = await plain.post<Map<String, dynamic>>(
        endpoint,
        data: {'Token': refreshToken},
      );
      final data = res.data;
      final newAccess = data?['AccessToken']?.toString();
      if (newAccess == null || newAccess.isEmpty) {
        await store.clearAuth();
        completer.complete(false);
        return false;
      }
      final newRefresh = extractRefreshCookie(res.headers) ?? refreshToken;
      await store.saveTokens(
        accessToken: newAccess,
        refreshToken: newRefresh,
        authType: authType,
      );
      completer.complete(true);
      return true;
    } catch (_) {
      await store.clearAuth();
      completer.complete(false);
      return false;
    } finally {
      _refreshCompleter = null;
    }
  }

  Future<Map<String, String>> _registerHeader() async {
    final token = await store.getRegisterToken();
    if (token == null || token.isEmpty) return const {};
    return {'X-Register-Token': token};
  }

  ApiException _parseError(DioException e) {
    final status = e.response?.statusCode ?? 0;
    final raw = e.response?.data;
    Map<String, dynamic>? map;
    if (raw is Map<String, dynamic>) {
      map = raw;
    } else if (raw is String && raw.trim().startsWith('{')) {
      try {
        map = jsonDecode(raw) as Map<String, dynamic>;
      } catch (_) {}
    }

    final availRaw = map?['availableCash'];
    final reqRaw = map?['requestedAmount'];
    final retryRaw = map?['retryAfterSeconds'];
    final retryFromHeader = int.tryParse(e.response?.headers.value('retry-after') ?? '');
    return ApiException(
      statusCode: status,
      code: map?['code']?.toString(),
      retryAfterSeconds: retryRaw is num ? retryRaw.toInt() : retryFromHeader,
      availableCash: availRaw is num ? availRaw.toDouble() : null,
      requestedAmount: reqRaw is num ? reqRaw.toDouble() : null,
      message: map?['message']?.toString() ??
          (raw is String && raw.isNotEmpty ? raw : (e.message ?? 'Network error')),
    );
  }

  Future<Response<dynamic>> getRaw(
    String path, {
    bool withRegisterToken = false,
  }) async {
    try {
      final headers = withRegisterToken ? await _registerHeader() : null;
      return await _dio.get<dynamic>(path, options: Options(headers: headers));
    } on DioException catch (e) {
      throw _parseError(e);
    }
  }

  Future<Response<dynamic>> postRaw(
    String path, {
    Object? data,
    bool withRegisterToken = false,
    String? traceId,
  }) async {
    try {
      final headers = <String, dynamic>{
        if (withRegisterToken) ...await _registerHeader(),
        if (traceId != null && traceId.isNotEmpty) 'X-Trace-Id': traceId,
      };
      return await _dio.post<dynamic>(
        path,
        data: data,
        options: Options(headers: headers.isEmpty ? null : headers),
      );
    } on DioException catch (e) {
      throw _parseError(e);
    }
  }

  Future<dynamic> get(String path, {bool withRegisterToken = false}) async {
    final res = await getRaw(path, withRegisterToken: withRegisterToken);
    return res.data;
  }

  Future<dynamic> post(
    String path, {
    Object? data,
    bool withRegisterToken = false,
    String? traceId,
  }) async {
    final res = await postRaw(
      path,
      data: data,
      withRegisterToken: withRegisterToken,
      traceId: traceId,
    );
    return res.data;
  }
}
