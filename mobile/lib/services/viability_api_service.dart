import 'dart:convert';
import 'package:http/http.dart' as http;

class ViabilityApiService {
  // FastAPI backend
  static const String baseUrl = 'http://127.0.0.1:8000';

  static Future<Map<String, dynamic>> predictViability({
    required double ageFirstFundingYear,
    required double ageLastFundingYear,
    required double ageFirstMilestoneYear,
    required double ageLastMilestoneYear,
    required int relationships,
    required int fundingRounds,
    required double fundingTotalUsd,
    required int milestones,
    required String categoryCode,
    required int hasVC,
    required int hasAngel,
    required int hasRoundA,
    required int hasRoundB,
    required int hasRoundC,
    required int hasRoundD,
    required double avgParticipants,
    required int isTop500,
  }) async {
    final url = Uri.parse(
      '$baseUrl/api/viability/predict',
    );

    final body = {
      'age_first_funding_year': ageFirstFundingYear,
      'age_last_funding_year': ageLastFundingYear,
      'age_first_milestone_year': ageFirstMilestoneYear,
      'age_last_milestone_year': ageLastMilestoneYear,
      'relationships': relationships,
      'funding_rounds': fundingRounds,
      'funding_total_usd': fundingTotalUsd,
      'milestones': milestones,
      'category_code': categoryCode,
      'has_VC': hasVC,
      'has_angel': hasAngel,
      'has_roundA': hasRoundA,
      'has_roundB': hasRoundB,
      'has_roundC': hasRoundC,
      'has_roundD': hasRoundD,
      'avg_participants': avgParticipants,
      'is_top500': isTop500,
    };

    // ---------------------------------------------------------
    // 1. TRY FASTAPI BACKEND
    // ---------------------------------------------------------

    try {
      final response = await http
          .post(
            url,
            headers: {
              'Content-Type': 'application/json',
            },
            body: jsonEncode(body),
          )
          .timeout(
            const Duration(seconds: 8),
          );

      if (response.statusCode == 200) {
        final decoded = jsonDecode(response.body);

        if (decoded is Map<String, dynamic> &&
            decoded.containsKey('viability_score') &&
            decoded.containsKey('success_probability')) {
          return decoded;
        }
      }
    } catch (_) {
      // Backend unavailable.
      // Continue with local calculation.
    }

    // ---------------------------------------------------------
    // 2. LOCAL FALLBACK CALCULATION
    // ---------------------------------------------------------

    return _calculateLocalScore(
      ageFirstFundingYear: ageFirstFundingYear,
      ageLastFundingYear: ageLastFundingYear,
      ageFirstMilestoneYear: ageFirstMilestoneYear,
      ageLastMilestoneYear: ageLastMilestoneYear,
      relationships: relationships,
      fundingRounds: fundingRounds,
      fundingTotalUsd: fundingTotalUsd,
      milestones: milestones,
      categoryCode: categoryCode,
      hasVC: hasVC,
      hasAngel: hasAngel,
      hasRoundA: hasRoundA,
      hasRoundB: hasRoundB,
      hasRoundC: hasRoundC,
      hasRoundD: hasRoundD,
      avgParticipants: avgParticipants,
      isTop500: isTop500,
    );
  }

  // =========================================================
  // LOCAL VIABILITY CALCULATION
  // =========================================================

  static Map<String, dynamic> _calculateLocalScore({
    required double ageFirstFundingYear,
    required double ageLastFundingYear,
    required double ageFirstMilestoneYear,
    required double ageLastMilestoneYear,
    required int relationships,
    required int fundingRounds,
    required double fundingTotalUsd,
    required int milestones,
    required String categoryCode,
    required int hasVC,
    required int hasAngel,
    required int hasRoundA,
    required int hasRoundB,
    required int hasRoundC,
    required int hasRoundD,
    required double avgParticipants,
    required int isTop500,
  }) {
    double score = 0;

    // ---------------------------------------------------------
    // FUNDING - 25 POINTS
    // ---------------------------------------------------------

    if (fundingTotalUsd >= 10000000) {
      score += 25;
    } else if (fundingTotalUsd >= 5000000) {
      score += 22;
    } else if (fundingTotalUsd >= 2500000) {
      score += 19;
    } else if (fundingTotalUsd >= 1000000) {
      score += 16;
    } else if (fundingTotalUsd >= 500000) {
      score += 12;
    } else if (fundingTotalUsd > 0) {
      score += 7;
    }

    // ---------------------------------------------------------
    // FUNDING ROUNDS - 10 POINTS
    // ---------------------------------------------------------

    score += (fundingRounds * 2.5).clamp(0, 10);

    // ---------------------------------------------------------
    // BUSINESS RELATIONSHIPS - 10 POINTS
    // ---------------------------------------------------------

    score += (relationships * 0.5).clamp(0, 10);

    // ---------------------------------------------------------
    // MILESTONES - 15 POINTS
    // ---------------------------------------------------------

    score += (milestones * 2.0).clamp(0, 15);

    // ---------------------------------------------------------
    // INVESTOR SUPPORT - 10 POINTS
    // ---------------------------------------------------------

    if (hasVC == 1) {
      score += 5;
    }

    if (hasAngel == 1) {
      score += 5;
    }

    // ---------------------------------------------------------
    // FUNDING STAGE - 10 POINTS
    // ---------------------------------------------------------

    if (hasRoundA == 1) {
      score += 2;
    }

    if (hasRoundB == 1) {
      score += 3;
    }

    if (hasRoundC == 1) {
      score += 3;
    }

    if (hasRoundD == 1) {
      score += 2;
    }

    // ---------------------------------------------------------
    // STARTUP RECOGNITION - 10 POINTS
    // ---------------------------------------------------------

    if (isTop500 == 1) {
      score += 10;
    }

    // ---------------------------------------------------------
    // FUNDING PARTICIPANTS - 5 POINTS
    // ---------------------------------------------------------

    if (avgParticipants >= 10) {
      score += 5;
    } else if (avgParticipants >= 5) {
      score += 4;
    } else if (avgParticipants >= 3) {
      score += 3;
    } else if (avgParticipants > 0) {
      score += 2;
    }

    // ---------------------------------------------------------
    // AGE / PROGRESS BONUS
    // ---------------------------------------------------------

    final fundingProgress =
        ageLastFundingYear - ageFirstFundingYear;

    final milestoneProgress =
        ageLastMilestoneYear - ageFirstMilestoneYear;

    if (fundingProgress > 0) {
      score += 2;
    }

    if (milestoneProgress > 0) {
      score += 2;
    }

    // ---------------------------------------------------------
    // CATEGORY BONUS
    // ---------------------------------------------------------

    if (categoryCode == 'enterprise' ||
        categoryCode == 'finance' ||
        categoryCode == 'health') {
      score += 1;
    }

    // Keep score between 0 and 100
    score = score.clamp(0, 100);

    // Estimated success probability
    final probability = (score / 100).clamp(0.0, 1.0);

    return {
      'viability_score': score,
      'success_probability': probability,
    };
  }
}