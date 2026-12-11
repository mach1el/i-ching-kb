import { getEngine } from '@/lib/ziwei/chart';
import { parseZiweiCalculationInput } from '@/lib/ziwei/calculation-input';
import type { BirthInput, ChartData, ChartPalace, School } from '@/types/chart';

// Branch geometry follows the existing CompactChart; it is display geometry,
// not a calculation of palace identity or star placement.
export const BRANCH_GRID: Record<string, [number, number]> = {
  'Tỵ': [1,1], 'Ngọ': [2,1], 'Mùi': [3,1], 'Thân': [4,1],
  'Thìn': [1,2], 'Dậu': [4,2], 'Mão': [1,3], 'Tuất': [4,3],
  'Dần': [1,4], 'Sửu': [2,4], 'Tý': [3,4], 'Hợi': [4,4]
};
export interface PalaceView { palace: ChartPalace; column: number; row: number; markers: string[] }
export function chartView(data: ChartData): PalaceView[] {
  return data.palaces.map((palace) => {
    const position = BRANCH_GRID[palace.branch];
    if (!position) throw new Error(`Unknown palace branch: ${palace.branch}`);
    return { palace, column: position[0], row: position[1], markers: (data.voidMarkers ?? []).filter(m => m.branches.includes(palace.branch)).map(m => m.type) };
  });
}
export function makeChart(input: BirthInput, school: School): ChartData {
  parseZiweiCalculationInput(input);
  const engine = getEngine(school);
  if (!engine) throw new Error('Trường phái không được hỗ trợ.');
  return engine.calculate(input);
}
