<script lang="ts">
  import BootSequence from '$lib/components/BootSequence.svelte';
  import CyberpunkPortfolio2026 from '$lib/components/CyberpunkPortfolio2026.svelte';

  let booting = true;
</script>

<svelte:head>
  <title>Tyree Pearson // Personal Cyberware Loadout</title>
</svelte:head>

{#if booting}
  <BootSequence finish={() => (booting = false)} />
{/if}

<CyberpunkPortfolio2026 initialMode="cyberware" {booting} />
