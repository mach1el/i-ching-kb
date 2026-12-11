<script lang="ts">
  import type { PalaceView } from '../adapters/chart';
  let { view }: { view: PalaceView } = $props();
  let stars = $derived(view.palace.stars ?? []);
</script>
<div class="inspector-content"><div class="eyebrow">CUNG ĐANG CHỌN · {String(view.palace.index + 1).padStart(2, '0')}</div><h2>{view.palace.name}</h2><p class="palace-sub">{view.palace.stem ?? '—'} {view.palace.branch}{view.palace.isMenh ? ' · MỆNH' : ''}{view.palace.isThan ? ' · THÂN' : ''}</p><div class="inspector-divider"></div><div class="detail-label">CHÍNH TINH</div><div class="star-list">{#each stars.filter(s => s.layer === 'major') as star}<div><strong>{star.name}</strong><span>{star.brightness ?? ''}</span></div>{:else}<p class="muted">Không có chính tinh tọa thủ</p>{/each}</div><div class="detail-label">SAO &amp; DẤU HIỆU KHÁC</div><div class="star-chips">{#each stars.filter(s => s.layer !== 'major') as star}<span>{star.name}{star.brightness ? ` (${star.brightness})` : ''}</span>{:else}<span>—</span>{/each}{#each view.markers as marker}<span>{marker}</span>{/each}</div><p class="inspector-note">Thông tin hiển thị từ lá số đã tính. Hãy xem các mối liên hệ trong toàn bộ lá số.</p></div>
