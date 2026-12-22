<script lang="ts">
  import { onMount, onDestroy } from 'svelte';
  import { portfolioData } from '$lib/data/portfolioData';
  const totalSkills = new Set(
    Object.values(portfolioData.skills)
      .flat()
      .map((skill) => skill.name),
  ).size;
  import QuickhackList from './QuickhackList.svelte';
  export let autoBoot = false;
  export let section = 'Home';
  export let resume: (() => void) | undefined = undefined;
  let intro: HTMLDialogElement;
  const messages = [
    'Initializing cyberdeck…',
    'Establishing neural link…',
    'Loading portfolio data…',
    'System online',
  ];
  let stage = 0;
  let timers: ReturnType<typeof setTimeout>[] = [];
  function stopBoot() {
    timers.forEach(clearTimeout);
    timers = [];
    stage = 0;
  }
  let video: HTMLVideoElement;
  let moving = false;
  let motionAllowed = false;
  function play() {
    if (!motionAllowed || intro.open) return;
    stopBoot();
    intro.showModal();
    timers = [900, 1800, 2700].map((delay, i) => setTimeout(() => (stage = i + 1), delay));
    timers.push(setTimeout(() => intro.close(), 3500));
  }
  function toggle() {
    if (!video.paused) video.pause();
    else video.play().catch(() => (moving = false));
  }
  onMount(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    function update() {
      motionAllowed = !media.matches;
      if (!motionAllowed) {
        video.pause();
        intro.close();
      } else {
        video.src = '/images/cyberdeck.mp4';
        video.muted = true;
        video.play().catch(() => (moving = false));
      }
    }
    update();
    if (!resume && autoBoot) {
      try {
        if (!sessionStorage.getItem('deck-boot')) {
          sessionStorage.setItem('deck-boot', '1');
          play();
        }
      } catch {
        /* Storage blocked: leave replay available without delaying navigation. */
      }
    }
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  });
  onDestroy(stopBoot);
</script>

<section>
  <div class="scene" aria-hidden="true">
    <video
      bind:this={video}
      muted
      loop
      playsinline
      poster="/images/paused.webp"
      on:play={() => (moving = true)}
      on:pause={() => (moving = false)}
    ></video>
  </div>
  <div class="status"><i></i> System online</div>
  <div class="console">
    <h1><img src="/images/signature.webp" alt="Tyree Pearson" /></h1>
    <p><b>//</b> AI Cyberpsycho</p>
    <QuickhackList {section} />
  </div>
  {#if !resume}
    <a class="save" href="/?section=skills">
      <div class="file">Character file <span>TP_01</span></div>
      <div class="player">
        <img src="/images/deck-small.webp" alt="" />
        <div>
          Tyree Pearson<small>AI Cyberpsycho</small>
          <div class="meter"></div>
        </div>
      </div>
      <div class="stats">
        <span>{totalSkills} skills</span><span>{portfolioData.projects.length} projects</span><span
          >{portfolioData.experience.length} roles</span
        >
      </div>
      <div class="load">Open skill tree <span>❯❯</span></div>
    </a>
  {/if}
  <div class="controls">
    <div class="keys">
      <svg aria-hidden="true" viewBox="0 0 24 24"
        ><rect x="5" y="1" width="14" height="22" rx="7" /><path d="M12 5v5" /></svg
      >
      Wheel / <kbd>↑</kbd><kbd>↓</kbd> Navigate <kbd>Enter</kbd> Select
    </div>
    {#if resume}<button on:click={resume}><kbd>Esc</kbd> Resume</button>
    {:else}<button class="play" on:click={play}
        ><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3v18l14-9z" /></svg>Play intro</button
      >{/if}
    {#if motionAllowed}<button class="toggle" on:click={toggle}
        ><svg viewBox="0 0 24 24" aria-hidden="true"
          ><path d={moving ? 'M5 4h4v16H5zM15 4h4v16h-4z' : 'M6 3v18l14-9z'} /></svg
        >{moving ? 'Pause' : 'Play'} background</button
      >{/if}
  </div>
</section>
<dialog class="intro" bind:this={intro} on:close={stopBoot} aria-label="Cyberdeck intro">
  <img src="/images/signature.webp" alt="Tyree Pearson" />
  <div class="bootline" role="status">{messages[stage]}</div>
  <div class="track" aria-hidden="true"><div></div></div>
  <button class="action" on:click={() => intro.close()}>Skip intro</button>
</dialog>

<style>
  section {
    position: relative;
    isolation: isolate;
    display: flex;
    flex-direction: column;
    min-height: 100svh;
    background: #05060b;
    overflow: hidden;
    padding: 0 5vw;
  }
  .scene,
  .scene::after {
    position: absolute;
    inset: 0;
    z-index: -1;
    pointer-events: none;
  }
  .scene video {
    position: absolute;
    left: 21%;
    width: 90%;
    height: 100%;
    object-fit: cover;
    object-position: 50% center;
  }
  .scene::after {
    content: '';
    z-index: 1;
    background:
      linear-gradient(90deg, #08060bf5 0%, #08060b 21%, #09060be0 32%, #09060b22 65%, #06041033),
      linear-gradient(#08041180, transparent 28%, transparent 65%, #05050bf7 98%),
      repeating-linear-gradient(transparent 0 2px, #06000f42 2px 3px);
  }
  .console {
    margin: auto 0 auto 3vw;
    padding: 5vh 0 4vh;
    max-width: 46vw;
  }
  h1 {
    margin: 0;
    line-height: 0;
    mix-blend-mode: screen;
  }
  h1 img {
    width: min(48vh, 38vw, 550px);
    margin-left: -1.5%;
  }
  p {
    font: 600 clamp(14px, 1.22vw, 21px)/1.5 monospace;
    color: #dbe9ea;
    margin: 1.5vh 0 4vh;
  }
  b {
    color: #ff645c;
  }
  .status,
  .controls,
  .controls button,
  .keys {
    display: flex;
    align-items: center;
    gap: 10px;
    font: bold 14px monospace;
    text-transform: uppercase;
    letter-spacing: 1px;
    color: #65f5f2;
  }
  .status {
    position: absolute;
    right: 5vw;
    top: 5vh;
    font-size: 12px;
    text-shadow: 0 1px 4px black;
  }
  i {
    width: 7px;
    height: 7px;
    background: currentColor;
    box-shadow: 0 0 8px;
  }
  .controls {
    gap: 32px;
    border-top: 1px solid #f751515e;
    min-height: 78px;
  }
  .controls button {
    background: none;
    border: none;
    padding: 0;
    min-height: 44px;
  }
  .controls button:hover {
    color: white;
  }
  .keys {
    color: #ff726b;
  }
  kbd {
    border: 1px solid currentColor;
    min-width: 26px;
    text-align: center;
    padding: 3px 6px;
  }
  kbd:nth-child(3) {
    margin-left: 15px;
  }
  .toggle {
    margin-left: auto;
  }
  @media (max-width: 900px) {
    .keys {
      display: none;
    }
    .console {
      max-width: 50vw;
    }
  }
  @media (max-width: 700px) {
    section {
      padding: 0 7vw;
    }
    .console {
      margin: auto 0;
      max-width: none;
      padding: 35px 0 20px;
    }
    h1 img {
      width: min(75vw, 350px);
    }
    .scene video {
      left: 0;
      width: 100%;
      object-position: 46% center;
    }
    .scene::after {
      background:
        linear-gradient(90deg, #05040ae6, #05040a33),
        linear-gradient(#07090a30, #08050aa8 55%, #08050afd);
    }
    p {
      font-size: 14px;
      max-width: 24ch;
      margin: 12px 0 26px;
    }
    .status {
      display: none;
    }
    .controls {
      min-height: 65px;
      gap: 10px;
    }
    .controls button {
      font-size: 11px;
      gap: 6px;
      letter-spacing: 0;
    }
    .controls svg {
      width: 14px;
    }
  }
  dialog {
    inset: 0;
    width: 100%;
    height: 100%;
    max-width: none;
    max-height: none;
    margin: 0;
    border: none;
    padding: 24px 6vw;
    text-align: center;
    background:
      linear-gradient(#02080bef, #00070bea),
      url(/images/intro.webp) center/cover;
    color: var(--teal);
    font: clamp(14px, 2vw, 23px)/1.5 monospace;
    text-transform: uppercase;
  }
  dialog::backdrop {
    background: transparent;
  }
  dialog[open] {
    display: flex;
    align-items: center;
    flex-direction: column;
    animation: handoff 0.42s 3.08s ease-in forwards;
  }
  dialog img {
    width: min(370px, 72vw, 58vh);
    margin: auto 0 5vh;
    mix-blend-mode: screen;
  }
  .bootline {
    letter-spacing: 0.06em;
  }
  .track {
    height: 5px;
    flex: none;
    margin: 24px 0 5vh;
    background: #164143;
    width: min(600px, 86vw);
  }
  .track div {
    height: 100%;
    background: var(--teal);
    box-shadow: 0 0 12px #55f4dd88;
    transform-origin: left;
    animation: load 2.7s ease-in-out both;
  }
  dialog button {
    margin-bottom: auto;
    font-size: 13px;
    min-height: 44px;
    background: transparent;
  }
  @keyframes load {
    from {
      transform: scaleX(0.02);
    }
    to {
      transform: scaleX(1);
    }
  }
  @keyframes handoff {
    to {
      opacity: 0;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .play {
      display: none;
    }
  }
  .save {
    position: absolute;
    right: 5vw;
    bottom: calc(78px + 7vh);
    width: clamp(300px, 26vw, 420px);
    color: #f5ffff;
    background: linear-gradient(110deg, #1d0d16f7, #0b090feb);
    border: 1px solid #f35358;
    padding: 18px;
    text-decoration: none;
    text-transform: uppercase;
    font: 700 14px monospace;
    letter-spacing: 1px;
    clip-path: polygon(0 0, calc(100% - 18px) 0, 100% 18px, 100% 100%, 0 100%);
  }
  .file,
  .load,
  .stats {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  .file {
    color: #ff7972;
    font-size: 12px;
    letter-spacing: 2px;
  }
  .player {
    display: flex;
    align-items: center;
    gap: 16px;
    margin: 16px 0;
    font:
      bold 19px Arial,
      sans-serif;
  }
  .player img {
    width: 72px;
    aspect-ratio: 1;
    border: 1px solid #ff7169;
  }
  .player div {
    flex: 1;
  }
  small {
    display: block;
    color: #ffda57;
    font: 13px monospace;
    margin: 5px 0 10px;
  }
  .meter {
    height: 6px;
    background: repeating-linear-gradient(105deg, #f76564 0 10px, transparent 10px 13px);
  }
  .stats {
    font-size: 12px;
    letter-spacing: 0.5px;
  }
  .load {
    margin-top: 16px;
    color: var(--teal);
    border-top: 1px solid #782c3b;
    padding-top: 12px;
  }
  .save:hover,
  .save:focus-visible {
    background: #11232af5;
    border-color: var(--teal);
    box-shadow: inset 0 0 0 2px var(--teal);
  }
  @media (max-width: 800px) {
    .save {
      position: static;
      width: 100%;
      margin-bottom: 20px;
    }
    .player img {
      width: 56px;
    }
    .player {
      font-size: 16px;
    }
    .stats {
      font-size: 11px;
    }
    .console {
      max-width: none;
    }
    .console :global(nav) {
      width: 100%;
      max-width: 100%;
    }
  }
</style>
