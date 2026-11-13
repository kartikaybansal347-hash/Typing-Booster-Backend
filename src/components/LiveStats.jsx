import React from 'react';
import { DIFFICULTY_CONFIGS } from '../data/paragraphs';

export default function LiveStats({
  timeLeft,
  totalTime,
  wpm,
  accuracy,
  errorCount,
  difficulty = 'medium',
  language = 'en',
  isTesting
}) {
  const progressPercent = totalTime > 0 ? ((totalTime - timeLeft) / totalTime) * 100 : 0;
  const diffConfig = DIFFICULTY_CONFIGS[difficulty] || DIFFICULTY_CONFIGS.medium;

  return (
    <div className={`live-stats-bar ${isTesting ? 'testing-active' : ''}`}>
      <div className="stat-group time-stat">
        <div className="stat-label">time</div>
        <div className="stat-value highlight-yellow">
          {timeLeft}
          <span className="stat-unit">s</span>
        </div>
      </div>

      <div className="stat-group">
        <div className="stat-label">wpm</div>
        <div className="stat-value">{wpm}</div>
      </div>

      <div className="stat-group">
        <div className="stat-label">accuracy</div>
        <div className="stat-value">
          {accuracy}
          <span className="stat-unit">%</span>
        </div>
      </div>

      <div className="stat-group">
        <div className="stat-label">errors</div>
        <div className={`stat-value ${errorCount > 0 ? 'text-error' : ''}`}>
          {errorCount}
        </div>
      </div>

      {/* Language badge */}
      <div className="stat-group language-tag">
        <div className="stat-label">lang</div>
        <div className="lang-stat-badge">
          {language === 'hi' ? '🇮🇳 Hindi' : '🇬🇧 English'}
        </div>
      </div>

      {/* Difficulty badge */}
      <div className="stat-group difficulty-tag">
        <div className="stat-label">difficulty</div>
        <div
          className="difficulty-badge"
          style={{
            color: diffConfig.badgeColor,
            background: `linear-gradient(135deg, ${diffConfig.badgeBg}, rgba(15, 23, 42, 0.4))`,
            borderColor: `${diffConfig.badgeColor}80`,
            boxShadow: `0 12px 24px -18px ${diffConfig.badgeColor}`
          }}
        >
          <span className="difficulty-badge-dot" />
          {diffConfig.name}
        </div>
      </div>

      {/* Progress bar along the bottom of the stats */}
      <div className="timer-progress-track">
        <div
          className="timer-progress-bar"
          style={{ width: `${progressPercent}%` }}
        />
      </div>
    </div>
  );
}
