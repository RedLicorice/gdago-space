<script lang="ts">
	import Block from './Block.svelte';
	import T from '../T.svelte';
	import type { Bi } from '#lib/content/types.ts';

	let { title, body }: { title: Bi; body: Bi[] } = $props();
</script>

<Block {title} split>
	{#each body as p, i (i)}
		<p><T v={p} /></p>
	{/each}
</Block>

<style>
	p {
		max-width: 60ch;
		font-size: clamp(1.1rem, 1.5vw, 1.3rem);
	}
	p + p {
		margin-top: 1em;
	}
</style>
