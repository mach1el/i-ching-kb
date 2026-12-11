<script lang="ts">
 import { Dialog } from 'bits-ui';
 import { onMount, tick } from 'svelte';
 import { Download, SlidersHorizontal, PanelRight, X, ArrowRight, ArrowUpRight, ChevronDown } from '@lucide/svelte';
 import { fade } from 'svelte/transition';
 import type { BirthInput, ChartData, School } from '@/types/chart';
 import { chartView, makeChart } from '../../lib/adapters/chart';
 import ChartGrid from '../../lib/components/ChartGrid.svelte';
 import PalaceInspector from '../../lib/components/PalaceInspector.svelte';
 import Button from '../../lib/components/ui/Button.svelte';
 import ExportChart from '../../lib/components/ExportChart.svelte';
 import ChartLegend from '../../lib/components/ChartLegend.svelte';
 import PageHeader from '../../lib/components/layout/PageHeader.svelte';
 import { EXTERNAL_LINK, FULL_TU_VI } from '../../lib/navigation/registry';
 import { warmChartFonts } from '../../lib/fonts/warm-chart-fonts';
 import { renderChartPng } from '../../lib/export/chart-png';
 import { recallWorkspace, rememberWorkspace } from '../../lib/chart/workspace-memory';
 let input: BirthInput = $state({ solarDate: '1991-09-21', birthHour: 'Dậu', gender: 'female', timezone: '7', annualYear: String(new Date().getFullYear()), flowBase: 'luu-nien' });
 let school: School = $state('nam-phai');
 let resultSchool: School = $state('nam-phai');
 let chart: ChartData | null = $state(null);
 let selected = $state(0);
 let mode: 'overview' | 'reading' = $state('overview');
 let formOpen = $state(true);
 let inspectorOpen = $state(false);
 let previousFocus: HTMLElement | null = null;
 let availability: Array<{module: string; status: 'available'; version: string} | {module: string; status: 'unavailable'}> = $state([]);
 let availabilityLoading = $state(false);
 let availabilityRequest = 0;
 let error = $state('');
 let ready = $state(false);
 let detailsOpen = $state(true);
 onMount(() => {
   ready = true;
   warmChartFonts();
   const saved = recallWorkspace();
   if (saved) {
     input = { ...saved.input };
     school = saved.school;
     mode = saved.mode;
     if (saved.generated) { generate(); selected = saved.selected; }
   }
   return () => rememberWorkspace({ input: $state.snapshot(input), school: chart ? resultSchool : school, generated: chart !== null, selected, mode });
 });
 let exporting = $state(false);
 let exportTheme: 'light' | 'dark' = $state('dark');
 let exportElement: HTMLDivElement = $state()!;
 let views = $derived(chart ? chartView(chart, resultSchool) : []);
 let current = $derived(views.find(v => v.palace.index === selected) ?? views[0]);
 const hours = ['Tý','Sửu','Dần','Mão','Thìn','Tỵ','Ngọ','Mùi','Thân','Dậu','Tuất','Hợi'];
 function generate() { try { const next = makeChart(input, school); chart = next; resultSchool = school; selected = next.menhIndex; availability = []; availabilityLoading = true; const request = ++availabilityRequest; const selectedSchool = school; void import('../../lib/adapters/availability').then(({analysisAvailability}) => { if (request === availabilityRequest) availability = analysisAvailability(selectedSchool); }).catch(() => { if (request === availabilityRequest) error = 'Không thể kiểm tra trạng thái phân tích.'; }).finally(() => { if (request === availabilityRequest) availabilityLoading = false; }); error = ''; if (window.matchMedia('(max-width: 1023px)').matches) formOpen = false; } catch { availabilityRequest++; availabilityLoading = false; chart = null; error = 'Vui lòng kiểm tra ngày sinh, giờ sinh, múi giờ và năm xem hạn.'; } }
 function choose(index: number) { selected = index; if (window.matchMedia('(max-width: 1199px)').matches) { previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null; inspectorOpen = true; } }
 async function exportPng() {
   if (!chart) return;
   exporting = true; error = '';
   try {
     await tick();
     const blob = await renderChartPng(exportElement);
     const url = URL.createObjectURL(blob); const link = document.createElement('a');
     link.href = url; link.download = 'la-so-tu-vi.png'; link.click();
     setTimeout(() => URL.revokeObjectURL(url), 1000);
   } catch { error = 'Không thể xuất ảnh. Vui lòng thử lại trên trình duyệt khác.'; }
   finally { exporting = false; }
 }
</script>
<svelte:head><title>Lá số Tử Vi — ApexVoid Occult</title></svelte:head>
<main id="main" class="workspace wrap">
 <PageHeader eyebrow="CELESTIAL ATELIER / 01" title="Lá số" accent="Tử Vi" description="Một không gian để quan sát cấu trúc và những mối liên hệ trong lá số.">
  {#snippet actions()}
   <button class="outline-button" aria-expanded={formOpen} onclick={() => formOpen = !formOpen}><SlidersHorizontal size={16}/> Hồ sơ <ChevronDown size={14}/></button>
   <button class="outline-button details-toggle" aria-pressed={detailsOpen} onclick={() => detailsOpen = !detailsOpen}><PanelRight size={16}/> Chi tiết cung</button>
  {/snippet}
 </PageHeader>
 <a class="full-version" href={FULL_TU_VI.href} {...EXTERNAL_LINK}><span><strong>{FULL_TU_VI.label}</strong><small>{FULL_TU_VI.modules} — giao diện hiện tại, nhập lại thông tin sinh.</small></span><ArrowUpRight size={18} aria-hidden="true"/></a>
<div class="workspace-grid" class:form-closed={!formOpen} class:details-closed={!detailsOpen}>
 {#if formOpen}<aside class="profile panel" transition:fade={{duration:160}}><div class="panel-heading"><span class="eyebrow">01 / THÔNG TIN</span><h2>Hồ sơ lá số</h2><p>Thông tin được tính trên thiết bị của bạn.</p></div><form onsubmit={(event) => {event.preventDefault(); generate();}}><label>Ngày sinh <input type="date" bind:value={input.solarDate} required /></label><div class="field-pair"><label>Giờ sinh <select bind:value={input.birthHour}>{#each hours as hour}<option value={hour}>{hour}</option>{/each}</select></label><label>Giới tính <select bind:value={input.gender}><option value="female">Nữ</option><option value="male">Nam</option></select></label></div><div class="field-pair"><label>Múi giờ UTC <input type="number" min="-12" max="14" step="1" bind:value={input.timezone} required /></label><label>Năm xem <input type="number" min="1900" max="2100" bind:value={input.annualYear} required /></label></div><label>Trường phái <select bind:value={school}><option value="nam-phai">Nam Phái</option><option value="trung-chau">Trung Châu</option></select></label><label>Chế độ xem hạn <select bind:value={input.flowBase}><option value="luu-nien">Lưu Niên</option><option value="tieu-han">Tiểu Hạn</option><option value="dai-van">Đại Vận</option></select></label><Button type="submit" disabled={!ready}>{chart ? 'Cập nhật lá số' : 'Lập lá số'} <ArrowRight size={16}/></Button></form><p class="privacy-note">✳ &nbsp; Dữ liệu sinh không được đưa vào đường dẫn.</p></aside>{/if}
 <section class="chart-panel panel" aria-label="Lá số"><div class="chart-header"><div><span class="eyebrow">02 / LÁ SỐ</span><h2>Bản đồ mười hai cung</h2></div><span class="chart-status">{chart ? '● ĐÃ LẬP LÁ SỐ' : '○ CHỜ THÔNG TIN'}</span></div>
 {#if error}<p class="error" role="alert">{error}</p>{/if}<div aria-live="polite" class="sr-only">{chart ? 'Lá số đã được tạo.' : ''}</div>
 {#if chart}<div class="chart-toolbar"><div class="mode-control" aria-label="Cách xem"><button class:active={mode === 'overview'} onclick={() => mode = 'overview'}>Tổng quan</button><button class:active={mode === 'reading'} onclick={() => mode = 'reading'}>Đọc từng cung</button></div><div class="export-control"><label><span class="sr-only">Giao diện ảnh xuất</span><select bind:value={exportTheme}><option value="dark">Ảnh tối</option><option value="light">Ảnh sáng</option></select></label><button onclick={exportPng} disabled={exporting}><Download size={15}/> {exporting ? 'Đang xuất…' : 'PNG'}</button></div></div>
 {#if mode === 'overview'}<!-- svelte-ignore a11y_no_noninteractive_tabindex: keyboard users must be able to scroll the labelled chart region -->
 <div class="chart-scroll" role="region" tabindex="0" aria-label="Cuộn ngang để xem lá số"><ChartGrid {views} {selected} onselect={choose} school={resultSchool}/></div><ChartLegend/><p class="chart-hint">Chọn một cung để xem chi tiết. Trên màn hình nhỏ, vuốt ngang để xem toàn bộ lá số.</p>{:else}<div class="reading-mode"><div class="reading-list">{#each views as view}<button class:active={view.palace.index === selected} onclick={() => selected = view.palace.index}>{view.palace.name}<span>{view.palace.branch}</span></button>{/each}</div>{#if current}<PalaceInspector view={current}/>{/if}</div>{/if}
 {:else}<div class="empty-chart"><div class="empty-symbol">✳</div><span class="eyebrow">MỘT KHỞI ĐẦU MỚI</span><h3>Lá số của bạn<br/><em>đang chờ được mở.</em></h3><p>Nhập thông tin sinh để bắt đầu khám phá.</p><button class="text-link" onclick={() => formOpen = true}>Mở hồ sơ <ArrowRight size={16}/></button></div>{/if}</section>
 {#if detailsOpen}<aside class="inspector panel"><span class="eyebrow">03 / CHI TIẾT</span>{#if current}<PalaceInspector view={current}/>{:else}<div class="inspector-empty"><span>✧</span><p>Chọn một cung trên lá số để xem thông tin chi tiết.</p></div>{/if}</aside>{/if}
</div>{#if chart}<div class="availability panel"><span class="eyebrow">PHÂN TÍCH / TRẠNG THÁI HIỆN CÓ</span><div>{#if availabilityLoading}<span>Đang kiểm tra trạng thái…</span>{/if}{#each availability as item}<span>{item.module} · {item.status === 'available' ? `Có sẵn (${item.version})` : 'Chưa có sẵn'}</span>{/each}</div><p>Trạng thái từ hệ thống hiện tại. Phần phân tích chi tiết chưa được chuyển sang giao diện mới: <a class="inline-link" href={FULL_TU_VI.href} {...EXTERNAL_LINK}>{FULL_TU_VI.label.toLowerCase()}</a>.</p></div>{/if}<div class="workspace-foot"><span>✳ &nbsp; GIAO DIỆN MỚI · ĐANG CHUYỂN ĐỔI</span><p>Thông tin lá số được tính bởi bộ máy hiện có. Các phần luận giải vẫn nằm ở bản đầy đủ.</p></div></main>
<Dialog.Root bind:open={inspectorOpen}><Dialog.Portal><Dialog.Overlay class="dialog-overlay"/><Dialog.Content class="dialog-content" onCloseAutoFocus={(event) => { event.preventDefault(); previousFocus?.focus(); }}><div class="dialog-bar"><Dialog.Title>Chi tiết cung</Dialog.Title><Dialog.Close class="icon-button" aria-label="Đóng"><X size={20}/></Dialog.Close></div><Dialog.Description class="sr-only">Thông tin cung được chọn trong lá số</Dialog.Description>{#if current}<PalaceInspector view={current}/>{/if}</Dialog.Content></Dialog.Portal></Dialog.Root>

{#if exporting}<div class="export-holder" data-theme={exportTheme} aria-hidden="true"><div class="export-frame" bind:this={exportElement}><ExportChart {views} school={resultSchool}/></div></div>{/if}
