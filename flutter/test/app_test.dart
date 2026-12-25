import 'dart:ui';

import 'package:flutter_test/flutter_test.dart';
import 'package:villora/app/app.dart';
import 'package:villora/app/app_state.dart';
import 'package:villora/core/price.dart';
import 'package:villora/services/favorites_service.dart';
import 'package:villora/services/villa_service.dart';
import 'package:shared_preferences_platform_interface/in_memory_shared_preferences_async.dart';
import 'package:shared_preferences_platform_interface/shared_preferences_async_platform_interface.dart';

void main() {
  TestWidgetsFlutterBinding.ensureInitialized();
  late AppState state;

  setUp(() async {
    SharedPreferencesAsyncPlatform.instance =
        InMemorySharedPreferencesAsync.empty();
    state = AppState(VillaService(), FavoritesService());
    await state.load();
  });

  test('data bawaan terbaca dan bisa dicari', () {
    expect(state.villas, hasLength(16));
    state.search('samosir');
    expect(state.results.single.slug, 'tepi-samosir');
    state.search('');
    state.selectType('Tradisional');
    expect(state.results.single.slug, 'joglo-menoreh');
  });

  test('harga akhir pekan dihitung untuk malam Jumat dan Sabtu', () {
    final villa = state.villas.first;
    final stay = estimateStay(
      villa,
      DateTime(2026, 12, 24),
      DateTime(2026, 12, 27),
    );
    expect(stay.nights, 3);
    expect(stay.total, villa.priceWeekday + 2 * villa.priceWeekend);
    expect(formatPrice(2450000), 'Rp 2.450.000');
  });

  test('favorit tersimpan', () async {
    await state.toggleFavorite('rimba-tegal');
    expect(await FavoritesService().read(), {'rimba-tegal'});
  });

  testWidgets('kartu villa membuka halaman detail', (tester) async {
    tester.view.physicalSize = const Size(400, 800);
    tester.view.devicePixelRatio = 1;
    addTearDown(tester.view.reset);
    await tester.pumpWidget(VilloraApp(state: state));
    await tester.tap(find.text('Villa Rimba Tegal'));
    await tester.pumpAndSettle();
    expect(find.text('Harga per malam'), findsOneWidget);
    expect(tester.takeException(), isNull);
  });
}
