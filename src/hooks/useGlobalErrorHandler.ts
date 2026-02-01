import { useEffect, useRef } from 'react';
import { useError } from '../contexts/ErrorContext';
import { useRole } from '../contexts/RoleContext';

/**
 * 무시할 에러 패턴 (너무 많은 노이즈 방지)
 */
const IGNORE_PATTERNS = [
    'Cross-Origin-Opener-Policy',
    'Download the React DevTools',
    'Warning:',
    'ResizeObserver loop',
    '%c', // styled console logs
    'DialogContent',
    'aria-describedby',
    'listener indicated an asynchronous response',
    '$ is not defined',
    'firestore.googleapis.com',
    'firebaseio.com',
    'googleapis.com',
    'Firestore',
    'Firebase',
    '[API Error] GET 요청 실패',
];

/**
 * Firebase 관련 URL인지 확인
 */
const isFirebaseUrl = (url: string): boolean => {
    return url.includes('firebaseio.com') || url.includes('googleapis.com');
};

/**
 * 무시해야 할 에러인지 확인
 */
const shouldIgnoreError = (message: string): boolean => {
    return IGNORE_PATTERNS.some((pattern) => message.includes(pattern));
};

interface RejectionReason {
    message?: string;
    stack?: string;
}

/**
 * Promise rejection reason에서 메시지와 상세 정보 추출
 */
const extractRejectionInfo = (reason: unknown): { message: string; details: string } => {
    if (reason instanceof Error) {
        return { message: reason.message, details: reason.stack || '' };
    }
    if (typeof reason === 'string') {
        return { message: reason, details: '' };
    }
    if (reason && typeof reason === 'object') {
        const obj = reason as RejectionReason;
        return {
            message: obj.message || JSON.stringify(reason),
            details: obj.stack || '',
        };
    }
    return { message: '처리되지 않은 Promise 에러', details: '' };
};

/**
 * URL 정보 추출
 */
const extractUrlInfo = (input: RequestInfo | URL): string => {
    if (typeof input === 'string') return input;
    if (input instanceof URL) return input.href;
    return input.url;
};

/**
 * console.error 인자를 문자열로 변환
 */
const formatConsoleArgs = (args: unknown[]): string => {
    return args
        .map((arg) => {
            if (arg instanceof Error) return arg.message;
            if (typeof arg === 'object') return JSON.stringify(arg);
            return String(arg);
        })
        .join(' ');
};

/**
 * 전역 에러 핸들러 훅
 * - window.onerror: JavaScript 런타임 에러 캡처
 * - window.onunhandledrejection: Promise rejection 에러 캡처
 * - console.error 오버라이드: 콘솔 에러 캡처
 * - fetch API 인터셉터: API 에러 자동 캡처
 * - 슈퍼관리자만 토스트 알림 표시
 */
export const useGlobalErrorHandler = () => {
    const { showError, showWarning } = useError();
    const { role } = useRole();
    const originalFetchRef = useRef<typeof fetch | null>(null);
    const isSuperAdmin = role === 'SUPER_ADMIN';

    useEffect(() => {
        // JavaScript 런타임 에러 캡처 (슈퍼관리자만 토스트 표시)
        const handleError = (event: ErrorEvent) => {
            if (!isSuperAdmin) return;
            const { message, filename, lineno, colno, error } = event;
            const details = `파일: ${filename || '알 수 없음'}\n위치: ${lineno}:${colno}`;
            showError(message || '알 수 없는 에러가 발생했습니다.', details, error || undefined);
        };

        // Promise rejection 에러 캡처 (슈퍼관리자만 토스트 표시)
        const handleUnhandledRejection = (event: PromiseRejectionEvent) => {
            if (!isSuperAdmin) return;
            const { message, details } = extractRejectionInfo(event.reason);
            showError(message, details);
        };

        // 원본 console.error 저장
        const originalConsoleError = console.error;

        // console.error 오버라이드 (슈퍼관리자만 토스트 표시)
        console.error = (...args: unknown[]) => {
            originalConsoleError.apply(console, args);
            if (!isSuperAdmin || args.length === 0) return;

            const firstArg = String(args[0] || '');
            if (shouldIgnoreError(firstArg)) return;

            const message = formatConsoleArgs(args);
            showWarning('[Console] ' + message.slice(0, 200));
        };

        // Fetch API 인터셉터 - API 에러 자동 캡처 (슈퍼관리자만 토스트 표시)
        originalFetchRef.current = window.fetch;
        window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
            try {
                const response = await originalFetchRef.current!.call(window, input, init);
                handleFetchResponse(response, input, init);
                return response;
            } catch (error) {
                handleFetchError(error, input, init);
                throw error;
            }
        };

        // Fetch 응답 처리 (4xx, 5xx 에러 캡처)
        const handleFetchResponse = (response: Response, input: RequestInfo | URL, init?: RequestInit) => {
            if (!isSuperAdmin || response.ok || response.status < 400) return;

            const url = extractUrlInfo(input);
            if (isFirebaseUrl(url)) return;

            const method = init?.method || 'GET';
            showWarning(
                `[API ${response.status}] ${method} ${new URL(url, window.location.origin).pathname}`,
                `상태: ${response.status} ${response.statusText}`
            );
        };

        // Fetch 에러 처리 (네트워크 에러)
        const handleFetchError = (error: unknown, input: RequestInfo | URL, init?: RequestInit) => {
            if (!isSuperAdmin) return;

            const url = extractUrlInfo(input);
            const method = init?.method || 'GET';
            const errorMessage = error instanceof Error ? error.message : String(error);

            showError(`[API Error] ${method} 요청 실패`, `URL: ${url}\n에러: ${errorMessage}`);
        };

        // 이벤트 리스너 등록
        window.addEventListener('error', handleError);
        window.addEventListener('unhandledrejection', handleUnhandledRejection);

        // 클린업
        return () => {
            window.removeEventListener('error', handleError);
            window.removeEventListener('unhandledrejection', handleUnhandledRejection);
            console.error = originalConsoleError;
            if (originalFetchRef.current) {
                window.fetch = originalFetchRef.current;
            }
        };
    }, [showError, showWarning, isSuperAdmin]);
};
