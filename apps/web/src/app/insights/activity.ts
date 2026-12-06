import type { DayRecord } from '../core/models';

export function activitySummary(days: DayRecord[], year: number, today: string) {
  const recorded = days.filter(day => Number(day.date.slice(0,4)) === year && day.date <= today);
  const entries = recorded.filter(day => day.reflection.some(text => text.trim().length > 0));
  const months = Array.from({length:12},(_,month) => {
    const prefix = `${year}-${String(month+1).padStart(2,'0')}`;
    return prefix > today.slice(0,7) ? null : entries.filter(day => day.date.startsWith(prefix)).length;
  });
  return {entries:entries.length,rest:recorded.filter(day=>day.rest).length,
    areas:new Set(entries.map(day=>day.module)).size,months,
    latest:entries.map(day=>day.date).sort().at(-1) ?? null};
}
