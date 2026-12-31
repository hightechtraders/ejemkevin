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
    'Opening Deriv WebSocket channel...',
    'Syncing R_100 & 1HZ75V digit bins...',
    'Arming circuit-breaker thresholds...',
    'Handing control to Traderejem...',
];

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

export const TradingPreloader: React.FC<TradingPreloaderProps> = ({
    appName = 'Traderejem',
    subtitle = 'SYNTHETIC EXECUTION ENGINE',
    minLoadingTime = 7000,
    onLoadingComplete,
}) => {
    const scopeCanvasRef = useRef<HTMLCanvasElement | null>(null);
    const overlayRef = useRef<HTMLDivElement | null>(null);
    const progressFillRef = useRef<HTMLDivElement | null>(null);
    const percentageTextRef = useRef<HTMLSpanElement | null>(null);
    const statusTextRef = useRef<HTMLSpanElement | null>(null);
    const binsRef = useRef<Array<HTMLDivElement | null>>([]);
    const ratioRef = useRef<number>(0);

    // 1. Horizontal tick-oscilloscope canvas (distinct from falling ticker rain)
    useEffect(() => {
        const canvas = scopeCanvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d', { alpha: true });
        if (!ctx) return;

        let animationFrameId: number;
        let phase = 0;
        let lastTime = performance.now();

        const resize = () => {
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            const rect = canvas.getBoundingClientRect();
            const w = Math.max(rect.width, 1);
            const h = Math.max(rect.height, 1);
            canvas.width = w * dpr;
            canvas.height = h * dpr;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        };
        resize();
        window.addEventListener('resize', resize);

        const draw = (now: number) => {
            const dt = Math.min((now - lastTime) / 1000, 0.05);
            lastTime = now;
            phase += dt * 3.2;

            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            const w = canvas.width / dpr;
            const h = canvas.height / dpr;

            ctx.clearRect(0, 0, w, h);

            // Baseline reference
            ctx.strokeStyle = 'rgba(34, 211, 238, 0.14)';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(0, h * 0.5);
            ctx.lineTo(w, h * 0.5);
            ctx.stroke();

            // Primary cyan signal trace
            ctx.strokeStyle = 'rgba(34, 211, 238, 0.72)';
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            for (let x = 0; x <= w; x += 4) {
                const nx = x / w;
                const env = Math.sin(nx * Math.PI);
                const wave =
                    Math.sin(x * 0.045 - phase) * 0.55 +
                    Math.sin(x * 0.11 + phase * 1.4) * 0.25 +
                    Math.cos(x * 0.02 + phase * 0.5) * 0.2;
                const y = h * 0.5 + wave * env * (h * 0.38);
                if (x === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
            }
            ctx.stroke();

            // Secondary sky/cobalt harmonic
            ctx.strokeStyle = 'rgba(2, 132, 199, 0.55)';
            ctx.lineWidth = 1.1;
            ctx.beginPath();
            for (let x = 0; x <= w; x += 6) {
                const y = h * 0.5 + Math.sin(x * 0.07 + phase * 1.9) * (h * 0.18);
                if (x === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
            }
            ctx.stroke();

            animationFrameId = requestAnimationFrame(draw);
        };

        animationFrameId = requestAnimationFrame(draw);
        return () => {
            window.removeEventListener('resize', resize);
            cancelAnimationFrame(animationFrameId);
        };
    }, []);

    // 2. Progress rail, digit-bin calibration, and fade-out completion
    useEffect(() => {
        const startTime = performance.now();
        let animationFrameId: number;
        let lastStepIndex = -1;
        let lastPct = -1;
        let completed = false;

        const tick = (now: number) => {
            const rawRatio = Math.min((now - startTime) / minLoadingTime, 1);
            ratioRef.current = rawRatio;
            const pct = Math.floor(rawRatio * 100);

            if (progressFillRef.current) {
                progressFillRef.current.style.transform = `scaleX(${rawRatio})`;
            }
            if (percentageTextRef.current && pct !== lastPct) {
                lastPct = pct;
                percentageTextRef.current.textContent = `${pct}%`;
            }

            const stepIndex = pct < 28 ? 0 : pct < 58 ? 1 : pct < 86 ? 2 : 3;
            if (stepIndex !== lastStepIndex && statusTextRef.current) {
                lastStepIndex = stepIndex;
                statusTextRef.current.textContent = LOADING_STEPS[stepIndex];
            }

            // Light up digit calibration bins progressively
            const litCount = Math.ceil(rawRatio * DIGITS.length);
            for (let i = 0; i < DIGITS.length; i++) {
                const el = binsRef.current[i];
                if (!el) continue;
                const isLit = i < litCount;
                const isActive = i === litCount - 1 && rawRatio < 1;
                el.dataset.state = isActive ? 'active' : isLit ? 'ready' : 'idle';
            }

            if (rawRatio < 1) {
                animationFrameId = requestAnimationFrame(tick);
            } else if (!completed) {
                completed = true;
                window.setTimeout(() => {
                    overlayRef.current?.classList.add('fade-out');
                    window.setTimeout(() => {
                        onLoadingComplete?.();
                    }, 600);
                }, 200);
            }
        };

        animationFrameId = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(animationFrameId);
    }, [minLoadingTime, onLoadingComplete]);

    return (
        <div ref={overlayRef} className="trading-preloader-overlay trj-boot-console">
            <div className="trj-scanline-backdrop" />

            <div className="trj-console-frame">
                <div className="trj-console-topbar">
                    <div className="trj-brand-group">
                        <span className="trj-beacon" />
                        <span className="trj-app-name">{appName}</span>
                        <span className="trj-subtitle">{subtitle}</span>
                    </div>
                    <span ref={percentageTextRef} className="trj-pct">
                        0%
                    </span>
                </div>

                <div className="trj-scope-wrap">
                    <div className="trj-scope-meta">
                        <span>TICK_SCOPE // WS_V3</span>
                        <span className="trj-live-tag">CALIBRATING</span>
                    </div>
                    <canvas ref={scopeCanvasRef} className="trj-scope-canvas" />
                </div>

                <div className="trj-bins-row" aria-hidden="true">
                    {DIGITS.map((digit, idx) => (
                        <div
                            key={digit}
                            ref={(node) => {
                                binsRef.current[idx] = node;
                            }}
                            className="trj-bin"
                            data-state="idle"
                        >
                            <span>{digit}</span>
                        </div>
                    ))}
                </div>

                <div className="trj-rail-track">
                    <div ref={progressFillRef} className="trj-rail-fill" />
                </div>

                <div className="trj-footer-row">
                    <span className="trj-caret">&gt;_</span>
                    <span ref={statusTextRef} className="trj-status">
                        {LOADING_STEPS[0]}
                    </span>
                </div>
            </div>
        </div>
    );
};
