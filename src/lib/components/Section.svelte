<script lang="ts">
	import type { Snippet } from 'svelte';
	import Steel from './Steel.svelte';
	import T from './T.svelte';
	import type { Bi } from '#lib/content/types.ts';
	import { etch } from '#lib/motion.ts';

	/** `steel` lays a Damascus pattern behind the section */
	let {
		id,
		title,
		desc,
		steel = false,
		children
	}: { id: string; title: Bi; desc: Bi; steel?: boolean; children: Snippet } = $props();
</script>

<section {id} class:steel>
	{#if steel}<Steel />{/if}
	<div class="wrap">
	<div class="head">
		<h2 use:etch><T v={title} /></h2>
		<p><T v={desc} /></p>
	</div>
	{@render children()}
	</div>
</section>

<style>
	section {
		padding-top: var(--space-section);
	}
	/* its own layer, and room below for the pattern to fade out */
	.steel {
		position: relative;
		z-index: 0;
		padding-bottom: var(--space-section);
		margin-bottom: calc(var(--space-section) * -0.5);
	}
	.head {
		display: grid;
		gap: 16px;
		margin-bottom: clamp(32px, 5vw, 64px);
	}
	p {
		max-width: 52ch;
		font-size: 1.1rem;
		color: var(--muted);
	}
</style>
