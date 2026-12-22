<script lang="ts">
  import { onMount } from 'svelte';
  import BootSequence from '$lib/components/BootSequence.svelte';
  import CyberpunkPortfolio2026 from '$lib/components/CyberpunkPortfolio2026.svelte';
  let booting = true;
  onMount(() => {
    if (location.hash || matchMedia('(prefers-reduced-motion: reduce)').matches) booting = false;
  });
</script>

<svelte:head>
  <link href="https://fonts.googleapis.com/css2?family=Chakra+Petch:wght@500;600;700&family=Roboto+Mono:wght@400;500;700&display=swap" rel="stylesheet" />
</svelte:head>

{#if booting}
  <BootSequence finish={() => (booting = false)} />
{/if}
<CyberpunkPortfolio2026 initialMode="start" {booting} />
