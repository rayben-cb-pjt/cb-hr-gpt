import { Input } from '@/components/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';
import { CaretDown, Check, FunnelSimple } from '@phosphor-icons/react';
import { forwardRef, memo, ReactNode, useMemo, useState } from 'react';

export interface SearchableSelectOption {
    value: string;
    label?: string;
}

export interface SearchableSelectProps {
    value: string;
    options: (string | SearchableSelectOption)[];
    onChange: (value: string) => void;
    placeholder?: string;
    label?: string; // For "Label: Value" style (Toolbar)
    className?: string;
    triggerClassName?: string;
    onManage?: () => void;
    manageLabel?: string;
    renderTrigger?: (props: { value: string; isOpen: boolean; onClick: () => void }) => ReactNode;
    align?: 'start' | 'center' | 'end';
    width?: string | number;
}

/**
 * 트리거 버튼 스타일 계산
 */
const getTriggerClassName = (label: string | undefined, value: string): string => {
    if (!label) {
        return 'bg-white text-slate-900 border-slate-200 focus:ring-2 focus:ring-primary/20 focus:border-primary';
    }
    const isActive = value && value !== '전체';
    if (isActive) {
        return 'bg-primary/10 text-primary border-primary/30';
    }
    return 'bg-white text-slate-600 border-slate-200 hover:border-primary/20 hover:bg-slate-50';
};

interface TriggerButtonProps {
    label?: string;
    value: string;
    displayValue: string;
    placeholder: string;
    triggerClassName?: string;
    open: boolean;
}

/**
 * 기본 트리거 버튼 컴포넌트
 */
const TriggerButton = forwardRef<HTMLButtonElement, TriggerButtonProps>(
    ({ label, value, displayValue, placeholder, triggerClassName, open, ...props }, ref) => {
        const styleClassName = getTriggerClassName(label, value);
        const iconWeight = value && value !== '전체' ? 'fill' : 'regular';
        const displayText = label ? `${label}: ${displayValue || '전체'}` : displayValue;

        return (
            <button
                ref={ref}
                type="button"
                className={cn(
                    'inline-flex items-center justify-between gap-2 h-10 px-3 rounded-lg text-sm transition-all border outline-none',
                    styleClassName,
                    triggerClassName
                )}
                aria-label={label ? `${label} 필터` : placeholder}
                {...props}
            >
                <div className="flex items-center gap-2 truncate">
                    {label && <FunnelSimple className="w-4 h-4 shrink-0" weight={iconWeight} />}
                    <span className="truncate">{displayText}</span>
                </div>
                <CaretDown
                    className={cn('w-3.5 h-3.5 opacity-50 transition-transform', open && 'rotate-180')}
                    weight="regular"
                />
            </button>
        );
    }
);

TriggerButton.displayName = 'TriggerButton';

export const SearchableSelect = memo(
    ({
        value,
        options,
        onChange,
        placeholder = '선택...',
        label,
        className,
        triggerClassName,
        onManage,
        manageLabel,
        renderTrigger,
        align = 'start',
        width = 'w-60',
    }: SearchableSelectProps) => {
        const [open, setOpen] = useState(false);
        const [query, setQuery] = useState('');

        const normalizedOptions: SearchableSelectOption[] = useMemo(() => {
            return options.map((opt) => (typeof opt === 'string' ? { value: opt, label: opt } : opt));
        }, [options]);

        const filteredOptions = useMemo(() => {
            const normalizedQuery = query.trim().toLowerCase();
            if (!normalizedQuery) return normalizedOptions;
            return normalizedOptions.filter((opt) => (opt.label || opt.value).toLowerCase().includes(normalizedQuery));
        }, [normalizedOptions, query]);

        const handleSelect = (nextValue: string) => {
            onChange(nextValue);
            setOpen(false);
            setQuery('');
        };

        const handleManage = () => {
            if (onManage) {
                onManage();
                setOpen(false);
                setQuery('');
            }
        };

        const displayValue = useMemo(() => {
            if (!value) return placeholder;
            const selected = normalizedOptions.find((opt) => opt.value === value);
            return selected?.label || value;
        }, [value, normalizedOptions, placeholder]);

        const handleOpenChange = (nextOpen: boolean) => {
            setOpen(nextOpen);
            if (!nextOpen) setQuery('');
        };

        return (
            <Popover open={open} onOpenChange={handleOpenChange}>
                <PopoverTrigger asChild>
                    {renderTrigger ? (
                        renderTrigger({ value, isOpen: open, onClick: () => setOpen(!open) })
                    ) : (
                        <TriggerButton
                            label={label}
                            value={value}
                            displayValue={displayValue}
                            placeholder={placeholder}
                            triggerClassName={triggerClassName}
                            open={open}
                        />
                    )}
                </PopoverTrigger>
                <PopoverContent className={cn('p-2', width, className)} align={align}>
                    <Input
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="검색..."
                        className="h-9 text-sm rounded-md px-3 mb-2 focus-visible:ring-1"
                    />
                    <div className="max-h-60 overflow-auto space-y-1">
                        {filteredOptions.length === 0 ? (
                            <div className="px-2 py-3 text-xs text-slate-500 text-center">검색 결과가 없습니다.</div>
                        ) : (
                            filteredOptions.map((option) => {
                                const isSelected = option.value === value;
                                return (
                                    <button
                                        key={option.value}
                                        type="button"
                                        onClick={() => handleSelect(option.value)}
                                        className={cn(
                                            'flex w-full items-center justify-between rounded-md px-2 py-1.5 text-sm transition-colors',
                                            isSelected
                                                ? 'bg-primary/10 text-primary font-medium'
                                                : 'text-slate-700 hover:bg-slate-100'
                                        )}
                                    >
                                        <span>{option.label || option.value}</span>
                                        {isSelected && <Check className="w-4 h-4" weight="bold" />}
                                    </button>
                                );
                            })
                        )}
                    </div>
                    {onManage && (
                        <button
                            type="button"
                            onClick={handleManage}
                            className="mt-2 w-full border-t border-border/60 pt-2 text-sm text-slate-500 hover:text-primary transition-colors text-left px-1 flex items-center justify-between group"
                        >
                            <span>{manageLabel ?? '관리...'}</span>
                            <span className="text-xs opacity-0 group-hover:opacity-100 transition-opacity">
                                설정으로 이동
                            </span>
                        </button>
                    )}
                </PopoverContent>
            </Popover>
        );
    }
);

SearchableSelect.displayName = 'SearchableSelect';
