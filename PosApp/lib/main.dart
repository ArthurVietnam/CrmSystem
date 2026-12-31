import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'core/theme.dart';
import 'core/updates/update_gate.dart';
import 'features/auth/auth_provider.dart';
import 'features/auth/login_screen.dart';
import 'features/pos/pos_screen.dart';

void main() {
  WidgetsFlutterBinding.ensureInitialized();
  runApp(const ProviderScope(child: DniestrPosApp()));
}

class DniestrPosApp extends ConsumerWidget {
  const DniestrPosApp({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final auth = ref.watch(authProvider);

    return MaterialApp(
      title: auth.strings.appTitle,
      debugShowCheckedModeBanner: false,
      theme: buildPosTheme(),
      home: PosUpdateGate(
        child: !auth.initialized
            ? const Scaffold(body: Center(child: CircularProgressIndicator()))
            : auth.isAuthenticated
                ? const PosScreen()
                : const LoginScreen(),
      ),
    );
  }
}
