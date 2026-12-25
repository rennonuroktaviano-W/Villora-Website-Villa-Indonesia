import 'package:flutter/material.dart';

import '../../app/app.dart';
import '../../core/price.dart';
import '../models/villa.dart';
import 'favorite_button.dart';
import 'villa_image.dart';

class VillaCard extends StatelessWidget {
  const VillaCard(this.villa, {super.key});

  final Villa villa;

  @override
  Widget build(BuildContext context) {
    final text = Theme.of(context).textTheme;
    return InkWell(
      onTap: () => openVilla(context, villa),
      child: Padding(
        padding: const EdgeInsets.fromLTRB(16, 8, 16, 16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            ClipRRect(
              borderRadius: BorderRadius.circular(10),
              child: AspectRatio(
                aspectRatio: 4 / 3,
                child: Stack(
                  children: [
                    VillaImage(villa.photos.first),
                    Positioned(top: 8, right: 8, child: FavoriteButton(villa)),
                  ],
                ),
              ),
            ),
            const SizedBox(height: 12),
            Text(villa.name, style: text.titleLarge),
            Text(villa.area),
            Text(
              '${villa.type}, ${villa.bedrooms} kamar, maks. ${villa.guests} tamu',
            ),
            const SizedBox(height: 4),
            Text(
              '${formatPrice(villa.priceWeekday)} / malam',
              style: text.titleMedium,
            ),
          ],
        ),
      ),
    );
  }
}
