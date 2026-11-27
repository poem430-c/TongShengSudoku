export type SudokuMode = 'classic9' | 'large12';
export type Difficulty = 'easy' | 'medium' | 'hard';

export const MODE_META: Record<
  SudokuMode,
  { size: number; boxRows: number; boxCols: number; label: string }
> = {
  classic9: { size: 9, boxRows: 3, boxCols: 3, label: '9 × 9' },
  large12: { size: 12, boxRows: 3, boxCols: 4, label: '12 × 12' },
};

export const DIFFICULTY_META: Record<
  Difficulty,
  { clueRatioMin: number; clueRatioMax: number }
> = {
  easy: { clueRatioMin: 0.5, clueRatioMax: 0.6 },
  medium: { clueRatioMin: 0.4, clueRatioMax: 0.5 },
  hard: { clueRatioMin: 0.3, clueRatioMax: 0.35 },
};

export function initialScore(d: Difficulty): number {
  return d === 'easy' ? 2000 : d === 'medium' ? 3000 : 5000;
}

export function initialHints(d: Difficulty): number {
  return d === 'easy' ? 5 : d === 'medium' ? 3 : 1;
}
