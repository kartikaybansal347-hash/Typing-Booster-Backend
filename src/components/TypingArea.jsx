import React, { useRef, useState, useLayoutEffect, useEffect } from 'react';

export default function TypingArea({
  words,
  typedWords,
  currentInput,
  currWordIndex,
  onCharInput,
  onBackspace,
  onSpace,
  isTesting,
  isFinished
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

      let caretLeft = 0;
      let caretTop = 0;
      let caretHeight = 32;

      const inputLen = currentInput.length;

      if (inputLen === 0) {
        // Position at the left edge of the first character of the word
        const firstCharRect = charEls[0].getBoundingClientRect();
        caretLeft = firstCharRect.left - boxRect.left;
        caretTop = firstCharRect.top - boxRect.top;
        caretHeight = firstCharRect.height;
      } else if (inputLen < charEls.length) {
        // Position at the left edge of the upcoming character in the word
        const nextCharRect = charEls[inputLen].getBoundingClientRect();
        caretLeft = nextCharRect.left - boxRect.left;
        caretTop = nextCharRect.top - boxRect.top;
        caretHeight = nextCharRect.height;
      } else {
        // User typed all letters or extra letters: position at right edge of the last character
        const lastCharRect = charEls[charEls.length - 1].getBoundingClientRect();
        caretLeft = lastCharRect.right - boxRect.left;
        caretTop = lastCharRect.top - boxRect.top;
        caretHeight = lastCharRect.height;
      }

      setCaretPos({
        left: Math.max(0, caretLeft),
        top: Math.max(0, caretTop),
        height: caretHeight || 32,
        visible: true
      });

      // Discrete line-based smooth scroll: keep active line in view
      const wordOffsetTop = wordEl.offsetTop;
      const lineHeight = charEls[0]?.offsetHeight ? charEls[0].offsetHeight * 1.6 : 48;
      
      // If active word is below the 2nd line, scroll so the active line stays centered
      if (wordOffsetTop > lineHeight) {
        const targetScroll = Math.max(0, wordOffsetTop - lineHeight);
        if (Math.abs(box.scrollTop - targetScroll) > 10) {
          box.scrollTo({
            top: targetScroll,
            behavior: 'smooth'
          });
        }
      } else if (box.scrollTop > 0 && wordOffsetTop <= lineHeight) {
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

          const originalChars = word.split('');
          const typedChars = typedWord.split('');

          // Calculate extra typed letters (if any)
          const extraChars = typedChars.slice(originalChars.length);
          const hasError = isPastWord && typedWord !== word;

          return (
            <div
              key={wIdx}
              ref={isCurrentWord ? activeWordRef : null}
              className={`word ${isCurrentWord ? 'active-word' : ''} ${hasError ? 'word-error' : ''}`}
            >
              {originalChars.map((targetChar, cIdx) => {
                let charStatus = 'upcoming';

                if (isPastWord) {
                  if (cIdx < typedWord.length) {
                    charStatus = typedWord[cIdx] === targetChar ? 'correct' : 'incorrect';
                  } else {
                    charStatus = 'missed';
                  }
                } else if (isCurrentWord) {
                  if (cIdx < currentInput.length) {
                    charStatus = currentInput[cIdx] === targetChar ? 'correct' : 'incorrect';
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
            </div>
          );
        })}
      </div>
    </div>
  );
}
