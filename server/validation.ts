import { reflectionAreas } from '../shared/channels.ts';

export interface JournalInput {
  rest: boolean;
  module: string;
  reflection: string[];
  version: number;
  timezone: string;
}

export function validEmail(value: unknown): value is string {
  return typeof value === 'string' && value.length <= 256 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

export function validPassword(value: unknown, minimum = 12): value is string {
  return typeof value === 'string' && value.length >= minimum && value.length <= 256;
}

export function validDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const year = Number(value.slice(0, 4));
  const date = new Date(value + 'T12:00:00Z');
  return year >= 1900 && year <= 2200 && !Number.isNaN(date.valueOf()) && date.toISOString().slice(0, 10) === value;
}

export function validJournal(value: unknown): value is JournalInput {
  if (!value || typeof value !== 'object') return false;
  const day = value as JournalInput;
  if (typeof day.rest !== 'boolean' || !reflectionAreas.some(area => area.id === day.module) ||
    !Number.isInteger(day.version) || day.version < 0 || day.version >= 2147483647 ||
    !Array.isArray(day.reflection) || day.reflection.length !== 8 ||
    !day.reflection.every(text => typeof text === 'string' && text.length <= 10000) ||
    typeof day.timezone !== 'string' || day.timezone.length > 100) return false;
  try { new Intl.DateTimeFormat('en', { timeZone: day.timezone }); return true; }
  catch { return false; }
}
