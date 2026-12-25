import '../../core/config.dart';

class VillaPhoto {
  VillaPhoto.fromJson(Map<String, dynamic> json)
    : src = json['src'] as String,
      alt = json['alt'] as String;

  final String src;
  final String alt;

  bool get isSample => src.startsWith('https://images.unsplash.com');

  /// Foto hasil impor berada di server web, foto contoh di Unsplash.
  String sized(int width) => src.startsWith('/')
      ? '$apiUrl$src'
      : '$src?w=$width&q=70&auto=format&fit=crop';
}

class Villa {
  Villa.fromJson(Map<String, dynamic> json)
    : slug = json['slug'] as String,
      name = json['name'] as String,
      area = json['area'] as String,
      province = json['province'] as String,
      destination = json['destination'] as String,
      type = json['type'] as String,
      priceWeekday = json['priceWeekday'] as int,
      priceWeekend = json['priceWeekend'] as int,
      guests = json['guests'] as int,
      bedrooms = json['bedrooms'] as int,
      bathrooms = json['bathrooms'] as int,
      buildingArea = json['buildingArea'] as int,
      landArea = json['landArea'] as int,
      description = json['description'] as String,
      facilities = (json['facilities'] as List).cast<String>(),
      nearby = (json['nearby'] as List).cast<String>(),
      photos = [
        for (final photo in json['photos'] as List)
          VillaPhoto.fromJson(photo as Map<String, dynamic>),
      ];

  final String slug, name, area, province, destination, type, description;
  final int priceWeekday, priceWeekend, guests, bedrooms, bathrooms;
  final int buildingArea, landArea;
  final List<String> facilities, nearby;
  final List<VillaPhoto> photos;
}
