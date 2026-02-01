import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createCampaignRequest } from './firestoreEvaluationCampaigns';
import type { EvaluationAssignment, EvaluationCampaign } from './firestoreEvaluationTypes';
import type { EvaluationTemplate } from '../../constants';

const firestoreMocks = vi.hoisted(() => {
    let docCounter = 0;
    const batchSet = vi.fn();
    const batchCommit = vi.fn();
    const batch = { set: batchSet, commit: batchCommit };

    const collection = vi.fn((_db: unknown, path: string) => ({ path }));
    const doc = vi.fn((_ref: unknown) => ({ id: `doc-${++docCounter}` }));
    const getDocs = vi.fn();
    const getDoc = vi.fn();
    const orderBy = vi.fn();
    const query = vi.fn();
    const serverTimestamp = vi.fn(() => 'server-timestamp');
    const updateDoc = vi.fn();
    const where = vi.fn();
    const writeBatch = vi.fn(() => batch);

    const reset = () => {
        docCounter = 0;
        batchSet.mockClear();
        batchCommit.mockClear();
        collection.mockClear();
        doc.mockClear();
        getDocs.mockClear();
        getDoc.mockClear();
        orderBy.mockClear();
        query.mockClear();
        serverTimestamp.mockClear();
        updateDoc.mockClear();
        where.mockClear();
        writeBatch.mockClear();
    };

    return {
        batchCommit,
        collection,
        doc,
        getDoc,
        getDocs,
        orderBy,
        query,
        reset,
        serverTimestamp,
        updateDoc,
        where,
        writeBatch,
    };
});

vi.mock('firebase/firestore', () => ({
    collection: firestoreMocks.collection,
    doc: firestoreMocks.doc,
    getDoc: firestoreMocks.getDoc,
    getDocs: firestoreMocks.getDocs,
    orderBy: firestoreMocks.orderBy,
    query: firestoreMocks.query,
    serverTimestamp: firestoreMocks.serverTimestamp,
    updateDoc: firestoreMocks.updateDoc,
    where: firestoreMocks.where,
    writeBatch: firestoreMocks.writeBatch,
}));

vi.mock('../../firebase', () => ({
    db: { name: 'mock-db' },
}));

const templateSnapshot: EvaluationTemplate = {
    id: 1,
    name: 'Monthly KPI',
    type: 'KPI',
    category: '성과',
    lastUpdated: '2026-01-01',
    author: 'admin',
};

const baseCampaignData: Omit<EvaluationCampaign, 'id' | 'createdAt' | 'updatedAt' | 'status' | 'totalTargets'> = {
    title: '2026-01 KPI',
    type: 'KPI',
    period: '2026-01',
    recurringKey: 'template-1:2026-01',
    startDate: '2026-01-01',
    endDate: '2026-01-31',
    weights: {
        firstHalf: 40,
        secondHalf: 40,
        peer: 20,
    },
    templateSnapshot,
    createdBy: 'admin',
};

const baseAssignments: Omit<EvaluationAssignment, 'id' | 'campaignId' | 'status' | 'progress'>[] = [
    {
        evaluatorId: 'leader-1',
        evaluateeId: 'member-1',
        relation: 'LEADER',
        dueDate: '2026-01-31',
    },
];

describe('createCampaignRequest', () => {
    beforeEach(() => {
        firestoreMocks.reset();
    });

    it('returns existing campaign id when recurringKey is duplicated', async () => {
        firestoreMocks.getDocs.mockResolvedValueOnce({
            docs: [{ id: 'existing-campaign', data: () => ({ id: 'existing-campaign' }) }],
        });

        const result = await createCampaignRequest(baseCampaignData, baseAssignments);

        expect(result).toBe('existing-campaign');
        expect(firestoreMocks.writeBatch).not.toHaveBeenCalled();
    });

    it('creates a new campaign when no duplicate exists', async () => {
        firestoreMocks.getDocs.mockResolvedValueOnce({ docs: [] });

        const result = await createCampaignRequest(baseCampaignData, baseAssignments);

        expect(result).toBe('doc-1');
        expect(firestoreMocks.writeBatch).toHaveBeenCalledTimes(1);
        expect(firestoreMocks.batchCommit).toHaveBeenCalled();
    });
});
