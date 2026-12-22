<script lang="ts">
  import { onMount } from 'svelte';
  import { browser } from '$app/environment';
  import CursorTrail from '$lib/components/CursorTrail.svelte';
  import '../lib/styles/variables.css';
  import '../lib/styles/global.css';
  import '../lib/styles/cyberpunk.css';

  onMount(() => {
    if (!browser) return;
    document.body.style.opacity = '1';
  });
</script>

<div class="cyberpunk-container">
  <CursorTrail />
  <div class="content-container">
    <slot />
  </div>
</div>

<style>
  .cyberpunk-container {
    display: flex;
    flex-direction: column;
    min-height: 100vh;
    position: relative;
    overflow: hidden;
    background-color: #000000;
    color: #49c5b6;
  }

  .content-container {
    position: relative;
    z-index: 10;
    flex: 1;
    display: flex;
    flex-direction: column;
  }

  :global(body) {
    margin: 0;
    padding: 0;
    background-color: #000000;
    font-family: 'Roboto Mono', monospace;
  }

  :global(body:has([data-boot])) {
    opacity: 1;
  }
</style>
