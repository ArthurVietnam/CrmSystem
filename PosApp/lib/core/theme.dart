import 'package:flutter/material.dart';

class AppColors {
  static const brand = Color(0xFF0D5C63);
  static const brandHover = Color(0xFF094449);
  static const brandSoft = Color(0xFFE6F2F3);
  static const brandSoftBorder = Color(0xFFBDD9DC);
  static const surfaceCanvas = Color(0xFFFFFFFF);
  static const surfaceBand = Color(0xFFF3F6F8);
  static const ink = Color(0xFF101920);
  static const inkSecondary = Color(0xFF42525E);
  static const inkMuted = Color(0xFF5A6A76);
  static const rule = Color(0xFFD9E1E6);
  static const ruleStrong = Color(0xFFC2CED6);
  static const destructive = Color(0xFFB43624);
  static const emerald = Color(0xFF059669);
  static const emeraldSoft = Color(0xFFECFDF5);
  static const emeraldBorder = Color(0xFFA7F3D0);
  static const amber = Color(0xFFB45309);
  static const amberSoft = Color(0xFFFFFBEB);
  static const amberBorder = Color(0xFFFCD34D);
}

ThemeData buildPosTheme() {
  final scheme = ColorScheme.fromSeed(
    seedColor: AppColors.brand,
    primary: AppColors.brand,
    onPrimary: Colors.white,
    secondary: AppColors.brandSoft,
    onSecondary: AppColors.brand,
    error: AppColors.destructive,
    surface: AppColors.surfaceCanvas,
    onSurface: AppColors.ink,
  );

  return ThemeData(
    useMaterial3: true,
    colorScheme: scheme,
    scaffoldBackgroundColor: AppColors.surfaceBand,
    cardTheme: CardThemeData(
      color: AppColors.surfaceCanvas,
      elevation: 0,
      margin: EdgeInsets.zero,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(14),
        side: const BorderSide(color: AppColors.rule),
      ),
    ),
    inputDecorationTheme: InputDecorationTheme(
      filled: true,
      fillColor: Colors.white,
      isDense: true,
      contentPadding: const EdgeInsets.symmetric(horizontal: 12, vertical: 12),
      border: OutlineInputBorder(
        borderRadius: BorderRadius.circular(10),
        borderSide: const BorderSide(color: AppColors.ruleStrong),
      ),
      enabledBorder: OutlineInputBorder(
        borderRadius: BorderRadius.circular(10),
        borderSide: const BorderSide(color: AppColors.ruleStrong),
      ),
      focusedBorder: OutlineInputBorder(
        borderRadius: BorderRadius.circular(10),
        borderSide: const BorderSide(color: AppColors.brand, width: 1.5),
      ),
    ),
    elevatedButtonTheme: ElevatedButtonThemeData(
      style: ElevatedButton.styleFrom(
        backgroundColor: AppColors.brand,
        foregroundColor: Colors.white,
        elevation: 0,
        padding: const EdgeInsets.symmetric(horizontal: 18, vertical: 14),
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
        textStyle: const TextStyle(fontWeight: FontWeight.w600, fontSize: 14),
      ),
    ),
    outlinedButtonTheme: OutlinedButtonThemeData(
      style: OutlinedButton.styleFrom(
        foregroundColor: AppColors.ink,
        side: const BorderSide(color: AppColors.ruleStrong),
        padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 12),
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
      ),
    ),
    dialogTheme: DialogThemeData(
      backgroundColor: Colors.white,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
    ),
  );
}
