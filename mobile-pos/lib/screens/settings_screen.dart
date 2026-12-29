import 'package:flutter/material.dart';

import '../services/pos_store.dart';
import '../theme/app_theme.dart';

class ShopSettingsScreen extends StatefulWidget {
  final PosStore store;
  const ShopSettingsScreen({super.key, required this.store});

  @override
  State<ShopSettingsScreen> createState() => _ShopSettingsScreenState();
}

class _ShopSettingsScreenState extends State<ShopSettingsScreen> {
  late final TextEditingController _nameCtrl;
  late final TextEditingController _phoneCtrl;
  late final TextEditingController _addrCtrl;
  late final TextEditingController _currCtrl;
  late final TextEditingController _footerCtrl;
  late final TextEditingController _taxCtrl;
  late final TextEditingController _pinCtrl;
  late int _paperWidth;
  late bool _pinLock;
  late bool _orderVerify;
  bool _saving = false;

  @override
  void initState() {
    super.initState();
    final sh = widget.store.shop;
    _nameCtrl = TextEditingController(text: sh?.name ?? '');
    _phoneCtrl = TextEditingController(text: sh?.phone ?? '');
    _addrCtrl = TextEditingController(text: sh?.address ?? '');
    _currCtrl = TextEditingController(text: sh?.currency ?? 'Rs.');
    _footerCtrl = TextEditingController(text: sh?.footerText ?? '');
    _taxCtrl = TextEditingController(text: '${sh?.taxPercent ?? 0}');
    _pinCtrl = TextEditingController(text: sh?.posPin ?? '1234');
    _paperWidth = sh?.paperWidth == 80 ? 80 : 58;
    _pinLock = sh?.pinLockEnabled ?? true;
    _orderVerify = sh?.orderVerifyEnabled ?? false;
  }

  @override
  void dispose() {
    _nameCtrl.dispose();
    _phoneCtrl.dispose();
    _addrCtrl.dispose();
    _currCtrl.dispose();
    _footerCtrl.dispose();
    _taxCtrl.dispose();
    _pinCtrl.dispose();
    super.dispose();
  }

  Future<void> _save() async {
    setState(() => _saving = true);
    final err = await widget.store.updateShopSettings(
      name: _nameCtrl.text,
      phone: _phoneCtrl.text,
      address: _addrCtrl.text,
      currency: _currCtrl.text,
      footerText: _footerCtrl.text,
      paperWidth: _paperWidth,
      taxPercent: double.tryParse(_taxCtrl.text.trim()) ?? 0,
      posPin: _pinCtrl.text,
      pinLockEnabled: _pinLock,
      orderVerifyEnabled: _orderVerify,
    );
    if (!mounted) return;
    setState(() => _saving = false);
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(content: Text(err ?? 'Shop settings saved & synced!')),
    );
  }

  Widget _sectionTitle(String text) => Padding(
        padding: const EdgeInsets.only(left: 4, bottom: 8),
        child: Text(
          text,
          style: const TextStyle(
            fontSize: 11,
            fontWeight: FontWeight.w700,
            letterSpacing: 0.8,
            color: AppColors.onSurfaceVariant,
          ),
        ),
      );

  Widget _card({required List<Widget> children}) => Container(
        padding: const EdgeInsets.all(14),
        decoration: BoxDecoration(
          color: AppColors.surfaceLowest,
          borderRadius: BorderRadius.circular(14),
          border: Border.all(color: AppColors.outlineVariant),
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: children,
        ),
      );

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Shop & Receipt Settings')),
      body: ListView(
        padding: const EdgeInsets.fromLTRB(16, 16, 16, 32),
        children: [
          _sectionTitle('STORE DETAILS'),
          _card(
            children: [
              TextField(
                controller: _nameCtrl,
                decoration: const InputDecoration(labelText: 'Shop Name'),
              ),
              const SizedBox(height: 12),
              TextField(
                controller: _phoneCtrl,
                keyboardType: TextInputType.phone,
                decoration: const InputDecoration(labelText: 'Phone Number'),
              ),
              const SizedBox(height: 12),
              TextField(
                controller: _addrCtrl,
                decoration: const InputDecoration(labelText: 'Address'),
              ),
            ],
          ),
          const SizedBox(height: 16),

          _sectionTitle('BILLING & RECEIPT'),
          _card(
            children: [
              Row(
                children: [
                  Expanded(
                    child: TextField(
                      controller: _currCtrl,
                      decoration: const InputDecoration(labelText: 'Currency (e.g. Rs.)'),
                    ),
                  ),
                  const SizedBox(width: 10),
                  Expanded(
                    child: TextField(
                      controller: _taxCtrl,
                      keyboardType: const TextInputType.numberWithOptions(decimal: true),
                      decoration: const InputDecoration(labelText: 'Tax %'),
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 12),
              TextField(
                controller: _footerCtrl,
                maxLines: 2,
                decoration: const InputDecoration(labelText: 'Receipt Footer Text'),
              ),
              const SizedBox(height: 14),
              const Text(
                'Thermal Paper Width',
                style: TextStyle(fontWeight: FontWeight.w700, fontSize: 13),
              ),
              const SizedBox(height: 8),
              Row(
                children: [58, 80].map((mm) {
                  final active = _paperWidth == mm;
                  return Expanded(
                    child: Padding(
                      padding: EdgeInsets.only(right: mm == 58 ? 8 : 0),
                      child: ChoiceChip(
                        label: Center(child: Text('${mm}mm Paper')),
                        selected: active,
                        onSelected: (_) => setState(() => _paperWidth = mm),
                        selectedColor: AppColors.primary,
                        backgroundColor: AppColors.surfaceLow,
                        side: BorderSide(
                          color: active ? AppColors.primary : AppColors.outlineVariant,
                        ),
                        labelStyle: TextStyle(
                          color: active ? Colors.white : AppColors.onSurface,
                          fontWeight: FontWeight.w700,
                          fontSize: 13,
                        ),
                      ),
                    ),
                  );
                }).toList(),
              ),
            ],
          ),
          const SizedBox(height: 16),

          _sectionTitle('SECURITY & ORDERS'),
          _card(
            children: [
              TextField(
                controller: _pinCtrl,
                keyboardType: TextInputType.number,
                maxLength: 6,
                decoration: const InputDecoration(
                  labelText: 'Mobile POS PIN (4–6 digits)',
                  counterText: '',
                ),
              ),
              const SizedBox(height: 8),
              SwitchListTile(
                contentPadding: EdgeInsets.zero,
                activeThumbColor: AppColors.primary,
                title: const Text('PIN Lock Enabled', style: TextStyle(fontWeight: FontWeight.w600, fontSize: 14)),
                value: _pinLock,
                onChanged: (v) => setState(() => _pinLock = v),
              ),
              const Divider(height: 1, color: AppColors.outlineVariant),
              SwitchListTile(
                contentPadding: EdgeInsets.zero,
                activeThumbColor: AppColors.primary,
                title: const Text('Order Verification (Public Menu)', style: TextStyle(fontWeight: FontWeight.w600, fontSize: 14)),
                subtitle: const Text(
                  'Require staff Verify & Confirm on incoming /menu orders',
                  style: TextStyle(fontSize: 12, color: AppColors.onSurfaceVariant),
                ),
                value: _orderVerify,
                onChanged: (v) => setState(() => _orderVerify = v),
              ),
            ],
          ),
          const SizedBox(height: 20),

          SizedBox(
            width: double.infinity,
            child: FilledButton.icon(
              style: FilledButton.styleFrom(
                backgroundColor: AppColors.primary,
                padding: const EdgeInsets.symmetric(vertical: 15),
                shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
              ),
              onPressed: _saving ? null : _save,
              icon: const Icon(Icons.save_rounded),
              label: Text(
                _saving ? 'Saving...' : 'Save Settings',
                style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 15),
              ),
            ),
          ),
        ],
      ),
    );
  }
}
