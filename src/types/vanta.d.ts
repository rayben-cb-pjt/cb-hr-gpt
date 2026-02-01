declare module 'three' {
    const THREE: unknown;
    export = THREE;
    export as namespace THREE;
}

declare module 'vanta/dist/vanta.halo.min' {
    interface VantaHaloOptions {
        el: HTMLElement;
        THREE?: unknown;
        mouseControls?: boolean;
        touchControls?: boolean;
        gyroControls?: boolean;
        minHeight?: number;
        minWidth?: number;
        baseColor?: number;
        backgroundColor?: number;
        amplitudeFactor?: number;
        size?: number;
    }

    interface VantaEffect {
        destroy: () => void;
    }

    export default function HALO(options: VantaHaloOptions): VantaEffect;
}

declare module 'vanta/dist/vanta.birds.min' {
    interface VantaBirdsOptions {
        el: HTMLElement;
        THREE?: unknown;
        mouseControls?: boolean;
        touchControls?: boolean;
        gyroControls?: boolean;
        minHeight?: number;
        minWidth?: number;
        scale?: number;
        scaleMobile?: number;
        backgroundColor?: number;
        backgroundAlpha?: number;
        color1?: number;
        color2?: number;
        colorMode?: 'lerp' | 'variance' | 'lerpGradient';
        birdSize?: number;
        wingSpan?: number;
        speedLimit?: number;
        separation?: number;
        alignment?: number;
        cohesion?: number;
        quantity?: number;
    }

    interface VantaEffect {
        destroy: () => void;
    }

    export default function BIRDS(options: VantaBirdsOptions): VantaEffect;
}
