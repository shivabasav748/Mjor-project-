import 'dart:math' as math;
import 'package:flutter/material.dart';
import 'package:supabase_flutter/supabase_flutter.dart';

class DashboardScreen extends StatelessWidget {
  const DashboardScreen({super.key});

  String getUserName() {
    final user = Supabase.instance.client.auth.currentUser;

    final name = user?.userMetadata?['full_name'];

    if (name != null && name.toString().trim().isNotEmpty) {
      return name.toString().trim();
    }

    return 'Founder';
  }

  String getUserInitial() {
    final name = getUserName();

    return name.isNotEmpty ? name[0].toUpperCase() : 'F';
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final isDark = theme.brightness == Brightness.dark;

    return Scaffold(
      appBar: AppBar(
        titleSpacing: 20,
        title: Row(
          children: [
            Container(
              width: 38,
              height: 38,
              decoration: BoxDecoration(
                gradient: const LinearGradient(
                  colors: [
                    Color(0xFFF3D27A),
                    Color(0xFFD4A017),
                  ],
                ),
                borderRadius: BorderRadius.circular(11),
              ),
              child: const Icon(
                Icons.rocket_launch_rounded,
                color: Colors.white,
                size: 21,
              ),
            ),
            const SizedBox(width: 12),
            const Text(
              'VentureIQ',
              style: TextStyle(
                fontWeight: FontWeight.bold,
                fontSize: 21,
              ),
            ),
          ],
        ),
        actions: [
          IconButton(
            tooltip: 'Notifications',
            onPressed: () {},
            icon: const Icon(Icons.notifications_none_rounded),
          ),
          Padding(
            padding: const EdgeInsets.only(right: 18),
            child: PopupMenuButton<String>(
              tooltip: 'Account',
              onSelected: (value) async {
                if (value == 'logout') {
                  await Supabase.instance.client.auth.signOut();

                  if (!context.mounted) return;

                  Navigator.pushNamedAndRemoveUntil(
                    context,
                    '/login',
                    (route) => false,
                  );
                }
              },
              itemBuilder: (context) => const [
                PopupMenuItem<String>(
                  value: 'logout',
                  child: Row(
                    children: [
                      Icon(Icons.logout_rounded),
                      SizedBox(width: 10),
                      Text('Log Out'),
                    ],
                  ),
                ),
              ],
              child: CircleAvatar(
                radius: 18,
                backgroundColor: const Color(0xFFD4A017),
                child: Text(
                  getUserInitial(),
                  style: const TextStyle(
                    color: Colors.white,
                    fontWeight: FontWeight.bold,
                  ),
                ),
              ),
            ),
          ),
        ],
      ),
      body: SafeArea(
        child: SingleChildScrollView(
          padding: const EdgeInsets.fromLTRB(20, 12, 20, 30),
          child: Center(
            child: ConstrainedBox(
              constraints: const BoxConstraints(maxWidth: 1250),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  _buildWelcomeHero(context),
                  const SizedBox(height: 22),

                  _buildKpiGrid(context),
                  const SizedBox(height: 22),

                  LayoutBuilder(
                    builder: (context, constraints) {
                      if (constraints.maxWidth >= 900) {
                        return Row(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Expanded(
                              flex: 5,
                              child: _buildStartupHealth(context),
                            ),
                            const SizedBox(width: 18),
                            Expanded(
                              flex: 7,
                              child: _buildMarketOpportunity(context),
                            ),
                          ],
                        );
                      }

                      return Column(
                        children: [
                          _buildStartupHealth(context),
                          const SizedBox(height: 18),
                          _buildMarketOpportunity(context),
                        ],
                      );
                    },
                  ),

                  const SizedBox(height: 22),

                  LayoutBuilder(
                    builder: (context, constraints) {
                      if (constraints.maxWidth >= 900) {
                        return Row(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Expanded(
                              child: _buildCompetitiveLandscape(context),
                            ),
                            const SizedBox(width: 18),
                            Expanded(
                              child: _buildAiInsights(context),
                            ),
                          ],
                        );
                      }

                      return Column(
                        children: [
                          _buildCompetitiveLandscape(context),
                          const SizedBox(height: 18),
                          _buildAiInsights(context),
                        ],
                      );
                    },
                  ),

                  const SizedBox(height: 22),

                  _buildExecutionProgress(context),
                  const SizedBox(height: 22),

                  _buildQuickActions(context),
                  const SizedBox(height: 22),

                  _buildRecentActivity(context),

                  const SizedBox(height: 35),

                  Center(
                    child: Text(
                      'VentureIQ • AI-Powered Startup Intelligence',
                      style: theme.textTheme.bodySmall?.copyWith(
                        color: isDark ? Colors.white54 : Colors.black45,
                      ),
                    ),
                  ),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }

  Widget _buildWelcomeHero(BuildContext context) {
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.all(26),
      decoration: BoxDecoration(
        gradient: const LinearGradient(
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
          colors: [
            Color(0xFFF3D27A),
            Color(0xFFD4A017),
          ],
        ),
        borderRadius: BorderRadius.circular(24),
        boxShadow: [
          BoxShadow(
            color: const Color(0xFFD4A017).withValues(alpha: 0.18),
            blurRadius: 25,
            offset: const Offset(0, 10),
          ),
        ],
      ),
      child: LayoutBuilder(
        builder: (context, constraints) {
          final narrow = constraints.maxWidth < 650;

          final textSection = Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                'Good to see you, ${getUserName()} 👋',
                style: const TextStyle(
                  color: Colors.white,
                  fontSize: 26,
                  fontWeight: FontWeight.bold,
                ),
              ),
              const SizedBox(height: 9),
              const Text(
                'Your startup intelligence dashboard',
                style: TextStyle(
                  color: Colors.white,
                  fontSize: 15,
                ),
              ),
              const SizedBox(height: 18),
              Container(
                padding: const EdgeInsets.symmetric(
                  horizontal: 12,
                  vertical: 7,
                ),
                decoration: BoxDecoration(
                  color: Colors.white.withValues(alpha: 0.18),
                  borderRadius: BorderRadius.circular(30),
                ),
                child: const Row(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    Icon(
                      Icons.circle,
                      color: Colors.white,
                      size: 9,
                    ),
                    SizedBox(width: 7),
                    Text(
                      'AI systems online',
                      style: TextStyle(
                        color: Colors.white,
                        fontWeight: FontWeight.w600,
                        fontSize: 12,
                      ),
                    ),
                  ],
                ),
              ),
            ],
          );

          final actionSection = Column(
            crossAxisAlignment: CrossAxisAlignment.end,
            children: [
              Container(
                width: 92,
                height: 92,
                decoration: BoxDecoration(
                  shape: BoxShape.circle,
                  color: Colors.white.withValues(alpha: 0.16),
                  border: Border.all(
                    color: Colors.white.withValues(alpha: 0.45),
                    width: 2,
                  ),
                ),
                child: const Icon(
                  Icons.insights_rounded,
                  color: Colors.white,
                  size: 42,
                ),
              ),
              const SizedBox(height: 15),
              FilledButton.icon(
                onPressed: () {},
                style: FilledButton.styleFrom(
                  backgroundColor: Colors.white,
                  foregroundColor: const Color(0xFF9B7200),
                  padding: const EdgeInsets.symmetric(
                    horizontal: 17,
                    vertical: 12,
                  ),
                ),
                icon: const Icon(Icons.auto_awesome, size: 17),
                label: const Text('Analyze Idea'),
              ),
            ],
          );

          if (narrow) {
            return Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                textSection,
                const SizedBox(height: 25),
                Align(
                  alignment: Alignment.center,
                  child: actionSection,
                ),
              ],
            );
          }

          return Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Flexible(child: textSection),
              actionSection,
            ],
          );
        },
      ),
    );
  }

  Widget _buildKpiGrid(BuildContext context) {
    return LayoutBuilder(
      builder: (context, constraints) {
        final width = constraints.maxWidth;

        int columns;

        if (width >= 950) {
          columns = 4;
        } else if (width >= 600) {
          columns = 2;
        } else {
          columns = 1;
        }

        const gap = 14.0;
        final cardWidth =
            (width - ((columns - 1) * gap)) / columns;

        final cards = [
          _KpiData(
            icon: Icons.verified_rounded,
            title: 'Startup Score',
            value: '82',
            suffix: '/100',
            change: '+6.4%',
          ),
          _KpiData(
            icon: Icons.trending_up_rounded,
            title: 'Market Opportunity',
            value: '78',
            suffix: '%',
            change: '+4.8%',
          ),
          _KpiData(
            icon: Icons.groups_rounded,
            title: 'Competitors',
            value: '24',
            suffix: '',
            change: '-3.2%',
          ),
          _KpiData(
            icon: Icons.task_alt_rounded,
            title: 'Execution Progress',
            value: '64',
            suffix: '%',
            change: '+12%',
          ),
        ];

        return Wrap(
          spacing: gap,
          runSpacing: gap,
          children: cards.map((card) {
            return SizedBox(
              width: cardWidth,
              child: _buildKpiCard(context, card),
            );
          }).toList(),
        );
      },
    );
  }

  Widget _buildKpiCard(
    BuildContext context,
    _KpiData data,
  ) {
    return _DashboardCard(
      child: Row(
        children: [
          Container(
            width: 48,
            height: 48,
            decoration: BoxDecoration(
              color: const Color(0xFFD4A017).withValues(alpha: 0.12),
              borderRadius: BorderRadius.circular(14),
            ),
            child: Icon(
              data.icon,
              color: const Color(0xFFD4A017),
              size: 24,
            ),
          ),
          const SizedBox(width: 13),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  data.title,
                  style: Theme.of(context).textTheme.bodySmall,
                ),
                const SizedBox(height: 5),
                RichText(
                  text: TextSpan(
                    style: Theme.of(context)
                        .textTheme
                        .titleLarge
                        ?.copyWith(
                          fontWeight: FontWeight.bold,
                        ),
                    children: [
                      TextSpan(text: data.value),
                      TextSpan(
                        text: data.suffix,
                        style: const TextStyle(
                          fontSize: 13,
                          fontWeight: FontWeight.normal,
                        ),
                      ),
                    ],
                  ),
                ),
                const SizedBox(height: 3),
                Text(
                  data.change,
                  style: const TextStyle(
                    color: Color(0xFF2E8B57),
                    fontSize: 11,
                    fontWeight: FontWeight.w600,
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildStartupHealth(BuildContext context) {
    return _DashboardCard(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          _sectionHeader(
            context,
            'Startup Health',
            'Overall readiness',
            Icons.favorite_rounded,
          ),
          const SizedBox(height: 22),
          Center(
            child: SizedBox(
              width: 190,
              height: 190,
              child: CustomPaint(
                painter: _ScorePainter(
                  score: 0.82,
                  backgroundColor:
                      Theme.of(context).brightness == Brightness.dark
                          ? Colors.white12
                          : Colors.black12,
                  foregroundColor: const Color(0xFFD4A017),
                ),
                child: const Center(
                  child: Column(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      Text(
                        '82',
                        style: TextStyle(
                          fontSize: 42,
                          fontWeight: FontWeight.bold,
                        ),
                      ),
                      Text(
                        'Excellent',
                        style: TextStyle(
                          color: Color(0xFFD4A017),
                          fontWeight: FontWeight.w600,
                        ),
                      ),
                    ],
                  ),
                ),
              ),
            ),
          ),
          const SizedBox(height: 22),
          _healthRow(context, 'Idea Validation', 0.91),
          _healthRow(context, 'Market Potential', 0.82),
          _healthRow(context, 'Competition', 0.74),
          _healthRow(context, 'Execution Readiness', 0.69),
        ],
      ),
    );
  }

  Widget _healthRow(
    BuildContext context,
    String title,
    double value,
  ) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 13),
      child: Row(
        children: [
          SizedBox(
            width: 125,
            child: Text(
              title,
              style: Theme.of(context).textTheme.bodySmall,
            ),
          ),
          Expanded(
            child: ClipRRect(
              borderRadius: BorderRadius.circular(20),
              child: LinearProgressIndicator(
                value: value,
                minHeight: 7,
                backgroundColor: Colors.grey.withValues(alpha: 0.14),
                valueColor: const AlwaysStoppedAnimation(
                  Color(0xFFD4A017),
                ),
              ),
            ),
          ),
          const SizedBox(width: 10),
          Text(
            '${(value * 100).round()}%',
            style: const TextStyle(
              fontWeight: FontWeight.w600,
              fontSize: 12,
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildMarketOpportunity(BuildContext context) {
    return _DashboardCard(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          _sectionHeader(
            context,
            'Market Opportunity',
            'Illustrative market trend',
            Icons.show_chart_rounded,
          ),
          const SizedBox(height: 18),
          SizedBox(
            height: 245,
            child: CustomPaint(
              painter: _LineChartPainter(
                lineColor: const Color(0xFFD4A017),
                gridColor: Theme.of(context).brightness ==
                        Brightness.dark
                    ? Colors.white12
                    : Colors.black12,
              ),
              child: const SizedBox.expand(),
            ),
          ),
          const SizedBox(height: 10),
          const Row(
            mainAxisAlignment: MainAxisAlignment.spaceAround,
            children: [
              Text('Jan'),
              Text('Feb'),
              Text('Mar'),
              Text('Apr'),
              Text('May'),
              Text('Jun'),
            ],
          ),
        ],
      ),
    );
  }

  Widget _buildCompetitiveLandscape(BuildContext context) {
    return _DashboardCard(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          _sectionHeader(
            context,
            'Competitive Landscape',
            'Market positioning',
            Icons.hub_rounded,
          ),
          const SizedBox(height: 18),
          SizedBox(
            height: 300,
            child: CustomPaint(
              painter: _CompetitivePainter(
                gridColor: Theme.of(context).brightness ==
                        Brightness.dark
                    ? Colors.white12
                    : Colors.black12,
              ),
              child: const SizedBox.expand(),
            ),
          ),
          const SizedBox(height: 10),
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Text(
                'Low differentiation',
                style: Theme.of(context).textTheme.bodySmall,
              ),
              Text(
                'High differentiation',
                style: Theme.of(context).textTheme.bodySmall,
              ),
            ],
          ),
        ],
      ),
    );
  }

  Widget _buildAiInsights(BuildContext context) {
    return _DashboardCard(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          _sectionHeader(
            context,
            'AI Insights',
            'Latest recommendations',
            Icons.auto_awesome_rounded,
          ),
          const SizedBox(height: 17),
          _insightCard(
            context,
            Icons.lightbulb_outline_rounded,
            'Strong market opportunity',
            'Your target market shows promising growth potential.',
          ),
          _insightCard(
            context,
            Icons.warning_amber_rounded,
            'Competition needs attention',
            'Three competitors have recently expanded their offerings.',
          ),
          _insightCard(
            context,
            Icons.rocket_launch_outlined,
            'Execution momentum is strong',
            'Your current roadmap is progressing above the expected pace.',
          ),
        ],
      ),
    );
  }

  Widget _insightCard(
    BuildContext context,
    IconData icon,
    String title,
    String description,
  ) {
    return Container(
      margin: const EdgeInsets.only(bottom: 12),
      padding: const EdgeInsets.all(14),
      decoration: BoxDecoration(
        color: const Color(0xFFD4A017).withValues(alpha: 0.07),
        borderRadius: BorderRadius.circular(15),
        border: Border.all(
          color: const Color(0xFFD4A017).withValues(alpha: 0.12),
        ),
      ),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Container(
            width: 38,
            height: 38,
            decoration: BoxDecoration(
              color: const Color(0xFFD4A017).withValues(alpha: 0.13),
              shape: BoxShape.circle,
            ),
            child: Icon(
              icon,
              color: const Color(0xFFD4A017),
              size: 19,
            ),
          ),
          const SizedBox(width: 12),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  title,
                  style: const TextStyle(
                    fontWeight: FontWeight.w700,
                    fontSize: 13,
                  ),
                ),
                const SizedBox(height: 5),
                Text(
                  description,
                  style: Theme.of(context).textTheme.bodySmall,
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildExecutionProgress(BuildContext context) {
    return _DashboardCard(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          _sectionHeader(
            context,
            'Execution Progress',
            'Startup journey',
            Icons.timeline_rounded,
          ),
          const SizedBox(height: 24),
          LayoutBuilder(
            builder: (context, constraints) {
              final steps = [
                ('Idea', true),
                ('Validation', true),
                ('Market', true),
                ('MVP', false),
                ('Launch', false),
              ];

              return Row(
                children: List.generate(
                  steps.length,
                  (index) {
                    final step = steps[index];

                    return Expanded(
                      child: Row(
                        children: [
                          Column(
                            children: [
                              Container(
                                width: 38,
                                height: 38,
                                decoration: BoxDecoration(
                                  shape: BoxShape.circle,
                                  color: step.$2
                                      ? const Color(0xFFD4A017)
                                      : Colors.grey.withValues(alpha: 0.18),
                                ),
                                child: Icon(
                                  step.$2
                                      ? Icons.check
                                      : Icons.lock_outline,
                                  size: 18,
                                  color: step.$2
                                      ? Colors.white
                                      : Colors.grey,
                                ),
                              ),
                              const SizedBox(height: 8),
                              Text(
                                step.$1,
                                style: TextStyle(
                                  fontSize: 11,
                                  fontWeight: step.$2
                                      ? FontWeight.w600
                                      : FontWeight.normal,
                                ),
                              ),
                            ],
                          ),
                          if (index != steps.length - 1)
                            Expanded(
                              child: Container(
                                height: 3,
                                margin: const EdgeInsets.only(
                                  bottom: 27,
                                ),
                                color: step.$2
                                    ? const Color(0xFFD4A017)
                                    : Colors.grey.withValues(alpha: 0.18),
                              ),
                            ),
                        ],
                      ),
                    );
                  },
                ),
              );
            },
          ),
        ],
      ),
    );
  }

  Widget _buildQuickActions(BuildContext context) {
    return _DashboardCard(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          _sectionHeader(
            context,
            'Quick Actions',
            'Explore VentureIQ tools',
            Icons.grid_view_rounded,
          ),
          const SizedBox(height: 17),
          LayoutBuilder(
            builder: (context, constraints) {
              final width = constraints.maxWidth;
              final columns = width >= 900
                  ? 6
                  : width >= 600
                      ? 3
                      : 2;

              const gap = 12.0;
              final itemWidth =
                  (width - ((columns - 1) * gap)) / columns;

              final actions = [
                ('Validate Idea', Icons.fact_check_outlined),
                ('Market Intel', Icons.insights_outlined),
                ('Competitors', Icons.groups_outlined),
                ('Viability', Icons.speed_outlined),
                ('Roadmap', Icons.route_outlined),
                ('Strategy', Icons.psychology_outlined),
              ];

              return Wrap(
                spacing: gap,
                runSpacing: gap,
                children: actions.map((action) {
                  return SizedBox(
                    width: itemWidth,
                    child: InkWell(
                      borderRadius: BorderRadius.circular(16),

                      // Viability button now opens the
                      // Startup Viability screen.
                      onTap: () {
                        if (action.$1 == 'Viability') {
                          Navigator.pushNamed(
                            context,
                            '/viability',
                          );
                        }
                      },

                      child: Container(
                        padding: const EdgeInsets.symmetric(
                          vertical: 17,
                          horizontal: 10,
                        ),
                        decoration: BoxDecoration(
                          color: const Color(0xFFD4A017)
                              .withValues(alpha: 0.06),
                          borderRadius: BorderRadius.circular(16),
                          border: Border.all(
                            color: const Color(0xFFD4A017)
                                .withValues(alpha: 0.12),
                          ),
                        ),
                        child: Column(
                          children: [
                            Icon(
                              action.$2,
                              color: const Color(0xFFD4A017),
                              size: 25,
                            ),
                            const SizedBox(height: 9),
                            Text(
                              action.$1,
                              textAlign: TextAlign.center,
                              style: const TextStyle(
                                fontSize: 11,
                                fontWeight: FontWeight.w600,
                              ),
                            ),
                          ],
                        ),
                      ),
                    ),
                  );
                }).toList(),
              );
            },
          ),
        ],
      ),
    );
  }

  Widget _buildRecentActivity(BuildContext context) {
    return _DashboardCard(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          _sectionHeader(
            context,
            'Recent Activity',
            'Latest startup updates',
            Icons.history_rounded,
          ),
          const SizedBox(height: 16),
          _activityRow(
            context,
            Icons.auto_awesome,
            'AI validation completed',
            'Startup idea analysis was updated',
            '2h ago',
          ),
          _activityRow(
            context,
            Icons.trending_up,
            'Market intelligence refreshed',
            'Latest market indicators are available',
            '5h ago',
          ),
          _activityRow(
            context,
            Icons.route,
            'Roadmap updated',
            'MVP execution milestone was added',
            'Yesterday',
          ),
          _activityRow(
            context,
            Icons.insights,
            'Strategic insight generated',
            'New recommendation available',
            '2 days ago',
          ),
        ],
      ),
    );
  }

  Widget _activityRow(
    BuildContext context,
    IconData icon,
    String title,
    String description,
    String time,
  ) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 16),
      child: Row(
        children: [
          Container(
            width: 42,
            height: 42,
            decoration: BoxDecoration(
              color: const Color(0xFFD4A017).withValues(alpha: 0.10),
              shape: BoxShape.circle,
            ),
            child: Icon(
              icon,
              color: const Color(0xFFD4A017),
              size: 20,
            ),
          ),
          const SizedBox(width: 13),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  title,
                  style: const TextStyle(
                    fontWeight: FontWeight.w600,
                    fontSize: 13,
                  ),
                ),
                const SizedBox(height: 3),
                Text(
                  description,
                  style: Theme.of(context).textTheme.bodySmall,
                ),
              ],
            ),
          ),
          Text(
            time,
            style: Theme.of(context).textTheme.bodySmall?.copyWith(
                  fontSize: 10,
                ),
          ),
        ],
      ),
    );
  }

  Widget _sectionHeader(
    BuildContext context,
    String title,
    String subtitle,
    IconData icon,
  ) {
    return Row(
      children: [
        Container(
          width: 38,
          height: 38,
          decoration: BoxDecoration(
            color: const Color(0xFFD4A017).withValues(alpha: 0.11),
            borderRadius: BorderRadius.circular(11),
          ),
          child: Icon(
            icon,
            color: const Color(0xFFD4A017),
            size: 20,
          ),
        ),
        const SizedBox(width: 11),
        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                title,
                style: const TextStyle(
                  fontWeight: FontWeight.bold,
                  fontSize: 16,
                ),
              ),
              const SizedBox(height: 2),
              Text(
                subtitle,
                style: Theme.of(context).textTheme.bodySmall,
              ),
            ],
          ),
        ),
        Icon(
          Icons.more_horiz,
          color: Theme.of(context).brightness == Brightness.dark
              ? Colors.white54
              : Colors.black38,
        ),
      ],
    );
  }
}

class _DashboardCard extends StatelessWidget {
  final Widget child;

  const _DashboardCard({
    required this.child,
  });

  @override
  Widget build(BuildContext context) {
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(20),
        child: child,
      ),
    );
  }
}

class _KpiData {
  final IconData icon;
  final String title;
  final String value;
  final String suffix;
  final String change;

  const _KpiData({
    required this.icon,
    required this.title,
    required this.value,
    required this.suffix,
    required this.change,
  });
}

class _ScorePainter extends CustomPainter {
  final double score;
  final Color backgroundColor;
  final Color foregroundColor;

  _ScorePainter({
    required this.score,
    required this.backgroundColor,
    required this.foregroundColor,
  });

  @override
  void paint(Canvas canvas, Size size) {
    final center = Offset(
      size.width / 2,
      size.height / 2,
    );

    final radius = size.width / 2 - 14;

    final backgroundPaint = Paint()
      ..style = PaintingStyle.stroke
      ..strokeWidth = 15
      ..strokeCap = StrokeCap.round
      ..color = backgroundColor;

    final foregroundPaint = Paint()
      ..style = PaintingStyle.stroke
      ..strokeWidth = 15
      ..strokeCap = StrokeCap.round
      ..color = foregroundColor;

    canvas.drawCircle(
      center,
      radius,
      backgroundPaint,
    );

    canvas.drawArc(
      Rect.fromCircle(
        center: center,
        radius: radius,
      ),
      -math.pi / 2,
      math.pi * 2 * score,
      false,
      foregroundPaint,
    );
  }

  @override
  bool shouldRepaint(covariant _ScorePainter oldDelegate) {
    return oldDelegate.score != score;
  }
}

class _LineChartPainter extends CustomPainter {
  final Color lineColor;
  final Color gridColor;

  _LineChartPainter({
    required this.lineColor,
    required this.gridColor,
  });

  @override
  void paint(Canvas canvas, Size size) {
    final gridPaint = Paint()
      ..color = gridColor
      ..strokeWidth = 1;

    for (int i = 0; i <= 4; i++) {
      final y = size.height * i / 4;

      canvas.drawLine(
        Offset(0, y),
        Offset(size.width, y),
        gridPaint,
      );
    }

    final points = [
      const Offset(0.00, 0.76),
      const Offset(0.18, 0.65),
      const Offset(0.36, 0.69),
      const Offset(0.54, 0.43),
      const Offset(0.72, 0.31),
      const Offset(0.90, 0.17),
      const Offset(1.00, 0.11),
    ];

    final path = Path();

    for (int i = 0; i < points.length; i++) {
      final x = points[i].dx * size.width;
      final y = points[i].dy * size.height;

      if (i == 0) {
        path.moveTo(x, y);
      } else {
        path.lineTo(x, y);
      }
    }

    final linePaint = Paint()
      ..color = lineColor
      ..strokeWidth = 4
      ..style = PaintingStyle.stroke
      ..strokeCap = StrokeCap.round
      ..strokeJoin = StrokeJoin.round;

    canvas.drawPath(path, linePaint);

    final fillPath = Path.from(path)
      ..lineTo(size.width, size.height)
      ..lineTo(0, size.height)
      ..close();

    final fillPaint = Paint()
      ..color = lineColor.withValues(alpha: 0.10)
      ..style = PaintingStyle.fill;

    canvas.drawPath(fillPath, fillPaint);

    final pointPaint = Paint()
      ..color = lineColor
      ..style = PaintingStyle.fill;

    for (final point in points) {
      canvas.drawCircle(
        Offset(
          point.dx * size.width,
          point.dy * size.height,
        ),
        4,
        pointPaint,
      );
    }
  }

  @override
  bool shouldRepaint(covariant _LineChartPainter oldDelegate) {
    return false;
  }
}

class _CompetitivePainter extends CustomPainter {
  final Color gridColor;

  _CompetitivePainter({
    required this.gridColor,
  });

  @override
  void paint(Canvas canvas, Size size) {
    final centerX = size.width / 2;
    final centerY = size.height / 2;

    final gridPaint = Paint()
      ..color = gridColor
      ..strokeWidth = 1;

    canvas.drawLine(
      Offset(centerX, 0),
      Offset(centerX, size.height),
      gridPaint,
    );

    canvas.drawLine(
      Offset(0, centerY),
      Offset(size.width, centerY),
      gridPaint,
    );

    final competitors = [
      const Offset(0.23, 0.28),
      const Offset(0.67, 0.23),
      const Offset(0.75, 0.70),
      const Offset(0.35, 0.73),
    ];

    final competitorPaint = Paint()
      ..color = Colors.grey
      ..style = PaintingStyle.fill;

    for (final point in competitors) {
      canvas.drawCircle(
        Offset(
          point.dx * size.width,
          point.dy * size.height,
        ),
        9,
        competitorPaint,
      );
    }

    final venturePaint = Paint()
      ..color = const Color(0xFFD4A017)
      ..style = PaintingStyle.fill;

    final venturePoint = Offset(
      size.width * 0.69,
      size.height * 0.42,
    );

    canvas.drawCircle(
      venturePoint,
      15,
      venturePaint,
    );

    final innerPaint = Paint()
      ..color = Colors.white
      ..style = PaintingStyle.fill;

    canvas.drawCircle(
      venturePoint,
      5,
      innerPaint,
    );

    final textPainter = TextPainter(
      text: const TextSpan(
        text: 'VentureIQ',
        style: TextStyle(
          color: Color(0xFFD4A017),
          fontWeight: FontWeight.bold,
          fontSize: 12,
        ),
      ),
      textDirection: TextDirection.ltr,
    );

    textPainter.layout();

    textPainter.paint(
      canvas,
      venturePoint + const Offset(19, -8),
    );
  }

  @override
  bool shouldRepaint(covariant _CompetitivePainter oldDelegate) {
    return false;
  }
}