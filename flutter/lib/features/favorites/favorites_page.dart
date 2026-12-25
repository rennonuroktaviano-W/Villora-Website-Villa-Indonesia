import 'package:flutter/material.dart';

import '../../app/app_state.dart';
import '../../shared/widgets/villa_card.dart';

class FavoritesPage extends StatelessWidget {
  const FavoritesPage({super.key});

  @override
  Widget build(BuildContext context) {
    final state = AppScope.of(context);
    final saved = [
      for (final v in state.villas)
        if (state.favorites.contains(v.slug)) v,
    ];
    if (saved.isEmpty) {
      return const Center(
        child: Padding(
          padding: EdgeInsets.all(32),
          child: Text(
            'Belum ada villa tersimpan. Tekan ikon hati pada villa yang kamu suka.',
            textAlign: TextAlign.center,
          ),
        ),
      );
    }
    return ListView(
      padding: const EdgeInsets.only(top: 12),
      children: [for (final villa in saved) VillaCard(villa)],
    );
  }
}
