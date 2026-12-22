<script lang="ts">
  import { onMount } from 'svelte';

  export let finish: () => void;

  let pct = 0;
  let ready = false;
  let online = false;
  let opening = false;
  let hydrated = false;

  onMount(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const duration = reduced ? 1600 : 2100;
    const startTime = performance.now();
    hydrated = true;

    let disposed = false;
    let rafId = 0;
    let holdTimer: ReturnType<typeof setTimeout> | null = null;
    let finishTimer: ReturnType<typeof setTimeout> | null = null;

    const background = new Image();
    background.src = '/media/01-hero-breach-glass.webp';
    const logo = document.querySelector<HTMLImageElement>('.logo-img');

    const markReady = () => {
      if (disposed || ready) return;
      ready = true;
    };

    const decodeTimeout = setTimeout(markReady, 8000);
    const decodeTargets: Promise<unknown>[] = [background.decode()];
    if (logo) decodeTargets.push(logo.decode());
    Promise.allSettled(decodeTargets).then(markReady);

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
      }, 300);
    };

    const tick = (now: number) => {
      if (disposed || online) return;
      const elapsed = now - startTime;
      const raw = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - raw, 1.9);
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
  aria-label="Loading Tyree Pearson portfolio"
>
  <div class="boot-haze" aria-hidden="true"></div>
  <div class="boot-scanlines" aria-hidden="true"></div>

  <div class="loader">
    <div class="micro-row">
      <span class="brand">TYREE PEARSON</span>
      <span class="pct" class:done={online}>{String(pct).padStart(3, '0')}%</span>
    </div>

    <div class="bar-track" aria-hidden="true">
      <div
        class="bar-fill"
        class:active={pct > 0 || !hydrated}
        class:done={online}
        style="--fill: {pct}%;"
      ></div>
    </div>

    <div class="caption" class:done={online}>
      {online ? 'SYSTEM ONLINE' : 'BASELINE // INITIALIZING'}
    </div>
  </div>

  <button
    type="button"
    class="skip-btn"
    onkeydown={(event) => event.stopPropagation()}
    onclick={finish}
  >
    Skip →
  </button>
</div>

<style>
  .boot {
    position: fixed;
    inset: 0;
    z-index: 1000;
    display: grid;
    place-items: center;
    background: #030406;
    color: #fff;
    font-family: 'Roboto Mono', ui-monospace, Menlo, monospace;
    overflow: hidden;
  }

  .boot.opening {
    animation: bootFade 0.42s cubic-bezier(0.4, 0, 0.2, 1) forwards;
  }

  .boot-haze {
    position: absolute;
    inset: 0;
    pointer-events: none;
    background: radial-gradient(
      ellipse 60% 18% at 50% 50%,
      rgba(236, 208, 111, 0.08) 0%,
      rgba(0, 240, 255, 0.03) 45%,
      transparent 80%
    );
    transition: opacity 0.3s ease, transform 0.4s ease;
  }

  .boot.online .boot-haze {
    background: radial-gradient(
      ellipse 72% 24% at 50% 50%,
      rgba(252, 238, 10, 0.14) 0%,
      rgba(0, 240, 255, 0.06) 46%,
      transparent 82%
    );
  }

  .boot-scanlines {
    position: absolute;
    inset: 0;
    pointer-events: none;
    background: repeating-linear-gradient(
      to bottom,
      transparent 0px,
      transparent 3px,
      rgba(0, 0, 0, 0.22) 3px,
      rgba(0, 0, 0, 0.22) 4px
    );
    opacity: 0.65;
  }

  .loader {
    position: relative;
    z-index: 2;
    width: min(400px, 76vw);
  }

  .micro-row {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 1rem;
    margin-bottom: 11px;
  }

  .brand {
    font-size: 0.64rem;
    letter-spacing: 0.36em;
    color: rgba(255, 255, 255, 0.76);
    white-space: nowrap;
  }

  .pct {
    font-size: 0.64rem;
    letter-spacing: 0.22em;
    color: #ecd06f;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
    transition: color 0.2s ease, text-shadow 0.2s ease;
  }

  .pct.done {
    color: #fff8e2;
    text-shadow: 0 0 12px rgba(252, 238, 10, 0.75);
  }

  .bar-track {
    position: relative;
    width: 100%;
    height: 3px;
    background: rgba(255, 255, 255, 0.11);
  }

  .bar-fill {
    position: relative;
    height: 100%;
    width: var(--fill, 0%);
    background: linear-gradient(90deg, rgba(236, 208, 111, 0.55) 0%, #ecd06f 75%, #fff5d6 100%);
    box-shadow:
      0 0 14px rgba(236, 208, 111, 0.75),
      0 0 32px rgba(0, 240, 255, 0.22);
    transition:
      width 0.06s linear,
      background 0.2s ease,
      box-shadow 0.25s ease;
  }

  .boot:not(.hydrated) .bar-fill {
    animation: ssrBootFill 2.1s cubic-bezier(0.2, 0.8, 0.3, 1) forwards;
  }

  .bar-fill::after {
    content: '';
    position: absolute;
    top: 0;
    right: 0;
    width: min(18px, 100%);
    height: 3px;
    background: #fff;
    filter: blur(2px);
    opacity: 0;
    transition: opacity 0.15s ease;
  }

  .bar-fill.active::after {
    opacity: 1;
  }

  .bar-fill.done {
    background: #fff8e2;
    box-shadow:
      0 0 22px rgba(252, 238, 10, 0.9),
      0 0 48px rgba(0, 240, 255, 0.35);
  }

  .caption {
    margin-top: 13px;
    text-align: center;
    font-size: 0.54rem;
    letter-spacing: 0.38em;
    color: rgba(236, 208, 111, 0.48);
    transition: color 0.25s ease, text-shadow 0.25s ease;
  }

  .caption.done {
    color: rgba(255, 248, 226, 0.82);
    text-shadow: 0 0 12px rgba(236, 208, 111, 0.45);
  }

  .skip-btn {
    position: absolute;
    bottom: max(20px, env(safe-area-inset-bottom));
    right: max(24px, 4vw);
    min-height: 44px;
    padding: 0 0.5rem;
    border: 0;
    background: transparent;
    color: rgba(255, 255, 255, 0.38);
    font-family: inherit;
    font-size: 0.62rem;
    letter-spacing: 0.24em;
    text-transform: uppercase;
    cursor: pointer;
    transition: color 0.18s ease;
  }

  .skip-btn:hover {
    color: #ecd06f;
  }

  .skip-btn:focus-visible {
    outline: 1px solid #ecd06f;
    outline-offset: 2px;
  }

  @keyframes ssrBootFill {
    from { width: 0%; }
    to { width: 92%; }
  }

  @keyframes bootFade {
    from { opacity: 1; }
    to { opacity: 0; visibility: hidden; }
  }

  @media (prefers-reduced-motion: reduce) {
    .boot.opening {
      animation: bootFade 0.28s ease forwards;
    }
    .bar-fill,
    .boot-haze,
    .caption,
    .pct {
      transition-duration: 0.01ms;
    }
  }
</style>
