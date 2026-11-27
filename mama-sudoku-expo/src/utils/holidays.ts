/**
 * Red-letter days like a Chinese tear-off calendar:
 * Sundays + Hong Kong public holidays (common years).
 * Extend HOLIDAYS_BY_YEAR when needed.
 */

const HOLIDAYS_BY_YEAR: Record<number, string[]> = {
  // YYYY-MM-DD
  2025: [
    '2025-01-01',
    '2025-01-29',
    '2025-01-30',
    '2025-01-31',
    '2025-04-04',
    '2025-04-18',
    '2025-04-19',
    '2025-04-21',
    '2025-05-01',
    '2025-05-05',
    '2025-05-31',
    '2025-07-01',
    '2025-10-01',
    '2025-10-07',
    '2025-10-29',
    '2025-12-25',
    '2025-12-26',
  ],
  2026: [
    '2026-01-01',
    '2026-02-17',
    '2026-02-18',
    '2026-02-19',
    '2026-04-03',
    '2026-04-04',
    '2026-04-06',
    '2026-05-01',
    '2026-05-24',
    '2026-06-19',
    '2026-07-01',
    '2026-09-26',
    '2026-10-01',
    '2026-10-19',
    '2026-12-25',
    '2026-12-26',
  ],
  2027: [
    '2027-01-01',
    '2027-02-06',
    '2027-02-07',
    '2027-02-08',
    '2027-03-26',
    '2027-03-27',
    '2027-04-05',
    '2027-05-01',
    '2027-05-13',
    '2027-06-09',
    '2027-07-01',
    '2027-09-15',
    '2027-10-01',
    '2027-10-08',
    '2027-12-25',
    '2027-12-27',
  ],
};

function toKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function isSunday(date: Date): boolean {
  return date.getDay() === 0;
}

export function isPublicHoliday(date: Date): boolean {
  const y = date.getFullYear();
  const list = HOLIDAYS_BY_YEAR[y];
  if (!list) {
    // Fallback fixed Gregorian days if year table missing
    const md = `${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    return ['01-01', '05-01', '07-01', '10-01', '12-25', '12-26'].includes(md);
  }
  return list.includes(toKey(date));
}

/** Use red calendar ink (Sunday or holiday). */
export function isRedCalendarDay(date = new Date()): boolean {
  return isSunday(date) || isPublicHoliday(date);
}
