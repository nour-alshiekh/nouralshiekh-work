// Simple API helper for Flutter app
// Provides base API URL and an HTTP client configured for web cookies

import 'package:flutter/foundation.dart';
import 'package:http/http.dart' as http;
import 'package:http/browser_client.dart';

class ApiConfig {
  // Change this if your backend runs on a different host/port
  static const String defaultBase = 'http://localhost:3000';

  static String get baseUrl {
    // For development, we default to localhost:3000
    // You can enhance this to detect current host for web if needed
    return defaultBase;
  }

  static http.Client get client {
    if (kIsWeb) {
      final c = BrowserClient();
      // Ensure cookies (sessions) are included for CORS with credentials
      // Requires backend CORS to allow credentials and origin
      // ignore: invalid_use_of_visible_for_testing_member
      c.withCredentials = true;
      return c;
    }
    return http.Client();
  }
}
