import React, { useRef, useState, useLayoutEffect, useEffect } from 'react';
import { HINDI_INPUT_MODES, splitGraphemes } from '../utils/transliterate';

export default function TypingArea({
  words,
  romanWords = [],
  typedWords,
  currentInput,
  rawInput = '',
  currWordIndex,
  onCharInput,
  onBackspace,
  onSpace,
  isTesting,
  isFinished,
  language = 'en',
  hindiInputMode = HINDI_INPUT_MODES.PHONETIC
}) {
  const wordsBoxRef = useRef(null);
  const activeWordRef = useRef(null);
  const inputRef = useRef(null);

  const [isWindowFocused, setIsWindowFocused] = useState(true);
  const [capsLockActive, setCapsLockActive] = useState(false);
  const [caretPos, setCaretPos] = useState({ left: 0, top: 4, height: 32, visible: true });

  // Keep hidden input focused
  useEffect(() => {
    const focusInput = () => {
      if (!isFinished && inputRef.current) {
        inputRef.current.focus({ preventScroll: true });
      }
    };
    focusInput();

    const handleWindowFocus = () => {
      setIsWindowFocused(true);
      focusInput();
    };
    const handleWindowBlur = () => {
      setIsWindowFocused(false);
    };

    window.addEventListener('focus', handleWindowFocus);
    window.addEventListener('blur', handleWindowBlur);

    return () => {
      window.removeEventListener('focus', handleWindowFocus);
      window.removeEventListener('blur', handleWindowBlur);
    };
  }, [isFinished, currWordIndex]);

  // Reset scroll to top when test restarts or new words load
  useEffect(() => {
    if (currWordIndex === 0 && wordsBoxRef.current) {
      wordsBoxRef.current.scrollTop = 0;
    }
  }, [currWordIndex, words]);

  // Caret calculation & smooth line scrolling
  useLayoutEffect(() => {
    if (!wordsBoxRef.current || !activeWordRef.current) return;

    const updateCaretPosition = () => {
      const box = wordsBoxRef.current;
      const wordEl = activeWordRef.current;
      if (!box || !wordEl) return;

      const boxRect = box.getBoundingClientRect();
      const charEls = wordEl.querySelectorAll('.char');

      if (charEls.length === 0) return;

      const inputLen = splitGraphemes(currentInput).length;

      // Caret X & Y in words-box content space
      let targetCharEl = null;
      let isAtEnd = false;

      if (inputLen === 0) {
        targetCharEl = charEls[0];
        isAtEnd = false;
      } else if (inputLen < charEls.length) {
        targetCharEl = charEls[inputLen];
        isAtEnd = false;
      } else {
        targetCharEl = charEls[charEls.length - 1];
        isAtEnd = true;
      }

      const charRect = targetCharEl.getBoundingClientRect();
      const caretLeft = (isAtEnd ? charRect.right : charRect.left) - boxRect.left + box.scrollLeft;
      const caretTop = charRect.top - boxRect.top + box.scrollTop;
      const caretHeight = charRect.height > 0 ? charRect.height : 32;

      setCaretPos({
        left: Math.max(0, caretLeft),
        top: Math.max(0, caretTop),
        height: caretHeight || 32,
        visible: true
      });

      // Discrete line-based smooth scroll: keep active line in view
      // Line 1 is at ~0px, Line 2 is at ~54px, Line 3 is at ~108px.
      const wordOffsetTop = wordEl.offsetTop;
      const style = window.getComputedStyle(box);
      const rowGap = parseFloat(style.rowGap) || 10;
      const singleLineHeight = (wordEl.offsetHeight || 44) + rowGap;

      // Only scroll when the active line drops to line 3 or deeper (> 1.4 lines)
      // to keep the active line centered (as the second line in view)
      if (wordOffsetTop > singleLineHeight * 1.4) {
        const targetScroll = Math.max(0, wordOffsetTop - singleLineHeight);
        if (Math.abs(box.scrollTop - targetScroll) > 4) {
          box.scrollTo({
            top: targetScroll,
            behavior: 'smooth'
          });
        }
      } else if (box.scrollTop > 0 && wordOffsetTop <= singleLineHeight * 1.4) {
        box.scrollTo({ top: 0, behavior: 'smooth' });
      }
    };

    updateCaretPosition();
    window.addEventListener('resize', updateCaretPosition);
    return () => window.removeEventListener('resize', updateCaretPosition);
  }, [currWordIndex, currentInput, words]);

  // Handle global key events for direct input capture
  const handleKeyDown = (e) => {
    if (e.getModifierState) {
      setCapsLockActive(e.getModifierState('CapsLock'));
    }

    if (isFinished) return;

    // Ignore modifier combinations like Ctrl+C, Ctrl+V (except Ctrl+Backspace)
    if (e.ctrlKey || e.altKey || e.metaKey) {
      if (e.key === 'Backspace') {
        e.preventDefault();
        onBackspace(true); // whole-word backspace
      }
      return;
    }

    // Space key: commits current word
    if (e.key === ' ') {
      e.preventDefault();
      onSpace();
      return;
    }

    // Backspace: removes single character
    if (e.key === 'Backspace') {
      e.preventDefault();
      onBackspace(false);
      return;
    }

    // Single character typing (letters, digits, punctuation)
    if (e.key.length === 1) {
      e.preventDefault();
      onCharInput(e.key);
    }
  };

  const handleAreaClick = () => {
    if (inputRef.current) {
      inputRef.current.focus({ preventScroll: true });
      setIsWindowFocused(true);
    }
  };

  return (
    <div
      className={`typing-area-wrapper ${!isWindowFocused && !isFinished ? 'blurred' : ''}`}
      onClick={handleAreaClick}
    >
      {/* Hidden input catching inputs reliably across all platforms */}
      <input
        ref={inputRef}
        type="text"
        className="hidden-typing-input"
        onKeyDown={handleKeyDown}
        onFocus={() => setIsWindowFocused(true)}
        onBlur={() => setIsWindowFocused(false)}
        autoCapitalize="none"
        autoComplete="off"
        autoCorrect="off"
        spellCheck="false"
        aria-label="Typing input field"
      />

      {/* Focus Overlay */}
      {!isWindowFocused && !isFinished && (
        <div className="blur-overlay" onClick={handleAreaClick}>
          <div className="blur-content">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 3l7.07 16.97 2.51-7.39 7.39-2.51L3 3z"/>
              <path d="M13 13l6 6"/>
            </svg>
            <span>Click or press any key to focus</span>
          </div>
        </div>
      )}

      {/* CapsLock Warning */}
      {capsLockActive && (
        <div className="caps-lock-badge">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
            <rect x="3" y="11" width="18" height="10" rx="2" />
            <path d="M7 11V7a5 5 0 0 1 10 0v4" />
          </svg>
          <span>CAPS LOCK</span>
        </div>
      )}

      {/* Hindi Devanagari Live Reading Guide */}
      {language === 'hi' && (
        <div className="hindi-devanagari-panel">
          <div className="hindi-panel-header">
            <span className="hindi-panel-flag">🇮🇳</span>
            <span className="hindi-panel-title">
              {hindiInputMode === HINDI_INPUT_MODES.KRUTI_DEV_010
                ? 'Kruti Dev 010 Typing Mode'
                : 'Hindi Devanagari Typing Mode'}
            </span>
            <span className="hindi-panel-hint">
              {hindiInputMode === HINDI_INPUT_MODES.KRUTI_DEV_010
                ? 'Type using the Kruti Dev 010 keyboard layout.'
                : 'Type using English keyboard — letters automatically convert to Hindi Devanagari!'}
            </span>
          </div>
          {rawInput && (
            <div className="hindi-live-stream-bar">
              <span className="stream-label">
                {hindiInputMode === HINDI_INPUT_MODES.KRUTI_DEV_010 ? 'Kruti Dev keys:' : 'Keystrokes:'}
              </span>
              <span className="stream-raw">{rawInput}</span>
              <span className="stream-arrow">➔</span>
              <span className="stream-hindi">{currentInput}</span>
            </div>
          )}
        </div>
      )}

      {/* Words Box */}
      <div ref={wordsBoxRef} className="words-box">
        {/* Smooth Floating Caret */}
        {!isFinished && (
          <div
            className={`smooth-caret ${!isTesting ? 'pulsing' : ''}`}
            style={{
              transform: `translate3d(${caretPos.left}px, ${caretPos.top}px, 0)`,
              height: `${caretPos.height}px`
            }}
          />
        )}

        {words.map((word, wIdx) => {
          const isCurrentWord = wIdx === currWordIndex;
          const isPastWord = wIdx < currWordIndex;
          const typedWord = isPastWord
            ? (typedWords[wIdx] || '')
            : isCurrentWord
            ? currentInput
            : '';

          const originalChars = splitGraphemes(word);
          const typedChars = splitGraphemes(typedWord);

          // Calculate extra typed letters (if any)
          const extraChars = typedChars.slice(originalChars.length);
          const hasError = isPastWord && typedWord !== word;
          const activeRoman = language === 'hi'
            && hindiInputMode === HINDI_INPUT_MODES.PHONETIC
            && romanWords
            && romanWords[wIdx]
            ? romanWords[wIdx]
            : '';

          return (
            <div
              key={wIdx}
              ref={isCurrentWord ? activeWordRef : null}
              className={`word ${isCurrentWord ? 'active-word' : ''} ${hasError ? 'word-error' : ''}`}
            >
              {originalChars.map((targetChar, cIdx) => {
                let charStatus = 'upcoming';

                if (isPastWord) {
                  if (cIdx < typedChars.length) {
                    charStatus = typedChars[cIdx] === targetChar ? 'correct' : 'incorrect';
                  } else {
                    charStatus = 'missed';
                  }
                } else if (isCurrentWord) {
                  if (cIdx < typedChars.length) {
                    charStatus = typedChars[cIdx] === targetChar ? 'correct' : 'incorrect';
                  } else {
                    charStatus = 'upcoming';
                  }
                }

                return (
                  <span
                    key={cIdx}
                    className={`char char-${charStatus}`}
                  >
                    {targetChar}
                  </span>
                );
              })}

              {/* Extra typed characters */}
              {extraChars.map((extraChar, eIdx) => (
                <span
                  key={`extra-${eIdx}`}
                  className="char char-extra"
                >
                  {extraChar}
                </span>
              ))}

              {/* Active phonetic English keystroke guide pill */}
              {isCurrentWord && activeRoman && (
                <div className="active-word-roman-pill" title="English keyboard typing guide">
                  <span className="roman-pill-key">{activeRoman}</span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
