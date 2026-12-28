<script lang="ts">
	import type { Snippet } from 'svelte';
	import T from './T.svelte';
	import { stretch } from '#lib/motion.ts';
	import type { Bi } from '#lib/content/types.ts';

	let { id, title, desc, children }: { id: string; title: Bi; desc: Bi; children: Snippet } =
		$props();
</script>

<section {id} class="wrap">
	<div class="head">
		<h2 use:stretch><T v={title} /></h2>
		<p><T v={desc} /></p>
	</div>
	{@render children()}
</section>

<style>
	section {
		padding-top: var(--space-section);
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
