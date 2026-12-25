import 'package:flutter/material.dart';

import '../core/theme.dart';
import '../features/detail/detail_page.dart';
import '../shared/models/villa.dart';
import 'app_state.dart';
import 'home_shell.dart';

class VilloraApp extends StatelessWidget {
  const VilloraApp({super.key, required this.state});

  final AppState state;

  @override
  Widget build(BuildContext context) => AppScope(
    state: state,
    child: MaterialApp(
      title: 'Villora',
      debugShowCheckedModeBanner: false,
      theme: buildTheme(),
      home: const HomeShell(),
    ),
  );
}

void openVilla(BuildContext context, Villa villa) => Navigator.of(context)
    .push(MaterialPageRoute<void>(builder: (_) => DetailPage(villa: villa)));
