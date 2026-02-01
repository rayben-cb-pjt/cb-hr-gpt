import { useCallback } from 'react';
import { AnnualEvaluationSummary, EvaluationItem, MonthlyEvaluationStatus } from '../../constants/types';

export const useScoreCalculator = () => {
    /**
     * Calculates the score for a single evaluation item
     * Converts various scales (5point, 100point) to a normalized score if needed
     * Currently assumes direct score input or simple mapping
     */
    const calculateItemScore = useCallback((item: EvaluationItem, rawScore: number): number => {
        const weight = item.weight || 0;
        let scale = '5point'; // Default

        if (item.scoring && !Array.isArray(item.scoring) && 'scale' in item.scoring) {
            scale = item.scoring.scale;
        } else if (item.scoringType) {
            // fallback to scoringType if available
            scale = item.scoringType;
        }

        let ratio = 0;
        switch (scale) {
            case '5point':
                ratio = rawScore / 5;
                break;
            case '100point':
                ratio = rawScore / 100;
                break;
            case 'yesno': // Assuming 1 = Yes (100%), 0 = No (0%)
            case 'passfail': // Assuming 1 = Pass (100%), 0 = Fail (0%)
                ratio = rawScore;
                break;
            default:
                // Default fallback to 5point if unknown
                ratio = rawScore / 5;
        }

        // Clamp ratio between 0 and 1 just in case
        ratio = Math.max(0, Math.min(1, ratio));

        return Number((ratio * weight).toFixed(2));
    }, []);

    /**
     * Calculates the total score for a category (Qualitative or Quantitative)
     * based on its weight configuration.
     */
    const calculateCategoryScore = useCallback((items: { id: number; score: number }[]): number => {
        if (!items.length) return 0;
        return items.reduce((sum, item) => sum + item.score, 0);
    }, []);

    /**
     * Calculates the monthly total score based on category weights
     * Formula: (QualitativeSum / MaxQualitative * Weight) + (QuantitativeSum / MaxQuantitative * Weight)
     * *Note: This assumes the input scores are already normalized or the 'max' is known/implied.*
     *
     * Simpler approach for now:
     * Assume items within a category sum up to the category's weight (e.g., 70 points).
     */
    const calculateMonthlyTotal = useCallback(
        (
            qualitativeScore: number,
            quantitativeScore: number
            // In the future, we might need max possible scores here to normalize
        ): number => {
            return qualitativeScore + quantitativeScore;
        },
        []
    );

    /**
     * Calculates the 12-month average based on the "Hybrid" incomplete month handling.
     * - Excludes 'excluded' months (leave, not_applicable)
     * - Includes 'unsubmitted' months as 0 points (if that's the policy for warn-but-include)
     * - OR excludes them but marks flag
     *
     * Selected Policy: "Hybrid"
     * - Exclude: 'leave', 'absence', 'not_applicable'
     * - Include as 0 or Penalty: 'unsubmitted' -> User decision needed on exact penalty.
     *   Current Plan says: "Average applied but warning shown".
     *   Implementation: Exclude from denominator? Re-reading plan:
     *   "미제출 선택 시: 평균 적용하되 경고 표시" -> This is ambiguous.
     *   "평균 적용" usually means "Include in average". If score is 0, it lowers average drastically.
     *   "평균에서 제외" is Option A.
     *   Option C says: "기본: 평균에서 제외... 미제출 시: 평균 적용".
     *   So 'unsubmitted' counts as valid month with score (likely 0 or what was saved).
     */
    const calculateAnnualAverage = useCallback(
        (monthlyEvaluations: MonthlyEvaluationStatus[]): AnnualEvaluationSummary => {
            const validMonths = monthlyEvaluations.filter((m) => {
                // include 'completed'
                if (m.status === 'completed') return true;

                // include 'excluded' ONLY if reason is 'unsubmitted' (Hybrid policy)
                if (m.status === 'excluded' && m.exclusionReason === 'unsubmitted') return true;

                return false;
            });

            if (validMonths.length === 0) {
                return {
                    year: new Date().getFullYear(),
                    monthlyEvaluations,
                    averageScore: 0,
                    totalMonthsIncluded: 0,
                    finalGrade: 'N/A',
                };
            }

            const totalSum = validMonths.reduce((sum, m) => sum + m.totalScore, 0);
            const average = totalSum / validMonths.length;

            return {
                year: new Date().getFullYear(),
                monthlyEvaluations,
                averageScore: Number(average.toFixed(2)), // Keep 2 decimal places
                totalMonthsIncluded: validMonths.length,
                finalGrade: calculateGrade(average),
            };
        },
        []
    );

    const calculateGrade = (score: number): string => {
        if (score >= 90) return 'S';
        if (score >= 80) return 'A';
        if (score >= 70) return 'B';
        if (score >= 60) return 'C';
        return 'D';
    };

    return {
        calculateItemScore,
        calculateCategoryScore,
        calculateMonthlyTotal,
        calculateAnnualAverage,
    };
};
