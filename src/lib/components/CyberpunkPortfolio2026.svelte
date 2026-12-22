<script lang="ts">
  import { onMount, onDestroy } from 'svelte';
  import { browser } from '$app/environment';
  import {
    PROJECTS_DATA,
    SVG_GLYPHS,
    ATTR_ORDER,
    SKILL_TREES,
    HACK_VIEWS,
    LOADOUT_PRESETS,
    GIGS_DATA,
    CW_ICONS,
    CW_SYSTEMS,
    ALL_CW_IMPLANTS,
    CW_ANCHORS,
    createSfxPlayer,
    type AttrKey,
    type HackKey,
    type ProjCategory,
    type PresetKey,
    type CwFacet
  } from '$lib/data/cyberdeck2026';

  export let initialMode: 'start' | 'deck' | 'cyberware' = 'start';
  export let booting: boolean = false;

  const playSfx = createSfxPlayer();

  let mode: 'start' | 'deck' | 'cyberware' = initialMode;
  let currentHack: HackKey = 'profile';
  let currentProjFilter: ProjCategory = 'all';
  let currentAttr: AttrKey = 'int';
  let currentPerkId: string = SKILL_TREES.int.defaultPerk;
  let currentGigId: string = 'tempered-labs';
  let currentPreset: PresetKey = 'all';
  let currentCwId: string = 'cw-deck';
  let currentCwFacet: CwFacet = 'all';
  let cwEquipped: Set<string> = new Set(ALL_CW_IMPLANTS.map((i) => i.id));
  let kiroshiFiltered = true;
  let sfxEnabled = false;
  let diving = false;
  let clockStr = '12:00:00';
  let toastMsg = '';
  let toastVisible = false;

  // Dossier modal state
  let activeDossierId: string | null = null;
  let activeDossierTab: 'schematic' | 'trace' = 'schematic';
  let traceState: Record<string, { revoked?: boolean; tampered?: boolean; checked?: boolean; blocked?: boolean; rls?: boolean; queried?: boolean; killed?: boolean; frame?: number }> = {};

  // Ping form state
  let pingIntent = 'FDE / SOLUTIONS ROLE';
  let pingName = '';
  let pingEmail = '';
  let pingMsg = '';
  let pingStaged: { mailto: string; formatted: string } | null = null;

  // Command palette state
  let cmdOpen = false;
  let cmdQuery = '';
  let cmdActiveIdx = 0;
  let hexSeq: string[] = [];
  let hexHits: Set<string> = new Set();
  let cmdInputEl: HTMLInputElement | null = null;

  // Video & Canvas refs
  let bgStartEl: HTMLVideoElement | null = null;
  let bgDeckEl: HTMLVideoElement | null = null;
  let fxCanvas: HTMLCanvasElement | null = null;
  let deckBodyEl: HTMLDivElement | null = null;

  let rafId = 0;
  let clockTimer: ReturnType<typeof setInterval> | null = null;
  let toastTimer: ReturnType<typeof setTimeout> | null = null;
  let diveTimerA: ReturnType<typeof setTimeout> | null = null;
  let diveTimerB: ReturnType<typeof setTimeout> | null = null;
  let fxMouseX = 0.5;
  let fxMouseY = 0.5;
  let fxPulse = 0;
  let tiltX = 0;
  let tiltY = 0;

  interface CmdEntry {
    kind: string;
    title: string;
    q: string;
    run: () => void;
  }

  $: totalPerks = Object.values(SKILL_TREES).reduce((s, t) => s + t.nodes.length, 0);
  $: activeHackView = HACK_VIEWS[currentHack];
  $: activeTree = SKILL_TREES[currentAttr] || SKILL_TREES.int;
  $: activePerk = activeTree.nodes.find((n) => n.id === currentPerkId) || activeTree.nodes[0];
  $: connectedEdgeIndices = new Set(
    activeTree.edges
      .map(([from, to], idx) => (from === activePerk.id || to === activePerk.id ? idx : -1))
      .filter((i) => i >= 0)
  );
  $: filteredProjects =
    currentProjFilter === 'all' ? PROJECTS_DATA : PROJECTS_DATA.filter((p) => p.category === currentProjFilter);
  $: activeGig = GIGS_DATA.find((g) => g.id === currentGigId) || GIGS_DATA[0];
  $: activeDossier = activeDossierId ? PROJECTS_DATA.find((p) => p.id === activeDossierId) || null : null;
  $: activeCw = ALL_CW_IMPLANTS.find((i) => i.id === currentCwId) || ALL_CW_IMPLANTS[0];

  // Cyberware dynamic gauges
  $: cwMaxCap = ALL_CW_IMPLANTS.reduce((s, i) => s + i.cost, 0);
  $: cwCurCap = ALL_CW_IMPLANTS.reduce((s, i) => s + (cwEquipped.has(i.id) ? i.cost : 0), 0);
  $: cwMaxArm = ALL_CW_IMPLANTS.reduce((s, i) => s + i.arm, 0);
  $: cwCurArm = ALL_CW_IMPLANTS.reduce((s, i) => s + (cwEquipped.has(i.id) ? i.arm : 0), 0);
  $: cwCapFill = Math.round((cwCurCap / cwMaxCap) * 30);
  $: cwArmFill = Math.round((cwCurArm / cwMaxArm) * 30);
  $: cwArchetype = getArchetype(cwEquipped);
  $: cwAnchor = CW_ANCHORS[activeCw.sysId] || activeCw.anchor;
  $: cwAx = (cwAnchor[0] / 100) * 212;
  $: cwAy = (cwAnchor[1] / 100) * 560;
  $: cwEx = activeCw.side === 'left' ? 4 : 208;
  $: cwMx = activeCw.side === 'left' ? Math.max(22, cwAx - 32) : Math.min(190, cwAx + 32);
  $: cwAccent = tierColor(activeCw.tierClass);

  // Command palette filtered list
  $: allCmdEntries = buildCmdEntries();
  $: cmdResults = computeCmdResults(allCmdEntries, cmdQuery);

  function tierColor(tierClass: string): string {
    if (tierClass === 'tier5') return '#00F0FF';
    if (tierClass === 'tier4') return '#c67cff';
    if (tierClass === 'crimson') return '#FF003C';
    return '#FCEE0A';
  }

  function getArchetype(eq: Set<string>): string {
    const count = eq.size;
    if (count === ALL_CW_IMPLANTS.length) return 'FULL 5-TO-9 ARCHITECT';
    if (count === 0) return 'BLANK CHASSIS // UNCONFIGURED';
    const byFacet: Record<string, number> = { ideas: 0, philosophy: 0, interests: 0, inspirations: 0, why: 0 };
    ALL_CW_IMPLANTS.forEach((i) => {
      if (eq.has(i.id)) byFacet[i.facet]++;
    });
    const top = Object.entries(byFacet).sort((a, b) => b[1] - a[1])[0][0];
    const map: Record<string, string> = {
      ideas: 'SYSTEMS STRATEGIST BUILD',
      philosophy: 'IRONCLAD OWNERSHIP BUILD',
      interests: 'GIS & DIEGETIC CREATOR BUILD',
      inspirations: 'AUSTIN CYBER-CRAFT BUILD',
      why: 'INDEPENDENT FOUNDER BUILD'
    };
    return map[top] || 'CUSTOM COMPOSABLE BUILD';
  }

  function matchesFacet(facet: string): boolean {
    if (currentCwFacet === 'all') return true;
    if (currentCwFacet === 'ideas-phil') return facet === 'ideas' || facet === 'philosophy';
    if (currentCwFacet === 'int-insp') return facet === 'interests' || facet === 'inspirations';
    return facet === 'why';
  }

  function chamferedBus(x1: number, y1: number, x2: number, y2: number): string {
    const a = x1 * 10;
    const b = y1 * 6;
    const c = x2 * 10;
    const d = y2 * 6;
    if (Math.abs(a - c) < 4 || Math.abs(b - d) < 4) return `M ${a} ${b} L ${c} ${d}`;
    const dy = d - b;
    const midY = b + dy * 0.48;
    const dir = c > a ? 1 : -1;
    const ch = Math.min(26, Math.abs(c - a) * 0.25, Math.abs(midY - b) * 0.65);
    return `M ${a} ${b} L ${a} ${midY - Math.sign(dy) * ch} L ${a + dir * ch} ${midY} L ${c - dir * ch} ${midY} L ${c} ${midY + Math.sign(dy) * ch} L ${c} ${d}`;
  }

  function showToast(msg: string) {
    toastMsg = msg;
    toastVisible = true;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastVisible = false;
    }, 1900);
  }

  function copyText(text: string, label: string) {
    if (!browser) return;
    if (navigator.clipboard?.writeText) {
      navigator.clipboard
        .writeText(text)
        .then(() => {
          playSfx(sfxEnabled, 'equip');
          showToast(label);
        })
        .catch(() => showToast(text));
    } else {
      showToast(text);
    }
  }

  function syncUrl(hash: string) {
    if (!browser) return;
    try {
      const nextPath = window.location.pathname;
      const nextUrl = mode === 'start' ? nextPath : `${nextPath}#${hash}`;
      window.history.replaceState(window.history.state, '', nextUrl);
    } catch {
      // ignore history errors in sandboxed frames
    }
  }

  function syncVideos() {
    if (!browser) return;
    if (bgStartEl) {
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches && mode === 'start') bgStartEl.play().catch(() => {});
      else bgStartEl.pause();
    }
    if (bgDeckEl) {
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches && mode === 'deck') bgDeckEl.play().catch(() => {});
      else bgDeckEl.pause();
    }
  }

  function triggerDive(targetMode: 'start' | 'deck' | 'cyberware', targetHack?: HackKey) {
    playSfx(sfxEnabled, 'dive');
    const reduced = browser && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      mode = targetMode;
      if (targetHack) currentHack = targetHack;
      syncVideos();
      syncUrl(targetMode === 'deck' ? `deck/${currentHack}` : targetMode);
      return;
    }
    diving = false;
    if (diveTimerA) clearTimeout(diveTimerA);
    if (diveTimerB) clearTimeout(diveTimerB);
    requestAnimationFrame(() => {
      diving = true;
      diveTimerA = setTimeout(() => {
        mode = targetMode;
        if (targetHack) currentHack = targetHack;
        fxPulse = 1.0;
        syncVideos();
        syncUrl(targetMode === 'deck' ? `deck/${currentHack}` : targetMode);
      }, 280);
      diveTimerB = setTimeout(() => {
        diving = false;
      }, 800);
    });
  }

  function openDeck(hack: HackKey) {
    activeDossierId = null;
    mode = 'deck';
    currentHack = hack;
    fxPulse = 1.0;
    playSfx(sfxEnabled, 'click');
    syncVideos();
    syncUrl(`deck/${hack}`);
  }

  function openCyberware(implantId?: string) {
    activeDossierId = null;
    if (implantId) currentCwId = implantId;
    mode = 'cyberware';
    playSfx(sfxEnabled, 'click');
    syncVideos();
    syncUrl(`cyberware/${currentCwId}`);
  }

  function openDossier(projId: string, tab: 'schematic' | 'trace' = 'schematic') {
    activeDossierId = projId;
    activeDossierTab = tab;
    playSfx(sfxEnabled, 'click');
    syncUrl(`projects/${projId}${tab === 'trace' ? '/trace' : ''}`);
  }

  function closeDossier() {
    activeDossierId = null;
  }

  function toggleTraceFlag(projId: string, field: 'revoked' | 'tampered' | 'checked' | 'blocked' | 'rls' | 'queried' | 'killed', sfx: 'alert' | 'equip') {
    const prev = traceState[projId] || {};
    traceState = { ...traceState, [projId]: { ...prev, [field]: !prev[field] } };
    playSfx(sfxEnabled, sfx);
  }

  function setScrubFrame(projId: string, value: number) {
    traceState = { ...traceState, [projId]: { ...(traceState[projId] || {}), frame: value } };
  }

  function selectAttr(attr: AttrKey) {
    currentAttr = attr;
    currentPerkId = SKILL_TREES[attr].defaultPerk;
    fxPulse = 0.85;
    playSfx(sfxEnabled, 'click');
    syncUrl(`skills/${attr}/${currentPerkId}`);
  }

  function cycleAttr(delta: number) {
    const idx = (ATTR_ORDER.indexOf(currentAttr) + delta + ATTR_ORDER.length) % ATTR_ORDER.length;
    selectAttr(ATTR_ORDER[idx]);
  }

  function selectPerk(perkId: string) {
    currentPerkId = perkId;
    playSfx(sfxEnabled, 'tick');
  }

  function toggleEquip(id: string) {
    const next = new Set(cwEquipped);
    if (next.has(id)) {
      next.delete(id);
      playSfx(sfxEnabled, 'alert');
    } else {
      next.add(id);
      playSfx(sfxEnabled, 'equip');
    }
    cwEquipped = next;
  }

  function restoreFullLoadout() {
    cwEquipped = new Set(ALL_CW_IMPLANTS.map((i) => i.id));
    playSfx(sfxEnabled, 'equip');
    showToast('LOADOUT RESTORED: 23/23');
  }

  function applyPreset(key: PresetKey) {
    const pr = LOADOUT_PRESETS[key];
    currentPreset = key;
    cwEquipped = new Set(pr.implants ? pr.implants : ALL_CW_IMPLANTS.map((i) => i.id));
    currentProjFilter = pr.projFilter;
    currentAttr = pr.attr;
    currentPerkId = pr.perk;
    playSfx(sfxEnabled, 'equip');
    showToast(`PRESET LOADED: ${pr.label}`);
    syncUrl(`preset/${key}`);
  }

  function toggleSfx() {
    sfxEnabled = !sfxEnabled;
    if (sfxEnabled) playSfx(true, 'equip');
    showToast(sfxEnabled ? 'WEBAUDIO SFX: ARMED' : 'WEBAUDIO SFX: MUTED');
  }

  function submitPing() {
    const name = pingName.trim();
    const email = pingEmail.trim();
    const msg = pingMsg.trim();
    if (!name || !email || !msg) return;
    const subject = `[${pingIntent}] from ${name}`;
    const formatted = `From: ${name} (${email})\nIntent: ${pingIntent}\n\n${msg}`;
    const mailto = `mailto:tyreepearson88@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(formatted)}`;
    pingStaged = { mailto, formatted };
    playSfx(sfxEnabled, 'equip');
  }

  function buildCmdEntries(): CmdEntry[] {
    const items: CmdEntry[] = [];
    (Object.entries(LOADOUT_PRESETS) as Array<[PresetKey, (typeof LOADOUT_PRESETS)[PresetKey]]>).forEach(([k, p]) => {
      items.push({ kind: 'PRESET', title: `Loadout: ${p.label}`, q: `preset ${k} ${p.label}`, run: () => applyPreset(k) });
    });
    PROJECTS_DATA.forEach((p) => {
      items.push({
        kind: 'PROJECT',
        title: p.title,
        q: `${p.title} ${p.domain} ${p.stack.join(' ')}`,
        run: () => {
          openDeck('projects');
          openDossier(p.id, 'schematic');
        }
      });
      items.push({
        kind: 'TRACE',
        title: `Live Trace: ${p.title}`,
        q: `trace live revoke tamper rls ${p.title}`,
        run: () => {
          openDeck('projects');
          openDossier(p.id, 'trace');
        }
      });
    });
    GIGS_DATA.forEach((g) => {
      items.push({
        kind: 'GIG',
        title: `${g.company} (${g.role})`,
        q: `experience gig job ${g.company} ${g.role}`,
        run: () => {
          currentGigId = g.id;
          openDeck('experience');
        }
      });
    });
    (Object.entries(SKILL_TREES) as Array<[AttrKey, (typeof SKILL_TREES)[AttrKey]]>).forEach(([attr, tree]) => {
      tree.nodes.forEach((n) => {
        items.push({
          kind: 'PERK',
          title: `${n.label} (${tree.name})`,
          q: `skill perk ${n.label} ${tree.name} ${n.desc}`,
          run: () => {
            currentAttr = attr;
            currentPerkId = n.id;
            openDeck('skills');
          }
        });
      });
    });
    ALL_CW_IMPLANTS.forEach((i) => {
      items.push({
        kind: 'BIO',
        title: i.name,
        q: `cyberware bio trait ${i.name} ${i.sysName} ${i.facetLabel}`,
        run: () => openCyberware(i.id)
      });
    });
    return items;
  }

  function computeCmdResults(all: CmdEntry[], query: string): CmdEntry[] {
    const q = query.trim().toLowerCase();
    return q ? all.filter((x) => `${x.title} ${x.q} ${x.kind}`.toLowerCase().includes(q)).slice(0, 18) : all.slice(0, 16);
  }

  function openCmdPalette() {
    cmdOpen = true;
    cmdQuery = '';
    cmdActiveIdx = 0;
    playSfx(sfxEnabled, 'click');
    setTimeout(() => cmdInputEl?.focus(), 20);
  }

  function closeCmdPalette() {
    cmdOpen = false;
  }

  function clickHex(code: string) {
    const next = new Set(hexHits);
    if (next.has(code)) next.delete(code);
    else next.add(code);
    hexHits = next;
    hexSeq = [...hexSeq, code];
    playSfx(sfxEnabled, 'tick');
    if (hexSeq.slice(-4).join('-') === '1C-55-BD-E9') {
      playSfx(sfxEnabled, 'equip');
      showToast('BREACH COMPLETE // 46 PERKS + 23 IMPLANTS');
      hexSeq = [];
      hexHits = new Set(['1C', '55', 'BD', 'E9']);
    }
  }

  function applyHash() {
    if (!browser) return;
    const raw = window.location.hash.replace(/^#/, '');
    if (!raw) return;
    const parts = raw.split('/');
    if (parts[0] === 'preset' && parts[1] in LOADOUT_PRESETS) {
      applyPreset(parts[1] as PresetKey);
      mode = 'deck';
    } else if (parts[0] === 'projects' && parts[1]) {
      mode = 'deck';
      currentHack = 'projects';
      openDossier(parts[1], parts[2] === 'trace' ? 'trace' : 'schematic');
    } else if (parts[0] === 'experience') {
      if (parts[1]) currentGigId = parts[1];
      mode = 'deck';
      currentHack = 'experience';
    } else if (parts[0] === 'skills') {
      if (parts[1] && parts[1] in SKILL_TREES) currentAttr = parts[1] as AttrKey;
      if (parts[2]) currentPerkId = parts[2];
      mode = 'deck';
      currentHack = 'skills';
    } else if (parts[0] === 'cyberware') {
      if (parts[1]) currentCwId = parts[1];
      mode = 'cyberware';
    } else if (parts[0] === 'deck' && parts[1] && parts[1] in HACK_VIEWS) {
      mode = 'deck';
      currentHack = parts[1] as HackKey;
    }
  }

  function handleKeydown(e: KeyboardEvent) {
    if (!browser) return;
    if (booting || document.querySelector('[data-boot]')) return;
    const k = e.key.toLowerCase();
    if ((e.metaKey || e.ctrlKey) && k === 'k') {
      e.preventDefault();
      if (cmdOpen) closeCmdPalette();
      else openCmdPalette();
      return;
    }
    const tag = (document.activeElement?.tagName || '').toUpperCase();
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;
    if (k === '/') {
      e.preventDefault();
      openCmdPalette();
      return;
    }
    if (k === 'escape') {
      closeCmdPalette();
      closeDossier();
      return;
    }
    if (k === 'm') toggleSfx();
    if (mode === 'start' && k === 'enter') {
      triggerDive('deck', 'profile');
      return;
    }
    if (mode === 'deck') {
      if (['1', '2', '3', '4', '5'].includes(k)) {
        const map: Record<string, HackKey> = { '1': 'profile', '2': 'projects', '3': 'experience', '4': 'skills', '5': 'ping' };
        openDeck(map[k]);
      } else if (k === '6') {
        openCyberware();
      } else if (currentHack === 'skills' && k === 'q') {
        cycleAttr(-1);
      } else if (currentHack === 'skills' && k === 'e') {
        cycleAttr(1);
      }
    }
  }

  function handleCmdKeydown(e: KeyboardEvent) {
    if (e.key === 'ArrowDown' && cmdResults.length) {
      e.preventDefault();
      cmdActiveIdx = (cmdActiveIdx + 1) % cmdResults.length;
    } else if (e.key === 'ArrowUp' && cmdResults.length) {
      e.preventDefault();
      cmdActiveIdx = (cmdActiveIdx - 1 + cmdResults.length) % cmdResults.length;
    } else if (e.key === 'Enter' && cmdResults[cmdActiveIdx]) {
      e.preventDefault();
      const picked = cmdResults[cmdActiveIdx];
      closeCmdPalette();
      playSfx(sfxEnabled, 'click');
      picked.run();
    } else if (e.key === 'Escape') {
      closeCmdPalette();
    }
  }

  onMount(() => {
    if (!browser) return;
    applyHash();
    syncVideos();

    const tickClock = () => {
      clockStr = new Date().toTimeString().slice(0, 8);
    };
    tickClock();
    clockTimer = setInterval(tickClock, 1000);

    const resizeFx = () => {
      if (!fxCanvas) return;
      fxCanvas.width = window.innerWidth;
      fxCanvas.height = window.innerHeight;
    };
    resizeFx();
    const onMove = (e: MouseEvent) => {
      fxMouseX = e.clientX / window.innerWidth;
      fxMouseY = e.clientY / window.innerHeight;
    };
    window.addEventListener('resize', resizeFx);
    window.addEventListener('mousemove', onMove);

    const particles = Array.from({ length: 68 }, (_, i) => ({
      x: Math.random() * 2 - 1,
      y: Math.random() * 2 - 1,
      z: Math.random(),
      red: i % 5 === 0
    }));

    const ctx = fxCanvas?.getContext('2d');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const loop = () => {
      if (mode === 'deck' && fxCanvas && ctx) {
        const w = fxCanvas.width;
        const h = fxCanvas.height;
        const cx = w * 0.5 + (fxMouseX - 0.5) * -90;
        const cy = h * 0.5 + (fxMouseY - 0.5) * -55;
        ctx.clearRect(0, 0, w, h);
        if (fxPulse > 0.01) {
          ctx.strokeStyle = `rgba(0, 240, 255, ${fxPulse * 0.55})`;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(w * 0.5, h * 0.5, (1 - fxPulse) * Math.max(w, h) * 0.65, 0, Math.PI * 2);
          ctx.stroke();
          fxPulse *= 0.92;
        }
        if (!reduced) {
          for (const p of particles) {
            p.z -= 0.0022;
            if (p.z <= 0.02) {
              p.z = 1;
              p.x = Math.random() * 2 - 1;
              p.y = Math.random() * 2 - 1;
            }
            const sx = cx + (p.x / p.z) * (w * 0.42);
            const sy = cy + (p.y / p.z) * (h * 0.42);
            if (sx < -20 || sx > w + 20 || sy < -20 || sy > h + 20) continue;
            const r = (1 - p.z) * 2.8 + 0.5;
            const al = (1 - p.z) * 0.55;
            ctx.fillStyle = p.red ? `rgba(255,0,60,${al})` : `rgba(0,240,255,${al})`;
            ctx.beginPath();
            ctx.arc(sx, sy, r, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        if (deckBodyEl && window.innerWidth > 860 && !reduced && !activeDossierId && !cmdOpen) {
          const tx = (fxMouseY - 0.5) * -1.4;
          const ty = (fxMouseX - 0.5) * 1.8;
          tiltX += (tx - tiltX) * 0.08;
          tiltY += (ty - tiltY) * 0.08;
          deckBodyEl.style.transform = `rotateX(${tiltX.toFixed(2)}deg) rotateY(${tiltY.toFixed(2)}deg)`;
        } else if (deckBodyEl) {
          deckBodyEl.style.transform = '';
        }
      }
      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);

    return () => {
      window.removeEventListener('resize', resizeFx);
      window.removeEventListener('mousemove', onMove);
    };
  });

  onDestroy(() => {
    if (browser && rafId) cancelAnimationFrame(rafId);
    if (clockTimer) clearInterval(clockTimer);
    if (toastTimer) clearTimeout(toastTimer);
    if (diveTimerA) clearTimeout(diveTimerA);
    if (diveTimerB) clearTimeout(diveTimerB);
  });
</script>

<svelte:window on:keydown={handleKeydown} />

<div class="cp-app">
  <!-- LOCKED BACKDROP STAGE -->
  <div class="stage" aria-hidden="true">
    <video
      bind:this={bgStartEl}
      class:active={mode === 'start'}
      src="/media/01-hero-breach-loop.mp4"
      loop
      muted
      playsinline
      preload="auto"
      poster="/media/01-hero-breach-glass.webp"
    ></video>
    <video
      bind:this={bgDeckEl}
      class:active={mode === 'deck'}
      src="/media/05-cyberspace-blackwall-loop.mp4"
      loop
      muted
      playsinline
      preload="auto"
      poster="/media/08-cyberspace-blackwall.webp"
    ></video>
  </div>
  <canvas bind:this={fxCanvas} class="cyberspace-fx" class:active={mode === 'deck'} aria-hidden="true"></canvas>
  <div class="stage-vignette" aria-hidden="true"></div>
  <div class="scanlines" aria-hidden="true"></div>

  <!-- NEURAL DIVE TRANSITION -->
  <div class="dive-overlay" class:diving aria-hidden="true">
    <div class="dive-tunnel"></div>
    <div class="dive-readout">
      BREACHING BLACKWALL // CYBERSPACE
      <small>ESTABLISHING NEURAL LINK · LOADING DECK</small>
    </div>
  </div>

  <!-- MODE 1: START SCREEN -->
  <section class="hud-layer" class:active={mode === 'start'} id="hud-start" aria-label="Tyree Pearson portfolio entrance">
    <div class="cp-top-hud" aria-hidden="true">
      <div><b>PATCH 2.026</b> // NIGHT_CITY_OS · AUSTIN_NODE</div>
      <div class="cp-right">NET_LINK: <b>ACTIVE</b> · BREACH: READY</div>
    </div>

    <div class="logo-wrap">
      <div class="glitch-stage">
        <img class="logo-img" src="/media/06-logo-cp77-yellow-red.webp" alt="Tyree Pearson 2026" />
        <img class="logo-glitch-slice red" src="/media/06-logo-cp77-yellow-red.webp" alt="" aria-hidden="true" />
        <img class="logo-glitch-slice cyan" src="/media/06-logo-cp77-yellow-red.webp" alt="" aria-hidden="true" />
      </div>
      <p class="hero-subtitle"><span>SOLUTIONS ARCHITECT</span> // FORWARD DEPLOYED AI ENGINEER · AUSTIN, TX</p>
    </div>

    <div class="enter-card">
      <button class="enter-btn" type="button" on:click={() => triggerDive('deck', 'profile')}>
        <span class="enter-btn-title">
          <span>ENTER THE PORTFOLIO</span>
          <span>→</span>
        </span>
      </button>
      <div class="enter-tags">
        <a class="enter-tag" href="/">← Main menu</a>
        <button type="button" class="enter-tag" on:click={() => triggerDive('deck', 'profile')}>Profile</button>
        <button type="button" class="enter-tag" on:click={() => triggerDive('deck', 'projects')}>Projects</button>
        <button type="button" class="enter-tag" on:click={() => triggerDive('deck', 'experience')}>Experience</button>
        <button type="button" class="enter-tag" on:click={() => triggerDive('deck', 'skills')}>Skills</button>
        <button type="button" class="enter-tag" on:click={() => triggerDive('deck', 'ping')}>Ping</button>
        <button type="button" class="enter-tag bio" on:click={() => triggerDive('cyberware')}>Cyberware</button>
      </div>
    </div>

    <div class="start-copy">© 2026 TYREE PEARSON · TEMPERED LABS · AUSTIN, TX</div>
  </section>

  <!-- MODE 2: MAIN CYBERDECK -->
  <section class="hud-layer" class:active={mode === 'deck'} id="hud-deck" aria-label="Main cyberdeck interface">
    <header class="deck-header">
      <div class="deck-left-controls">
        <button class="jackout-btn" type="button" on:click={() => triggerDive('start')}>← JACK OUT</button>
        <div class="deck-clock">{clockStr}</div>
      </div>

      <div class="deck-ram" aria-label="Cyberdeck RAM allocation">
        <span>CYBERDECK RAM</span>
        <div class="ram-cells" aria-hidden="true">
          {#each Array(12) as _, i}
            <span class="ram-cell" class:on={i < activeHackView.ram && !(activeHackView.ram >= 6 && i >= 4)} class:warn={i < activeHackView.ram && activeHackView.ram >= 6 && i >= 4}></span>
          {/each}
        </div>
        <span>{activeHackView.ram}/12</span>
      </div>

      <div class="hdr-utils">
        <div class="preset-group" aria-label="Role loadout presets">
          <button type="button" class="preset-btn" class:active={currentPreset === 'all'} on:click={() => applyPreset('all')}>ALL</button>
          <button type="button" class="preset-btn" class:active={currentPreset === 'fde'} on:click={() => applyPreset('fde')}>FDE/AI</button>
          <button type="button" class="preset-btn" class:active={currentPreset === 'sa'} on:click={() => applyPreset('sa')}>CLOUD/SEC</button>
          <button type="button" class="preset-btn" class:active={currentPreset === 'founder'} on:click={() => applyPreset('founder')}>FOUNDER/3D</button>
        </div>
        <button type="button" class="util-btn" on:click={openCmdPalette} title="Open Command Palette (⌘K or /)">⌘K</button>
        <button type="button" class="util-btn" on:click={() => copyText(browser ? window.location.href : '', 'DEEP LINK COPIED ✓')}>LINK</button>
        <button type="button" class="util-btn" class:on={sfxEnabled} on:click={toggleSfx}>{sfxEnabled ? 'SFX: ON' : 'SFX: OFF'}</button>
        <button type="button" class="cw-jump-btn" on:click={() => openCyberware()}>BIO ↗</button>
      </div>
    </header>

    <div class="deck-body" bind:this={deckBodyEl}>
      <aside class="deck-rail" aria-label="Cyberdeck quickhacks">
        <div class="rail-label">AVAILABLE QUICKHACKS <span>LIVE</span></div>
        <button type="button" class="hack-item" class:selected={currentHack === 'profile'} on:click={() => openDeck('profile')}>
          <div>PROFILE<small>WHOAMI</small></div><span>+2</span>
        </button>
        <button type="button" class="hack-item" class:selected={currentHack === 'projects'} on:click={() => openDeck('projects')}>
          <div>PROJECTS<small>LS -LA · 8 NODES</small></div><span>+5</span>
        </button>
        <button type="button" class="hack-item" class:selected={currentHack === 'experience'} on:click={() => openDeck('experience')}>
          <div>EXPERIENCE<small>HISTORY</small></div><span>+6</span>
        </button>
        <button type="button" class="hack-item" class:selected={currentHack === 'skills'} on:click={() => openDeck('skills')}>
          <div>SKILLS<small>PERK TREE · {totalPerks}</small></div><span>+3</span>
        </button>
        <button type="button" class="hack-item" class:selected={currentHack === 'ping'} on:click={() => openDeck('ping')}>
          <div>PING<small>TELNET</small></div><span>+1</span>
        </button>
        <button type="button" class="hack-item bio" on:click={() => openCyberware()}>
          <div>CYBERWARE<small>WHO I AM · 23</small></div><span>BIO</span>
        </button>
      </aside>

      <main class="deck-content" class:skills-mode={currentHack === 'skills'} class:dossier-open={!!activeDossier}>
        <div class="panel-top">
          <h2>{activeHackView.title}</h2>
          <span class="panel-chip">{activeHackView.chip}</span>
        </div>
        {#if activeHackView.lead}
          <p class="deck-lead">{activeHackView.lead}</p>
        {/if}

        {#if currentHack === 'profile'}
          <div class="kiroshi-grid">
            <div class="kiroshi-box">
              <img src="/media/11-profile-kiroshi.webp" alt="Tyree Pearson portrait" class="kiroshi-img" class:filtered={kiroshiFiltered} />
              <div class="kiroshi-reticle" aria-hidden="true"></div>
              <div class="kiroshi-scanbar" aria-hidden="true"></div>
              <span class="kiroshi-badge">SCAN // VERIFIED</span>
              <button type="button" class="kiroshi-toggle" on:click={() => { kiroshiFiltered = !kiroshiFiltered; playSfx(sfxEnabled, 'tick'); }}>
                {kiroshiFiltered ? 'OPTIC: KIROSHI' : 'OPTIC: RAW'}
              </button>
            </div>
            <div class="kiroshi-info">
              <div class="spec-table">
                <div class="spec-cell"><span>IDENTITY</span><b>TYREE PEARSON · AUSTIN, TX</b></div>
                <div class="spec-cell"><span>ROLES HELD</span><b>SOLUTIONS ARCHITECT · TPM · CTO</b></div>
                <div class="spec-cell"><span>FOCUS</span><b>CLOUD SECURITY, IDENTITY &amp; AI</b></div>
                <div class="spec-cell"><span>2026 FOOTPRINT</span><b>7 YRS · 8 BUILDS · {totalPerks} PERKS</b></div>
              </div>
              <p class="kiroshi-bio">
                I'm an Austin-based tool tinkerer. I like picking up whatever AI tool just dropped, figuring out where it actually helps, and pushing the work into production. Most of my career comes down to two things: clear ownership and being able to point at what I built.
              </p>
              <div class="kiroshi-actions">
                <button type="button" class="k-act primary" on:click={() => copyText('tyreepearson88@gmail.com', 'COPIED: tyreepearson88@gmail.com')}>COPY EMAIL</button>
                <button type="button" class="k-act" on:click={() => openDeck('projects')}>8 PROJECTS →</button>
                <button type="button" class="k-act" on:click={() => openDeck('skills')}>SKILL TREE →</button>
                <button type="button" class="k-act" on:click={() => openCyberware()}>RIPPERDOC BIO →</button>
              </div>
              <div class="deck-cards compact">
                <button type="button" class="deck-card clickable" on:click={() => { currentProjFilter = 'civic-consumer'; openDeck('projects'); }}>
                  <h3>CONSUMER &amp; CIVIC</h3>
                  <p>Guessers (play-token PWA, 30-50 beta users) and Pennie (Austin civic workspace succeeding Penhole, 2,000+ users).</p>
                  <div class="meta">FILTER 2 NODES →</div>
                </button>
                <button type="button" class="deck-card clickable" on:click={() => openDossier('ephemeral-agents', 'trace')}>
                  <h3>AGENT SECURITY</h3>
                  <p>Ephemeral Agents: short-lived grants, Unix socket PID/UID checks, and mid-session revocation.</p>
                  <div class="meta">OPEN LIVE TRACE →</div>
                </button>
                <button type="button" class="deck-card clickable" on:click={() => { currentProjFilter = 'agent-security'; openDeck('projects'); }}>
                  <h3>REGULATED AI</h3>
                  <p>PatientLXA (AWS BAA analytical diff) and RuleShift (cited HIPAA / SOC 2 readiness console).</p>
                  <div class="meta">FILTER 3 NODES →</div>
                </button>
                <button type="button" class="deck-card clickable" on:click={() => { currentProjFilter = 'rust-3d'; openDeck('projects'); }}>
                  <h3>RUST, MAC &amp; 3D</h3>
                  <p>Tempered Labs (46-clip 3D site), Home Engine v3 (Rust SHA-256 CLI), and Inventory (Tauri 2).</p>
                  <div class="meta">FILTER 3 NODES →</div>
                </button>
              </div>
            </div>
          </div>

        {:else if currentHack === 'projects'}
          <div class="proj-filters">
            <button type="button" class="proj-filter-btn" class:active={currentProjFilter === 'all'} on:click={() => { currentProjFilter = 'all'; playSfx(sfxEnabled, 'tick'); }}>ALL NODES [8]</button>
            <button type="button" class="proj-filter-btn" class:active={currentProjFilter === 'civic-consumer'} on:click={() => { currentProjFilter = 'civic-consumer'; playSfx(sfxEnabled, 'tick'); }}>CONSUMER &amp; CIVIC [2]</button>
            <button type="button" class="proj-filter-btn" class:active={currentProjFilter === 'agent-security'} on:click={() => { currentProjFilter = 'agent-security'; playSfx(sfxEnabled, 'tick'); }}>AGENT SECURITY &amp; AI [3]</button>
            <button type="button" class="proj-filter-btn" class:active={currentProjFilter === 'rust-3d'} on:click={() => { currentProjFilter = 'rust-3d'; playSfx(sfxEnabled, 'tick'); }}>RUST, MAC &amp; 3D [3]</button>
          </div>
          <div class="proj-grid">
            {#each filteredProjects as p (p.id)}
              <button type="button" class="proj-card" on:click={() => openDossier(p.id, 'schematic')}>
                <div class="proj-thumb">
                  <img src={p.img} alt="{p.title} preview" />
                  <span class="proj-badge">{p.badge}</span>
                  <span class="proj-domain">{p.domain}</span>
                </div>
                <div class="proj-body">
                  <h3 class="proj-title">{p.title}</h3>
                  <p class="proj-summary">{p.summary}</p>
                  <div class="proj-tags">
                    {#each p.stack.slice(0, 4) as t}
                      <span class="proj-tag">{t}</span>
                    {/each}
                  </div>
                  <div class="proj-footer"><span>NODE // {p.id.toUpperCase()}</span><span>INSPECT DOSSIER →</span></div>
                </div>
              </button>
            {/each}
          </div>

        {:else if currentHack === 'experience'}
          <div class="journal-grid">
            <div class="gig-list">
              {#each GIGS_DATA as g (g.id)}
                <button type="button" class="gig-item" class:active={g.id === activeGig.id} on:click={() => { currentGigId = g.id; playSfx(sfxEnabled, 'click'); syncUrl(`experience/${g.id}`); }}>
                  <div class="gig-top">
                    <span class="gig-name">{g.company}</span>
                    <span class="gig-state {g.statusCls}">{g.status}</span>
                  </div>
                  <div class="gig-dates">{g.dates}</div>
                  <div class="gig-role">{g.role}</div>
                </button>
              {/each}
            </div>
            <article class="gig-detail">
              <div>
                <div class="gd-title">{activeGig.company}</div>
                <div class="gd-meta">{activeGig.status} · {activeGig.dates} · {activeGig.role.toUpperCase()}</div>
              </div>
              <p class="gd-scope">{activeGig.scope}</p>
              <div class="dossier-sec-label">VERIFIED OBJECTIVES</div>
              <ul class="gd-obj-list">
                {#each activeGig.objectives as obj}
                  <li>{obj}</li>
                {/each}
              </ul>
              <div class="dossier-sec-label">UNLOCKED BUILDS, PERKS &amp; TRAITS</div>
              <div class="cwd-links">
                {#each activeGig.projects as pid}
                  {@const pr = PROJECTS_DATA.find((x) => x.id === pid)}
                  {#if pr}
                    <button type="button" class="cwd-chip" on:click={() => { openDeck('projects'); openDossier(pr.id); }}>▸ {pr.title}</button>
                  {/if}
                {/each}
                <button type="button" class="cwd-chip perk" on:click={() => { currentAttr = activeGig.perk.attr; currentPerkId = activeGig.perk.perkId; openDeck('skills'); }}>
                  ↗ PERK: {activeGig.perk.label}
                </button>
                <button type="button" class="cwd-chip perk" on:click={() => openCyberware(activeGig.cw)}>
                  ↗ CYBERWARE TRAIT
                </button>
              </div>
            </article>
          </div>

        {:else if currentHack === 'skills'}
          <div class="cp-skilltree-shell">
            <div class="cp-attr-bar">
              <div class="cp-stat-cluster">
                <span class="lvl">56 LEVEL</span>
                <span class="cred">50 STREET CRED</span>
              </div>
              <div class="cp-attr-switcher">
                <button type="button" class="cp-keycap" on:click={() => cycleAttr(-1)} title="Previous Attribute [Q]">Q</button>
                {#each ATTR_ORDER as ak}
                  <button type="button" class="cp-attr-tab" class:active={ak === currentAttr} on:click={() => selectAttr(ak)}>
                    {SKILL_TREES[ak].name}<b>{SKILL_TREES[ak].level}</b>
                  </button>
                {/each}
                <button type="button" class="cp-keycap" on:click={() => cycleAttr(1)} title="Next Attribute [E]">E</button>
              </div>
              <div class="cp-stat-cluster">
                <span class="pts">{totalPerks} / {totalPerks} PERK POINTS</span>
              </div>
            </div>

            <div class="cp-tree-workspace">
              <div class="cp-tree-canvas">
                <div class="cp-tier-band legend" style="top:14%;"><span class="cp-tier-label">LEGEND</span></div>
                <div class="cp-tier-band" style="top:38%;"><span class="cp-tier-label">PHENOM</span></div>
                <div class="cp-tier-band" style="top:63%;"><span class="cp-tier-label">PRO</span></div>
                <div class="cp-tier-band" style="top:86%;"><span class="cp-tier-label">ROOKIE</span></div>

                <svg class="cp-pcb-svg" viewBox="0 0 1000 600" preserveAspectRatio="none" aria-hidden="true">
                  {#each activeTree.edges as [fromId, toId, primary], idx}
                    {@const a = activeTree.nodes.find((n) => n.id === fromId)}
                    {@const b = activeTree.nodes.find((n) => n.id === toId)}
                    {#if a && b}
                      {@const d = chamferedBus(a.x, a.y, b.x, b.y)}
                      <path class="trace-sub" {d} transform="translate(3,3)" />
                      <path
                        class="cp-edge"
                        class:trace-active-gold={connectedEdgeIndices.has(idx) && primary}
                        class:trace-active={connectedEdgeIndices.has(idx) && !primary}
                        class:trace-gold={!connectedEdgeIndices.has(idx) && primary}
                        class:trace-bg={!connectedEdgeIndices.has(idx) && !primary}
                        {d}
                      />
                    {/if}
                  {/each}
                </svg>

                {#each activeTree.nodes as n (n.id)}
                  <button
                    type="button"
                    class="cp-perk {n.kind}"
                    class:accent-red={n.accent === 'red'}
                    class:selected={n.id === activePerk.id}
                    style="left:{n.x}%;top:{n.y}%;"
                    on:click={() => selectPerk(n.id)}
                    on:mouseenter={() => selectPerk(n.id)}
                    aria-label="{n.label} ({n.rank})"
                  >
                    <span class="cp-perk-frame">
                      <svg viewBox="0 0 24 24" aria-hidden="true">{@html SVG_GLYPHS[n.glyph] || SVG_GLYPHS.chip}</svg>
                      <span class="cp-perk-pips">
                        {#each Array(n.pips || 1) as _}
                          <span class="cp-pip"></span>
                        {/each}
                      </span>
                    </span>
                    <span class="cp-perk-rank">{n.rank}</span>
                    <span class="cp-perk-name">{n.label}</span>
                  </button>
                {/each}
              </div>

              <aside class="cp-perk-inspector">
                <div class="insp-meta">
                  <span>{activePerk.code}</span>
                  <span class="insp-tier">{activePerk.tier.toUpperCase()} · {activePerk.rank}</span>
                </div>
                <div class="insp-head">
                  <div class="insp-icon-box">
                    <svg viewBox="0 0 24 24" aria-hidden="true">{@html SVG_GLYPHS[activePerk.glyph] || SVG_GLYPHS.chip}</svg>
                  </div>
                  <div>
                    <div class="insp-title">{activePerk.label}</div>
                    <div class="insp-req">REQ: {activeTree.name} {activeTree.level} · MASTERED</div>
                  </div>
                </div>
                <p class="insp-desc">{activePerk.desc}</p>
                <div class="insp-ranks">
                  {#each activePerk.ranks as r}
                    {@const idx = r.indexOf(': ')}
                    <div class="insp-rank-row"><b>{r.slice(0, idx + 1)}</b> {r.slice(idx + 2)}</div>
                  {/each}
                </div>
                <div class="insp-label">PROVEN IN DEPLOYMENTS</div>
                <div class="insp-projects">
                  {#each activePerk.projects as pid}
                    {@const pr = PROJECTS_DATA.find((x) => x.id === pid)}
                    {#if pr}
                      <button type="button" class="insp-proj-chip" on:click={() => openDossier(pr.id)}>▸ {pr.title}</button>
                    {/if}
                  {/each}
                </div>
                <div class="cp-prog-box">
                  <div class="cp-prog-top"><span>{activeTree.name} PROGRESSION</span><b>{activeTree.xp} XP</b></div>
                  <div class="cp-prog-track"><div class="cp-prog-fill"></div></div>
                  <div class="cp-rewards">
                    {#each [1, 2, 3, 4, 5] as num}
                      <div class="cp-reward-cell">{num}</div>
                    {/each}
                  </div>
                </div>
              </aside>
            </div>
          </div>

        {:else if currentHack === 'ping'}
          <div class="ping-grid">
            <div class="ping-card">
              <div class="dossier-sec-label">DIRECT CHANNELS · REPLY &lt; 24H</div>
              <div class="ping-row">
                <span>tyreepearson88@gmail.com</span>
                <button type="button" class="ping-copy-btn" on:click={() => copyText('tyreepearson88@gmail.com', 'COPIED: tyreepearson88@gmail.com')}>COPY</button>
              </div>
              <div class="ping-row">
                <span>tyree@temperedlabs.io</span>
                <button type="button" class="ping-copy-btn" on:click={() => copyText('tyree@temperedlabs.io', 'COPIED: tyree@temperedlabs.io')}>COPY</button>
              </div>
              <div class="dossier-sec-label">VERIFIED PROFILES</div>
              <div class="dossier-links">
                <a class="dossier-link secondary" href="https://www.linkedin.com/in/tyreepearson/" target="_blank" rel="noopener noreferrer">LINKEDIN ↗</a>
                <a class="dossier-link secondary" href="https://github.com/tyree88" target="_blank" rel="noopener noreferrer">GITHUB ↗</a>
                <a class="dossier-link" href="https://temperedlabs.io/" target="_blank" rel="noopener noreferrer">TEMPEREDLABS.IO ↗</a>
              </div>
              <div class="spec-cell push-bottom"><span>AVAILABILITY</span><b>OPEN TO FDE / SA / AI ARCH ROLES · AUSTIN TX</b></div>
            </div>

            <form class="ping-card" on:submit|preventDefault={submitPing}>
              <div class="dossier-sec-label">SELECT INTENT</div>
              <div class="ping-intents">
                {#each ['FDE / SOLUTIONS ROLE', 'AI & SECURITY AUDIT', 'PRODUCT / STUDIO COLLAB'] as intent}
                  <button type="button" class="intent-chip" class:active={pingIntent === intent} on:click={() => { pingIntent = intent; playSfx(sfxEnabled, 'tick'); }}>
                    {intent}
                  </button>
                {/each}
              </div>
              <div class="ping-field">
                <label for="ping-name">YOUR HANDLE</label>
                <input class="ping-input" id="ping-name" bind:value={pingName} placeholder="Name or team" required />
              </div>
              <div class="ping-field">
                <label for="ping-email">RETURN CHANNEL</label>
                <input class="ping-input" id="ping-email" type="email" bind:value={pingEmail} placeholder="you@company.com" required />
              </div>
              <div class="ping-field">
                <label for="ping-msg">MESSAGE PACKET</label>
                <textarea class="ping-textarea" id="ping-msg" rows="3" bind:value={pingMsg} placeholder="Role, audit scope, or idea..." required></textarea>
              </div>
              <div class="ping-submit-row">
                <span class="ping-bytes">PKT: {pingMsg.length} BYTES · MAILTO + COPY</span>
                <button type="submit" class="k-act primary">STAGE &amp; LAUNCH UPLINK ↗</button>
              </div>
              {#if pingStaged}
                <div class="ping-status">
                  <div><strong>UPLINK STAGED ✓</strong> Launch your mail client or copy the formatted packet below.</div>
                  <div class="dossier-links">
                    <a class="dossier-link" href={pingStaged.mailto}>OPEN MAIL CLIENT ↗</a>
                    <button type="button" class="k-act" on:click={() => copyText(pingStaged?.formatted || '', 'MESSAGE PACKET COPIED ✓')}>COPY FORMATTED PACKET</button>
                  </div>
                </div>
              {/if}
            </form>
          </div>
        {/if}

        <!-- PROJECT DOSSIER MODAL -->
        {#if activeDossier}
          {@const dState = traceState[activeDossier.id] || {}}
          <div class="dossier-overlay open" role="dialog" aria-modal="true" aria-label="{activeDossier.title} dossier">
            <div class="dossier-topbar">
              <span class="dossier-topbar-lbl">PROJECT DOSSIER // VERIFIED DEPLOYMENT</span>
              <button type="button" class="dossier-close" on:click={closeDossier}>← CLOSE DOSSIER [ESC]</button>
            </div>
            <div class="dossier-grid">
              <div>
                <div class="dossier-tabs">
                  <button type="button" class="dossier-tab" class:active={activeDossierTab === 'schematic'} on:click={() => openDossier(activeDossier.id, 'schematic')}>01 // SCHEMATIC</button>
                  <button type="button" class="dossier-tab" class:active={activeDossierTab === 'trace'} on:click={() => openDossier(activeDossier.id, 'trace')}>02 // LIVE TRACE ⚡</button>
                </div>

                {#if activeDossierTab === 'schematic'}
                  <div class="dossier-media"><img src={activeDossier.img} alt="{activeDossier.title} schematic preview" /></div>
                {:else if activeDossier.id === 'ephemeral-agents'}
                  <div class="trace-box">
                    <div class="trace-head"><span>TRACE // UNIX SOCKET PID/UID GATE</span><span class="trace-badge" class:alert={dState.revoked}>{dState.revoked ? 'REVOKED · BLOCKED' : 'AUTHORIZED · TTL 42s'}</span></div>
                    <div class="trace-nodes">
                      <div class="trace-node ok"><b>WORKER 01 (READ)</b>PID 4821 · SCOPE: READ</div>
                      <div class="trace-node" class:bad={dState.revoked} class:ok={!dState.revoked}><b>PRE-RELEASE GATE</b>{dState.revoked ? 'DENIED · GRANT PULLED' : 'PASS · TOKEN VALID'}</div>
                      <div class="trace-node" class:bad={dState.revoked} class:ok={!dState.revoked}><b>WORKER 02 (WRITE)</b>{dState.revoked ? 'KILLED MID-SESSION' : 'STANDBY · MTLS OK'}</div>
                    </div>
                    <div class="trace-log">{@html dState.revoked ? '&gt; [GATE] grant_id=eg_9f2a REVOKED<br>&gt; [CHECK] pre-release hook blocked 1 pending write<br>&gt; [EXIT] zero bytes released after kill switch' : '&gt; [AUTH] SPIFFE workload identity verified via local socket<br>&gt; [CHECK] dual pre-read &amp; pre-release gates active'}</div>
                    <div class="trace-controls"><button type="button" class="trace-btn" on:click={() => toggleTraceFlag('ephemeral-agents', 'revoked', 'alert')}>{dState.revoked ? 'RESTORE TASK GRANT' : 'TRIGGER MID-SESSION REVOCATION'}</button></div>
                  </div>
                {:else if activeDossier.id === 'home-engine'}
                  <div class="trace-box">
                    <div class="trace-head"><span>TRACE // SHA-256 HASH-CHAINED LEDGER</span><span class="trace-badge" class:alert={dState.tampered}>{dState.tampered ? 'CHAIN BROKEN @ #02' : 'PARITY: VERIFIED'}</span></div>
                    <div class="trace-nodes">
                      <div class="trace-node ok"><b>BLK #01</b>a4f2..81c0 ✓</div>
                      <div class="trace-node" class:bad={dState.tampered} class:ok={!dState.tampered}><b>BLK #02</b>{dState.tampered ? 'f000..DEAD ✕' : '9b7c..14d2 ✓'}</div>
                      <div class="trace-node" class:bad={dState.tampered} class:ok={!dState.tampered}><b>BLK #03</b>{dState.tampered ? 'PREV MISMATCH' : '3e11..c8a7 ✓'}</div>
                    </div>
                    <div class="trace-log">{@html dState.tampered ? '&gt; [ERR] block #02 digest altered in SQLite ledger<br>&gt; [ERR] block #03 prev_hash check FAILED<br>&gt; [ORACLE] parity diverged vs TypeScript reference' : '&gt; [OK] he verify-chain: 3/3 hashes valid<br>&gt; [ORACLE] byte-exact match with TS reference'}</div>
                    <div class="trace-controls"><button type="button" class="trace-btn" on:click={() => toggleTraceFlag('home-engine', 'tampered', 'alert')}>{dState.tampered ? 'REBUILD CLEAN CHAIN' : 'TAMPER BLOCK #02'}</button></div>
                  </div>
                {:else if activeDossier.id === 'patientlxa'}
                  <div class="trace-box">
                    <div class="trace-head"><span>TRACE // SYNTHETIC ANALYTICAL DIFF (NO PHI)</span><span class="trace-badge" class:warn={!dState.checked}>{dState.checked ? 'CI GATES: PASS' : 'READY FOR SCAN'}</span></div>
                    <div class="trace-nodes">
                      <div class="trace-node ok"><b>SYNTHETIC FIELD A</b>consistent with criteria</div>
                      <div class="trace-node"><b>SYNTHETIC FIELD B</b>gap identified (missing lab)</div>
                      <div class="trace-node"><b>SYNTHETIC FIELD C</b>partial data (date range)</div>
                    </div>
                    <div class="trace-log">{@html dState.checked ? '&gt; [phi:grep] PASS · 0 identifiers in logs or payloads<br>&gt; [vocab:check] PASS · analytical terms only<br>&gt; [allowlist] PASS · AWS BAA egress locked' : '&gt; Click below to run the automated PHI, vocabulary, and outbound-allowlist CI checks.'}</div>
                    <div class="trace-controls"><button type="button" class="trace-btn alt" on:click={() => toggleTraceFlag('patientlxa', 'checked', 'equip')}>{dState.checked ? 'RESET CI VIEW' : 'RUN PHI & VOCAB CI GATES'}</button></div>
                  </div>
                {:else if activeDossier.id === 'ruleshift'}
                  <div class="trace-box">
                    <div class="trace-head"><span>TRACE // LANGGRAPH REFUSAL &amp; CITATION</span><span class="trace-badge" class:alert={dState.blocked}>{dState.blocked ? 'REFUSED · CROSS-ORG' : 'CITED · HUMAN GATE'}</span></div>
                    <div class="trace-nodes">
                      <div class="trace-node ok"><b>ORG_A VECTOR DB</b>3 cited sources</div>
                      <div class="trace-node" class:bad={dState.blocked} class:ok={!dState.blocked}><b>MCP POLICY</b>{dState.blocked ? 'BLOCKED ORG_B READ' : 'SCOPED TO ORG_A'}</div>
                      <div class="trace-node"><b>HUMAN REVIEW</b>pending sign-off</div>
                    </div>
                    <div class="trace-log">{@html dState.blocked ? '&gt; [REFUSAL] query requested tenant=org_b from org_a session<br>&gt; [MCP] tool denied before vector lookup<br>&gt; [AUDIT] logged event without data leak' : '&gt; [CITE] control CC6.1 matched to doc_rev4.pdf#p12<br>&gt; [STATE] status unchanged until human confirms'}</div>
                    <div class="trace-controls"><button type="button" class="trace-btn" on:click={() => toggleTraceFlag('ruleshift', 'blocked', 'alert')}>{dState.blocked ? 'RETURN TO ORG_A' : 'TEST CROSS-ORG QUERY'}</button></div>
                  </div>
                {:else if activeDossier.id === 'guessers'}
                  <div class="trace-box">
                    <div class="trace-head"><span>TRACE // PLAY-TOKEN POOL &amp; RLS</span><span class="trace-badge" class:alert={dState.rls}>{dState.rls ? 'RLS BLOCKED · 0 ROWS' : 'POOL LOCKED · PLAY'}</span></div>
                    <div class="trace-nodes">
                      <div class="trace-node ok"><b>GROUP POOL</b>12 friends · 0 real money</div>
                      <div class="trace-node" class:bad={dState.rls} class:ok={!dState.rls}><b>CONSENT POLICY</b>{dState.rls ? 'blocked_user DENIED' : 'member_read OK'}</div>
                      <div class="trace-node"><b>PLAYWRIGHT</b>mobile + desk pass</div>
                    </div>
                    <div class="trace-log">{@html dState.rls ? '&gt; [SQL] SELECT picks WHERE pool=private AS blocked_user<br>&gt; [RLS] policy rejected row access (0 rows returned)<br>&gt; [SAFE] block list enforced at Postgres layer' : '&gt; [POOL] countdown hit 00:00 · picks locked atomically<br>&gt; [AUTH] Google Workspace OAuth session active'}</div>
                    <div class="trace-controls"><button type="button" class="trace-btn" on:click={() => toggleTraceFlag('guessers', 'rls', 'alert')}>{dState.rls ? 'RESET TO MEMBER' : 'TEST BLOCKED USER RLS'}</button></div>
                  </div>
                {:else if activeDossier.id === 'pennie'}
                  <div class="trace-box">
                    <div class="trace-head"><span>TRACE // AUSTIN CIVIC MCP ADAPTER</span><span class="trace-badge">{dState.queried ? '3 FILINGS CITED' : 'LOCAL POSTGRES 17'}</span></div>
                    <div class="trace-nodes">
                      <div class="trace-node ok"><b>CITY AGENDA</b>Item #42 parsed</div>
                      <div class="trace-node ok"><b>GIS PARCEL</b>District 9 bounds</div>
                      <div class="trace-node" class:ok={dState.queried}><b>BYOA MCP</b>{dState.queried ? 'local JSON returned' : 'ready for query'}</div>
                    </div>
                    <div class="trace-log">{@html dState.queried ? '&gt; [MCP] fetch_zoning_packets(district=9)<br>&gt; [RESULT] 3 primary filings returned with PDF page links<br>&gt; [ORIGIN] Penhole 2,000+ user lineage' : '&gt; Local-first Austin workspace ready. Run the MCP adapter trace to inspect cited parcel filings.'}</div>
                    <div class="trace-controls"><button type="button" class="trace-btn alt" on:click={() => toggleTraceFlag('pennie', 'queried', 'equip')}>{dState.queried ? 'CLEAR QUERY' : 'QUERY LOCAL MCP ADAPTER'}</button></div>
                  </div>
                {:else if activeDossier.id === 'tempered-labs'}
                  {@const frame = dState.frame ?? 24}
                  {@const clip = Math.min(46, Math.max(1, Math.round((frame / 100) * 46)))}
                  <div class="trace-box">
                    <div class="trace-head"><span>TRACE // 46-CLIP 24FPS SCRUB ENGINE</span><span class="trace-badge">CLIP {String(clip).padStart(2, '0')} / 46</span></div>
                    <div class="trace-nodes">
                      <div class="trace-node ok"><b>ENGINE</b>~1,700-line vanilla JS</div>
                      <div class="trace-node ok"><b>CODEC</b>Blender / KTX2 24fps</div>
                      <div class="trace-node"><b>SCROLL POS</b>{frame}% scrubbed</div>
                    </div>
                    <div class="trace-log">&gt; [SCRUB] target_clip=diorama_{String(clip).padStart(2, '0')}.ktx2<br>&gt; [FRAME] {Math.round(clip * 24)} decoded · 0 layout shifts</div>
                    <div class="trace-controls">
                      <span class="scrub-lbl">SCRUB:</span>
                      <input type="range" min="0" max="100" value={frame} on:input={(e) => setScrubFrame('tempered-labs', Number((e.currentTarget as HTMLInputElement).value))} class="scrub-range" />
                    </div>
                  </div>
                {:else}
                  <div class="trace-box">
                    <div class="trace-head"><span>TRACE // TAURI 2 + PYTHON SIDECAR</span><span class="trace-badge" class:warn={dState.killed}>{dState.killed ? 'RECOVERED · 0 LOST' : 'LOCAL SQLITE SYNC'}</span></div>
                    <div class="trace-nodes">
                      <div class="trace-node ok"><b>RUST CORE</b>Keychain auth OK</div>
                      <div class="trace-node" class:bad={dState.killed} class:ok={!dState.killed}><b>PY 3.12 SIDECAR</b>{dState.killed ? 'SIGKILL → RESTART' : 'JSON-lines alive'}</div>
                      <div class="trace-node ok"><b>SOAK TEST</b>10m offline PASS</div>
                    </div>
                    <div class="trace-log">{@html dState.killed ? '&gt; [OS] sent SIGKILL mid-transaction to Python sidecar<br>&gt; [SQLITE] WAL journal replayed cleanly · 0 rows lost<br>&gt; [SUPERVISOR] sidecar respawned in 140ms' : '&gt; Native Apple Silicon desktop app running offline-first SQLite ledger.'}</div>
                    <div class="trace-controls"><button type="button" class="trace-btn" on:click={() => toggleTraceFlag('inventory', 'killed', 'alert')}>{dState.killed ? 'RESET SIDECAR' : 'SEND SIGKILL TO SIDECAR'}</button></div>
                  </div>
                {/if}

                <div class="dossier-links">
                  <a class="dossier-link" href={activeDossier.url} target="_blank" rel="noopener noreferrer">LAUNCH {activeDossier.domain.toUpperCase()} ↗</a>
                  {#if activeDossier.secondaryUrl}
                    <a class="dossier-link secondary" href={activeDossier.secondaryUrl} target="_blank" rel="noopener noreferrer">{activeDossier.secondaryLabel} ↗</a>
                  {/if}
                </div>
              </div>

              <div class="dossier-info">
                <h3>{activeDossier.title}</h3>
                <div class="dossier-sub">{activeDossier.badge} · {activeDossier.domain.toUpperCase()}</div>
                <p>{activeDossier.summary}</p>
                <div class="dossier-sec-label">WHAT TYREE OWNED</div>
                <ul class="dossier-bullets">
                  {#each activeDossier.ownership as b}
                    <li>{b}</li>
                  {/each}
                </ul>
                <div class="dossier-sec-label">STACK</div>
                <div class="proj-tags">
                  {#each activeDossier.stack as t}
                    <span class="proj-tag">{t}</span>
                  {/each}
                </div>
                <div class="dossier-sec-label">LINKED SKILL PERKS</div>
                <div class="linked-chips">
                  {#each activeDossier.linkedPerks as lp}
                    <button type="button" class="linked-chip" on:click={() => { closeDossier(); currentAttr = lp.attr; currentPerkId = lp.perkId; openDeck('skills'); }}>
                      ↗ {lp.label}
                    </button>
                  {/each}
                </div>
              </div>
            </div>
          </div>
        {/if}
      </main>
    </div>
  </section>

  <!-- MODE 3: RIPPERDOC CYBERWARE (/MY-LIFE) -->
  <section class="hud-layer" class:active={mode === 'cyberware'} id="hud-cyberware" aria-label="Cyberware composable personality loadout">
    <header class="cw-topbar">
      <div class="cw-top-left">
        <button type="button" class="jackout-btn" on:click={() => openDeck(currentHack)}>← CYBERDECK</button>
        <span class="lvl">56 LEVEL</span>
        <span class="cred">50 STREET CRED</span>
      </div>
      <nav class="cw-menu-tabs" aria-label="Character menu navigation">
        <button type="button" class="cw-menu-tab active">CYBERWARE</button>
        <button type="button" class="cw-menu-tab" on:click={() => openDeck('skills')}>CHARACTER</button>
        <button type="button" class="cw-menu-tab" on:click={() => openDeck('projects')}>PROJECTS</button>
        <button type="button" class="cw-menu-tab" on:click={() => openDeck('experience')}>JOURNAL</button>
      </nav>
      <div class="cw-facet-bar" aria-label="Personality facet filters">
        <button type="button" class="cw-facet-btn" class:active={currentCwFacet === 'all'} on:click={() => (currentCwFacet = 'all')}>ALL [23]</button>
        <button type="button" class="cw-facet-btn" class:active={currentCwFacet === 'ideas-phil'} on:click={() => (currentCwFacet = 'ideas-phil')}>IDEAS &amp; PHIL</button>
        <button type="button" class="cw-facet-btn" class:active={currentCwFacet === 'int-insp'} on:click={() => (currentCwFacet = 'int-insp')}>INTERESTS &amp; INSP</button>
        <button type="button" class="cw-facet-btn" class:active={currentCwFacet === 'why'} on:click={() => (currentCwFacet = 'why')}>PROJECTS &amp; WHY</button>
        <button type="button" class="util-btn" on:click={openCmdPalette}>⌘K</button>
        <button type="button" class="util-btn" class:on={sfxEnabled} on:click={toggleSfx}>{sfxEnabled ? 'SFX: ON' : 'SFX: OFF'}</button>
      </div>
    </header>

    <div class="cw-arena">
      <div class="cw-gauge left" aria-label="Cyberware capacity gauge">
        <div class="cw-gauge-icon"><svg viewBox="0 0 24 24"><path d="M12 2l8 4.5v11L12 22l-8-4.5v-11L12 2z" /><circle cx="12" cy="9.5" r="2.2" /><path d="M8.5 16.5c.8-2.2 2-3.2 3.5-3.2s2.7 1 3.5 3.2" /></svg></div>
        <div class="cw-gauge-track">
          {#each Array(30) as _, idx}
            <span class="cw-tick" class:cap-red={idx >= 21 && idx <= 25} class:cap-on={idx < cwCapFill}></span>
          {/each}
        </div>
        <div class="cw-gauge-val">{cwCurCap}</div>
        <div class="cw-gauge-lbl">CAP</div>
      </div>

      <div class="cw-col left">
        {#each CW_SYSTEMS.filter((s) => s.side === 'left') as sys (sys.id)}
          <div class="cw-sys-group" class:active-sys={activeCw.sysId === sys.id}>
            <div class="cw-sys-label">{sys.name}</div>
            <div class="cw-slots-row">
              {#each sys.implants as imp (imp.id)}
                <button
                  type="button"
                  class="cw-slot {imp.tierClass}"
                  class:os-wide={imp.isOS}
                  class:selected={imp.id === currentCwId}
                  class:dimmed={!matchesFacet(imp.facet)}
                  class:unequipped={!cwEquipped.has(imp.id)}
                  on:click={() => { currentCwId = imp.id; playSfx(sfxEnabled, 'click'); syncUrl(`cyberware/${imp.id}`); }}
                  on:mouseenter={() => { currentCwId = imp.id; playSfx(sfxEnabled, 'tick'); }}
                  on:dblclick={() => toggleEquip(imp.id)}
                  aria-label={imp.name}
                  title="{imp.name} (double-click to toggle)"
                >
                  {#if imp.isOS}
                    <span class="cw-ram-pips"><i></i><i></i><i></i><i></i><i></i><i></i></span>
                  {/if}
                  <svg viewBox="0 0 24 24" aria-hidden="true">{@html CW_ICONS[imp.glyph] || CW_ICONS.cortex}</svg>
                  <span class="cw-slot-cost">{imp.cost}</span>
                  <span class="cw-slot-tag">{imp.short}</span>
                </button>
              {/each}
            </div>
          </div>
        {/each}
      </div>

      <div class="cw-body-stage">
        <img class="cw-body-img" src="/media/10-cyberware-ripperdoc-body.webp" alt="Translucent chrome cybernetic anatomy mannequin" />
        <div class="cw-scan-beam" aria-hidden="true"></div>
        <svg class="cw-callout-svg" viewBox="0 0 212 560" preserveAspectRatio="none" aria-hidden="true">
          <path d="M {cwAx} {cwAy} L {cwMx} {cwAy} L {cwEx} {cwAy}" fill="none" stroke={cwAccent} stroke-width="1.6" stroke-dasharray="3 2" opacity="0.88" />
          <circle cx={cwAx} cy={cwAy} r="11" fill="none" stroke={cwAccent} stroke-width="1.2" opacity="0.72" />
          <circle cx={cwAx} cy={cwAy} r="4.5" fill={cwAccent} />
          <circle cx={cwEx} cy={cwAy} r="2.5" fill={cwAccent} />
        </svg>
      </div>

      <div class="cw-col right">
        {#each CW_SYSTEMS.filter((s) => s.side === 'right') as sys (sys.id)}
          <div class="cw-sys-group" class:active-sys={activeCw.sysId === sys.id}>
            <div class="cw-sys-label">{sys.name}</div>
            <div class="cw-slots-row">
              {#each sys.implants as imp (imp.id)}
                <button
                  type="button"
                  class="cw-slot {imp.tierClass}"
                  class:os-wide={imp.isOS}
                  class:selected={imp.id === currentCwId}
                  class:dimmed={!matchesFacet(imp.facet)}
                  class:unequipped={!cwEquipped.has(imp.id)}
                  on:click={() => { currentCwId = imp.id; playSfx(sfxEnabled, 'click'); syncUrl(`cyberware/${imp.id}`); }}
                  on:mouseenter={() => { currentCwId = imp.id; playSfx(sfxEnabled, 'tick'); }}
                  on:dblclick={() => toggleEquip(imp.id)}
                  aria-label={imp.name}
                  title="{imp.name} (double-click to toggle)"
                >
                  {#if imp.isOS}
                    <span class="cw-ram-pips"><i></i><i></i><i></i><i></i><i></i><i></i></span>
                  {/if}
                  <svg viewBox="0 0 24 24" aria-hidden="true">{@html CW_ICONS[imp.glyph] || CW_ICONS.cortex}</svg>
                  <span class="cw-slot-cost">{imp.cost}</span>
                  <span class="cw-slot-tag">{imp.short}</span>
                </button>
              {/each}
            </div>
          </div>
        {/each}
      </div>

      <div class="cw-gauge right" aria-label="Loadout coherence gauge">
        <div class="cw-gauge-icon"><svg viewBox="0 0 24 24"><path d="M12 3l7 3v5c0 5-3.2 8.7-7 10-3.8-1.3-7-5-7-10V6l7-3z" /><path d="M9 12l2 2 4-4" /></svg></div>
        <div class="cw-gauge-track">
          {#each Array(30) as _, idx}
            <span class="cw-tick" class:arm-on={idx < cwArmFill}></span>
          {/each}
        </div>
        <div class="cw-gauge-val">{cwCurArm}</div>
        <div class="cw-gauge-lbl">COH</div>
      </div>

      <aside class="cw-dossier" aria-live="polite">
        <div class="cwd-meta">
          <span class="cwd-rarity" style="border-color:{cwAccent};color:{cwAccent};">{activeCw.rarity}</span>
          <span class="cwd-facet">{activeCw.facetLabel}</span>
          <span class="cwd-cost">COST: {activeCw.cost}</span>
        </div>
        <div class="cwd-head">
          <div class="cwd-icon" style="--tier-col:{cwAccent};">
            <svg viewBox="0 0 24 24" aria-hidden="true">{@html CW_ICONS[activeCw.glyph] || CW_ICONS.cortex}</svg>
          </div>
          <div>
            <div class="cwd-title">{activeCw.name}</div>
            <div class="cwd-slot-sub">{activeCw.sysName} // {activeCw.sub}</div>
          </div>
        </div>
        <p class="cwd-desc">{activeCw.body}</p>
        <div class="cwd-mods">
          {#each activeCw.mods as m}
            <div class="cwd-mod">{m}</div>
          {/each}
        </div>
        <div class="cwd-label">COMPOSES INTO</div>
        <div class="cwd-links">
          {#each activeCw.projects as pid}
            {@const pr = PROJECTS_DATA.find((x) => x.id === pid)}
            {#if pr}
              <button type="button" class="cwd-chip" on:click={() => { openDeck('projects'); openDossier(pr.id); }}>▸ {pr.title}</button>
            {/if}
          {/each}
          <button type="button" class="cwd-chip perk" on:click={() => { currentAttr = activeCw.perkJump.attr; currentPerkId = activeCw.perkJump.perkId; openDeck('skills'); }}>
            ↗ PERK: {activeCw.perkJump.label}
          </button>
        </div>
        <button type="button" class="cwd-equip-btn" class:off={!cwEquipped.has(activeCw.id)} on:click={() => toggleEquip(activeCw.id)}>
          {cwEquipped.has(activeCw.id) ? 'EQUIPPED ✓ [CLICK TO UNEQUIP]' : 'UNEQUIPPED [CLICK TO INSTALL]'}
        </button>
        <div class="cwd-archetype">
          <div class="cwd-arch-top"><span>ACTIVE COMPOSED SELF</span><span>{cwEquipped.size}/{ALL_CW_IMPLANTS.length} IMPLANTS</span></div>
          <div class="cwd-arch-name">{cwArchetype}</div>
          {#if cwEquipped.size < ALL_CW_IMPLANTS.length}
            <button type="button" class="cwd-reset-btn" on:click={restoreFullLoadout}>
              RESTORE FULL LOADOUT [{ALL_CW_IMPLANTS.length}/{ALL_CW_IMPLANTS.length}]
            </button>
          {/if}
        </div>
      </aside>
    </div>
  </section>

  <!-- TOAST -->
  <div class="toast-pill" class:show={toastVisible} role="status" aria-live="polite">{toastMsg}</div>

  <!-- COMMAND PALETTE -->
  {#if cmdOpen}
    <!-- svelte-ignore a11y_click_events_have_key_events a11y_no_static_element_interactions -->
    <div class="cmd-overlay" on:click|self={closeCmdPalette} role="dialog" aria-modal="true" aria-label="Breach Command Palette" tabindex="-1">
      <div class="cmd-modal">
        <div class="cmd-breach">
          <span>BREACH PROTOCOL // QUICK JUMP</span>
          <div class="hex-strip">
            <span>BUFFER:</span>
            {#each ['1C', '55', 'BD', 'E9'] as hx}
              <button type="button" class="hex-cell" class:hit={hexHits.has(hx)} on:click={() => clickHex(hx)}>{hx}</button>
            {/each}
          </div>
        </div>
        <div class="cmd-input-wrap">
          <span>›</span>
          <input bind:this={cmdInputEl} bind:value={cmdQuery} on:keydown={handleCmdKeydown} placeholder="Search projects, live traces, perks, gigs, implants, presets..." autocomplete="off" />
          <button type="button" class="util-btn" on:click={closeCmdPalette}>ESC</button>
        </div>
        <div class="cmd-list">
          {#if cmdResults.length === 0}
            <div class="cmd-empty">No matching node for "{cmdQuery}".</div>
          {:else}
            {#each cmdResults as item, idx}
              <button
                type="button"
                class="cmd-item"
                class:active={idx === cmdActiveIdx}
                on:click={() => { closeCmdPalette(); playSfx(sfxEnabled, 'click'); item.run(); }}
              >
                <span>{item.title}</span><span class="cmd-kind">{item.kind}</span>
              </button>
            {/each}
          {/if}
        </div>
      </div>
    </div>
  {/if}
</div>

<style>
  .cp-app {
    --teal: #49c5b6;
    --teal-rgb: 73, 197, 182;
    --cyan: #00F0FF;
    --cyan-rgb: 0, 240, 255;
    --gold: #ECD06F;
    --gold-rgb: 236, 208, 111;
    --cp-yellow: #FCEE0A;
    --cp-red: #FF003C;
    --cp-red-rgb: 255, 0, 60;
    --mono: 'Roboto Mono', ui-monospace, Menlo, monospace;
    --display: 'Chakra Petch', 'Roboto Mono', sans-serif;
    position: fixed;
    inset: 0;
    width: 100%;
    height: 100%;
    background: #000;
    color: #fff;
    font-family: var(--mono);
    overflow: hidden;
    -webkit-font-smoothing: antialiased;
  }

  .cp-app * { box-sizing: border-box; }

  /* BACKDROP */
  .stage { position: fixed; inset: 0; z-index: 0; background: #000; overflow: hidden; }
  .stage video {
    position: absolute; inset: 0; width: 100%; height: 100%;
    object-fit: cover; object-position: center;
    opacity: 0; transition: opacity 0.35s ease;
  }
  .stage video.active { opacity: 0.94; }
  .cyberspace-fx {
    position: fixed; inset: 0; z-index: 4; width: 100%; height: 100%;
    pointer-events: none; opacity: 0; transition: opacity 0.5s ease;
  }
  .cyberspace-fx.active { opacity: 1; }
  .stage-vignette {
    position: fixed; inset: 0; z-index: 1; pointer-events: none;
    background: radial-gradient(ellipse at center, rgba(0, 0, 0, 0.06) 28%, rgba(0, 0, 0, 0.62) 100%);
  }
  .scanlines {
    position: fixed; inset: 0; z-index: 2; pointer-events: none;
    background: repeating-linear-gradient(to bottom, transparent 0px, transparent 2px, rgba(0, 0, 0, 0.22) 2px, rgba(0, 0, 0, 0.22) 4px);
  }

  /* NEURAL DIVE */
  .dive-overlay {
    position: fixed; inset: 0; z-index: 200;
    display: grid; place-items: center;
    pointer-events: none; opacity: 0; visibility: hidden;
    background: radial-gradient(circle at center, rgba(0, 240, 255, 0.25) 0%, rgba(1, 6, 16, 0.96) 52%, rgba(255, 0, 60, 0.22) 100%);
  }
  .dive-overlay.diving { visibility: visible; animation: diveFlash 0.78s cubic-bezier(0.22, 1, 0.36, 1) forwards; }
  .dive-tunnel {
    position: absolute; inset: -30%;
    background: repeating-conic-gradient(from 0deg, transparent 0deg 10deg, rgba(0, 240, 255, 0.35) 10.6deg 11.4deg, transparent 12deg 22deg, rgba(255, 0, 60, 0.28) 22.6deg 23.2deg);
    mask-image: radial-gradient(circle at center, transparent 4%, black 30%, transparent 72%);
    -webkit-mask-image: radial-gradient(circle at center, transparent 4%, black 30%, transparent 72%);
  }
  .dive-overlay.diving .dive-tunnel { animation: diveZoom 0.78s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
  .dive-readout {
    position: relative; z-index: 2; text-align: center;
    font-family: var(--display); font-size: clamp(1rem, 2.4vw, 1.45rem); letter-spacing: 0.24em;
    color: var(--cp-yellow); text-shadow: 0 0 18px rgba(0, 240, 255, 0.75), 0 0 28px rgba(255, 0, 60, 0.45);
    border: 1px solid var(--cyan); background: rgba(1, 6, 14, 0.86); padding: 0.9rem 1.8rem;
    clip-path: polygon(0 0, calc(100% - 14px) 0, 100% 14px, 100% 100%, 14px 100%, 0 calc(100% - 14px));
  }
  .dive-readout small { display: block; margin-top: 0.35rem; font-family: var(--mono); font-size: 0.68rem; letter-spacing: 0.16em; color: var(--cyan); }
  @keyframes diveFlash { 0% { opacity: 0; } 18%, 68% { opacity: 1; } 100% { opacity: 0; } }
  @keyframes diveZoom { 0% { transform: scale(0.35) rotate(0deg); } 100% { transform: scale(2.8) rotate(12deg); } }

  /* HUD BASE */
  .hud-layer { position: fixed; inset: 0; z-index: 10; display: none; }
  .hud-layer.active { display: flex; }

  /* MODE 1: START SCREEN (NO DOCK — CLEAN FULL HEIGHT) */
  #hud-start {
    flex-direction: column; justify-content: space-between; align-items: center;
    padding: 5vh 2rem 4vh;
  }
  .cp-top-hud {
    position: absolute; top: 18px; left: 24px; right: 24px;
    display: flex; justify-content: space-between; align-items: flex-start; pointer-events: none;
    font-size: 0.68rem; letter-spacing: 0.14em; text-transform: uppercase;
    color: rgba(var(--cp-red-rgb), 0.88); text-shadow: 0 0 10px rgba(var(--cp-red-rgb), 0.45);
  }
  .cp-top-hud .cp-right { text-align: right; color: rgba(var(--cyan-rgb), 0.84); }
  .cp-top-hud b { color: var(--cp-yellow); font-weight: 700; }
  .logo-wrap { display: flex; flex-direction: column; align-items: center; margin-top: 3vh; width: 100%; max-width: 760px; }
  .glitch-stage { position: relative; display: grid; place-items: center; width: min(600px, 86vw); }
  .logo-img, .logo-glitch-slice { grid-area: 1 / 1; width: 100%; height: auto; pointer-events: none; user-select: none; }
  .logo-img { filter: drop-shadow(0 0 24px rgba(var(--cp-red-rgb), 0.34)) drop-shadow(0 14px 26px rgba(0, 0, 0, 0.85)); }
  .logo-glitch-slice { opacity: 0; }
  .logo-glitch-slice.red { filter: drop-shadow(-4px 0 0 rgba(255, 0, 60, 0.9)) hue-rotate(-8deg) saturate(1.3); animation: cpGlitchRed 4.4s infinite steps(1, end); }
  .logo-glitch-slice.cyan { filter: drop-shadow(4px 0 0 rgba(0, 240, 255, 0.9)) saturate(1.2); animation: cpGlitchCyan 4.4s infinite steps(1, end); }
  @keyframes cpGlitchRed {
    0%, 89%, 94.5%, 100% { opacity: 0; clip-path: inset(0 0 100% 0); transform: translate(0, 0); }
    90% { opacity: 0.9; clip-path: inset(12% 0 64% 0); transform: translate(-11px, 1px); }
    91.5% { opacity: 0.85; clip-path: inset(48% 0 28% 0); transform: translate(9px, -2px); }
    93% { opacity: 0.8; clip-path: inset(70% 0 8% 0); transform: translate(-6px, 0); }
  }
  @keyframes cpGlitchCyan {
    0%, 89%, 94.5%, 100% { opacity: 0; clip-path: inset(100% 0 0 0); transform: translate(0, 0); }
    90.2% { opacity: 0.8; clip-path: inset(26% 0 54% 0); transform: translate(10px, 0); }
    92% { opacity: 0.85; clip-path: inset(60% 0 18% 0); transform: translate(-8px, 1px); }
    93.4% { opacity: 0.7; clip-path: inset(8% 0 78% 0); transform: translate(7px, -1px); }
  }
  .hero-subtitle { margin-top: 0.65rem; font-size: 0.78rem; letter-spacing: 0.2em; text-transform: uppercase; color: rgba(255, 255, 255, 0.86); text-shadow: 0 2px 12px rgba(0, 0, 0, 0.95); text-align: center; }
  .hero-subtitle span { color: var(--cp-red); font-weight: 700; }

  .enter-card {
    width: min(468px, 92vw);
    background: rgba(18, 2, 7, 0.8); backdrop-filter: blur(8px); -webkit-backdrop-filter: blur(8px);
    border: 1px solid rgba(var(--cp-red-rgb), 0.6); padding: 1.35rem;
    box-shadow: 0 0 34px rgba(var(--cp-red-rgb), 0.24), inset 0 0 18px rgba(var(--cp-red-rgb), 0.08);
    clip-path: polygon(0 0, calc(100% - 16px) 0, 100% 16px, 100% 100%, 16px 100%, 0 calc(100% - 16px));
  }
  .enter-btn {
    width: 100%; background: rgba(var(--cp-red-rgb), 0.1);
    border: 1px solid rgba(var(--cp-red-rgb), 0.58); border-left: 5px solid var(--cp-red);
    color: var(--cyan); padding: 1rem 1.25rem; cursor: pointer; text-align: left; transition: all 0.16s ease;
  }
  .enter-btn:hover { background: rgba(var(--cp-red-rgb), 0.24); border-color: var(--cp-yellow); border-left-color: var(--cp-yellow); color: var(--cp-yellow); box-shadow: 0 0 22px rgba(var(--cp-red-rgb), 0.45); }
  .enter-btn-title { font-family: var(--display); font-size: 1.48rem; font-weight: 700; letter-spacing: 0.12em; display: flex; justify-content: space-between; align-items: center; }
  .enter-tags { display: flex; flex-wrap: wrap; gap: 0.42rem; margin-top: 0.78rem; }
  .enter-tag {
    font-family: var(--mono); font-size: 0.62rem; letter-spacing: 0.09em; text-transform: uppercase;
    padding: 0.24rem 0.5rem; background: rgba(0, 0, 0, 0.72); border: 1px solid rgba(var(--cp-red-rgb), 0.45);
    color: rgba(255, 195, 206, 0.94); cursor: pointer; transition: all 0.14s ease;
  }
  .enter-tag:hover { border-color: var(--cp-yellow); color: var(--cp-yellow); background: rgba(252, 238, 10, 0.12); }
  .enter-tag.bio { border-color: rgba(252, 238, 10, 0.55); color: var(--cp-yellow); }
  .start-copy { font-size: 0.68rem; letter-spacing: 0.16em; color: rgba(255, 165, 180, 0.68); text-transform: uppercase; }

  /* MODE 2: MAIN CYBERDECK (FULL HEIGHT — NO DOCK) */
  #hud-deck { flex-direction: column; padding: 14px; gap: 12px; perspective: 1400px; }
  .deck-header {
    height: 60px; flex-shrink: 0;
    display: flex; align-items: center; justify-content: space-between; gap: 0.85rem; padding: 0 1rem;
    background: rgba(2, 8, 18, 0.66); backdrop-filter: blur(8px); -webkit-backdrop-filter: blur(8px);
    border: 1px solid rgba(var(--cyan-rgb), 0.55);
    box-shadow: 0 0 22px rgba(var(--cyan-rgb), 0.16), inset 0 0 16px rgba(var(--cyan-rgb), 0.06);
    clip-path: polygon(0 0, calc(100% - 12px) 0, 100% 12px, 100% 100%, 12px 100%, 0 calc(100% - 12px));
  }
  .deck-left-controls { display: flex; align-items: center; gap: 0.6rem; }
  .jackout-btn {
    font-family: var(--mono); font-size: 0.68rem; letter-spacing: 0.1em; padding: 0.32rem 0.64rem;
    background: rgba(var(--cp-red-rgb), 0.14); border: 1px solid rgba(var(--cp-red-rgb), 0.75);
    color: #ff8ca5; cursor: pointer; transition: all 0.16s ease;
  }
  .jackout-btn:hover { background: var(--cp-red); color: #000; font-weight: 700; }
  .deck-clock { border: 1px solid rgba(var(--cp-red-rgb), 0.65); background: rgba(var(--cp-red-rgb), 0.12); color: #ff6e8c; padding: 0.24rem 0.54rem; font-size: 0.78rem; }
  .deck-ram { display: flex; align-items: center; gap: 0.6rem; font-size: 0.72rem; color: var(--cyan); letter-spacing: 0.08em; }
  .ram-cells { display: flex; gap: 3px; }
  .ram-cell { width: 8px; height: 14px; background: rgba(var(--cyan-rgb), 0.18); }
  .ram-cell.on { background: var(--cyan); box-shadow: 0 0 8px rgba(var(--cyan-rgb), 0.85); }
  .ram-cell.warn { background: var(--cp-yellow); box-shadow: 0 0 8px rgba(252, 238, 10, 0.75); }
  .hdr-utils { display: flex; align-items: center; gap: 0.34rem; flex-wrap: wrap; }
  .preset-group { display: flex; align-items: center; gap: 2px; background: rgba(0, 8, 18, 0.72); border: 1px solid rgba(var(--cyan-rgb), 0.32); padding: 2px; }
  .preset-btn { font-family: var(--mono); font-size: 0.54rem; font-weight: 700; letter-spacing: 0.06em; padding: 0.24rem 0.44rem; background: transparent; border: none; color: rgba(255, 255, 255, 0.74); cursor: pointer; }
  .preset-btn:hover { color: var(--cyan); }
  .preset-btn.active { background: var(--cp-yellow); color: #000; }
  .util-btn { font-family: var(--mono); font-size: 0.58rem; font-weight: 700; letter-spacing: 0.07em; padding: 0.26rem 0.48rem; background: rgba(2, 8, 18, 0.8); border: 1px solid rgba(var(--cyan-rgb), 0.42); color: var(--cyan); cursor: pointer; }
  .util-btn:hover { border-color: var(--cp-yellow); color: var(--cp-yellow); }
  .util-btn.on { border-color: var(--cp-yellow); color: #000; background: var(--cp-yellow); }
  .cw-jump-btn { font-family: var(--mono); font-size: 0.64rem; font-weight: 700; letter-spacing: 0.09em; padding: 0.28rem 0.62rem; background: rgba(252, 238, 10, 0.14); border: 1px solid rgba(252, 238, 10, 0.68); color: var(--cp-yellow); cursor: pointer; }
  .cw-jump-btn:hover { background: var(--cp-yellow); color: #000; }

  .deck-body { flex: 1; display: grid; grid-template-columns: clamp(220px, 21vw, 280px) 1fr; gap: 12px; min-height: 0; transform-style: preserve-3d; will-change: transform; transition: transform 0.12s linear; }
  .deck-rail {
    background: rgba(2, 8, 18, 0.58); backdrop-filter: blur(8px); -webkit-backdrop-filter: blur(8px);
    border: 1px solid rgba(var(--cyan-rgb), 0.5);
    clip-path: polygon(0 0, calc(100% - 14px) 0, 100% 14px, 100% 100%, 0 100%);
    padding: 1rem; display: flex; flex-direction: column; gap: 0.55rem; overflow-y: auto;
  }
  .rail-label { font-size: 0.69rem; letter-spacing: 0.14em; color: var(--cyan); border-bottom: 1px solid rgba(var(--cyan-rgb), 0.35); padding-bottom: 0.55rem; margin-bottom: 0.25rem; display: flex; justify-content: space-between; }
  .rail-label span { color: var(--cp-red); }
  .hack-item {
    border: 1px solid rgba(var(--cyan-rgb), 0.3); border-left: 3px solid var(--cyan);
    background: rgba(1, 6, 16, 0.58); padding: 0.7rem 0.85rem;
    display: flex; justify-content: space-between; align-items: center;
    font-size: 0.8rem; color: rgba(255, 255, 255, 0.86); font-family: var(--mono); width: 100%; text-align: left; cursor: pointer; transition: all 0.15s ease;
  }
  .hack-item:hover { border-color: var(--cyan); background: rgba(var(--cyan-rgb), 0.14); transform: translateX(3px); }
  .hack-item.selected { background: rgba(var(--cyan-rgb), 0.18); border-color: var(--cp-yellow); border-left-color: var(--cp-red); color: var(--cp-yellow); box-shadow: 0 0 16px rgba(var(--cyan-rgb), 0.24); }
  .hack-item small { display: block; font-size: 0.6rem; color: rgba(var(--cyan-rgb), 0.78); margin-top: 0.15rem; }
  .hack-item.bio { border-color: rgba(252, 238, 10, 0.38); border-left-color: var(--cp-red); margin-top: auto; }
  .hack-item.bio small { color: var(--cp-yellow); }

  .deck-content {
    position: relative; background: rgba(2, 7, 16, 0.56); backdrop-filter: blur(7px); -webkit-backdrop-filter: blur(7px);
    border: 1px solid rgba(var(--cyan-rgb), 0.5);
    clip-path: polygon(0 0, 100% 0, 100% calc(100% - 16px), calc(100% - 16px) 100%, 0 100%);
    padding: 1.25rem 1.55rem; overflow-y: auto; display: flex; flex-direction: column;
  }
  .deck-content.skills-mode { padding: 1rem 1.15rem; }
  .deck-content::before { content: ''; position: absolute; top: 0; right: 0; width: 44px; height: 2px; background: var(--cp-red); box-shadow: 0 0 10px var(--cp-red); }
  .panel-top { display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid rgba(var(--gold-rgb), 0.42); padding-bottom: 0.58rem; margin-bottom: 0.8rem; flex-shrink: 0; }
  .panel-top h2 { font-family: var(--display); font-size: 1.22rem; letter-spacing: 0.12em; color: var(--cp-yellow); font-weight: 600; margin: 0; }
  .panel-chip { font-size: 0.64rem; padding: 0.2rem 0.55rem; border: 1px solid var(--cp-red); color: #ff8ea7; background: rgba(var(--cp-red-rgb), 0.12); }
  .deck-lead { font-size: 0.84rem; line-height: 1.58; max-width: 72ch; color: rgba(255, 255, 255, 0.9); margin: 0 0 0.2rem; }

  /* CARDS & KIROSHI PROFILE */
  .deck-cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 0.72rem; }
  .deck-cards.compact .deck-card { padding: 0.8rem 0.92rem; }
  .deck-card { text-align: left; font-family: var(--mono); border: 1px solid rgba(var(--cyan-rgb), 0.42); background: rgba(1, 5, 14, 0.72); padding: 0.95rem; clip-path: polygon(0 0, calc(100% - 10px) 0, 100% 10px, 100% 100%, 0 100%); transition: all 0.16s ease; }
  .deck-card.clickable { cursor: pointer; }
  .deck-card:hover { border-color: var(--cp-yellow); box-shadow: 0 0 18px rgba(var(--cyan-rgb), 0.24); transform: translateY(-2px); }
  .deck-card h3 { font-family: var(--display); font-size: 0.96rem; color: var(--gold); margin: 0 0 0.28rem; }
  .deck-card p { font-size: 0.74rem; color: rgba(255, 255, 255, 0.86); line-height: 1.46; margin: 0; }
  .deck-card .meta { font-size: 0.62rem; color: var(--cyan); margin-top: 0.5rem; letter-spacing: 0.08em; }

  .kiroshi-grid { display: grid; grid-template-columns: 220px 1fr; gap: 1.15rem; margin-top: 0.5rem; align-items: start; }
  .kiroshi-box { position: relative; border: 1px solid rgba(var(--cyan-rgb), 0.58); background: #02060e; overflow: hidden; clip-path: polygon(0 0, calc(100% - 14px) 0, 100% 14px, 100% 100%, 14px 100%, 0 calc(100% - 14px)); }
  .kiroshi-img { width: 100%; aspect-ratio: 3 / 4; object-fit: cover; object-position: center top; display: block; transition: filter 0.25s ease; }
  .kiroshi-img.filtered { filter: contrast(1.12) saturate(0.75) hue-rotate(15deg) brightness(0.95); }
  .kiroshi-scanbar { position: absolute; left: 0; right: 0; height: 22px; pointer-events: none; background: linear-gradient(to bottom, transparent, rgba(0, 240, 255, 0.35), transparent); animation: cwScan 4.2s ease-in-out infinite; }
  .kiroshi-reticle { position: absolute; inset: 10px; pointer-events: none; border: 1px solid rgba(255, 0, 60, 0.35); box-shadow: inset 0 0 18px rgba(0, 240, 255, 0.14); }
  .kiroshi-badge { position: absolute; top: 8px; left: 8px; font-size: 0.54rem; font-weight: 700; letter-spacing: 0.09em; padding: 0.16rem 0.4rem; background: rgba(2, 8, 18, 0.9); border: 1px solid var(--cyan); color: var(--cyan); }
  .kiroshi-toggle { position: absolute; bottom: 8px; right: 8px; font-family: var(--mono); font-size: 0.52rem; letter-spacing: 0.07em; padding: 0.18rem 0.38rem; background: rgba(2, 6, 14, 0.9); border: 1px solid var(--cp-yellow); color: var(--cp-yellow); cursor: pointer; }
  .kiroshi-info { display: flex; flex-direction: column; gap: 0.65rem; }
  .spec-table { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0.5rem; }
  .spec-cell { border: 1px solid rgba(var(--cyan-rgb), 0.32); background: rgba(1, 7, 16, 0.72); padding: 0.48rem 0.64rem; border-left: 3px solid var(--cp-red); }
  .spec-cell.push-bottom { margin-top: auto; }
  .spec-cell span { display: block; font-size: 0.54rem; letter-spacing: 0.12em; color: var(--cyan); }
  .spec-cell b { display: block; font-family: var(--display); font-size: 0.78rem; letter-spacing: 0.05em; color: var(--cp-yellow); margin-top: 0.14rem; }
  .kiroshi-bio { margin: 0; font-size: 0.81rem; line-height: 1.56; color: rgba(255, 255, 255, 0.92); border: 1px solid rgba(var(--gold-rgb), 0.3); background: rgba(1, 6, 15, 0.64); padding: 0.65rem 0.85rem; }
  .kiroshi-actions { display: flex; flex-wrap: wrap; gap: 0.45rem; }
  .k-act { font-family: var(--mono); font-size: 0.62rem; font-weight: 700; letter-spacing: 0.08em; padding: 0.36rem 0.66rem; background: rgba(var(--cyan-rgb), 0.11); border: 1px solid rgba(var(--cyan-rgb), 0.58); color: var(--cyan); cursor: pointer; }
  .k-act:hover { background: var(--cyan); color: #000; }
  .k-act.primary { background: rgba(252, 238, 10, 0.14); border-color: var(--cp-yellow); color: var(--cp-yellow); }
  .k-act.primary:hover { background: var(--cp-yellow); color: #000; }

  /* PROJECTS */
  .proj-filters { display: flex; flex-wrap: wrap; gap: 0.45rem; margin: 0.65rem 0 0.25rem; }
  .proj-filter-btn { font-family: var(--mono); font-size: 0.64rem; letter-spacing: 0.09em; padding: 0.32rem 0.68rem; background: rgba(1, 6, 16, 0.72); border: 1px solid rgba(var(--cyan-rgb), 0.38); color: rgba(255, 255, 255, 0.78); cursor: pointer; clip-path: polygon(0 0, calc(100% - 7px) 0, 100% 7px, 100% 100%, 0 100%); }
  .proj-filter-btn.active { background: rgba(var(--cp-red-rgb), 0.22); border-color: var(--cp-yellow); color: var(--cp-yellow); }
  .proj-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 0.9rem; margin-top: 0.65rem; padding-bottom: 0.5rem; }
  .proj-card { display: flex; flex-direction: column; text-align: left; font-family: var(--mono); padding: 0; border: 1px solid rgba(var(--cyan-rgb), 0.42); background: rgba(2, 7, 16, 0.82); clip-path: polygon(0 0, calc(100% - 14px) 0, 100% 14px, 100% 100%, 10px 100%, 0 calc(100% - 10px)); overflow: hidden; cursor: pointer; transition: transform 0.16s ease, border-color 0.16s ease; }
  .proj-card:hover { transform: translateY(-2px); border-color: var(--cp-yellow); box-shadow: 0 0 22px rgba(var(--cyan-rgb), 0.28); }
  .proj-thumb { position: relative; width: 100%; aspect-ratio: 16 / 9; background: #02060e; overflow: hidden; border-bottom: 1px solid rgba(var(--cyan-rgb), 0.32); }
  .proj-thumb img { width: 100%; height: 100%; object-fit: cover; display: block; transition: transform 0.3s ease; }
  .proj-card:hover .proj-thumb img { transform: scale(1.04); }
  .proj-badge { position: absolute; top: 8px; left: 8px; font-size: 0.56rem; font-weight: 700; letter-spacing: 0.08em; padding: 0.18rem 0.44rem; background: rgba(4, 9, 18, 0.88); border: 1px solid var(--cp-red); color: #ff99af; }
  .proj-domain { position: absolute; bottom: 7px; right: 8px; font-size: 0.55rem; padding: 0.14rem 0.4rem; background: rgba(2, 6, 14, 0.86); border: 1px solid rgba(var(--cyan-rgb), 0.55); color: var(--cyan); }
  .proj-body { padding: 0.82rem 0.9rem; display: flex; flex-direction: column; gap: 0.4rem; flex: 1; }
  .proj-title { font-family: var(--display); font-size: 0.96rem; font-weight: 700; letter-spacing: 0.08em; color: var(--cp-yellow); margin: 0; }
  .proj-summary { font-size: 0.71rem; line-height: 1.46; color: rgba(255, 255, 255, 0.84); flex: 1; margin: 0; }
  .proj-tags { display: flex; flex-wrap: wrap; gap: 0.28rem; }
  .proj-tag { font-size: 0.56rem; letter-spacing: 0.05em; padding: 0.12rem 0.34rem; background: rgba(var(--cyan-rgb), 0.09); border: 1px solid rgba(var(--cyan-rgb), 0.28); color: #bdf9ff; }
  .proj-footer { display: flex; justify-content: space-between; border-top: 1px solid rgba(var(--cyan-rgb), 0.2); padding-top: 0.44rem; font-size: 0.6rem; letter-spacing: 0.1em; color: var(--cyan); }
  .proj-card:hover .proj-footer { color: var(--cp-yellow); }

  /* DOSSIER + LIVE TRACE */
  .dossier-overlay { position: absolute; inset: 0; z-index: 40; display: flex; flex-direction: column; gap: 0.85rem; background: rgba(1, 5, 12, 0.94); backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px); padding: 1.25rem 1.45rem; overflow-y: auto; }
  .dossier-topbar { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.5rem; border-bottom: 1px solid rgba(var(--cp-red-rgb), 0.5); padding-bottom: 0.6rem; }
  .dossier-topbar-lbl { font-size: 0.64rem; letter-spacing: 0.14em; color: var(--cyan); }
  .dossier-close { font-family: var(--mono); font-size: 0.68rem; letter-spacing: 0.1em; padding: 0.34rem 0.72rem; background: rgba(var(--cp-red-rgb), 0.16); border: 1px solid var(--cp-red); color: #ff99af; cursor: pointer; }
  .dossier-close:hover { background: var(--cp-red); color: #000; font-weight: 700; }
  .dossier-grid { display: grid; grid-template-columns: minmax(240px, 46%) 1fr; gap: 1.15rem; align-items: start; }
  .dossier-tabs { display: flex; gap: 0.4rem; margin-bottom: 0.6rem; }
  .dossier-tab { font-family: var(--mono); font-size: 0.6rem; font-weight: 700; letter-spacing: 0.08em; padding: 0.3rem 0.58rem; cursor: pointer; background: rgba(1, 6, 16, 0.85); border: 1px solid rgba(var(--cyan-rgb), 0.38); color: rgba(255, 255, 255, 0.75); }
  .dossier-tab.active { border-color: var(--cp-yellow); color: var(--cp-yellow); background: rgba(252, 238, 10, 0.14); }
  .dossier-media { border: 1px solid rgba(var(--cyan-rgb), 0.55); background: #02060e; clip-path: polygon(0 0, calc(100% - 14px) 0, 100% 14px, 100% 100%, 0 100%); overflow: hidden; }
  .dossier-media img { width: 100%; aspect-ratio: 16 / 9; object-fit: cover; display: block; }
  .dossier-links { display: flex; flex-wrap: wrap; gap: 0.5rem; margin-top: 0.72rem; }
  .dossier-link { font-family: var(--mono); font-size: 0.64rem; font-weight: 700; letter-spacing: 0.08em; text-decoration: none; padding: 0.4rem 0.72rem; border: 1px solid var(--cp-yellow); background: rgba(252, 238, 10, 0.12); color: var(--cp-yellow); }
  .dossier-link:hover { background: var(--cp-yellow); color: #000; }
  .dossier-link.secondary { border-color: var(--cyan); background: rgba(var(--cyan-rgb), 0.1); color: var(--cyan); }
  .dossier-link.secondary:hover { background: var(--cyan); color: #000; }
  .dossier-info h3 { font-family: var(--display); font-size: 1.42rem; letter-spacing: 0.08em; color: var(--cp-yellow); margin: 0 0 0.24rem; }
  .dossier-sub { font-size: 0.65rem; letter-spacing: 0.12em; color: #ff8ea7; margin-bottom: 0.6rem; }
  .dossier-info p { font-size: 0.79rem; line-height: 1.56; color: rgba(255, 255, 255, 0.9); margin: 0 0 0.75rem; }
  .dossier-sec-label { font-size: 0.6rem; letter-spacing: 0.13em; color: var(--cyan); margin: 0.65rem 0 0.35rem; text-transform: uppercase; }
  .dossier-bullets { list-style: none; display: flex; flex-direction: column; gap: 0.38rem; padding: 0; margin: 0; }
  .dossier-bullets li { font-size: 0.74rem; line-height: 1.48; color: rgba(255, 255, 255, 0.88); padding-left: 0.9rem; position: relative; }
  .dossier-bullets li::before { content: '▸'; position: absolute; left: 0; color: var(--cp-red); }
  .linked-chips { display: flex; flex-wrap: wrap; gap: 0.4rem; }
  .linked-chip { font-family: var(--mono); font-size: 0.62rem; letter-spacing: 0.06em; padding: 0.28rem 0.56rem; background: rgba(var(--cyan-rgb), 0.1); border: 1px solid rgba(var(--cyan-rgb), 0.48); color: var(--cyan); cursor: pointer; }
  .linked-chip:hover { border-color: var(--cp-yellow); color: var(--cp-yellow); background: rgba(252, 238, 10, 0.14); }

  .trace-box { border: 1px solid rgba(var(--cyan-rgb), 0.55); background: linear-gradient(160deg, #020812, #07030c); padding: 0.82rem; min-height: 224px; display: flex; flex-direction: column; gap: 0.58rem; clip-path: polygon(0 0, calc(100% - 12px) 0, 100% 12px, 100% 100%, 0 100%); }
  .trace-head { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.35rem; border-bottom: 1px solid rgba(var(--cyan-rgb), 0.25); padding-bottom: 0.4rem; font-size: 0.6rem; letter-spacing: 0.09em; color: var(--cyan); }
  .trace-badge { padding: 0.14rem 0.42rem; font-weight: 700; border: 1px solid #5ef2c8; color: #5ef2c8; background: rgba(94, 242, 200, 0.1); }
  .trace-badge.alert { border-color: var(--cp-red); color: #ff8ea7; background: rgba(255, 0, 60, 0.16); }
  .trace-badge.warn { border-color: var(--cp-yellow); color: var(--cp-yellow); background: rgba(252, 238, 10, 0.12); }
  .trace-nodes { display: grid; grid-template-columns: repeat(auto-fit, minmax(92px, 1fr)); gap: 0.42rem; }
  .trace-node { border: 1px solid rgba(var(--cyan-rgb), 0.4); background: rgba(0, 12, 24, 0.8); padding: 0.46rem 0.5rem; font-size: 0.58rem; line-height: 1.35; }
  .trace-node b { display: block; color: var(--cp-yellow); font-size: 0.6rem; margin-bottom: 0.15rem; }
  .trace-node.bad { border-color: var(--cp-red); background: rgba(255, 0, 60, 0.14); }
  .trace-node.bad b { color: #ff8ea7; }
  .trace-node.ok { border-color: #5ef2c8; }
  .trace-log { font-size: 0.61rem; line-height: 1.48; color: #c8f9ff; background: rgba(0, 0, 0, 0.62); border: 1px solid rgba(255, 255, 255, 0.1); padding: 0.48rem 0.6rem; flex: 1; }
  .trace-controls { display: flex; flex-wrap: wrap; gap: 0.42rem; align-items: center; }
  .trace-btn { font-family: var(--mono); font-size: 0.6rem; font-weight: 700; letter-spacing: 0.07em; padding: 0.34rem 0.6rem; cursor: pointer; background: rgba(var(--cp-red-rgb), 0.16); border: 1px solid var(--cp-red); color: #ff99af; }
  .trace-btn:hover { background: var(--cp-red); color: #000; }
  .trace-btn.alt { background: rgba(var(--cyan-rgb), 0.12); border-color: var(--cyan); color: var(--cyan); }
  .trace-btn.alt:hover { background: var(--cyan); color: #000; }
  .scrub-lbl { font-size: 0.58rem; color: var(--cyan); }
  .scrub-range { flex: 1; accent-color: var(--cp-yellow); }

  /* JOURNAL */
  .journal-grid { display: grid; grid-template-columns: minmax(220px, 31%) 1fr; gap: 0.95rem; margin-top: 0.35rem; flex: 1; min-height: 0; }
  .gig-list { display: flex; flex-direction: column; gap: 0.45rem; overflow-y: auto; }
  .gig-item { text-align: left; width: 100%; padding: 0.6rem 0.74rem; background: rgba(1, 6, 16, 0.72); border: 1px solid rgba(var(--cyan-rgb), 0.28); border-left: 3px solid var(--cyan); color: rgba(255, 255, 255, 0.85); cursor: pointer; font-family: var(--mono); }
  .gig-item:hover { border-color: var(--cyan); }
  .gig-item.active { background: rgba(var(--cp-red-rgb), 0.16); border-color: var(--cp-yellow); border-left-color: var(--cp-yellow); color: #fff; }
  .gig-top { display: flex; justify-content: space-between; align-items: center; gap: 0.35rem; }
  .gig-name { font-family: var(--display); font-size: 0.84rem; font-weight: 700; color: var(--cp-yellow); letter-spacing: 0.06em; }
  .gig-state { font-size: 0.49rem; font-weight: 700; letter-spacing: 0.07em; padding: 0.12rem 0.32rem; border: 1px solid #5ef2c8; color: #5ef2c8; }
  .gig-state.live { border-color: var(--cp-red); color: #ff8ea7; }
  .gig-state.founder { border-color: var(--cp-yellow); color: var(--cp-yellow); }
  .gig-dates { font-size: 0.56rem; color: rgba(var(--cyan-rgb), 0.78); margin-top: 0.16rem; }
  .gig-role { font-size: 0.6rem; color: rgba(255, 255, 255, 0.74); margin-top: 0.12rem; }
  .gig-detail { border: 1px solid rgba(var(--cyan-rgb), 0.44); border-top: 2px solid var(--cp-red); background: rgba(2, 7, 16, 0.84); padding: 1.1rem 1.25rem; clip-path: polygon(0 0, 100% 0, 100% calc(100% - 14px), calc(100% - 14px) 100%, 0 100%); display: flex; flex-direction: column; gap: 0.65rem; overflow-y: auto; }
  .gd-title { font-family: var(--display); font-size: 1.25rem; color: var(--cp-yellow); letter-spacing: 0.07em; }
  .gd-meta { font-size: 0.64rem; color: #ff8ea7; letter-spacing: 0.1em; }
  .gd-scope { font-size: 0.79rem; color: rgba(255, 255, 255, 0.9); line-height: 1.5; border-left: 2px solid var(--cyan); padding-left: 0.65rem; margin: 0; }
  .gd-obj-list { list-style: none; display: flex; flex-direction: column; gap: 0.45rem; padding: 0; margin: 0; }
  .gd-obj-list li { font-size: 0.75rem; line-height: 1.5; color: rgba(255, 255, 255, 0.88); padding: 0.4rem 0.58rem 0.4rem 1.5rem; background: rgba(0, 12, 24, 0.65); border: 1px solid rgba(var(--cyan-rgb), 0.2); position: relative; }
  .gd-obj-list li::before { content: '✓'; position: absolute; left: 0.52rem; top: 0.4rem; color: #5ef2c8; font-weight: 700; }

  /* SKILL TREE */
  .cp-skilltree-shell { display: flex; flex-direction: column; gap: 0.6rem; flex: 1; min-height: 460px; }
  .cp-attr-bar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 0.5rem; padding: 0.42rem 0.7rem; background: linear-gradient(90deg, rgba(255, 0, 60, 0.14) 0%, rgba(2, 8, 18, 0.9) 35%, rgba(2, 8, 18, 0.9) 65%, rgba(252, 238, 10, 0.12) 100%); border: 1px solid rgba(var(--cp-red-rgb), 0.48); clip-path: polygon(0 0, calc(100% - 10px) 0, 100% 10px, 100% 100%, 10px 100%, 0 calc(100% - 10px)); }
  .cp-stat-cluster { display: flex; align-items: center; gap: 0.75rem; font-family: var(--display); font-size: 0.72rem; letter-spacing: 0.08em; }
  .cp-stat-cluster .lvl { color: var(--cyan); font-weight: 700; }
  .cp-stat-cluster .cred { color: #5ef2c8; font-weight: 700; }
  .cp-stat-cluster .pts { color: var(--cp-yellow); font-weight: 700; }
  .cp-attr-switcher { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 0.28rem; }
  .cp-keycap { font-family: var(--mono); font-size: 0.6rem; font-weight: 700; padding: 0.18rem 0.36rem; background: rgba(0, 0, 0, 0.7); border: 1px solid rgba(255, 255, 255, 0.35); color: #fff; cursor: pointer; }
  .cp-attr-tab { font-family: var(--display); font-size: 0.66rem; font-weight: 600; letter-spacing: 0.09em; padding: 0.28rem 0.56rem; background: rgba(2, 6, 14, 0.72); border: 1px solid rgba(var(--cyan-rgb), 0.28); color: rgba(255, 255, 255, 0.74); cursor: pointer; }
  .cp-attr-tab b { color: var(--cyan); margin-left: 0.24rem; }
  .cp-attr-tab.active { background: rgba(var(--cyan-rgb), 0.16); border-color: var(--cp-yellow); border-bottom: 2px solid var(--cp-yellow); color: var(--cp-yellow); }
  .cp-attr-tab.active b { color: #fff; }
  .cp-tree-workspace { display: grid; grid-template-columns: 1fr 304px; gap: 0.75rem; flex: 1; min-height: 440px; }
  .cp-tree-canvas { position: relative; border: 1px solid rgba(var(--cp-red-rgb), 0.42); background: radial-gradient(ellipse at 50% 6%, rgba(255, 0, 60, 0.2) 0%, rgba(16, 4, 14, 0.78) 42%, rgba(2, 7, 16, 0.96) 100%); overflow: hidden; min-height: 440px; clip-path: polygon(0 0, calc(100% - 14px) 0, 100% 14px, 100% 100%, 0 100%); }
  .cp-tree-canvas::before { content: ''; position: absolute; inset: 0; pointer-events: none; background-image: linear-gradient(rgba(0, 240, 255, 0.045) 1px, transparent 1px), linear-gradient(90deg, rgba(0, 240, 255, 0.045) 1px, transparent 1px); background-size: 36px 36px; }
  .cp-tier-band { position: absolute; left: 0; right: 0; border-top: 1px dashed rgba(255, 0, 60, 0.26); pointer-events: none; }
  .cp-tier-label { position: absolute; right: 10px; top: -9px; font-family: var(--display); font-size: 0.56rem; font-weight: 700; letter-spacing: 0.18em; color: rgba(255, 110, 140, 0.72); background: rgba(8, 3, 12, 0.85); padding: 0 4px; }
  .cp-tier-band.legend .cp-tier-label { color: rgba(252, 238, 10, 0.85); }
  .cp-pcb-svg { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; z-index: 1; }
  .cp-pcb-svg .trace-bg { fill: none; stroke: rgba(0, 240, 255, 0.22); stroke-width: 2.2; stroke-linejoin: bevel; }
  .cp-pcb-svg .trace-gold { fill: none; stroke: rgba(252, 238, 10, 0.58); stroke-width: 2.1; stroke-linejoin: bevel; }
  .cp-pcb-svg .trace-sub { fill: none; stroke: rgba(255, 0, 60, 0.28); stroke-width: 1.2; stroke-linejoin: bevel; }
  .cp-pcb-svg .trace-active { fill: none; stroke: #00F0FF; stroke-width: 3.1; stroke-linejoin: bevel; filter: drop-shadow(0 0 6px #00F0FF); }
  .cp-pcb-svg .trace-active-gold { fill: none; stroke: #FCEE0A; stroke-width: 3.2; stroke-linejoin: bevel; filter: drop-shadow(0 0 7px rgba(252, 238, 10, 0.9)); }
  .cp-perk { position: absolute; transform: translate(-50%, -50%); z-index: 4; background: transparent; border: none; cursor: pointer; display: flex; flex-direction: column; align-items: center; padding: 0; transition: transform 0.14s ease; }
  .cp-perk:hover { transform: translate(-50%, -50%) scale(1.08); z-index: 8; }
  .cp-perk.selected { transform: translate(-50%, -50%) scale(1.1); z-index: 9; }
  .cp-perk-frame { position: relative; display: grid; place-items: center; background: linear-gradient(155deg, rgba(16, 12, 6, 0.94), rgba(3, 8, 16, 0.96)); clip-path: polygon(16% 0%, 84% 0%, 100% 16%, 100% 84%, 84% 100%, 16% 100%, 0% 84%, 0% 16%); border: 2px solid var(--pcol, #FCEE0A); color: var(--pcol, #FCEE0A); }
  .cp-perk.keystone .cp-perk-frame { width: 50px; height: 50px; }
  .cp-perk.satellite .cp-perk-frame { width: 40px; height: 40px; --pcol: #00F0FF; background: linear-gradient(155deg, rgba(4, 18, 28, 0.94), rgba(2, 6, 14, 0.97)); }
  .cp-perk.satellite.accent-red .cp-perk-frame { --pcol: #FF003C; background: linear-gradient(155deg, rgba(28, 4, 12, 0.94), rgba(4, 6, 12, 0.97)); }
  .cp-perk.legend .cp-perk-frame { width: 60px; height: 60px; --pcol: #FCEE0A; clip-path: polygon(50% 0%, 88% 12%, 100% 50%, 88% 88%, 50% 100%, 12% 88%, 0% 50%, 12% 12%); background: radial-gradient(circle, rgba(252, 238, 10, 0.26) 0%, rgba(18, 12, 4, 0.96) 72%); box-shadow: 0 0 22px rgba(252, 238, 10, 0.42); }
  .cp-perk.selected .cp-perk-frame { border-color: #fff; box-shadow: 0 0 22px var(--pcol, #FCEE0A), 0 0 8px #fff; }
  .cp-perk-frame svg { width: 58%; height: 58%; stroke: currentColor; fill: none; stroke-width: 1.85; stroke-linecap: round; stroke-linejoin: round; }
  .cp-perk-pips { position: absolute; right: -7px; top: 50%; transform: translateY(-50%); display: flex; flex-direction: column; gap: 2px; }
  .cp-pip { width: 3.5px; height: 6px; background: var(--pcol, #FCEE0A); }
  .cp-perk-rank { margin-top: -5px; position: relative; z-index: 2; font-family: var(--mono); font-size: 0.52rem; font-weight: 700; padding: 1px 4px; background: #04080f; border: 1px solid var(--pcol, #FCEE0A); color: var(--pcol, #FCEE0A); }
  .cp-perk.satellite .cp-perk-rank { --pcol: #00F0FF; }
  .cp-perk.satellite.accent-red .cp-perk-rank { --pcol: #FF003C; }
  .cp-perk-name { margin-top: 2px; font-family: var(--mono); font-size: 0.52rem; color: rgba(255, 255, 255, 0.92); background: rgba(2, 6, 14, 0.86); padding: 1px 4px; border: 1px solid rgba(255, 255, 255, 0.14); white-space: nowrap; max-width: 118px; overflow: hidden; text-overflow: ellipsis; }
  .cp-perk.selected .cp-perk-name { color: var(--cp-yellow); border-color: rgba(252, 238, 10, 0.65); }

  .cp-perk-inspector { display: flex; flex-direction: column; gap: 0.6rem; padding: 0.82rem 0.9rem; background: rgba(3, 8, 18, 0.88); border: 1px solid rgba(var(--cyan-rgb), 0.48); border-top: 2px solid var(--cp-yellow); clip-path: polygon(0 0, 100% 0, 100% calc(100% - 14px), calc(100% - 14px) 100%, 0 100%); overflow-y: auto; }
  .insp-meta { display: flex; justify-content: space-between; align-items: center; font-size: 0.58rem; letter-spacing: 0.1em; color: rgba(var(--cyan-rgb), 0.8); }
  .insp-tier { padding: 0.12rem 0.4rem; border: 1px solid var(--cp-yellow); color: var(--cp-yellow); background: rgba(252, 238, 10, 0.1); font-weight: 700; }
  .insp-head { display: flex; gap: 0.65rem; align-items: center; border-bottom: 1px solid rgba(var(--cyan-rgb), 0.25); padding-bottom: 0.58rem; }
  .insp-icon-box { width: 44px; height: 44px; flex-shrink: 0; display: grid; place-items: center; border: 1.5px solid var(--cp-yellow); background: rgba(252, 238, 10, 0.08); color: var(--cp-yellow); clip-path: polygon(16% 0%, 84% 0%, 100% 16%, 100% 84%, 84% 100%, 16% 100%, 0% 84%, 0% 16%); }
  .insp-icon-box svg { width: 62%; height: 62%; stroke: currentColor; fill: none; stroke-width: 1.85; }
  .insp-title { font-family: var(--display); font-size: 0.96rem; font-weight: 700; letter-spacing: 0.06em; color: var(--cp-yellow); line-height: 1.15; }
  .insp-req { font-size: 0.58rem; color: #ff8ea7; letter-spacing: 0.08em; margin-top: 0.2rem; }
  .insp-desc { font-size: 0.72rem; line-height: 1.5; color: rgba(255, 255, 255, 0.88); margin: 0; }
  .insp-ranks { display: flex; flex-direction: column; gap: 0.3rem; }
  .insp-rank-row { font-size: 0.63rem; line-height: 1.38; padding: 0.3rem 0.44rem; background: rgba(0, 12, 24, 0.68); border-left: 2px solid var(--cyan); color: rgba(255, 255, 255, 0.84); }
  .insp-rank-row b { color: var(--cp-yellow); }
  .insp-label { font-size: 0.58rem; letter-spacing: 0.12em; color: var(--cyan); text-transform: uppercase; }
  .insp-projects { display: flex; flex-wrap: wrap; gap: 0.32rem; }
  .insp-proj-chip { font-family: var(--mono); font-size: 0.58rem; letter-spacing: 0.06em; padding: 0.22rem 0.46rem; background: rgba(var(--cp-red-rgb), 0.14); border: 1px solid rgba(var(--cp-red-rgb), 0.62); color: #ff99af; cursor: pointer; }
  .insp-proj-chip:hover { background: var(--cp-red); color: #000; font-weight: 700; }
  .cp-prog-box { margin-top: auto; border-top: 1px solid rgba(var(--cp-red-rgb), 0.42); padding-top: 0.55rem; display: flex; flex-direction: column; gap: 0.36rem; }
  .cp-prog-top { display: flex; justify-content: space-between; font-size: 0.6rem; color: var(--cyan); }
  .cp-prog-top b { color: var(--cp-yellow); }
  .cp-prog-track { height: 5px; background: rgba(255, 255, 255, 0.12); overflow: hidden; }
  .cp-prog-fill { height: 100%; width: 100%; background: linear-gradient(90deg, var(--cyan), var(--cp-yellow)); }
  .cp-rewards { display: grid; grid-template-columns: repeat(5, 1fr); gap: 0.25rem; }
  .cp-reward-cell { text-align: center; font-size: 0.56rem; font-weight: 700; padding: 0.2rem 0; border: 1px solid rgba(var(--cyan-rgb), 0.55); background: rgba(var(--cyan-rgb), 0.12); color: var(--cp-yellow); }

  /* PING */
  .ping-grid { display: grid; grid-template-columns: minmax(220px, 40%) 1fr; gap: 1rem; margin-top: 0.4rem; }
  .ping-card { border: 1px solid rgba(var(--cyan-rgb), 0.4); background: rgba(1, 6, 15, 0.78); padding: 1rem; display: flex; flex-direction: column; gap: 0.58rem; }
  .ping-row { display: flex; justify-content: space-between; align-items: center; gap: 0.5rem; padding: 0.5rem 0.62rem; border: 1px solid rgba(var(--cyan-rgb), 0.28); background: rgba(0, 10, 22, 0.7); }
  .ping-row span { font-size: 0.68rem; color: #fff; word-break: break-all; }
  .ping-copy-btn { font-family: var(--mono); font-size: 0.56rem; font-weight: 700; padding: 0.22rem 0.44rem; border: 1px solid var(--cp-yellow); color: var(--cp-yellow); background: rgba(252, 238, 10, 0.1); cursor: pointer; }
  .ping-copy-btn:hover { background: var(--cp-yellow); color: #000; }
  .ping-intents { display: flex; flex-wrap: wrap; gap: 0.35rem; }
  .intent-chip { font-family: var(--mono); font-size: 0.58rem; letter-spacing: 0.06em; padding: 0.26rem 0.5rem; cursor: pointer; background: rgba(1, 6, 16, 0.8); border: 1px solid rgba(var(--cyan-rgb), 0.38); color: rgba(255, 255, 255, 0.8); }
  .intent-chip.active { border-color: var(--cp-yellow); background: rgba(252, 238, 10, 0.14); color: var(--cp-yellow); }
  .ping-field label { display: block; font-size: 0.58rem; letter-spacing: 0.1em; color: var(--cyan); margin-bottom: 0.2rem; }
  .ping-input, .ping-textarea { width: 100%; font-family: var(--mono); font-size: 0.74rem; color: #fff; background: rgba(0, 6, 14, 0.9); border: 1px solid rgba(var(--cyan-rgb), 0.42); padding: 0.46rem 0.6rem; outline: none; }
  .ping-input:focus, .ping-textarea:focus { border-color: var(--cp-yellow); }
  .ping-submit-row { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 0.5rem; }
  .ping-bytes { font-size: 0.56rem; color: var(--cyan); }
  .ping-status { padding: 0.6rem 0.74rem; border: 1px solid #5ef2c8; background: rgba(94, 242, 200, 0.1); color: #d6fff2; font-size: 0.68rem; display: flex; flex-direction: column; gap: 0.45rem; }

  /* MODE 3: RIPPERDOC CYBERWARE (FULL HEIGHT — NO DOCK) */
  #hud-cyberware {
    flex-direction: column; padding: 12px 14px 14px; gap: 10px;
    background: radial-gradient(ellipse at 37% 16%, rgba(255, 0, 60, 0.18) 0%, rgba(16, 4, 16, 0.92) 46%, rgba(2, 6, 12, 0.98) 100%);
    overflow: hidden;
  }
  .cw-topbar { display: flex; align-items: center; justify-content: space-between; gap: 0.65rem; padding: 0.4rem 0.76rem; background: linear-gradient(90deg, rgba(255, 0, 60, 0.14) 0%, rgba(4, 9, 18, 0.92) 32%, rgba(4, 9, 18, 0.92) 68%, rgba(0, 240, 255, 0.1) 100%); border: 1px solid rgba(var(--cp-red-rgb), 0.52); clip-path: polygon(0 0, calc(100% - 10px) 0, 100% 10px, 100% 100%, 10px 100%, 0 calc(100% - 10px)); flex-shrink: 0; }
  .cw-top-left { display: flex; align-items: center; gap: 0.6rem; font-family: var(--display); font-size: 0.72rem; letter-spacing: 0.08em; }
  .cw-top-left .lvl { color: var(--cyan); font-weight: 700; }
  .cw-top-left .cred { color: #5ef2c8; font-weight: 700; }
  .cw-menu-tabs { display: flex; align-items: center; gap: 0.25rem; }
  .cw-menu-tab { font-family: var(--display); font-size: 0.7rem; font-weight: 600; letter-spacing: 0.11em; padding: 0.26rem 0.62rem; background: transparent; border: none; border-bottom: 2px solid transparent; color: rgba(255, 130, 155, 0.78); cursor: pointer; }
  .cw-menu-tab.active { color: var(--cyan); border-bottom-color: var(--cyan); }
  .cw-facet-bar { display: flex; align-items: center; gap: 0.28rem; flex-wrap: wrap; justify-content: flex-end; }
  .cw-facet-btn { font-family: var(--mono); font-size: 0.56rem; letter-spacing: 0.07em; padding: 0.22rem 0.44rem; background: rgba(2, 7, 15, 0.78); border: 1px solid rgba(var(--cyan-rgb), 0.3); color: rgba(255, 255, 255, 0.74); cursor: pointer; }
  .cw-facet-btn.active { border-color: var(--cp-yellow); background: rgba(252, 238, 10, 0.14); color: var(--cp-yellow); }

  .cw-arena { flex: 1; min-height: 0; display: grid; grid-template-columns: 48px minmax(195px, 1fr) 254px minmax(195px, 1fr) 48px 340px; gap: 0.6rem; align-items: stretch; }
  .cw-gauge { display: flex; flex-direction: column; align-items: center; justify-content: space-between; padding: 0.5rem 0.15rem; border: 1px solid rgba(var(--cp-red-rgb), 0.26); background: rgba(3, 6, 12, 0.58); }
  .cw-gauge.right { border-color: rgba(var(--cyan-rgb), 0.26); }
  .cw-gauge-icon { width: 24px; height: 24px; color: var(--cp-yellow); }
  .cw-gauge.right .cw-gauge-icon { color: var(--cyan); }
  .cw-gauge-icon svg { width: 100%; height: 100%; stroke: currentColor; fill: none; stroke-width: 1.7; }
  .cw-gauge-track { flex: 1; width: 100%; display: flex; flex-direction: column-reverse; justify-content: space-between; align-items: center; padding: 6px 0; gap: 2px; }
  .cw-tick { width: 18px; height: 3px; background: rgba(255, 255, 255, 0.08); }
  .cw-tick.cap-on { background: var(--cp-yellow); box-shadow: 0 0 6px rgba(252, 238, 10, 0.55); width: 22px; }
  .cw-tick.cap-red { background: rgba(255, 0, 60, 0.42); width: 26px; }
  .cw-tick.cap-red.cap-on { background: var(--cp-red); box-shadow: 0 0 8px rgba(255, 0, 60, 0.78); }
  .cw-tick.arm-on { background: var(--cyan); box-shadow: 0 0 6px rgba(0, 240, 255, 0.65); width: 22px; }
  .cw-gauge-val { font-family: var(--display); font-size: 0.76rem; font-weight: 700; padding: 0.14rem 0.26rem; background: rgba(252, 238, 10, 0.16); border: 1px solid var(--cp-yellow); color: var(--cp-yellow); min-width: 38px; text-align: center; }
  .cw-gauge.right .cw-gauge-val { background: rgba(0, 240, 255, 0.14); border-color: var(--cyan); color: var(--cyan); }
  .cw-gauge-lbl { font-size: 0.46rem; letter-spacing: 0.11em; color: rgba(255, 255, 255, 0.56); }

  .cw-col { display: flex; flex-direction: column; justify-content: space-around; gap: 0.35rem; min-height: 0; }
  .cw-sys-group { display: flex; flex-direction: column; gap: 0.28rem; }
  .cw-col.left .cw-sys-group { align-items: flex-end; }
  .cw-col.right .cw-sys-group { align-items: flex-start; }
  .cw-sys-label { font-family: var(--display); font-size: 0.62rem; font-weight: 700; letter-spacing: 0.12em; color: rgba(255, 118, 148, 0.86); }
  .cw-sys-group.active-sys .cw-sys-label { color: var(--cp-yellow); }
  .cw-slots-row { display: flex; gap: 0.38rem; align-items: center; }
  .cw-col.left .cw-slots-row { justify-content: flex-end; }
  .cw-col.right .cw-slots-row { justify-content: flex-start; }
  .cw-slot {
    position: relative; width: 52px; height: 52px; padding: 4px;
    background: linear-gradient(155deg, rgba(24, 14, 10, 0.92), rgba(6, 9, 16, 0.96));
    border: 1px solid rgba(255, 0, 60, 0.52); border-bottom: 2px solid var(--tier-col, #FCEE0A);
    clip-path: polygon(0 0, calc(100% - 7px) 0, 100% 7px, 100% 100%, 7px 100%, 0 calc(100% - 7px));
    color: var(--tier-col, #FCEE0A); display: flex; flex-direction: column; align-items: center; justify-content: center; cursor: pointer;
    transition: transform 0.14s ease, border-color 0.14s ease, opacity 0.18s ease;
  }
  .cw-slot.iconic { --tier-col: #FCEE0A; }
  .cw-slot.tier5 { --tier-col: #00F0FF; background: linear-gradient(155deg, rgba(6, 20, 30, 0.92), rgba(4, 8, 15, 0.96)); }
  .cw-slot.tier4 { --tier-col: #c67cff; background: linear-gradient(155deg, rgba(24, 10, 34, 0.92), rgba(5, 7, 15, 0.96)); }
  .cw-slot.crimson { --tier-col: #FF003C; background: linear-gradient(155deg, rgba(34, 6, 14, 0.92), rgba(5, 7, 14, 0.96)); }
  .cw-slot svg { width: 24px; height: 24px; stroke: currentColor; fill: none; stroke-width: 1.75; }
  .cw-slot-tag { position: absolute; bottom: 2px; left: 3px; right: 3px; font-size: 0.42rem; text-align: center; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; color: rgba(255, 255, 255, 0.86); }
  .cw-slot-cost { position: absolute; top: 2px; right: 4px; font-size: 0.43rem; font-weight: 700; color: rgba(255, 255, 255, 0.72); }
  .cw-slot.os-wide { width: 118px; height: 54px; flex-direction: row; justify-content: space-between; padding: 4px 10px 8px 8px; border-color: rgba(252, 238, 10, 0.72); background: linear-gradient(135deg, rgba(46, 8, 18, 0.95), rgba(14, 10, 6, 0.96)); }
  .cw-slot.os-wide svg { width: 34px; height: 34px; }
  .cw-ram-pips { display: grid; grid-template-columns: repeat(2, 5px); gap: 3px; }
  .cw-ram-pips i { display: block; width: 5px; height: 5px; border-radius: 50%; background: #c67cff; }
  .cw-ram-pips i:nth-child(3n) { background: var(--cp-yellow); }
  .cw-slot:hover, .cw-slot.selected { border-color: #fff; box-shadow: 0 0 18px var(--tier-col); transform: scale(1.06); z-index: 6; }
  .cw-slot.dimmed { opacity: 0.22; filter: grayscale(0.75); }
  .cw-slot.unequipped { opacity: 0.34; border-style: dashed; filter: grayscale(0.9); }
  .cw-slot.unequipped::after { content: 'OFF'; position: absolute; inset: 0; display: grid; place-items: center; font-size: 0.48rem; font-weight: 700; color: #ff6e8c; background: rgba(0, 0, 0, 0.56); }

  .cw-body-stage { position: relative; display: flex; align-items: center; justify-content: center; overflow: hidden; background: radial-gradient(ellipse at 50% 42%, rgba(255, 0, 60, 0.14) 0%, rgba(0, 240, 255, 0.05) 38%, transparent 72%); border-left: 1px solid rgba(255, 0, 60, 0.16); border-right: 1px solid rgba(0, 240, 255, 0.16); }
  .cw-body-img { position: relative; z-index: 1; width: 100%; height: 100%; object-fit: cover; object-position: 50% 42%; pointer-events: none; transform: scale(1.06); filter: drop-shadow(0 0 22px rgba(255, 0, 60, 0.26)); -webkit-mask-image: radial-gradient(ellipse 68% 92% at 50% 50%, #000 58%, transparent 98%); mask-image: radial-gradient(ellipse 68% 92% at 50% 50%, #000 58%, transparent 98%); }
  .cw-scan-beam { position: absolute; left: 0; right: 0; height: 22px; z-index: 2; pointer-events: none; background: linear-gradient(to bottom, transparent, rgba(0, 240, 255, 0.26), transparent); animation: cwScan 5.2s ease-in-out infinite; }
  @keyframes cwScan { 0%, 100% { top: 4%; opacity: 0.35; } 50% { top: 88%; opacity: 0.85; } }
  .cw-callout-svg { position: absolute; inset: 0; width: 100%; height: 100%; z-index: 3; pointer-events: none; }

  .cw-dossier { display: flex; flex-direction: column; gap: 0.56rem; padding: 0.86rem 0.94rem; background: rgba(5, 8, 16, 0.9); border: 1px solid rgba(var(--cp-red-rgb), 0.52); border-top: 2px solid var(--cp-yellow); clip-path: polygon(0 0, 100% 0, 100% calc(100% - 14px), calc(100% - 14px) 100%, 0 100%); overflow-y: auto; min-height: 0; }
  .cwd-meta { display: flex; justify-content: space-between; align-items: center; gap: 0.35rem; flex-wrap: wrap; font-size: 0.54rem; letter-spacing: 0.08em; }
  .cwd-rarity { padding: 0.14rem 0.38rem; font-weight: 700; border: 1px solid var(--cp-yellow); background: rgba(252, 238, 10, 0.1); }
  .cwd-facet { color: var(--cyan); }
  .cwd-cost { color: #ff8ea7; font-weight: 700; }
  .cwd-head { display: flex; gap: 0.6rem; align-items: center; border-bottom: 1px solid rgba(var(--cyan-rgb), 0.22); padding-bottom: 0.52rem; }
  .cwd-icon { width: 44px; height: 44px; flex-shrink: 0; display: grid; place-items: center; border: 1.5px solid var(--tier-col, #FCEE0A); background: rgba(252, 238, 10, 0.08); color: var(--tier-col, #FCEE0A); clip-path: polygon(0 0, calc(100% - 8px) 0, 100% 8px, 100% 100%, 8px 100%, 0 calc(100% - 8px)); }
  .cwd-icon svg { width: 60%; height: 60%; stroke: currentColor; fill: none; stroke-width: 1.75; }
  .cwd-title { font-family: var(--display); font-size: 0.94rem; font-weight: 700; letter-spacing: 0.05em; color: var(--cp-yellow); line-height: 1.18; }
  .cwd-slot-sub { font-size: 0.55rem; color: rgba(255, 130, 155, 0.9); letter-spacing: 0.08em; margin-top: 0.16rem; }
  .cwd-desc { font-size: 0.74rem; line-height: 1.54; color: rgba(255, 255, 255, 0.9); margin: 0; }
  .cwd-mods { display: flex; flex-direction: column; gap: 0.28rem; }
  .cwd-mod { font-size: 0.63rem; line-height: 1.38; padding: 0.28rem 0.46rem; background: rgba(0, 14, 24, 0.72); border-left: 2px solid #5ef2c8; color: #d6fff2; }
  .cwd-label { font-size: 0.56rem; letter-spacing: 0.11em; color: var(--cyan); text-transform: uppercase; }
  .cwd-links { display: flex; flex-wrap: wrap; gap: 0.32rem; }
  .cwd-chip { font-family: var(--mono); font-size: 0.56rem; letter-spacing: 0.05em; padding: 0.24rem 0.48rem; background: rgba(var(--cp-red-rgb), 0.14); border: 1px solid rgba(var(--cp-red-rgb), 0.62); color: #ff99af; cursor: pointer; }
  .cwd-chip:hover { background: var(--cp-red); color: #000; font-weight: 700; }
  .cwd-chip.perk { background: rgba(var(--cyan-rgb), 0.1); border-color: rgba(var(--cyan-rgb), 0.55); color: var(--cyan); }
  .cwd-chip.perk:hover { background: var(--cyan); color: #000; }
  .cwd-equip-btn { font-family: var(--mono); font-size: 0.62rem; font-weight: 700; letter-spacing: 0.09em; padding: 0.44rem 0.62rem; background: rgba(94, 242, 200, 0.14); border: 1px solid #5ef2c8; color: #5ef2c8; cursor: pointer; }
  .cwd-equip-btn:hover { background: #5ef2c8; color: #000; }
  .cwd-equip-btn.off { background: rgba(252, 238, 10, 0.14); border-color: var(--cp-yellow); color: var(--cp-yellow); }
  .cwd-archetype { margin-top: auto; border-top: 1px solid rgba(var(--cp-red-rgb), 0.42); padding-top: 0.5rem; display: flex; flex-direction: column; gap: 0.28rem; }
  .cwd-arch-top { display: flex; justify-content: space-between; font-size: 0.56rem; color: var(--gold); }
  .cwd-arch-name { font-family: var(--display); font-size: 0.8rem; font-weight: 700; color: #fff; }
  .cwd-reset-btn { font-family: var(--mono); font-size: 0.54rem; padding: 0.2rem 0.44rem; background: rgba(255, 255, 255, 0.06); border: 1px solid rgba(255, 255, 255, 0.35); color: #fff; cursor: pointer; align-self: flex-start; }

  /* TOAST & CMD PALETTE */
  .toast-pill { position: fixed; left: 50%; top: 18px; transform: translate(-50%, -14px); z-index: 400; pointer-events: none; opacity: 0; transition: all 0.22s ease; font-family: var(--mono); font-size: 0.66rem; font-weight: 700; letter-spacing: 0.11em; padding: 0.45rem 0.9rem; background: rgba(3, 10, 20, 0.94); border: 1px solid var(--cp-yellow); color: var(--cp-yellow); box-shadow: 0 0 22px rgba(252, 238, 10, 0.35); clip-path: polygon(0 0, calc(100% - 10px) 0, 100% 10px, 100% 100%, 10px 100%, 0 calc(100% - 10px)); }
  .toast-pill.show { opacity: 1; transform: translate(-50%, 0); }

  .cmd-overlay { position: fixed; inset: 0; z-index: 300; display: grid; place-items: center; padding: 16px; background: rgba(1, 5, 12, 0.8); backdrop-filter: blur(10px); }
  .cmd-modal { width: min(640px, 96vw); max-height: 82vh; display: flex; flex-direction: column; background: rgba(3, 9, 18, 0.96); border: 1px solid var(--cyan); border-top: 2px solid var(--cp-yellow); clip-path: polygon(0 0, calc(100% - 14px) 0, 100% 14px, 100% 100%, 14px 100%, 0 calc(100% - 14px)); overflow: hidden; }
  .cmd-breach { display: flex; align-items: center; justify-content: space-between; gap: 0.5rem; flex-wrap: wrap; padding: 0.52rem 0.85rem; background: rgba(255, 0, 60, 0.12); border-bottom: 1px solid rgba(var(--cp-red-rgb), 0.42); font-size: 0.58rem; color: #ff99af; }
  .hex-strip { display: flex; gap: 0.3rem; align-items: center; }
  .hex-cell { font-family: var(--mono); font-size: 0.62rem; font-weight: 700; padding: 0.16rem 0.4rem; background: rgba(0, 0, 0, 0.72); border: 1px solid rgba(var(--cyan-rgb), 0.45); color: var(--cyan); cursor: pointer; }
  .hex-cell.hit { background: var(--cp-yellow); border-color: var(--cp-yellow); color: #000; }
  .cmd-input-wrap { display: flex; align-items: center; gap: 0.55rem; padding: 0.65rem 0.85rem; border-bottom: 1px solid rgba(var(--cyan-rgb), 0.3); }
  .cmd-input-wrap span { color: var(--cp-yellow); font-weight: 700; }
  .cmd-input-wrap input { flex: 1; background: transparent; border: none; outline: none; color: #fff; font-family: var(--mono); font-size: 0.84rem; }
  .cmd-list { overflow-y: auto; max-height: 360px; padding: 0.4rem; display: flex; flex-direction: column; gap: 0.25rem; }
  .cmd-item { display: flex; justify-content: space-between; align-items: center; width: 100%; text-align: left; padding: 0.5rem 0.68rem; background: transparent; border: 1px solid transparent; color: rgba(255, 255, 255, 0.88); font-family: var(--mono); font-size: 0.72rem; cursor: pointer; }
  .cmd-item:hover, .cmd-item.active { background: rgba(var(--cyan-rgb), 0.14); border-color: var(--cp-yellow); color: var(--cp-yellow); }
  .cmd-kind { font-size: 0.54rem; padding: 0.12rem 0.36rem; border: 1px solid rgba(var(--cyan-rgb), 0.42); color: var(--cyan); }
  .cmd-empty { padding: 0.8rem; font-size: 0.72rem; color: rgba(255, 255, 255, 0.6); }

  @media (prefers-reduced-motion: reduce) {
    .logo-glitch-slice, .cw-scan-beam, .kiroshi-scanbar { display: none !important; animation: none !important; }
    .dive-overlay.diving { animation: none !important; }
  }

  @media (max-width: 1120px) {
    .cw-arena { grid-template-columns: 38px 1fr 170px 1fr 38px; overflow-y: auto; }
    .cw-dossier { grid-column: 1 / -1; }
    .cp-tree-workspace { grid-template-columns: 1fr; }
    .dossier-grid { grid-template-columns: 1fr; }
  }

  @media (max-width: 860px) {
    #hud-deck { padding: 8px; overflow-y: auto; gap: 8px; }
    .deck-header { height: auto; flex-wrap: wrap; padding: 0.55rem 0.65rem; gap: 0.45rem; }
    .deck-ram { display: none; }
    .deck-body { grid-template-columns: minmax(0, 1fr); flex: 0 0 auto; transform: none !important; }
    .deck-rail { flex-direction: row; flex-wrap: nowrap; overflow-x: auto; width: 100%; max-width: 100%; min-width: 0; min-height: 56px; flex-shrink: 0; padding: 0.45rem; gap: 0.4rem; }
    .rail-label { display: none; }
    .hack-item { width: auto; flex-shrink: 0; padding: 0.45rem 0.62rem; font-size: 0.7rem; }
    .hack-item.bio { margin-top: 0; }
    .deck-content { padding: 0.9rem; overflow: visible; }
    .kiroshi-grid, .journal-grid, .ping-grid, .spec-table { grid-template-columns: 1fr; }
    .kiroshi-box { max-width: 240px; }
    #hud-cyberware { overflow-y: auto; padding: 8px; }
    .cw-topbar { flex-wrap: wrap; }
    .cw-arena { grid-template-columns: 1fr; overflow-y: visible; }
    .cw-gauge, .cw-body-stage { display: none; }
    .cw-col.left .cw-sys-group, .cw-col.right .cw-sys-group { align-items: flex-start; }
    .cw-col.left .cw-slots-row, .cw-col.right .cw-slots-row { justify-content: flex-start; flex-wrap: wrap; }
    .hdr-utils { width: 100%; justify-content: space-between; }
  }
</style>
