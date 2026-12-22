<script lang="ts">
  import { cyberwareSystems } from '$lib/data/cyberwareSystems';
</script>

<section class="panel">
  <a href="/" class="back">← Portfolio menu</a>
  <h1>Life</h1>
  <div class="systems">
    <img src="/images/body.webp" alt="Cyberware body scan" />
    <div>
      <a class="back" href="/cyberdeck#cyberware">Explore interactive loadout →</a><br />
      <h2 class="eyebrow">Cyberware systems</h2>
      <p>A cyberdeck view of how I work. Open a system to explore the skills behind it.</p>
      {#each cyberwareSystems as system, i}
        <details open={i === 0}>
          <summary><span>0{i + 1} //</span> {system.title}</summary>
          {#each system.items as item}
            <article>
              <h3>{item.name} <span>{item.level}%</span></h3>
              <p>{item.description}</p>
            </article>
          {/each}
          <a class="back" href="/?section={i === 0 ? 'profile' : i === 1 ? 'projects' : 'experience'}"
            >{i === 0 ? 'Profile' : i === 1 ? 'Projects' : 'Experience'} →</a
          >
        </details>
      {/each}
    </div>
  </div>
</section>

<style>
  .systems {
    display: grid;
    grid-template-columns: 35% 1fr;
    gap: 5vw;
  }
  img {
    width: 100%;
    max-height: 70vh;
    object-fit: contain;
    border: 1px solid var(--line);
    background: #070e10;
  }
  details {
    background: #091518;
    border: 1px solid var(--line);
    margin-bottom: 12px;
    padding: 0 20px;
  }
  summary {
    padding: 16px 0;
    font: bold 18px/1.5 monospace;
    color: var(--teal);
  }
  h3 span {
    white-space: nowrap;
  }
  summary:hover,
  span {
    color: var(--gold);
  }
  article {
    border-top: 1px solid var(--line);
    padding-top: 15px;
  }
  h3 {
    font-size: 17px;
    display: flex;
    gap: 14px;
    justify-content: space-between;
  }
  p {
    margin-top: 6px;
  }
  .back {
    margin-bottom: 10px;
  }
  @media (max-width: 740px) {
    .systems {
      grid-template-columns: 1fr;
    }
    img {
      height: 235px;
    }
    summary {
      font-size: 16px;
    }
    details {
      padding: 0 12px;
    }
  }
</style>
