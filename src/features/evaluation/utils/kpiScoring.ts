export interface KpiScoreResult {
    ratio: number;
    grade: string;
    score: number;
    autoScore: number;
}

export const KPI_GRADES = {
    S: { minRatio: 120, score: 100, label: 'S' },
    A: { minRatio: 100, score: 85, label: 'A' }, // Using 85 as representative for A (or check preset)
    B: { minRatio: 80, score: 70, label: 'B' },
    C: { minRatio: 60, score: 50, label: 'C' },
    D: { minRatio: 0, score: 30, label: 'D' },
};

export const calculateKpiScore = (
    target: number,
    actual: number,
    scoringMap?: { grade: string; score?: number }[] | null,
    scoringType?: '5grade' | '5point' | '10point' | '100point' | '3level' | 'likert5'
): KpiScoreResult => {
    if (target <= 0) {
        return { ratio: 0, grade: '', score: 0, autoScore: 0 };
    }

    const ratio = (actual / target) * 100;

    let grade = 'D'; // Default
    if (ratio >= 120) grade = 'S';
    else if (ratio >= 100) grade = 'A';
    else if (ratio >= 80) grade = 'B';
    else if (ratio >= 60) grade = 'C';

    const normalizedMap = Array.isArray(scoringMap) ? scoringMap : [];
    const hasLetterGrades = normalizedMap.some((entry) => ['S', 'A', 'B', 'C', 'D'].includes(entry.grade));
    const hasNumericGrades = normalizedMap.some((entry) => ['5', '4', '3', '2', '1'].includes(entry.grade));

    const letterDefaults: Record<string, number> = {
        S: 100,
        A: 80,
        B: 60,
        C: 40,
        D: 20,
    };
    const numericDefaults: Record<string, number> = {
        S: 5,
        A: 4,
        B: 3,
        C: 2,
        D: 1,
    };

    let score: number;
    if (hasLetterGrades) {
        const matchedScoring = normalizedMap.find((entry) => entry.grade === grade);
        score =
            (typeof matchedScoring?.score === 'number' ? matchedScoring.score : undefined) ?? letterDefaults[grade];
    } else if (hasNumericGrades || scoringType === '5point') {
        const numericGrade = numericDefaults[grade];
        const matchedScoring = normalizedMap.find((entry) => entry.grade === String(numericGrade));
        score = (typeof matchedScoring?.score === 'number' ? matchedScoring.score : undefined) ?? numericGrade;
    } else if (scoringType === '100point') {
        score = Math.min(100, Math.max(0, Math.round(ratio)));
    } else {
        score = letterDefaults[grade];
    }

    return {
        ratio,
        grade,
        score,
        autoScore: score,
    };
};
