import 'package:flutter/material.dart';

import '../../core/price.dart';
import '../../core/theme.dart';
import '../../shared/models/villa.dart';
import '../../shared/widgets/favorite_button.dart';
import '../../shared/widgets/villa_image.dart';

class DetailPage extends StatefulWidget {
  const DetailPage({super.key, required this.villa});

  final Villa villa;

  @override
  State<DetailPage> createState() => _DetailPageState();
}

class _DetailPageState extends State<DetailPage> {
  DateTimeRange? _dates;

  Future<void> _pickDates() async {
    final today = DateUtils.dateOnly(DateTime.now());
    final picked = await showDateRangePicker(
      context: context,
      firstDate: today,
      lastDate: DateTime(today.year + 1, today.month, today.day),
      initialDateRange: _dates,
    );
    if (picked != null && mounted) setState(() => _dates = picked);
  }

  @override
  Widget build(BuildContext context) {
    final villa = widget.villa;
    final text = Theme.of(context).textTheme;
    final dates = _dates;
    final stay = dates == null
        ? null
        : estimateStay(villa, dates.start, dates.end);
    return Scaffold(
      appBar: AppBar(
        title: Text(villa.name),
        actions: [FavoriteButton(villa), const SizedBox(width: 8)],
      ),
      body: ListView(
        padding: const EdgeInsets.only(bottom: 32),
        children: [
          SizedBox(
            height: 280,
            child: PageView(
              children: [for (final p in villa.photos) VillaImage(p)],
            ),
          ),
          Padding(
            padding: const EdgeInsets.all(16),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              spacing: 12,
              children: [
                Text('${villa.area}, ${villa.province}'),
                Text(villa.description, style: text.bodyLarge),
                Text(
                  'Maks. ${villa.guests} tamu, ${villa.bedrooms} kamar tidur, '
                  '${villa.bathrooms} kamar mandi\n'
                  'Bangunan ${villa.buildingArea} m², tanah ${villa.landArea} m²',
                ),
                Container(
                  width: double.infinity,
                  padding: const EdgeInsets.all(16),
                  decoration: BoxDecoration(
                    color: lagoonSoft,
                    borderRadius: BorderRadius.circular(10),
                  ),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    spacing: 8,
                    children: [
                      Text('Harga per malam', style: text.titleLarge),
                      Text(
                        'Minggu sampai Kamis: ${formatPrice(villa.priceWeekday)}',
                      ),
                      Text(
                        'Jumat dan Sabtu: ${formatPrice(villa.priceWeekend)}',
                      ),
                      if (stay != null)
                        Text(
                          stay.nights == 0
                              ? 'Pilih minimal satu malam.'
                              : 'Estimasi ${stay.nights} malam: ${formatPrice(stay.total)}',
                          style: text.titleMedium,
                        ),
                      FilledButton(
                        onPressed: _pickDates,
                        child: const Text('Pilih tanggal'),
                      ),
                    ],
                  ),
                ),
                Text('Fasilitas', style: text.titleLarge),
                Wrap(
                  spacing: 8,
                  runSpacing: 8,
                  children: [
                    for (final f in villa.facilities) Chip(label: Text(f)),
                  ],
                ),
                Text('Di sekitar villa', style: text.titleLarge),
                for (final n in villa.nearby) Text(n),
              ],
            ),
          ),
        ],
      ),
    );
  }
}
