import AsyncStorage from '@react-native-async-storage/async-storage';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import type { Difficulty, SudokuMode } from '../config/gameConfig';
import { initialHints, initialScore } from '../config/gameConfig';
import {
  buildCalendarFillPreview,
  CALENDAR_FILL_PREVIEW,
} from '../config/calendarFillPreview';
import {
  advanceFortuneAfterComplete,
  applyWinToPizza,
  defaultPizzaProgress,
  PIZZA_TEST_PREVIEW,
  type PizzaProgress,
} from '../config/pizzaProgress';
import { dateKey } from '../utils/dateKey';
import {
  createBoard,
  findConflicts,
  findWrongValues,
  generatePuzzle,
  isComplete,
  makePuzzleId,
  matchesSolution,
  toPuzzleGrid,
  toValueGrid,
  type Board,
} from '../engine/sudoku';
import { getStrings, type AppLanguage } from '../i18n/strings';
import { darkColors, lightColors, type AppColors } from '../theme/colors';
import type { BestScores, BestTimes, SavedPuzzle, WinStats } from '../storage/types';

type Move = {
  row: number;
  col: number;
  previousValue: number;
  previousNotes: number[];
  newValue: number;
  wasMistake: boolean;
};

type AppContextValue = {
  ready: boolean;
  language: AppLanguage;
  setLanguage: (l: AppLanguage) => void;
  darkMode: boolean;
  setDarkMode: (v: boolean) => void;
  /** No instant wrong-shake / error count — only Check reveals mistakes. */
  seriousMode: boolean;
  setSeriousMode: (v: boolean) => void;
  /** True after remove-ads purchase (or Expo Go simulate). */
  adsRemoved: boolean;
  setAdsRemoved: (v: boolean) => void;
  colors: AppColors;
  t: ReturnType<typeof getStrings>;
  favorites: SavedPuzzle[];
  wins: WinStats;
  totalWins: number;
  pizza: PizzaProgress;
  /** YYYY-MM-DD days the user opened a puzzle. */
  playedDates: string[];
  /** YYYY-MM-DD → win count that day. */
  winDates: Record<string, number>;
  /** Personal best seconds per mode × difficulty. */
  bestTimes: BestTimes;
  /** Highest finish score per mode × difficulty (may be a different game than best time). */
  bestScores: BestScores;
  /** YYYY-MM-DD days the user set a new personal best. */
  recordDates: string[];
  /** Last Casual Play board — used by Play Today next time. */
  preferredMode: SudokuMode;
  preferredDifficulty: Difficulty;
  /** Save when user starts a game from Casual Play. */
  rememberCasualPrefs: (mode: SudokuMode, difficulty: Difficulty) => void;
  board: Board | null;
  mode: SudokuMode | null;
  difficulty: Difficulty | null;
  puzzleId: string | null;
  isFavorite: boolean;
  selectedRow: number | null;
  selectedCol: number | null;
  highlightedNumber: number | null;
  notesMode: boolean;
  isGenerating: boolean;
  hasWon: boolean;
  isPaused: boolean;
  errorCount: number;
  score: number;
  elapsedSeconds: number;
  hintsRemaining: number;
  highlightSameNumbers: boolean;
  conflicts: Set<string>;
  wrongCells: Set<string>;
  lastWinCount: number | null;
  canUndo: boolean;
  startNewGame: (mode: SudokuMode, difficulty: Difficulty) => Promise<void>;
  loadSaved: (saved: SavedPuzzle) => void;
  selectCell: (row: number, col: number) => void;
  inputNumber: (value: number) => void;
  erase: () => void;
  undo: () => void;
  toggleNotes: () => void;
  togglePause: () => void;
  toggleFavorite: () => Promise<void>;
  toggleHighlightSame: () => void;
  useHint: () => boolean;
  checkBoard: () => string;
  removeFavorite: (id: string) => Promise<void>;
  resetWinBanner: () => void;
  /** TEMP Expo Go: fill board with solution, leave exactly one empty cell. */
  debugFillBoardLeaveOne: () => void;
};

const defaultWins: WinStats = {
  classic9: { easy: 0, medium: 0, hard: 0 },
  large12: { easy: 0, medium: 0, hard: 0 },
};

const defaultBestTimes: BestTimes = {
  classic9: { easy: null, medium: null, hard: null },
  large12: { easy: null, medium: null, hard: null },
};

const defaultBestScores: BestScores = {
  classic9: { easy: null, medium: null, hard: null },
  large12: { easy: null, medium: null, hard: null },
};

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [language, setLanguageState] = useState<AppLanguage>('zh-Hant');
  const [darkMode, setDarkModeState] = useState(false);
  const [seriousMode, setSeriousModeState] = useState(false);
  const [adsRemoved, setAdsRemovedState] = useState(false);
  const [favorites, setFavorites] = useState<SavedPuzzle[]>([]);
  const [wins, setWins] = useState<WinStats>(defaultWins);
  const [pizza, setPizza] = useState<PizzaProgress>(defaultPizzaProgress);
  const [playedDates, setPlayedDates] = useState<string[]>([]);
  const [winDates, setWinDates] = useState<Record<string, number>>({});
  const [bestTimes, setBestTimes] = useState<BestTimes>(defaultBestTimes);
  const [bestScores, setBestScores] = useState<BestScores>(defaultBestScores);
  const [recordDates, setRecordDates] = useState<string[]>([]);
  const [preferredMode, setPreferredMode] = useState<SudokuMode>('classic9');
  const [preferredDifficulty, setPreferredDifficulty] =
    useState<Difficulty>('easy');

  const [board, setBoard] = useState<Board | null>(null);
  const [mode, setMode] = useState<SudokuMode | null>(null);
  const [difficulty, setDifficulty] = useState<Difficulty | null>(null);
  const [puzzleId, setPuzzleId] = useState<string | null>(null);
  const [isFavorite, setIsFavorite] = useState(false);
  const [selectedRow, setSelectedRow] = useState<number | null>(null);
  const [selectedCol, setSelectedCol] = useState<number | null>(null);
  const [highlightedNumber, setHighlightedNumber] = useState<number | null>(null);
  const [notesMode, setNotesMode] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [hasWon, setHasWon] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [errorCount, setErrorCount] = useState(0);
  const [score, setScore] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [hintsRemaining, setHintsRemaining] = useState(3);
  const [highlightSameNumbers, setHighlightSameNumbers] = useState(true);
  const [conflicts, setConflicts] = useState<Set<string>>(new Set());
  const [wrongCells, setWrongCells] = useState<Set<string>>(new Set());
  const [lastWinCount, setLastWinCount] = useState<number | null>(null);
  const [undoCount, setUndoCount] = useState(0);
  const undoStack = useRef<Move[]>([]);
  const boardRef = useRef<Board | null>(null);
  const favRef = useRef(favorites);
  const bestTimesRef = useRef(bestTimes);
  const bestScoresRef = useRef(bestScores);
  const scoreRef = useRef(score);
  const elapsedRef = useRef(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    boardRef.current = board;
  }, [board]);
  useEffect(() => {
    favRef.current = favorites;
  }, [favorites]);
  useEffect(() => {
    bestTimesRef.current = bestTimes;
  }, [bestTimes]);
  useEffect(() => {
    bestScoresRef.current = bestScores;
  }, [bestScores]);
  useEffect(() => {
    scoreRef.current = score;
  }, [score]);
  useEffect(() => {
    elapsedRef.current = elapsedSeconds;
  }, [elapsedSeconds]);

  useEffect(() => {
    (async () => {
      try {
        const [
          lang,
          theme,
          serious,
          adsOff,
          favRaw,
          winsRaw,
          pizzaRaw,
          playedRaw,
          winDatesRaw,
          casualPrefsRaw,
          bestTimesRaw,
          bestScoresRaw,
          recordDatesRaw,
        ] = await Promise.all([
          AsyncStorage.getItem('mama.lang'),
          AsyncStorage.getItem('mama.theme'),
          AsyncStorage.getItem('mama.seriousMode'),
          AsyncStorage.getItem('mama.adsRemoved'),
          AsyncStorage.getItem('mama.favorites'),
          AsyncStorage.getItem('mama.wins'),
          AsyncStorage.getItem('mama.pizza'),
          AsyncStorage.getItem('mama.playedDates'),
          AsyncStorage.getItem('mama.winDates'),
          AsyncStorage.getItem('mama.casualPrefs'),
          AsyncStorage.getItem('mama.bestTimes'),
          AsyncStorage.getItem('mama.bestScores'),
          AsyncStorage.getItem('mama.recordDates'),
        ]);
        if (lang === 'en' || lang === 'zh-Hant') setLanguageState(lang);
        if (theme === 'dark') setDarkModeState(true);
        if (serious === '1') setSeriousModeState(true);
        if (adsOff === '1') setAdsRemovedState(true);
        if (favRaw) setFavorites(JSON.parse(favRaw));
        if (winsRaw) setWins({ ...defaultWins, ...JSON.parse(winsRaw) });
        if (playedRaw) {
          const list = JSON.parse(playedRaw) as string[];
          if (Array.isArray(list)) setPlayedDates(list);
        }
        if (winDatesRaw) {
          const map = JSON.parse(winDatesRaw) as Record<string, number>;
          if (map && typeof map === 'object') setWinDates(map);
        }
        if (casualPrefsRaw) {
          try {
            const p = JSON.parse(casualPrefsRaw) as {
              mode?: string;
              difficulty?: string;
            };
            if (p.mode === 'classic9' || p.mode === 'large12') {
              setPreferredMode(p.mode);
            }
            if (
              p.difficulty === 'easy' ||
              p.difficulty === 'medium' ||
              p.difficulty === 'hard'
            ) {
              setPreferredDifficulty(p.difficulty);
            }
          } catch {
            /* ignore bad prefs */
          }
        }
        if (bestTimesRaw) {
          try {
            const parsed = JSON.parse(bestTimesRaw) as Partial<BestTimes>;
            setBestTimes({
              classic9: {
                ...defaultBestTimes.classic9,
                ...(parsed.classic9 ?? {}),
              },
              large12: {
                ...defaultBestTimes.large12,
                ...(parsed.large12 ?? {}),
              },
            });
          } catch {
            /* ignore */
          }
        }
        if (bestScoresRaw) {
          try {
            const parsed = JSON.parse(bestScoresRaw) as Partial<BestScores>;
            setBestScores({
              classic9: {
                ...defaultBestScores.classic9,
                ...(parsed.classic9 ?? {}),
              },
              large12: {
                ...defaultBestScores.large12,
                ...(parsed.large12 ?? {}),
              },
            });
          } catch {
            /* ignore */
          }
        }
        if (recordDatesRaw) {
          const list = JSON.parse(recordDatesRaw) as string[];
          if (Array.isArray(list)) setRecordDates(list);
        }
        // TEMP: PIZZA_TEST_PREVIEW forces ~90% — keep false unless testing.
        if (PIZZA_TEST_PREVIEW) {
          setPizza(defaultPizzaProgress());
        } else if (pizzaRaw) {
          const p = JSON.parse(pizzaRaw) as Partial<PizzaProgress>;
          const base = defaultPizzaProgress();
          setPizza({
            ...base,
            pixels: typeof p.pixels === 'number' ? p.pixels : 0,
            completed: typeof p.completed === 'number' ? p.completed : 0,
            rewardId: typeof p.rewardId === 'string' ? p.rewardId : base.rewardId,
            lastCompletedId: null,
            justCompleted: false,
            lastGain: 0,
          });
        }
        // TEMP: calendar / 功業 / 開運 fill — keep CALENDAR_FILL_PREVIEW false unless testing.
        if (__DEV__ && CALENDAR_FILL_PREVIEW) {
          const fill = buildCalendarFillPreview();
          setPlayedDates(fill.playedDates);
          setWinDates(fill.winDates);
          setRecordDates(fill.recordDates);
          setBestTimes(fill.bestTimes);
          bestTimesRef.current = fill.bestTimes;
          setBestScores(fill.bestScores);
          bestScoresRef.current = fill.bestScores;
          setWins(fill.wins);
          setPizza(fill.pizza);
        }
      } finally {
        setReady(true);
      }
    })();
  }, []);

  const persistFavorites = async (next: SavedPuzzle[]) => {
    setFavorites(next);
    await AsyncStorage.setItem('mama.favorites', JSON.stringify(next));
  };

  const markPlayedToday = () => {
    const key = dateKey();
    setPlayedDates((prev) => {
      if (prev.includes(key)) return prev;
      const next = [...prev, key];
      AsyncStorage.setItem('mama.playedDates', JSON.stringify(next));
      return next;
    });
  };

  const markWinToday = () => {
    const key = dateKey();
    setWinDates((prev) => {
      const next = { ...prev, [key]: (prev[key] ?? 0) + 1 };
      AsyncStorage.setItem('mama.winDates', JSON.stringify(next));
      return next;
    });
  };

  const markRecordToday = () => {
    const key = dateKey();
    setRecordDates((prev) => {
      if (prev.includes(key)) return prev;
      const next = [...prev, key];
      AsyncStorage.setItem('mama.recordDates', JSON.stringify(next));
      return next;
    });
  };

  const rememberCasualPrefs = useCallback(
    (m: SudokuMode, d: Difficulty) => {
      setPreferredMode(m);
      setPreferredDifficulty(d);
      AsyncStorage.setItem(
        'mama.casualPrefs',
        JSON.stringify({ mode: m, difficulty: d }),
      );
    },
    [],
  );

  const setLanguage = async (l: AppLanguage) => {
    setLanguageState(l);
    await AsyncStorage.setItem('mama.lang', l);
  };

  const setDarkMode = async (v: boolean) => {
    setDarkModeState(v);
    await AsyncStorage.setItem('mama.theme', v ? 'dark' : 'light');
  };

  const setSeriousMode = async (v: boolean) => {
    setSeriousModeState(v);
    await AsyncStorage.setItem('mama.seriousMode', v ? '1' : '0');
  };

  const setAdsRemoved = async (v: boolean) => {
    setAdsRemovedState(v);
    await AsyncStorage.setItem('mama.adsRemoved', v ? '1' : '0');
  };

  const stopTimer = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  const pausedRef = useRef(false);
  const wonRef = useRef(false);
  useEffect(() => {
    pausedRef.current = isPaused;
  }, [isPaused]);
  useEffect(() => {
    wonRef.current = hasWon;
  }, [hasWon]);

  const startTimer = () => {
    stopTimer();
    timerRef.current = setInterval(() => {
      if (!pausedRef.current && !wonRef.current) {
        setElapsedSeconds((s) => s + 1);
      }
    }, 1000);
  };

  useEffect(() => () => stopTimer(), []);

  // Live play: only rule conflicts. Solution mismatches show only when user taps Check.
  const refreshConflicts = (b: Board) => {
    setConflicts(findConflicts(b));
    setWrongCells(new Set());
  };

  const snapshotFavorite = useCallback(
    (
      b: Board,
      m: SudokuMode,
      d: Difficulty,
      id: string,
      elapsed: number,
      sc: number,
      errors: number,
      hints: number,
    ): SavedPuzzle => ({
      id,
      mode: m,
      difficulty: d,
      puzzle: toPuzzleGrid(b),
      solution: b.solution.map((r) => [...r]),
      current: toValueGrid(b),
      savedAtMs: Date.now(),
      elapsedSeconds: elapsed,
      score: sc,
      errorCount: errors,
      hintsRemaining: hints,
    }),
    [],
  );

  const persistPizza = (next: PizzaProgress) => {
    AsyncStorage.setItem(
      'mama.pizza',
      JSON.stringify({
        pixels: next.pixels,
        completed: next.completed,
        rewardId: next.rewardId,
      }),
    );
  };

  /** 100% → next 開運 image, fully covered (今日玩／輕鬆開玩／再玩一局／回主頁). */
  const advanceFortuneIfNeeded = () => {
    setPizza((prev) => {
      const next = advanceFortuneAfterComplete(prev);
      persistPizza(next);
      return next;
    });
  };

  const startNewGame = async (newMode: SudokuMode, newDifficulty: Difficulty) => {
    advanceFortuneIfNeeded();
    stopTimer();
    setIsGenerating(true);
    setHasWon(false);
    setSelectedRow(null);
    setSelectedCol(null);
    setHighlightedNumber(null);
    setNotesMode(false);
    setConflicts(new Set());
    setWrongCells(new Set());
    setLastWinCount(null);
    setErrorCount(0);
    setElapsedSeconds(0);
    setIsPaused(false);
    setHintsRemaining(initialHints(newDifficulty));
    setHighlightSameNumbers(true);
    setIsFavorite(false);
    setPuzzleId(null);
    undoStack.current = [];
    setUndoCount(0);
    setMode(newMode);
    setDifficulty(newDifficulty);
    setScore(initialScore(newDifficulty));
    setBoard(null);

    try {
      // Only pause for loading UI on slow gens (hard / 12×12). Easy 9×9 stays snappy.
      const slowGen = newMode === 'large12' || newDifficulty === 'hard';
      if (slowGen) {
        await new Promise((r) => setTimeout(r, 80));
      }
      const { puzzle, solution } = await generatePuzzle(newMode, newDifficulty);
      const id = makePuzzleId(newMode, newDifficulty, puzzle);
      const nextBoard = createBoard(newMode, puzzle, solution);
      setPuzzleId(id);
      setIsFavorite(favRef.current.some((f) => f.id === id));
      setBoard(nextBoard);
      refreshConflicts(nextBoard);
      markPlayedToday();
      startTimer();
    } finally {
      setIsGenerating(false);
    }
  };

  const loadSaved = (saved: SavedPuzzle) => {
    markPlayedToday();
    stopTimer();
    setIsGenerating(false);
    setHasWon(false);
    setSelectedRow(null);
    setSelectedCol(null);
    setHighlightedNumber(null);
    setNotesMode(false);
    setLastWinCount(null);
    undoStack.current = [];
    setUndoCount(0);
    setMode(saved.mode);
    setDifficulty(saved.difficulty);
    setPuzzleId(saved.id);
    setIsFavorite(true);
    setElapsedSeconds(saved.elapsedSeconds);
    setScore(saved.score);
    setErrorCount(saved.errorCount);
    setHintsRemaining(saved.hintsRemaining);
    setIsPaused(false);
    const nextBoard = createBoard(saved.mode, saved.puzzle, saved.solution, saved.current);
    setBoard(nextBoard);
    refreshConflicts(nextBoard);
    startTimer();
  };

  const selectCell = (row: number, col: number) => {
    if (!board || hasWon || isPaused) return;
    setSelectedRow(row);
    setSelectedCol(col);
    const v = board.cells[row][col].value;
    if (v !== 0) setHighlightedNumber(v);
  };

  const maybeWin = async (b: Board, m: SudokuMode, d: Difficulty, id: string | null) => {
    if (!(isComplete(b) && matchesSolution(b))) return;
    setHasWon(true);
    stopTimer();
    markWinToday();
    const finishSeconds = elapsedRef.current;
    const prevBest = bestTimesRef.current[m][d];
    if (prevBest == null || finishSeconds < prevBest) {
      const nextBest: BestTimes = {
        ...bestTimesRef.current,
        [m]: { ...bestTimesRef.current[m], [d]: finishSeconds },
      };
      bestTimesRef.current = nextBest;
      setBestTimes(nextBest);
      AsyncStorage.setItem('mama.bestTimes', JSON.stringify(nextBest));
      markRecordToday();
    }
    const timeBonus = (() => {
      const base = d === 'easy' ? 200 : d === 'medium' ? 400 : 600;
      return Math.max(50, base - Math.floor(finishSeconds / 10));
    })();
    const finishScore = scoreRef.current + timeBonus;
    setScore(finishScore);
    const prevBestScore = bestScoresRef.current[m][d];
    if (prevBestScore == null || finishScore > prevBestScore) {
      const nextScores: BestScores = {
        ...bestScoresRef.current,
        [m]: { ...bestScoresRef.current[m], [d]: finishScore },
      };
      bestScoresRef.current = nextScores;
      setBestScores(nextScores);
      AsyncStorage.setItem('mama.bestScores', JSON.stringify(nextScores));
    }
    setWins((prev) => {
      const next = {
        ...prev,
        [m]: { ...prev[m], [d]: prev[m][d] + 1 },
      };
      AsyncStorage.setItem('mama.wins', JSON.stringify(next));
      setLastWinCount(next[m][d]);
      return next;
    });
    setPizza((prev) => {
      const next = applyWinToPizza(prev, m, d);
      persistPizza(next);
      return next;
    });
    if (id) {
      const nextFav = favRef.current.filter((f) => f.id !== id);
      await persistFavorites(nextFav);
      setIsFavorite(false);
    }
  };

  const syncFavorite = async (b: Board) => {
    if (!isFavorite || !puzzleId || !mode || !difficulty) return;
    const snap = snapshotFavorite(
      b,
      mode,
      difficulty,
      puzzleId,
      elapsedSeconds,
      score,
      errorCount,
      hintsRemaining,
    );
    const next = [snap, ...favRef.current.filter((f) => f.id !== puzzleId)];
    await persistFavorites(next);
  };

  const pushUndo = (move: Move) => {
    undoStack.current.push(move);
    setUndoCount(undoStack.current.length);
  };

  const inputNumber = (value: number) => {
    const b = boardRef.current;
    if (!b || selectedRow == null || selectedCol == null || hasWon || isPaused) return;
    const cell = b.cells[selectedRow][selectedCol];
    if (cell.isGiven) return;
    setHighlightedNumber(value);

    if (notesMode) {
      if (cell.value !== 0) return;
      const prevNotes = [...cell.notes];
      const notes = new Set(cell.notes);
      if (notes.has(value)) notes.delete(value);
      else notes.add(value);
      cell.notes = notes;
      pushUndo({
        row: selectedRow,
        col: selectedCol,
        previousValue: 0,
        previousNotes: prevNotes,
        newValue: 0,
        wasMistake: false,
      });
      setBoard({ ...b, cells: b.cells.map((row) => row.map((c) => ({ ...c, notes: new Set(c.notes) }))) });
      syncFavorite(b);
      return;
    }

    const prevValue = cell.value;
    const prevNotes = [...cell.notes];
    const newValue = prevValue === value ? 0 : value;
    cell.notes.clear();
    cell.value = newValue;

    let wasMistake = false;
    if (
      !seriousMode &&
      newValue !== 0 &&
      newValue !== b.solution[selectedRow][selectedCol]
    ) {
      wasMistake = true;
      setErrorCount((e) => e + 1);
      setScore((s) => Math.max(0, s - 100));
    } else if (newValue !== 0 && prevValue === 0) {
      setScore((s) => s + 10);
    }

    pushUndo({
      row: selectedRow,
      col: selectedCol,
      previousValue: prevValue,
      previousNotes: prevNotes,
      newValue,
      wasMistake,
    });

    const nextBoard = {
      ...b,
      cells: b.cells.map((row) => row.map((c) => ({ ...c, notes: new Set(c.notes) }))),
    };
    setBoard(nextBoard);
    refreshConflicts(nextBoard);
    if (mode && difficulty) maybeWin(nextBoard, mode, difficulty, puzzleId);
    syncFavorite(nextBoard);
  };

  const erase = () => {
    const b = boardRef.current;
    if (!b || selectedRow == null || selectedCol == null || hasWon || isPaused) return;
    const cell = b.cells[selectedRow][selectedCol];
    if (cell.isGiven) return;
    if (cell.value === 0 && cell.notes.size === 0) return;
    const prevValue = cell.value;
    const prevNotes = [...cell.notes];
    cell.value = 0;
    cell.notes.clear();
    pushUndo({
      row: selectedRow,
      col: selectedCol,
      previousValue: prevValue,
      previousNotes: prevNotes,
      newValue: 0,
      wasMistake: false,
    });
    const nextBoard = {
      ...b,
      cells: b.cells.map((row) => row.map((c) => ({ ...c, notes: new Set(c.notes) }))),
    };
    setBoard(nextBoard);
    refreshConflicts(nextBoard);
    syncFavorite(nextBoard);
  };

  const undo = () => {
    const b = boardRef.current;
    const move = undoStack.current.pop();
    if (!b || !move || hasWon || isPaused) return;
    setUndoCount(undoStack.current.length);
    const cell = b.cells[move.row][move.col];
    cell.value = move.previousValue;
    cell.notes = new Set(move.previousNotes);
    // Errors stay counted after undo.
    setSelectedRow(move.row);
    setSelectedCol(move.col);
    setHighlightedNumber(move.previousValue || null);
    const nextBoard = {
      ...b,
      cells: b.cells.map((row) => row.map((c) => ({ ...c, notes: new Set(c.notes) }))),
    };
    setBoard(nextBoard);
    refreshConflicts(nextBoard);
    syncFavorite(nextBoard);
  };

  const useHint = () => {
    const b = boardRef.current;
    if (!b || hintsRemaining <= 0 || hasWon || isPaused) return false;
    let target: [number, number] | null = null;
    if (selectedRow != null && selectedCol != null) {
      const cell = b.cells[selectedRow][selectedCol];
      if (cell.value === 0 && !cell.isGiven) target = [selectedRow, selectedCol];
    }
    if (!target) {
      outer: for (let r = 0; r < b.size; r++) {
        for (let c = 0; c < b.size; c++) {
          if (b.cells[r][c].value === 0 && !b.cells[r][c].isGiven) {
            target = [r, c];
            break outer;
          }
        }
      }
    }
    if (!target) return false;
    const [row, col] = target;
    const cell = b.cells[row][col];
    const correct = b.solution[row][col];
    const prevNotes = [...cell.notes];
    cell.notes.clear();
    cell.value = correct;
    pushUndo({
      row,
      col,
      previousValue: 0,
      previousNotes: prevNotes,
      newValue: correct,
      wasMistake: false,
    });
    setSelectedRow(row);
    setSelectedCol(col);
    setHighlightedNumber(correct);
    setHintsRemaining((h) => h - 1);
    setScore((s) => Math.max(0, s - 150));
    const nextBoard = {
      ...b,
      cells: b.cells.map((rowCells) =>
        rowCells.map((c) => ({ ...c, notes: new Set(c.notes) })),
      ),
    };
    setBoard(nextBoard);
    refreshConflicts(nextBoard);
    if (mode && difficulty) maybeWin(nextBoard, mode, difficulty, puzzleId);
    syncFavorite(nextBoard);
    return true;
  };

  const checkBoard = () => {
    const b = boardRef.current;
    if (!b) return '';
    const conf = findConflicts(b);
    const wrong = findWrongValues(b);
    setConflicts(conf);
    setWrongCells(wrong);

    if (conf.size === 0 && wrong.size === 0 && isComplete(b)) {
      return language === 'zh-Hant' ? '看起來很好！' : 'Looking great!';
    }
    if (conf.size > 0) {
      return language === 'zh-Hant'
        ? `發現 ${conf.size} 個衝突格（已標紅）`
        : `Found ${conf.size} conflicting cells (marked red)`;
    }
    if (wrong.size > 0) {
      return language === 'zh-Hant'
        ? `有 ${wrong.size} 個數字不正確（已標紅）`
        : `${wrong.size} numbers are incorrect (marked red)`;
    }
    const empty = b.cells.flat().filter((c) => c.value === 0).length;
    return language === 'zh-Hant'
      ? `尚未發現錯誤。還有 ${empty} 格空白`
      : `No errors yet. ${empty} empty cells left`;
  };

  const toggleFavorite = async () => {
    const b = boardRef.current;
    if (!b || !mode || !difficulty || !puzzleId) return;
    if (isFavorite) {
      await persistFavorites(favRef.current.filter((f) => f.id !== puzzleId));
      setIsFavorite(false);
    } else {
      const snap = snapshotFavorite(
        b,
        mode,
        difficulty,
        puzzleId,
        elapsedSeconds,
        score,
        errorCount,
        hintsRemaining,
      );
      await persistFavorites([snap, ...favRef.current.filter((f) => f.id !== puzzleId)]);
      setIsFavorite(true);
    }
  };

  const removeFavorite = async (id: string) => {
    await persistFavorites(favRef.current.filter((f) => f.id !== id));
  };

  const totalWins = useMemo(() => {
    let n = 0;
    for (const m of Object.values(wins)) for (const v of Object.values(m)) n += v;
    return n;
  }, [wins]);

  const value: AppContextValue = {
    ready,
    language,
    setLanguage,
    darkMode,
    setDarkMode,
    seriousMode,
    setSeriousMode,
    adsRemoved,
    setAdsRemoved,
    colors: darkMode ? darkColors : lightColors,
    t: getStrings(language),
    favorites,
    wins,
    totalWins,
    pizza,
    playedDates,
    winDates,
    bestTimes,
    bestScores,
    recordDates,
    preferredMode,
    preferredDifficulty,
    rememberCasualPrefs,
    board,
    mode,
    difficulty,
    puzzleId,
    isFavorite,
    selectedRow,
    selectedCol,
    highlightedNumber,
    notesMode,
    isGenerating,
    hasWon,
    isPaused,
    errorCount,
    score,
    elapsedSeconds,
    hintsRemaining,
    highlightSameNumbers,
    conflicts,
    wrongCells,
    lastWinCount,
    canUndo: undoCount > 0 && !hasWon,
    startNewGame,
    loadSaved,
    selectCell,
    inputNumber,
    erase,
    undo,
    toggleNotes: () => setNotesMode((v) => !v),
    togglePause: () => {
      if (hasWon || !board) return;
      setIsPaused((p) => {
        if (!p) stopTimer();
        else startTimer();
        return !p;
      });
    },
    toggleFavorite,
    toggleHighlightSame: () => setHighlightSameNumbers((v) => !v),
    useHint,
    checkBoard,
    removeFavorite,
    resetWinBanner: () => {
      setHasWon(false);
      // Going home / dismiss win: if 開運 was 100%, switch to next fully covered.
      advanceFortuneIfNeeded();
    },
    debugFillBoardLeaveOne: () => {
      const b = boardRef.current;
      if (!b || hasWon || isPaused) return;
      const fillable: [number, number][] = [];
      for (let r = 0; r < b.size; r++) {
        for (let c = 0; c < b.size; c++) {
          if (!b.cells[r][c].isGiven) fillable.push([r, c]);
        }
      }
      if (fillable.length === 0) return;
      const leaveIdx = Math.floor(Math.random() * fillable.length);
      const [leaveR, leaveC] = fillable[leaveIdx];
      for (const [r, c] of fillable) {
        const cell = b.cells[r][c];
        cell.notes.clear();
        cell.value = r === leaveR && c === leaveC ? 0 : b.solution[r][c];
      }
      const nextBoard = {
        ...b,
        cells: b.cells.map((row) => row.map((c) => ({ ...c, notes: new Set(c.notes) }))),
      };
      setBoard(nextBoard);
      boardRef.current = nextBoard;
      refreshConflicts(nextBoard);
      setSelectedRow(leaveR);
      setSelectedCol(leaveC);
      setHighlightedNumber(null);
      undoStack.current = [];
      setUndoCount(0);
    },
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp outside provider');
  return ctx;
}
