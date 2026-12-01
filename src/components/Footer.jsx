import React from 'react';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-shortcuts">
        <div className="shortcut-item">
          <kbd className="key-cap">tab</kbd>
          <span className="plus">+</span>
          <kbd className="key-cap">enter</kbd>
          <span className="shortcut-desc">restart test</span>
        </div>
        <div className="shortcut-item">
          <kbd className="key-cap">esc</kbd>
          <span className="shortcut-desc">reset</span>
        </div>
      </div>

      <div className="footer-info">
        <span className="status-dot"></span>
        <span>Standard 5-char word convention</span>
        <span className="footer-sep">•</span>
        <span>MongoDB Atlas sync</span>
      </div>
    </footer>
  );
}
