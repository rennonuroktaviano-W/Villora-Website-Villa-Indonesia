import 'package:flutter/material.dart';

const lagoon = Color(0xFF0B4A46);
const lagoonSoft = Color(0xFFE3F0ED);
const hibiscus = Color(0xFFD42A55);

ThemeData buildTheme() => ThemeData(
  colorScheme: ColorScheme.fromSeed(
    seedColor: lagoon,
    primary: lagoon,
    secondary: hibiscus,
    surface: Colors.white,
  ),
  appBarTheme: const AppBarTheme(
    backgroundColor: Colors.white,
    foregroundColor: lagoon,
    surfaceTintColor: Colors.transparent,
  ),
  inputDecorationTheme: const InputDecorationTheme(
    border: OutlineInputBorder(),
  ),
);
