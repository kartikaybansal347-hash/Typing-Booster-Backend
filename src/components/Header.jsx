import React, { useState, useRef, useEffect } from 'react';
import { DIFFICULTY_CONFIGS, LANGUAGES } from '../data/paragraphs';

export default function Header({
  currentView,
  setCurrentView,
  language = 'en',
  setLanguage,
  difficulty,
  setDifficulty,
  timerOption,
  setTimerOption,
  soundEnabled,
  setSoundEnabled,
  authUser,
  onOpenAuth,
  onLogout
}) {  const timerOptions = [15, 30, 60, 120];
  const activeDiff = DIFFICULTY_CONFIGS[difficulty] || DIFFICULTY_CONFIGS.medium;
  const activeLang = LANGUAGES[language] || LANGUAGES.en;

  const [diffMenuOpen, setDiffMenuOpen] = useState(false);
  const [langMenuOpen, setLangMenuOpen] = useState(false);

  const diffMenuRef = useRef(null);
  const langMenuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (diffMenuRef.current && !diffMenuRef.current.contains(e.target)) {
        setDiffMenuOpen(false);
      }
      if (langMenuRef.current && !langMenuRef.current.contains(e.target)) {
        setLangMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="header">
      <div className="header-left">
        <button
          type="button"
          className="header-brand"
          onClick={() => setCurrentView('home')}
          title="Return to Home Page"
        >
          <div className="logo-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <rect x="2" y="4" width="20" height="16" rx="3" />
              <path d="M6 8h.01M10 8h.01M14 8h.01M18 8h.01M6 12h.01M10 12h.01M14 12h.01M18 12h.01M8 16h8" />
            </svg>
          </div>
          <div className="logo-text">
            <span className="brand-primary">typing</span>
            <span className="brand-accent">booster</span>
          </div>
        </button>

        {/* View Switcher Tabs */}
        <nav className="header-nav-tabs" aria-label="Main Navigation">
          <button
            type="button"
            className={`nav-tab-btn ${currentView === 'home' ? 'active' : ''}`}
            onClick={() => setCurrentView('home')}
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
              <polyline points="9 22 9 12 15 12 15 22" />
            </svg>
            <span>Home</span>
          </button>

          <button
            type="button"
            className={`nav-tab-btn ${currentView === 'test' ? 'active' : ''}`}
            onClick={() => setCurrentView('test')}
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="2" y="4" width="20" height="16" rx="3" />
              <path d="M6 8h.01M10 8h.01M14 8h.01M18 8h.01M6 12h.01M10 12h.01M14 12h.01M18 12h.01M8 16h8" />
            </svg>
            <span>Practice Test</span>
          </button>

          <button
            type="button"
            className={`nav-tab-btn ${currentView === 'profile' ? 'active' : ''}`}
            onClick={() => setCurrentView('profile')}
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
              <circle cx="12" cy="7" r="4" />
            </svg>
            <span>Profile</span>
          </button>
        </nav>
      </div>

      <div className="header-center">
        {/* Language Switcher Dropdown */}
        <div className="header-lang-container" ref={langMenuRef}>
          <button
            type="button"
            className="header-lang-pill"
            onClick={() => setLangMenuOpen(!langMenuOpen)}
            title="Switch typing language"
          >
            <span className="lang-pill-flag">{activeLang.flag}</span>
            <span className="lang-pill-name">{activeLang.name}</span>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <polyline points="6 9 12 15 18 9" />
            </svg>
          </button>

          {langMenuOpen && (
            <div className="header-lang-dropdown">
              <div className="lang-dropdown-header">Typing Language</div>
              {Object.keys(LANGUAGES).map((key) => {
                const lang = LANGUAGES[key];
                const isSelected = language === key;
                return (
                  <button
                    key={key}
                    type="button"
                    className={`lang-dropdown-item ${isSelected ? 'active' : ''}`}
                    onClick={() => {
                      setLanguage(key);
                      setLangMenuOpen(false);
                    }}
                  >
                    <span className="lang-dropdown-flag">{lang.flag}</span>
                    <div className="lang-dropdown-info">
                      <span className="lang-dropdown-title">{lang.name}</span>
                      <span className="lang-dropdown-sub">{lang.nativeName}</span>
                    </div>
                    {isSelected && (
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--accent-yellow)" strokeWidth="2.5">
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Difficulty Pill with Quick Dropdown */}
        <div className="header-diff-container" ref={diffMenuRef}>
          <button
            type="button"
            className="header-diff-pill"
            onClick={() => setDiffMenuOpen(!diffMenuOpen)}
            title="Click to quickly switch difficulty level"
          >
            <span className="diff-pill-dot" style={{ backgroundColor: activeDiff.badgeColor }}></span>
            <span className="diff-pill-label">{activeDiff.name}</span>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <polyline points="6 9 12 15 18 9" />
            </svg>
          </button>

          {diffMenuOpen && (
            <div className="header-diff-dropdown">
              <div className="diff-dropdown-header">Difficulty Level</div>
              {Object.keys(DIFFICULTY_CONFIGS).map((key) => {
                const conf = DIFFICULTY_CONFIGS[key];
                const isSelected = difficulty === key;
                return (
                  <button
                    key={key}
                    type="button"
                    className={`diff-dropdown-item ${isSelected ? 'active' : ''}`}
                    onClick={() => {
                      setDifficulty(key);
                      setDiffMenuOpen(false);
                    }}
                  >
                    <span className="diff-item-dot" style={{ backgroundColor: conf.badgeColor }}></span>
                    <span className="diff-item-name">{conf.name}</span>
                    <span className="diff-item-target">{conf.targetWpm}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Timer Mode Selector */}
        <div className="mode-selector" role="radiogroup" aria-label="Timer options">
          <div className="mode-label">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10"/>
              <polyline points="12 6 12 12 16 14"/>
            </svg>
            <span>time</span>
          </div>
          <div className="mode-pills">
            {timerOptions.map((time) => (
              <button
                key={time}
                type="button"
                className={`mode-pill ${timerOption === time ? 'active' : ''}`}
                onClick={() => setTimerOption(time)}
                title={`Set timer to ${time} seconds`}
              >
                {time}s
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="header-actions">
        {authUser ? (
          <div className="header-auth-group">
            <button
              type="button"
              className="header-user-pill"
              onClick={() => setCurrentView('profile')}
              title="Open Profile"
            >
              <span
                className="header-user-avatar"
                style={{ backgroundColor: authUser.avatarColor || '#10b981' }}
              >
                {(authUser.displayName || 'T').slice(0, 1).toUpperCase()}
              </span>
              <span className="header-user-name">{authUser.displayName || 'Typist'}</span>
            </button>
            <button
              type="button"
              className="header-logout-btn"
              onClick={onLogout}
              title="Log out"
            >
              Log out
            </button>
          </div>
        ) : (
          <button
            type="button"
            className="header-auth-btn"
            onClick={() => onOpenAuth && onOpenAuth('login')}
          >
            Log in / Sign up
          </button>
        )}

        <button
          type="button"
          className={`icon-button ${soundEnabled ? 'active' : 'muted'}`}
          onClick={() => setSoundEnabled(!soundEnabled)}
          title={soundEnabled ? 'Mute key click sounds' : 'Enable key click sounds'}
          aria-label={soundEnabled ? 'Mute sound' : 'Enable sound'}
        >
          {soundEnabled ? (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/>
              <path d="M15.54 8.46a5 5 0 0 1 0 7.07M19.07 4.93a10 10 0 0 1 0 14.14"/>
            </svg>
          ) : (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/>
              <line x1="23" y1="9" x2="17" y2="15"/>
              <line x1="17" y1="9" x2="23" y2="15"/>
            </svg>
          )}
        </button>
      </div>
    </header>
  );
}
