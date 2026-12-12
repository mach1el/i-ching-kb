import type { BaziProfile } from './calculation';
export interface BaziMemory { draft: BaziProfile; generated: BaziProfile | null; pillar: 'year' | 'month' | 'day' | 'hour'; luck: number | null; year: number | null }
let memory: BaziMemory | null = null;
export function recallBazi(): BaziMemory | null { return memory; }
export function rememberBazi(value: BaziMemory): void { memory = value; }
export function hasDraftChanges(draft: BaziProfile, generated: BaziProfile | null): boolean {
  return !!generated && (Object.keys(draft) as Array<keyof BaziProfile>).some(key => draft[key] !== generated[key]);
}
