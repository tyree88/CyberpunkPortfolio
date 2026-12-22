<script lang="ts">
  import { page } from '$app/stores';
  import { sectionFor } from '$lib/stores/navigationStore';
  import QuickhackList from '$lib/components/QuickhackList.svelte';
  import HeroSection from '$lib/components/HeroSection.svelte';
  import { afterNavigate } from '$app/navigation';
  const screens: Record<string, string> = {
    Projects: 'Mission log',
    Profile: 'Character file',
    Experience: 'Career log',
    Skills: 'Skill tree',
    Contact: 'Comms',
    Life: 'Cyberware',
  };
  let pause: HTMLDialogElement;
  let paused = false;
  function openMenu() {
    paused = true;
    pause.showModal();
  }
  afterNavigate(() => {
    pause?.close();
  });
  function keydown(e: KeyboardEvent) {
    if (e.key === 'Escape' && !e.repeat && section !== 'Home' && !pause?.open) {
      e.preventDefault();
      openMenu();
    }
  }
  import '$lib/styles/deck.css';

  $: section = sectionFor($page.url);
  $: title = `${section === 'Home' ? '' : section + ' | '}Tyree Pearson — Full-Stack Developer & Solutions Engineer`;
  const description =
    'Explore Tyree Pearson’s web and mobile projects, cloud solutions, data automation, experience and technical skills.';
  import { onMount } from "svelte";
  onMount(() => {
    // Preserve previously shared hash links to the 2026 deck.
    if (!isDeck && /^#(deck|skills|experience|projects|preset|cyberware)(\/|$)/.test(location.hash)) {
      location.replace("/cyberdeck" + location.hash);
    }
  });
  $: isDeck = $page.url.pathname === "/cyberdeck";
  $: displayTitle = isDeck ? "Tyree Pearson // Solutions Architect & Forward Deployed AI Engineer" : title;
  $: displayDescription = isDeck ? "Tyree Pearson’s 2026 cyberdeck: eight project dossiers, live system traces, 46 perks and a personal cyberware loadout." : description;
</script>

<svelte:head>
  <title>{displayTitle}</title>
  <meta name="description" content={displayDescription} />
  <meta property="og:type" content="website" />
  <meta property="og:title" content={displayTitle} />
  <meta property="og:description" content={displayDescription} />
  <meta property="og:image" content="{$page.url.origin}/social.jpg" />
  <meta
    property="og:image:alt"
    content="Tyree Pearson, full-stack developer — illustrated cyberdeck portrait"
  />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content={displayTitle} />
  <meta name="twitter:description" content={displayDescription} />
  <meta name="twitter:image" content="{$page.url.origin}/social.jpg" />
</svelte:head>

<svelte:window on:keydown={keydown} />
<div class="deck" class:inside={section !== 'Home'}>
  <a class="skip" href="#main">Skip to content</a>
  {#if section !== 'Home'}
    <aside>
      <a class="identity" href="/" aria-label="Tyree Pearson main menu"
        ><img src="/images/signature.webp" alt="Tyree Pearson" /></a
      >
      <strong>// AI Cyberpsycho</strong>
      <QuickhackList {section} sidebar />
      <div class="hint">↕ Wheel / ↑ ↓ &nbsp; Navigate<br />↵ Enter &nbsp; Select</div>
      <a class="exit" href="/">← Main menu</a>
    </aside>
    <header>
      <button on:click={openMenu}><kbd>Esc</kbd> Menu</button><span
        >AI Cyberpsycho // {screens[section]}</span
      >
    </header>
    <dialog bind:this={pause} aria-label="Pause menu" on:close={() => (paused = false)}>
      {#if paused}<HeroSection {section} resume={() => pause.close()} />{/if}
    </dialog>
  {/if}
  <main id="main" tabindex="-1"><slot /></main>
  {#if section !== 'Home'}<footer>
      <span><i></i> System online <b></b></span>
      <span>© {new Date().getFullYear()} Tyree Pearson</span>
    </footer>{/if}
</div>

<style>
  aside {
    display: none;
  }
  @media (min-width: 960px) {
    .inside {
      --rail: clamp(265px, 22vw, 340px);
      --gutter: 3vw;
      padding-left: var(--rail);
    }
    aside {
      display: flex;
      flex-direction: column;
      position: fixed;
      inset: 0 auto 0 0;
      width: var(--rail);
      padding: 4vh 1.6vw 2vh;
      overflow: auto;
      border-right: 1px solid #943339;
      background: linear-gradient(165deg, #230d15, #0d080e 65%, #15090f);
      z-index: 2;
    }
    .identity img {
      display: block;
      width: 90%;
      max-height: 15vh;
      object-fit: contain;
      mix-blend-mode: screen;
    }
    strong,
    .hint,
    .exit {
      font: 700 13px/1.8 monospace;
      letter-spacing: 1px;
      color: #ff7973;
      text-transform: uppercase;
    }
    strong {
      margin: 1vh 0 5vh;
      color: white;
    }
    .hint {
      margin: 3vh 0 auto;
      font-size: 11px;
    }
    .exit {
      color: var(--teal);
      padding: 14px 0;
      text-decoration: none;
      border-top: 1px solid #943339;
      margin-top: 20px;
    }
    .inside :global(.panel) {
      margin-block: 4vh;
    }
    .inside :global(.panel > a.back:first-child) {
      display: none;
    }
    .inside :global(.panel h1) {
      font-size: clamp(32px, 3vw, 54px);
    }
  }
  header {
    padding: 10px var(--gutter);
    display: flex;
    align-items: center;
    justify-content: space-between;
    color: #ff7773;
    font: bold 14px monospace;
    text-transform: uppercase;
    letter-spacing: 1px;
    gap: 15px;
    border-bottom: 1px solid #f5555550;
    background: #160a11;
  }
  button {
    display: flex;
    gap: 10px;
    align-items: center;
    min-height: 44px;
    background: none;
    border: none;
    color: var(--teal);
    text-transform: uppercase;
    font: inherit;
    padding: 0;
  }
  kbd {
    border: 1px solid;
    padding: 4px 8px;
  }
  button:hover {
    color: white;
  }
  dialog {
    background: #05070c;
    color: white;
    border: none;
    padding: 0;
    max-width: none;
    max-height: none;
    width: 100%;
    height: 100dvh;
  }
  :global(body:has(dialog[open])) {
    overflow: hidden;
  }
  @media (max-width: 580px) {
    header span {
      font-size: 11px;
      text-align: right;
    }
  }

  .deck {
    min-height: 100svh;
    display: flex;
    flex-direction: column;
  }
  main {
    flex: 1;
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    outline: none;
  }
  .skip {
    position: fixed;
    top: -10rem;
    left: 1rem;
    z-index: 5;
    background: black;
    padding: 1rem;
  }
  .skip:focus {
    top: 1rem;
  }
  footer,
  span {
    display: flex;
    align-items: center;
    gap: 12px;
  }
  footer {
    padding: 0 var(--gutter);
    height: 62px;
    justify-content: space-between;
    border-top: 1px solid var(--line);
    background: #040b0e;
    font: 12px monospace;
    text-transform: uppercase;
    letter-spacing: 1.5px;
    color: #9db3b6;
  }
  span:first-child {
    color: var(--teal);
  }
  i {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: currentColor;
    box-shadow: 0 0 10px;
  }
  b {
    width: 80px;
    height: 10px;
    background: repeating-linear-gradient(110deg, currentColor 0 4px, transparent 4px 7px);
    opacity: 0.65;
  }
  @media (max-width: 600px) {
    footer {
      font-size: 10px;
      letter-spacing: 0.4px;
    }
    b {
      display: none;
    }
  }
</style>
