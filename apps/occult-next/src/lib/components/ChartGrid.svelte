<script lang="ts">
 import type { PalaceView } from '../adapters/chart';
 let { views, selected, onselect, school }: { views: PalaceView[]; selected: number; onselect: (index: number) => void; school: string } = $props();
</script>
<div class="chart-grid" role="group" aria-label="Lá số Tử Vi mười hai cung">
 {#each views as view (view.palace.index)}
 <button class="palace" class:selected={view.palace.index === selected} style={`grid-column:${view.column};grid-row:${view.row}`} onclick={() => onselect(view.palace.index)} aria-pressed={view.palace.index === selected}>
  <span class="palace-head"><span>{view.palace.stem ?? ''} {view.palace.branch}</span><span>{view.markers.join(' · ')}</span></span>
  <span class="palace-name">{view.palace.name}{view.palace.isMenh ? ' · MỆNH' : ''}{view.palace.isThan ? ' · THÂN' : ''}</span>
  <span class="major-stars">{#each (view.palace.stars ?? []).filter(s => s.layer === 'major') as star}<span>{star.name} {star.brightness ? `(${star.brightness})` : ''}</span>{:else}<span class="muted">Vô chính diệu</span>{/each}</span>
  <span class="minor-stars">{(view.palace.stars ?? []).filter(s => s.layer !== 'major').map(s => s.name).join(' · ')}</span>
 </button>
 {/each}
 <div class="chart-center"><div class="center-symbol">✳</div><span class="eyebrow">APEXVOID OCCULT</span><strong>Lá số Tử Vi</strong><span>{school === 'nam-phai' ? 'Nam Phái' : 'Trung Châu'}</span><small>THIÊN · ĐỊA · NHÂN</small></div>
</div>
