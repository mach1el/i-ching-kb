<script lang="ts">
  import '../styles.css';
  import AppShell from '../lib/components/layout/AppShell.svelte';
  let { children } = $props();
</script>

<svelte:head><meta name="description" content="ApexVoid Occult — Tử Vi Đẩu Số, Bát Tự và thư viện Kinh Dịch." /></svelte:head>
<AppShell>{@render children()}</AppShell>
