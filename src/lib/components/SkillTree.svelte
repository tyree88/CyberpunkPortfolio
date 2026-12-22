<script lang="ts">
  import { portfolioData } from '$lib/data/portfolioData';
  const disciplines = [
    {
      name: 'Frontend',
      category: 'FRONTEND TECH',
      branches: [
        {
          name: 'Frameworks',
          skills: ['JavaScript/TypeScript', 'Svelte/SvelteKit', 'React', 'Next.js'],
          description: 'Build interactive applications with typed components and server-rendered pages.',
        },
        {
          name: 'Visual FX',
          skills: ['CSS/SASS', 'GSAP Animations', 'Three.js/WebGL'],
          description: 'Style interfaces, choreograph motion and render interactive 3D scenes.',
        },
        {
          name: 'Prototyping',
          skills: ['Webflow', 'Framer', 'Lovable', 'Bolt.new'],
          description: 'Turn interface ideas into working prototypes with visual and AI-assisted tools.',
        },
      ],
    },
    {
      name: 'LLM tools',
      category: 'LLM TOOLS',
      branches: [
        {
          name: 'AI editors',
          skills: ['Cursor', 'Replit', 'Windsurf'],
          description: 'Write, navigate and iterate on code in AI-assisted development environments.',
        },
        {
          name: 'Models',
          skills: ['ChatGPT', 'Claude', 'DeepSeek'],
          description: 'Explore solutions, draft code and compare approaches with language models.',
        },
      ],
    },
    {
      name: 'Agents',
      category: 'AGENTIC TECH',
      branches: [
        {
          name: 'Model stack',
          skills: ['Hugging Face', 'LangChain'],
          description: 'Connect models and data to build language-driven applications.',
        },
        {
          name: 'Automation',
          skills: ['n8n Automation', 'CrewAI'],
          description: 'Coordinate tools, agents and repeatable workflows.',
        },
      ],
    },
    {
      name: 'Augments',
      category: 'AI TOOL AUGMENTATIONS',
      branches: [
        {
          name: 'Creative',
          skills: ['UI/UX Design', 'Midjourney', 'Runway AI'],
          description: 'Plan user flows and explore visual concepts with generative tools.',
        },
        {
          name: 'Knowledge',
          skills: ['Obsidian', 'Notion AI', 'NotebookLM', 'Google AI Studio'],
          description: 'Organize research, connect notes and test prompts against source material.',
        },
        {
          name: 'Systems',
          skills: ['MCP Servers', 'Hugging Face', 'Performance Optimization', 'Security Implementation'],
          description: 'Connect AI tools to services and improve application performance and security.',
        },
      ],
    },
  ];
  const glyphs = [
    'M8 5 1 12l7 7M16 5l7 7-7 7M14 2l-4 20',
    'M14 2 4 14h7l-1 8 10-12h-7z',
    'M12 2 2 7l10 5 10-5zM2 12l10 5 10-5M2 17l10 5 10-5',
  ];
  let index = 0;
  let selected = 'Svelte/SvelteKit';
  let list = false;
  $: tree = disciplines[index];
  $: levels = new Map(portfolioData.skills[tree.category].map((skill) => [skill.name, skill.level]));
  $: branch = tree.branches.find((b) => b.skills.includes(selected)) ?? tree.branches[0];
  function switchTree(i: number) {
    index = i;
    selected = disciplines[i].branches[0].skills[0];
  }
</script>

<div class="toolbar">
  <div class="tabs" role="group" aria-label="Skill discipline">
    {#each disciplines as item, i}
      <button aria-pressed={index === i} on:click={() => switchTree(i)}>{item.name}</button>
    {/each}
  </div>
  <button class="mode" on:click={() => (list = !list)}>{list ? 'Tree' : 'List'} view</button>
</div>
<div class="readout" aria-live="polite">
  <div>
    <small>{branch.name} // Proficiency</small>
    <h2>{selected}</h2>
  </div>
  <strong>{levels.get(selected)}%</strong>
  <p>{branch.description}</p>
  <div class="bar"><i style:width="{levels.get(selected)}%"></i></div>
</div>
<div class="map" class:list>
  <div class="root">{tree.category} <span>// {levels.size} skills</span></div>
  <div class="branches">
    {#each tree.branches as group, i}
      <section class:lit={group === branch}>
        <h3>{group.name}</h3>
        {#each group.skills as skill, j}
          <div class="node" class:path={group === branch && j <= branch.skills.indexOf(selected)}>
            <button aria-pressed={selected === skill} on:click={() => (selected = skill)}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d={glyphs[i]} /></svg>
              {skill} <span>{levels.get(skill)}%</span>
            </button>
            {#if selected === skill}<p class="mobile-detail">{branch.description}</p>{/if}
          </div>
        {/each}
      </section>
    {/each}
  </div>
</div>

<style>
  button,
  .root,
  small,
  h3 {
    font: bold 14px/1.3 monospace;
    letter-spacing: 1px;
    text-transform: uppercase;
  }
  button {
    min-height: 44px;
    color: #ff827e;
    background: #200f17;
    border: 1px solid #a54449;
    padding: 10px 14px;
  }
  button:hover {
    color: white;
    border-color: white;
  }
  .toolbar,
  .tabs,
  .node button {
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .toolbar {
    justify-content: space-between;
    flex-wrap: wrap;
  }
  .tabs button[aria-pressed='true'] {
    background: #ff716b;
    color: #150a0e;
    border-color: #ff9681;
  }
  .mode {
    color: var(--teal);
    background: #07191c;
    border-color: #378b91;
  }
  .readout {
    margin: 18px 0 0;
    padding: 20px;
    display: grid;
    grid-template-columns: auto max-content 1fr;
    align-items: center;
    gap: 12px 24px;
    background: linear-gradient(100deg, #2b2117, #100f16);
    border-left: 4px solid var(--gold);
  }
  strong,
  h2,
  small {
    color: var(--gold);
  }
  small {
    font-size: 11px;
  }
  strong {
    font:
      900 27px Orbitron,
      sans-serif;
  }
  p {
    margin: 0;
    font-size: 15px;
    line-height: 1.45;
  }
  .bar {
    grid-column: 1/-1;
    background: #382f27;
    height: 6px;
    mask-image: repeating-linear-gradient(105deg, black 0 14px, transparent 14px 17px);
  }
  i {
    display: block;
    height: 100%;
    background: var(--gold);
    transition: width 0.25s;
  }
  .map {
    padding: 26px 10px;
    background:
      radial-gradient(ellipse at center, #09404666, transparent 75%),
      radial-gradient(#32616a66 1px, transparent 1px) 0 0/16px 16px;
    border: 1px solid var(--line);
  }
  .root,
  h3 {
    text-align: center;
    color: var(--teal);
  }
  .root {
    width: fit-content;
    margin: auto;
    position: relative;
    padding: 10px 18px;
    background: #10383b;
    border: 1px solid var(--teal);
  }
  .root span {
    color: white;
  }
  .branches {
    display: flex;
    padding-top: 26px;
  }
  section {
    flex: 1;
    min-width: 0;
    position: relative;
    padding: 25px 10px 0;
    --wire: #49717b;
  }
  .lit {
    --wire: var(--teal);
  }
  h3 {
    color: #bed4d8;
    font-size: 13px;
  }
  .lit h3 {
    color: var(--teal);
  }
  .node {
    position: relative;
    padding-top: 25px;
  }
  .node:before,
  section:before,
  .root:before,
  section:after {
    content: '';
    position: absolute;
    left: 50%;
    top: 0;
    width: 2px;
    height: 23px;
    background: var(--wire);
  }
  .root:before {
    top: 100%;
    height: 27px;
    background: var(--teal);
  }
  section:after {
    height: 2px;
    width: 100%;
    left: 0;
  }
  section:first-child:after {
    left: 50%;
    width: 50%;
  }
  section:last-child:after {
    width: 50%;
  }
  .node:before {
    height: 25px;
    background: #49717b;
  }
  .path:before {
    background: var(--teal);
    box-shadow: 0 0 9px #53ffe6;
  }
  .node button {
    width: 100%;
    max-width: 310px;
    min-height: 54px;
    margin: auto;
    background: #091923;
    color: #d7e7eb;
    border-color: #40727d;
    text-transform: none;
    font-size: 15px;
    letter-spacing: 0;
    text-align: left;
    position: relative;
  }
  svg,
  .node span {
    flex-shrink: 0;
    color: var(--teal);
  }
  .node span {
    margin-left: auto;
    font-size: 13px;
  }
  .path button,
  .node button:hover {
    border-color: var(--teal);
    background: #103638;
  }
  .node button[aria-pressed='true'] {
    color: #110d04;
    background: var(--gold);
    border-color: var(--gold);
    box-shadow: 0 0 22px #ffda5733;
  }
  .node button[aria-pressed='true'] :is(svg, span) {
    color: inherit;
  }
  .list .branches {
    display: block;
  }
  .list section:before,
  .list section:after,
  .list .node:before,
  .list .root:before {
    display: none;
  }
  .list .node {
    padding-top: 5px;
  }
  .list button {
    max-width: none;
    min-height: 44px;
  }
  @media (max-width: 1150px) {
    .node button {
      padding: 8px;
      font-size: 13px;
    }
    .node svg {
      display: none;
    }
    section {
      padding-inline: 5px;
    }
    .tabs button {
      padding: 9px;
    }
  }
  .mobile-detail {
    display: none;
  }
  @media (max-width: 790px) {
    .mobile-detail {
      display: block;
      color: #ffeaaa;
      background: #261f13;
      padding: 10px;
      font-size: 14px;
    }
    .readout {
      grid-template-columns: 1fr auto;
      padding: 14px;
      column-gap: 10px;
    }
    p {
      grid-column: 1/-1;
    }
    h2 {
      font-size: 17px;
    }
    strong {
      font-size: 20px;
    }
    .tabs {
      display: grid;
      grid-template-columns: 1fr 1fr;
      width: 100%;
    }
    .branches {
      display: block;
      margin-left: 4px;
      padding-top: 0;
    }
    .root {
      margin: 0;
      text-align: left;
    }
    .root:before {
      display: none;
    }
    section {
      border-left: 2px solid var(--wire);
      padding: 20px 0 0 22px;
    }
    section:after {
      display: none;
    }
    section:before {
      top: 27px;
      left: 0;
      width: 16px;
      height: 2px;
    }
    h3 {
      text-align: left;
    }
    .node {
      padding-top: 16px;
    }
    .node:before {
      height: 16px;
      left: 16px;
    }
    .node button {
      max-width: none;
      font-size: 14px;
    }
    .list section {
      padding-left: 0;
      border: none;
    }
    .map {
      padding: 16px 10px;
    }
  }
</style>
