<script lang="ts">
  import { portfolioData } from '$lib/data/portfolioData';
  import SkillTree from './SkillTree.svelte';
  import ProjectCard from './ProjectCard.svelte';
  import ContactForm from './ContactForm.svelte';
  export let section: string;
  const { about, projects, experience } = portfolioData;
</script>

<section class="panel">
  <a class="back" href="/">← Main menu</a>
  <h1>{section === 'Projects' ? 'Selected projects' : section === 'Skills' ? 'Skill tree' : section}</h1>
  {#if section === 'Profile'}
    <div class="profile">
      <img src="/images/portfolio/Profile.webp" alt="Illustration of Tyree Pearson" />
      <div>
        <h2>{about.name}</h2>
        <strong>{about.title}</strong>
        <p>{about.bio}</p>
        <p>{about.specialty}</p>
        <div class="actions">
          <a class="action primary" href="/?section=projects">View projects →</a><a
            class="action"
            href="/?section=contact">Contact</a
          >
        </div>
      </div>
    </div>
  {:else if section === 'Projects'}
    <a class="back" href="/cyberdeck#deck/projects">2026 cyberdeck · 8 project dossiers →</a>
    <div class="grid">
      {#each projects as project}<ProjectCard {project} />{/each}
    </div>
  {:else if section === 'Experience'}
    {#each experience as job}
      <article class="box">
        <h2>{job.title}</h2>
        <strong>{job.company} · {job.duration}</strong>
        <p>{job.description}</p>
        <ul class="tags">
          {#each job.skills as skill}<li>{skill}</li>{/each}
        </ul>
      </article>
    {/each}
  {:else if section === 'Skills'}
    <SkillTree />
  {:else if section === 'Contact'}
    <ContactForm />
  {/if}
</section>

<style>
  article + article:not(.grid article) {
    margin-top: 20px;
  }
  .profile {
    display: flex;
    gap: 36px;
    flex-wrap: wrap;
  }
  .profile div {
    flex: 1 1 320px;
  }
  img {
    width: min(100%, 270px);
    align-self: start;
    border: 1px solid var(--teal);
  }
  strong {
    color: var(--gold);
    display: block;
    margin: 8px 0;
  }
</style>
