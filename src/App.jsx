import React, { useState, useEffect, useRef, useCallback } from 'react';
import Header from './components/Header';
import HomePage from './components/HomePage';
import ProfilePage from './components/ProfilePage';
import AuthPage from './components/AuthPage';
import LiveStats from './components/LiveStats';
import TypingArea from './components/TypingArea';
import Controls from './components/Controls';
import ResultsModal from './components/ResultsModal';
import Footer from './components/Footer';
import { getRandomParagraph, DIFFICULTY_CONFIGS, LANGUAGES } from './data/paragraphs';
import {
  calculateNetWPM,
  calculateGrossWPM,
  calculateAccuracy,
  calculateConsistency,
  getPersonalBest,
  savePersonalBest,
  getOverallBestWpm,
  getTotalTestsCompleted,
  recordDailyActivity,
  getDailyActivity,
  toLocalDateKey,
  clearUserLocalStats
} from './utils/wpm';
import { saveResult, getAuthUser, fetchCurrentUser, clearAuthSession, fetchStats, getOrCreateUserId } from './utils/api';
import { playKeyClick, playErrorClick, playFinishFanfare } from './utils/sound';
import {
  convertKeystrokesToHindi,
  convertKrutiDev010ToHindi,
  HINDI_INPUT_MODES,
  isDevanagari,
  splitGraphemes
} from './utils/transliterate';
import './App.css';

export default function App() {
  // Navigation View: 'home' | 'test' | 'profile' | 'auth'
  const [currentView, setCurrentView] = useState('home');
  const [authMode, setAuthMode] = useState('login');
  const [authError, setAuthError] = useState('');
  const [authUser, setAuthUser] = useState(() => getAuthUser());

  const [bestByMode, setBestByMode] = useState({});
  const [backendSynced, setBackendSynced] = useState(false);

  const syncStatsFromBackend = useCallback((uid) => {
    const targetId = uid || getOrCreateUserId();
    fetchStats(targetId).then((st) => {
      if (st && typeof st.total === 'number') {
        const modeMap = st.bestByMode || {};
        setBackendSynced(true);
        setBestByMode(modeMap);
        setTotalTests(st.total);
        setOverallBest(typeof st.bestWpm === 'number' ? st.bestWpm : 0);
        setActivityData(st.dailyActivity || {});
        setPersonalBest(modeMap[`${languageRef.current}_${difficultyRef.current}_${timerOptionRef.current}`] || 0);
      }
    });
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const oauthToken = params.get('authToken');
    const oauthError = params.get('authError');

    if (oauthToken) {
      localStorage.setItem('typingbooster_auth_token', oauthToken);
      window.history.replaceState({}, '', window.location.pathname);
    } else if (oauthError) {
      setAuthError(oauthError);
      setCurrentView('auth');
      window.history.replaceState({}, '', window.location.pathname);
    }

    fetchCurrentUser().then((user) => {
      if (user) {
        if (oauthToken) {
          clearUserLocalStats();
          setBestByMode({});
          setPersonalBest(0);
          setOverallBest(0);
          setTotalTests(0);
          setActivityData({});
          setCurrentView('profile');
        }
        setAuthUser(user);
        syncStatsFromBackend(user.userId);
      } else {
        syncStatsFromBackend(getOrCreateUserId());
      }
    });
  }, [syncStatsFromBackend]);

  const handleOpenAuth = (mode = 'login') => {
    setAuthError('');
    setAuthMode(mode);
    setCurrentView('auth');
  };

  const handleAuthSuccess = (user) => {
    clearCurrentTimer();
    hasFinishedRef.current = false;
    setIsTesting(false);
    setIsFinished(false);
    setTimeLeft(timerOptionRef.current);
    setCurrWordIndex(0);
    setCurrentInput('');
    setRawInput('');
    rawInputRef.current = '';
    setTypedWords([]);
    setRawKeystrokes(0);
    setTotalMistakes(0);
    setWpmTimeline([]);
    setFinalStats(null);
    setPbInfo(null);
    setNewBadges([]);
    startTimeRef.current = null;
    clearUserLocalStats();
    setBackendSynced(false);
    setBestByMode({});
    setPersonalBest(0);
    setOverallBest(0);
    setTotalTests(0);
    setActivityData({});
    setAuthUser(user);
    syncStatsFromBackend(user.userId);
    setCurrentView('profile');
  };

  const handleLogout = () => {
    clearCurrentTimer();
    hasFinishedRef.current = false;
    setIsTesting(false);
    setIsFinished(false);
    setTimeLeft(timerOptionRef.current);
    setCurrWordIndex(0);
    setCurrentInput('');
    setRawInput('');
    rawInputRef.current = '';
    setTypedWords([]);
    setRawKeystrokes(0);
    setTotalMistakes(0);
    setWpmTimeline([]);
    setFinalStats(null);
    setPbInfo(null);
    setNewBadges([]);
    startTimeRef.current = null;
    clearAuthSession();
    clearUserLocalStats();
    setAuthUser(null);
    setBackendSynced(false);
    setBestByMode({});
    setPersonalBest(0);
    setOverallBest(0);
    setTotalTests(0);
    setActivityData({});
    if (currentView === 'profile') {
      setCurrentView('home');
    }
  };

  // Language Preference: 'en' (English) | 'hi' (Hindi on English Keyboard)
  const [language, setLanguage] = useState(() => {
    const saved = localStorage.getItem('typingbooster_language');
    return saved && LANGUAGES[saved] ? saved : 'en';
  });

  const [hindiInputMode, setHindiInputMode] = useState(() => {
    const saved = localStorage.getItem('typingbooster_hindi_input_mode');
    return Object.values(HINDI_INPUT_MODES).includes(saved)
      ? saved
      : HINDI_INPUT_MODES.PHONETIC;
  });

  // Difficulty Level Preference: 'easy' | 'medium' | 'hard' | 'expert'
  const [difficulty, setDifficulty] = useState(() => {
    const saved = localStorage.getItem('typingbooster_difficulty');
    return saved && DIFFICULTY_CONFIGS[saved] ? saved : 'medium';
  });

  // Timer Options: 15, 30, 60, 120 seconds
  const [timerOption, setTimerOption] = useState(() => {
    const saved = localStorage.getItem('typeflow_preferred_timer');
    return saved ? parseInt(saved, 10) : 30;
  });

  const [timeLeft, setTimeLeft] = useState(timerOption);
  const [isTesting, setIsTesting] = useState(false);
  const [isFinished, setIsFinished] = useState(false);

  // Initial Paragraph based on difficulty & language
  const [currentParagraph, setCurrentParagraph] = useState(() =>
    getRandomParagraph(difficulty, language)
  );
  const [words, setWords] = useState(() => currentParagraph.text.split(' '));
  const [romanWords, setRomanWords] = useState(() =>
    currentParagraph.romanText ? currentParagraph.romanText.split(' ') : []
  );
  const [currWordIndex, setCurrWordIndex] = useState(0);
  const [currentInput, setCurrentInput] = useState('');
  const [rawInput, setRawInput] = useState('');
  const [typedWords, setTypedWords] = useState([]); // Array of strings of typed words

  // Realtime Keystroke Metrics
  const [rawKeystrokes, setRawKeystrokes] = useState(0);
  const [totalMistakes, setTotalMistakes] = useState(0);
  const [wpmTimeline, setWpmTimeline] = useState([]);

  // Results & Personal Bests
  const [finalStats, setFinalStats] = useState(null);
  const [pbInfo, setPbInfo] = useState(null);
  const [newBadges, setNewBadges] = useState([]);
  const [personalBest, setPersonalBest] = useState(() =>
    getPersonalBest(timerOption, difficulty, language)
  );
  const [overallBest, setOverallBest] = useState(() => getOverallBestWpm(language));
  const [totalTests, setTotalTests] = useState(() => getTotalTestsCompleted());
  const [activityData, setActivityData] = useState(() => getDailyActivity());

  // Audio Preference
  const [soundEnabled, setSoundEnabled] = useState(() => {
    const saved = localStorage.getItem('typeflow_sound');
    return saved !== null ? saved === 'true' : false;
  });

  // Mutable refs to prevent stale closures inside interval callbacks
  const wordsRef = useRef(words);
  const romanWordsRef = useRef(romanWords);
  const currWordIndexRef = useRef(currWordIndex);
  const currentInputRef = useRef(currentInput);
  const rawInputRef = useRef(rawInput);
  const typedWordsRef = useRef(typedWords);
  const rawKeystrokesRef = useRef(rawKeystrokes);
  const totalMistakesRef = useRef(totalMistakes);
  const wpmTimelineRef = useRef(wpmTimeline);
  const timerOptionRef = useRef(timerOption);
  const difficultyRef = useRef(difficulty);
  const languageRef = useRef(language);
  const hindiInputModeRef = useRef(hindiInputMode);
  const soundEnabledRef = useRef(soundEnabled);
  const personalBestRef = useRef(personalBest);

  wordsRef.current = words;
  romanWordsRef.current = romanWords;
  currWordIndexRef.current = currWordIndex;
  currentInputRef.current = currentInput;
  rawInputRef.current = rawInput;
  typedWordsRef.current = typedWords;
  rawKeystrokesRef.current = rawKeystrokes;
  totalMistakesRef.current = totalMistakes;
  wpmTimelineRef.current = wpmTimeline;
  timerOptionRef.current = timerOption;
  difficultyRef.current = difficulty;
  languageRef.current = language;
  hindiInputModeRef.current = hindiInputMode;
  soundEnabledRef.current = soundEnabled;
  personalBestRef.current = personalBest;

  const timerIntervalRef = useRef(null);
  const startTimeRef = useRef(null);
  const finishTestRef = useRef(null);
  const hasFinishedRef = useRef(false);

  // Persist preferences
  useEffect(() => {
    localStorage.setItem('typingbooster_language', language);
    localStorage.setItem('typingbooster_difficulty', difficulty);
    localStorage.setItem('typeflow_preferred_timer', timerOption.toString());
    if (backendSynced) {
      setPersonalBest(bestByMode[`${language}_${difficulty}_${timerOption}`] || 0);
    } else {
      setPersonalBest(getPersonalBest(timerOption, difficulty, language));
      setOverallBest(getOverallBestWpm(language));
    }
  }, [language, difficulty, timerOption, backendSynced, bestByMode]);

  useEffect(() => {
    localStorage.setItem('typeflow_sound', soundEnabled.toString());
  }, [soundEnabled]);

  useEffect(() => {
    localStorage.setItem('typingbooster_hindi_input_mode', hindiInputMode);
  }, [hindiInputMode]);

  // Clean up interval timer
  const clearCurrentTimer = useCallback(() => {
    if (timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current);
      timerIntervalRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => clearCurrentTimer();
  }, [clearCurrentTimer]);

  /**
   * Helper: Calculate real-time character breakdown
   */
  const computeCharacterMetrics = useCallback(() => {
    let correct = 0;
    let incorrect = 0;
    let extra = 0;
    let missed = 0;

    const currentWords = wordsRef.current;
    const currentIndex = currWordIndexRef.current;
    const currentTyped = typedWordsRef.current;
    const activeInput = currentInputRef.current;

    currentWords.forEach((targetWord, wIdx) => {
      const targetG = splitGraphemes(targetWord);
      const targetLen = targetG.length;

      if (wIdx < currentIndex) {
        const typed = currentTyped[wIdx] || '';
        const typedG = splitGraphemes(typed);
        const typedLen = typedG.length;

        for (let i = 0; i < targetLen; i++) {
          if (i < typedLen) {
            if (typedG[i] === targetG[i]) correct++;
            else incorrect++;
          } else {
            missed++;
          }
        }
        if (typedLen > targetLen) {
          extra += (typedLen - targetLen);
        }
        if (typed === targetWord) {
          correct++;
        } else {
          incorrect++;
        }
      } else if (wIdx === currentIndex) {
        const typedG = splitGraphemes(activeInput);
        const inputLen = typedG.length;

        for (let i = 0; i < inputLen; i++) {
          if (i < targetLen) {
            if (typedG[i] === targetG[i]) correct++;
            else incorrect++;
          } else {
            extra++;
          }
        }
      } else {
        missed += targetLen;
      }
    });

    const totalTyped = correct + incorrect + extra;
    return { correct, incorrect, extra, missed, totalTyped };
  }, []);

  /**
   * Complete test and calculate final statistics
   */
  const finishTest = useCallback(() => {
    if (hasFinishedRef.current) return;
    hasFinishedRef.current = true;
    clearCurrentTimer();
    setIsTesting(false);
    setIsFinished(true);

    const currentDuration = timerOptionRef.current;
    const currentDiff = difficultyRef.current;
    const currentLang = languageRef.current;
    const elapsedSeconds = startTimeRef.current
      ? Math.max(1, Math.round((Date.now() - startTimeRef.current) / 1000))
      : currentDuration;

    const actualDuration = Math.min(elapsedSeconds, currentDuration);
    const chars = computeCharacterMetrics();

    const netWpm = calculateNetWPM(chars.correct, actualDuration);
    const grossWpm = calculateGrossWPM(rawKeystrokesRef.current, actualDuration);
    const accuracy = calculateAccuracy(chars.correct, chars.totalTyped);

    let finalTimeline = [...wpmTimelineRef.current];
    if (finalTimeline.length === 0) {
      finalTimeline = [
        { second: 0, wpm: 0, errors: 0 },
        { second: actualDuration, wpm: netWpm, errors: totalMistakesRef.current }
      ];
    } else {
      finalTimeline.push({
        second: actualDuration,
        wpm: netWpm,
        errors: totalMistakesRef.current
      });
    }

    const consistency = calculateConsistency(finalTimeline.map(t => t.wpm));

    // Save Personal Best with difficulty & language (compare against synced per-user best)
    const prevModeBest = personalBestRef.current;
    savePersonalBest(currentDuration, netWpm, currentDiff, currentLang);
    const pbResult = {
      isNewBest: netWpm > prevModeBest,
      previousBest: prevModeBest,
      newBest: Math.max(prevModeBest, netWpm),
    };
    recordDailyActivity(netWpm);
    setActivityData(getDailyActivity());
    // Save to MongoDB backend and sync authoritative test count
    saveResult({ wpm: netWpm, grossWpm, accuracy, errorCount: totalMistakesRef.current, consistency, duration: currentDuration, difficulty: currentDiff, language: currentLang, localDate: toLocalDateKey(new Date()) })
      .then((saved) => {
        if (saved?.newBadges?.length) {
          setNewBadges(saved.newBadges);
        }
        if (saved) syncStatsFromBackend(getOrCreateUserId());
      });
    setPbInfo(pbResult);
    setPersonalBest(prev => Math.max(prev, netWpm));
    setOverallBest(prev => Math.max(prev, netWpm));
    setTotalTests(prev => prev + 1);

    setFinalStats({
      netWpm,
      grossWpm,
      accuracy,
      errorCount: totalMistakesRef.current,
      characters: chars,
      consistency,
      timeline: finalTimeline,
      duration: currentDuration,
      actualDuration,
      difficulty: currentDiff,
      language: currentLang
    });

    if (soundEnabledRef.current) {
      playFinishFanfare();
    }
  }, [clearCurrentTimer, computeCharacterMetrics]);

  finishTestRef.current = finishTest;

  /**
   * Reset test state
   */
  const restartTest = useCallback((newParagraph = false, customDiff = null, customLang = null) => {
    clearCurrentTimer();
    hasFinishedRef.current = false;
    setIsTesting(false);
    setIsFinished(false);
    const currentOpt = timerOptionRef.current;
    setTimeLeft(currentOpt);
    setCurrWordIndex(0);
    setCurrentInput('');
    setRawInput('');
    rawInputRef.current = '';
    setTypedWords([]);
    setRawKeystrokes(0);
    setTotalMistakes(0);
    setWpmTimeline([]);
    setFinalStats(null);
    setPbInfo(null);
    setNewBadges([]);
    startTimeRef.current = null;
    wpmTimelineRef.current = [];
    rawKeystrokesRef.current = 0;
    totalMistakesRef.current = 0;

    const useDiff = customDiff || difficultyRef.current;
    const useLang = customLang || languageRef.current;

    let targetPara = currentParagraph;
    if (newParagraph || customDiff || customLang || !targetPara) {
      targetPara = getRandomParagraph(useDiff, useLang, currentParagraph?.id);
      setCurrentParagraph(targetPara);
    }
    const currentWords = targetPara.text.split(' ');
    setWords(currentWords);
    wordsRef.current = currentWords;

    const rWords = targetPara.romanText ? targetPara.romanText.split(' ') : [];
    setRomanWords(rWords);
    romanWordsRef.current = rWords;
  }, [clearCurrentTimer, currentParagraph]);

  // When language changes from HomePage or Header
  const handleLanguageChange = (newLang) => {
    setLanguage(newLang);
    languageRef.current = newLang;
    restartTest(true, difficulty, newLang);
  };

  // When difficulty changes from HomePage or Header
  const handleDifficultyChange = (newDiff) => {
    setDifficulty(newDiff);
    restartTest(true, newDiff, language);
  };

  // When timer duration is switched
  const handleTimerOptionChange = (newTime) => {
    if (newTime === timerOption) return;
    setTimerOption(newTime);
    clearCurrentTimer();
    hasFinishedRef.current = false;
    setIsTesting(false);
    setIsFinished(false);
    setTimeLeft(newTime);
    setCurrWordIndex(0);
    setCurrentInput('');
    setRawInput('');
    rawInputRef.current = '';
    setTypedWords([]);
    setRawKeystrokes(0);
    setTotalMistakes(0);
    setWpmTimeline([]);
    setFinalStats(null);
    setPbInfo(null);
    setNewBadges([]);
    startTimeRef.current = null;
    wpmTimelineRef.current = [];
    rawKeystrokesRef.current = 0;
    totalMistakesRef.current = 0;
  };

  const handleHindiInputModeChange = (newMode) => {
    if (newMode === hindiInputMode) return;
    setHindiInputMode(newMode);
    restartTest(false);
  };

  // Start test from Home Page
  const handleStartTest = useCallback((optDiff = null, optLang = null) => {
    const diffToUse = optDiff || difficulty;
    const langToUse = optLang || language;
    if (optDiff && optDiff !== difficulty) {
      setDifficulty(optDiff);
    }
    if (optLang && optLang !== language) {
      setLanguage(optLang);
    }
    restartTest(true, diffToUse, langToUse);
    setCurrentView('test');
  }, [difficulty, language, restartTest]);

  /**
   * Start timer on first keystroke
   */
  const startTimer = useCallback(() => {
    clearCurrentTimer();
    hasFinishedRef.current = false;
    setIsTesting(true);
    startTimeRef.current = Date.now();
    wpmTimelineRef.current = [];

    const interval = setInterval(() => {
      const elapsed = Math.max(1, Math.round((Date.now() - startTimeRef.current) / 1000));
      const remaining = Math.max(0, timerOptionRef.current - elapsed);

      if (remaining <= 0) {
        setTimeLeft(0);
        if (finishTestRef.current) {
          finishTestRef.current();
        }
        return;
      }

      const chars = computeCharacterMetrics();
      const currentWpm = calculateNetWPM(chars.correct, elapsed);

      const point = {
        second: elapsed,
        wpm: currentWpm,
        errors: totalMistakesRef.current
      };

      wpmTimelineRef.current = [...wpmTimelineRef.current, point];
      setWpmTimeline(wpmTimelineRef.current);
      setTimeLeft(remaining);
    }, 1000);

    timerIntervalRef.current = interval;
  }, [clearCurrentTimer, computeCharacterMetrics]);

  /**
   * Keystroke handler: supports standard English & real-time Hindi transliteration
   */
  const handleCharInput = (char) => {
    if (isFinished) return;

    if (!isTesting) {
      startTimer();
    }

    setRawKeystrokes(k => k + 1);
    rawKeystrokesRef.current += 1;

    const targetWord = wordsRef.current[currWordIndexRef.current] || '';
    const targetRoman = romanWordsRef.current[currWordIndexRef.current] || '';
    const isHindi = languageRef.current === 'hi';
    const isKrutiDevMode = isHindi
      && hindiInputModeRef.current === HINDI_INPUT_MODES.KRUTI_DEV_010;
    const isKrutiDevWord = isKrutiDevMode && isDevanagari(targetWord);

    let nextInput = '';
    let isCorrect = false;

    if (isHindi) {
      const nextRaw = rawInputRef.current + char;
      rawInputRef.current = nextRaw;
      setRawInput(nextRaw);

      nextInput = isKrutiDevWord
        ? convertKrutiDev010ToHindi(nextRaw)
        : isKrutiDevMode
          ? nextRaw
          : convertKeystrokesToHindi(nextRaw, targetWord, targetRoman);
      setCurrentInput(nextInput);
      currentInputRef.current = nextInput;

      const targetG = splitGraphemes(targetWord);
      const typedG = splitGraphemes(nextInput);
      isCorrect = isKrutiDevWord
        || typedG.every((g, idx) => idx < targetG.length && g === targetG[idx]);
    } else {
      const charIndex = currentInputRef.current.length;
      isCorrect = charIndex < targetWord.length && char === targetWord[charIndex];

      if (currentInputRef.current.length < targetWord.length + 10) {
        nextInput = currentInputRef.current + char;
        setCurrentInput(nextInput);
        currentInputRef.current = nextInput;
      }
    }

    if (soundEnabledRef.current) {
      if (isCorrect) {
        playKeyClick();
      } else {
        playErrorClick();
      }
    }

    if (!isCorrect && !isKrutiDevWord) {
      setTotalMistakes(m => m + 1);
      totalMistakesRef.current += 1;
    }
  };

  /**
   * Space key handler: commits word, handles missed characters, streams more text if needed
   */
  const handleSpace = () => {
    const activeInput = currentInputRef.current;
    if (isFinished || activeInput.length === 0) return;

    if (!isTesting) {
      startTimer();
    }

    if (soundEnabledRef.current) {
      playKeyClick();
    }

    setRawKeystrokes(k => k + 1);
    rawKeystrokesRef.current += 1;

    const targetWord = wordsRef.current[currWordIndexRef.current] || '';
    const isHindi = languageRef.current === 'hi';
    const isKrutiDevMode = isHindi
      && hindiInputModeRef.current === HINDI_INPUT_MODES.KRUTI_DEV_010;
    const isKrutiDevWord = isKrutiDevMode && isDevanagari(targetWord);

    const targetG = splitGraphemes(targetWord);
    const typedG = splitGraphemes(activeInput);

    if (isKrutiDevWord) {
      const isJustMissingPunct = targetWord.endsWith('।') && activeInput + '।' === targetWord;
      const scoredTargetG = isJustMissingPunct ? targetG.slice(0, -1) : targetG;
      let wordErrors = 0;
      for (let i = 0; i < Math.max(scoredTargetG.length, typedG.length); i++) {
        if (scoredTargetG[i] !== typedG[i]) wordErrors++;
      }
      if (wordErrors > 0) {
        setTotalMistakes(m => m + wordErrors);
        totalMistakesRef.current += wordErrors;
      }
    } else if (typedG.length < targetG.length) {
      const isJustMissingPunct = isHindi && targetWord.endsWith('।') && activeInput + '।' === targetWord;
      if (!isJustMissingPunct) {
        const missedCount = targetG.length - typedG.length;
        setTotalMistakes(m => m + missedCount);
        totalMistakesRef.current += missedCount;
      }
    }

    // Auto-normalize trailing purna viram if user skipped period key
    let committedWord = activeInput;
    if (isHindi && targetWord.endsWith('।') && activeInput + '।' === targetWord) {
      committedWord = targetWord;
    }

    const newTypedWords = [...typedWordsRef.current, committedWord];
    setTypedWords(newTypedWords);
    typedWordsRef.current = newTypedWords;

    setCurrentInput('');
    currentInputRef.current = '';
    rawInputRef.current = '';
    setRawInput('');

    const nextIndex = currWordIndexRef.current + 1;
    setCurrWordIndex(nextIndex);
    currWordIndexRef.current = nextIndex;

    // Endless text streaming: if user approaches the end of the text pool, append another paragraph!
    if (nextIndex >= wordsRef.current.length - 8) {
      const additionalPara = getRandomParagraph(difficultyRef.current, languageRef.current);
      const extraWords = additionalPara.text.split(' ');
      setWords(prev => [...prev, ...extraWords]);
      wordsRef.current = [...wordsRef.current, ...extraWords];
      if (additionalPara.romanText) {
        const extraRoman = additionalPara.romanText.split(' ');
        setRomanWords(prev => [...prev, ...extraRoman]);
        romanWordsRef.current = [...romanWordsRef.current, ...extraRoman];
      }
    }
  };

  /**
   * Backspace handler: single char or whole-word deletion + jumping back to previous word
   */
  const handleBackspace = (ctrlKey) => {
    if (isFinished) return;

    if (soundEnabledRef.current) {
      playKeyClick();
    }

    const isHindi = languageRef.current === 'hi';

    if (isHindi) {
      if (rawInputRef.current.length > 0 || currentInputRef.current.length > 0) {
        const nextRaw = ctrlKey ? '' : rawInputRef.current.slice(0, -1);
        rawInputRef.current = nextRaw;
        setRawInput(nextRaw);

        const targetWord = wordsRef.current[currWordIndexRef.current] || '';
        const targetRoman = romanWordsRef.current[currWordIndexRef.current] || '';
        const usesKrutiDev = hindiInputModeRef.current === HINDI_INPUT_MODES.KRUTI_DEV_010;
        const nextInput = usesKrutiDev
          ? isDevanagari(targetWord) ? convertKrutiDev010ToHindi(nextRaw) : nextRaw
          : convertKeystrokesToHindi(nextRaw, targetWord, targetRoman);
        setCurrentInput(nextInput);
        currentInputRef.current = nextInput;
      } else if (currWordIndexRef.current > 0) {
        // Go back to the previous word
        const prevWord = typedWordsRef.current[typedWordsRef.current.length - 1];
        const newTypedWords = typedWordsRef.current.slice(0, -1);
        setTypedWords(newTypedWords);
        typedWordsRef.current = newTypedWords;

        const prevIndex = currWordIndexRef.current - 1;
        setCurrWordIndex(prevIndex);
        currWordIndexRef.current = prevIndex;

        setCurrentInput(prevWord || '');
        currentInputRef.current = prevWord || '';
        rawInputRef.current = '';
        setRawInput('');
      }
    } else {
      if (currentInputRef.current.length > 0) {
        const nextInput = ctrlKey ? '' : currentInputRef.current.slice(0, -1);
        setCurrentInput(nextInput);
        currentInputRef.current = nextInput;
      } else if (currWordIndexRef.current > 0) {
        // Go back to the previous word
        const prevWord = typedWordsRef.current[typedWordsRef.current.length - 1];
        const newTypedWords = typedWordsRef.current.slice(0, -1);
        setTypedWords(newTypedWords);
        typedWordsRef.current = newTypedWords;

        const prevIndex = currWordIndexRef.current - 1;
        setCurrWordIndex(prevIndex);
        currWordIndexRef.current = prevIndex;

        setCurrentInput(prevWord || '');
        currentInputRef.current = prevWord || '';
      }
    }
  };

  /**
   * Keyboard shortcuts
   */
  useEffect(() => {
    let tabPressed = false;

    const handleGlobalKeyDown = (e) => {
      // On Home Page: Enter starts the test
      if (currentView === 'home') {
        if (e.key === 'Enter' && !e.target.matches('button, input, select, textarea')) {
          e.preventDefault();
          handleStartTest();
        }
        return;
      }

      // On Test View:
      if (e.key === 'Tab') {
        tabPressed = true;
      }

      if (tabPressed && e.key === 'Enter') {
        e.preventDefault();
        restartTest(false);
        tabPressed = false;
        return;
      }

      if (e.key === 'Escape') {
        e.preventDefault();
        restartTest(false);
      }
    };

    const handleGlobalKeyUp = (e) => {
      if (e.key === 'Tab') {
        tabPressed = false;
      }
    };

    window.addEventListener('keydown', handleGlobalKeyDown);
    window.addEventListener('keyup', handleGlobalKeyUp);
    return () => {
      window.removeEventListener('keydown', handleGlobalKeyDown);
      window.removeEventListener('keyup', handleGlobalKeyUp);
    };
  }, [currentView, restartTest, handleStartTest]);

  // Live real-time stats
  const metrics = computeCharacterMetrics();
  const elapsed = isTesting && startTimeRef.current
    ? Math.max(1, (Date.now() - startTimeRef.current) / 1000)
    : 1;
  const liveWpm = isTesting ? calculateNetWPM(metrics.correct, elapsed) : 0;
  const liveAcc = calculateAccuracy(metrics.correct, metrics.totalTyped);

  return (
    <div className="app-container">
      <Header
        currentView={currentView}
        setCurrentView={setCurrentView}
        language={language}
        setLanguage={handleLanguageChange}
        difficulty={difficulty}
        setDifficulty={handleDifficultyChange}
        timerOption={timerOption}
        setTimerOption={handleTimerOptionChange}
        isTesting={isTesting}
        soundEnabled={soundEnabled}
        setSoundEnabled={setSoundEnabled}
        personalBest={personalBest}
        authUser={authUser}
        onOpenAuth={handleOpenAuth}
        onLogout={handleLogout}
      />

      <main className="main-content">
        {currentView === 'auth' ? (
          <AuthPage
            initialMode={authMode}
            initialError={authError}
            onAuthSuccess={handleAuthSuccess}
            onGoHome={() => setCurrentView('home')}
          />
        ) : currentView === 'profile' ? (
          <ProfilePage
            key={authUser?.userId || 'guest'}
            onGoHome={() => setCurrentView('home')}
            authUser={authUser}
            onOpenAuth={handleOpenAuth}
            onLogout={handleLogout}
          />
        ) : currentView === 'home' ? (
          <HomePage
            language={language}
            setLanguage={handleLanguageChange}
            hindiInputMode={hindiInputMode}
            setHindiInputMode={handleHindiInputModeChange}
            difficulty={difficulty}
            setDifficulty={handleDifficultyChange}
            timerOption={timerOption}
            setTimerOption={handleTimerOptionChange}
            soundEnabled={soundEnabled}
            setSoundEnabled={setSoundEnabled}
            personalBest={personalBest}
            overallBest={overallBest}
            totalTests={totalTests}
            activityData={activityData}
            onStartTest={handleStartTest}
            onGoProfile={() => setCurrentView('profile')}
          />
        ) : !isFinished ? (
          <>
            <LiveStats
              timeLeft={timeLeft}
              totalTime={timerOption}
              wpm={liveWpm}
              accuracy={liveAcc}
              errorCount={totalMistakes}
              difficulty={difficulty}
              language={language}
              isTesting={isTesting}
            />

            <TypingArea
              words={words}
              romanWords={romanWords}
              typedWords={typedWords}
              currentInput={currentInput}
              rawInput={rawInput}
              currWordIndex={currWordIndex}
              hindiInputMode={hindiInputMode}
              onCharInput={handleCharInput}
              onBackspace={handleBackspace}
              onSpace={handleSpace}
              isTesting={isTesting}
              isFinished={isFinished}
              language={language}
            />

            <Controls
              onRestart={() => restartTest(false)}
              onChangeParagraph={() => restartTest(true)}
              onGoHome={() => setCurrentView('home')}
            />
          </>
        ) : (
          <ResultsModal
            stats={finalStats}
            difficulty={difficulty}
            language={language}
            hindiInputMode={hindiInputMode}
            pbInfo={pbInfo}
            newBadges={newBadges}
            onRestart={() => restartTest(false)}
            onNextParagraph={() => restartTest(true)}
            onGoHome={() => setCurrentView('home')}
          />
        )}
      </main>

      <Footer />
    </div>
  );
}
