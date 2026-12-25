import 'package:flutter/material.dart';

import '../../app/app_state.dart';
import '../../core/theme.dart';
import '../models/villa.dart';

class FavoriteButton extends StatelessWidget {
  const FavoriteButton(this.villa, {super.key});

  final Villa villa;

  @override
  Widget build(BuildContext context) {
    final state = AppScope.of(context);
    final saved = state.favorites.contains(villa.slug);
    return IconButton.filled(
      style: IconButton.styleFrom(
        backgroundColor: Colors.white,
        foregroundColor: saved ? hibiscus : lagoon,
      ),
      tooltip: saved ? 'Hapus dari favorit' : 'Simpan ke favorit',
      onPressed: () => state.toggleFavorite(villa.slug),
      icon: Icon(saved ? Icons.favorite : Icons.favorite_border),
    );
  }
}
