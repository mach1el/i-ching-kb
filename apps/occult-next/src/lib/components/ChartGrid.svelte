<script lang="ts">
 import type { PalaceView } from '../adapters/chart';
 import type { ChartData, School } from '@/types/chart';
 import ChartMetadata from './ChartMetadata.svelte';
 let { views, selected, onselect, school, chart, related = [] }: { views: PalaceView[]; selected: number; onselect: (index: number) => void; school: School; chart: ChartData; related?: number[] } = $props();
</script>
<div class="chart-grid" role="group" aria-label="Lá số Tử Vi mười hai cung">
 {#each views as view (view.palace.index)}
 <button data-palace-index={view.palace.index} class="palace" class:selected={view.palace.index === selected} class:related={related.includes(view.palace.index)} style={`grid-column:${view.column};grid-row:${view.row}`} onclick={() => onselect(view.palace.index)} aria-pressed={view.palace.index === selected}>
  <span class="palace-head"><span>{view.palace.stem ?? ''} {view.palace.branch} <span class="cjk" lang="zh-Hant">{view.branchHan}</span></span><span>{view.markers.join(' · ')}</span></span>
  <span class="palace-name">{view.palace.name}{view.palace.isMenh ? ' · MỆNH' : ''}{view.palace.isThan ? ' · THÂN' : ''}</span>
  <span class="palace-temporal">{#if view.palace.majorFortune}Đại vận {view.palace.majorFortune.start}–{view.palace.majorFortune.end}{/if}{view.palace.isSmallLimitPalace ? ' · Tiểu hạn' : ''}{view.palace.isTaiTuePalace ? ' · Thái Tuế' : ''}{view.palace.isLuuNienDaiVan ? ' · Lưu niên đại vận' : ''}{view.palace.changSheng ? ` · ${view.palace.changSheng}` : ''}</span>
  <span class="major-stars">{#each view.stars.filter(s => s.fact.layer === 'major') as star}<span class="star-semantic" style={star.token ? `--star-color:var(${star.token})` : ''}>{star.fact.name} {star.brightness ? `(${star.brightness})` : ''}</span>{:else}<span class="muted">Vô chính diệu</span>{/each}</span>
  <span class="minor-stars">{#each view.stars.filter(s => s.fact.layer !== 'major') as star, i}{#if i} · {/if}<span class="star-semantic" style={star.token ? `--star-color:var(${star.token})` : ''}>{star.fact.name}</span>{/each}</span>
 </button>
 {/each}
 <div class="chart-center"><ChartMetadata {chart} {school}/></div>
</div>
