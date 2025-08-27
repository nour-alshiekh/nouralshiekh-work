import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import 'transfer_page.dart';
import 'transaction_history.dart';
import 'admin_dashboard.dart';

class Dashboard extends StatefulWidget {
  final Map<String, dynamic> user;
  final VoidCallback onLogout;

  const Dashboard({super.key, required this.user, required this.onLogout});

  @override
  State<Dashboard> createState() => _DashboardState();
}

class _DashboardState extends State<Dashboard> {
  String _currentPage = 'dashboard';
  late double _balance;

  @override
  void initState() {
    super.initState();
    _balance = widget.user['balance']?.toDouble() ?? 0.0;
  }

  String _formatCurrency(double amount) {
    final formatter = NumberFormat.currency(
      locale: 'ar_SY',
      symbol: 'ل.س',
      decimalDigits: 0,
    );
    return formatter.format(amount);
  }

  void _handleBackToDashboard() {
    setState(() {
      _currentPage = 'dashboard';
    });
  }

  void _updateBalance(double newBalance) {
    setState(() {
      _balance = newBalance;
    });
  }

  @override
  Widget build(BuildContext context) {
    if (_currentPage == 'admin') {
      return AdminDashboard(
        user: widget.user,
        onBack: _handleBackToDashboard,
      );
    }

    if (_currentPage == 'transfer') {
      return TransferPage(
        user: widget.user,
        onBack: _handleBackToDashboard,
        onBalanceUpdate: _updateBalance,
      );
    }

    if (_currentPage == 'history') {
      return TransactionHistory(
        user: widget.user,
        onBack: _handleBackToDashboard,
      );
    }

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
        child: Column(
          children: [
            // Header
            Container(
              color: Colors.white.withOpacity(0.8),
              child: SafeArea(
                child: Padding(
                  padding: const EdgeInsets.all(16.0),
                  child: Row(
                    children: [
                      // User info
                      Container(
                        width: 40,
                        height: 40,
                        decoration: BoxDecoration(
                          gradient: const LinearGradient(
                            colors: [Colors.blue, Colors.green],
                          ),
                          borderRadius: BorderRadius.circular(20),
                        ),
                        child: const Icon(
                          Icons.person,
                          color: Colors.white,
                          size: 20,
                        ),
                      ),
                      const SizedBox(width: 12),
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              'مرحباً، ${widget.user['fullName']}',
                              style: const TextStyle(
                                fontSize: 16,
                                fontWeight: FontWeight.w600,
                                color: Color(0xFF1F2937),
                              ),
                            ),
                            Text(
                              widget.user['email'],
                              style: const TextStyle(
                                fontSize: 12,
                                color: Color(0xFF6B7280),
                              ),
                            ),
                          ],
                        ),
                      ),
                      // Logout button
                      OutlinedButton.icon(
                        onPressed: widget.onLogout,
                        icon: const Icon(Icons.logout, size: 16),
                        label: const Text('تسجيل الخروج'),
                        style: OutlinedButton.styleFrom(
                          foregroundColor: const Color(0xFF6B7280),
                          side: const BorderSide(color: Color(0xFFD1D5DB)),
                          padding: const EdgeInsets.symmetric(
                              horizontal: 12, vertical: 8),
                        ),
                      ),
                    ],
                  ),
                ),
              ),
            ),

            // Content
            Expanded(
              child: SingleChildScrollView(
                padding: const EdgeInsets.all(16.0),
                child: Column(
                  children: [
                    // Balance Card
                    Container(
                      width: double.infinity,
                      padding: const EdgeInsets.all(24),
                      decoration: BoxDecoration(
                        gradient: const LinearGradient(
                          colors: [Colors.blue, Colors.green],
                        ),
                        borderRadius: BorderRadius.circular(16),
                        boxShadow: [
                          BoxShadow(
                            color: Colors.black.withOpacity(0.1),
                            blurRadius: 8,
                            offset: const Offset(0, 4),
                          ),
                        ],
                      ),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          const Row(
                            children: [
                              Icon(
                                Icons.account_balance_wallet,
                                color: Colors.white,
                                size: 20,
                              ),
                              SizedBox(width: 8),
                              Text(
                                'رصيدك الحالي',
                                style: TextStyle(
                                  color: Colors.white,
                                  fontSize: 16,
                                  fontWeight: FontWeight.w600,
                                ),
                              ),
                            ],
                          ),
                          const SizedBox(height: 16),
                          Text(
                            _formatCurrency(_balance),
                            style: const TextStyle(
                              color: Colors.white,
                              fontSize: 28,
                              fontWeight: FontWeight.bold,
                            ),
                          ),
                          const SizedBox(height: 8),
                          const Text(
                            'الليرة السورية',
                            style: TextStyle(
                              color: Color(0xFFBFDBFE),
                              fontSize: 14,
                            ),
                          ),
                        ],
                      ),
                    ),
                    const SizedBox(height: 24),

                    // Quick Actions
                    GridView.count(
                      crossAxisCount: widget.user['role'] == 'admin' ? 3 : 2,
                      shrinkWrap: true,
                      physics: const NeverScrollableScrollPhysics(),
                      crossAxisSpacing: 16,
                      mainAxisSpacing: 16,
                      childAspectRatio: 0.9,
                      children: [
                        // Transfer Money
                        _buildActionCard(
                          icon: Icons.send,
                          title: 'تحويل أموال',
                          subtitle: 'أرسل أموال إلى أي شخص بسهولة وأمان',
                          color: Colors.blue,
                          onTap: () {
                            setState(() {
                              _currentPage = 'transfer';
                            });
                          },
                        ),

                        // Transaction History
                        _buildActionCard(
                          icon: Icons.history,
                          title: 'سجل المعاملات',
                          subtitle: 'اطلع على جميع معاملاتك السابقة',
                          color: Colors.green,
                          onTap: () {
                            setState(() {
                              _currentPage = 'history';
                            });
                          },
                        ),

                        // Admin Panel (only for admin users)
                        if (widget.user['role'] == 'admin')
                          _buildActionCard(
                            icon: Icons.admin_panel_settings,
                            title: 'لوحة تحكم المدير',
                            subtitle: 'إدارة المستخدمين والمعاملات والتقارير',
                            color: Colors.red,
                            onTap: () {
                              setState(() {
                                _currentPage = 'admin';
                              });
                            },
                          ),
                      ],
                    ),
                    const SizedBox(height: 24),

                    // Account Info
                    Card(
                      color: Colors.white.withOpacity(0.8),
                      elevation: 4,
                      shape: RoundedRectangleBorder(
                        borderRadius: BorderRadius.circular(16),
                      ),
                      child: Padding(
                        padding: const EdgeInsets.all(20),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            const Text(
                              'معلومات الحساب',
                              style: TextStyle(
                                fontSize: 18,
                                fontWeight: FontWeight.bold,
                                color: Color(0xFF1F2937),
                              ),
                            ),
                            const SizedBox(height: 16),
                            _buildInfoRow(
                                'الاسم الكامل', widget.user['fullName']),
                            _buildInfoRow(
                                'البريد الإلكتروني', widget.user['email']),
                            _buildInfoRow('حالة الحساب', 'نشط', isStatus: true),
                            _buildInfoRow(
                              'نوع الحساب',
                              widget.user['role'] == 'admin'
                                  ? 'مدير النظام'
                                  : 'مستخدم عادي',
                              isRole: true,
                              isAdmin: widget.user['role'] == 'admin',
                            ),
                            _buildInfoRow(
                                'العملة الافتراضية', 'SYP - الليرة السورية',
                                isCurrency: true),
                          ],
                        ),
                      ),
                    ),
                  ],
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildActionCard({
    required IconData icon,
    required String title,
    required String subtitle,
    required Color color,
    required VoidCallback onTap,
  }) {
    return Card(
      color: Colors.white.withOpacity(0.8),
      elevation: 4,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(16),
      ),
      child: InkWell(
        onTap: onTap,
        borderRadius: BorderRadius.circular(16),
        child: Padding(
          padding: const EdgeInsets.all(16),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                children: [
                  Icon(
                    icon,
                    color: color,
                    size: 20,
                  ),
                  const SizedBox(width: 8),
                  Expanded(
                    child: Text(
                      title,
                      style: const TextStyle(
                        fontSize: 14,
                        fontWeight: FontWeight.w600,
                        color: Color(0xFF1F2937),
                      ),
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 8),
              Text(
                subtitle,
                style: const TextStyle(
                  fontSize: 12,
                  color: Color(0xFF6B7280),
                ),
                maxLines: 2,
                overflow: TextOverflow.ellipsis,
              ),
              const Spacer(),
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Text(
                    'ابدأ الآن',
                    style: TextStyle(
                      fontSize: 12,
                      color: color,
                      fontWeight: FontWeight.w500,
                    ),
                  ),
                  Icon(
                    Icons.arrow_back_ios,
                    size: 12,
                    color: color,
                  ),
                ],
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildInfoRow(String label, String value,
      {bool isStatus = false,
      bool isRole = false,
      bool isAdmin = false,
      bool isCurrency = false}) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 12),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Text(
            label,
            style: const TextStyle(
              fontSize: 14,
              color: Color(0xFF6B7280),
            ),
          ),
          if (isStatus)
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
              decoration: BoxDecoration(
                color: const Color(0xFFDCFCE7),
                borderRadius: BorderRadius.circular(12),
              ),
              child: Text(
                value,
                style: const TextStyle(
                  fontSize: 12,
                  color: Color(0xFF166534),
                  fontWeight: FontWeight.w500,
                ),
              ),
            )
          else if (isRole)
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
              decoration: BoxDecoration(
                color:
                    isAdmin ? const Color(0xFFFEE2E2) : const Color(0xFFF3F4F6),
                borderRadius: BorderRadius.circular(12),
              ),
              child: Text(
                value,
                style: TextStyle(
                  fontSize: 12,
                  color: isAdmin
                      ? const Color(0xFFB91C1C)
                      : const Color(0xFF374151),
                  fontWeight: FontWeight.w500,
                ),
              ),
            )
          else if (isCurrency)
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
              decoration: BoxDecoration(
                color: const Color(0xFFDEF7FF),
                border: Border.all(color: const Color(0xFFBFDBFE)),
                borderRadius: BorderRadius.circular(12),
              ),
              child: Text(
                value,
                style: const TextStyle(
                  fontSize: 12,
                  color: Color(0xFF1E40AF),
                  fontWeight: FontWeight.w500,
                ),
              ),
            )
          else
            Text(
              value,
              style: const TextStyle(
                fontSize: 14,
                fontWeight: FontWeight.w600,
                color: Color(0xFF1F2937),
              ),
            ),
        ],
      ),
    );
  }
}
