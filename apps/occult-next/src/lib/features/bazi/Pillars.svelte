<script lang="ts">
  import type { BaziFullChart } from '@/lib/bazi/bazi-engine';
  import { polarityElementLabel } from '@/lib/bazi/civil-display';
  import { han, elementToken, starSourceLabels } from './presentation';
  export type PillarKey = 'year' | 'month' | 'day' | 'hour';
  let { chart, selected = $bindable() }: { chart: BaziFullChart; selected: PillarKey } = $props();
  const pillars: Array<{key: PillarKey; label: string}> = [{key:'year',label:'Trụ Năm'}, {key:'month',label:'Trụ Tháng'}, {key:'day',label:'Trụ Ngày'}, {key:'hour',label:'Trụ Giờ'}];
  let detail = $derived(chart.details[selected]);
</script>
<section class="bazi-card" aria-label="Tứ Trụ">
  <h2>Tứ Trụ</h2><p>Chọn một trụ để xem chi tiết. Trụ Ngày là Nhật Chủ.</p>
  <div class="bazi-pillars">{#each pillars as item}{@const value = chart.details[item.key]}<button type="button" class:active={selected === item.key} aria-pressed={selected === item.key} onclick={() => selected = item.key}><span>{item.label}{item.key === 'day' ? ' · Nhật Chủ' : ''}</span><strong style={`--glyph-color:var(${elementToken(value.pillar.stem)})`}><span class="bazi-han" lang="zh-Hant">{han(value.pillar.stem)}</span> {value.pillar.stem}</strong><strong style={`--glyph-color:var(${elementToken(value.pillar.branch)})`}><span class="bazi-han" lang="zh-Hant">{han(value.pillar.branch)}</span> {value.pillar.branch}</strong><span>{value.tenGod} · {value.nayin}</span><span class="bazi-secondary">Trường Sinh: {value.lifeStage}{value.isVoid ? ' · Không Vong' : ''}</span><span class="bazi-secondary">Tàng Can: {value.hiddenStems.map(hidden => `${hidden.stem} (${hidden.type}, ${hidden.tenGod})`).join(', ')}</span><span class="bazi-secondary">Thần Sát: {value.stars.map(star => star.name).join(', ') || '—'}</span></button>{/each}</div>
  <div class="pillar-inspector" aria-label="Chi tiết trụ"><h3>{pillars.find(p => p.key === selected)?.label} · {detail.pillar.stem} {detail.pillar.branch}</h3><p>Can {polarityElementLabel(detail.pillar.stem)} · Chi {polarityElementLabel(detail.pillar.branch)} · {detail.tenGod}</p><p>Nạp Âm: {detail.nayin} · Trường Sinh: {detail.lifeStage} · {detail.isVoid ? 'Không Vong' : 'Không thuộc Không Vong'}</p><h4>Tàng Can</h4><ul>{#each detail.hiddenStems as hidden}<li>{hidden.stem} · {hidden.type} · {hidden.tenGod}</li>{/each}</ul><h4>Thần Sát</h4><ul>{#each detail.stars as star}<li>{star.name} · {starSourceLabels[star.sourceType]}</li>{:else}<li>Không có dữ liệu</li>{/each}</ul></div>
</section>
