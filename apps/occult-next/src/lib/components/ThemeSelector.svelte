<script lang="ts">
  import { onMount } from 'svelte';
  import { effectiveTheme, readAppearance, saveAppearance, type Appearance } from '../theme/theme';
  let appearance: Appearance = $state('system');
  let media: MediaQueryList;
  function apply() { const theme = effectiveTheme(appearance, media.matches); document.documentElement.dataset.theme = theme; document.documentElement.style.colorScheme = theme; }
  function change(event: Event) { appearance = (event.currentTarget as HTMLSelectElement).value as Appearance; try { saveAppearance(localStorage, appearance); } catch { /* unavailable storage */ } apply(); }
  onMount(() => { media = matchMedia('(prefers-color-scheme: light)'); try { appearance = readAppearance(localStorage); } catch { appearance = 'system'; } apply(); media.addEventListener('change', apply); return () => media.removeEventListener('change', apply); });
</script>
<label class="theme-select"><span class="sr-only">Giao diện</span><span aria-hidden="true">◐</span><select aria-label="Giao diện" value={appearance} onchange={change}><option value="system">Hệ thống</option><option value="dark">Tối</option><option value="light">Sáng</option></select></label>
