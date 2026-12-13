import { expect, test } from 'vitest';
import { parseWeight, progress, propose, recovery } from './training';

const now = new Date('2026-12-13T18:00').getTime();
const w = (cat: string, name: string, date: string) => ({ id: date, date, cat, exercises: [name], sets: 9, tonnage: 0 });

test('uginanie nóg nie męczy bicepsa', () => {
  expect(recovery([w('Leg Day', 'Lying Hamstrings Curl', '2026-12-13')], now).Biceps).toBeUndefined();
});
test('przy remisie wybiera najdawniej trenowany dzień', () => {
  expect(propose([w('Leg Day', 'Back Squat', '2026-11-25'), w('Push Day', 'Dip', '2026-11-20'), w('Pull Day', 'Cable Row', '2026-11-22')], {}, now).day).toBe(1);
});
test('progresja i redukcja', () => {
  const sets = [{ w: 60, r: 10, done: true }];
  expect(progress('bench_press', { sets, rpe: 8, fails: 0 }, sets).sets[0]).toMatchObject({ w: 62.5, r: 6 });
  expect(progress('bench_press', { sets, rpe: 9, fails: 2 }, sets).sets[0].w).toBe(54);
});
test('walidacja ciężaru', () => {
  expect(parseWeight('22,5')).toBe(22.5);
  expect([parseWeight(''), parseWeight('-1'), parseWeight('abc')]).toEqual([null, null, null]);
});
