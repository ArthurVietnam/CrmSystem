import 'dart:async';
import 'dart:io';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../features/auth/auth_provider.dart';
import '../i18n/pos_strings.dart';
import '../theme.dart';
import 'app_updater.dart';

/// Wraps the root screen so urgent/mandatory updates block both LoginScreen and PosScreen.
class PosUpdateGate extends ConsumerStatefulWidget {
  final Widget child;
  const PosUpdateGate({super.key, required this.child});

  @override
  ConsumerState<PosUpdateGate> createState() => _PosUpdateGateState();
}

class _PosUpdateGateState extends ConsumerState<PosUpdateGate> {
  Timer? _timer;
  ReleaseArtifactInfo? _urgentUpdate;
  bool _updating = false;
  double _progress = 0;
  String? _error;

  @override
  void initState() {
    super.initState();
    Future.microtask(_checkNow);
    _timer = Timer.periodic(const Duration(minutes: 30), (_) => _checkNow());
  }

  @override
  void dispose() {
    _timer?.cancel();
    super.dispose();
  }

  Future<void> _checkNow() async {
    try {
      final apiUrl = ref.read(authProvider).apiBaseUrl;
      final res = await AppUpdater.check(apiUrl);
      if (!mounted) return;
      setState(() {
        _urgentUpdate = res.isUrgent ? res.remote : null;
        if (_urgentUpdate == null) _error = null;
      });
    } catch (_) {
      // Never block POS on transient network failures.
    }
  }

  Future<void> _runUpdate(ReleaseArtifactInfo remote, PosStrings s) async {
    final apiUrl = ref.read(authProvider).apiBaseUrl;
    if (Platform.isAndroid) {
      try {
        await AppUpdater.openAndroidDownload(apiUrl);
      } catch (e) {
        if (mounted) setState(() => _error = e.toString());
      }
      return;
    }

    setState(() {
      _updating = true;
      _progress = 0;
      _error = null;
    });
    try {
      await AppUpdater.downloadAndInstallWindows(
        apiUrl,
        remote,
        onProgress: (p) {
          if (mounted) setState(() => _progress = p);
        },
      );
    } on StateError {
      if (mounted) setState(() => _error = s.updateVerifyFailed);
    } catch (e) {
      if (mounted) setState(() => _error = e.toString());
    } finally {
      if (mounted) setState(() => _updating = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final urgent = _urgentUpdate;
    if (urgent == null) return widget.child;

    final s = ref.watch(authProvider).strings;
    return PopScope(
      canPop: false,
      child: Stack(
        children: [
          AbsorbPointer(child: widget.child),
          Positioned.fill(
            child: ColoredBox(
              color: Colors.black54,
              child: Center(
                child: ConstrainedBox(
                  constraints: const BoxConstraints(maxWidth: 440),
                  child: Card(
                    margin: const EdgeInsets.all(20),
                    child: Padding(
                      padding: const EdgeInsets.all(24),
                      child: Column(
                        mainAxisSize: MainAxisSize.min,
                        crossAxisAlignment: CrossAxisAlignment.stretch,
                        children: [
                          Row(
                            children: [
                              const Icon(Icons.security_update_warning, color: AppColors.destructive, size: 28),
                              const SizedBox(width: 10),
                              Expanded(
                                child: Text(
                                  s.urgentUpdateTitle,
                                  style: const TextStyle(
                                    fontSize: 18,
                                    fontWeight: FontWeight.w700,
                                    color: AppColors.ink,
                                  ),
                                ),
                              ),
                            ],
                          ),
                          const SizedBox(height: 8),
                          Text(
                            'v${urgent.version} (${urgent.build})',
                            style: const TextStyle(
                              fontSize: 12,
                              fontWeight: FontWeight.w600,
                              color: AppColors.brand,
                            ),
                          ),
                          const SizedBox(height: 10),
                          Text(
                            urgent.message ?? s.urgentUpdateDesc,
                            style: const TextStyle(fontSize: 14, color: AppColors.inkSecondary),
                          ),
                          if (_updating) ...[
                            const SizedBox(height: 14),
                            LinearProgressIndicator(value: _progress > 0 ? _progress : null),
                            const SizedBox(height: 6),
                            Text(
                              '${s.downloadingUpdate} ${(_progress * 100).round()}%',
                              style: const TextStyle(fontSize: 12, color: AppColors.inkMuted),
                            ),
                          ],
                          if (_error != null) ...[
                            const SizedBox(height: 10),
                            Text(
                              _error!,
                              style: const TextStyle(fontSize: 12, color: AppColors.destructive),
                            ),
                          ],
                          const SizedBox(height: 18),
                          ElevatedButton(
                            onPressed: _updating ? null : () => _runUpdate(urgent, s),
                            child: Text(s.updateNow),
                          ),
                          if (!_updating) ...[
                            const SizedBox(height: 6),
                            TextButton(
                              onPressed: _checkNow,
                              child: Text(s.checkAgain),
                            ),
                          ],
                        ],
                      ),
                    ),
                  ),
                ),
              ),
            ),
          ),
        ],
      ),
    );
  }
}
