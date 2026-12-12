<script lang="ts">
 import type { PalaceView } from '../adapters/chart';
 import type { ChartData, School } from '@/types/chart';
 import ChartMetadata from './ChartMetadata.svelte';
 let { views, school, chart }: { views: PalaceView[]; school: School; chart: ChartData } = $props();
</script>
<div class="export-chart chart-grid" aria-label="Ảnh lá số Tử Vi">
 {#each views as view (view.palace.index)}
  <div class="palace export-palace" style={`grid-column:${view.column};grid-row:${view.row}`}><span class="palace-head"><span>{view.palace.stem ?? ''} {view.palace.branch} <span class="cjk" lang="zh-Hant">{view.branchHan}</span></span><span>{view.markers.join(' · ')}</span></span><span class="palace-name">{view.palace.name}{view.palace.isMenh ? ' · MỆNH' : ''}{view.palace.isThan ? ' · THÂN' : ''}</span><span class="palace-temporal">{#if view.palace.majorFortune}Đại vận {view.palace.majorFortune.start}–{view.palace.majorFortune.end}{/if}{view.palace.isSmallLimitPalace ? ' · Tiểu hạn' : ''}{view.palace.isTaiTuePalace ? ' · Thái Tuế' : ''}{view.palace.isLuuNienDaiVan ? ' · Lưu niên đại vận' : ''}{view.palace.changSheng ? ` · ${view.palace.changSheng}` : ''}{view.palace.majorPalaceName ? ` · Đại vận: ${view.palace.majorPalaceName}` : ''}{view.palace.annualPalaceName ? ` · Lưu niên: ${view.palace.annualPalaceName}` : ''}{view.palace.flowMonths?.length ? ` · Tháng ${view.palace.flowMonths.map(m => m.month).join(', ')}` : ''}</span><span class="major-stars">{#each view.stars.filter(s => s.fact.layer === 'major') as star}<span class="star-semantic" style={star.token ? `--star-color:var(${star.token})` : ''}>{star.fact.name}{star.brightness ? ` (${star.brightness})` : ''}</span>{:else}<span>Vô chính diệu</span>{/each}</span><span class="minor-stars">{#each view.stars.filter(s => s.fact.layer !== 'major') as star,i}{#if i} · {/if}<span class="star-semantic" style={star.token ? `--star-color:var(${star.token})` : ''}>{star.fact.name}{star.brightness ? ` (${star.brightness})` : ''}</span>{/each}</span></div>
 {/each}
 <div class="chart-center"><ChartMetadata {chart} {school}/></div>
</div>
