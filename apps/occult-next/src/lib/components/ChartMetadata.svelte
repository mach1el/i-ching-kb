<script lang="ts">
  import type { ChartData, School } from '@/types/chart';
  let { chart, school }: { chart: ChartData; school: School } = $props();
</script>

<div class="chart-metadata" aria-label="Thông tin lá số">
  <strong>Lá số Tử Vi</strong>
  <span>{school === 'nam-phai' ? 'Nam Phái' : 'Trung Châu'}</span>
  <span>Dương lịch {chart.solar.day}/{chart.solar.month}/{chart.solar.year} · giờ {chart.birthHourBranch}</span>
  <span>Âm lịch {chart.lunar.day}/{chart.lunar.month}/{chart.lunar.year}{chart.lunar.leap ? ' (nhuận)' : ''}</span>
  <span>Năm {chart.yearStem} {chart.yearBranch} · Tháng {chart.birthMonthStem} {chart.birthMonthBranch}</span>
  <span>Ngày {chart.birthDayStem} {chart.birthDayBranch} · Giờ {chart.birthHourStem} {chart.birthHourBranch}</span>
  <span>Mệnh {chart.menhElement} · {chart.cuc.name}</span>
  <span>{chart.cucMenhRelation.label} · {chart.yearPolarity} · {chart.direction}</span>
  <span>Năm xem {chart.annualYear} · {chart.nominalAge} tuổi</span>
</div>
