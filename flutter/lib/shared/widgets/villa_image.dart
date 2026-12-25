import 'package:flutter/material.dart';

import '../../core/theme.dart';
import '../models/villa.dart';

class VillaImage extends StatelessWidget {
  const VillaImage(this.photo, {super.key});

  final VillaPhoto photo;

  @override
  Widget build(BuildContext context) => ColoredBox(
    color: lagoonSoft,
    child: Image.network(
      photo.sized(1000),
      fit: BoxFit.cover,
      width: double.infinity,
      height: double.infinity,
      semanticLabel: photo.alt,
      errorBuilder: (_, _, _) => const Center(
        child: Icon(Icons.villa_outlined, size: 48, color: lagoon),
      ),
    ),
  );
}
