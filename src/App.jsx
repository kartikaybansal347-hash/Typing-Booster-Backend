import React, { useState, useEffect, useRef, useCallback } from 'react';
import Header from './components/Header';
import HomePage from './components/HomePage';
import LiveStats from './components/LiveStats';
import TypingArea from './components/TypingArea';
import Controls from './components/Controls';
import ResultsModal from './components/ResultsModal';
import Footer from './components/Footer';
import { getRandomParagraph, DIFFICULTY_CONFIGS } from './data/paragraphs';
import {
  calculateNetWPM,
  calculateGrossWPM,
  calculateAccuracy,
  calculateConsistency,
  getPersonalBest,
  savePersonalBest,
  getOverallBestWpm,
  getTotalTestsCompleted
} from './utils/wpm';
import { playKeyClick, playErrorClick, playFinishFanfare } from './utils/sound';
import './App.css';

export default function App() {
  // Navigation View: 'home' or 'test'
  const [currentView, setCurrentView] = useState('home');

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

  // Initial Paragraph based on difficulty
  const [currentParagraph, setCurrentParagraph] = useState(() =>
    getRandomParagraph(difficulty)
  );
  const [words, setWords] = useState(() => currentParagraph.text.split(' '));
  const [currWordIndex, setCurrWordIndex] = useState(0);
  const [currentInput, setCurrentInput] = useState('');
  const [typedWords, setTypedWords] = useState([]); // Array of strings of typed words

  // Realtime Keystroke Metrics
  const [rawKeystrokes, setRawKeystrokes] = useState(0);
  const [totalMistakes, setTotalMistakes] = useState(0);
  const [wpmTimeline, setWpmTimeline] = useState([]);

  // Results & Personal Bests
  const [finalStats, setFinalStats] = useState(null);
  const [pbInfo, setPbInfo] = useState(null);
  const [personalBest, setPersonalBest] = useState(() =>
    getPersonalBest(timerOption, difficulty)
  );
  const [overallBest, setOverallBest] = useState(() => getOverallBestWpm());
  const [totalTests, setTotalTests] = useState(() => getTotalTestsCompleted());

  // Audio Preference
  const [soundEnabled, setSoundEnabled] = useState(() => {
    const saved = localStorage.getItem('typeflow_sound');
    return saved !== null ? saved === 'true' : false;
  });

  // Mutable refs to prevent stale closures inside interval callbacks
  const wordsRef = useRef(words);
  const currWordIndexRef = useRef(currWordIndex);
  const currentInputRef = useRef(currentInput);
  const typedWordsRef = useRef(typedWords);
  const rawKeystrokesRef = useRef(rawKeystrokes);
  const totalMistakesRef = useRef(totalMistakes);
  const wpmTimelineRef = useRef(wpmTimeline);
  const timerOptionRef = useRef(timerOption);
  const difficultyRef = useRef(difficulty);
  const soundEnabledRef = useRef(soundEnabled);

  wordsRef.current = words;
  currWordIndexRef.current = currWordIndex;
  currentInputRef.current = currentInput;
  typedWordsRef.current = typedWords;
  rawKeystrokesRef.current = rawKeystrokes;
  totalMistakesRef.current = totalMistakes;
  wpmTimelineRef.current = wpmTimeline;
  timerOptionRef.current = timerOption;
  difficultyRef.current = difficulty;
  soundEnabledRef.current = soundEnabled;

  const timerIntervalRef = useRef(null);
  const startTimeRef = useRef(null);
  const finishTestRef = useRef(null);

  // Persist preferences
  useEffect(() => {
    localStorage.setItem('typingbooster_difficulty', difficulty);
    localStorage.setItem('typeflow_preferred_timer', timerOption.toString());
    setPersonalBest(getPersonalBest(timerOption, difficulty));
  }, [difficulty, timerOption]);

  useEffect(() => {
    localStorage.setItem('typeflow_sound', soundEnabled.toString());
  }, [soundEnabled]);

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
      if (wIdx < currentIndex) {
        const typed = currentTyped[wIdx] || '';
        const targetLen = targetWord.length;
        const typedLen = typed.length;

        for (let i = 0; i < targetLen; i++) {
          if (i < typedLen) {
            if (typed[i] === targetWord[i]) correct++;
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
        const targetLen = targetWord.length;
        const inputLen = activeInput.length;

        for (let i = 0; i < inputLen; i++) {
          if (i < targetLen) {
            if (activeInput[i] === targetWord[i]) correct++;
            else incorrect++;
          } else {
            extra++;
          }
        }
      } else {
        missed += targetWord.length;
      }
    });

    const totalTyped = correct + incorrect + extra;
    return { correct, incorrect, extra, missed, totalTyped };
  }, []);

  /**
   * Complete test and calculate final statistics
   */
  const finishTest = useCallback(() => {
    clearCurrentTimer();
    setIsTesting(false);
    setIsFinished(true);

    const currentDuration = timerOptionRef.current;
    const currentDiff = difficultyRef.current;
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

    // Save Personal Best with difficulty
    const pbResult = savePersonalBest(currentDuration, netWpm, currentDiff);
    setPbInfo(pbResult);
    setPersonalBest(pbResult.newBest);
    setOverallBest(getOverallBestWpm());
    setTotalTests(getTotalTestsCompleted());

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
      difficulty: currentDiff
    });

    if (soundEnabledRef.current) {
      playFinishFanfare();
    }
  }, [clearCurrentTimer, computeCharacterMetrics]);

  finishTestRef.current = finishTest;

  /**
   * Reset test state
   */
  const restartTest = useCallback((newParagraph = false, customDiff = null) => {
    clearCurrentTimer();
    setIsTesting(false);
    setIsFinished(false);
    const currentOpt = timerOptionRef.current;
    setTimeLeft(currentOpt);
    setCurrWordIndex(0);
    setCurrentInput('');
    setTypedWords([]);
    setRawKeystrokes(0);
    setTotalMistakes(0);
    setWpmTimeline([]);
    setFinalStats(null);
    setPbInfo(null);
    startTimeRef.current = null;
    wpmTimelineRef.current = [];
    rawKeystrokesRef.current = 0;
    totalMistakesRef.current = 0;

    const useDiff = customDiff || difficultyRef.current;

    if (newParagraph || customDiff) {
      const nextPara = getRandomParagraph(useDiff, currentParagraph?.id);
      setCurrentParagraph(nextPara);
      setWords(nextPara.text.split(' '));
    } else {
      setWords(currentParagraph.text.split(' '));
    }
  }, [clearCurrentTimer, currentParagraph]);

  // When difficulty changes from HomePage or Header
  const handleDifficultyChange = (newDiff) => {
    setDifficulty(newDiff);
    restartTest(true, newDiff);
  };

  // When timer duration is switched
  const handleTimerOptionChange = (newTime) => {
    if (newTime === timerOption) return;
    setTimerOption(newTime);
    clearCurrentTimer();
    setIsTesting(false);
    setIsFinished(false);
    setTimeLeft(newTime);
    setCurrWordIndex(0);
    setCurrentInput('');
    setTypedWords([]);
    setRawKeystrokes(0);
    setTotalMistakes(0);
    setWpmTimeline([]);
    setFinalStats(null);
    setPbInfo(null);
    startTimeRef.current = null;
    wpmTimelineRef.current = [];
    rawKeystrokesRef.current = 0;
    totalMistakesRef.current = 0;
  };

  // Start test from Home Page
  const handleStartTest = useCallback((optDiff = null) => {
    const diffToUse = optDiff || difficulty;
    if (optDiff && optDiff !== difficulty) {
      setDifficulty(optDiff);
    }
    restartTest(true, diffToUse);
    setCurrentView('test');
  }, [difficulty, restartTest]);

  /**
   * Start timer on first keystroke
   */
  const startTimer = useCallback(() => {
    clearCurrentTimer();
    setIsTesting(true);
    startTimeRef.current = Date.now();
    wpmTimelineRef.current = [];

    const interval = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          if (finishTestRef.current) {
            finishTestRef.current();
          }
          return 0;
        }

        const elapsed = Math.max(1, Math.round((Date.now() - startTimeRef.current) / 1000));
        const chars = computeCharacterMetrics();
        const currentWpm = calculateNetWPM(chars.correct, elapsed);

        const point = {
          second: elapsed,
          wpm: currentWpm,
          errors: totalMistakesRef.current
        };

        wpmTimelineRef.current = [...wpmTimelineRef.current, point];
        setWpmTimeline(wpmTimelineRef.current);

        return prev - 1;
      });
    }, 1000);

    timerIntervalRef.current = interval;
  }, [clearCurrentTimer, computeCharacterMetrics]);

  /**
   * Keystroke handler
   */
  const handleCharInput = (char) => {
    if (isFinished) return;

    if (!isTesting) {
      startTimer();
    }

    setRawKeystrokes(k => k + 1);
    rawKeystrokesRef.current += 1;

    const targetWord = wordsRef.current[currWordIndexRef.current] || '';
    const charIndex = currentInputRef.current.length;
    const isCorrect = charIndex < targetWord.length && char === targetWord[charIndex];

    if (soundEnabledRef.current) {
      if (isCorrect) {
        playKeyClick();
      } else {
        playErrorClick();
      }
    }

    if (!isCorrect) {
      setTotalMistakes(m => m + 1);
      totalMistakesRef.current += 1;
    }

    // Limit extra characters beyond target word to 10
    if (currentInputRef.current.length < targetWord.length + 10) {
      const nextInput = currentInputRef.current + char;
      setCurrentInput(nextInput);
      currentInputRef.current = nextInput;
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

    // If user hit space before finishing the word, count remaining characters as missed errors
    if (activeInput.length < targetWord.length) {
      const missedCount = targetWord.length - activeInput.length;
      setTotalMistakes(m => m + missedCount);
      totalMistakesRef.current += missedCount;
    }

    const newTypedWords = [...typedWordsRef.current, activeInput];
    setTypedWords(newTypedWords);
    typedWordsRef.current = newTypedWords;

    setCurrentInput('');
    currentInputRef.current = '';

    const nextIndex = currWordIndexRef.current + 1;
    setCurrWordIndex(nextIndex);
    currWordIndexRef.current = nextIndex;

    // Endless text streaming: if user approaches the end of the text pool, append another paragraph!
    if (nextIndex >= wordsRef.current.length - 8) {
      const additionalPara = getRandomParagraph(difficultyRef.current);
      const extraWords = additionalPara.text.split(' ');
      setWords(prev => [...prev, ...extraWords]);
      wordsRef.current = [...wordsRef.current, ...extraWords];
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
        difficulty={difficulty}
        setDifficulty={handleDifficultyChange}
        timerOption={timerOption}
        setTimerOption={handleTimerOptionChange}
        isTesting={isTesting}
        soundEnabled={soundEnabled}
        setSoundEnabled={setSoundEnabled}
        personalBest={personalBest}
      />

      <main className="main-content">
        {currentView === 'home' ? (
          <HomePage
            difficulty={difficulty}
            setDifficulty={handleDifficultyChange}
            timerOption={timerOption}
            setTimerOption={handleTimerOptionChange}
            soundEnabled={soundEnabled}
            setSoundEnabled={setSoundEnabled}
            personalBest={personalBest}
            overallBest={overallBest}
            totalTests={totalTests}
            onStartTest={handleStartTest}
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
              isTesting={isTesting}
            />

            <TypingArea
              words={words}
              typedWords={typedWords}
              currentInput={currentInput}
              currWordIndex={currWordIndex}
              onCharInput={handleCharInput}
              onBackspace={handleBackspace}
              onSpace={handleSpace}
              isTesting={isTesting}
              isFinished={isFinished}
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
            pbInfo={pbInfo}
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
