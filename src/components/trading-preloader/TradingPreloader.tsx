// ==========================================
// FILE: src/components/trading-preloader/TradingPreloader.tsx
// ==========================================
import React, { useEffect, useRef } from 'react';
import './TradingPreloader.css';

interface TradingPreloaderProps {
    appName?: string;
    subtitle?: string;
    minLoadingTime?: number;
    onLoadingComplete?: () => void;
}

const LOADING_STEPS = [
    'Establishing secure WebSocket connection...',
    'Calibrating synthetic volatility feed indices...',
    'Initializing Traderejem digit matrix engine...',
    'Mounting workspace components...',
];

export const TradingPreloader: React.FC<TradingPreloaderProps> = ({
    appName = 'Traderejem',
    subtitle = 'LIVE DIGIT MATRIX · DERIV WORKSPACE',
    minLoadingTime = 7000,
    onLoadingComplete,
}) => {
    const rainCanvasRef = useRef<HTMLCanvasElement | null>(null);
    const overlayRef = useRef<HTMLDivElement | null>(null);
    const progressFillRef = useRef<HTMLDivElement | null>(null);
    const percentageTextRef = useRef<HTMLSpanElement | null>(null);
    const statusTextRef = useRef<HTMLSpanElement | null>(null);
    const stepBadgeRef = useRef<HTMLSpanElement | null>(null);

    // 1. Delta-time stabilized background ticker canvas (Cyan + Mint/Emerald)
    useEffect(() => {
        const canvas = rainCanvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d', { alpha: true });
        if (!ctx) return;

        let animationFrameId: number;
        let lastTime = performance.now();

        const setCanvasSize = () => {
            if (!canvas) return;
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            canvas.width = window.innerWidth * dpr;
            canvas.height = window.innerHeight * dpr;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        };
        setCanvasSize();
        window.addEventListener('resize', setCanvasSize);

        const symbols = [
            'R_100',
            'R_25',
            'BOOM1000',
            'CRASH500',
            '1HZ75V',
            '+2.15%',
            '-0.65%',
            'DIGIT_9',
            'OVER_2',
            '84%',
        ];
        const drops: Array<{
            x: number;
            y: number;
            speed: number;
            char: string;
            opacity: number;
            isEmerald: boolean;
        }> = [];
        const dropCount = window.innerWidth < 768 ? 48 : 90;

        for (let i = 0; i < dropCount; i++) {
            const char = symbols[Math.floor(Math.random() * symbols.length)];
            drops.push({
                x: Math.random() * window.innerWidth,
                y: Math.random() * window.innerHeight,
                speed: Math.random() * 55 + 70,
                char,
                opacity: Math.random() * 0.35 + 0.14,
                isEmerald: char.startsWith('+') || char.includes('84%') || char.includes('OVER'),
            });
        }

        const render = (now: number) => {
            const dt = Math.min((now - lastTime) / 1000, 0.05);
            lastTime = now;

            ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
            ctx.font = '11px "JetBrains Mono", monospace';

            for (let i = 0; i < drops.length; i++) {
                const drop = drops[i];
                drop.y += drop.speed * dt;

                if (drop.y > window.innerHeight + 20) {
                    drop.y = -20;
                    drop.x = Math.random() * window.innerWidth;
                    const nextChar = symbols[Math.floor(Math.random() * symbols.length)];
                    drop.char = nextChar;
                    drop.isEmerald =
                        nextChar.startsWith('+') ||
                        nextChar.includes('84%') ||
                        nextChar.includes('OVER');
                }

                ctx.fillStyle = drop.isEmerald
                    ? `rgba(16, 185, 129, ${drop.opacity})`
                    : `rgba(34, 211, 238, ${drop.opacity})`;

                ctx.fillText(drop.char, Math.round(drop.x), Math.round(drop.y));
            }

            animationFrameId = requestAnimationFrame(render);
        };

        animationFrameId = requestAnimationFrame(render);

        return () => {
            window.removeEventListener('resize', setCanvasSize);
            cancelAnimationFrame(animationFrameId);
        };
    }, []);

    // 2. GPU-composited progress bar & monotonic counter
    useEffect(() => {
        const startTime = performance.now();
        let animationFrameId: number;
        let lastStepIndex = -1;
        let lastDisplayedPct = -1;
        let completed = false;

        const updateCounter = (now: number) => {
            const elapsed = now - startTime;
            const rawRatio = Math.min(elapsed / minLoadingTime, 1);
            const progress = Math.floor(rawRatio * 100);

            if (progressFillRef.current) {
                progressFillRef.current.style.transform = `scaleX(${rawRatio})`;
            }
            if (percentageTextRef.current && progress !== lastDisplayedPct) {
                lastDisplayedPct = progress;
                percentageTextRef.current.textContent = `${progress}%`;
            }
            if (statusTextRef.current) {
                const stepIndex = progress < 30 ? 0 : progress < 60 ? 1 : progress < 85 ? 2 : 3;
                if (stepIndex !== lastStepIndex) {
                    lastStepIndex = stepIndex;
                    statusTextRef.current.textContent = LOADING_STEPS[stepIndex];
                    if (stepBadgeRef.current) {
                        stepBadgeRef.current.textContent = `0${stepIndex + 1}/04`;
                    }
                }
            }

            if (rawRatio < 1) {
                animationFrameId = requestAnimationFrame(updateCounter);
            } else if (!completed) {
                completed = true;
                window.setTimeout(() => {
                    if (overlayRef.current) {
                        overlayRef.current.classList.add('fade-out');
                    }
                    window.setTimeout(() => {
                        if (onLoadingComplete) {
                            onLoadingComplete();
                        }
                    }, 600);
                }, 200);
            }
        };

        animationFrameId = requestAnimationFrame(updateCounter);

        return () => cancelAnimationFrame(animationFrameId);
    }, [minLoadingTime, onLoadingComplete]);

    return (
        <div ref={overlayRef} className="trading-preloader-overlay">
            <div className="preloader-grid-bg" />
            <canvas ref={rainCanvasRef} className="market-rain-canvas" />
            <div className="preloader-glow-orb orb-1" />
            <div className="preloader-glow-orb orb-2" />

            <div className="preloader-card">
                <div className="preloader-pill">
                    <span className="pill-dot" />
                    <span>AUTHORIZED DERIV PARTNER</span>
                </div>

                <div className="brand-emblem">
                    <div className="pulse-ring" />
                    <div className="inner-core">
                        <svg
                            className="terminal-icon"
                            viewBox="0 0 24 24"
                            fill="none"
                            xmlns="http://www.w3.org/2000/svg"
                        >
                            <path
                                d="M12 2L2 7L12 12L22 7L12 2Z"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />
                            <path
                                d="M2 17L12 22L22 17"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />
                            <path
                                d="M2 12L12 17L22 12"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />
                        </svg>
                    </div>
                </div>

                <div className="preloader-titles">
                    <h1>{appName}</h1>
                    <p>{subtitle}</p>
                </div>

                <div className="progress-container">
                    <div className="progress-top-row">
                        <span ref={stepBadgeRef} className="step-tag">
                            01/04
                        </span>
                        <span ref={percentageTextRef} className="percentage-text">
                            0%
                        </span>
                    </div>

                    <div className="progress-track">
                        <div ref={progressFillRef} className="progress-fill" />
                    </div>

                    <div className="progress-meta">
                        <span ref={statusTextRef} className="status-text">
                            {LOADING_STEPS[0]}
                        </span>
                    </div>
                </div>
            </div>
        </div>
    );
};
