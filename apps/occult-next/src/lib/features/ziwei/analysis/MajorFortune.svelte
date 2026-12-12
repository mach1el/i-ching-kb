<script lang="ts">
  import { onMount, tick } from 'svelte';
  import type { ChartData, School } from '@/types/chart';
  import type { MajorFortuneTimelineResult } from '@/lib/ziwei/analysis/modules/major-fortune/timeline';
  import { MAJOR_FORTUNE_VERSION } from '@/lib/ziwei/analysis/modules/major-fortune/version';

  let { chart, school }: { chart: ChartData; school: School } = $props();
  let timeline: MajorFortuneTimelineResult | null = $state(null);
  let selected: number | null = $state(null);
  let error = $state('');
  let timelineElement: HTMLDivElement | undefined = $state();
  $effect(() => {
    selected;
    const container = timelineElement;
    if (container) void tick().then(() => {
      const active = container.querySelector<HTMLElement>('[aria-pressed="true"]');
      if (!active) return;
      const bounds = container.getBoundingClientRect();
      const item = active.getBoundingClientRect();
      if (item.left < bounds.left || item.right > bounds.right) container.scrollLeft += item.left - bounds.left;
    });
  });
  let point = $derived((timeline as MajorFortuneTimelineResult | null)?.points.find(p => p.cycleIndex === selected) ?? null);
  let position = $derived((timeline as MajorFortuneTimelineResult | null)?.points.findIndex(p => p.cycleIndex === selected) ?? -1);
  onMount(() => {
    let active = true;
    void import('@/lib/ziwei/analysis/modules/major-fortune/timeline').then(({ analyzeMajorFortuneTimeline }) => {
      const result = analyzeMajorFortuneTimeline(chart, { school });
      if (active) { timeline = result; selected = result.currentCycleIndex ?? result.points[0]?.cycleIndex ?? null; }
    }).catch(() => { if (active) error = 'Không thể tải phân tích Đại Vận.'; });
    return () => { active = false; };
  });
  function move(delta: number) {
    const next = timeline?.points[position + delta];
    if (next) selected = next.cycleIndex;
  }
</script>
<section aria-label="Đại Vận" class="advanced-analysis">
  <h3>Đại Vận · {MAJOR_FORTUNE_VERSION.integrationVersion}</h3>
  <p>{school === 'nam-phai' ? 'Nam Phái' : 'Trung Châu'} · Phân tích các chu kỳ theo lá số đã lập.</p>
  {#if error}<p role="alert">{error}</p>{:else if !timeline}<p role="status">Đang tải Đại Vận…</p>{:else if !timeline.points.length}<p>Không có chu kỳ Đại Vận hợp lệ để đánh giá.</p>{:else}
    <div class="analysis-navigation"><button type="button" onclick={() => move(-1)} disabled={position <= 0}>Vận trước</button><button type="button" onclick={() => move(1)} disabled={position >= timeline.points.length - 1}>Vận sau</button><button type="button" onclick={() => selected = timeline?.currentCycleIndex ?? null} disabled={timeline.currentCycleIndex == null}>Về chính vận</button></div>
    <div class="timeline" bind:this={timelineElement} aria-label="Các chu kỳ Đại Vận">
      {#each timeline.points as period (period.cycleIndex)}
        <button type="button" aria-pressed={period.cycleIndex === selected} class:active={period.cycleIndex === selected} onclick={() => selected = period.cycleIndex}>
          <span>{period.startAge}–{period.endAge} tuổi</span>{#if period.totalScore != null}<span class="score-track" aria-hidden="true"><span style={`width:${Math.max(0, Math.min(100, period.totalScore))}%`}></span></span>{/if}<strong>{period.activePalaceName} ({period.activePalaceBranch})</strong><span>{period.totalScore == null ? 'Không khả dụng' : period.totalScore.toFixed(1)}{period.isCurrentCycle ? ' · Chính vận' : ''}{period.status === 'partial' ? ' · Thiếu dữ liệu' : ''}</span>
        </button>
      {/each}
    </div>
    {#if point && point.analysis}
      {@const analysis = point.analysis}
      <h4>{point.activePalaceName} · {point.startAge}–{point.endAge} tuổi</h4>
      <p>{analysis.display?.bandLabelVi ?? '—'} · Điểm {analysis.result?.score == null ? '—' : analysis.result.score.toFixed(1)} · Độ phủ {analysis.display?.scoringCoveragePercent == null ? '—' : `${analysis.display.scoringCoveragePercent}%`}</p>
      {#if analysis.display?.namPhaiPartialTuHoaNote}<p role="status">{analysis.display.namPhaiPartialTuHoaNote}</p>{/if}
      <div class="analysis-list">{#each analysis.display?.pillarSummaries ?? [] as pillar}<span><strong>{pillar.labelVi}</strong> · {pillar.level == null ? '—' : pillar.level} · {pillar.levelLabelVi}</span>{/each}</div>
      <details><summary>Cách tính và bằng chứng</summary><p>Nền ba trụ: {point.threePillarBaseScore == null ? '—' : point.threePillarBaseScore.toFixed(1)} · Tứ Hóa: {point.pillars?.['tu-hoa-sat-tinh']?.level == null ? '—' : point.tuHoaDelta.toFixed(1)}</p><ul>{#each analysis.display?.pillarSummaries ?? [] as pillar}{#each [...pillar.reasonLabels, ...pillar.evidenceLabels] as evidence}<li>{pillar.labelVi}: {evidence}</li>{/each}{/each}</ul><p>{analysis.display?.disclaimer}</p></details>
    {/if}
  {/if}
</section>
