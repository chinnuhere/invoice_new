import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../providers/auth_provider.dart';
import '../../services/api_service.dart';

class SettingsScreen extends StatefulWidget {
  const SettingsScreen({super.key});

  @override
  State<SettingsScreen> createState() => _SettingsScreenState();
}

class _SettingsScreenState extends State<SettingsScreen> {
  Map<String, dynamic>? _company;
  bool _loading = true;

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    setState(() => _loading = true);
    try {
      final data = await ApiService.getCompany();
      setState(() { _company = data; _loading = false; });
    } catch (_) {
      setState(() => _loading = false);
    }
  }

  void _showBusinessForm() {
    final nameCtrl = TextEditingController(text: _company?['name'] ?? '');
    final emailCtrl = TextEditingController(text: _company?['email'] ?? '');
    final phoneCtrl = TextEditingController(text: _company?['phone'] ?? '');
    final addrCtrl = TextEditingController(text: _company?['address'] ?? '');
    final taxCtrl = TextEditingController(text: _company?['tax_number'] ?? '');
    final formKey = GlobalKey<FormState>();
    bool saving = false;

    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.white,
      shape: const RoundedRectangleBorder(borderRadius: BorderRadius.vertical(top: Radius.circular(24))),
      builder: (ctx) => StatefulBuilder(builder: (ctx, setModal) => Padding(
        padding: EdgeInsets.only(left: 20, right: 20, top: 20, bottom: MediaQuery.of(ctx).viewInsets.bottom + 20),
        child: Form(key: formKey, child: SingleChildScrollView(child: Column(mainAxisSize: MainAxisSize.min, crossAxisAlignment: CrossAxisAlignment.start, children: [
          Row(mainAxisAlignment: MainAxisAlignment.spaceBetween, children: [
            const Text('Business Profile', style: TextStyle(fontSize: 18, fontWeight: FontWeight.w700, color: Color(0xFF1E1B4B))),
            IconButton(icon: const Icon(Icons.close), onPressed: () => Navigator.pop(ctx)),
          ]),
          const SizedBox(height: 16),
          TextFormField(controller: nameCtrl, decoration: const InputDecoration(labelText: 'Business Name *'),
              validator: (v) => v!.isEmpty ? 'Required' : null),
          const SizedBox(height: 12),
          TextFormField(controller: emailCtrl, decoration: const InputDecoration(labelText: 'Email'), keyboardType: TextInputType.emailAddress),
          const SizedBox(height: 12),
          TextFormField(controller: phoneCtrl, decoration: const InputDecoration(labelText: 'Phone'), keyboardType: TextInputType.phone),
          const SizedBox(height: 12),
          TextFormField(controller: addrCtrl, decoration: const InputDecoration(labelText: 'Address'), maxLines: 2),
          const SizedBox(height: 12),
          TextFormField(controller: taxCtrl, decoration: const InputDecoration(labelText: 'Tax/GST Number')),
          const SizedBox(height: 20),
          SizedBox(
            width: double.infinity,
            child: ElevatedButton(
              onPressed: saving ? null : () async {
                if (!formKey.currentState!.validate()) return;
                setModal(() => saving = true);
                try {
                  await ApiService.saveCompany({
                    'name': nameCtrl.text.trim(), 'email': emailCtrl.text.trim(),
                    'phone': phoneCtrl.text.trim(), 'address': addrCtrl.text.trim(),
                    'tax_number': taxCtrl.text.trim(),
                  });
                  if (ctx.mounted) Navigator.pop(ctx);
                  _load();
                  if (mounted) ScaffoldMessenger.of(context).showSnackBar(
                      const SnackBar(content: Text('Business profile saved!'), backgroundColor: Color(0xFF10B981)));
                } catch (e) {
                  if (ctx.mounted) ScaffoldMessenger.of(context).showSnackBar(
                      SnackBar(content: Text(e.toString()), backgroundColor: Colors.red));
                }
                setModal(() => saving = false);
              },
              child: saving
                  ? const SizedBox(height: 20, width: 20, child: CircularProgressIndicator(color: Colors.white, strokeWidth: 2))
                  : const Text('Save Profile'),
            ),
          ),
        ]))),
      )),
    );
  }

  @override
  Widget build(BuildContext context) {
    final auth = context.watch<AuthProvider>();

    return Scaffold(
      backgroundColor: const Color(0xFFF3F4F6),
      appBar: AppBar(title: const Text('Settings'), backgroundColor: Colors.white),
      body: _loading
          ? const Center(child: CircularProgressIndicator(color: Color(0xFF6366F1)))
          : ListView(
              padding: const EdgeInsets.all(16),
              children: [
                // Business profile card
                _sectionHeader('Business Profile'),
                const SizedBox(height: 8),
                GestureDetector(
                  onTap: _showBusinessForm,
                  child: Container(
                    padding: const EdgeInsets.all(16),
                    decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(16), border: Border.all(color: const Color(0xFFE5E7EB))),
                    child: Row(children: [
                      Container(
                        width: 48, height: 48,
                        decoration: BoxDecoration(gradient: const LinearGradient(colors: [Color(0xFF6366F1), Color(0xFF8B5CF6)]), borderRadius: BorderRadius.circular(12)),
                        child: const Icon(Icons.business_rounded, color: Colors.white, size: 24),
                      ),
                      const SizedBox(width: 16),
                      Expanded(child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                        Text(_company?['name'] ?? 'Set up your business',
                            style: const TextStyle(fontWeight: FontWeight.w600, fontSize: 15, color: Color(0xFF1E1B4B))),
                        Text(_company != null ? 'Tap to edit' : 'Add business name, address, logo',
                            style: TextStyle(color: Colors.grey[600], fontSize: 13)),
                      ])),
                      const Icon(Icons.chevron_right, color: Colors.grey),
                    ]),
                  ),
                ),
                const SizedBox(height: 20),

                // App info
                _sectionHeader('App'),
                const SizedBox(height: 8),
                _infoTile(Icons.receipt_long_rounded, 'InvoiceApp', 'Version 1.0.0'),
                const SizedBox(height: 10),
                _infoTile(Icons.cloud_done_rounded, 'Backend', 'invoice-web-backend.onrender.com'),
                const SizedBox(height: 20),

                // Logout
                _sectionHeader('Account'),
                const SizedBox(height: 8),
                GestureDetector(
                  onTap: () async {
                    final ok = await showDialog<bool>(context: context, builder: (_) => AlertDialog(
                      title: const Text('Logout'),
                      content: const Text('Are you sure you want to logout?'),
                      actions: [
                        TextButton(onPressed: () => Navigator.pop(context, false), child: const Text('Cancel')),
                        TextButton(onPressed: () => Navigator.pop(context, true), child: const Text('Logout', style: TextStyle(color: Colors.red))),
                      ],
                    ));
                    if (ok == true) {
                      await auth.logout();
                      if (mounted) Navigator.pushReplacementNamed(context, '/login');
                    }
                  },
                  child: Container(
                    padding: const EdgeInsets.all(16),
                    decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(16), border: Border.all(color: const Color(0xFFE5E7EB))),
                    child: const Row(children: [
                      Icon(Icons.logout_rounded, color: Colors.red, size: 22),
                      SizedBox(width: 12),
                      Text('Logout', style: TextStyle(color: Colors.red, fontWeight: FontWeight.w600, fontSize: 15)),
                    ]),
                  ),
                ),
              ],
            ),
    );
  }

  Widget _sectionHeader(String text) => Text(text.toUpperCase(),
      style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w600, color: Colors.grey, letterSpacing: 0.8));

  Widget _infoTile(IconData icon, String title, String subtitle) => Container(
    padding: const EdgeInsets.all(16),
    decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(16), border: Border.all(color: const Color(0xFFE5E7EB))),
    child: Row(children: [
      Container(
        width: 40, height: 40,
        decoration: BoxDecoration(color: const Color(0xFF6366F1).withOpacity(0.1), borderRadius: BorderRadius.circular(10)),
        child: Icon(icon, color: const Color(0xFF6366F1), size: 20),
      ),
      const SizedBox(width: 12),
      Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        Text(title, style: const TextStyle(fontWeight: FontWeight.w600, fontSize: 14, color: Color(0xFF1E1B4B))),
        Text(subtitle, style: const TextStyle(color: Colors.grey, fontSize: 12)),
      ]),
    ]),
  );
}
