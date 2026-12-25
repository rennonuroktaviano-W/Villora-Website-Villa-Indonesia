import 'dart:convert';
import 'dart:io';

import 'package:flutter/foundation.dart';
import 'package:flutter/services.dart';

import '../core/config.dart';
import '../shared/models/villa.dart';

class VillaService {
  Future<List<Villa>> fetchVillas() async {
    if (apiUrl.isNotEmpty) {
      try {
        return _parse(await _download().timeout(const Duration(seconds: 10)));
      } catch (error) {
        debugPrint('API Villora gagal, memakai data bawaan: $error');
      }
    }
    return _parse(await rootBundle.loadString('assets/data/villas.json'));
  }

  Future<String> _download() async {
    final client = HttpClient();
    try {
      final request = await client.getUrl(Uri.parse('$apiUrl/api/villas'));
      final response = await request.close();
      if (response.statusCode != HttpStatus.ok) {
        throw HttpException('Status ${response.statusCode}');
      }
      return await response.transform(utf8.decoder).join();
    } finally {
      client.close(force: true);
    }
  }

  List<Villa> _parse(String source) => [
    for (final item in jsonDecode(source) as List)
      Villa.fromJson(item as Map<String, dynamic>),
  ];
}
