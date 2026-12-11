<script lang="ts">
 import type { PalaceView } from '../adapters/chart';
 let { views, selected, onselect, school }: { views: PalaceView[]; selected: number; onselect: (index: number) => void; school: string } = $props();
</script>
<div class="chart-grid" role="group" aria-label="Lá số Tử Vi mười hai cung">
 {#each views as view (view.palace.index)}
 <button data-palace-index={view.palace.index} class="palace" class:selected={view.palace.index === selected} style={`grid-column:${view.column};grid-row:${view.row}`} onclick={() => onselect(view.palace.index)} aria-pressed={view.palace.index === selected}>
  <span class="palace-head"><span>{view.palace.stem ?? ''} {view.palace.branch} <span class="cjk" lang="zh-Hant">{view.branchHan}</span></span><span>{view.markers.join(' · ')}</span></span>
  <span class="palace-name">{view.palace.name}{view.palace.isMenh ? ' · MỆNH' : ''}{view.palace.isThan ? ' · THÂN' : ''}</span>
  <span class="major-stars">{#each view.stars.filter(s => s.fact.layer === 'major') as star}<span class="star-semantic" style={star.token ? `--star-color:var(${star.token})` : ''}>{star.fact.name} {star.brightness ? `(${star.brightness})` : ''}</span>{:else}<span class="muted">Vô chính diệu</span>{/each}</span>
  <span class="minor-stars">{#each view.stars.filter(s => s.fact.layer !== 'major') as star, i}{#if i} · {/if}<span class="star-semantic" style={star.token ? `--star-color:var(${star.token})` : ''}>{star.fact.name}</span>{/each}</span>
 </button>
 {/each}
 <div class="chart-center"><div class="center-symbol">✳</div><span class="eyebrow">APEXVOID OCCULT</span><strong>Lá số Tử Vi</strong><span>{school === 'nam-phai' ? 'Nam Phái' : 'Trung Châu'}</span><small>THIÊN · ĐỊA · NHÂN</small></div>
</div>
