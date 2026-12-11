<script lang="ts">
  import type { Snippet } from 'svelte';

  let { eyebrow, title, accent = '', description, actions }: { eyebrow: string; title: string; accent?: string; description: string; actions?: Snippet } = $props();
</script>

<div class="page-header">
  <div>
    <div class="eyebrow">{eyebrow}</div>
    <h1>{title}{#if accent}{' '}<em>{accent}</em>{/if}</h1>
    <p>{description}</p>
  </div>
  {#if actions}<div class="page-actions">{@render actions()}</div>{/if}
</div>
