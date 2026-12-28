// ==========================================
// FILE: src/components/LandingPage.tsx
// ==========================================
import React, { useState, useEffect } from 'react';
import { BrandLogo } from './layout/app-logo/BrandLogo';
import { LiveChartBackground } from './LiveChartBackground';
import './LandingPage.scss';

interface LandingPageProps {
    onLogin: () => void;
    onSignup: () => void;
}

const SIMULATED_DIGITS = [
    { digit: 0, pct: 8.4 },
    { digit: 1, pct: 11.2 },
    { digit: 2, pct: 9.1 },
    { digit: 3, pct: 13.8 },
    { digit: 4, pct: 7.5 },
    { digit: 5, pct: 10.4 },
    { digit: 6, pct: 12.1 },
    { digit: 7, pct: 14.6 },
    { digit: 8, pct: 6.9 },
    { digit: 9, pct: 6.0 },
];

export const LandingPage: React.FC<LandingPageProps> = ({ onLogin, onSignup }) => {
    const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
    const [greeting, setGreeting] = useState('WELCOME, TRADER');
    const [liveTick, setLiveTick] = useState(1428.73);
    const [activeDigit, setActiveDigit] = useState(7);

    const fullSubtitleText =
        'PRECISION ALGORITHMIC EXECUTION FOR DERIV SYNTHETIC INDICES. COMBINE REAL-TIME DIGIT SKEW SCANNERS, BLOCKLY AUTOMATION, AND HARD CIRCUIT-BREAKER RISK CONTROLS.';
    const [typedSubtitle, setTypedSubtitle] = useState('');

    // Bulletproof Multi-Layer Network Time Sync (Fully independent of device clock)
    useEffect(() => {
        const calculateGreetingFromHour = (currentHour: number) => {
            const verifiedName = localStorage.getItem('trader_name');
            const displayName = verifiedName ? verifiedName.trim().toUpperCase() : 'TRADER';

            if (currentHour >= 5 && currentHour < 12) {
                setGreeting(`GOOD MORNING, ${displayName}`);
            } else if (currentHour >= 12 && currentHour < 17) {
                setGreeting(`GOOD AFTERNOON, ${displayName}`);
            } else if (currentHour >= 17 && currentHour < 21) {
                setGreeting(`GOOD EVENING, ${displayName}`);
            } else {
                setGreeting(`WELCOME, ${displayName}`);
            }
        };

        const fetchTrueEATTime = async () => {
            try {
                const response = await fetch('https://www.timeapi.io/api/Time/current/zone?timeZone=Africa/Nairobi');
                const data = await response.json();
                if (data && typeof data.hour === 'number') {
                    calculateGreetingFromHour(data.hour);
                    return;
                }
            } catch {
                // Fallback to secondary API
            }

            try {
                const response2 = await fetch('https://worldtimeapi.org/api/timezone/Africa/Nairobi');
                const data2 = await response2.json();
                if (data2 && data2.datetime) {
                    const timeString = data2.datetime.split('T')[1];
                    const hour = parseInt(timeString.substring(0, 2), 10);
                    calculateGreetingFromHour(hour);
                    return;
                }
            } catch {
                // Fallback to HTTP Date header
            }

            try {
                const headResponse = await fetch(window.location.href, { method: 'HEAD' });
                const serverDateHeader = headResponse.headers.get('Date');
                if (serverDateHeader) {
                    const serverDate = new Date(serverDateHeader);
                    const eatHour = (serverDate.getUTCHours() + 3) % 24;
                    calculateGreetingFromHour(eatHour);
                }
            } catch {
                // Keep default greeting
            }
        };

        fetchTrueEATTime();
        const timer = setInterval(fetchTrueEATTime, 600000);
        return () => clearInterval(timer);
    }, []);

    // Typewriter subtitle loop
    useEffect(() => {
        let currentIndex = 0;
        let isDeleting = false;
        const typingSpeed = 40;
        const pauseBeforeRestart = 5000;

        const interval = setInterval(() => {
            if (!isDeleting) {
                if (currentIndex <= fullSubtitleText.length) {
                    setTypedSubtitle(fullSubtitleText.slice(0, currentIndex));
                    currentIndex++;
                } else {
                    isDeleting = true;
                    setTimeout(() => {
                        isDeleting = false;
                        currentIndex = 0;
                    }, pauseBeforeRestart);
                }
            }
        }, typingSpeed);

        return () => clearInterval(interval);
    }, []);

    // Ambient terminal preview pulse
    useEffect(() => {
        const tickInterval = setInterval(() => {
            const delta = (Math.random() - 0.48) * 1.4;
            setLiveTick(prev => {
                const next = Number((prev + delta).toFixed(2));
                const lastChar = Number(next.toFixed(2).slice(-1));
                if (!Number.isNaN(lastChar)) setActiveDigit(lastChar);
                return next;
            });
        }, 1200);
        return () => clearInterval(tickInterval);
    }, []);

    const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
        const rect = e.currentTarget.getBoundingClientRect();
        setMousePos({
            x: e.clientX - rect.left,
            y: e.clientY - rect.top,
        });
    };

    return (
        <div className="landing-container traderejem-theme" onMouseMove={handleMouseMove}>
            <LiveChartBackground />

            <div
                className="mouse-glow"
                style={{ left: `${mousePos.x}px`, top: `${mousePos.y}px` }}
            />

            {/* Top Live Synthetic Market Ribbon */}
            <div className="market-ticker-bar">
                <div className="ticker-track">
                    {[0, 1].map(loopIdx => (
                        <React.Fragment key={loopIdx}>
                            <span className="ticker-item"><span className="symbol">R_100</span> <span className="up">+1.42%</span></span>
                            <span className="ticker-item"><span className="symbol">1HZ75V</span> <span className="up">+0.89%</span></span>
                            <span className="ticker-item"><span className="symbol">1HZ100V</span> <span className="up">+2.15%</span></span>
                            <span className="ticker-item"><span className="symbol">R_25</span> <span className="down">-0.65%</span></span>
                            <span className="ticker-item"><span className="symbol">BOOM1000</span> <span className="down">-0.34%</span></span>
                            <span className="ticker-item"><span className="symbol">CRASH500</span> <span className="up">+1.12%</span></span>
                            <span className="ticker-item"><span className="symbol">JD75</span> <span className="up">+1.84%</span></span>
                            <span className="ticker-item"><span className="symbol">RDBULL</span> <span className="up">+2.45%</span></span>
                            <span className="ticker-item"><span className="symbol">RDBEAR</span> <span className="down">-1.20%</span></span>
                            <span className="ticker-item"><span className="symbol">STPIND</span> <span className="up">+0.55%</span></span>
                        </React.Fragment>
                    ))}
                </div>
            </div>

            {/* Minimalist Glass Header */}
            <header className="landing-header">
                <div className="logo-area">
                    <div className="logo-badge-ring">
                        <BrandLogo width={28} height={28} fill="#00f0ff" />
                    </div>
                    <div className="brand-wordmark">
                        <span className="brand-name">TRADEREJEM</span>
                        <span className="brand-tag">QUANTUM TERMINAL</span>
                    </div>
                </div>

                <div className="header-actions">
                    <span className="status-indicator">
                        <span className="pulse-dot" />
                        <span>WS v3 · 11ms</span>
                    </span>
                    <button className="btn-signup-top" onClick={onSignup}>
                        Open Deriv Account
                    </button>
                    <button className="btn-login-top" onClick={onLogin}>
                        Log in
                    </button>
                </div>
            </header>

            {/* Asymmetric Split-Screen Hero */}
            <main className="landing-hero-split">
                <div className="hero-left">
                    <div className="hero-badge">
                        <span className="badge-dot" />
                        <span>{greeting} · AUTHORIZED DERIV PARTNER</span>
                    </div>

                    <h1 className="hero-title">
                        Trade synthetic markets with{' '}
                        <span className="highlight-text">algorithmic precision.</span>
                    </h1>

                    <div className="subtitle-container">
                        <span className="subtitle-placeholder">{fullSubtitleText}</span>
                        <p className="hero-subtitle subtitle-animated">
                            {typedSubtitle}
                            <span className="typing-cursor">_</span>
                        </p>
                    </div>

                    <div className="hero-actions">
                        <button className="btn-primary" onClick={onLogin}>
                            <span>Connect Deriv &amp; Launch</span>
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                                <path d="M5 12h14M12 5l7 7-7 7" />
                            </svg>
                        </button>

                        <button onClick={onSignup} className="btn-secondary">
                            Create Free Deriv Account
                        </button>
                    </div>

                    <div className="metrics-row">
                        <div className="metric-pill">
                            <span className="metric-value">&lt;15ms</span>
                            <span className="metric-label">Tick Stream</span>
                        </div>
                        <div className="metric-divider" />
                        <div className="metric-pill">
                            <span className="metric-value">OAuth 2.0</span>
                            <span className="metric-label">Zero Password Exposure</span>
                        </div>
                        <div className="metric-divider" />
                        <div className="metric-pill">
                            <span className="metric-value">24/7</span>
                            <span className="metric-label">Synthetic Coverage</span>
                        </div>
                    </div>
                </div>

                {/* Right Column: Live Simulated Quantum Scanner Card */}
                <div className="hero-right">
                    <div className="terminal-preview-card">
                        <div className="terminal-topbar">
                            <div className="window-dots">
                                <span />
                                <span />
                                <span />
                            </div>
                            <span className="terminal-title">TRADEREJEM // LIVE DIGIT MATRIX</span>
                            <span className="terminal-live-pill">STREAMING</span>
                        </div>

                        <div className="terminal-asset-row">
                            <div>
                                <span className="asset-code">R_100 · VOLATILITY 100</span>
                                <div className="asset-price">{liveTick.toFixed(2)}</div>
                            </div>
                            <div className="digit-callout">
                                <span className="callout-label">LAST DIGIT</span>
                                <span className="callout-digit">{activeDigit}</span>
                            </div>
                        </div>

                        <div className="digit-bars-grid">
                            {SIMULATED_DIGITS.map(item => {
                                const isHot = item.digit === activeDigit;
                                return (
                                    <div key={item.digit} className={`digit-col ${isHot ? 'is-active' : ''}`}>
                                        <span className="digit-pct">{item.pct}%</span>
                                        <div className="digit-bar-track">
                                            <div
                                                className="digit-bar-fill"
                                                style={{ height: `${Math.min(100, item.pct * 5.8)}%` }}
                                            />
                                        </div>
                                        <span className="digit-num">{item.digit}</span>
                                    </div>
                                );
                            })}
                        </div>

                        <div className="terminal-footer-bar">
                            <span>AI SKEW SIGNAL: <strong>OVER 2 · 84% CONF</strong></span>
                            <span className="circuit-ok">TP/SL GUARD: ARMED</span>
                        </div>
                    </div>
                </div>
            </main>

            {/* Bento Capability Grid */}
            <section className="bento-features-section">
                <div className="section-heading">
                    <span className="eyebrow">ENGINE ARCHITECTURE</span>
                    <h2>Built for disciplined automated &amp; manual execution</h2>
                </div>

                <div className="features-bento-grid">
                    <div className="feature-card card-wide">
                        <div className="card-header-row">
                            <span className="card-tag">REAL-TIME TELEMETRY</span>
                            <span className="card-metric">WebSocket v3</span>
                        </div>
                        <h3>Multi-Asset AI Digit &amp; Volatility Scanner</h3>
                        <p>
                            Continuously monitors tick distributions across Volatility 10–100 (1s), Boom/Crash, and Jump indices to surface high-probability Over/Under and Rise/Fall setups in real time.
                        </p>
                    </div>

                    <div className="feature-card">
                        <div className="card-header-row">
                            <span className="card-tag">VISUAL LOGIC</span>
                        </div>
                        <h3>Blockly Strategy Studio</h3>
                        <p>
                            Build, import, and run custom XML trading bots with instant stake, martingale, and tick-duration parameter controls.
                        </p>
                    </div>

                    <div className="feature-card">
                        <div className="card-header-row">
                            <span className="card-tag">CAPITAL PROTECTION</span>
                        </div>
                        <h3>Automated Circuit Breakers</h3>
                        <p>
                            Hard Take-Profit and Stop-Loss modals halt execution automatically the moment session targets or drawdown limits are hit.
                        </p>
                    </div>

                    <div className="feature-card card-wide">
                        <div className="card-header-row">
                            <span className="card-tag">DIRECT INTEGRATION</span>
                            <span className="card-metric">Demo &amp; Real</span>
                        </div>
                        <h3>Instant One-Click Account Switching</h3>
                        <p>
                            Connect securely via official Deriv OAuth 2.0 and switch seamlessly between virtual demo testing and live CR accounts without re-authenticating.
                        </p>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="landing-footer">
                <div className="footer-inner">
                    <p>&copy; {new Date().getFullYear()} <strong>Traderejem</strong> · Automated Trading Workspace powered by Deriv API.</p>
                    <span className="risk-note">Trading synthetic indices involves risk. Trade responsibly with strict stop-loss limits.</span>
                </div>
            </footer>
        </div>
    );
};
