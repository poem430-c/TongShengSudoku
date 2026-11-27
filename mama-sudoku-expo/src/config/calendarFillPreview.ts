import { CALENDAR_FILL_PREVIEW } from './devTestFlags';
import { PIZZA_SLOTS, type PizzaProgress } from './pizzaProgress';
import type { BestScores, BestTimes, WinStats } from '../storage/types';
import { dateKey, daysInMonth } from '../utils/dateKey';

export { CALENDAR_FILL_PREVIEW };

function keysForMonth(year: number, monthIndex: number): string[] {
  const dim = daysInMonth(year, monthIndex);
  const out: string[] = [];
  for (let d = 1; d <= dim; d++) {
    out.push(dateKey(new Date(year, monthIndex, d)));
  }
  return out;
}

/** Previous month + current month (through today). Used only when CALENDAR_FILL_PREVIEW. */
export function buildCalendarFillPreview(now = new Date()) {
  const y = now.getFullYear();
  const m = now.getMonth();
  const prev = new Date(y, m - 1, 1);
  const prevKeys = keysForMonth(prev.getFullYear(), prev.getMonth());
  const thisMonthAll = keysForMonth(y, m);
  const today = now.getDate();
  const thisKeys = thisMonthAll.filter((_, i) => i + 1 <= today);
  const allKeys = [...prevKeys, ...thisKeys];

  const playedDates = [...allKeys];
  const winDates: Record<string, number> = {};
  const recordDates: string[] = [];

  allKeys.forEach((key, i) => {
    winDates[key] = i % 5 === 0 ? 3 : i % 3 === 0 ? 2 : 1;
    if (i % 4 === 1) recordDates.push(key);
  });

  const bestTimes: BestTimes = {
    classic9: { easy: 185, medium: 320, hard: 540 },
    large12: { easy: 420, medium: 680, hard: 980 },
  };
  const bestScores: BestScores = {
    classic9: { easy: 2820, medium: 3960, hard: 5180 },
    large12: { easy: 2900, medium: 4120, hard: 5400 },
  };

  const wins: WinStats = {
    classic9: { easy: 5234, medium: 2810, hard: 1902 },
    large12: { easy: 1520, medium: 890, hard: 491 },
  };

  const pizza: PizzaProgress = {
    pixels: PIZZA_SLOTS,
    completed: 3,
    lastGain: 1,
    justCompleted: true,
    rewardId: 'sunflower',
    lastCompletedId: 'sunflower',
  };

  return { playedDates, winDates, recordDates, bestTimes, bestScores, wins, pizza };
}
