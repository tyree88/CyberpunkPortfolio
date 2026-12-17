<script lang="ts">
  import { onMount } from 'svelte';

  export let finish: () => void;
  let ready = false;
  let opening = false;
  let degraded = false;
  const steps = ['Initializing cyberdeck', 'Establishing neural link', 'Loading portfolio data'];

  onMount(() => {
    // The animation starts in the server HTML. Hydration must not restart it.
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      finish();
      return;
    }
    // Keep the terminal on screen until the actual entrance art has decoded.
    const background = new Image();
    background.src = '/images/start-screen.webp';
    const logo = document.querySelector<HTMLImageElement>('.hero-container .logo-image');
    let disposed = false;
    let minimumElapsed = false;
    let fallback: ReturnType<typeof setTimeout>;
    function openIfReady() {
      if (!ready || !minimumElapsed || opening) return;
      opening = true;
      fallback = setTimeout(finish, 650);
    }
    function loaded(failed: boolean) {
      if (disposed || ready) return;
      degraded = failed;
      ready = true;
      openIfReady();
    }
    const minimum = setTimeout(() => {
      minimumElapsed = true;
      openIfReady();
    }, 2870);
    const timeout = setTimeout(() => loaded(true), 12000);
    Promise.allSettled([background.decode(), logo?.decode()]).then(results =>
      loaded(!logo || results.some(result => result.status === 'rejected'))
    );
    return () => {
      disposed = true;
      clearTimeout(minimum);
      clearTimeout(timeout);
      clearTimeout(fallback);
    };
  });
</script>

<div class="boot" class:opening class:ready data-boot
  onanimationend={(event) => { if (opening && event.target === event.currentTarget) finish(); }}
  role="status" aria-label="Starting Tyree Pearson’s portfolio">
  <div class="core" aria-hidden="true">
    <div class="identity"><b>TP<span> //</span> CYBERDECK</b><span>BOOT &nbsp; 01</span></div>
    <svg viewBox="0 0 480 86" fill="none" stroke="currentColor">
      <path d="M0 43H480" opacity=".24"/>
      <path class="trace" d="M0 43H124l8-4 6 7 10-3h30l8-11 7 21 7-10h12l8-5 7 9 9-42 10 75 8-47 8 14 7-4h25l6-9 7 16 7-7h34l6-4 9 4h117" stroke-width="2"/>
      <circle cx="240" cy="43" r="2" fill="currentColor"/>
    </svg>
    {#each steps as step, i}
      <div class="row" style="--delay:{0.43 + i * 0.69}s">
        <span class="prompt">›</span><span class="text">{step}</span><span class="ok">{i < 2 ? 'OK' : !ready ? '…' : degraded ? '—' : 'OK'}</span>
      </div>
    {/each}
    <div class="meter"></div>
  </div>
  <div class="cursor" aria-hidden="true"></div>
  <button onkeydown={(event) => event.stopPropagation()} onclick={finish}>Skip boot →</button>
</div>

<style>
  .boot {
    --teal: #68ffea;
    position: fixed; inset: 0; z-index: 1000;
    display: grid; place-items: center;
    background: repeating-linear-gradient(transparent 0 3px,#0002 3px 4px),
                radial-gradient(ellipse at center,#05201f 0%,#02090b 40%,#000 77%);
    color: var(--teal); text-transform: uppercase;
    font: 500 clamp(12px, 2.95vw, 16px)/1.4 ui-monospace, Menlo, monospace;
    cursor: auto;
  }
  .opening { animation: openScreen .34s .12s ease-in both; }

  .core { width: min(480px, 84vw); animation: power .38s .16s both; }
  .identity,.row { display:flex; align-items:center; }
  .identity { justify-content:space-between; font-size:.82em; letter-spacing:.15em; color:#8ab8b6; }
  b { color:#effffb; }
  b span,.prompt { color:#ffcd57; }
  svg { width:100%; display:block; margin:.8em 0; }
  .trace {
    stroke-dasharray: 670; filter: drop-shadow(0 0 4px #02ffc5);
    animation: trace 1.2s .25s ease-out backwards;
  }
  .row { min-height:2.1em; gap:.8em; animation: reveal .01s var(--delay) both; }
  .text { letter-spacing:.05em; color:#ccfff6; white-space:nowrap; clip-path:inset(0);
          animation: type .46s var(--delay) steps(24) both; }
  .ok { margin-left:auto; font-size:.8em; letter-spacing:.1em;
        animation: reveal .1s calc(var(--delay) + .5s) both; }
  .meter { height:5px; margin-top:1.5em; background:#143436;
    mask-image:repeating-linear-gradient(90deg,black 0 8px,transparent 8px 11px); }
  .meter::before { content:''; display:block; height:100%; background:var(--teal);
    transform-origin:left; transform:scaleX(.86); animation: fill 2.25s .35s backwards; }
  .ready .meter::before { transform:scaleX(1); transition:transform .15s; }
  .boot:not(.ready) .meter { animation: pending 1.2s 2.6s infinite alternate; }
  @keyframes pending { to { opacity:.5; } }
  .cursor { position:absolute; left:50%; top:50%; width:9px; height:19px;
    transform:translate(-50%,-50%); background:var(--teal);
    box-shadow:0 0 18px #3affeb; animation: fade .16s .2s both; }
  button { position:absolute; bottom:max(22px,env(safe-area-inset-bottom)); right:5%;
    font:inherit; font-size:.8em; letter-spacing:.08em; cursor:pointer; min-height:44px;
    border:0; background:transparent; color:#98bdba; animation: reveal .2s .55s both; }
  button:focus-visible { outline:2px solid var(--teal); }
  @keyframes power { from { opacity:0; transform:scaleY(.04); } }
  @keyframes reveal { from { opacity:0; } }
  @keyframes trace { from { stroke-dashoffset:670; } }
  @keyframes type { from { clip-path:inset(0 100% 0 0); } }
  @keyframes fill { from { transform:scaleX(0); } 48% { transform:scaleX(.44); } 67% { transform:scaleX(.54); } }
  @keyframes fade { to { opacity:0; } }
  @keyframes openScreen { to { clip-path:inset(50% 0); visibility:hidden; } from { clip-path:inset(0); } }
  @media (prefers-reduced-motion:reduce) { .boot { display:none; } }
</style>
