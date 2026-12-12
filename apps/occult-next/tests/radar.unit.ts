import { describe, expect, it } from 'vitest';
import { radarPoint, radarSegments } from '../src/lib/features/ziwei/visualization/radar';

describe('analysis radar geometry', () => {
  it('places the first axis at the top and preserves a real zero', () => {
    expect(radarPoint(0, 4, 100).x).toBeCloseTo(100);
    expect(radarPoint(0, 4, 100).y).toBeCloseTo(18);
    expect(radarPoint(0, 4, 0)).toEqual({ x: 100, y: 100 });
  });
  it('leaves missing scores as gaps and closes only complete data', () => {
    expect(radarSegments([100, null, 50, 0])).toHaveLength(1);
    expect(radarSegments([100, null, 50, 0])[0]).toHaveLength(3);
    expect(radarSegments([100, 50, 0])).toHaveLength(1);
    expect(radarSegments([100, 50, 0])[0]).toHaveLength(4);
    expect(radarSegments([null, null])).toEqual([]);
  });
});
