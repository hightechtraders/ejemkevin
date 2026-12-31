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

interface MarketPreset {
    symbol: string;
    label: string;
    basePrice: number;
    signal: string;
    confidence: string;
    digits: { digit: number; pct: number }[];
}

const MARKET_PRESETS: MarketPreset[] = [
    {
        symbol: 'R_100',
        label: 'Volatility 100',
        basePrice: 1428.73,
        signal: 'OVER 2',
        confidence: '84%',
        digits: [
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
        ],
    },
    {
        symbol: '1HZ100V',
        label: 'Volatility 100 (1s)',
        basePrice: 892.41,
        signal: 'UNDER 7',
        confidence: '81%',
        digits: [
            { digit: 0, pct: 12.4 },
            { digit: 1, pct: 13.1 },
            { digit: 2, pct: 11.5 },
            { digit: 3, pct: 10.8 },
            { digit: 4, pct: 12.9 },
            { digit: 5, pct: 11.0 },
            { digit: 6, pct: 9.8 },
            { digit: 7, pct: 6.4 },
            { digit: 8, pct: 6.2 },
            { digit: 9, pct: 5.9 },
        ],
    },
    {
        symbol: '1HZ75V',
        label: 'Volatility 75 (1s)',
        basePrice: 4312.18,
        signal: 'OVER 1',
        confidence: '88%',
        digits: [
            { digit: 0, pct: 5.8 },
            { digit: 1, pct: 6.3 },
            { digit: 2, pct: 11.9 },
            { digit: 3, pct: 12.4 },
            { digit: 4, pct: 10.7 },
            { digit: 5, pct: 13.2 },
            { digit: 6, pct: 11.1 },
            { digit: 7, pct: 9.9 },
            { digit: 8, pct: 10.2 },
            { digit: 9, pct: 8.5 },
        ],
    },
    {
        symbol: 'JD75',
        label: 'Jump 75 Index',
        basePrice: 2674.95,
        signal: 'UNDER 8',
        confidence: '86%',
        digits: [
            { digit: 0, pct: 10.9 },
            { digit: 1, pct: 11.6 },
            { digit: 2, pct: 12.2 },
            { digit: 3, pct: 10.4 },
            { digit: 4, pct: 11.8 },
            { digit: 5, pct: 10.1 },
            { digit: 6, pct: 11.3 },
            { digit: 7, pct: 9.7 },
            { digit: 8, pct: 6.1 },
            { digit: 9, pct: 5.9 },
        ],
    },
];

export const LandingPage: React.FC<LandingPageProps> = ({ onLogin, onSignup }) => {
    const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
    const [selectedPresetIdx, setSelectedPresetIdx] = useState(0);
    const [liveTick, setLiveTick] = useState(MARKET_PRESETS[0].basePrice);
    const [activeDigit, setActiveDigit] = useState(3);

    const activePreset = MARKET_PRESETS[selectedPresetIdx];

    const handleSelectPreset = (idx: number) => {
        setSelectedPresetIdx(idx);
        const nextPrice = MARKET_PRESETS[idx].basePrice;
        setLiveTick(nextPrice);
        const lastChar = Number(nextPrice.toFixed(2).slice(-1));
        if (!Number.isNaN(lastChar)) setActiveDigit(lastChar);
    };

    // Ambient terminal preview pulse synced to active market preset
    useEffect(() => {
        const tickInterval = setInterval(() => {
            const delta = (Math.random() - 0.48) * 1.4;
            setLiveTick(prev => {
                const next = Number((prev + delta).toFixed(2));
                const lastChar = Number(next.toFixed(2).slice(-1));
                if (!Number.isNaN(lastChar)) setActiveDigit(lastChar);
                return next;
            });
        }, 1100);
        return () => clearInterval(tickInterval);
    }, [selectedPresetIdx]);

    const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
        const rect = e.currentTarget.getBoundingClientRect();
        setMousePos({
            x: e.clientX - rect.left,
            y: e.clientY - rect.top,
        });
    };

    const handleLoginClick = (e: React.MouseEvent<HTMLButtonElement>) => {
        e.preventDefault();
        e.stopPropagation();
        onLogin();
    };

    const handleSignupClick = (e: React.MouseEvent<HTMLButtonElement>) => {
        e.preventDefault();
        e.stopPropagation();
        onSignup();
    };

    return (
        <div className="landing-container traderejem-theme single-page" onMouseMove={handleMouseMove}>
            <LiveChartBackground />

            <div
                className="mouse-glow"
                style={{ left: `${mousePos.x}px`, top: `${mousePos.y}px` }}
            />

            {/* Minimalist Glass Header */}
            <header className="landing-header">
                <div className="logo-area">
                    <div className="logo-badge-ring">
                        <BrandLogo width={28} height={28} fill="#00f0ff" />
                    </div>
                    <div className="brand-wordmark">
                        <span className="brand-name">TRADEREJEM</span>
                        <span className="brand-tag">DIGIT SKEW &amp; BOT TERMINAL</span>
                    </div>
                </div>

                <div className="header-actions">
                    <span className="status-indicator">
                        <span className="pulse-dot" />
                        <span>DERIV WS v3 · READY</span>
                    </span>
                    <button type="button" className="btn-signup-top" onClick={handleSignupClick}>
                        New Deriv Account
                    </button>
                    <button type="button" className="btn-login-top" onClick={handleLoginClick}>
                        Log in
                    </button>
                </div>
            </header>

            {/* Reversed Split Hero: Interactive Matrix Left, Positioning Right */}
            <main className="landing-hero-split">
                {/* Left Column: Interactive Digit Matrix Preview */}
                <div className="hero-matrix-col">
                    <div className="terminal-preview-card">
                        <div className="terminal-topbar">
                            <div className="matrix-tabs" role="tablist" aria-label="Synthetic Index Preview">
                                {MARKET_PRESETS.map((preset, idx) => (
                                    <button
                                        key={preset.symbol}
                                        type="button"
                                        className={`matrix-tab ${idx === selectedPresetIdx ? 'is-selected' : ''}`}
                                        onClick={() => handleSelectPreset(idx)}
                                    >
                                        {preset.symbol}
                                    </button>
                                ))}
                            </div>
                            <span className="terminal-live-pill">LIVE PREVIEW</span>
                        </div>

                        <div className="terminal-asset-row">
                            <div>
                                <span className="asset-code">
                                    {activePreset.symbol} · {activePreset.label.toUpperCase()}
                                </span>
                                <div className="asset-price">{liveTick.toFixed(2)}</div>
                            </div>
                            <div className="digit-callout">
                                <span className="callout-label">CURSOR DIGIT</span>
                                <span className="callout-digit">{activeDigit}</span>
                            </div>
                        </div>

                        <div className="digit-bars-grid">
                            {activePreset.digits.map(item => {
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
                            <span>
                                MATRIX BIAS: <strong>{activePreset.signal} ({activePreset.confidence})</strong>
                            </span>
                            <span className="circuit-ok">CIRCUIT BREAKER: ARMED</span>
                        </div>
                    </div>
                </div>

                {/* Right Column: Editorial Positioning & Capabilities */}
                <div className="hero-copy-col">
                    <div className="hero-eyebrow">
                        <span className="eyebrow-tag">OVER / UNDER &amp; RISE / FALL</span>
                        <span className="eyebrow-sep">/</span>
                        <span>OAUTH 2.0 DERIV WORKSPACE</span>
                    </div>

                    <h1 className="hero-title">
                        Spot digit skew early.{' '}
                        <span className="highlight-text">Execute with discipline.</span>
                    </h1>

                    <p className="hero-description">
                        Traderejem pairs live 0–9 last-digit distribution tracking with custom Blockly XML
                        strategies and hard profit/drawdown locks—so you never enter blind on 1-second
                        or standard volatility indices.
                    </p>

                    <div className="hero-actions">
                        <button type="button" className="btn-primary" onClick={handleLoginClick}>
                            <span>Connect with Deriv OAuth</span>
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                                <path d="M5 12h14M12 5l7 7-7 7" />
                            </svg>
                        </button>

                        <button type="button" onClick={handleSignupClick} className="btn-secondary">
                            Open Free Demo / Real Account
                        </button>
                    </div>

                    <div className="capability-grid">
                        <div className="cap-item">
                            <span className="cap-title">0–9 Digit Histogram</span>
                            <span className="cap-desc">Live cursor tracking &amp; Over/Under skew thresholds</span>
                        </div>
                        <div className="cap-item">
                            <span className="cap-title">Blockly XML Engine</span>
                            <span className="cap-desc">Run &amp; customize automated recovery bots</span>
                        </div>
                        <div className="cap-item">
                            <span className="cap-title">Hard Session Locks</span>
                            <span className="cap-desc">Auto-halt on take-profit or max drawdown breach</span>
                        </div>
                        <div className="cap-item">
                            <span className="cap-title">Direct Token Auth</span>
                            <span className="cap-desc">Official Deriv OAuth—zero password storage</span>
                        </div>
                    </div>
                </div>
            </main>

            {/* Compact Single-Page Footer */}
            <footer className="landing-footer compact-footer">
                <div className="footer-inner">
                    <p>&copy; {new Date().getFullYear()} <strong>Traderejem</strong> · Independent Deriv API Terminal</p>
                    <span className="risk-note">Synthetic indices carry financial risk · Always enforce stop-loss limits</span>
                </div>
            </footer>
        </div>
    );
};
