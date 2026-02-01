import { describe, expect, it } from 'vitest';
import { calculateKpiScore } from './kpiScoring';

describe('calculateKpiScore', () => {
    it('uses letter grade scoring map when provided', () => {
        const scoringMap = [
            { grade: 'S', score: 100 },
            { grade: 'A', score: 80 },
            { grade: 'B', score: 60 },
            { grade: 'C', score: 40 },
            { grade: 'D', score: 20 },
        ];

        const result = calculateKpiScore(100, 120, scoringMap, '5grade');

        expect(result.grade).toBe('S');
        expect(result.score).toBe(100);
        expect(result.ratio).toBe(120);
    });

    it('maps KPI grade to 5-point scale when scoringType is 5point', () => {
        const scoringMap = [
            { grade: '5', score: 5 },
            { grade: '4', score: 4 },
            { grade: '3', score: 3 },
            { grade: '2', score: 2 },
            { grade: '1', score: 1 },
        ];

        const result = calculateKpiScore(100, 80, scoringMap, '5point');

        expect(result.grade).toBe('B');
        expect(result.score).toBe(3);
    });

    it('uses ratio as score when scoringType is 100point', () => {
        const result = calculateKpiScore(200, 50, [], '100point');

        expect(result.grade).toBe('D');
        expect(result.score).toBe(25);
        expect(result.ratio).toBe(25);
    });
});
