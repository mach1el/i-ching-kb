import { describe, expect, it, vi } from 'vitest';
import { AnalysisCache } from '../src/lib/features/ziwei/analysis/analysis-cache';

describe('analysis cache', () => {
  it('shares one calculation across consumers and reuses its result', async () => {
    const cache = new AnalysisCache<number>();
    const calculate = vi.fn(async () => 42);
    const [first, second] = await Promise.all([cache.getAnnual(calculate), cache.getAnnual(calculate)]);
    expect([first, second]).toEqual([42, 42]);
    expect(await cache.getAnnual(calculate)).toBe(42);
    expect(calculate).toHaveBeenCalledTimes(1);
  });
  it('rejects results from the previous chart and permits a new calculation', async () => {
    const cache = new AnalysisCache<number>();
    let complete!: (value: number) => void;
    const pending = cache.getAnnual(() => new Promise(resolve => { complete = resolve; }));
    await Promise.resolve();
    cache.reset();
    complete(17);
    await expect(pending).rejects.toThrow('stale chart analysis');
    await expect(cache.getAnnual(async () => 23)).resolves.toBe(23);
  });
  it('retries failed work', async () => {
    const cache = new AnalysisCache<number>();
    await expect(cache.getAnnual(async () => { throw new Error('offline'); })).rejects.toThrow('offline');
    await expect(cache.getAnnual(async () => 9)).resolves.toBe(9);
  });
});
