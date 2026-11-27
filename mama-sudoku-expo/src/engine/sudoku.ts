import type { Difficulty, SudokuMode } from '../config/gameConfig';
import { DIFFICULTY_META, MODE_META } from '../config/gameConfig';

export type Cell = {
  value: number;
  isGiven: boolean;
  notes: Set<number>;
};

export type Board = {
  mode: SudokuMode;
  size: number;
  boxRows: number;
  boxCols: number;
  cells: Cell[][];
  solution: number[][];
};

export function emptyGrid(size: number): number[][] {
  return Array.from({ length: size }, () => Array(size).fill(0));
}

export function cloneGrid(grid: number[][]): number[][] {
  return grid.map((row) => [...row]);
}

export function createBoard(
  mode: SudokuMode,
  puzzle: number[][],
  solution: number[][],
  current?: number[][],
): Board {
  const meta = MODE_META[mode];
  const cells = Array.from({ length: meta.size }, (_, r) =>
    Array.from({ length: meta.size }, (_, c) => {
      const given = puzzle[r][c] !== 0;
      const value = current ? current[r][c] : puzzle[r][c];
      return { value, isGiven: given, notes: new Set<number>() };
    }),
  );
  return {
    mode,
    size: meta.size,
    boxRows: meta.boxRows,
    boxCols: meta.boxCols,
    cells,
    solution: cloneGrid(solution),
  };
}

function canPlace(
  grid: number[][],
  size: number,
  boxRows: number,
  boxCols: number,
  row: number,
  col: number,
  value: number,
): boolean {
  for (let c = 0; c < size; c++) if (grid[row][c] === value) return false;
  for (let r = 0; r < size; r++) if (grid[r][col] === value) return false;
  const startRow = Math.floor(row / boxRows) * boxRows;
  const startCol = Math.floor(col / boxCols) * boxCols;
  for (let r = startRow; r < startRow + boxRows; r++) {
    for (let c = startCol; c < startCol + boxCols; c++) {
      if (grid[r][c] === value) return false;
    }
  }
  return true;
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Candidates that fit this empty cell (for MRV / faster search). */
function candidatesAt(
  grid: number[][],
  size: number,
  boxRows: number,
  boxCols: number,
  row: number,
  col: number,
): number[] {
  const out: number[] = [];
  for (let value = 1; value <= size; value++) {
    if (canPlace(grid, size, boxRows, boxCols, row, col, value)) out.push(value);
  }
  return out;
}

/** Pick empty cell with fewest candidates (MRV) — critical for 12×12 speed. */
function findEmptyMrv(
  grid: number[][],
  size: number,
  boxRows: number,
  boxCols: number,
): { row: number; col: number; candidates: number[] } | null {
  let best: { row: number; col: number; candidates: number[] } | null = null;
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (grid[r][c] !== 0) continue;
      const candidates = candidatesAt(grid, size, boxRows, boxCols, r, c);
      if (candidates.length === 0) {
        return { row: r, col: c, candidates };
      }
      if (!best || candidates.length < best.candidates.length) {
        best = { row: r, col: c, candidates };
        if (candidates.length === 1) return best;
      }
    }
  }
  return best;
}

function findEmptySimple(grid: number[][], size: number): [number, number] | null {
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (grid[r][c] === 0) return [r, c];
    }
  }
  return null;
}

/** Fill solve with node budget — avoids rare infinite 12×12 hangs. */
function solve(
  grid: number[][],
  size: number,
  boxRows: number,
  boxCols: number,
  shuffleCandidates = false,
  maxNodes = 250_000,
): boolean {
  let nodes = 0;
  const search = (): boolean => {
    if (++nodes > maxNodes) return false;
    const empty = findEmptyMrv(grid, size, boxRows, boxCols);
    if (!empty) return true;
    if (empty.candidates.length === 0) return false;
    const { row, col } = empty;
    let candidates = empty.candidates;
    if (shuffleCandidates) candidates = shuffle(candidates);
    for (const value of candidates) {
      grid[row][col] = value;
      if (search()) return true;
      grid[row][col] = 0;
    }
    return false;
  };
  return search();
}

/**
 * Count solutions up to `limit`.
 * Uses simple scan (cheaper per node than MRV) + hard node cap so 12×12
 * digs cannot freeze the JS thread.
 */
function countSolutions(
  grid: number[][],
  size: number,
  boxRows: number,
  boxCols: number,
  limit = 2,
  maxNodes = 12_000,
): number {
  const work = cloneGrid(grid);
  let count = 0;
  let nodes = 0;

  const search = (): boolean => {
    if (count >= limit) return true;
    if (++nodes > maxNodes) {
      count = Math.max(count, 2);
      return true;
    }
    const empty = findEmptySimple(work, size);
    if (!empty) {
      count++;
      return count >= limit;
    }
    const [row, col] = empty;
    for (let value = 1; value <= size; value++) {
      if (!canPlace(work, size, boxRows, boxCols, row, col, value)) continue;
      work[row][col] = value;
      if (search()) return true;
      work[row][col] = 0;
    }
    return false;
  };

  search();
  return count;
}

function yieldFrame(): Promise<void> {
  return new Promise((r) => setTimeout(r, 0));
}

function countClues(puzzle: number[][]): number {
  let n = 0;
  for (const row of puzzle) for (const v of row) if (v !== 0) n++;
  return n;
}

/** 12×12 hard uses a slightly denser clue band so uniqueness digs stay responsive. */
function clueBand(mode: SudokuMode, difficulty: Difficulty) {
  if (mode === 'large12' && difficulty === 'hard') {
    return { clueRatioMin: 0.38, clueRatioMax: 0.44 };
  }
  return DIFFICULTY_META[difficulty];
}

async function fillSolution(
  size: number,
  boxRows: number,
  boxCols: number,
): Promise<number[][]> {
  for (let attempt = 0; attempt < 8; attempt++) {
    const solution = emptyGrid(size);
    if (solve(solution, size, boxRows, boxCols, true, size > 9 ? 180_000 : 400_000)) {
      return solution;
    }
    await yieldFrame();
  }
  // Last resort: deterministic (no shuffle) fill.
  const solution = emptyGrid(size);
  if (!solve(solution, size, boxRows, boxCols, false, 500_000)) {
    throw new Error('Failed to generate filled board');
  }
  return solution;
}

/**
 * Async generator: yields to the UI between dig steps so Expo Go
 * does not freeze on 12×12 hard (uniqueness search is expensive).
 */
export async function generatePuzzle(
  mode: SudokuMode,
  difficulty: Difficulty,
): Promise<{ puzzle: number[][]; solution: number[][] }> {
  const { size, boxRows, boxCols } = MODE_META[mode];
  const { clueRatioMin, clueRatioMax } = clueBand(mode, difficulty);
  const large = size > 9;

  const solution = await fillSolution(size, boxRows, boxCols);
  await yieldFrame();

  const puzzle = cloneGrid(solution);
  const total = size * size;
  const minClues = Math.round(total * clueRatioMin);
  const maxClues = Math.round(total * clueRatioMax);
  const targetClues =
    maxClues <= minClues
      ? minClues
      : minClues + Math.floor(Math.random() * (maxClues - minClues + 1));

  let positions: [number, number][] = [];
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) positions.push([r, c]);
  }
  positions = shuffle(positions);

  if (large) {
    // Fast path for 12×12: dig without uniqueness, then restore until unique.
    // Avoids long countSolutions storms that freeze Expo Go.
    for (const [r, c] of positions) {
      if (countClues(puzzle) <= targetClues) break;
      puzzle[r][c] = 0;
    }
    await yieldFrame();
    const nodeBudget = 10_000;
    const softTimeBudgetMs = 1200;
    const started = Date.now();
    let repair = 0;
    const empties = shuffle(
      positions.filter(([r, c]) => puzzle[r][c] === 0),
    );
    // Soft budget first (keeps UI responsive), then finish without time cap
    // so we never ship a multi-solution 12×12 board.
    while (
      countSolutions(puzzle, size, boxRows, boxCols, 2, nodeBudget) !== 1 &&
      repair < empties.length
    ) {
      const [r, c] = empties[repair++];
      puzzle[r][c] = solution[r][c];
      if (Date.now() - started < softTimeBudgetMs || repair % 2 === 0) {
        await yieldFrame();
      }
    }
  } else {
    // 9×9: easy/medium are cheap — dig mostly sync so they feel instant.
    // Hard uniqueness searches can stall JS; yield often so loading UI breathes.
    const maxAttempts = positions.length;
    const nodeBudget = difficulty === 'hard' ? 20_000 : 50_000;
    const timeBudgetMs = difficulty === 'hard' ? 3500 : 5000;
    /** How often to yield: never on easy, sparse on medium, every step on hard. */
    const yieldEvery =
      difficulty === 'hard' ? 1 : difficulty === 'medium' ? 12 : 0;
    const started = Date.now();
    let attempts = 0;

    for (const [r, c] of positions) {
      if (countClues(puzzle) <= targetClues) break;
      if (attempts >= maxAttempts) break;
      if (Date.now() - started > timeBudgetMs) break;
      attempts++;
      const backup = puzzle[r][c];
      puzzle[r][c] = 0;
      if (countSolutions(puzzle, size, boxRows, boxCols, 2, nodeBudget) !== 1) {
        puzzle[r][c] = backup;
      }
      if (yieldEvery > 0 && attempts % yieldEvery === 0) await yieldFrame();
    }

    if (countClues(puzzle) > Math.round(total * clueRatioMax)) {
      positions = shuffle(positions);
      let extra = 0;
      for (const [r, c] of positions) {
        if (countClues(puzzle) <= minClues) break;
        if (extra >= 40) break;
        if (Date.now() - started > timeBudgetMs) break;
        if (puzzle[r][c] === 0) continue;
        extra++;
        const backup = puzzle[r][c];
        puzzle[r][c] = 0;
        if (countSolutions(puzzle, size, boxRows, boxCols, 2, nodeBudget) !== 1) {
          puzzle[r][c] = backup;
        }
        if (yieldEvery > 0 && extra % yieldEvery === 0) await yieldFrame();
      }
    }
  }

  return { puzzle, solution };
}

export function findConflicts(board: Board): Set<string> {
  const conflicts = new Set<string>();
  const key = (r: number, c: number) => `${r},${c}`;

  const markDuplicates = (positions: [number, number][]) => {
    const byValue = new Map<number, [number, number][]>();
    for (const [r, c] of positions) {
      const v = board.cells[r][c].value;
      if (v === 0) continue;
      const list = byValue.get(v) ?? [];
      list.push([r, c]);
      byValue.set(v, list);
    }
    for (const list of byValue.values()) {
      if (list.length > 1) for (const [r, c] of list) conflicts.add(key(r, c));
    }
  };

  for (let r = 0; r < board.size; r++) {
    markDuplicates(Array.from({ length: board.size }, (_, c) => [r, c]));
  }
  for (let c = 0; c < board.size; c++) {
    markDuplicates(Array.from({ length: board.size }, (_, r) => [r, c]));
  }
  for (let br = 0; br < board.size; br += board.boxRows) {
    for (let bc = 0; bc < board.size; bc += board.boxCols) {
      const positions: [number, number][] = [];
      for (let r = br; r < br + board.boxRows; r++) {
        for (let c = bc; c < bc + board.boxCols; c++) positions.push([r, c]);
      }
      markDuplicates(positions);
    }
  }
  return conflicts;
}

export function findWrongValues(board: Board): Set<string> {
  const wrong = new Set<string>();
  for (let r = 0; r < board.size; r++) {
    for (let c = 0; c < board.size; c++) {
      const v = board.cells[r][c].value;
      if (v !== 0 && v !== board.solution[r][c]) wrong.add(`${r},${c}`);
    }
  }
  return wrong;
}

export function isComplete(board: Board): boolean {
  for (let r = 0; r < board.size; r++) {
    for (let c = 0; c < board.size; c++) {
      if (board.cells[r][c].value === 0) return false;
    }
  }
  return findConflicts(board).size === 0;
}

export function matchesSolution(board: Board): boolean {
  for (let r = 0; r < board.size; r++) {
    for (let c = 0; c < board.size; c++) {
      if (board.cells[r][c].value !== board.solution[r][c]) return false;
    }
  }
  return true;
}

export function toPuzzleGrid(board: Board): number[][] {
  return board.cells.map((row) => row.map((cell) => (cell.isGiven ? cell.value : 0)));
}

export function toValueGrid(board: Board): number[][] {
  return board.cells.map((row) => row.map((cell) => cell.value));
}

export function makePuzzleId(
  mode: SudokuMode,
  difficulty: Difficulty,
  puzzle: number[][],
): string {
  const flat = puzzle.flat().join(',');
  let hash = 0;
  for (let i = 0; i < flat.length; i++) {
    hash = (hash << 5) - hash + flat.charCodeAt(i);
    hash |= 0;
  }
  return `${mode}_${difficulty}_${hash}`;
}
