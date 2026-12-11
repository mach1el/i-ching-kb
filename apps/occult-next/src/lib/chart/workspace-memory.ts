import type { BirthInput, School } from '@/types/chart';

/**
 * Keeps the workspace across in-app navigation. It lives only in this module, so
 * birth data is never written to storage or the URL and is gone on reload.
 */
export interface WorkspaceMemory {
  input: BirthInput;
  school: School;
  generated: boolean;
  selected: number;
  mode: 'overview' | 'reading';
}

let saved: WorkspaceMemory | null = null;
export const rememberWorkspace = (value: WorkspaceMemory): void => { saved = value; };
export const recallWorkspace = (): WorkspaceMemory | null => saved;
