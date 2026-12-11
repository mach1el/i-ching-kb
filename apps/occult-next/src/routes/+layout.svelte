<script lang="ts">
  import '../styles.css';
  import ThemeSelector from '../lib/components/ThemeSelector.svelte';
  import { Sparkles } from '@lucide/svelte';
  let { children } = $props();
</script>
<svelte:head><meta name="theme-color" content="#161321" /><meta name="description" content="ApexVoid Occult — không gian khám phá huyền học phương Đông." /></svelte:head>
<a class="skip" href="#main">Đi đến nội dung</a>
<header class="site-header"><div class="nav-shell"><a class="brand" href="/"><span class="brand-mark"><Sparkles size={17} /></span><span>APEXVOID <small>OCCULT</small></span></a><nav aria-label="Điều hướng chính"><a href="/tu-vi">Tử Vi</a><a href="/#disciplines">Khám phá</a></nav><div class="nav-right"><span class="prototype-label">BẢN THỬ NGHIỆM</span><ThemeSelector /></div></div></header>
{@render children()}
<footer class="site-footer"><span>✳ &nbsp; APEXVOID OCCULT</span><span>Huyền học phương Đông · Một góc nhìn để khám phá</span></footer>
