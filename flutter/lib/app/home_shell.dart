import 'package:flutter/material.dart';

import '../features/catalog/catalog_page.dart';
import '../features/favorites/favorites_page.dart';
import 'app_state.dart';

class HomeShell extends StatefulWidget {
  const HomeShell({super.key});

  @override
  State<HomeShell> createState() => _HomeShellState();
}

class _HomeShellState extends State<HomeShell> {
  int _index = 0;

  @override
  Widget build(BuildContext context) {
    final state = AppScope.of(context);
    return Scaffold(
      body: SafeArea(
        child: state.loading
            ? const Center(child: CircularProgressIndicator())
            : state.failed
            ? Center(
                child: FilledButton(
                  onPressed: state.load,
                  child: const Text('Data gagal dimuat. Coba lagi'),
                ),
              )
            : IndexedStack(
                index: _index,
                children: const [CatalogPage(), FavoritesPage()],
              ),
      ),
      bottomNavigationBar: NavigationBar(
        selectedIndex: _index,
        onDestinationSelected: (i) => setState(() => _index = i),
        destinations: const [
          NavigationDestination(icon: Icon(Icons.search), label: 'Cari'),
          NavigationDestination(
            icon: Icon(Icons.favorite_border),
            selectedIcon: Icon(Icons.favorite),
            label: 'Favorit',
          ),
        ],
      ),
    );
  }
}
