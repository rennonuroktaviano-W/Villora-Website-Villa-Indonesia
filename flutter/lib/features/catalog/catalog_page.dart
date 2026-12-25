import 'package:flutter/material.dart';

import '../../app/app_state.dart';
import '../../core/theme.dart';
import '../../shared/widgets/villa_card.dart';

class CatalogPage extends StatelessWidget {
  const CatalogPage({super.key});

  @override
  Widget build(BuildContext context) {
    final state = AppScope.of(context);
    final villas = state.results;
    return CustomScrollView(
      slivers: [
        SliverToBoxAdapter(
          child: Padding(
            padding: const EdgeInsets.fromLTRB(16, 20, 16, 12),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  'Villora',
                  style: Theme.of(context).textTheme.headlineMedium
                      ?.copyWith(color: lagoon, fontWeight: FontWeight.w700),
                ),
                const SizedBox(height: 12),
                TextField(
                  onChanged: state.search,
                  decoration: const InputDecoration(
                    labelText: 'Cari nama atau daerah',
                    prefixIcon: Icon(Icons.search),
                  ),
                ),
              ],
            ),
          ),
        ),
        SliverToBoxAdapter(
          child: SingleChildScrollView(
            scrollDirection: Axis.horizontal,
            padding: const EdgeInsets.symmetric(horizontal: 16),
            child: Row(
              spacing: 8,
              children: [
                for (final type in [null, ...state.types])
                  ChoiceChip(
                    label: Text(type ?? 'Semua'),
                    selected: state.type == type,
                    onSelected: (_) => state.selectType(type),
                  ),
              ],
            ),
          ),
        ),
        SliverToBoxAdapter(
          child: Padding(
            padding: const EdgeInsets.fromLTRB(16, 12, 16, 4),
            child: Text(
              villas.isEmpty
                  ? 'Belum ada villa yang cocok. Coba kata lain.'
                  : '${villas.length} villa ditemukan.'
                        '${villas.first.photos.first.isSample ? ' Data masih contoh.' : ''}',
            ),
          ),
        ),
        SliverList.builder(
          itemCount: villas.length,
          itemBuilder: (_, i) => VillaCard(villas[i]),
        ),
      ],
    );
  }
}
