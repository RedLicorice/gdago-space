<script lang="ts">
	import T from './T.svelte';
	import type { Project } from '#lib/content/types.ts';

	let { project }: { project: Project } = $props();
</script>

{#snippet body()}
	<h3>{project.name}</h3>
	<p><T v={project.desc} /></p>
	<p class="topics">{project.tags.join(', ')}</p>
	<span class="status"><T v={project.status} /></span>
{/snippet}

{#if project.product}
	<a class="panel" href="/{project.slug}/">{@render body()}</a>
{:else if project.href}
	<a class="panel" href={project.href} target="_blank" rel="noopener">{@render body()}</a>
{:else}
	<div class="panel">{@render body()}</div>
{/if}

<style>
	.panel {
		flex: 0 0 min(400px, 84%);
		scroll-snap-align: start;
		display: flex;
		flex-direction: column;
		gap: 14px;
		padding: 28px;
		border-radius: 14px;
		background: var(--paper-2);
		text-decoration: none;
		transition:
			background-color 0.25s ease,
			color 0.25s ease;
	}
	h3 {
		font-size: 1.6rem;
	}
	.topics {
		font-family: var(--mono);
		font-size: 0.8rem;
		color: var(--muted);
	}
	.status {
		margin-top: auto;
		padding-top: 8px;
		color: var(--muted);
	}
	a .status {
		font-weight: 560;
		color: var(--accent);
		text-decoration: underline;
		text-decoration-thickness: 1px;
		text-underline-offset: 5px;
	}
	@media (hover: hover) {
		a:hover {
			background: var(--ink);
			color: var(--paper);
			--muted: light-dark(#a3a8b3, #555a64);
			--accent: light-dark(#8e9aff, #c1121f);
		}
	}
</style>
