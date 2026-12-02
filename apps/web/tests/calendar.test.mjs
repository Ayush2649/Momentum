import assert from 'node:assert/strict';
import { test } from 'node:test';
import { yearDates, localDate, hasEntry } from '../src/app/core/models.ts';
test('leap years, century exceptions and unique boundaries', () => {
  for (const [year, count] of [
    [2024, 366],
    [2027, 365],
    [2100, 365],
    [2000, 366],
  ]) {
    const days = yearDates(year);
    assert.equal(days.length, count);
    assert.equal(new Set(days).size, count);
    assert.equal(days[0], year + '-01-01');
    assert.equal(days.at(-1), year + '-12-31');
  }
});
test('local dates never rely on UTC conversion', () =>
  assert.equal(localDate(new Date(2027, 0, 1, 0, 30)), '2027-01-01'));
test('rest and blank entries do not fabricate activity', () => {
  const day = {
    date: '2027-01-01',
    rest: true,
    module: 'personal',
    reflection: ['   '],
    version: 1,
  };
  assert.equal(hasEntry(day), false);
  assert.equal(hasEntry({ ...day, reflection: ['A quiet day.'] }), true);
  assert.equal(hasEntry(undefined), false);
});
