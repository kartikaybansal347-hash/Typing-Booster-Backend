import React from 'react';

export default function Controls({ onRestart, onChangeParagraph, onGoHome }) {
  return (
    <div className="controls-container">
      <button
        type="button"
        id="restart-btn"
        className="action-button primary-action"
        onClick={onRestart}
        title="Restart current test (Tab + Enter)"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67"/>
        </svg>
        <span>Restart Test</span>
      </button>

      <button
        type="button"
        id="change-paragraph-btn"
        className="action-button secondary-action"
        onClick={onChangeParagraph}
        title="Load another text for this difficulty"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="16 3 21 3 21 8"/>
          <line x1="4" y1="20" x2="21" y2="3"/>
          <polyline points="21 16 21 21 16 21"/>
          <line x1="15" y1="15" x2="21" y2="21"/>
          <line x1="4" y1="4" x2="9" y2="9"/>
        </svg>
        <span>New Text</span>
      </button>

      {onGoHome && (
        <button
          type="button"
          id="change-difficulty-btn"
          className="action-button tertiary-action"
          onClick={onGoHome}
          title="Return to home and customize difficulty preferences"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
            <polyline points="9 22 9 12 15 12 15 22" />
          </svg>
          <span>Change Difficulty</span>
        </button>
      )}

      <div className="keyboard-shortcut-hint">
        <kbd className="key-cap">tab</kbd>
        <span className="plus">+</span>
        <kbd className="key-cap">enter</kbd>
        <span className="hint-text">- quick restart</span>
      </div>
    </div>
  );
}
