import type { Difficulty, SudokuMode } from '../config/gameConfig';

export type SavedPuzzle = {
  id: string;
  mode: SudokuMode;
  difficulty: Difficulty;
  puzzle: number[][];
  solution: number[][];
  current: number[][];
  savedAtMs: number;
  elapsedSeconds: number;
  score: number;
  errorCount: number;
  hintsRemaining: number;
};

export type WinStats = {
  classic9: { easy: number; medium: number; hard: number };
  large12: { easy: number; medium: number; hard: number };
};

/** Best finish time in seconds; null = no win yet for that level. */
export type BestTimes = {
  classic9: { easy: number | null; medium: number | null; hard: number | null };
  large12: { easy: number | null; medium: number | null; hard: number | null };
};

/** Highest finish score; null = no win yet for that level. (Often a different game than best time.) */
export type BestScores = {
  classic9: { easy: number | null; medium: number | null; hard: number | null };
  large12: { easy: number | null; medium: number | null; hard: number | null };
};

export type PizzaProgressState = {
  pixels: number;
  completed: number;
  lastGain: number;
};
