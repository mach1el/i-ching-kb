import { getAnalysisStatus, type ZiweiAnalysisModule } from '@/lib/ziwei/analysis/contracts/common';
import type { School } from '@/types/chart';
/** Query the existing production availability gates; never synthesize a status. */
export function analysisAvailability(school: School) {
  const modules: ZiweiAnalysisModule[] = ['palace-overview', 'annual-axes', 'major-fortune', 'monthly-flow'];
  return modules.map(module => getAnalysisStatus(module, { school }));
}
