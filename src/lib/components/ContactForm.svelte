<script lang="ts">
  import { portfolioData } from '$lib/data/portfolioData';
  const { email, github } = portfolioData.contact;
  let feedback = '';
  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
      feedback = 'Email address copied.';
    } catch {
      feedback = 'Copy unavailable. Select the address above and copy it manually.';
    }
  }
</script>

<div class="box">
  <h2>{email}</h2>
  <p>
    Open a draft in your email app, or copy my address. You’ll send the message from your own account.
  </p>
  <div class="actions">
    <a class="action primary" href="mailto:{email}">Open email draft ↗</a>
    <button class="action" on:click={copy}>Copy address</button>
  </div>
  <p role="status">{feedback}</p>
  <a href={github}>Find me on GitHub ↗</a>
</div>

<style>
  h2 {
    user-select: all;
    font-size: clamp(16px, 3vw, 32px);
  }
  .box {
    max-width: 800px;
  }
</style>
