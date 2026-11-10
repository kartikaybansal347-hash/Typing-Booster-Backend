import React, { useState, useRef, useEffect } from 'react';
import { THEMES } from '../data/themes';
export { THEMES };

export default function ThemeSwitcher({ theme = 'cyber-violet', setTheme }) {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef(null);

  const currentTheme = THEMES[theme] || THEMES['cyber-violet'];

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="theme-switcher-container" ref={menuRef}>
      <button
        type="button"
        className="header-theme-pill"
        onClick={() => setIsOpen(!isOpen)}
        title="Switch color theme"
        aria-label="Color theme selector"
      >
        <div className="theme-pill-dot" style={{ backgroundColor: currentTheme.accent }} />
        <span className="theme-pill-label">{currentTheme.name}</span>
        <svg
          width="12"
          height="12"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          className={`theme-chevron ${isOpen ? 'open' : ''}`}
        >
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>

      {isOpen && (
        <div className="theme-dropdown-menu">
          <div className="theme-dropdown-header">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <circle cx="12" cy="12" r="4" />
              <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
            </svg>
            <span>Color Themes</span>
          </div>

          <div className="theme-options-list">
            {Object.keys(THEMES).map((key) => {
              const item = THEMES[key];
              const isSelected = theme === key;

              return (
                <button
                  key={key}
                  type="button"
                  className={`theme-dropdown-item ${isSelected ? 'active' : ''}`}
                  onClick={() => {
                    setTheme(key);
                    setIsOpen(false);
                  }}
                >
                  <div className="theme-item-preview">
                    {item.preview.map((color, cIdx) => (
                      <span
                        key={cIdx}
                        className="theme-swatch"
                        style={{ backgroundColor: color }}
                      />
                    ))}
                  </div>

                  <div className="theme-item-info">
                    <span className="theme-item-name">{item.name}</span>
                    <span className="theme-item-desc">{item.tagline}</span>
                  </div>

                  {isSelected && (
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="var(--accent-primary)"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="theme-check-icon"
                    >
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
