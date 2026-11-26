import React, { useState, useEffect } from 'react';
import { DIFFICULTY_CONFIGS, LANGUAGES, getRandomParagraph } from '../data/paragraphs';
import { HINDI_INPUT_MODES } from '../utils/transliterate';

export default function HomePage({
  language = 'en',
  setLanguage,
  hindiInputMode,
  setHindiInputMode,
  difficulty,
  setDifficulty,
  timerOption,
  setTimerOption,
  soundEnabled,
  setSoundEnabled,
  personalBest,
  overallBest,
  totalTests,
  onStartTest,
  onGoProfile,
}) {
  const [sampleParagraph, setSampleParagraph] = useState(() =>
    getRandomParagraph(difficulty, language)
  );

  useEffect(() => {
    setSampleParagraph(getRandomParagraph(difficulty, language));
  }, [difficulty, language]);

  const timerOptions = [15, 30, 60, 120];

  const handleDifficultySelect = (diffKey) => {
    setDifficulty(diffKey);
    const sample = getRandomParagraph(diffKey, language);
    if (sample) setSampleParagraph(sample);
  };

  const handleLanguageSelect = (langKey) => {
    setLanguage(langKey);
    const sample = getRandomParagraph(difficulty, langKey);
    if (sample) setSampleParagraph(sample);
  };

  const currentDiffConfig = DIFFICULTY_CONFIGS[difficulty] || DIFFICULTY_CONFIGS.medium;
  const currentLangConfig = LANGUAGES[language] || LANGUAGES.en;

  // Determine user rank title based on overall best
  const getRankTitle = (wpm) => {
    if (wpm >= 100) return { title: 'Grandmaster Typist', icon: '👑', color: '#a855f7' };
    if (wpm >= 80) return { title: 'Speed Demon', icon: '⚡', color: '#f59e0b' };
    if (wpm >= 60) return { title: 'Fluent Typist', icon: '🚀', color: '#3b82f6' };
    if (wpm >= 40) return { title: 'Proficient Typist', icon: '🎯', color: '#10b981' };
    return { title: 'Keyboard Apprentice', icon: '🌱', color: '#6ee7b7' };
  };

  const rank = getRankTitle(overallBest);

  return (
    <div className="home-container">
      {/* Hero Section */}
      <section className="home-hero">
        <div className="hero-badge">
          <span className="badge-glow-dot"></span>
          <span>Bilingual Adaptive Typing Mastery</span>
        </div>
        <h1 className="hero-title">
          Boost Your Typing Speed <br />
          <span className="hero-gradient-text">In English & Hindi</span>
        </h1>
        <p className="hero-subtitle">
          Practice typing in English or Hindi using your standard English keyboard.
          No special Hindi keyboard or software needed — choose your difficulty level and start mastering the keys.
        </p>

        <div className="hero-cta-group">
          <button
            type="button"
            className="home-primary-btn"
            onClick={() => onStartTest()}
          >
            <span>Start Typing Test</span>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="5" y1="12" x2="19" y2="12"></line>
              <polyline points="12 5 19 12 12 19"></polyline>
            </svg>
          </button>

          <button
            type="button"
            className="home-secondary-btn"
            onClick={() => {
              setTimerOption(15);
              onStartTest();
            }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon>
            </svg>
            <span>Quick 15s Sprint</span>
          </button>

          {onGoProfile && (
            <button
              type="button"
              className="home-profile-btn"
              onClick={onGoProfile}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
              <span>My Profile</span>
            </button>
          )}
        </div>

        <div className="hero-keyboard-hint">
          <span className="hint-label">Tip:</span> Press <kbd className="key-cap">Enter</kbd> to launch test immediately
        </div>
      </section>

      {/* Language Selection Bar */}
      <section className="language-section">
        <div className="language-selector-box">
          <div className="language-selector-header">
            <div className="section-tag">LANGUAGE PREFERENCE</div>
            <h3 className="language-box-title">Select Typing Language</h3>
            <p className="language-box-subtitle">
              Switch between English and Hindi. In Hindi mode, you type using standard English keys effortlessly!
            </p>
          </div>

          <div className="language-options-grid">
            {Object.keys(LANGUAGES).map((key) => {
              const lang = LANGUAGES[key];
              const isSelected = language === key;
              return (
                <div
                  key={key}
                  className={`language-card ${isSelected ? 'selected' : ''}`}
                  onClick={() => handleLanguageSelect(key)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleLanguageSelect(key);
                    }
                  }}
                >
                  <div className="lang-card-flag">{lang.flag}</div>
                  <div className="lang-card-content">
                    <div className="lang-card-title-row">
                      <span className="lang-card-name">{lang.name}</span>
                      <span className="lang-card-native">({lang.nativeName})</span>
                    </div>
                    <span className="lang-card-desc">{lang.tagline}</span>
                  </div>
                  {isSelected ? (
                    <div className="lang-card-check">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                    </div>
                  ) : (
                    <span className="lang-card-select-hint">Select</span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Difficulty Level Preference Selection Section */}
      <section className="difficulty-section" id="difficulty-selection">
        <div className="section-header">
          <div className="section-tag">PREFERENCE SELECTION</div>
          <h2 className="section-title">Select Your Difficulty Level</h2>
          <p className="section-subtitle">
            Tailor the vocabulary, punctuation, and structural complexity to match your current skill level in {currentLangConfig.name}.
          </p>
        </div>

        <div className="difficulty-grid">
          {Object.keys(DIFFICULTY_CONFIGS).map((key) => {
            const config = DIFFICULTY_CONFIGS[key];
            const isSelected = difficulty === key;

            return (
              <div
                key={key}
                className={`difficulty-card ${isSelected ? 'selected' : ''}`}
                onClick={() => handleDifficultySelect(key)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleDifficultySelect(key);
                  }
                }}
                style={{
                  '--card-accent': config.badgeColor,
                  '--card-accent-bg': config.badgeBg
                }}
              >
                <div className="card-top">
                  <div className="card-icon-wrap" style={{ backgroundColor: config.badgeBg, color: config.badgeColor }}>
                    {key === 'easy' && (
                      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                        <path d="M12 22v-9" />
                        <path d="M9 13a4.5 4.5 0 0 0 6 0c0-2-2-4.5-3-5.5-1 1-3 3.5-3 5.5z" />
                        <path d="M12 13V6" />
                        <path d="M12 6a3 3 0 0 0-3-3c0 2 1.5 3 3 3z" />
                        <path d="M12 6a3 3 0 0 1 3-3c0 2-1.5 3-3 3z" />
                      </svg>
                    )}
                    {key === 'medium' && (
                      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                        <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
                      </svg>
                    )}
                    {key === 'hard' && (
                      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                        <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z" />
                      </svg>
                    )}
                    {key === 'expert' && (
                      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                        <path d="m2 4 3 12h14l3-12-6 7-4-7-4 7-6-7zm3 16h14" />
                      </svg>
                    )}
                  </div>

                  <div className="card-badge" style={{ color: config.badgeColor, backgroundColor: config.badgeBg }}>
                    {config.targetWpm}
                  </div>
                </div>

                <div className="card-header-info">
                  <h3 className="card-title">{config.name}</h3>
                  <span className="card-tagline">{config.tagline}</span>
                </div>

                <p className="card-description">{config.description}</p>

                <div className="card-meta-list">
                  <div className="card-meta-item">
                    <span className="meta-label">Vocabulary:</span>
                    <span className="meta-val">{config.vocabulary}</span>
                  </div>
                  <div className="card-meta-item">
                    <span className="meta-label">Punctuation:</span>
                    <span className="meta-val">{config.punctuation}</span>
                  </div>
                </div>

                <div className="card-selection-footer">
                  {isSelected ? (
                    <div className="selected-indicator">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                      <span>Selected Preference</span>
                    </div>
                  ) : (
                    <span className="select-prompt">Click to Select</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Session Preferences Panel */}
      <section className="preferences-section">
        <div className="pref-box">
          {language === 'hi' && (
            <div className="pref-row">
              <div className="pref-info">
                <div className="pref-title">
                  <span>Hindi Input Method</span>
                </div>
                <p className="pref-desc">Choose phonetic typing or the Kruti Dev 010 keyboard layout.</p>
              </div>
              <div className="pref-pills" role="group" aria-label="Hindi input method">
                <button
                  type="button"
                  className={`pref-pill ${hindiInputMode === HINDI_INPUT_MODES.PHONETIC ? 'active' : ''}`}
                  onClick={() => setHindiInputMode(HINDI_INPUT_MODES.PHONETIC)}
                  aria-pressed={hindiInputMode === HINDI_INPUT_MODES.PHONETIC}
                >
                  <span className="pill-number">Phonetic</span>
                  <span className="pill-unit">English spelling</span>
                </button>
                <button
                  type="button"
                  className={`pref-pill ${hindiInputMode === HINDI_INPUT_MODES.KRUTI_DEV_010 ? 'active' : ''}`}
                  onClick={() => setHindiInputMode(HINDI_INPUT_MODES.KRUTI_DEV_010)}
                  aria-pressed={hindiInputMode === HINDI_INPUT_MODES.KRUTI_DEV_010}
                >
                  <span className="pill-number">Kruti Dev 010</span>
                  <span className="pill-unit">Keyboard layout</span>
                </button>
              </div>
            </div>
          )}

          <div className="pref-row">
            <div className="pref-info">
              <div className="pref-title">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="10" />
                  <polyline points="12 6 12 12 16 14" />
                </svg>
                <span>Test Duration</span>
              </div>
              <p className="pref-desc">Choose how long you want each typing challenge to run.</p>
            </div>
            <div className="pref-pills">
              {timerOptions.map((time) => (
                <button
                  key={time}
                  type="button"
                  className={`pref-pill ${timerOption === time ? 'active' : ''}`}
                  onClick={() => setTimerOption(time)}
                >
                  <span className="pill-number">{time}</span>
                  <span className="pill-unit">sec</span>
                </button>
              ))}
            </div>
          </div>

          <div className="pref-row">
            <div className="pref-info">
              <div className="pref-title">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                  <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                </svg>
                <span>Acoustic Key Feedback</span>
              </div>
              <p className="pref-desc">Crisp mechanical switch sounds for tactile acoustic feedback.</p>
            </div>
            <button
              type="button"
              className={`toggle-switch-btn ${soundEnabled ? 'active' : ''}`}
              onClick={() => setSoundEnabled(!soundEnabled)}
              aria-label="Toggle sound"
            >
              <div className="switch-knob"></div>
              <span className="switch-text">{soundEnabled ? 'Sound On' : 'Muted'}</span>
            </button>
          </div>

        </div>
      </section>

      {/* Live Sample Text Preview */}
      <section className="preview-section">
        <div className="preview-card">
          <div className="preview-header">
            <div className="preview-title-wrap">
              <span className="preview-badge" style={{ color: currentDiffConfig.badgeColor, backgroundColor: currentDiffConfig.badgeBg }}>
                {currentDiffConfig.name} Mode Preview
              </span>
              <span className="preview-lang-badge">
                {currentLangConfig.flag} {currentLangConfig.name}
              </span>
            </div>
            <button
              type="button"
              className="preview-refresh-btn"
              onClick={() => {
                const sample = getRandomParagraph(difficulty, language);
                if (sample) setSampleParagraph(sample);
              }}
              title="Show another sample text"
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67" />
              </svg>
              <span>Shuffle Sample</span>
            </button>
          </div>

          <div className="preview-text-box">
            {language === 'hi' ? (
              <>
                <div className="preview-devanagari-box">
                  <span className="devanagari-tag">हिंदी देवनागरी पाठ (Devanagari Script):</span>
                  <p className="devanagari-quote">{sampleParagraph?.text}</p>
                </div>
                {sampleParagraph?.romanText && (
                  <div className="preview-roman-box">
                    <span className="roman-tag">Type using standard English keys:</span>
                    <p className="preview-quote">"{sampleParagraph.romanText}"</p>
                  </div>
                )}
              </>
            ) : (
              <p className="preview-quote">"{sampleParagraph?.text}"</p>
            )}
          </div>

          <div className="preview-footer">
            <div className="preview-meta">
              <span>Target: <strong>{currentDiffConfig.targetWpm}</strong></span>
              <span className="sep">•</span>
              <span>Length: <strong>{sampleParagraph?.text ? sampleParagraph.text.split(' ').length : 0} words</strong></span>
              <span className="sep">•</span>
              <span>Duration: <strong>{timerOption} seconds</strong></span>
            </div>
            <button
              type="button"
              className="preview-launch-btn"
              onClick={() => onStartTest()}
            >
              <span>Practice This Level Now</span>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <polyline points="9 18 15 12 9 6"></polyline>
              </svg>
            </button>
          </div>
        </div>
      </section>

      {/* Stats & Motivation Banner */}
      <section className="stats-banner">
        <div className="stat-card">
          <div className="stat-icon-circle">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
            </svg>
          </div>
          <div className="stat-info">
            <span className="stat-num">{personalBest > 0 ? `${personalBest} WPM` : '--'}</span>
            <span className="stat-sub">Personal Best ({currentLangConfig.badge} • {timerOption}s)</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon-circle">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
              <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
              <path d="M4 22h16" />
              <path d="M10 14.66V17c0 .55-.45 1-1 1H7" />
              <path d="M14 14.66V17c0 .55.45 1 1 1h2" />
              <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
            </svg>
          </div>
          <div className="stat-info">
            <span className="stat-num">{overallBest > 0 ? `${overallBest} WPM` : '--'}</span>
            <span className="stat-sub">All-Time Peak Record</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon-circle">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
              <polyline points="22 4 12 14.01 9 11.01" />
            </svg>
          </div>
          <div className="stat-info">
            <span className="stat-num">{totalTests}</span>
            <span className="stat-sub">Tests Completed</span>
          </div>
        </div>

        <div className="stat-card rank-card">
          <div className="stat-icon-circle" style={{ backgroundColor: `${rank.color}22`, color: rank.color }}>
            <span style={{ fontSize: '1.25rem' }}>{rank.icon}</span>
          </div>
          <div className="stat-info">
            <span className="stat-num" style={{ color: rank.color }}>{rank.title}</span>
            <span className="stat-sub">Current Skill Tier</span>
          </div>
        </div>
      </section>

      {/* Pro Training Tips */}
      <section className="tips-section">
        <h3 className="tips-heading">Keys to High-Speed Fluency</h3>
        <div className="tips-grid">
          <div className="tip-box">
            <div className="tip-number">01</div>
            <h4>Accuracy Breeds Speed</h4>
            <p>Never rush keystrokes. Typing at 98%+ accuracy allows your brain to build fluid muscle patterns. Speed is an inevitable byproduct of precision.</p>
          </div>
          <div className="tip-box">
            <div className="tip-number">02</div>
            <h4>Anchor on the Home Row</h4>
            <p>Rest your index fingers on the F and J bumps. Always return to this home position to build blind spatial awareness of every letter.</p>
          </div>
          <div className="tip-box">
            <div className="tip-number">03</div>
            <h4>Hindi Typing on English Keys</h4>
            <p>In Hindi mode, simply type the Romanized words with your English keyboard. The Devanagari live guide shows authentic Hindi in real time!</p>
          </div>
        </div>
      </section>
    </div>
  );
}
