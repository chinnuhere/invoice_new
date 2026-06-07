import 'dart:convert';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import 'package:http/http.dart' as http;

const String baseUrl = 'https://invoice-web-backend.onrender.com/api/mobile';
const _storage = FlutterSecureStorage();

class ApiService {
  static Future<Map<String, String>> _headers({bool auth = true}) async {
    final headers = <String, String>{'Content-Type': 'application/json'};
    if (auth) {
      final token = await _storage.read(key: 'token');
      if (token != null) headers['Authorization'] = 'Bearer $token';
    }
    return headers;
  }

  static Future<dynamic> _handleResponse(http.Response res) {
    final data = jsonDecode(res.body);
    if (res.statusCode >= 200 && res.statusCode < 300) return Future.value(data);
    throw Exception(data['error'] ?? data['message'] ?? 'Request failed (${res.statusCode})');
  }

  // AUTH
  static Future<Map<String, dynamic>> login(String email, String password) async {
    final res = await http.post(
      Uri.parse('$baseUrl/login'),
      headers: await _headers(auth: false),
      body: jsonEncode({'email': email, 'password': password}),
    ).timeout(const Duration(seconds: 30));
    final data = await _handleResponse(res);
    await _storage.write(key: 'token', value: data['token']);
    return data;
  }

  static Future<Map<String, dynamic>> register(String name, String email, String password) async {
    final res = await http.post(
      Uri.parse('$baseUrl/signup'),
      headers: await _headers(auth: false),
      body: jsonEncode({'name': name, 'email': email, 'password': password}),
    ).timeout(const Duration(seconds: 30));
    final data = await _handleResponse(res);
    await _storage.write(key: 'token', value: data['token']);
    return data;
  }

  static Future<void> logout() async {
    await _storage.delete(key: 'token');
  }

  static Future<bool> isLoggedIn() async {
    final token = await _storage.read(key: 'token');
    return token != null;
  }

  // DASHBOARD
  static Future<Map<String, dynamic>> getDashboard() async {
    final res = await http.get(
      Uri.parse('$baseUrl/dashboard/summary'),
      headers: await _headers(),
    ).timeout(const Duration(seconds: 30));
    return await _handleResponse(res);
  }

  // INVOICES
  static Future<List<dynamic>> getInvoices() async {
    final res = await http.get(
      Uri.parse('$baseUrl/invoices'),
      headers: await _headers(),
    ).timeout(const Duration(seconds: 30));
    return await _handleResponse(res);
  }

  static Future<Map<String, dynamic>> getInvoice(String id) async {
    final res = await http.get(
      Uri.parse('$baseUrl/invoices/$id'),
      headers: await _headers(),
    ).timeout(const Duration(seconds: 30));
    return await _handleResponse(res);
  }

  static Future<Map<String, dynamic>> createInvoice(Map<String, dynamic> data) async {
    final res = await http.post(
      Uri.parse('$baseUrl/invoices'),
      headers: await _headers(),
      body: jsonEncode(data),
    ).timeout(const Duration(seconds: 30));
    return await _handleResponse(res);
  }

  static Future<Map<String, dynamic>> updateInvoice(String id, Map<String, dynamic> data) async {
    final res = await http.put(
      Uri.parse('$baseUrl/invoices/$id'),
      headers: await _headers(),
      body: jsonEncode(data),
    ).timeout(const Duration(seconds: 30));
    return await _handleResponse(res);
  }

  static Future<void> deleteInvoice(String id) async {
    final res = await http.delete(
      Uri.parse('$baseUrl/invoices/$id'),
      headers: await _headers(),
    ).timeout(const Duration(seconds: 30));
    await _handleResponse(res);
  }

  // CUSTOMERS
  static Future<List<dynamic>> getCustomers() async {
    final res = await http.get(
      Uri.parse('$baseUrl/clients'),
      headers: await _headers(),
    ).timeout(const Duration(seconds: 30));
    return await _handleResponse(res);
  }

  static Future<Map<String, dynamic>> createCustomer(Map<String, dynamic> data) async {
    final res = await http.post(
      Uri.parse('$baseUrl/clients'),
      headers: await _headers(),
      body: jsonEncode(data),
    ).timeout(const Duration(seconds: 30));
    return await _handleResponse(res);
  }

  static Future<Map<String, dynamic>> updateCustomer(String id, Map<String, dynamic> data) async {
    final res = await http.put(
      Uri.parse('$baseUrl/clients/$id'),
      headers: await _headers(),
      body: jsonEncode(data),
    ).timeout(const Duration(seconds: 30));
    return await _handleResponse(res);
  }

  static Future<void> deleteCustomer(String id) async {
    final res = await http.delete(
      Uri.parse('$baseUrl/clients/$id'),
      headers: await _headers(),
    ).timeout(const Duration(seconds: 30));
    await _handleResponse(res);
  }

  // ITEMS
  static Future<List<dynamic>> getItems() async {
    final res = await http.get(
      Uri.parse('$baseUrl/items'),
      headers: await _headers(),
    ).timeout(const Duration(seconds: 30));
    return await _handleResponse(res);
  }

  static Future<Map<String, dynamic>> createItem(Map<String, dynamic> data) async {
    final res = await http.post(
      Uri.parse('$baseUrl/items'),
      headers: await _headers(),
      body: jsonEncode(data),
    ).timeout(const Duration(seconds: 30));
    return await _handleResponse(res);
  }

  // COMPANY / BUSINESS PROFILE
  static Future<Map<String, dynamic>?> getCompany() async {
    try {
      final res = await http.get(
        Uri.parse('$baseUrl/business-profile'),
        headers: await _headers(),
      ).timeout(const Duration(seconds: 30));
      if (res.statusCode == 404) return null;
      return await _handleResponse(res);
    } catch (_) {
      return null;
    }
  }

  static Future<Map<String, dynamic>> saveCompany(Map<String, dynamic> data) async {
    final existing = await getCompany();
    final res = existing == null
        ? await http.post(Uri.parse('$baseUrl/business-profile'), headers: await _headers(), body: jsonEncode(data))
        : await http.put(Uri.parse('$baseUrl/business-profile'), headers: await _headers(), body: jsonEncode(data));
    return await _handleResponse(res);
  }
}
