# Phase 2 (360 + Levels) Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Add a minimal level system and 360 weighting/breakdown without disrupting Phase 1 KPI flows.

**Architecture:** Store levels in Firestore (`levels` collection). Add `levelId` to members and `allowedLevels` to templates. Apply level filtering during campaign launch. Use existing `raterGroups` for 360 assignments and aggregate by role with weight re-normalization for missing groups.

**Tech Stack:** React, TypeScript, Firebase Firestore, Vitest.

---

### Task 1: Add level types and template constraints

**Files:**
- Modify: `src/constants/types.ts`
- Modify: `src/constants/mockData/teams.ts`
- Modify: `src/constants/mockData/templates.ts`

**Step 1: Add the types (no tests for types/mocks)**

```ts
export type LevelTrack = 'IC' | 'Manager';

export interface Level {
    id: string;
    track: LevelTrack;
    level: string;
    name: string;
    active: boolean;
}

export interface Member {
    // ...
    levelId?: string | null;
}

export interface EvaluationTemplate {
    // ...
    allowedLevels?: string[] | undefined;
}
```

**Step 2: Update mock data with `levelId` (sample values)**

```ts
members: [
  { id: 'mem_choimin', name: '최민', levelId: 'IC-L2', ... },
]
```

**Step 3: Update mock templates with `allowedLevels`**

```ts
{
  id: 1,
  name: 'Monthly KPI',
  allowedLevels: ['IC-L1', 'IC-L2', 'IC-L3'],
  // ...
}
```

---

### Task 2: Level filter helper + tests

**Files:**
- Create: `src/features/evaluation/utils/levelFilter.ts`
- Create: `src/features/evaluation/utils/levelFilter.test.ts`

**Step 1: Write the failing test**

```ts
import { describe, expect, it } from 'vitest';
import { filterMembersByLevels } from './levelFilter';

describe('filterMembersByLevels', () => {
  it('keeps members that match allowed levels, and keeps all when allowedLevels is empty', () => {
    const members = [
      { id: 'm1', levelId: 'IC-L1' },
      { id: 'm2', levelId: 'IC-L3' },
      { id: 'm3', levelId: undefined },
    ];

    const filtered = filterMembersByLevels(members, ['IC-L1', 'IC-L2']);
    expect(filtered.map((m) => m.id)).toEqual(['m1']);

    const all = filterMembersByLevels(members, []);
    expect(all).toHaveLength(3);
  });
});
```

**Step 2: Run test (expect FAIL)**

Run: `npm run test:run -- src/features/evaluation/utils/levelFilter.test.ts`
Expected: FAIL (function not found)

**Step 3: Implement helper**

```ts
export const filterMembersByLevels = <T extends { levelId?: string | null }>(
  members: T[],
  allowedLevels?: string[] | null
) => {
  if (!allowedLevels || allowedLevels.length === 0) return members;
  return members.filter((member) => member.levelId && allowedLevels.includes(member.levelId));
};
```

**Step 4: Run test (expect PASS)**

Run: `npm run test:run -- src/features/evaluation/utils/levelFilter.test.ts`
Expected: PASS

**Step 5: Commit**

```
git add src/features/evaluation/utils/levelFilter.ts src/features/evaluation/utils/levelFilter.test.ts
git commit -m "feat: add level filter helper"
```

---

### Task 3: Apply level filter during campaign launch

**Files:**
- Modify: `src/features/evaluation/createCampaignLaunch.ts`
- Modify: `src/features/evaluation/createCampaignUtils.ts` (if needed for helpers)
- Create: `src/features/evaluation/createCampaignLaunch.test.ts`

**Step 1: Write failing test**

```ts
import { describe, expect, it } from 'vitest';
import { buildLaunchData } from './createCampaignLaunch';

it('filters target members by allowedLevels', () => {
  const template = { id: 1, type: 'KPI', allowedLevels: ['IC-L1'] };
  // buildLaunchData with members having IC-L1 + IC-L2
  // expect assignments only for IC-L1
});
```

**Step 2: Run test (expect FAIL)**

Run: `npm run test:run -- src/features/evaluation/createCampaignLaunch.test.ts`
Expected: FAIL (no filtering)

**Step 3: Implement filtering**

```ts
const allowedLevels = template.allowedLevels;
const filteredTargets = filterMembersByLevels(targetMembers, allowedLevels);
// use filteredTargets instead of targetMembers below
```

**Step 4: Run test (expect PASS)**

Run: `npm run test:run -- src/features/evaluation/createCampaignLaunch.test.ts`
Expected: PASS

**Step 5: Commit**

```
git add src/features/evaluation/createCampaignLaunch.ts src/features/evaluation/createCampaignLaunch.test.ts
git commit -m "feat: filter campaign targets by level"
```

---

### Task 4: Level management settings UI + Firestore hook

**Files:**
- Create: `src/hooks/settings/firestoreLevels.ts`
- Create: `src/hooks/settings/useFirestoreLevels.ts`
- Create: `src/pages/settings/LevelSettings.tsx`
- Modify: `src/pages/SettingsPage.tsx`

**Step 1: Write failing hook test**

```ts
import { describe, expect, it, vi } from 'vitest';
import { fetchLevelsRequest } from './firestoreLevels';

it('returns normalized levels', async () => {
  // mock getDocs -> returns levels
  // expect fetchLevelsRequest() to return array
});
```

**Step 2: Run test (expect FAIL)**

Run: `npm run test:run -- src/hooks/settings/firestoreLevels.test.ts`
Expected: FAIL (module not found)

**Step 3: Implement Firestore API**

```ts
export const fetchLevelsRequest = async () => {
  const q = query(collection(db, 'levels'), orderBy('track', 'asc'));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((docSnap) => docSnap.data() as Level);
};
```

**Step 4: Implement hook**

```ts
export const useFirestoreLevels = () => {
  const [levels, setLevels] = useState<Level[]>([]);
  const fetchLevels = useCallback(async () => {
    const data = await fetchLevelsRequest();
    setLevels(data);
  }, []);
  return { levels, fetchLevels };
};
```

**Step 5: Implement settings UI**

```tsx
// LevelSettings.tsx renders list + add/edit basic fields (track, level, name, active)
```

**Step 6: Wire tab**

```ts
// SettingsPage.tsx
{ id: '레벨', label: '레벨 관리', icon: Users }
```

**Step 7: Run tests (expect PASS)**

Run: `npm run test:run -- src/hooks/settings/firestoreLevels.test.ts`
Expected: PASS

**Step 8: Commit**

```
git add src/hooks/settings src/pages/settings/LevelSettings.tsx src/pages/SettingsPage.tsx
git commit -m "feat: level management settings"
```

---

### Task 5: 360 aggregation breakdown + results UI

**Files:**
- Modify: `src/features/evaluation/utils/evaluationHelpers.ts`
- Modify: `src/features/evaluation/EvaluationResult.tsx`
- Modify: `src/features/evaluation/components/ResultHeader.tsx`
- Create: `src/features/evaluation/utils/evaluationHelpers.test.ts`

**Step 1: Write failing test**

```ts
import { describe, expect, it } from 'vitest';
import { aggregateEvaluationResponses } from './evaluationHelpers';

it('re-normalizes weights when a group is missing', () => {
  const responses = [
    { relation: 'SELF', totalScore: 70, answers: [] },
    { relation: 'LEADER', totalScore: 90, answers: [] },
  ];
  const raterGroups = [
    { role: 'SELF', weight: 30 },
    { role: 'LEADER', weight: 50 },
    { role: 'PEER', weight: 20 },
  ];
  const result = aggregateEvaluationResponses(responses, raterGroups, '가중합');
  expect(result.totalScore).toBe(82.5); // 70*(30/80) + 90*(50/80)
});
```

**Step 2: Run test (expect FAIL)**

Run: `npm run test:run -- src/features/evaluation/utils/evaluationHelpers.test.ts`
Expected: FAIL (not implemented)

**Step 3: Add breakdown output (roles -> averages)**

```ts
return {
  totalScore,
  answers,
  breakdown: {
    SELF: groupTotals.get('SELF')?.average ?? null,
    LEADER: groupTotals.get('LEADER')?.average ?? null,
    PEER: groupTotals.get('PEER')?.average ?? null,
  },
};
```

**Step 4: Render breakdown cards**

```tsx
// EvaluationResult.tsx: show SELF/LEADER/PEER cards if available
```

**Step 5: Run test (expect PASS)**

Run: `npm run test:run -- src/features/evaluation/utils/evaluationHelpers.test.ts`
Expected: PASS

**Step 6: Commit**

```
git add src/features/evaluation/utils/evaluationHelpers.ts src/features/evaluation/EvaluationResult.tsx src/features/evaluation/components/ResultHeader.tsx src/features/evaluation/utils/evaluationHelpers.test.ts
git commit -m "feat: 360 breakdown in results"
```

---

### Task 6: Template-level allowedLevels UI

**Files:**
- Modify: `src/features/template/TemplateEditor.tsx`
- Modify: `src/features/template/TemplateCreatorParts.tsx`

**Step 1: Add UI control**

```tsx
// render a multi-select for allowedLevels
```

**Step 2: Wire to template data**

```ts
// include allowedLevels in template payload
```

**Step 3: Manual verification**

- Create template and select 1-2 levels
- Confirm saved template has `allowedLevels`

**Step 4: Commit**

```
git add src/features/template/TemplateEditor.tsx src/features/template/TemplateCreatorParts.tsx
git commit -m "feat: template allowed levels"
```

---

### Task 7: End-to-end smoke + docs update

**Files:**
- Modify: `docs/plans/2026-01-31-level-system-prd.md` (note Phase 2 implemented items)

**Step 1: Run focused tests**

Run:
- `npm run test:run -- src/features/evaluation/utils/levelFilter.test.ts`
- `npm run test:run -- src/features/evaluation/createCampaignLaunch.test.ts`
- `npm run test:run -- src/features/evaluation/utils/evaluationHelpers.test.ts`

**Step 2: Manual smoke**
- Create template with allowedLevels
- Create 360 campaign and verify SELF/LEADER/PEER assignments
- Submit evaluations and check breakdown cards

**Step 3: Commit**

```
git add docs/plans/2026-01-31-level-system-prd.md
git commit -m "docs: note Phase 2 implementation status"
```

---

# Execution Choice

Plan complete and saved to `docs/plans/2026-01-31-phase2-360-level-implementation-plan.md`. Two execution options:

1. Subagent-Driven (this session) - I dispatch a fresh subagent per task, review between tasks, fast iteration.
2. Parallel Session (separate) - Open a new session with executing-plans, batch execution with checkpoints.

Which approach?
