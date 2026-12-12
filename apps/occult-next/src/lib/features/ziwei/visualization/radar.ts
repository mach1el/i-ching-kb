/** Geometry only: null scores remain gaps, never plotted as zero. */
export function radarPoint(index: number, count: number, score: number, radius = 82) {
  const angle = 2 * Math.PI * index / count - Math.PI / 2;
  const distance = radius * Math.max(0, Math.min(100, score)) / 100;
  return { x: 100 + Math.cos(angle) * distance, y: 100 + Math.sin(angle) * distance };
}

export function radarSegments(scores: readonly (number | null)[]) {
  if (!scores.length) return [];
  const available = scores.map((score, index) => score == null || !Number.isFinite(score) ? null : radarPoint(index, scores.length, score));
  if (available.every(Boolean)) return [[...available, available[0]].filter((p): p is {x: number; y: number} => p !== null)];
  const gap = available.findIndex(p => p === null);
  const segments: Array<Array<{x: number; y: number}>> = [];
  let segment: Array<{x: number; y: number}> = [];
  for (let i = 1; i <= available.length; i++) {
    const point = available[(gap + i) % available.length];
    if (point) segment.push(point);
    else if (segment.length) { segments.push(segment); segment = []; }
  }
  if (segment.length) segments.push(segment);
  return segments;
}
