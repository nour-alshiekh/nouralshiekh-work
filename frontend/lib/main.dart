import 'package:flutter/material.dart';
import 'package:http/http.dart' as http;
import 'dart:convert';
import 'components/login_page.dart';
import 'components/dashboard.dart';
import '../api.dart';

void main() {
  runApp(const MoneyTransferApp());
}

class MoneyTransferApp extends StatelessWidget {
  const MoneyTransferApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'تحويل الأموال',
      theme: ThemeData(
        primarySwatch: Colors.blue,
        fontFamily: 'Arial',
      ),
      home: const MyHomePage(),
      debugShowCheckedModeBanner: false,
    );
  }
}

class MyHomePage extends StatefulWidget {
  const MyHomePage({super.key});

  @override
  State<MyHomePage> createState() => _MyHomePageState();
}

class _MyHomePageState extends State<MyHomePage> {
  Map<String, dynamic>? user;
  bool loading = true;

  @override
  void initState() {
    super.initState();
    checkAuthStatus();
  }

  Future<void> checkAuthStatus() async {
    try {
      final client = ApiConfig.client;
      final response = await client.get(
        Uri.parse('${ApiConfig.baseUrl}/api/auth/check'),
      );

      if (response.statusCode == 200) {
        final data = json.decode(response.body);
        if (data['success'] && data['user'] != null) {
          setState(() {
            user = data['user'];
          });
        }
      }
    } catch (error) {
      // Error checking auth status
    } finally {
      setState(() {
        loading = false;
      });
    }
  }

  void handleLogin(Map<String, dynamic> userData) {
    setState(() {
      user = userData;
    });
  }

  Future<void> handleLogout() async {
    try {
      final client = ApiConfig.client;
      await client.post(
        Uri.parse('${ApiConfig.baseUrl}/api/auth/logout'),
      );
    } catch (error) {
      // Logout error
    }

    setState(() {
      user = null;
    });
  }

  @override
  Widget build(BuildContext context) {
    if (loading) {
      return Scaffold(
        body: Container(
          decoration: const BoxDecoration(
            gradient: LinearGradient(
              begin: Alignment.topLeft,
              end: Alignment.bottomRight,
              colors: [
                Color(0xFFEBF8FF),
                Colors.white,
                Color(0xFFF0FDF4),
              ],
            ),
          ),
          child: const Center(
            child: CircularProgressIndicator(
              valueColor: AlwaysStoppedAnimation<Color>(Colors.blue),
            ),
          ),
        ),
      );
    }

    if (user == null) {
      return LoginPage(onLogin: handleLogin);
    }

    return Dashboard(user: user!, onLogout: handleLogout);
  }
}
