import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../core/i18n/pos_strings.dart';
import '../../core/network/api_client.dart';
import '../../core/theme.dart';
import 'auth_provider.dart';

class LoginScreen extends ConsumerStatefulWidget {
  const LoginScreen({super.key});

  @override
  ConsumerState<LoginScreen> createState() => _LoginScreenState();
}

class _LoginScreenState extends ConsumerState<LoginScreen> {
  final _emailCtrl = TextEditingController();
  final _passwordCtrl = TextEditingController();
  late final TextEditingController _serverCtrl;
  String _type = 'user';
  bool _showServer = false;
  bool _obscurePassword = true;
  bool _submitting = false;
  String? _error;
  String? _errorDetail;

  @override
  void initState() {
    super.initState();
    _serverCtrl = TextEditingController(text: ref.read(authProvider).apiBaseUrl);
  }

  @override
  void dispose() {
    _emailCtrl.dispose();
    _passwordCtrl.dispose();
    _serverCtrl.dispose();
    super.dispose();
  }

  Future<void> _submit() async {
    final s = ref.read(authProvider).strings;
    if (_emailCtrl.text.trim().isEmpty || _passwordCtrl.text.isEmpty) return;

    setState(() {
      _submitting = true;
      _error = null;
      _errorDetail = null;
    });

    final endpoint = _type == 'company' ? '/api/Auth/LoginByCompany' : '/api/Auth/LoginByUser';
    final targetUrl = _serverCtrl.text.trim().replaceAll(RegExp(r'/+$'), '');

    try {
      await ref.read(authProvider.notifier).login(
            email: _emailCtrl.text,
            password: _passwordCtrl.text,
            type: _type,
            apiUrl: _serverCtrl.text,
          );
    } on ApiException catch (e) {
      setState(() {
        if (e.statusCode == 401) {
          _error = s.loginError;
        } else if (e.statusCode == 429 ||
            e.code == 'ACCOUNT_LOCKED' ||
            e.code == 'RATE_LIMITED') {
          _error = s.rateLimitedError(e.retryAfterSeconds ?? 60);
        } else {
          _error = e.statusCode > 0 ? '[${e.statusCode}] ${e.message}' : e.message;
        }
        _errorDetail = 'HTTP ${e.statusCode} · $targetUrl$endpoint · ${e.message}';
      });
    } catch (e) {
      setState(() {
        _error = e.toString();
        _errorDetail = '$targetUrl$endpoint';
      });
    } finally {
      if (mounted) setState(() => _submitting = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final auth = ref.watch(authProvider);
    final s = auth.strings;

    return Scaffold(
      body: SafeArea(
        child: Center(
          child: SingleChildScrollView(
            padding: const EdgeInsets.all(20),
            child: ConstrainedBox(
              constraints: const BoxConstraints(maxWidth: 420),
              child: Card(
                child: Padding(
                  padding: const EdgeInsets.all(24),
                  child: Column(
                    mainAxisSize: MainAxisSize.min,
                    crossAxisAlignment: CrossAxisAlignment.stretch,
                    children: [
                      Row(
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: [
                          Expanded(
                            child: Row(
                              children: [
                                Container(
                                  width: 38,
                                  height: 38,
                                  decoration: BoxDecoration(
                                    color: AppColors.brand,
                                    borderRadius: BorderRadius.circular(10),
                                  ),
                                  child: const Icon(Icons.point_of_sale, color: Colors.white, size: 22),
                                ),
                                const SizedBox(width: 10),
                                Flexible(
                                  child: Text(
                                    s.appTitle,
                                    maxLines: 1,
                                    overflow: TextOverflow.ellipsis,
                                    style: const TextStyle(
                                      fontSize: 19,
                                      fontWeight: FontWeight.w700,
                                      color: AppColors.ink,
                                    ),
                                  ),
                                ),
                              ],
                            ),
                          ),
                          const SizedBox(width: 8),
                          DropdownButton<AppLocale>(
                            value: auth.locale,
                            underline: const SizedBox.shrink(),
                            items: const [
                              DropdownMenuItem(value: AppLocale.ru, child: Text('RU')),
                              DropdownMenuItem(value: AppLocale.ro, child: Text('RO')),
                              DropdownMenuItem(value: AppLocale.en, child: Text('EN')),
                            ],
                            onChanged: (val) {
                              if (val != null) {
                                ref.read(authProvider.notifier).setLocale(val);
                              }
                            },
                          ),
                        ],
                      ),
                      const SizedBox(height: 20),
                      SegmentedButton<String>(
                        segments: [
                          ButtonSegment(value: 'user', label: Text(s.employeeTab), icon: const Icon(Icons.person_outline, size: 18)),
                          ButtonSegment(value: 'company', label: Text(s.companyTab), icon: const Icon(Icons.business_outlined, size: 18)),
                        ],
                        selected: {_type},
                        onSelectionChanged: (next) => setState(() {
                          _type = next.first;
                          _error = null;
                          _errorDetail = null;
                        }),
                      ),
                      const SizedBox(height: 16),
                      TextField(
                        controller: _emailCtrl,
                        keyboardType: TextInputType.emailAddress,
                        textCapitalization: TextCapitalization.none,
                        autocorrect: false,
                        enableSuggestions: false,
                        textInputAction: TextInputAction.next,
                        decoration: InputDecoration(labelText: s.email),
                      ),
                      const SizedBox(height: 12),
                      TextField(
                        controller: _passwordCtrl,
                        obscureText: _obscurePassword,
                        autocorrect: false,
                        enableSuggestions: false,
                        onSubmitted: (_) => _submit(),
                        decoration: InputDecoration(
                          labelText: s.password,
                          suffixIcon: IconButton(
                            tooltip: _obscurePassword ? s.showPassword : s.hidePassword,
                            icon: Icon(
                              _obscurePassword
                                  ? Icons.visibility_outlined
                                  : Icons.visibility_off_outlined,
                              size: 20,
                            ),
                            onPressed: () =>
                                setState(() => _obscurePassword = !_obscurePassword),
                          ),
                        ),
                      ),
                      const SizedBox(height: 8),
                      Align(
                        alignment: Alignment.centerLeft,
                        child: TextButton.icon(
                          onPressed: () => setState(() => _showServer = !_showServer),
                          icon: const Icon(Icons.dns_outlined, size: 16),
                          label: Text(s.serverSettings, style: const TextStyle(fontSize: 12)),
                        ),
                      ),
                      if (_showServer) ...[
                        TextField(
                          controller: _serverCtrl,
                          keyboardType: TextInputType.url,
                          textCapitalization: TextCapitalization.none,
                          autocorrect: false,
                          enableSuggestions: false,
                          decoration: InputDecoration(
                            labelText: s.serverSettings,
                            hintText: 'https://api.muntyandev.ru',
                          ),
                        ),
                        const SizedBox(height: 8),
                      ],
                      if (_error != null) ...[
                        Container(
                          padding: const EdgeInsets.all(10),
                          decoration: BoxDecoration(
                            color: const Color(0xFFFEF2F2),
                            borderRadius: BorderRadius.circular(8),
                            border: Border.all(color: const Color(0xFFFECACA)),
                          ),
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(
                                _error!,
                                style: const TextStyle(color: AppColors.destructive, fontSize: 13),
                              ),
                              if (_errorDetail != null) ...[
                                const SizedBox(height: 4),
                                SelectableText(
                                  _errorDetail!,
                                  style: const TextStyle(
                                    color: AppColors.inkMuted,
                                    fontSize: 11,
                                  ),
                                ),
                              ],
                            ],
                          ),
                        ),
                        const SizedBox(height: 12),
                      ],
                      ElevatedButton(
                        onPressed: _submitting ? null : _submit,
                        child: Text(_submitting ? s.loggingIn : s.login),
                      ),
                    ],
                  ),
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }
}
