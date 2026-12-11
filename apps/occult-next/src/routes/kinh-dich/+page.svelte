<script lang="ts">
  import { ArrowRight } from '@lucide/svelte';
  import PageHeader from '../../lib/components/layout/PageHeader.svelte';
  import { EXTERNAL_LINK, KINH_DICH_ARTICLES } from '../../lib/navigation/registry';
</script>

<svelte:head><title>Thư viện Kinh Dịch — ApexVoid Occult</title></svelte:head>
<main id="main" class="wrap library">
  <PageHeader eyebrow="KINH DỊCH · LỤC HÀO" title="Thư viện" accent="Kinh Dịch" description="Ba bài đọc theo thứ tự từ nền tảng đến nâng cao." />
  <ul class="library-list">
    {#each KINH_DICH_ARTICLES as article (article.href)}
      <li><a href={article.href} {...EXTERNAL_LINK}><span class="library-han cjk" aria-hidden="true">{article.han}</span><span class="eyebrow">{article.tier}</span><strong>{article.title}</strong><span class="library-description">{article.description}</span><span class="card-link">ĐỌC BÀI <ArrowRight size={15} aria-hidden="true" /></span></a></li>
    {/each}
  </ul>
  <p class="library-note">Các bài đọc đang dùng giao diện hiện tại (chỉ có nền tối) cho đến khi được chuyển đổi.</p>
</main>
