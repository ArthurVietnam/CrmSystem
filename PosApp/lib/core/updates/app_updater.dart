import 'dart:convert';
import 'dart:io';
import 'package:crypto/crypto.dart';
import 'package:dio/dio.dart';
import 'package:package_info_plus/package_info_plus.dart';
import 'package:url_launcher/url_launcher.dart';

class ReleaseArtifactInfo {
  final String version;
  final int build;
  final String sha256;
  final String fileName;
  final int sizeBytes;
  final int minBuild;
  final bool urgent;
  final String? message;

  const ReleaseArtifactInfo({
    required this.version,
    required this.build,
    required this.sha256,
    required this.fileName,
    required this.sizeBytes,
    this.minBuild = 0,
    this.urgent = false,
    this.message,
  });

  factory ReleaseArtifactInfo.fromJson(Map<String, dynamic> j) => ReleaseArtifactInfo(
        version: (j['version'] ?? '').toString(),
        build: j['build'] is num
            ? (j['build'] as num).toInt()
            : int.tryParse((j['build'] ?? '0').toString()) ?? 0,
        sha256: (j['sha256'] ?? '').toString().trim().toLowerCase(),
        fileName: (j['fileName'] ?? '').toString(),
        sizeBytes: j['sizeBytes'] is num
            ? (j['sizeBytes'] as num).toInt()
            : int.tryParse((j['sizeBytes'] ?? '0').toString()) ?? 0,
        minBuild: j['minBuild'] is num
            ? (j['minBuild'] as num).toInt()
            : int.tryParse((j['minBuild'] ?? '0').toString()) ?? 0,
        urgent: j['urgent'] == true,
        message: j['message']?.toString().trim().isEmpty == true
            ? null
            : j['message']?.toString().trim(),
      );
}

class AppUpdateManifest {
  final ReleaseArtifactInfo? windows;
  final ReleaseArtifactInfo? android;

  const AppUpdateManifest({this.windows, this.android});

  factory AppUpdateManifest.fromJson(Map<String, dynamic> j) => AppUpdateManifest(
        windows: j['windows'] is Map<String, dynamic>
            ? ReleaseArtifactInfo.fromJson(j['windows'] as Map<String, dynamic>)
            : null,
        android: j['android'] is Map<String, dynamic>
            ? ReleaseArtifactInfo.fromJson(j['android'] as Map<String, dynamic>)
            : null,
      );
}

class UpdateCheckResult {
  final String currentVersion;
  final int currentBuild;
  final ReleaseArtifactInfo? remote;
  final bool hasUpdate;
  final bool isUrgent;

  const UpdateCheckResult({
    required this.currentVersion,
    required this.currentBuild,
    this.remote,
    required this.hasUpdate,
    this.isUrgent = false,
  });
}

bool isNewerBuild(int currentBuild, int remoteBuild) =>
    remoteBuild > 0 && remoteBuild > currentBuild;

bool isUpdateUrgent(int currentBuild, ReleaseArtifactInfo? remote) {
  if (remote == null) return false;
  if (!isNewerBuild(currentBuild, remote.build)) return false;
  return remote.urgent || (remote.minBuild > 0 && currentBuild < remote.minBuild);
}

Future<String> computeFileSha256(File file) async {
  final digest = await sha256.bind(file.openRead()).first;
  return digest.toString().toLowerCase();
}

Future<bool> verifyFileSha256(File file, String expectedHex) async {
  final expected = expectedHex.trim().toLowerCase();
  if (expected.length != 64 || !RegExp(r'^[0-9a-f]{64}$').hasMatch(expected)) {
    return false;
  }
  final actual = await computeFileSha256(file);
  if (actual != expected) {
    if (await file.exists()) {
      await file.delete();
    }
    return false;
  }
  return true;
}

class AppUpdater {
  static String _normalizeBase(String apiBaseUrl) =>
      apiBaseUrl.trim().replaceAll(RegExp(r'/+$'), '');

  static Future<UpdateCheckResult> check(String apiBaseUrl) async {
    final info = await PackageInfo.fromPlatform();
    final currentBuild = int.tryParse(info.buildNumber) ?? 0;
    final dio = Dio(
      BaseOptions(
        baseUrl: _normalizeBase(apiBaseUrl),
        connectTimeout: const Duration(seconds: 6),
        receiveTimeout: const Duration(seconds: 10),
        headers: const {'X-Requested-With': 'DniestrCRM'},
      ),
    );
    final res = await dio.get<dynamic>('/api/Downloads/pos/version');
    final raw = res.data is Map<String, dynamic>
        ? res.data as Map<String, dynamic>
        : (res.data is String ? jsonDecode(res.data as String) as Map<String, dynamic> : <String, dynamic>{});
    final manifest = AppUpdateManifest.fromJson(raw);
    final remote = Platform.isWindows
        ? manifest.windows
        : (Platform.isAndroid ? manifest.android : null);
    return UpdateCheckResult(
      currentVersion: info.version,
      currentBuild: currentBuild,
      remote: remote,
      hasUpdate: remote != null && isNewerBuild(currentBuild, remote.build),
      isUrgent: isUpdateUrgent(currentBuild, remote),
    );
  }

  static Future<void> downloadAndInstallWindows(
    String apiBaseUrl,
    ReleaseArtifactInfo remote, {
    void Function(double progress)? onProgress,
  }) async {
    if (!Platform.isWindows) {
      throw UnsupportedError('Silent installer is only supported on Windows');
    }
    final targetPath =
        '${Directory.systemTemp.path}${Platform.pathSeparator}DniestrCRM-POS-Setup-${remote.build}.exe';
    final file = File(targetPath);
    if (await file.exists()) {
      await file.delete();
    }

    final dio = Dio(
      BaseOptions(
        baseUrl: _normalizeBase(apiBaseUrl),
        connectTimeout: const Duration(seconds: 10),
        receiveTimeout: const Duration(minutes: 5),
        headers: const {'X-Requested-With': 'DniestrCRM'},
      ),
    );
    await dio.download(
      '/api/Downloads/pos/windows',
      targetPath,
      onReceiveProgress: (received, total) {
        if (total > 0) {
          onProgress?.call(received / total);
        } else if (remote.sizeBytes > 0) {
          onProgress?.call((received / remote.sizeBytes).clamp(0.0, 1.0));
        }
      },
    );

    final ok = await verifyFileSha256(file, remote.sha256);
    if (!ok) {
      throw StateError('SHA-256 verification failed');
    }

    await Process.start(
      targetPath,
      const ['/SILENT', '/CLOSEAPPLICATIONS', '/RESTARTAPPLICATIONS'],
      mode: ProcessStartMode.detached,
    );
    exit(0);
  }

  static Future<void> openAndroidDownload(String apiBaseUrl) async {
    final uri = Uri.parse('${_normalizeBase(apiBaseUrl)}/api/Downloads/pos/android');
    await launchUrl(uri, mode: LaunchMode.externalApplication);
  }
}
