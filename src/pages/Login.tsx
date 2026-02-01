import { GoogleLogo, WarningCircle } from '@phosphor-icons/react';
import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';

declare global {
    interface Window {
        VANTA: any;
        THREE: any;
    }
}

const Login: React.FC = () => {
    const { signInWithGoogle } = useAuth();
    const [vantaEffect, setVantaEffect] = useState<any>(null);
    const vantaRef = React.useRef<HTMLDivElement>(null);
    const [error, setError] = useState<string | null>(null);

    const handleGoogleSignIn = async () => {
        try {
            setError(null);
            await signInWithGoogle();
        } catch (error: any) {
            console.error('Failed to sign in', error);
            setError('Failed to sign in. Please try again.');
        }
    };

    React.useEffect(() => {
        const loadVanta = async () => {
            // Load Three.js first
            if (!window.THREE) {
                const threeScript = document.createElement('script');
                threeScript.src = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r134/three.min.js';
                threeScript.async = true;
                document.body.appendChild(threeScript);
                await new Promise((resolve) => (threeScript.onload = resolve));
            }

            // Load Vanta Birds
            const vantaScript = document.createElement('script');
            vantaScript.src = 'https://cdn.jsdelivr.net/npm/vanta@latest/dist/vanta.birds.min.js';
            vantaScript.async = true;
            document.body.appendChild(vantaScript);

            vantaScript.onload = () => {
                if (!vantaEffect && vantaRef.current && window.VANTA) {
                    setVantaEffect(
                        window.VANTA.BIRDS({
                            el: vantaRef.current,
                            mouseControls: true,
                            touchControls: true,
                            gyroControls: false,
                            minHeight: 200.0,
                            minWidth: 200.0,
                            scale: 1.0,
                            scaleMobile: 1.0,
                            backgroundColor: 0xf8fafc,
                            color1: 0x2563eb, // Main Blue
                            color2: 0xf472b6, // Accent Pink
                            birdSize: 1.5,
                            wingSpan: 30.0,
                            speedLimit: 5.0,
                            separation: 20.0,
                            alignment: 20.0,
                            cohesion: 20.0,
                            quantity: 4.0,
                        })
                    );
                }
            };
        };

        loadVanta();

        return () => {
            if (vantaEffect) vantaEffect.destroy();
        };
    }, [vantaEffect]);

    return (
        <div
            ref={vantaRef}
            className="min-h-screen flex flex-col items-center justify-center p-6 bg-slate-50 overflow-hidden relative font-sans text-slate-900"
        >
            {/* Header */}
            <header className="fixed top-0 left-0 right-0 px-8 py-6 flex items-center justify-between w-full max-w-7xl mx-auto z-20">
                <div className="flex items-center gap-3">
                    <div className="flex items-center justify-center">
                        {/* Typographic Logo Replacement */}
                        <span className="font-display font-black text-3xl tracking-tight text-[#2c3e50]">
                            eformsign
                        </span>
                    </div>
                    <div className="h-8 w-px bg-slate-300 mx-2"></div>
                    <div className="flex flex-col">
                        <h2 className="text-sm font-bold tracking-tight text-slate-800 leading-tight">
                            클라우드사업본부
                        </h2>
                        <span className="text-[10px] font-medium text-slate-500 tracking-wider uppercase">
                            Cloud Business Division
                        </span>
                    </div>
                </div>
            </header>

            <main className="w-full max-w-lg mt-16 relative z-10">
                <div className="glass-panel rounded-3xl p-10 md:p-12 shadow-2xl relative overflow-hidden backdrop-blur-xl border border-white/60 bg-white/40">
                    <div className="absolute -top-32 -right-32 w-64 h-64 bg-blue-500/20 rounded-full blur-3xl mix-blend-multiply animate-pulse"></div>
                    <div className="absolute -bottom-32 -left-32 w-64 h-64 bg-cyan-400/20 rounded-full blur-3xl mix-blend-multiply animate-pulse delay-[2000ms]"></div>

                    <div className="relative z-10">
                        <div className="text-center mb-8">
                            <h1 className="text-3xl font-black tracking-tight mb-4 text-slate-900 drop-shadow-sm">
                                업무 평가 시스템
                            </h1>
                            <p className="text-base text-slate-600 font-medium leading-relaxed">
                                공정하고 투명한 성과 관리를 위한
                                <br />
                                클라우드사업본부 전용 플랫폼입니다.
                            </p>
                        </div>

                        {error && (
                            <div className="bg-red-50/90 backdrop-blur-md border border-red-200 text-red-600 px-5 py-4 rounded-2xl flex items-center gap-3 text-sm mb-4 animate-shake shadow-sm">
                                <WarningCircle size={20} weight="fill" className="shrink-0" />
                                {error}
                            </div>
                        )}

                        <div className="space-y-6">
                            <button
                                onClick={handleGoogleSignIn}
                                className="w-full flex items-center justify-center gap-4 h-16 rounded-2xl bg-white/80 hover:bg-white border border-white/60 shadow-lg hover:shadow-xl hover:shadow-blue-500/10 transition-all duration-300 font-bold text-slate-700 group relative overflow-hidden transform hover:-translate-y-1"
                            >
                                <div className="absolute inset-0 bg-gradient-to-r from-blue-50 via-white to-blue-50 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                                <GoogleLogo className="w-6 h-6 text-slate-700 relative z-10" weight="bold" />
                                <span className="relative z-10 text-lg tracking-tight">Google 계정으로 로그인</span>
                            </button>
                            <p className="text-center text-xs text-slate-500 opacity-70 font-medium">
                                @forcs.com 계정으로만 이용 가능합니다
                            </p>
                        </div>
                    </div>
                </div>

                <p className="text-center mt-8 text-sm text-slate-500 opacity-60">
                    © 2026 성과관리 시스템. Secure Cloud Environment.
                </p>
            </main>
        </div>
    );
};

export default Login;
