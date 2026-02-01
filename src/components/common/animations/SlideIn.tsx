import { memo, ReactNode, useEffect, useState } from 'react';

interface SlideInProps {
  /** 자식 요소 */
  children: ReactNode;
  /** 슬라이드 방향 */
  direction?: 'up' | 'down' | 'left' | 'right';
  /** 애니메이션 지연 시간 (ms) */
  delay?: number;
  /** 애니메이션 지속 시간 (ms) */
  duration?: number;
  /** 추가 클래스명 */
  className?: string;
  /** 애니메이션 완료 시 콜백 */
  onComplete?: () => void;
}

const directionClasses = {
  up: {
    initial: 'translate-y-4 opacity-0',
    animate: 'translate-y-0 opacity-100',
  },
  down: {
    initial: '-translate-y-4 opacity-0',
    animate: 'translate-y-0 opacity-100',
  },
  left: {
    initial: 'translate-x-4 opacity-0',
    animate: 'translate-x-0 opacity-100',
  },
  right: {
    initial: '-translate-x-4 opacity-0',
    animate: 'translate-x-0 opacity-100',
  },
};

/**
 * 슬라이드 인 애니메이션 컴포넌트
 * 지정된 방향에서 부드럽게 나타나는 효과
 */
export const SlideIn = memo(({
  children,
  direction = 'up',
  delay = 0,
  duration = 300,
  className = '',
  onComplete,
}: SlideInProps) => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      setIsVisible(true);
    }, delay);

    return () => clearTimeout(timeoutId);
  }, [delay]);

  useEffect(() => {
    if (isVisible && onComplete) {
      const timeoutId = setTimeout(onComplete, duration);
      return () => clearTimeout(timeoutId);
    }
    return undefined;
  }, [isVisible, duration, onComplete]);

  const classes = directionClasses[direction];

  return (
    <div
      className={`
        transform transition-all
        ${isVisible ? classes.animate : classes.initial}
        ${className}
      `}
      style={{ transitionDuration: `${duration}ms` }}
    >
      {children}
    </div>
  );
});

SlideIn.displayName = 'SlideIn';
