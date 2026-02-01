import { memo, useEffect, useRef, useState } from 'react';

interface VantaEffect {
    destroy: () => void;
}

export const VantaBackground = memo(() => {
    const [shouldShowVanta, setShouldShowVanta] = useState(false);
    const vantaRef = useRef<HTMLDivElement>(null);
    const vantaEffect = useRef<VantaEffect | null>(null);

    useEffect(() => {
        const mediaQuery = window.matchMedia('(min-width: 768px)');
        const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
        // Low-end device detection: disable effect on devices with 4 or fewer CPU cores
        const isLowEnd = navigator.hardwareConcurrency !== undefined && navigator.hardwareConcurrency <= 4;

        const update = () => {
            setShouldShowVanta(mediaQuery.matches && !motionQuery.matches && !isLowEnd);
        };

        update();
        mediaQuery.addEventListener('change', update);
        motionQuery.addEventListener('change', update);

        return () => {
            mediaQuery.removeEventListener('change', update);
            motionQuery.removeEventListener('change', update);
        };
    }, []);

    useEffect(() => {
        if (!shouldShowVanta) {
            if (vantaEffect.current) {
                vantaEffect.current.destroy();
                vantaEffect.current = null;
            }
            return;
        }

        let cancelled = false;

        const initVanta = async () => {
            if (!vantaRef.current || vantaEffect.current) return;

            // Dynamic import for three.js and vanta to avoid SSR issues or bundle bloat
            const threeModule = await import('three');
            const base = (threeModule as { default?: Record<string, unknown> }).default || threeModule;
            const THREE = { ...(base as Record<string, unknown>) } as Record<string, unknown>;

            if (!THREE.PlaneBufferGeometry && THREE.PlaneGeometry) {
                THREE.PlaneBufferGeometry = THREE.PlaneGeometry;
            }
            (window as Window & { THREE?: unknown }).THREE = THREE;

            // @ts-ignore - vanta type definition might be missing
            const VANTA = await import('vanta/dist/vanta.birds.min');

            if (cancelled || !vantaRef.current) return;

            vantaEffect.current = VANTA.default({
                el: vantaRef.current,
                THREE,
                mouseControls: true,
                touchControls: true,
                gyroControls: false,
                minHeight: 200,
                minWidth: 200,
                backgroundAlpha: 0,
                color1: 0x3b82f6,
                color2: 0x0ea5e9,
                // Optimized parameters
                birdSize: 1.0,
                wingSpan: 25,
                speedLimit: 3.0,
                separation: 50.0,
                alignment: 15.0,
                cohesion: 15.0,
                quantity: 2.5,
            });
        };

        initVanta().catch((e) => {
            console.warn('Vanta Birds failed to load:', e);
        });

        return () => {
            cancelled = true;
            if (vantaEffect.current) {
                vantaEffect.current.destroy();
                vantaEffect.current = null;
            }
        };
    }, [shouldShowVanta]);

    return (
        <>
            <div ref={vantaRef} className="absolute inset-0 z-0" aria-hidden="true" />
            <div className="absolute inset-0 z-10 bg-gradient-to-br from-white/70 via-slate-50/40 to-blue-50/50 pointer-events-none" />
            <div className="absolute inset-0 z-10 bg-gradient-to-r from-white/75 via-white/40 to-white/5 pointer-events-none" />
        </>
    );
});

VantaBackground.displayName = 'VantaBackground';
