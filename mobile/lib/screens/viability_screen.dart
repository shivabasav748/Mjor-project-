import 'package:flutter/material.dart';
import '../services/viability_api_service.dart';

class ViabilityScreen extends StatefulWidget {
  const ViabilityScreen({super.key});

  @override
  State<ViabilityScreen> createState() => _ViabilityScreenState();
}

class _ViabilityScreenState extends State<ViabilityScreen> {
  final _formKey = GlobalKey<FormState>();

  final TextEditingController fundingController = TextEditingController();

  final TextEditingController fundingRoundsController = TextEditingController();

  final TextEditingController relationshipsController = TextEditingController();

  final TextEditingController milestonesController = TextEditingController();

  final TextEditingController participantsController = TextEditingController();

  final TextEditingController firstFundingController = TextEditingController();

  final TextEditingController lastFundingController = TextEditingController();

  final TextEditingController firstMilestoneController =
      TextEditingController();

  final TextEditingController lastMilestoneController = TextEditingController();

  String selectedCategory = 'software';

  bool hasVC = false;
  bool hasAngel = false;
  bool hasRoundA = false;
  bool hasRoundB = false;
  bool hasRoundC = false;
  bool hasRoundD = false;
  bool isTop500 = false;

  bool isLoading = false;

  double? viabilityScore;
  double? successProbability;

  List<Map<String, dynamic>> positiveFactors = [];
  List<Map<String, dynamic>> negativeFactors = [];

  @override
  void dispose() {
    fundingController.dispose();
    fundingRoundsController.dispose();
    relationshipsController.dispose();
    milestonesController.dispose();
    participantsController.dispose();
    firstFundingController.dispose();
    lastFundingController.dispose();
    firstMilestoneController.dispose();
    lastMilestoneController.dispose();

    super.dispose();
  }

  // ============================================================
  // BUILD
  // ============================================================

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFFF8F8F8),
      appBar: AppBar(
        elevation: 0,
        backgroundColor: Colors.white,
        foregroundColor: const Color(0xFF222222),
        title: const Text(
          'Startup Viability Assessment',
          style: TextStyle(fontWeight: FontWeight.bold),
        ),
      ),
      body: SafeArea(
        child: Form(
          key: _formKey,
          child: SingleChildScrollView(
            padding: const EdgeInsets.all(20),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                _buildHeader(context),

                const SizedBox(height: 24),

                if (viabilityScore != null) ...[
                  _buildResultCard(context),

                  const SizedBox(height: 18),

                  _buildModelExplanation(context),

                  const SizedBox(height: 24),
                ],

                _buildSection(
                  context,
                  title: 'Startup Profile',
                  icon: Icons.business_outlined,
                  children: [_buildCategoryDropdown()],
                ),

                const SizedBox(height: 18),

                _buildSection(
                  context,
                  title: 'Funding Information',
                  icon: Icons.account_balance_wallet_outlined,
                  children: [
                    _buildNumberField(
                      controller: fundingController,
                      label: 'Total Funding Raised (USD)',
                      hint: 'Example: 2500000',
                      decimal: true,
                    ),

                    const SizedBox(height: 14),

                    _buildNumberField(
                      controller: fundingRoundsController,
                      label: 'Funding Rounds',
                      hint: 'Example: 3',
                    ),

                    const SizedBox(height: 14),

                    _buildNumberField(
                      controller: firstFundingController,
                      label: 'Age at First Funding (Years)',
                      hint: 'Example: 2',
                      decimal: true,
                    ),

                    const SizedBox(height: 14),

                    _buildNumberField(
                      controller: lastFundingController,
                      label: 'Age at Latest Funding (Years)',
                      hint: 'Example: 3',
                      decimal: true,
                    ),

                    const SizedBox(height: 14),

                    _buildNumberField(
                      controller: participantsController,
                      label: 'Average Funding Participants',
                      hint: 'Example: 6',
                      decimal: true,
                    ),
                  ],
                ),

                const SizedBox(height: 18),

                _buildSection(
                  context,
                  title: 'Business Progress',
                  icon: Icons.trending_up_outlined,
                  children: [
                    _buildNumberField(
                      controller: relationshipsController,
                      label: 'Business Relationships',
                      hint: 'Example: 12',
                    ),

                    const SizedBox(height: 14),

                    _buildNumberField(
                      controller: milestonesController,
                      label: 'Milestones Achieved',
                      hint: 'Example: 8',
                    ),

                    const SizedBox(height: 14),

                    _buildNumberField(
                      controller: firstMilestoneController,
                      label: 'Age at First Milestone (Years)',
                      hint: 'Example: 1',
                      decimal: true,
                    ),

                    const SizedBox(height: 14),

                    _buildNumberField(
                      controller: lastMilestoneController,
                      label: 'Age at Latest Milestone (Years)',
                      hint: 'Example: 3',
                      decimal: true,
                    ),
                  ],
                ),

                const SizedBox(height: 18),

                _buildSection(
                  context,
                  title: 'Investment Support',
                  icon: Icons.groups_outlined,
                  children: [
                    _buildSwitchTile(
                      title: 'VC Investment',
                      subtitle:
                          'Has the startup received venture capital investment?',
                      value: hasVC,
                      onChanged: (value) {
                        setState(() {
                          hasVC = value;
                        });
                      },
                    ),

                    _buildSwitchTile(
                      title: 'Angel Investment',
                      subtitle: 'Has the startup received angel investment?',
                      value: hasAngel,
                      onChanged: (value) {
                        setState(() {
                          hasAngel = value;
                        });
                      },
                    ),
                  ],
                ),

                const SizedBox(height: 18),

                _buildSection(
                  context,
                  title: 'Funding Stage',
                  icon: Icons.layers_outlined,
                  children: [
                    _buildSwitchTile(
                      title: 'Series A',
                      subtitle: 'Startup has completed Series A.',
                      value: hasRoundA,
                      onChanged: (value) {
                        setState(() {
                          hasRoundA = value;
                        });
                      },
                    ),

                    _buildSwitchTile(
                      title: 'Series B',
                      subtitle: 'Startup has completed Series B.',
                      value: hasRoundB,
                      onChanged: (value) {
                        setState(() {
                          hasRoundB = value;
                        });
                      },
                    ),

                    _buildSwitchTile(
                      title: 'Series C',
                      subtitle: 'Startup has completed Series C.',
                      value: hasRoundC,
                      onChanged: (value) {
                        setState(() {
                          hasRoundC = value;
                        });
                      },
                    ),

                    _buildSwitchTile(
                      title: 'Series D',
                      subtitle: 'Startup has completed Series D.',
                      value: hasRoundD,
                      onChanged: (value) {
                        setState(() {
                          hasRoundD = value;
                        });
                      },
                    ),
                  ],
                ),

                const SizedBox(height: 18),

                _buildSection(
                  context,
                  title: 'Recognition',
                  icon: Icons.emoji_events_outlined,
                  children: [
                    _buildSwitchTile(
                      title: 'Top Startup Recognition',
                      subtitle: 'Has the startup received major recognition?',
                      value: isTop500,
                      onChanged: (value) {
                        setState(() {
                          isTop500 = value;
                        });
                      },
                    ),
                  ],
                ),

                const SizedBox(height: 18),

                _buildDisclaimer(context),

                const SizedBox(height: 24),

                // ========================================================
                // CALCULATE BUTTON
                // ========================================================
                SizedBox(
                  width: double.infinity,
                  height: 54,
                  child: ElevatedButton(
                    onPressed: isLoading
                        ? null
                        : () {
                            final isValid =
                                _formKey.currentState?.validate() ?? false;

                            if (isValid) {
                              _calculateViability();
                            }
                          },
                    style: ElevatedButton.styleFrom(
                      backgroundColor: const Color(0xFFD4A017),
                      foregroundColor: Colors.white,
                      disabledBackgroundColor: Colors.grey.shade300,
                      elevation: 0,
                      shape: RoundedRectangleBorder(
                        borderRadius: BorderRadius.circular(14),
                      ),
                    ),
                    child: isLoading
                        ? const SizedBox(
                            width: 24,
                            height: 24,
                            child: CircularProgressIndicator(
                              strokeWidth: 2.5,
                              color: Colors.white,
                            ),
                          )
                        : const Row(
                            mainAxisAlignment: MainAxisAlignment.center,
                            children: [
                              Icon(Icons.analytics_outlined),
                              SizedBox(width: 8),
                              Text(
                                'Calculate Viability Score',
                                style: TextStyle(
                                  fontSize: 15,
                                  fontWeight: FontWeight.bold,
                                ),
                              ),
                            ],
                          ),
                  ),
                ),

                const SizedBox(height: 12),

                // ========================================================
                // RESET BUTTON
                // ========================================================
                SizedBox(
                  width: double.infinity,
                  height: 50,
                  child: OutlinedButton(
                    onPressed: isLoading ? null : _resetAssessment,
                    style: OutlinedButton.styleFrom(
                      foregroundColor: const Color(0xFF555555),
                      side: BorderSide(color: Colors.grey.shade300),
                      shape: RoundedRectangleBorder(
                        borderRadius: BorderRadius.circular(14),
                      ),
                    ),
                    child: const Text(
                      'Reset Assessment',
                      style: TextStyle(fontWeight: FontWeight.w600),
                    ),
                  ),
                ),

                const SizedBox(height: 30),
              ],
            ),
          ),
        ),
      ),
    );
  }

  // ============================================================
  // HEADER
  // ============================================================

  Widget _buildHeader(BuildContext context) {
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.all(22),
      decoration: BoxDecoration(
        gradient: const LinearGradient(
          colors: [Color(0xFFD4A017), Color(0xFFB8860B)],
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
        ),
        borderRadius: BorderRadius.circular(20),
      ),
      child: const Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Icon(Icons.rocket_launch_outlined, color: Colors.white, size: 32),
          SizedBox(height: 14),
          Text(
            'Startup Viability Assessment',
            style: TextStyle(
              color: Colors.white,
              fontSize: 23,
              fontWeight: FontWeight.bold,
            ),
          ),
          SizedBox(height: 7),
          Text(
            'Evaluate your startup using a machine-learning based viability model.',
            style: TextStyle(color: Colors.white70, fontSize: 13, height: 1.4),
          ),
        ],
      ),
    );
  }

  // ============================================================
  // RESULT CARD
  // ============================================================

  Widget _buildResultCard(BuildContext context) {
    final score = viabilityScore ?? 0;

    String rating;

    if (score >= 80) {
      rating = 'HIGH VIABILITY';
    } else if (score >= 60) {
      rating = 'MODERATE VIABILITY';
    } else {
      rating = 'NEEDS ATTENTION';
    }

    final probability = ((successProbability ?? 0) * 100)
        .clamp(0, 100)
        .toStringAsFixed(1);

    return Container(
      width: double.infinity,
      padding: const EdgeInsets.all(24),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(20),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withValues(alpha: 0.06),
            blurRadius: 18,
            offset: const Offset(0, 6),
          ),
        ],
      ),
      child: Column(
        children: [
          const Text(
            'Startup Viability Score',
            style: TextStyle(
              fontSize: 15,
              fontWeight: FontWeight.w600,
              color: Colors.grey,
            ),
          ),

          const SizedBox(height: 16),

          Container(
            width: 150,
            height: 150,
            decoration: BoxDecoration(
              shape: BoxShape.circle,
              border: Border.all(color: const Color(0xFFD4A017), width: 10),
            ),
            child: Center(
              child: Column(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  Text(
                    score.toStringAsFixed(0),
                    style: const TextStyle(
                      fontSize: 40,
                      fontWeight: FontWeight.bold,
                      color: Color(0xFF222222),
                    ),
                  ),
                  const Text(
                    '/ 100',
                    style: TextStyle(color: Colors.grey, fontSize: 13),
                  ),
                ],
              ),
            ),
          ),

          const SizedBox(height: 18),

          Text(
            rating,
            style: const TextStyle(
              color: Color(0xFFD4A017),
              fontSize: 18,
              fontWeight: FontWeight.bold,
              letterSpacing: 0.6,
            ),
          ),

          const SizedBox(height: 8),

          Text(
            '$probability% estimated success potential',
            style: const TextStyle(fontSize: 14, color: Colors.grey),
          ),
        ],
      ),
    );
  }

  // ============================================================
  // SHAP MODEL EXPLANATION
  // ============================================================

  Widget _buildModelExplanation(BuildContext context) {
    return Card(
      elevation: 0,
      color: Colors.white,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(18)),
      child: Padding(
        padding: const EdgeInsets.all(20),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                Container(
                  width: 44,
                  height: 44,
                  decoration: BoxDecoration(
                    color: const Color(0xFFD4A017).withValues(alpha: 0.11),
                    borderRadius: BorderRadius.circular(12),
                  ),
                  child: const Icon(
                    Icons.psychology_outlined,
                    color: Color(0xFFD4A017),
                    size: 23,
                  ),
                ),

                const SizedBox(width: 12),

                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      const Text(
                        'Why this score?',
                        style: TextStyle(
                          fontSize: 17,
                          fontWeight: FontWeight.bold,
                        ),
                      ),

                      const SizedBox(height: 3),

                      Text(
                        'ML model explanation using SHAP',
                        style: Theme.of(
                          context,
                        ).textTheme.bodySmall?.copyWith(color: Colors.grey),
                      ),
                    ],
                  ),
                ),
              ],
            ),

            const SizedBox(height: 22),

            // POSITIVE FACTORS
            if (positiveFactors.isNotEmpty) ...[
              const Row(
                children: [
                  Icon(
                    Icons.trending_up_rounded,
                    color: Colors.green,
                    size: 21,
                  ),
                  SizedBox(width: 8),
                  Text(
                    'Positive factors',
                    style: TextStyle(fontSize: 15, fontWeight: FontWeight.bold),
                  ),
                ],
              ),

              const SizedBox(height: 10),

              ...positiveFactors.map(
                (factor) => _buildFactorTile(context, factor, isPositive: true),
              ),

              const SizedBox(height: 18),
            ],

            // NEGATIVE FACTORS
            if (negativeFactors.isNotEmpty) ...[
              const Row(
                children: [
                  Icon(
                    Icons.trending_down_rounded,
                    color: Colors.orange,
                    size: 21,
                  ),
                  SizedBox(width: 8),
                  Text(
                    'Factors needing attention',
                    style: TextStyle(fontSize: 15, fontWeight: FontWeight.bold),
                  ),
                ],
              ),

              const SizedBox(height: 10),

              ...negativeFactors.map(
                (factor) =>
                    _buildFactorTile(context, factor, isPositive: false),
              ),
            ],

            // EMPTY STATE
            if (positiveFactors.isEmpty && negativeFactors.isEmpty)
              Container(
                width: double.infinity,
                padding: const EdgeInsets.all(14),
                decoration: BoxDecoration(
                  color: const Color(0xFFD4A017).withValues(alpha: 0.07),
                  borderRadius: BorderRadius.circular(12),
                ),
                child: const Text(
                  'Model explanation is not available for this assessment.',
                  style: TextStyle(fontSize: 13),
                ),
              ),

            const SizedBox(height: 16),

            // EXPLANATION NOTE
            Container(
              width: double.infinity,
              padding: const EdgeInsets.all(13),
              decoration: BoxDecoration(
                color: Colors.grey.withValues(alpha: 0.07),
                borderRadius: BorderRadius.circular(12),
              ),
              child: Row(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Icon(
                    Icons.info_outline_rounded,
                    size: 18,
                    color: Colors.grey,
                  ),

                  const SizedBox(width: 9),

                  Expanded(
                    child: Text(
                      'These factors show which input features influenced this individual ML prediction. A negative influence does not mean the feature is generally bad.',
                      style: Theme.of(context).textTheme.bodySmall?.copyWith(
                        color: Colors.grey.shade700,
                        height: 1.4,
                      ),
                    ),
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }

  // ============================================================
  // SHAP FACTOR TILE
  // ============================================================

  Widget _buildFactorTile(
    BuildContext context,
    Map<String, dynamic> factor, {
    required bool isPositive,
  }) {
    final label = factor['label']?.toString() ?? 'Unknown factor';

    final impactValue = factor['impact'] is num
        ? (factor['impact'] as num).toDouble()
        : 0.0;

    final percentageImpact = (impactValue.abs() * 100).toStringAsFixed(2);

    return Container(
      width: double.infinity,
      margin: const EdgeInsets.only(bottom: 8),
      padding: const EdgeInsets.symmetric(horizontal: 13, vertical: 11),
      decoration: BoxDecoration(
        color: isPositive
            ? Colors.green.withValues(alpha: 0.06)
            : Colors.orange.withValues(alpha: 0.06),
        borderRadius: BorderRadius.circular(12),
        border: Border.all(
          color: isPositive
              ? Colors.green.withValues(alpha: 0.15)
              : Colors.orange.withValues(alpha: 0.15),
        ),
      ),
      child: Row(
        children: [
          Icon(
            isPositive
                ? Icons.check_circle_outline_rounded
                : Icons.warning_amber_rounded,
            size: 19,
            color: isPositive ? Colors.green : Colors.orange,
          ),

          const SizedBox(width: 10),

          Expanded(
            child: Text(
              label,
              style: const TextStyle(fontSize: 13, fontWeight: FontWeight.w600),
            ),
          ),

          const SizedBox(width: 8),

          Text(
            '${isPositive ? '+' : '-'}$percentageImpact%',
            style: TextStyle(
              fontSize: 12,
              fontWeight: FontWeight.bold,
              color: isPositive ? Colors.green : Colors.orange,
            ),
          ),
        ],
      ),
    );
  }

  // ============================================================
  // SECTION
  // ============================================================

  Widget _buildSection(
    BuildContext context, {
    required String title,
    required IconData icon,
    required List<Widget> children,
  }) {
    return Card(
      elevation: 0,
      color: Colors.white,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(18)),
      child: Padding(
        padding: const EdgeInsets.all(18),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                Container(
                  width: 40,
                  height: 40,
                  decoration: BoxDecoration(
                    color: const Color(0xFFD4A017).withValues(alpha: 0.10),
                    borderRadius: BorderRadius.circular(11),
                  ),
                  child: Icon(icon, color: const Color(0xFFD4A017), size: 21),
                ),

                const SizedBox(width: 11),

                Text(
                  title,
                  style: const TextStyle(
                    fontSize: 16,
                    fontWeight: FontWeight.bold,
                  ),
                ),
              ],
            ),

            const SizedBox(height: 18),

            ...children,
          ],
        ),
      ),
    );
  }

  // ============================================================
  // CATEGORY DROPDOWN
  // ============================================================

  Widget _buildCategoryDropdown() {
    return DropdownButtonFormField<String>(
      initialValue: selectedCategory,
      decoration: InputDecoration(
        labelText: 'Startup Category',
        border: OutlineInputBorder(borderRadius: BorderRadius.circular(12)),
        enabledBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(12),
          borderSide: BorderSide(color: Colors.grey.shade300),
        ),
        focusedBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(12),
          borderSide: const BorderSide(color: Color(0xFFD4A017), width: 1.5),
        ),
      ),
      items: const [
        DropdownMenuItem(value: 'software', child: Text('Software')),
        DropdownMenuItem(value: 'web', child: Text('Web')),
        DropdownMenuItem(value: 'mobile', child: Text('Mobile')),
        DropdownMenuItem(value: 'enterprise', child: Text('Enterprise')),
        DropdownMenuItem(value: 'ecommerce', child: Text('E-Commerce')),
        DropdownMenuItem(value: 'finance', child: Text('Finance')),
        DropdownMenuItem(value: 'health', child: Text('Health')),
        DropdownMenuItem(value: 'education', child: Text('Education')),
        DropdownMenuItem(value: 'other', child: Text('Other')),
      ],
      onChanged: (value) {
        if (value == null) return;

        setState(() {
          selectedCategory = value;
        });
      },
    );
  }

  // ============================================================
  // NUMBER FIELD
  // ============================================================

  Widget _buildNumberField({
    required TextEditingController controller,
    required String label,
    required String hint,
    bool decimal = false,
  }) {
    return TextFormField(
      controller: controller,

      keyboardType: TextInputType.numberWithOptions(
        decimal: decimal,
        signed: false,
      ),

      // IMPORTANT:
      // Shows validation while the user is typing.
      autovalidateMode: AutovalidateMode.onUserInteraction,

      decoration: InputDecoration(
        labelText: label,
        hintText: hint,

        border: OutlineInputBorder(borderRadius: BorderRadius.circular(12)),

        enabledBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(12),
          borderSide: BorderSide(color: Colors.grey.shade300),
        ),

        focusedBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(12),
          borderSide: const BorderSide(color: Color(0xFFD4A017), width: 1.5),
        ),

        errorBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(12),
          borderSide: const BorderSide(color: Colors.red, width: 1.2),
        ),

        focusedErrorBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(12),
          borderSide: const BorderSide(color: Colors.red, width: 1.5),
        ),
      ),

      validator: (value) {
        // Empty field
        if (value == null || value.trim().isEmpty) {
          return 'Please enter $label';
        }

        final text = value.trim();

        // Decimal validation
        if (decimal) {
          final number = double.tryParse(text);

          if (number == null) {
            return 'Please enter a valid number';
          }

          if (number < 0) {
            return 'Value cannot be negative';
          }
        }
        // Whole number validation
        else {
          final number = int.tryParse(text);

          if (number == null) {
            return 'Please enter a valid whole number';
          }

          if (number < 0) {
            return 'Value cannot be negative';
          }
        }

        return null;
      },
    );
  }

  // ============================================================
  // SWITCH TILE
  // ============================================================

  Widget _buildSwitchTile({
    required String title,
    required String subtitle,
    required bool value,
    required ValueChanged<bool> onChanged,
  }) {
    return Container(
      margin: const EdgeInsets.only(bottom: 8),
      decoration: BoxDecoration(
        color: Colors.grey.withValues(alpha: 0.04),
        borderRadius: BorderRadius.circular(12),
      ),
      child: SwitchListTile(
        contentPadding: const EdgeInsets.symmetric(horizontal: 12),
        title: Text(
          title,
          style: const TextStyle(fontWeight: FontWeight.w600, fontSize: 14),
        ),
        subtitle: Text(
          subtitle,
          style: const TextStyle(fontSize: 12, color: Colors.grey),
        ),
        value: value,
        activeThumbColor: const Color(0xFFD4A017),
        onChanged: onChanged,
      ),
    );
  }

  // ============================================================
  // DISCLAIMER
  // ============================================================

  Widget _buildDisclaimer(BuildContext context) {
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.all(15),
      decoration: BoxDecoration(
        color: Colors.amber.withValues(alpha: 0.08),
        borderRadius: BorderRadius.circular(14),
        border: Border.all(color: Colors.amber.withValues(alpha: 0.20)),
      ),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Icon(Icons.info_outline, color: Colors.orange, size: 20),

          const SizedBox(width: 10),

          Expanded(
            child: Text(
              'The viability score is an ML-based prediction and should be used as an analytical reference rather than a guaranteed outcome.',
              style: Theme.of(context).textTheme.bodySmall?.copyWith(
                color: Colors.grey.shade700,
                height: 1.4,
              ),
            ),
          ),
        ],
      ),
    );
  }

  // ============================================================
  // CALCULATE VIABILITY
  // ============================================================

  Future<void> _calculateViability() async {
    // ----------------------------------------------------------
    // VALIDATE FORM
    // ----------------------------------------------------------

    final isValid = _formKey.currentState?.validate() ?? false;

    if (!isValid) {
      // Move focus to the first invalid field.
      FocusScope.of(context).unfocus();

      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text('Please fill in all required fields correctly.'),
          behavior: SnackBarBehavior.floating,
        ),
      );

      return;
    }

    FocusScope.of(context).unfocus();

    setState(() {
      isLoading = true;
      viabilityScore = null;
      successProbability = null;
      positiveFactors = [];
      negativeFactors = [];
    });

    try {
      final result = await ViabilityApiService.predictViability(
        ageFirstFundingYear: double.parse(firstFundingController.text.trim()),

        ageLastFundingYear: double.parse(lastFundingController.text.trim()),

        ageFirstMilestoneYear: double.parse(
          firstMilestoneController.text.trim(),
        ),

        ageLastMilestoneYear: double.parse(lastMilestoneController.text.trim()),

        relationships: int.parse(relationshipsController.text.trim()),

        fundingRounds: int.parse(fundingRoundsController.text.trim()),

        fundingTotalUsd: double.parse(fundingController.text.trim()),

        milestones: int.parse(milestonesController.text.trim()),

        categoryCode: selectedCategory,

        hasVC: hasVC ? 1 : 0,

        hasAngel: hasAngel ? 1 : 0,

        hasRoundA: hasRoundA ? 1 : 0,

        hasRoundB: hasRoundB ? 1 : 0,

        hasRoundC: hasRoundC ? 1 : 0,

        hasRoundD: hasRoundD ? 1 : 0,

        avgParticipants: double.parse(participantsController.text.trim()),

        isTop500: isTop500 ? 1 : 0,
      );

      if (!mounted) return;

      final scoreValue = result['viability_score'];

      final probabilityValue = result['success_probability'];

      final positiveValue = result['positive_factors'];

      final negativeValue = result['negative_factors'];

      if (scoreValue == null || probabilityValue == null) {
        throw Exception('Invalid response received from viability service.');
      }

      final parsedPositiveFactors = positiveValue is List
          ? positiveValue
                .whereType<Map>()
                .map((item) => Map<String, dynamic>.from(item))
                .toList()
          : <Map<String, dynamic>>[];

      final parsedNegativeFactors = negativeValue is List
          ? negativeValue
                .whereType<Map>()
                .map((item) => Map<String, dynamic>.from(item))
                .toList()
          : <Map<String, dynamic>>[];

      if (scoreValue is! num || probabilityValue is! num) {
        throw Exception('Invalid score data received from viability service.');
      }

      setState(() {
        viabilityScore = scoreValue.toDouble();

        successProbability = probabilityValue.toDouble();

        positiveFactors = parsedPositiveFactors;

        negativeFactors = parsedNegativeFactors;

        isLoading = false;
      });

      await Future.delayed(const Duration(milliseconds: 100));

      if (!mounted) return;

      Scrollable.ensureVisible(
        context,
        duration: const Duration(milliseconds: 500),
        curve: Curves.easeOut,
      );
    } catch (e) {
      if (!mounted) return;

      setState(() {
        isLoading = false;
      });

      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text('Unable to calculate viability score.\n$e'),
          behavior: SnackBarBehavior.floating,
          duration: const Duration(seconds: 4),
        ),
      );
    }
  }

  // ============================================================
  // RESET
  // ============================================================

  void _resetAssessment() {
    fundingController.clear();
    fundingRoundsController.clear();
    relationshipsController.clear();
    milestonesController.clear();
    participantsController.clear();
    firstFundingController.clear();
    lastFundingController.clear();
    firstMilestoneController.clear();
    lastMilestoneController.clear();

    // Clear all visible validation errors.
    _formKey.currentState?.reset();

    setState(() {
      selectedCategory = 'software';

      hasVC = false;
      hasAngel = false;
      hasRoundA = false;
      hasRoundB = false;
      hasRoundC = false;
      hasRoundD = false;
      isTop500 = false;

      viabilityScore = null;
      successProbability = null;

      positiveFactors = [];
      negativeFactors = [];

      isLoading = false;
    });
  }
}
