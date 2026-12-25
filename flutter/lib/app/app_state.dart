import 'package:flutter/widgets.dart';

import '../services/favorites_service.dart';
import '../services/villa_service.dart';
import '../shared/models/villa.dart';

class AppState extends ChangeNotifier {
  AppState(this._villaService, this._favoritesService);

  final VillaService _villaService;
  final FavoritesService _favoritesService;

  List<Villa> villas = [];
  Set<String> favorites = {};
  bool loading = true;
  bool failed = false;
  String query = '';
  String? type;

  List<String> get types => {for (final v in villas) v.type}.toList();

  List<Villa> get results {
    final words = query.toLowerCase().split(RegExp(r'\s+'));
    return villas.where((v) {
      final text = '${v.name} ${v.area} ${v.province} ${v.destination}'
          .toLowerCase();
      return (type == null || v.type == type) && words.every(text.contains);
    }).toList();
  }

  Future<void> load() async {
    loading = true;
    failed = false;
    notifyListeners();
    try {
      villas = await _villaService.fetchVillas();
    } catch (error) {
      debugPrint('Gagal memuat villa: $error');
      failed = true;
    }
    try {
      favorites = await _favoritesService.read();
    } catch (error) {
      debugPrint('Gagal membaca favorit: $error');
    }
    loading = false;
    notifyListeners();
  }

  void search(String value) {
    query = value.trim();
    notifyListeners();
  }

  void selectType(String? value) {
    type = value;
    notifyListeners();
  }

  Future<void> toggleFavorite(String slug) async {
    if (!favorites.remove(slug)) favorites.add(slug);
    notifyListeners();
    try {
      await _favoritesService.save(favorites);
    } catch (error) {
      debugPrint('Gagal menyimpan favorit: $error');
    }
  }
}

class AppScope extends InheritedNotifier<AppState> {
  const AppScope({super.key, required AppState state, required super.child})
    : super(notifier: state);

  static AppState of(BuildContext context) =>
      context.dependOnInheritedWidgetOfExactType<AppScope>()!.notifier!;
}
