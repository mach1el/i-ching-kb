import { describe, expect, it } from 'vitest';
import { calculateForAnnualYear, getEngine, serializeChart } from '@/lib/ziwei/chart';
import type { BirthInput, School } from '@/types/chart';
import { makeChart } from '../src/lib/adapters/chart';

const input: BirthInput = { solarDate: '2000-02-29', birthHour: 'Tý', gender: 'female', timezone: '7', annualYear: '2026', flowBase: 'luu-nien' };

describe.each(['nam-phai', 'trung-chau'] as School[])('%s calculation boundary', (school) => {
  it('keeps the frontend chart equivalent to the existing engine', () => {
    expect(serializeChart(makeChart(input, school), school, input.gender)).toEqual(serializeChart(getEngine(school)!.calculate(input), school, input.gender));
  });
  it('recalculates the requested annual year through the authoritative engine', () => {
    const next = calculateForAnnualYear(school, input, 2027);
    expect(next.annualYear).toBe(2027);
    expect(serializeChart(next, school, input.gender)).toEqual(serializeChart(getEngine(school)!.calculate({ ...input, annualYear: '2027' }), school, input.gender));
  });
  it('rejects invalid calendar input instead of changing the current chart', () => {
    expect(() => makeChart({ ...input, solarDate: '2025-02-29' }, school)).toThrow();
  });
});
