<script lang="ts">
  import { House, Orbit, Columns4, BookOpen } from '@lucide/svelte';
  import { page } from '$app/state';
  import { PRIMARY_NAV, isActive, linkAttributes, type NavId } from '../../navigation/registry';

  const icons = { home: House, 'tu-vi': Orbit, 'bat-tu': Columns4, 'kinh-dich': BookOpen } satisfies Record<NavId, unknown>;
</script>

<nav class="mobile-nav" aria-label="Điều hướng chính">
  {#each PRIMARY_NAV as item (item.id)}
    {@const Icon = icons[item.id]}
    <a href={item.href} {...linkAttributes(item.owner)} aria-current={isActive(item, page.url.pathname) ? 'page' : undefined}><Icon size={20} aria-hidden="true" /><span>{item.label}</span></a>
  {/each}
</nav>
