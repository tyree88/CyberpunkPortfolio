<script lang="ts">
  import type { Project } from '$lib/types/portfolio';
  export let project: Project;
</script>

<article class="box">
  {#if project.preview}
    <img
      src={project.preview.src}
      alt="{project.title} preview"
      loading="lazy"
      class:icon={project.preview.type === 'svg'}
    />
  {/if}
  <span class:active={project.status === 'In progress'}>{project.status}</span>
  <h2>{project.title}</h2>
  <p>{project.description}</p>
  <ul class="tags">
    {#each project.technologies as tech}<li>{tech}</li>{/each}
  </ul>
  {#if project.link}<a href={project.link} target="_blank" rel="noopener noreferrer"
      >Visit {project.title} ↗</a
    >{/if}
</article>

<style>
  img {
    width: 100%;
    aspect-ratio: 1.8;
    object-fit: cover;
    object-position: top;
    background: #040b0e;
  }
  .icon {
    object-fit: contain;
  }
  span {
    display: block;
    color: var(--teal);
    font: bold 13px monospace;
    text-transform: uppercase;
    letter-spacing: 1px;
    margin: 15px 0 8px;
  }
  .active {
    color: var(--gold);
  }
  h2 {
    text-transform: uppercase;
    color: white;
  }
  a {
    display: inline-flex;
    align-items: center;
    min-height: 44px;
    margin-top: 16px;
  }
</style>
