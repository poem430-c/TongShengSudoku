/** Local calendar day key YYYY-MM-DD */
export function dateKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function daysInMonth(year: number, monthIndex: number): number {
  return new Date(year, monthIndex + 1, 0).getDate();
}

/** Sunday-first week index 0–6 for first day of month. */
export function firstWeekdaySunday(year: number, monthIndex: number): number {
  return new Date(year, monthIndex, 1).getDay();
}
