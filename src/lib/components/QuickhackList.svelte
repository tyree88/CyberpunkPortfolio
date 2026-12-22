<script lang="ts">
  import { sections } from '$lib/stores/navigationStore';
  export let section = 'Home';
  export let sidebar = false;
  const entries = ['Projects', ...sections.filter((s) => s !== 'Projects'), 'Life'];
  const icons = [
    'M2 6V4h7l3 3h10v13H2z M2 10h20',
    'M8 7a4 4 0 1 0 8 0 4 4 0 1 0-8 0 M4 21v-3q0-4 8-4t8 4v3z',
    'M3 7h18v13H3z M8 7V4h8v3 M3 12h18M10 12v2h4v-2',
    'M5 5h14v14H5z M9 9h6v6H9z M9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3M19 9h3m-3 6h3',
    'M2 5h20v14H2z M2 5l10 8L22 5',
    'M1 12h6l3-9 4 18 3-9h6',
  ];
  let selected = 0;
  $: selected = Math.max(0, entries.indexOf(section));
  let nav: HTMLElement;
  let lastWheel = -Infinity;
  function move(delta: number) {
    selected = (selected + delta + entries.length) % entries.length;
    nav.querySelectorAll('a')[selected].focus({ preventScroll: true });
  }
  function wheel(event: WheelEvent) {
    if (
      event.ctrlKey ||
      !event.deltaY ||
      Math.abs(event.deltaX) > Math.abs(event.deltaY) ||
      !nav.offsetWidth
    )
      return;
    const dialog = document.querySelector('dialog[open]');
    if (dialog && !dialog.contains(nav)) return;
    const container = sidebar ? nav.parentElement : dialog ?? document.documentElement;
    if (container && container.scrollHeight > container.clientHeight) {
      if (!nav.contains(event.target as Node)) return;
      if (event.deltaY > 0 ? selected === entries.length - 1 : selected === 0) return;
    }
    if (sidebar && !nav.parentElement?.contains(event.target as Node)) return;
    const rect = nav.getBoundingClientRect();
    if (rect.top < 0 || rect.bottom > innerHeight) return;
    event.preventDefault();
    if (event.timeStamp - lastWheel < 110) return;
    lastWheel = event.timeStamp;
    move(Math.sign(event.deltaY));
  }
  function navigate(event: KeyboardEvent) {
    if (
      sidebar &&
      (!nav.contains(document.activeElement) ||
        !nav.offsetWidth ||
        document.querySelector('dialog[open]'))
    )
      return;
    if (event.altKey || event.metaKey || event.ctrlKey || document.querySelector('dialog[open].intro'))
      return;
    if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
      event.preventDefault();
      move(event.key === 'ArrowUp' ? -1 : 1);
      nav.querySelectorAll('a')[selected].scrollIntoView({ block: 'nearest' });
    } else if (
      event.key === 'Enter' &&
      !event.repeat &&
      (nav.contains(event.target as Node) ||
        event.target === document.body ||
        event.target === nav.closest('dialog') ||
        event.target === document.querySelector('main'))
    ) {
      event.preventDefault();
      nav.querySelectorAll('a')[selected].click();
    }
  }
</script>

<svelte:window on:keydown={navigate} on:wheel|nonpassive={wheel} />
<nav class:sidebar bind:this={nav} aria-label="Portfolio">
  <div class="label">
    <b></b>
    {sidebar ? 'Navigation' : section === 'Home' ? 'Main menu' : 'Paused'} <i></i> 0{selected + 1} / 06
  </div>
  {#each entries as name, i}
    <a
      class:active={selected === i}
      on:click={() => nav.closest('dialog')?.close()}
      on:pointermove={() => (selected = i)}
      on:focus={() => (selected = i)}
      aria-current={section === name ? 'page' : undefined}
      href={name === 'Life' ? '/my-life' : `/?section=${name.toLowerCase()}`}
    >
      <svg aria-hidden="true" viewBox="0 0 24 24"><path d={icons[i]} /></svg>
      {name === 'Skills' ? 'Skill tree' : name}
      <span aria-hidden="true">❯❯</span>
    </a>
  {/each}
</nav>

<style>
  nav {
    width: min(100%, 415px);
    text-transform: uppercase;
  }
  .label {
    display: flex;
    align-items: center;
    gap: 12px;
    font: bold 13px monospace;
    letter-spacing: 2px;
    color: #ff706c;
    margin: 0 0 13px;
  }
  i {
    flex: 1;
    height: 1px;
    background: currentColor;
    opacity: 0.55;
  }
  b {
    height: 12px;
    width: 26px;
    background: repeating-linear-gradient(115deg, currentColor 0 4px, transparent 4px 7px);
  }
  a {
    color: #ff746e;
    text-decoration: none;
    font:
      700 clamp(20px, 2.7vh, 30px)/1 'Arial Narrow',
      Arial,
      sans-serif;
    letter-spacing: 1.4px;
    display: flex;
    gap: 18px;
    align-items: center;
    min-height: clamp(46px, 6.2vh, 70px);
    padding: 0 24px;
    border-left: 3px solid #fe595862;
    margin: 4px 0;
    background: linear-gradient(90deg, #350e16aa, transparent);
    position: relative;
  }
  svg {
    width: 23px;
    height: 23px;
    stroke-width: 1.7;
  }
  span {
    margin-left: auto;
    visibility: hidden;
    font-size: 17px;
    letter-spacing: -2px;
  }
  .active {
    background: #5af6f5;
    color: #041617;
    border-color: white;
    clip-path: polygon(
      0 0,
      76% 0,
      78% 8%,
      100% 8%,
      100% calc(100% - 14px),
      calc(100% - 14px) 100%,
      0 100%
    );
    animation: lock 0.15s steps(2);
  }
  .active span {
    visibility: visible;
  }
  .active:focus-visible {
    box-shadow: inset 0 0 0 3px white;
  }
  @keyframes lock {
    from {
      transform: translateX(-6px);
      filter: brightness(1.6);
    }
  }
  @media (max-width: 700px) {
    a {
      font-size: 19px;
      min-height: clamp(44px, 5.9svh, 56px);
      padding: 0 15px;
    }
    nav {
      width: 100%;
    }
  }
  .sidebar a {
    font: bold 17px monospace;
    letter-spacing: 1px;
    gap: 12px;
    padding: 0 14px;
    min-height: clamp(44px, 6vh, 62px);
  }
  .sidebar .label {
    font-size: 11px;
    letter-spacing: 1px;
  }
  .sidebar svg {
    width: 19px;
  }
  .sidebar a[aria-current]:not(.active) {
    border-color: var(--teal);
    color: var(--teal);
  }
  a:active {
    filter: brightness(1.45);
  }
</style>
