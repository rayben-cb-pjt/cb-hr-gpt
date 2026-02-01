import { useCallback, useState } from 'react';
import {
    aiSearchSkills,
    getSkillDetail,
    getSkillsByCategory,
    isSkillsmpConfigured,
    searchSkills,
    SkillsmpSearchResponse,
    SkillsmpSkill,
} from '../services/skillsmpService';

interface UseSkillsmpState {
    skills: SkillsmpSkill[];
    loading: boolean;
    error: string | null;
    total: number;
}

/**
 * SkillsMP API 연동 Hook
 * 스킬 검색, AI 검색, 카테고리 조회 기능 제공
 */
export const useSkillsmp = () => {
    const [state, setState] = useState<UseSkillsmpState>({
        skills: [],
        loading: false,
        error: null,
        total: 0,
    });

    const [selectedSkill, setSelectedSkill] = useState<SkillsmpSkill | null>(null);

    /**
     * API가 설정되어 있는지 확인
     */
    const isConfigured = isSkillsmpConfigured();

    /**
     * 키워드로 스킬 검색
     */
    const search = useCallback(async (query: string, limit = 10) => {
        setState((prev) => ({ ...prev, loading: true, error: null }));
        try {
            const response: SkillsmpSearchResponse = await searchSkills(query, limit);
            setState({
                skills: response.skills || [],
                loading: false,
                error: null,
                total: response.total || 0,
            });
            return response.skills;
        } catch (err) {
            const message = err instanceof Error ? err.message : '검색 중 오류 발생';
            setState((prev) => ({ ...prev, loading: false, error: message }));
            return [];
        }
    }, []);

    /**
     * AI 시맨틱 검색 (더 정확한 검색)
     */
    const aiSearch = useCallback(async (query: string, limit = 10) => {
        setState((prev) => ({ ...prev, loading: true, error: null }));
        try {
            const response: SkillsmpSearchResponse = await aiSearchSkills(query, limit);
            setState({
                skills: response.skills || [],
                loading: false,
                error: null,
                total: response.total || 0,
            });
            return response.skills;
        } catch (err) {
            const message = err instanceof Error ? err.message : 'AI 검색 중 오류 발생';
            setState((prev) => ({ ...prev, loading: false, error: message }));
            return [];
        }
    }, []);

    /**
     * 카테고리별 스킬 조회
     */
    const browseCategory = useCallback(async (category: string, limit = 20) => {
        setState((prev) => ({ ...prev, loading: true, error: null }));
        try {
            const response: SkillsmpSearchResponse = await getSkillsByCategory(category, limit);
            setState({
                skills: response.skills || [],
                loading: false,
                error: null,
                total: response.total || 0,
            });
            return response.skills;
        } catch (err) {
            const message = err instanceof Error ? err.message : '카테고리 조회 중 오류 발생';
            setState((prev) => ({ ...prev, loading: false, error: message }));
            return [];
        }
    }, []);

    /**
     * 스킬 상세 조회
     */
    const getDetail = useCallback(async (slug: string) => {
        try {
            const skill = await getSkillDetail(slug);
            setSelectedSkill(skill);
            return skill;
        } catch (err) {
            const message = err instanceof Error ? err.message : '상세 조회 중 오류 발생';
            setState((prev) => ({ ...prev, error: message }));
            return null;
        }
    }, []);

    /**
     * 상태 초기화
     */
    const reset = useCallback(() => {
        setState({ skills: [], loading: false, error: null, total: 0 });
        setSelectedSkill(null);
    }, []);

    return {
        // 상태
        skills: state.skills,
        loading: state.loading,
        error: state.error,
        total: state.total,
        selectedSkill,
        isConfigured,

        // 액션
        search,
        aiSearch,
        browseCategory,
        getDetail,
        reset,
    };
};
