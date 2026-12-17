<script lang="ts">
  import BootSequence from '$lib/components/BootSequence.svelte';
  import { gsap } from 'gsap';
  import { currentSection } from '$lib/stores/navigationStore';

  import CyberdeckHeader from '$lib/components/CyberdeckHeader.svelte';
  import QuickhackList from '$lib/components/QuickhackList.svelte';
  import ContentPanel from '$lib/components/ContentPanel.svelte';
  import HeroSection from '$lib/components/HeroSection.svelte';

  let booting = true;
  let showMainContent = false;

  // Function to skip hero and go to main content with optional section selection
  function enterMainContent(targetSection = 'about') {
    // If we're already showing main content, do nothing
    if (showMainContent) return;
    
    // Set the current section
    $currentSection = targetSection;
    
    // Animate transition
    const tl = gsap.timeline();
    
    tl.to('.hero-container', {
      opacity: 0,
      duration: 0.5,
      onComplete: () => {
        showMainContent = true;
        
        // Animate in main content
        setTimeout(() => {
          gsap.from('.main-container', { 
            opacity: 0, 
            duration: 1 
          });
          gsap.from('.cyberdeck-header', { 
            y: -50, 
            opacity: 0, 
            duration: 0.8, 
            delay: 0.2 
          });
          gsap.from('.quickhack-list', { 
            x: -50, 
            opacity: 0, 
            duration: 0.8, 
            delay: 0.4 
          });
          gsap.from('.content-panel', { 
            x: 50, 
            opacity: 0, 
            duration: 0.8, 
            delay: 0.6,
            onComplete: () => {
              // Highlight the current section in the quickhacks list
              gsap.to(`.quick-hack-item[data-id="${targetSection}"]`, {
                opacity: 1,
                color: '#ECD06F',
                backgroundColor: 'rgba(73, 197, 182, 0.2)',
                duration: 0.3
              });
            }
          });
        }, 100);
      }
    });
  }
</script>

<svelte:head>
  <title>Cyberpunk Portfolio | Netrunner Resume</title>
</svelte:head>

{#if booting}
  <BootSequence finish={() => booting = false} />
{/if}
{#if !showMainContent}
  <div class="hero-container" inert={booting}>
    <HeroSection on:optionSelected={(e) => {
      booting = false;
      const optionId = e.detail.optionId;
      console.log('Option selected:', optionId);
      // Pass the selected section directly to enterMainContent
      enterMainContent(optionId);
    }} />
  </div>
{:else}
  <div class="main-container">
    <CyberdeckHeader on:backToHero={() => {
      // Animate transition back to hero
      const tl = gsap.timeline();
      
      tl.to('.main-container', {
        opacity: 0,
        duration: 0.5,
        onComplete: () => {
          showMainContent = false;
          
          // Animate hero back in
          setTimeout(() => {
            gsap.from('.hero-container', { 
              opacity: 0, 
              duration: 0.8 
            });
          }, 100);
        }
      });
    }} />
    <div class="content-container">
      <QuickhackList class="quickhack-list" />
      <ContentPanel class="content-panel" currentSection={$currentSection} />
    </div>
  </div>
{/if}

<style>
  .hero-container {
    position: relative;
    min-height: 100vh;
    width: 100%;
  }

  .main-container {
    display: flex;
    flex-direction: column;
    height: 100vh;
    overflow: hidden;
    position: relative;
  }

  .content-container {
    display: flex;
    flex: 1;
    overflow: hidden;
  }

  @media (max-width: 768px) {
    .content-container {
      flex-direction: column;
    }
  }
</style>
