import 'package:flutter/material.dart';

import 'app/app.dart';
import 'app/app_state.dart';
import 'services/favorites_service.dart';
import 'services/villa_service.dart';

void main() {
  WidgetsFlutterBinding.ensureInitialized();
  runApp(
    VilloraApp(state: AppState(VillaService(), FavoritesService())..load()),
  );
}
