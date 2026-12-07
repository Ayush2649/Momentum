import type { ReflectionArea } from '../../../../../shared/channels';

export interface DayRecord {
  date: string;
  rest: boolean;
  module: ReflectionArea;
  reflection: string[];
  version: number;
}
export function localDate(date = new Date()): string {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-');
}
export function yearDates(year: number): string[] {
  const result: string[] = [];
  for (let d = new Date(year, 0, 1, 12); d.getFullYear() === year; d.setDate(d.getDate() + 1))
    result.push(localDate(d));
  return result;
}
export function hasEntry(day?: DayRecord): boolean {
  return !!day?.reflection.some((text) => text.trim().length > 0);
}
export function matchesArea(day: DayRecord | undefined, area: string): boolean {
  return hasEntry(day) && (area === 'all' || day?.module === area);
}
export function countMatchingEntries(days: DayRecord[], area: string): number {
  return days.filter((day) => matchesArea(day, area)).length;
}
