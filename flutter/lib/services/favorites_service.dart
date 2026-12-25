import 'package:shared_preferences/shared_preferences.dart';

class FavoritesService {
  static const _key = 'favorit';
  final _prefs = SharedPreferencesAsync();

  Future<Set<String>> read() async =>
      (await _prefs.getStringList(_key) ?? []).toSet();

  Future<void> save(Set<String> slugs) =>
      _prefs.setStringList(_key, slugs.toList());
}
