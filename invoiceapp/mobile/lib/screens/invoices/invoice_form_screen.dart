import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import '../../services/api_service.dart';

class InvoiceFormScreen extends StatefulWidget {
  final Map<String, dynamic>? invoice;
  const InvoiceFormScreen({super.key, this.invoice});

  @override
  State<InvoiceFormScreen> createState() => _InvoiceFormScreenState();
}

class _InvoiceFormScreenState extends State<InvoiceFormScreen> {
  final _formKey = GlobalKey<FormState>();
  List<dynamic> _customers = [];
  String? _selectedCustomerId;
  String _status = 'draft';
  DateTime _issueDate = DateTime.now();
  DateTime? _dueDate;
  final _notesCtrl = TextEditingController();
  List<Map<String, dynamic>> _items = [];
  bool _loading = false;
  bool _saving = false;

  bool get _isEdit => widget.invoice != null;

  @override
  void initState() {
    super.initState();
    _loadCustomers();
    if (_isEdit) {
      final inv = widget.invoice!;
      _selectedCustomerId = inv['client_id']?.toString();
      _status = (inv['status'] ?? 'draft').toString().toLowerCase();
      _notesCtrl.text = inv['notes'] ?? '';
      try { _issueDate = DateTime.parse(inv['issue_date'].toString()); } catch (_) {}
      try { _dueDate = inv['due_date'] != null ? DateTime.parse(inv['due_date'].toString()) : null; } catch (_) {}
      final rawItems = inv['items'] as List? ?? [];
      _items = rawItems.map<Map<String, dynamic>>((item) => {
        'description': item['description'] ?? '',
        'quantity': (item['quantity'] ?? 1).toString(),
        'unit_price': (item['unit_price'] ?? 0).toString(),
      }).toList();
    }
    if (_items.isEmpty) _addItem();
  }

  @override
  void dispose() {
    _notesCtrl.dispose();
    super.dispose();
  }

  Future<void> _loadCustomers() async {
    setState(() => _loading = true);
    try {
      final data = await ApiService.getCustomers();
      setState(() { _customers = data; _loading = false; });
    } catch (_) {
      setState(() => _loading = false);
    }
  }

  void _addItem() {
    setState(() => _items.add({'description': '', 'quantity': '1', 'unit_price': '0'}));
  }

  void _removeItem(int i) {
    if (_items.length > 1) setState(() => _items.removeAt(i));
  }

  double get _subtotal => _items.fold(0, (sum, item) {
    final qty = double.tryParse(item['quantity'].toString()) ?? 0;
    final price = double.tryParse(item['unit_price'].toString()) ?? 0;
    return sum + (qty * price);
  });

  String _fmtDate(DateTime d) => DateFormat('d MMM yyyy').format(d);

  Future<void> _pickDate(bool isDue) async {
    final picked = await showDatePicker(
      context: context,
      initialDate: isDue ? (_dueDate ?? _issueDate.add(const Duration(days: 30))) : _issueDate,
      firstDate: DateTime(2020),
      lastDate: DateTime(2030),
    );
    if (picked != null) setState(() => isDue ? _dueDate = picked : _issueDate = picked);
  }

  Future<void> _save() async {
    if (!_formKey.currentState!.validate()) return;
    setState(() => _saving = true);

    final data = {
      'client_id': _selectedCustomerId,
      'issue_date': _issueDate.toIso8601String(),
      'due_date': _dueDate?.toIso8601String(),
      'status': _status,
      'notes': _notesCtrl.text.trim(),
      'items': _items.map((item) => {
        'description': item['description'],
        'quantity': double.tryParse(item['quantity'].toString()) ?? 1,
        'unit_price': double.tryParse(item['unit_price'].toString()) ?? 0,
      }).toList(),
    };

    try {
      if (_isEdit) {
        await ApiService.updateInvoice(widget.invoice!['id'].toString(), data);
      } else {
        await ApiService.createInvoice(data);
      }
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(SnackBar(
          content: Text(_isEdit ? 'Invoice updated!' : 'Invoice created!'),
          backgroundColor: const Color(0xFF10B981),
        ));
        Navigator.pop(context);
      }
    } catch (e) {
      if (mounted) ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text(e.toString().replaceFirst('Exception: ', '')), backgroundColor: Colors.red),
      );
    }
    if (mounted) setState(() => _saving = false);
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFFF3F4F6),
      appBar: AppBar(
        title: Text(_isEdit ? 'Edit Invoice' : 'New Invoice'),
        backgroundColor: Colors.white,
        actions: [
          TextButton(
            onPressed: _saving ? null : _save,
            child: _saving
                ? const SizedBox(height: 18, width: 18, child: CircularProgressIndicator(strokeWidth: 2, color: Color(0xFF6366F1)))
                : const Text('Save', style: TextStyle(color: Color(0xFF6366F1), fontWeight: FontWeight.w600)),
          ),
        ],
      ),
      body: _loading
          ? const Center(child: CircularProgressIndicator(color: Color(0xFF6366F1)))
          : Form(
              key: _formKey,
              child: SingleChildScrollView(
                padding: const EdgeInsets.all(16),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    _card([
                      _sectionTitle('Invoice Details'),
                      const SizedBox(height: 16),
                      // Customer dropdown
                      _label('Customer'),
                      const SizedBox(height: 8),
                      DropdownButtonFormField<String>(
                        value: _selectedCustomerId,
                        decoration: InputDecoration(
                          filled: true, fillColor: const Color(0xFFF9FAFB),
                          border: OutlineInputBorder(borderRadius: BorderRadius.circular(12), borderSide: const BorderSide(color: Color(0xFFE5E7EB))),
                          enabledBorder: OutlineInputBorder(borderRadius: BorderRadius.circular(12), borderSide: const BorderSide(color: Color(0xFFE5E7EB))),
                          contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
                          hintText: 'Select customer',
                        ),
                        items: [
                          const DropdownMenuItem(value: null, child: Text('No customer')),
                          ..._customers.map((c) => DropdownMenuItem(value: c['id'].toString(), child: Text(c['name'] ?? ''))),
                        ],
                        onChanged: (v) => setState(() => _selectedCustomerId = v),
                      ),
                      const SizedBox(height: 16),
                      // Status
                      _label('Status'),
                      const SizedBox(height: 8),
                      DropdownButtonFormField<String>(
                        value: _status,
                        decoration: InputDecoration(
                          filled: true, fillColor: const Color(0xFFF9FAFB),
                          border: OutlineInputBorder(borderRadius: BorderRadius.circular(12), borderSide: const BorderSide(color: Color(0xFFE5E7EB))),
                          enabledBorder: OutlineInputBorder(borderRadius: BorderRadius.circular(12), borderSide: const BorderSide(color: Color(0xFFE5E7EB))),
                          contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
                        ),
                        items: const [
                          DropdownMenuItem(value: 'draft', child: Text('Draft')),
                          DropdownMenuItem(value: 'sent', child: Text('Sent')),
                          DropdownMenuItem(value: 'paid', child: Text('Paid')),
                        ],
                        onChanged: (v) => setState(() => _status = v!),
                      ),
                      const SizedBox(height: 16),
                      // Dates row
                      Row(
                        children: [
                          Expanded(child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                            _label('Issue Date'),
                            const SizedBox(height: 8),
                            GestureDetector(
                              onTap: () => _pickDate(false),
                              child: Container(
                                padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
                                decoration: BoxDecoration(
                                  color: const Color(0xFFF9FAFB),
                                  border: Border.all(color: const Color(0xFFE5E7EB)),
                                  borderRadius: BorderRadius.circular(12),
                                ),
                                child: Row(children: [
                                  const Icon(Icons.calendar_today_outlined, size: 16, color: Colors.grey),
                                  const SizedBox(width: 8),
                                  Text(_fmtDate(_issueDate), style: const TextStyle(fontSize: 14)),
                                ]),
                              ),
                            ),
                          ])),
                          const SizedBox(width: 12),
                          Expanded(child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                            _label('Due Date'),
                            const SizedBox(height: 8),
                            GestureDetector(
                              onTap: () => _pickDate(true),
                              child: Container(
                                padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
                                decoration: BoxDecoration(
                                  color: const Color(0xFFF9FAFB),
                                  border: Border.all(color: const Color(0xFFE5E7EB)),
                                  borderRadius: BorderRadius.circular(12),
                                ),
                                child: Row(children: [
                                  const Icon(Icons.calendar_today_outlined, size: 16, color: Colors.grey),
                                  const SizedBox(width: 8),
                                  Text(_dueDate != null ? _fmtDate(_dueDate!) : 'Pick date', style: const TextStyle(fontSize: 14)),
                                ]),
                              ),
                            ),
                          ])),
                        ],
                      ),
                    ]),
                    const SizedBox(height: 16),

                    // Items
                    _card([
                      _sectionTitle('Line Items'),
                      const SizedBox(height: 16),
                      ..._items.asMap().entries.map((e) {
                        final i = e.key;
                        final item = e.value;
                        return Padding(
                          padding: const EdgeInsets.only(bottom: 16),
                          child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                            Row(mainAxisAlignment: MainAxisAlignment.spaceBetween, children: [
                              Text('Item ${i + 1}', style: const TextStyle(fontWeight: FontWeight.w600, fontSize: 13, color: Color(0xFF6366F1))),
                              if (_items.length > 1)
                                GestureDetector(onTap: () => _removeItem(i),
                                    child: const Icon(Icons.close, size: 18, color: Colors.red)),
                            ]),
                            const SizedBox(height: 8),
                            TextFormField(
                              initialValue: item['description'],
                              decoration: const InputDecoration(hintText: 'Description'),
                              onChanged: (v) => _items[i]['description'] = v,
                              validator: (v) => v!.isEmpty ? 'Required' : null,
                            ),
                            const SizedBox(height: 8),
                            Row(children: [
                              Expanded(child: TextFormField(
                                initialValue: item['quantity'],
                                decoration: const InputDecoration(hintText: 'Qty'),
                                keyboardType: TextInputType.number,
                                onChanged: (v) { _items[i]['quantity'] = v; setState(() {}); },
                              )),
                              const SizedBox(width: 8),
                              Expanded(child: TextFormField(
                                initialValue: item['unit_price'],
                                decoration: const InputDecoration(hintText: 'Price (₹)'),
                                keyboardType: TextInputType.number,
                                onChanged: (v) { _items[i]['unit_price'] = v; setState(() {}); },
                              )),
                              const SizedBox(width: 8),
                              Container(
                                padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 14),
                                decoration: BoxDecoration(color: const Color(0xFFF9FAFB), borderRadius: BorderRadius.circular(12), border: Border.all(color: const Color(0xFFE5E7EB))),
                                child: Text(
                                  '₹${((double.tryParse(item['quantity'].toString()) ?? 0) * (double.tryParse(item['unit_price'].toString()) ?? 0)).toStringAsFixed(2)}',
                                  style: const TextStyle(fontWeight: FontWeight.w600, fontSize: 13),
                                ),
                              ),
                            ]),
                          ]),
                        );
                      }),
                      OutlinedButton.icon(
                        onPressed: _addItem,
                        icon: const Icon(Icons.add, size: 18),
                        label: const Text('Add Item'),
                        style: OutlinedButton.styleFrom(foregroundColor: const Color(0xFF6366F1), side: const BorderSide(color: Color(0xFF6366F1))),
                      ),
                    ]),
                    const SizedBox(height: 16),

                    // Totals
                    _card([
                      Row(mainAxisAlignment: MainAxisAlignment.spaceBetween, children: [
                        const Text('Subtotal', style: TextStyle(color: Colors.grey)),
                        Text('₹${_subtotal.toStringAsFixed(2)}', style: const TextStyle(fontWeight: FontWeight.w600)),
                      ]),
                      const Divider(height: 24),
                      Row(mainAxisAlignment: MainAxisAlignment.spaceBetween, children: [
                        const Text('Total', style: TextStyle(fontWeight: FontWeight.w700, fontSize: 16)),
                        Text('₹${_subtotal.toStringAsFixed(2)}',
                            style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 18, color: Color(0xFF6366F1))),
                      ]),
                    ]),
                    const SizedBox(height: 16),

                    // Notes
                    _card([
                      _sectionTitle('Notes'),
                      const SizedBox(height: 12),
                      TextFormField(
                        controller: _notesCtrl,
                        maxLines: 3,
                        decoration: const InputDecoration(hintText: 'Add any notes for the customer...'),
                      ),
                    ]),
                    const SizedBox(height: 32),

                    SizedBox(
                      width: double.infinity,
                      child: ElevatedButton(
                        onPressed: _saving ? null : _save,
                        child: _saving
                            ? const SizedBox(height: 20, width: 20, child: CircularProgressIndicator(color: Colors.white, strokeWidth: 2))
                            : Text(_isEdit ? 'Update Invoice' : 'Create Invoice', style: const TextStyle(fontSize: 16)),
                      ),
                    ),
                    const SizedBox(height: 32),
                  ],
                ),
              ),
            ),
    );
  }

  Widget _card(List<Widget> children) => Container(
    padding: const EdgeInsets.all(16),
    decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(16), border: Border.all(color: const Color(0xFFE5E7EB))),
    child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: children),
  );

  Widget _label(String text) => Text(text, style: const TextStyle(fontWeight: FontWeight.w600, fontSize: 13, color: Color(0xFF374151)));
  Widget _sectionTitle(String text) => Text(text, style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 15, color: Color(0xFF1E1B4B)));
}
