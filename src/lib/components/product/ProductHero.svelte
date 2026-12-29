<script lang="ts">
	import T from '../T.svelte';
	import Ascii from '../Ascii.svelte';
	import CtaRow from './CtaRow.svelte';
	import { copy } from '#lib/content/copy.ts';
	import type { Project } from '#lib/content/types.ts';
	import { etch } from '#lib/motion.ts';

	let { project }: { project: Project } = $props();
	const product = $derived(project.product!);
</script>

<header class="wrap" class:drawn={project.scene}>
	<div class="text">
		<a class="back" href="/#work">← <T v={copy.product.back} /></a>
		<p class="name">{project.name}</p>
		<h1 use:etch><T v={product.headline} /></h1>
		<p class="subtitle"><T v={product.subtitle} /></p>
		<p class="topics">{project.tags.join(', ')}</p>
		<CtaRow ctas={product.ctas} />
	</div>
	{#if project.scene}
		<div class="scene on-ink"><Ascii scene={project.scene} /></div>
	{/if}
</header>

<style>
	header {
		display: grid;
		gap: 32px clamp(24px, 4vw, 64px);
		padding-top: clamp(16px, 3vw, 40px);
	}
	.text {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 20px;
	}
	.back {
		padding-block: 10px;
		text-decoration: none;
		color: var(--muted);
	}
	.name {
		margin-top: auto;
		font-family: var(--display);
		font-size: 1.2rem;
	}
	h1 {
		max-width: 18ch;
		font-size: clamp(2.2rem, 4.6vw, 4.4rem);
	}
	.subtitle {
		max-width: 48ch;
		font-size: clamp(1.1rem, 1.5vw, 1.3rem);
		color: var(--muted);
	}
	.topics {
		font-family: var(--mono);
		font-size: 0.85rem;
		color: var(--muted);
	}
	.scene {
		display: grid;
		align-items: center;
		padding: clamp(14px, 2vw, 28px);
		border-radius: 14px;
	}
	@media (hover: hover) {
		.back:hover {
			color: var(--accent);
		}
	}
	@media (min-width: 900px) {
		.drawn {
			grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
		}
		.drawn .scene {
			min-height: min(640px, 74svh);
		}
	}
</style>
