import { generateBaziChart, type BaziFullChart } from '@/lib/bazi/bazi-engine';
import { calculateElementStrength, type ElementStrength } from '@/lib/bazi/element-strength';
import { determineYongShen, type YongShenResult } from '@/lib/bazi/yong-shen';
import { DEFAULT_CONVENTIONS } from '@/lib/bazi/conventions';
import { DEFAULT_MANUAL_LONGITUDE } from '@/lib/bazi/provinces';
import { daysInUtcMonth } from '@/lib/bazi/form-datetime';
import { BRANCHES } from '@/lib/calendar/sexagenary';

export interface BaziProfile { year: number; month: number; day: number; birthHour: string; gender: 'M' | 'F'; timezone: number }
export interface BaziSnapshot { profile: BaziProfile; chart: BaziFullChart; strength: ElementStrength; yongShen: YongShenResult }
export const defaultProfile = (): BaziProfile => ({ year: 1991, month: 9, day: 21, birthHour: 'Dậu', gender: 'F', timezone: 7 });

/** Match the existing branch representative-hour and civil-to-UTC conversion. */
export function profileInstant(profile: BaziProfile, maxYear = new Date().getUTCFullYear() + 1): Date {
  const { year, month, day, birthHour, gender, timezone } = profile;
  const branchIndex = BRANCHES.indexOf(birthHour);
  if (!Number.isInteger(year) || year < 1900 || year > maxYear || !Number.isInteger(month) || month < 1 || month > 12 || !Number.isInteger(day) || day < 1 || day > daysInUtcMonth(year, month) || branchIndex < 0 || (gender !== 'M' && gender !== 'F') || (timezone !== 7 && timezone !== 8)) throw new Error('Thông tin sinh không hợp lệ.');
  return new Date(Date.UTC(year, month - 1, day, (branchIndex * 2) % 24) - timezone * 60 * 60 * 1000);
}

export function calculateProfile(profile: BaziProfile): BaziSnapshot {
  const validated = { ...profile };
  const chart = generateBaziChart(profileInstant(validated), DEFAULT_MANUAL_LONGITUDE, validated.timezone * 60, validated.gender, DEFAULT_CONVENTIONS);
  const strength = calculateElementStrength(chart, DEFAULT_CONVENTIONS);
  const yongShen = determineYongShen(strength, chart.month.branch, DEFAULT_CONVENTIONS);
  return { profile: validated, chart, strength, yongShen };
}

export function currentLuckIndex(chart: BaziFullChart, now: Date): number | null {
  const index = chart.luck.pillars.findIndex((pillar, i, all) => now >= pillar.startDate && (!all[i + 1] || now < all[i + 1]!.startDate));
  return index < 0 ? null : index;
}
