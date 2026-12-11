import { describe, expect, it } from 'vitest';
import { chartView, makeChart } from '../src/lib/adapters/chart';
import { getEngine } from '@/lib/ziwei/chart';
import { effectiveTheme, readAppearance, saveAppearance } from '../src/lib/theme/theme';
import type { BirthInput, School } from '@/types/chart';
const input: BirthInput = { solarDate:'1991-09-21', birthHour:'Dậu', gender:'female', timezone:'7', annualYear:'2026', flowBase:'luu-nien' };
describe('shared domain adapter', () => {
 for (const school of ['nam-phai','trung-chau'] as School[]) it(`preserves ${school} engine output and physical palace placement`, () => {
   const chart = makeChart(input, school);
   expect(chart).toEqual(getEngine(school)!.calculate(input));
   const views = chartView(chart);
   expect(views).toHaveLength(12);
   expect(new Set(views.map(v => `${v.column},${v.row}`)).size).toBe(12);
   expect(views.find(v => v.palace.branch === 'Tỵ')).toMatchObject({column:1,row:1});
   expect(views.find(v => v.palace.branch === 'Tý')).toMatchObject({column:3,row:4});
   expect(views.map(v=>v.palace)).toEqual(chart.palaces);
 });
 it('rejects invalid dates without creating a chart', () => expect(() => makeChart({...input,solarDate:'2026-02-30'},'nam-phai')).toThrow());
});
describe('appearance', () => {
 it('resolves system and explicit preference', () => { expect(effectiveTheme('system',true)).toBe('light'); expect(effectiveTheme('system',false)).toBe('dark'); expect(effectiveTheme('dark',true)).toBe('dark'); });
 it('handles unavailable storage', () => { expect(readAppearance({getItem(){throw Error('disabled')}})).toBe('system'); expect(() => saveAppearance({setItem(){throw Error()},removeItem(){throw Error()}},'light')).not.toThrow(); });
});
