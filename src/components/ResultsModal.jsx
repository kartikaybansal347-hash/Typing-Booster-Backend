import React, { useState } from 'react';
import { DIFFICULTY_CONFIGS } from '../data/paragraphs';
import { HINDI_INPUT_MODES } from '../utils/transliterate';

export default function ResultsModal({
  stats,
  difficulty = 'medium',
  language = 'en',
  hindiInputMode = HINDI_INPUT_MODES.PHONETIC,
  pbInfo,
  onRestart,
  onNextParagraph,
  onGoHome
}) {
  const [copied, setCopied] = useState(false);

  const {
    netWpm,
    grossWpm,
    accuracy,
    errorCount,
    characters,
    consistency,
    timeline,
    duration
  } = stats;

  const diffConfig = DIFFICULTY_CONFIGS[difficulty] || DIFFICULTY_CONFIGS.medium;
  const languageLabel = language === 'hi'
    ? `Hindi (Devanagari${hindiInputMode === HINDI_INPUT_MODES.KRUTI_DEV_010 ? ' · Kruti Dev 010' : ''})`
    : 'English';

  const handleCopy = () => {
    const text = `⚡ TypingBooster Results:\n• WPM: ${netWpm} (Gross: ${grossWpm})\n• Accuracy: ${accuracy}%\n• Errors: ${errorCount}\n• Language: ${languageLabel}\n• Difficulty: ${diffConfig.name}\n• Mode: ${duration}s test\n• Consistency: ${consistency}%\nTested on TypingBooster Bilingual Typing Speed Platform`;
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }).catch(() => { });
  };

  // Generate SVG path for WPM timeline chart
  const renderChart = () => {
    if (!timeline || timeline.length < 2) return null;

    const width = 500;
    const height = 110;
    const padding = 14;

    const maxWpm = Math.max(...timeline.map(p => p.wpm), netWpm, 20);
    const minWpm = 0;

    const points = timeline.map((pt, idx) => {
      const x = padding + (idx / (timeline.length - 1)) * (width - padding * 2);
      const y = height - padding - ((pt.wpm - minWpm) / (maxWpm - minWpm || 1)) * (height - padding * 2);
      return { x, y, wpm: pt.wpm, second: pt.second, errors: pt.errors };
    });

    const pathD = points.reduce((acc, pt, idx) => {
      return idx === 0 ? `M ${pt.x} ${pt.y}` : `${acc} L ${pt.x} ${pt.y}`;
    }, '');

    // Area fill path
    const areaD = `${pathD} L ${points[points.length - 1].x} ${height - padding} L ${points[0].x} ${height - padding} Z`;

    return (
      <div className="timeline-chart-wrapper">
        <div className="chart-header">
          <span className="chart-title">WPM Progression</span>
          <span className="chart-peak">Peak: {Math.max(...timeline.map(p => p.wpm), netWpm)} WPM</span>
        </div>
        <svg viewBox={`0 0 ${width} ${height}`} className="wpm-svg-chart">
          <defs>
            <linearGradient id="wpmGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#e2b714" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#e2b714" stopOpacity="0.0" />
            </linearGradient>
          </defs>
          {/* Subtle grid lines */}
          <line x1={padding} y1={padding} x2={width - padding} y2={padding} stroke="#3c3e42" strokeDasharray="3 3" />
          <line x1={padding} y1={height / 2} x2={width - padding} y2={height / 2} stroke="#3c3e42" strokeDasharray="3 3" />
          <line x1={padding} y1={height - padding} x2={width - padding} y2={height - padding} stroke="#3c3e42" />

          {/* Area Fill */}
          <path d={areaD} fill="url(#wpmGradient)" />
          {/* Main Line */}
          <path d={pathD} fill="none" stroke="#e2b714" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />

          {/* Dots */}
          {points.map((pt, i) => (
            <circle
              key={i}
              cx={pt.x}
              cy={pt.y}
              r={points.length > 30 ? 2 : 3.5}
              fill="#e2b714"
              stroke="#26282b"
              strokeWidth="1.5"
            />
          ))}
        </svg>
      </div>
    );
  };

  return (
    <div className="results-container">
      {pbInfo && pbInfo.isNewBest && (
        <div className="new-pb-banner">
          <span className="pb-star">✨</span>
          <span>New Personal Best for {diffConfig.name} ({duration}s)! Previous: {pbInfo.previousBest} WPM</span>
          <span className="pb-star">✨</span>
        </div>
      )}

      <div className="results-card">
        {/* Main Big Stats */}
        <div className="results-hero">
          <div className="hero-stat-box main-wpm">
            <div className="hero-label">wpm</div>
            <div className="hero-value accent-yellow">{netWpm}</div>
            <div className="hero-subtext">net speed</div>
          </div>

          <div className="hero-stat-box">
            <div className="hero-label">acc</div>
            <div className="hero-value">{accuracy}%</div>
            <div className="hero-subtext">accuracy</div>
          </div>
        </div>

        {/* Detailed Breakdown Grid */}
        <div className="breakdown-grid">
          <div className="breakdown-item">
            <span className="item-label">language</span>
            <span className="item-value text-yellow">
              {language === 'hi' ? `🇮🇳 ${languageLabel}` : '🇬🇧 English'}
            </span>
          </div>

          <div className="breakdown-item">
            <span className="item-label">difficulty</span>
            <span
              className="item-value"
              style={{ color: diffConfig.badgeColor, fontWeight: 700 }}
            >
              {diffConfig.name}
            </span>
          </div>

          <div className="breakdown-item">
            <span className="item-label">test type</span>
            <span className="item-value text-yellow">time {duration}s</span>
          </div>

          <div className="breakdown-item">
            <span className="item-label">raw wpm</span>
            <span className="item-value">{grossWpm}</span>
          </div>

          <div className="breakdown-item">
            <span className="item-label">consistency</span>
            <span className="item-value">{consistency}%</span>
          </div>

          <div className="breakdown-item">
            <span className="item-label">characters</span>
            <span className="item-value">
              <span className="char-stat correct" title="Correct characters">{characters.correct}</span>
              <span className="char-stat-divider">/</span>
              <span className="char-stat incorrect" title="Incorrect characters">{characters.incorrect}</span>
              <span className="char-stat-divider">/</span>
              <span className="char-stat extra" title="Extra characters">{characters.extra}</span>
              <span className="char-stat-divider">/</span>
              <span className="char-stat missed" title="Missed characters">{characters.missed}</span>
            </span>
          </div>

          <div className="breakdown-item">
            <span className="item-label">personal best</span>
            <span className="item-value">
              {pbInfo ? `${pbInfo.newBest} WPM` : `${netWpm} WPM`}
            </span>
          </div>

          <div className="breakdown-item">
            <span className="item-label">total errors</span>
            <span className="item-value text-error">{errorCount}</span>
          </div>
        </div>

        {/* Timeline SVG Chart */}
        {renderChart()}

        {/* Action Buttons */}
        <div className="results-actions">
          <button
            type="button"
            id="results-next-btn"
            className="action-button primary-action highlight-btn"
            onClick={onNextParagraph}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <polyline points="9 18 15 12 9 6" />
            </svg>
            <span>Next Test</span>
          </button>

          <button
            type="button"
            id="results-retry-btn"
            className="action-button secondary-action"
            onClick={onRestart}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67" />
            </svg>
            <span>Retry Text</span>
          </button>

          {onGoHome && (
            <button
              type="button"
              id="results-home-btn"
              className="action-button secondary-action"
              onClick={onGoHome}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                <polyline points="9 22 9 12 15 12 15 22" />
              </svg>
              <span>Change Difficulty</span>
            </button>
          )}

          <button
            type="button"
            id="results-copy-btn"
            className="action-button tertiary-action"
            onClick={handleCopy}
            title="Copy results summary to clipboard"
          >
            {copied ? (
              <>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#4ade80" strokeWidth="2.5">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
                <span style={{ color: '#4ade80' }}>Copied!</span>
              </>
            ) : (
              <>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                  <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                </svg>
                <span>Share Score</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
