<script lang="ts">
  import { page } from '$app/state';
  import { PRIMARY_NAV, isActive, linkAttributes } from '../../navigation/registry';
</script>

<nav class="desktop-nav" aria-label="Điều hướng chính">
  {#each PRIMARY_NAV as item (item.id)}
    <a href={item.href} {...linkAttributes(item.owner)} aria-current={isActive(item, page.url.pathname) ? 'page' : undefined}>{item.label}</a>
  {/each}
</nav>
