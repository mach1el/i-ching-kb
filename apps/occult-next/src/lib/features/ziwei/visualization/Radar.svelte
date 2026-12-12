<script lang="ts">
  import { radarPoint, radarSegments } from './radar';
  let { scores, labels }: { scores: Array<number | null>; labels: string[] } = $props();
  let segments = $derived(radarSegments(scores));
  function points(values: Array<{x: number; y: number}>) { return values.map(p => `${p.x},${p.y}`).join(' '); }
</script>
<svg class="analysis-radar" viewBox="-65 -35 330 270" aria-hidden="true">
  {#each [25, 50, 75, 100] as ring}<polygon points={points(scores.map((_, i) => radarPoint(i, scores.length, ring)))} class="radar-grid"/>{/each}
  {#each scores as _, i}{@const p = radarPoint(i, scores.length, 100)}<line x1="100" y1="100" x2={p.x} y2={p.y} class="radar-grid"/>{/each}
  {#each segments as segment}<polyline points={points(segment)} class="radar-data"/>{/each}
  {#each labels as label, i}
    {@const p = radarPoint(i, labels.length, 100, 93)}
    <text x={p.x} y={p.y} text-anchor={p.x < 90 ? 'end' : p.x > 110 ? 'start' : 'middle'} dominant-baseline="middle" class="radar-label">{label}</text>
  {/each}
  {#each scores as score, i}{#if score != null && Number.isFinite(score)}{@const p = radarPoint(i, scores.length, score)}<circle cx={p.x} cy={p.y} r="2" class="radar-point"/>{/if}{/each}
</svg>
