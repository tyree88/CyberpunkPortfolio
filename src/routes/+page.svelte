<script lang="ts">
  import { onMount } from 'svelte';
  let initialVisit = true;
  onMount(() => {
    initialVisit = false;
  });
  import { page } from '$app/stores';
  import { sectionFor } from '$lib/stores/navigationStore';
  import ContentPanel from '$lib/components/ContentPanel.svelte';
  import HeroSection from '$lib/components/HeroSection.svelte';
  $: section = sectionFor($page.url);
</script>

{#if section === 'Home'}
  <HeroSection autoBoot={initialVisit} />
{:else}
  <ContentPanel {section} />
{/if}
