import '../shared/models/villa.dart';

String formatPrice(int value) {
  final digits = value.toString().replaceAllMapped(
    RegExp(r'\B(?=(\d{3})+$)'),
    (_) => '.',
  );
  return 'Rp $digits';
}

/// Malam Jumat dan Sabtu memakai harga akhir pekan.
({int nights, int total}) estimateStay(
  Villa villa,
  DateTime checkIn,
  DateTime checkOut,
) {
  var day = DateTime.utc(checkIn.year, checkIn.month, checkIn.day);
  final end = DateTime.utc(checkOut.year, checkOut.month, checkOut.day);
  var nights = 0;
  var total = 0;
  while (day.isBefore(end)) {
    final weekend =
        day.weekday == DateTime.friday || day.weekday == DateTime.saturday;
    total += weekend ? villa.priceWeekend : villa.priceWeekday;
    nights++;
    day = day.add(const Duration(days: 1));
  }
  return (nights: nights, total: total);
}
