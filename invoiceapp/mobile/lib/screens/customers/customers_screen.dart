import 'package:flutter/material.dart';
import '../../services/api_service.dart';

class CustomersScreen extends StatefulWidget {
  const CustomersScreen({super.key});

  @override
  State<CustomersScreen> createState() => _CustomersScreenState();
}

class _CustomersScreenState extends State<CustomersScreen> {
  List<dynamic> _customers = [];
  List<dynamic> _filtered = [];
  bool _loading = true;
  String? _error;

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    setState(() { _loading = true; _error = null; });
    try {
      final data = await ApiService.getCustomers();
      setState(() { _customers = data; _filtered = data; _loading = false; });
    } catch (e) {
      setState(() { _error = e.toString().replaceFirst('Exception: ', ''); _loading = false; });
    }
  }

  void _filter(String q) {
    setState(() => _filtered = _customers.where((c) =>
        (c['name'] ?? '').toString().toLowerCase().contains(q.toLowerCase()) ||
        (c['email'] ?? '').toString().toLowerCase().contains(q.toLowerCase())).toList());
  }

  void _showForm({Map<String, dynamic>? customer}) {
    final nameCtrl = TextEditingController(text: customer?['name'] ?? '');
    final emailCtrl = TextEditingController(text: customer?['email'] ?? '');
    final phoneCtrl = TextEditingController(text: customer?['phone'] ?? '');
    final addrCtrl = TextEditingController(text: customer?['address'] ?? '');
    final formKey = GlobalKey<FormState>();
    bool saving = false;

    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.white,
      shape: const RoundedRectangleBorder(borderRadius: BorderRadius.vertical(top: Radius.circular(24))),
      builder: (ctx) => StatefulBuilder(builder: (ctx, setStateModal) => Padding(
        padding: EdgeInsets.only(left: 20, right: 20, top: 20, bottom: MediaQuery.of(ctx).viewInsets.bottom + 20),
        child: Form(
          key: formKey,
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(mainAxisAlignment: MainAxisAlignment.spaceBetween, children: [
                Text(customer == null ? 'Add Customer' : 'Edit Customer',
                    style: const TextStyle(fontSize: 18, fontWeight: FontWeight.w700, color: Color(0xFF1E1B4B))),
                IconButton(icon: const Icon(Icons.close), onPressed: () => Navigator.pop(ctx)),
              ]),
              const SizedBox(height: 16),
              TextFormField(controller: nameCtrl, decoration: const InputDecoration(labelText: 'Name *'),
                  validator: (v) => v!.isEmpty ? 'Required' : null),
              const SizedBox(height: 12),
              TextFormField(controller: emailCtrl, decoration: const InputDecoration(labelText: 'Email'),
                  keyboardType: TextInputType.emailAddress),
              const SizedBox(height: 12),
              TextFormField(controller: phoneCtrl, decoration: const InputDecoration(labelText: 'Phone'),
                  keyboardType: TextInputType.phone),
              const SizedBox(height: 12),
              TextFormField(controller: addrCtrl, decoration: const InputDecoration(labelText: 'Address'), maxLines: 2),
              const SizedBox(height: 20),
              SizedBox(
                width: double.infinity,
                child: ElevatedButton(
                  onPressed: saving ? null : () async {
                    if (!formKey.currentState!.validate()) return;
                    setStateModal(() => saving = true);
                    try {
                      final data = {'name': nameCtrl.text.trim(), 'email': emailCtrl.text.trim(),
                          'phone': phoneCtrl.text.trim(), 'address': addrCtrl.text.trim()};
                      if (customer == null) {
                        await ApiService.createCustomer(data);
                      } else {
                        await ApiService.updateCustomer(customer['id'].toString(), data);
                      }
                      if (ctx.mounted) Navigator.pop(ctx);
                      _load();
                    } catch (e) {
                      if (ctx.mounted) ScaffoldMessenger.of(context).showSnackBar(
                        SnackBar(content: Text(e.toString()), backgroundColor: Colors.red));
                    }
                    setStateModal(() => saving = false);
                  },
                  child: saving
                      ? const SizedBox(height: 20, width: 20, child: CircularProgressIndicator(color: Colors.white, strokeWidth: 2))
                      : Text(customer == null ? 'Add Customer' : 'Save Changes'),
                ),
              ),
            ],
          ),
        ),
      )),
    );
  }

  Future<void> _delete(String id) async {
    final ok = await showDialog<bool>(context: context, builder: (_) => AlertDialog(
      title: const Text('Delete Customer'),
      content: const Text('Delete this customer?'),
      actions: [
        TextButton(onPressed: () => Navigator.pop(context, false), child: const Text('Cancel')),
        TextButton(onPressed: () => Navigator.pop(context, true), child: const Text('Delete', style: TextStyle(color: Colors.red))),
      ],
    ));
    if (ok == true) {
      try { await ApiService.deleteCustomer(id); _load(); }
      catch (e) { if (mounted) ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(e.toString()), backgroundColor: Colors.red)); }
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFFF3F4F6),
      appBar: AppBar(
        title: const Text('Customers'),
        backgroundColor: Colors.white,
        actions: [
          IconButton(icon: const Icon(Icons.add_circle_rounded, color: Color(0xFF6366F1), size: 28), onPressed: () => _showForm()),
        ],
        bottom: PreferredSize(preferredSize: const Size.fromHeight(60), child: Padding(
          padding: const EdgeInsets.fromLTRB(16, 0, 16, 12),
          child: TextField(onChanged: _filter, decoration: InputDecoration(
            hintText: 'Search customers...', prefixIcon: const Icon(Icons.search, size: 20),
            contentPadding: const EdgeInsets.symmetric(vertical: 10), fillColor: const Color(0xFFF3F4F6),
          )),
        )),
      ),
      body: _loading ? const Center(child: CircularProgressIndicator(color: Color(0xFF6366F1)))
          : _error != null ? Center(child: Column(mainAxisSize: MainAxisSize.min, children: [
              const Icon(Icons.error_outline, size: 48, color: Colors.red),
              const SizedBox(height: 12), Text(_error!),
              const SizedBox(height: 16), ElevatedButton(onPressed: _load, child: const Text('Retry')),
            ]))
          : RefreshIndicator(onRefresh: _load, color: const Color(0xFF6366F1),
              child: _filtered.isEmpty
                  ? const Center(child: Column(mainAxisSize: MainAxisSize.min, children: [
                      Icon(Icons.people_outline, size: 64, color: Colors.grey), SizedBox(height: 16),
                      Text('No customers yet', style: TextStyle(color: Colors.grey, fontSize: 16)),
                    ]))
                  : ListView.separated(
                      padding: const EdgeInsets.all(16),
                      itemCount: _filtered.length,
                      separatorBuilder: (_, __) => const SizedBox(height: 10),
                      itemBuilder: (_, i) {
                        final c = _filtered[i];
                        return Container(
                          padding: const EdgeInsets.all(16),
                          decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(16), border: Border.all(color: const Color(0xFFE5E7EB))),
                          child: Row(children: [
                            CircleAvatar(
                              backgroundColor: const Color(0xFF6366F1).withOpacity(0.1),
                              child: Text((c['name'] ?? 'U')[0].toUpperCase(), style: const TextStyle(color: Color(0xFF6366F1), fontWeight: FontWeight.w700)),
                            ),
                            const SizedBox(width: 12),
                            Expanded(child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                              Text(c['name'] ?? '', style: const TextStyle(fontWeight: FontWeight.w600, fontSize: 15, color: Color(0xFF1E1B4B))),
                              if ((c['email'] ?? '').isNotEmpty) Text(c['email'], style: const TextStyle(color: Colors.grey, fontSize: 13)),
                              if ((c['phone'] ?? '').isNotEmpty) Text(c['phone'], style: const TextStyle(color: Colors.grey, fontSize: 13)),
                            ])),
                            IconButton(icon: const Icon(Icons.edit_outlined, size: 20, color: Color(0xFF6366F1)), onPressed: () => _showForm(customer: c)),
                            IconButton(icon: const Icon(Icons.delete_outline, size: 20, color: Colors.red), onPressed: () => _delete(c['id'].toString())),
                          ]),
                        );
                      },
                    )),
    );
  }
}
