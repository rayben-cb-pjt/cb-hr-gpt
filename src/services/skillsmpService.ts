/**
 * SkillsMP API 서비스
 * AI 에이전트 스킬 마켓플레이스 연동
 * @see https://skillsmp.com/docs/api
 */

const SKILLSMP_API_BASE = 'https://skillsmp.com/api/v1';

export interface SkillsmpSkill {
    id: string;
    name: string;
    slug: string;
    description: string;
    category: string;
    stars: number;
    content?: string;
    updatedAt: string;
}

export interface SkillsmpSearchResponse {
    skills: SkillsmpSkill[];
    total: number;
    page: number;
    limit: number;
}

/**
 * SkillsMP API 클라이언트
 */
class SkillsmpService {
    private apiKey: string;

    constructor() {
        this.apiKey = import.meta.env.VITE_SKILLSMP_API_KEY || '';
    }

    private get headers(): HeadersInit {
        return {
            Authorization: `Bearer ${this.apiKey}`,
            'Content-Type': 'application/json',
        };
    }

    /**
     * API 키가 설정되어 있는지 확인
     */
    isConfigured(): boolean {
        return !!this.apiKey;
    }

    /**
     * 키워드로 스킬 검색
     */
    async searchSkills(query: string, limit = 10): Promise<SkillsmpSearchResponse> {
        if (!this.isConfigured()) {
            throw new Error('SkillsMP API 키가 설정되지 않았습니다.');
        }

        const url = `${SKILLSMP_API_BASE}/skills/search?q=${encodeURIComponent(query)}&limit=${limit}`;

        const response = await fetch(url, {
            method: 'GET',
            headers: this.headers,
        });

        if (!response.ok) {
            throw new Error(`SkillsMP API 오류: ${response.status} ${response.statusText}`);
        }

        return response.json();
    }

    /**
     * AI 시맨틱 검색 (더 정확한 검색)
     */
    async aiSearch(query: string, limit = 10): Promise<SkillsmpSearchResponse> {
        if (!this.isConfigured()) {
            throw new Error('SkillsMP API 키가 설정되지 않았습니다.');
        }

        const url = `${SKILLSMP_API_BASE}/skills/ai-search?q=${encodeURIComponent(query)}&limit=${limit}`;

        const response = await fetch(url, {
            method: 'GET',
            headers: this.headers,
        });

        if (!response.ok) {
            throw new Error(`SkillsMP API 오류: ${response.status} ${response.statusText}`);
        }

        return response.json();
    }

    /**
     * 카테고리별 스킬 목록 조회
     */
    async getSkillsByCategory(category: string, limit = 20): Promise<SkillsmpSearchResponse> {
        if (!this.isConfigured()) {
            throw new Error('SkillsMP API 키가 설정되지 않았습니다.');
        }

        const url = `${SKILLSMP_API_BASE}/skills?category=${encodeURIComponent(category)}&limit=${limit}`;

        const response = await fetch(url, {
            method: 'GET',
            headers: this.headers,
        });

        if (!response.ok) {
            throw new Error(`SkillsMP API 오류: ${response.status} ${response.statusText}`);
        }

        return response.json();
    }

    /**
     * 특정 스킬 상세 조회
     */
    async getSkillDetail(slug: string): Promise<SkillsmpSkill> {
        if (!this.isConfigured()) {
            throw new Error('SkillsMP API 키가 설정되지 않았습니다.');
        }

        const url = `${SKILLSMP_API_BASE}/skills/${encodeURIComponent(slug)}`;

        const response = await fetch(url, {
            method: 'GET',
            headers: this.headers,
        });

        if (!response.ok) {
            throw new Error(`SkillsMP API 오류: ${response.status} ${response.statusText}`);
        }

        return response.json();
    }
}

// 싱글톤 인스턴스
export const skillsmpService = new SkillsmpService();

// 편의 함수들
export const searchSkills = (query: string, limit?: number) => skillsmpService.searchSkills(query, limit);
export const aiSearchSkills = (query: string, limit?: number) => skillsmpService.aiSearch(query, limit);
export const getSkillsByCategory = (category: string, limit?: number) =>
    skillsmpService.getSkillsByCategory(category, limit);
export const getSkillDetail = (slug: string) => skillsmpService.getSkillDetail(slug);
export const isSkillsmpConfigured = () => skillsmpService.isConfigured();
