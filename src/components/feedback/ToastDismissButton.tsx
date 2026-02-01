import { useEffect } from 'react';
import { useSonner } from 'sonner';
import { TOAST_STACK_OFFSET, TOAST_STACK_VISIBLE_COUNT, TOAST_STACK_WIDTH } from './toastConfig';
import { dismissAll } from '../../utils/toast';

export const ToastDismissButton: React.FC = () => {
    const { toasts } = useSonner();
    const hasToasts = toasts.length > 0;
    const visibleCount = Math.min(toasts.length, TOAST_STACK_VISIBLE_COUNT);

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                dismissAll();
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, []);

    if (!hasToasts) return null;

    return (
        <div
            className="fixed z-[1000000000] flex h-8 items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white/95 px-3 text-xs text-slate-600 shadow-sm backdrop-blur"
            style={{ top: TOAST_STACK_OFFSET, right: TOAST_STACK_OFFSET, width: TOAST_STACK_WIDTH }}
        >
            <div className="flex items-center gap-2 text-[11px] font-medium text-slate-500">
                <span className="h-1.5 w-1.5 rounded-full bg-slate-300" aria-hidden="true" />
                <span>알림</span>
                <span className="rounded-full bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600">
                    {toasts.length}
                </span>
                {toasts.length > visibleCount ? (
                    <span className="text-[10px] text-slate-400">표시 {visibleCount}</span>
                ) : null}
            </div>
            <button
                type="button"
                onClick={() => dismissAll()}
                className="inline-flex items-center rounded-md px-2 py-1 text-[11px] font-semibold text-slate-600 transition hover:bg-rose-50 hover:text-rose-600"
            >
                모두 닫기
            </button>
        </div>
    );
};
