import type { Difficulty, SudokuMode } from './gameConfig';
import { pickRandomRewardId } from './mysteryRewards';

/** How many steps to fully reveal one mystery item. */
export const PIZZA_SLOTS = 12;

/** TEMP force pizza preview — keep false unless testing (see also devTestFlags.ts). */
export const PIZZA_TEST_PREVIEW = false;

/**
 * Wins needed for +1 step on 9×9.
 * 12×12 awards double.
 */
const WINS_PER_PIXEL_9: Record<Difficulty, number> = {
  easy: 3,
  medium: 2,
  hard: 1,
};

export type PizzaProgress = {
  pixels: number;
  completed: number;
  lastGain: number;
  justCompleted: boolean;
  /** Current mystery item id (from MYSTERY_REWARDS). */
  rewardId: string;
  /** Item that was just finished (for win banner). */
  lastCompletedId: string | null;
};

export const defaultPizzaProgress = (): PizzaProgress => ({
  pixels: 0,
  completed: 0,
  lastGain: 0,
  justCompleted: false,
  rewardId: pickRandomRewardId(),
  lastCompletedId: null,
});

export function pixelsForWin(mode: SudokuMode, difficulty: Difficulty): number {
  const base = 1 / WINS_PER_PIXEL_9[difficulty];
  const mult = mode === 'large12' ? 2 : 1;
  return base * mult;
}

/**
 * Apply a win toward 開運. When a cycle completes, stay at 100% on the
 * current image (`justCompleted`) — do NOT switch art yet.
 * New image + full mash cover happens in `advanceFortuneAfterComplete`
 * (new game / leave win banner).
 */
export function applyWinToPizza(
  prev: PizzaProgress,
  mode: SudokuMode,
  difficulty: Difficulty,
): PizzaProgress {
  const gain = pixelsForWin(mode, difficulty);
  let pixels = prev.pixels + gain;
  let completed = prev.completed;
  const rewardId = prev.rewardId;
  let lastCompletedId: string | null = null;
  let justCompleted = false;

  if (pixels >= PIZZA_SLOTS) {
    const cycles = Math.floor(pixels / PIZZA_SLOTS);
    completed += cycles;
    justCompleted = true;
    lastCompletedId = rewardId;
    // Keep pixels ≥ PIZZA_SLOTS so UI shows 100%; remainder applied on advance.
  }

  return {
    pixels,
    completed,
    lastGain: gain,
    justCompleted,
    rewardId,
    lastCompletedId,
  };
}

/**
 * After 100% celebrate: peel resets, next mystery image, fully covered.
 * Safe to call when not completed (just clears banner flags).
 */
export function advanceFortuneAfterComplete(prev: PizzaProgress): PizzaProgress {
  if (prev.pixels < PIZZA_SLOTS && !prev.justCompleted) {
    return {
      ...prev,
      justCompleted: false,
      lastCompletedId: null,
      lastGain: 0,
    };
  }

  let pixels = prev.pixels;
  let rewardId = prev.rewardId;
  while (pixels >= PIZZA_SLOTS) {
    pixels -= PIZZA_SLOTS;
    rewardId = pickRandomRewardId(rewardId);
  }

  return {
    ...prev,
    pixels,
    rewardId,
    justCompleted: false,
    lastCompletedId: null,
    lastGain: 0,
  };
}

export function filledSlots(pixels: number): number {
  return Math.min(PIZZA_SLOTS, Math.floor(pixels + 1e-9));
}

/** Visible mosaic inside the circle (6×6). One Easy win ≈ +1 lit cell. */
export const VISUAL_GRID = 6;
export const VISUAL_CELLS = VISUAL_GRID * VISUAL_GRID;

export function litVisualCells(pixels: number): number {
  return Math.min(
    VISUAL_CELLS,
    Math.round((pixels / PIZZA_SLOTS) * VISUAL_CELLS),
  );
}
