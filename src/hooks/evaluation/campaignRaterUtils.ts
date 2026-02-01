import { RaterGroup } from '@/constants';

export type RaterProfile = 'LEADER_ONLY' | 'PEER_ONLY' | 'SELF_ONLY' | 'MULTI_360';

export const RATER_PROFILE_OPTIONS: { value: RaterProfile; label: string }[] = [
    { value: 'LEADER_ONLY', label: '상사 평가' },
    { value: 'PEER_ONLY', label: '동료 평가 (동료만)' },
    { value: 'SELF_ONLY', label: '본인 평가' },
    { value: 'MULTI_360', label: '다면 평가 (상사/동료/본인)' },
];

export const buildRaterGroups = (profile: RaterProfile): RaterGroup[] => {
    switch (profile) {
        case 'SELF_ONLY':
            return [{ role: 'SELF', weight: 100, required: true }];
        case 'PEER_ONLY':
            return [{ role: 'PEER', weight: 100, required: true }];
        case 'MULTI_360':
            return [
                { role: 'LEADER', weight: 50, required: true },
                { role: 'PEER', weight: 40, required: true },
                { role: 'SELF', weight: 10, required: false },
            ];
        case 'LEADER_ONLY':
        default:
            return [{ role: 'LEADER', weight: 100, required: true }];
    }
};

export const hasPeerRaters = (groups: RaterGroup[]) => groups.some((group) => group.role === 'PEER');

export const getRaterProfileLabel = (profile: RaterProfile) => {
    const option = RATER_PROFILE_OPTIONS.find((item) => item.value === profile);
    return option?.label ?? profile;
};
