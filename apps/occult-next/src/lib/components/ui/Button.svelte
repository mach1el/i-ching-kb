<script lang="ts">
  import type { Snippet } from 'svelte';
  let { children, type = 'button', variant = 'primary', onclick, disabled = false }: { children: Snippet; type?: 'button' | 'submit'; variant?: 'primary' | 'outline'; onclick?: () => void; disabled?: boolean } = $props();
</script>
<button {type} class:secondary={variant === 'outline'} class="button" {onclick} {disabled}>{@render children()}</button>
