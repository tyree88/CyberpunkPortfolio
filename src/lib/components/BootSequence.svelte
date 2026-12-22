<script lang="ts">
  import { onMount } from 'svelte';

  export let finish: () => void;

  let pct = 0;
  let ready = false;
  let online = false;
  let opening = false;
  let degraded = false;
  let hydrated = false;

  const steps = [
    { threshold: 22, label: 'POWERING UP CYBERDECK CORE', doneTag: 'OK' },
    { threshold: 50, label: 'CALIBRATING KIROSHI OPTICS & BREACH HUD', doneTag: 'OK' },
    { threshold: 78, label: 'MOUNTING 8 DEPLOYMENTS & 46 SKILL PERKS', doneTag: 'OK' },
    { threshold: 100, label: 'IGNITING NEURAL INTERFACE', doneTag: 'ONLINE' }
  ];

  onMount(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const duration = reduced ? 1600 : 2300;
    const startTime = performance.now();
    hydrated = true;

    let disposed = false;
    let rafId = 0;
    let holdTimer: ReturnType<typeof setTimeout> | null = null;
    let finishTimer: ReturnType<typeof setTimeout> | null = null;

    const background = new Image();
    background.src = '/media/01-hero-breach-glass.webp';
    const logo = document.querySelector<HTMLImageElement>('.logo-img');

    const markReady = (failed: boolean) => {
      if (disposed || ready) return;
      degraded = failed;
      ready = true;
    };

    const decodeTimeout = setTimeout(() => markReady(true), 8000);
    const decodeTargets: Promise<unknown>[] = [background.decode()];
    if (logo) decodeTargets.push(logo.decode());
    Promise.allSettled(decodeTargets).then((results) => {
      markReady(results.some((r) => r.status === 'rejected'));
    });

    const ignite = () => {
      if (disposed || online) return;
      online = true;
      pct = 100;
      holdTimer = setTimeout(() => {
        if (disposed) return;
        opening = true;
        finishTimer = setTimeout(() => {
          if (!disposed) finish();
        }, reduced ? 280 : 420);
      }, 360);
    };

    const tick = (now: number) => {
      if (disposed || online) return;
      const elapsed = now - startTime;
      const raw = Math.min(1, elapsed / duration);
      // Smooth ease-out curve so the bar surges on power-up and settles briskly into 100%
      const eased = 1 - Math.pow(1 - raw, 2.05);
      const target = Math.round(eased * 100);

      if (!ready && target >= 92) {
        pct = 92;
      } else {
        pct = Math.max(pct, target);
      }

      if (pct >= 100 && ready) {
        ignite();
        return;
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      if (rafId) cancelAnimationFrame(rafId);
      clearTimeout(decodeTimeout);
      if (holdTimer) clearTimeout(holdTimer);
      if (finishTimer) clearTimeout(finishTimer);
    };
  });
</script>

<div
  class="boot"
  class:opening
  class:online
  class:hydrated
  data-boot
  onanimationend={(event) => {
    if (opening && event.target === event.currentTarget) finish();
  }}
  role="status"
  aria-label="Powering on Tyree Pearson portfolio cyberdeck"
>
  <div class="boot-glow" aria-hidden="true"></div>
  <div class="boot-scanlines" aria-hidden="true"></div>

  <div class="power-panel">
    <div class="corner tl" aria-hidden="true"></div>
    <div class="corner tr" aria-hidden="true"></div>
    <div class="corner bl" aria-hidden="true"></div>
    <div class="corner br" aria-hidden="true"></div>

    <div class="top-row">
      <span class="sys-tag">POWER SEQUENCE // NIGHT_CITY_OS v2.026</span>
      <span class="status-pill" class:live={online}>
        {online ? 'SYSTEM ONLINE' : 'TURNING ON...'}
      </span>
    </div>

    <div class="title-row">
      <div class="deck-name">TYREE PEARSON <span>//</span> CYBERDECK</div>
      <div class="pct-readout" class:done={online}>{pct}<small>%</small></div>
    </div>

    <div class="bar-frame" class:done={online} aria-hidden="true">
      <div class="bar-fill" style="--fill: {pct}%;">
        <div class="bar-sheen"></div>
      </div>
      <div class="bar-cells"></div>
    </div>

    <div class="subsystems" aria-hidden="true">
      {#each steps as step, i}
        {@const done = pct >= step.threshold || online}
        {@const active = !done && (i === 0 || pct >= steps[i - 1].threshold)}
        <div class="sub-row" class:done class:active>
          <span class="sub-prompt">{done ? '■' : active ? '▸' : '·'}</span>
          <span class="sub-text">{step.label}</span>
          <span class="sub-state">
            {#if done}
              {i === 3 && degraded ? 'READY' : step.doneTag}
            {:else if active}
              LOAD...
            {:else}
              WAIT
            {/if}
          </span>
        </div>
      {/each}
    </div>
  </div>

  <button
    type="button"
    class="skip-btn"
    onkeydown={(event) => event.stopPropagation()}
    onclick={finish}
  >
    Skip boot →
  </button>
</div>

<style>
  .boot {
    --red: #ff003c;
    --cyan: #00f0ff;
    --yellow: #fcee0a;
    position: fixed;
    inset: 0;
    z-index: 1000;
    display: grid;
    place-items: center;
    background: #020306;
    color: #fff;
    font-family: 'Roboto Mono', ui-monospace, Menlo, monospace;
    overflow: hidden;
  }

  .boot.opening {
    animation: visorOpen 0.4s cubic-bezier(0.7, 0, 0.25, 1) forwards;
  }

  .boot-glow {
    position: absolute;
    inset: 0;
    pointer-events: none;
    background:
      radial-gradient(ellipse at 50% 45%, rgba(0, 240, 255, 0.14) 0%, rgba(255, 0, 60, 0.08) 40%, rgba(0, 0, 0, 0.92) 78%);
    transition: opacity 0.3s ease;
  }
  .boot.online .boot-glow {
    background:
      radial-gradient(ellipse at 50% 48%, rgba(252, 238, 10, 0.22) 0%, rgba(0, 240, 255, 0.18) 38%, rgba(0, 0, 0, 0.88) 80%);
  }

  .boot-scanlines {
    position: absolute;
    inset: 0;
    pointer-events: none;
    background: repeating-linear-gradient(
      to bottom,
      transparent 0px,
      transparent 2px,
      rgba(0, 0, 0, 0.34) 2px,
      rgba(0, 0, 0, 0.34) 4px
    );
  }

  .power-panel {
    position: relative;
    z-index: 2;
    width: min(580px, 90vw);
    padding: 1.55rem 1.7rem 1.4rem;
    background: rgba(5, 8, 16, 0.92);
    border: 1px solid rgba(0, 240, 255, 0.48);
    box-shadow:
      0 0 38px rgba(0, 240, 255, 0.16),
      0 0 70px rgba(255, 0, 60, 0.1),
      inset 0 0 24px rgba(0, 240, 255, 0.06);
    clip-path: polygon(0 0, calc(100% - 18px) 0, 100% 18px, 100% 100%, 18px 100%, 0 calc(100% - 18px));
    animation: crtPowerOn 0.28s cubic-bezier(0.2, 0.9, 0.2, 1) both;
    transition: border-color 0.25s ease, box-shadow 0.25s ease;
  }

  .boot.online .power-panel {
    border-color: var(--yellow);
    box-shadow:
      0 0 42px rgba(252, 238, 10, 0.34),
      0 0 24px rgba(0, 240, 255, 0.28),
      inset 0 0 28px rgba(252, 238, 10, 0.12);
  }

  .corner {
    position: absolute;
    width: 14px;
    height: 14px;
    border: 2px solid var(--red);
    pointer-events: none;
  }
  .corner.tl { top: -1px; left: -1px; border-right: 0; border-bottom: 0; }
  .corner.tr { top: -1px; right: 14px; border-left: 0; border-bottom: 0; }
  .corner.bl { bottom: -1px; left: 14px; border-right: 0; border-top: 0; }
  .corner.br { bottom: -1px; right: -1px; border-left: 0; border-top: 0; }

  .top-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 0.75rem;
    flex-wrap: wrap;
    font-size: 0.62rem;
    letter-spacing: 0.14em;
    color: rgba(255, 255, 255, 0.64);
    margin-bottom: 0.8rem;
  }

  .status-pill {
    padding: 0.18rem 0.5rem;
    font-weight: 700;
    letter-spacing: 0.12em;
    color: #ff6b8b;
    background: rgba(255, 0, 60, 0.14);
    border: 1px solid rgba(255, 0, 60, 0.65);
  }
  .status-pill.live {
    color: #000;
    background: var(--yellow);
    border-color: var(--yellow);
    box-shadow: 0 0 16px rgba(252, 238, 10, 0.7);
  }

  .title-row {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 0.8rem;
    margin-bottom: 0.7rem;
  }

  .deck-name {
    font-family: 'Chakra Petch', 'Roboto Mono', sans-serif;
    font-size: clamp(1rem, 3vw, 1.38rem);
    font-weight: 700;
    letter-spacing: 0.11em;
    color: #f4fdff;
  }
  .deck-name span {
    color: var(--red);
  }

  .pct-readout {
    font-family: 'Chakra Petch', 'Roboto Mono', sans-serif;
    font-size: clamp(1.4rem, 4vw, 1.95rem);
    font-weight: 700;
    line-height: 1;
    color: var(--cyan);
    text-shadow: 0 0 14px rgba(0, 240, 255, 0.7);
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }
  .pct-readout small {
    font-size: 0.62em;
    margin-left: 1px;
    color: rgba(255, 255, 255, 0.75);
  }
  .pct-readout.done {
    color: var(--yellow);
    text-shadow: 0 0 18px rgba(252, 238, 10, 0.9);
  }

  /* PROMINENT 26PX SEGMENTED POWER BAR */
  .bar-frame {
    position: relative;
    width: 100%;
    height: 26px;
    background: #060d18;
    border: 1.5px solid rgba(0, 240, 255, 0.72);
    box-shadow:
      inset 0 0 12px rgba(0, 0, 0, 0.9),
      0 0 16px rgba(0, 240, 255, 0.25);
    overflow: hidden;
    clip-path: polygon(0 0, calc(100% - 8px) 0, 100% 8px, 100% 100%, 8px 100%, 0 calc(100% - 8px));
    margin-bottom: 1.15rem;
    transition: border-color 0.2s ease, box-shadow 0.2s ease;
  }
  .bar-frame.done {
    border-color: var(--yellow);
    box-shadow: 0 0 24px rgba(252, 238, 10, 0.6);
  }

  .bar-fill {
    position: relative;
    height: 100%;
    width: var(--fill, 0%);
    background: linear-gradient(90deg, var(--red) 0%, #00d2ff 54%, var(--cyan) 80%, var(--yellow) 100%);
    box-shadow: 0 0 18px rgba(0, 240, 255, 0.85);
    transition: width 0.06s linear;
  }
  .boot:not(.hydrated) .bar-fill {
    animation: ssrBootFill 2.3s cubic-bezier(0.2, 0.8, 0.3, 1) forwards;
  }

  .bar-sheen {
    position: absolute;
    inset: 0;
    background: linear-gradient(
      90deg,
      transparent 0%,
      rgba(255, 255, 255, 0.35) 86%,
      rgba(255, 255, 255, 0.85) 100%
    );
  }

  .bar-cells {
    position: absolute;
    inset: 0;
    pointer-events: none;
    background: repeating-linear-gradient(
      90deg,
      transparent 0px,
      transparent 18px,
      rgba(2, 5, 10, 0.78) 18px,
      rgba(2, 5, 10, 0.78) 22px
    );
  }

  .subsystems {
    display: flex;
    flex-direction: column;
    gap: 0.42rem;
    border-top: 1px solid rgba(0, 240, 255, 0.22);
    padding-top: 0.8rem;
  }

  .sub-row {
    display: flex;
    align-items: center;
    gap: 0.6rem;
    font-size: 0.68rem;
    letter-spacing: 0.08em;
    color: rgba(255, 255, 255, 0.36);
    transition: color 0.16s ease;
  }
  .sub-row.active {
    color: var(--cyan);
  }
  .sub-row.done {
    color: #e8fcff;
  }
  .sub-prompt {
    width: 12px;
    text-align: center;
    color: var(--red);
  }
  .sub-row.active .sub-prompt {
    color: var(--yellow);
  }
  .sub-row.done .sub-prompt {
    color: #5ef2c8;
  }
  .sub-text {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .sub-state {
    margin-left: auto;
    font-weight: 700;
    letter-spacing: 0.12em;
    font-size: 0.62rem;
  }
  .sub-row.done .sub-state {
    color: var(--yellow);
  }

  .skip-btn {
    position: absolute;
    bottom: max(22px, env(safe-area-inset-bottom));
    right: 5%;
    font-family: inherit;
    font-size: 0.74rem;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    cursor: pointer;
    min-height: 44px;
    padding: 0 0.9rem;
    border: 1px solid rgba(0, 240, 255, 0.35);
    background: rgba(2, 6, 14, 0.78);
    color: #a8edf2;
    transition: all 0.15s ease;
  }
  .skip-btn:hover {
    border-color: var(--yellow);
    color: var(--yellow);
  }
  .skip-btn:focus-visible {
    outline: 2px solid var(--cyan);
    outline-offset: 2px;
  }

  @keyframes crtPowerOn {
    0% { opacity: 0; transform: scaleY(0.03) scaleX(0.75); }
    45% { opacity: 1; transform: scaleY(0.06) scaleX(1); }
    100% { opacity: 1; transform: scaleY(1) scaleX(1); }
  }
  @keyframes ssrBootFill {
    from { width: 0%; }
    to { width: 92%; }
  }
  @keyframes visorOpen {
    0% { clip-path: inset(0 0 0 0); opacity: 1; }
    100% { clip-path: inset(50% 0 50% 0); opacity: 0; visibility: hidden; }
  }

  @media (prefers-reduced-motion: reduce) {
    .power-panel { animation: none; }
    .boot.opening { animation: simpleFade 0.28s ease forwards; }
    @keyframes simpleFade {
      from { opacity: 1; }
      to { opacity: 0; visibility: hidden; }
    }
  }
</style>
