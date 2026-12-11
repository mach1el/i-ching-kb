<script lang="ts">
  import type { Snippet } from 'svelte';
  import { navigating } from '$app/state';
  import { onNavigate } from '$app/navigation';
  import AppHeader from './AppHeader.svelte';
  import AppFooter from './AppFooter.svelte';
  import MobileNavigation from './MobileNavigation.svelte';

  let { children }: { children: Snippet } = $props();

  // Native cross-fade between routes where the browser supports it; otherwise the
  // navigation is simply immediate. State changes inside a page are never animated.
  onNavigate((navigation) => {
    if (!document.startViewTransition) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (navigation.from?.url.pathname === navigation.to?.url.pathname) return;
    return new Promise<void>((resolve) => {
      const transition = document.startViewTransition(async () => {
        resolve();
        await navigation.complete;
      });
      // A skipped transition (hidden tab, rapid navigation) must not surface as an error.
      transition.ready.catch(() => {});
    });
  });
</script>

<a class="skip" href="#main">Đi đến nội dung</a>
{#if navigating.to}<div class="route-progress" role="progressbar" aria-label="Đang chuyển trang"></div>{/if}
<AppHeader />
{@render children()}
<AppFooter />
<MobileNavigation />
