<script lang="ts">
  import { page } from '$app/state';
  import { ArrowLeft } from '@lucide/svelte';
  const missing = $derived(page.status === 404);
</script>

<svelte:head><title>{missing ? 'Không tìm thấy trang' : 'Đã xảy ra lỗi'} — ApexVoid Occult</title><meta name="robots" content="noindex" /></svelte:head>
<main id="main" class="wrap error-page">
  <div class="eyebrow">LỖI {page.status}</div>
  <h1>{missing ? 'Không tìm thấy trang' : 'Đã xảy ra lỗi'}</h1>
  <p>{missing ? 'Đường dẫn này không tồn tại hoặc đã được chuyển đi.' : 'Vui lòng tải lại trang và thử lại.'}</p>
  <a class="outline-button" href="/"><ArrowLeft size={16} aria-hidden="true" /> Về trang chủ</a>
</main>
