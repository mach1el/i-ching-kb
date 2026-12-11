<script lang="ts">
 import type { PalaceView } from '../adapters/chart';
 let { views, school }: { views: PalaceView[]; school: string } = $props();
</script>
<div class="export-chart chart-grid" aria-label="Ảnh lá số Tử Vi">
 {#each views as view (view.palace.index)}
  <div class="palace export-palace" style={`grid-column:${view.column};grid-row:${view.row}`}><span class="palace-head"><span>{view.palace.stem ?? ''} {view.palace.branch} <span class="cjk" lang="zh-Hant">{view.branchHan}</span></span><span>{view.markers.join(' · ')}</span></span><span class="palace-name">{view.palace.name}{view.palace.isMenh ? ' · MỆNH' : ''}{view.palace.isThan ? ' · THÂN' : ''}</span><span class="major-stars">{#each view.stars.filter(s => s.fact.layer === 'major') as star}<span class="star-semantic" style={star.token ? `--star-color:var(${star.token})` : ''}>{star.fact.name}{star.brightness ? ` (${star.brightness})` : ''}</span>{:else}<span>Vô chính diệu</span>{/each}</span><span class="minor-stars">{#each view.stars.filter(s => s.fact.layer !== 'major') as star,i}{#if i} · {/if}<span class="star-semantic" style={star.token ? `--star-color:var(${star.token})` : ''}>{star.fact.name}</span>{/each}</span></div>
 {/each}
 <div class="chart-center"><div class="center-symbol">✳</div><span class="eyebrow">APEXVOID OCCULT</span><strong>Lá số Tử Vi</strong><span>{school === 'nam-phai' ? 'Nam Phái' : 'Trung Châu'}</span><small>THIÊN · ĐỊA · NHÂN</small></div>
</div>
