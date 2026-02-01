import { useState, useCallback, useMemo, useEffect } from 'react';
import { EvaluationItem } from '../../constants';

const STORAGE_KEY = 'evaluation-item-library';

/**
 * 라이브러리 항목 인터페이스
 * EvaluationItem을 확장하여 라이브러리 관련 메타데이터 추가
 */
export interface LibraryItem extends EvaluationItem {
  /** 라이브러리 고유 ID */
  libraryId: string;
  /** 항목 카테고리 (정량/정성) */
  category: '정량' | '정성';
  /** 사용 횟수 */
  usageCount: number;
  /** 생성 일시 */
  createdAt: string;
}

type CategoryFilter = '전체' | '정량' | '정성';

/**
 * useItemLibrary 훅 반환 타입
 */
export interface UseItemLibraryReturn {
  /** 전체 라이브러리 항목 */
  items: LibraryItem[];
  /** 필터링된 항목 */
  filteredItems: LibraryItem[];
  /** 검색어 */
  searchTerm: string;
  /** 카테고리 필터 */
  categoryFilter: CategoryFilter;
  /** 로딩 상태 */
  isLoading: boolean;
  /** 검색어 설정 */
  setSearchTerm: (term: string) => void;
  /** 카테고리 필터 설정 */
  setCategoryFilter: (cat: CategoryFilter) => void;
  /** 항목 추가 */
  addItem: (item: EvaluationItem) => void;
  /** 항목 삭제 */
  removeItem: (libraryId: string) => void;
  /** 항목 조회 */
  getItem: (libraryId: string) => LibraryItem | undefined;
  /** 사용 횟수 증가 */
  incrementUsage: (libraryId: string) => void;
  /** 항목 업데이트 */
  updateItem: (libraryId: string, updates: Partial<EvaluationItem>) => void;
}

/**
 * 고유 ID 생성
 */
function generateLibraryId(): string {
  return `lib-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
}

/**
 * localStorage에서 안전하게 데이터 로드
 */
function loadFromStorage(): LibraryItem[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return [];
    const parsed = JSON.parse(stored);
    if (!Array.isArray(parsed)) return [];
    return parsed;
  } catch (error) {
    console.error('[useItemLibrary] localStorage 로드 실패:', error);
    return [];
  }
}

/**
 * localStorage에 안전하게 데이터 저장
 */
function saveToStorage(items: LibraryItem[]): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    return true;
  } catch (error) {
    console.error('[useItemLibrary] localStorage 저장 실패:', error);
    return false;
  }
}

/**
 * @description 평가 항목 라이브러리 관리 훅
 * localStorage 기반으로 평가 항목을 저장, 조회, 삭제하는 기능 제공
 * @returns UseItemLibraryReturn
 */
export function useItemLibrary(): UseItemLibraryReturn {
  const [items, setItems] = useState<LibraryItem[]>([]);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('전체');
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // 초기 로드
  useEffect(() => {
    setIsLoading(true);
    const loaded = loadFromStorage();
    setItems(loaded);
    setIsLoading(false);
  }, []);

  // 항목 변경 시 저장
  useEffect(() => {
    if (!isLoading) {
      saveToStorage(items);
    }
  }, [items, isLoading]);

  // 필터링된 항목
  const filteredItems = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();

    return items.filter((item) => {
      // 카테고리 필터
      if (categoryFilter !== '전체' && item.category !== categoryFilter) {
        return false;
      }

      // 검색어 필터
      if (!query) return true;

      return (
        item.title.toLowerCase().includes(query) ||
        (item.details.description?.toLowerCase().includes(query) ?? false) ||
        (item.details.metric?.toLowerCase().includes(query) ?? false)
      );
    });
  }, [items, searchTerm, categoryFilter]);

  // 항목 추가
  const addItem = useCallback((item: EvaluationItem) => {
    const newLibraryItem: LibraryItem = {
      ...item,
      libraryId: generateLibraryId(),
      category: item.type,
      usageCount: 0,
      createdAt: new Date().toISOString(),
    };

    setItems((prev) => [newLibraryItem, ...prev]);
  }, []);

  // 항목 삭제
  const removeItem = useCallback((libraryId: string) => {
    setItems((prev) => prev.filter((item) => item.libraryId !== libraryId));
  }, []);

  // 항목 조회
  const getItem = useCallback(
    (libraryId: string): LibraryItem | undefined => {
      return items.find((item) => item.libraryId === libraryId);
    },
    [items]
  );

  // 사용 횟수 증가
  const incrementUsage = useCallback((libraryId: string) => {
    setItems((prev) =>
      prev.map((item) =>
        item.libraryId === libraryId
          ? { ...item, usageCount: item.usageCount + 1 }
          : item
      )
    );
  }, []);

  // 항목 업데이트
  const updateItem = useCallback(
    (libraryId: string, updates: Partial<EvaluationItem>) => {
      setItems((prev) =>
        prev.map((item) => {
          if (item.libraryId !== libraryId) return item;

          const updated = { ...item, ...updates };
          // type이 변경되면 category도 동기화
          if (updates.type) {
            updated.category = updates.type;
          }
          return updated;
        })
      );
    },
    []
  );

  // 검색어 설정 핸들러
  const handleSetSearchTerm = useCallback((term: string) => {
    setSearchTerm(term);
  }, []);

  // 카테고리 필터 설정 핸들러
  const handleSetCategoryFilter = useCallback((cat: CategoryFilter) => {
    setCategoryFilter(cat);
  }, []);

  return {
    items,
    filteredItems,
    searchTerm,
    categoryFilter,
    isLoading,
    setSearchTerm: handleSetSearchTerm,
    setCategoryFilter: handleSetCategoryFilter,
    addItem,
    removeItem,
    getItem,
    incrementUsage,
    updateItem,
  };
}
